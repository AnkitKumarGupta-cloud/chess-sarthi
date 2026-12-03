import crypto from "node:crypto";
import { handler, HttpError, whoIs, getClassFor, joinToken, lkServerUrl, guestForInvite } from "./_lib.js";
import { rememberClassTicket } from "./_class-tickets.js";
// Students and the teacher get a ticket into the classroom. Parents watch recordings only.
export default handler(async ({ req, body }) => {
  if (req.method !== "POST") throw new HttpError(405, "Use POST.");
  const me = body.invite ? guestForInvite(body.invite, body.classId) : await whoIs(req);
  if (me.role === "parent") throw new HttpError(403, "Parents can watch recordings, but only students and the teacher can join the live class.");
  const cls = await getClassFor(me, body.classId);
  if (cls.endedAt) throw new HttpError(409, "This class has ended.", "class-ended");
  if (me.role === "demo" && me.inviteVersion !== (cls.inviteVersion || "")) throw new HttpError(403, "The class was rescheduled. Ask the teacher for a new invitation.");
  if (me.role === "demo" && body.stage !== "lobby" && Date.now() < Date.parse(cls.startsAt) - 30 * 60000) {
    throw new HttpError(409, "Trial visitors can enter up to 30 minutes before the class starts.", "class-not-started");
  }
  let who = me;
  // Many people share one demo login, so each one types a name and gets their own identity in the room.
  if (me.role === "demo") {
    const name = String(body.name || "").replace(/\s+/g, " ").trim().slice(0, 30);
    if (name.length < 2) throw new HttpError(400, "Please type your name to join the class.", "name");
    who = { ...me, id: "demo-" + crypto.randomBytes(5).toString("hex"), name: name + " (demo)" };
  }
  const pass = { userName: who.name, userId: who.id, isTeacher: me.role === "teacher", title: cls.title };
  if (body.stage === "lobby") return pass;
  await rememberClassTicket(cls, who.id);
  return { ...pass, serverUrl: lkServerUrl(), token: joinToken(who, cls) };
}, { needs: ["base", "db", "live"] });
