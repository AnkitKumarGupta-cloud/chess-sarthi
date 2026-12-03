import { randomUUID } from "node:crypto";
import { handler, HttpError, kv, kvPipe, listUsers, sameBatch, slug, whoIs } from "./_lib.js";
import { whose } from "./_attempts.js";

const read = (json) => { try { return JSON.parse(json); } catch { return null; } };
const index = "assignments";

function activity(body) {
  if (body.kind === "basics") {
    const target = body.target || "first-game";
    if (["first-game", "board", "mate"].includes(target)) return { kind: "basics", target };
  }
  if (body.kind === "test") return { kind: "test", target: "adaptive" };
  if (body.kind === "level" && Number.isInteger(body.level) && body.level >= 1 && body.level <= 115) return { kind: "level", target: body.level };
  if (body.kind === "practice" && typeof body.topic === "string" && /^[A-Za-z0-9-]{1,35}$/.test(body.topic) &&
      typeof body.target === "string" && new RegExp("^" + body.topic + "(?:v[0-9]+)?/[0-9]{1,2}$").test(body.target)) {
    return { kind: "practice", target: body.target, topic: body.topic };
  }
  throw new HttpError(400, "Pick an activity and a valid position.");
}

function status(state, job) {
  if (job.kind === "basics") {
    const basics = state?.p0;
    const done = job.target === "board" ? basics?.learn : job.target === "mate" ? basics?.rpz?.m1 : basics?.firstGame;
    return done ? "done" : basics?.learn ? "started" : "open";
  }
  if (job.kind === "test") {
    return Array.isArray(state?.tests) && state.tests.some(t => Date.parse(t?.at) >= job.createdAt) ? "done" : "open";
  }
  if (job.kind === "practice") return state?.practice?.[job.target] ? "done" : "open";
  return state?.lv?.done?.[job.target] ? "done" : Object.values(state?.lv?.part?.[job.target] || {}).some(Boolean) ? "started" : "open";
}

export default handler(async ({ req, body, query }) => {
  const me = await whoIs(req);
  const teacher = me.role === "teacher";
  if (!teacher && !["student", "parent"].includes(me.role)) throw new HttpError(403, "This account cannot see assignments.");
  if (req.method === "GET") {
    const ids = await kv("SMEMBERS", index);
    const jobs = ids?.length ? (await kv("MGET", ...ids.map(id => "as:" + id))).map(read).filter(Boolean) : [];
    const child = me.role === "parent" ? await whose(me, query) : null;
    const visible = jobs.filter(job => teacher || sameBatch(child?.batch ?? me.batch, job.batch)).sort((a,b) => a.due.localeCompare(b.due));
    if (!teacher) {
      const state = read(await kv("GET", "p:" + (child?.username || me.id)))?.state;
      return { assignments: visible.map(job => ({ ...job, status: status(state, job) })) };
    }
    const students = (await listUsers()).filter(user => user.role === "student");
    const progress = students.length ? (await kv("MGET", ...students.map(s => "p:" + s.username))).map(read) : [];
    return { assignments: visible.map(job => ({ ...job, students: students.flatMap((s, i) => sameBatch(s.batch, job.batch)
      ? [{ name: s.name, status: status(progress[i]?.state, job) }] : []) })) };
  }
  if (!teacher) throw new HttpError(403, "Only teachers can change assignments.");
  if (req.method === "DELETE") {
    if (!/^[0-9a-f-]{36}$/.test(query.id || "")) throw new HttpError(400, "Choose an assignment to remove.");
    await kvPipe([["SREM", index, query.id], ["DEL", "as:" + query.id]]);
    return { ok: true };
  }
  if (req.method !== "POST") throw new HttpError(405, "Use GET, POST or DELETE.");
  const title = typeof body.title === "string" ? body.title.trim().slice(0,80) : "";
  const batch = slug(body.batch), due = typeof body.due === "string" ? body.due : "";
  const day = /^\d{4}-\d\d-\d\d$/.test(due) ? new Date(due + "T00:00:00Z") : null;
  if (!title || !batch || !day || !Number.isFinite(+day) || day.toISOString().slice(0,10) !== due) throw new HttpError(400, "Enter a title, batch and due date.");
  const assignment = { id: randomUUID(), title, batch, due, createdAt: Date.now(), ...activity(body) };
  await kvPipe([["SET", "as:" + assignment.id, JSON.stringify(assignment)], ["SADD", index, assignment.id]]);
  return { assignment };
}, { needs: ["base", "db"] });
