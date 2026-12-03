import crypto from "node:crypto";
import { canSee, handler, HttpError, whoIs, mustBeTeacher, listClasses, getClassFor, putClass, removeClass, liveRooms, endRoom, slug, recordingReady, stopRecording, classInvite, kv } from "./_lib.js";
import { markAttendance, attendanceForClass, attendanceList } from "./_attendance.js";
import { createSeries } from "./_series.js";
import { classTicketIdentities } from "./_class-tickets.js";
import { updateRecords } from "./_storage.js";

export default handler(async ({ req, body, query }) => {
  const me = await whoIs(req);
  if (req.method === "GET") {
    if (query.attendance) {
      mustBeTeacher(me);
      return { attendance: await attendanceForClass(me, query.attendance) };
    }
    // The class list and LiveKit's "who is in which room" are fetched at the same time.
    const student = me.role === "student" ? me.id : me.role === "parent" ? me.child : null;
    const [all, roomsOrErr, attendance] = await Promise.all([listClasses(), liveRooms().catch((e) => e), student ? kv("GET", "attendance:" + student) : null]);
    const attended = new Set(attendanceList(attendance).map(item => item.id));
    const mine = all.filter((c) => canSee(me, c));
    let rooms = {};
    if (roomsOrErr instanceof Error) { const e = roomsOrErr; if (!(e instanceof HttpError)) throw e; if (e.code === "setup" && me.role === "teacher") throw e; }
    else rooms = roomsOrErr;
    const now = Date.now();
    return {
      recordingReady: recordingReady(),
      classes: mine.map((c) => ({
        id: c.id, title: c.title, batch: c.batch, batchName: c.batchName, startsAt: c.startsAt, durationMin: c.durationMin,
        live: !c.endedAt && (rooms[c.roomName] || 0) > 0, closed: !!c.endedAt,
        ended: !!c.endedAt || now > new Date(c.startsAt).getTime() + (c.durationMin + 30) * 60000,
        ...(student ? { attended: attended.has(c.id) } : {}),
        ...(c.series ? { series: c.series } : {}),
      })),
    };
  }
  if (req.method === "POST" && body.action === "attend") {
    if (me.role !== "student") throw new HttpError(403, "Student sign-in is required to mark attendance.");
    return markAttendance(me, body.classId);
  }
  mustBeTeacher(me);
  if (req.method === "POST") {
    if (body.action === "end" || body.action === "invite") {
      const cls = await getClassFor(me, body.classId);
      if (body.action === "invite") {
        if (cls.endedAt || Date.now() >= Date.parse(cls.startsAt) + (cls.durationMin + 30) * 60000) throw new HttpError(409, "Choose an upcoming or current class.");
        if (Date.parse(cls.startsAt) - Date.now() > 6 * 86400000) throw new HttpError(409, "Create the invitation within six days of the class so it stays valid through the lesson.");
        return { invite: classInvite(cls) };
      }
      const key = "c:" + cls.id;
      await updateRecords([key], ([raw]) => {
        const latest = JSON.parse(raw);
        if (!latest) throw new HttpError(404, "That class was not found.");
        return { writes: latest.endedAt ? [] : [[key, JSON.stringify({ ...latest, endedAt: Date.now() })]] };
      });
      await stopRecording(cls).catch(console.error);
      await endRoom(cls.roomName, { strict: true, issued: await classTicketIdentities(cls.id) });
      await kv("DEL", "tickets:" + cls.id);
      return { ok: true };
    }
    const edit = body.action === "edit" ? await getClassFor(me, body.classId) : null;
    if (edit && (edit.endedAt || (await liveRooms())[edit.roomName])) throw new HttpError(409, "Only upcoming classes can be rescheduled.");
    if (body.action && body.action !== "edit") throw new HttpError(400, "Unknown class action.");
    const title = String(body.title || "").trim().slice(0, 80), batchName = String(body.batch || "").trim().slice(0, 40);
    const startsAt = new Date(body.startsAt), dur = Math.round(Number(body.durationMin) || 60);
    if (!title || !slug(batchName) || isNaN(startsAt) || dur < 15 || dur > 240) throw new HttpError(400, "Please fill in the title, batch, date and minutes (15 to 240).");
    const template = { title, batch: slug(batchName), batchName, startsAt: startsAt.toISOString(), durationMin: dur };
    if (!edit && body.schedule !== undefined) return createSeries(template, body.schedule, body.requestId);
    const id = edit?.id || crypto.randomBytes(6).toString("hex");
    const cls = { ...template, id, roomName: "cs-" + id,
      ...(edit?.series ? { series: edit.series } : {}), ...(edit ? { inviteVersion: crypto.randomUUID() } : {}) };
    if (edit) {
      const key = "c:" + id;
      await updateRecords([key], ([raw]) => {
        const latest = JSON.parse(raw);
        if (!latest || latest.endedAt || latest.inviteVersion !== edit.inviteVersion) {
          throw new HttpError(409, "That class changed while you were editing it. Refresh the schedule and try again.");
        }
        return { writes: [[key, JSON.stringify(cls)]] };
      });
    } else await putClass(cls);
    return { class: cls };
  }
  if (req.method === "DELETE") {
    const cls = await getClassFor(me, query.id);
    await stopRecording(cls).catch(() => {});
    await endRoom(cls.roomName);   // a class that is live right now ends for everyone in it
    await removeClass(cls.id);
    await kv("DEL", "tickets:" + cls.id);
    return { ok: true };
  }
  throw new HttpError(405, "Use GET, POST or DELETE.");
}, { needs: ["base", "db"] });
