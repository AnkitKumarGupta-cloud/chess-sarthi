import crypto from "node:crypto";
import { canSee, handler, HttpError, whoIs, mustBeTeacher, listClasses, getClassFor, putClass, removeClass, liveRooms, endRoom, slug, recordingReady, stopRecording, classInvite } from "./_lib.js";

export default handler(async ({ req, body, query }) => {
  const me = await whoIs(req);
  if (req.method === "GET") {
    // The class list and LiveKit's "who is in which room" are fetched at the same time.
    const [all, roomsOrErr] = await Promise.all([listClasses(), liveRooms().catch((e) => e)]);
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
      })),
    };
  }
  mustBeTeacher(me);
  if (req.method === "POST") {
    if (body.action === "end" || body.action === "invite") {
      const cls = await getClassFor(me, body.classId);
      if (body.action === "invite") {
        if (cls.endedAt || Date.now() >= Date.parse(cls.startsAt) + (cls.durationMin + 30) * 60000) throw new HttpError(409, "Choose an upcoming or current class.");
        return { invite: classInvite(cls) };
      }
      if (!cls.endedAt) await putClass({ ...cls, endedAt: Date.now() });
      await stopRecording(cls).catch(console.error);
      await endRoom(cls.roomName, { strict: true });
      return { ok: true };
    }
    const edit = body.action === "edit" ? await getClassFor(me, body.classId) : null;
    if (edit && (edit.endedAt || (await liveRooms())[edit.roomName])) throw new HttpError(409, "Only upcoming classes can be rescheduled.");
    if (body.action && body.action !== "edit") throw new HttpError(400, "Unknown class action.");
    const title = String(body.title || "").trim().slice(0, 80), batchName = String(body.batch || "").trim().slice(0, 40);
    const startsAt = new Date(body.startsAt), dur = Math.round(Number(body.durationMin) || 60);
    if (!title || !slug(batchName) || isNaN(startsAt) || dur < 15 || dur > 240) throw new HttpError(400, "Please fill in the title, batch, date and minutes (15 to 240).");
    const id = edit?.id || crypto.randomBytes(6).toString("hex");
    const cls = { id, title, batch: slug(batchName), batchName, startsAt: startsAt.toISOString(), durationMin: dur, roomName: "cs-" + id,
      ...(edit ? { inviteVersion: crypto.randomUUID() } : {}) };
    await putClass(cls);
    return { class: cls };
  }
  if (req.method === "DELETE") {
    const cls = await getClassFor(me, query.id);
    await stopRecording(cls).catch(() => {});
    await endRoom(cls.roomName);   // a class that is live right now ends for everyone in it
    await removeClass(cls.id);
    return { ok: true };
  }
  throw new HttpError(405, "Use GET, POST or DELETE.");
}, { needs: ["base", "db"] });
