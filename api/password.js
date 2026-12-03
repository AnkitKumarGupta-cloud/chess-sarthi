import { handler, HttpError, whoIs, checkLogin, putUser, hashPassword, sessionToken } from "./_lib.js";
// A student or parent changes their own password. (The teacher's password is the TEACHER_PASSWORD setting.)
export default handler(async ({ req, body }) => {
  if (req.method !== "POST") throw new HttpError(405, "Use POST.");
  const me = await whoIs(req);
  if (me.role === "teacher") throw new HttpError(400, "The teacher password is changed in the Vercel settings (TEACHER_PASSWORD).");
  if (me.role === "demo") throw new HttpError(403, "The demo login's password can only be changed by the teacher.");
  const next = String(body.newPassword || "");
  if (next.length < 6) throw new HttpError(400, "Please use at least 6 characters.");
  if (next.length > 40) throw new HttpError(400, "Please use 40 characters or fewer.");
  const rec = await checkLogin(me.username, body.oldPassword);
  rec.pw = hashPassword(next);
  await putUser(rec);
  return { ok: true, token: sessionToken(rec) };
}, { needs: ["base", "db"] });
