import { randomUUID } from "node:crypto";
import { handler, HttpError, kv, kvPipe, listUsers, sameBatch, slug, whoIs } from "./_lib.js";
import { whose } from "./_attempts.js";
import { parseRecord } from "./_weak.js";

// Class challenges: short contests a teacher runs for one batch (3 to 14 days).
//  GET    (teacher)          -> { challenges: [{ ..., board: [{ name, value }] }] }        full names, every batch
//  GET    (student | parent) -> { challenges: [{ ..., board: [{ name, value, me }] }] }   own batch only, first names only
//  POST   (teacher) { title, batch, metric, start: "YYYY-MM-DD", days }
//  DELETE (teacher) ?id=<id>
// Nothing per student is stored here: scores are worked out from saved progress (p:<user>) and puzzle attempts (at:<user>).
// Redis keys: "challenges" = set of ids, ch:<id> = the challenge.
export const METRICS = {
  puzzles: "Puzzles solved first try",
  xp: "XP earned",
  daily: "Daily 3 days",
};
const read = (json) => { try { return JSON.parse(json); } catch { return null; } };
const DAY = /^\d{4}-\d\d-\d\d$/;
const addDays = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const inRange = (job, day) => typeof day === "string" && day >= job.start && day <= job.end;

// One student's score in one challenge.
export function challengeScore(job, state, record) {
  if (job.metric === "xp") return Object.entries(state?.days || {}).reduce((a, [d, x]) => a + (inRange(job, d) ? Math.max(0, Math.min(5000, +x || 0)) : 0), 0);
  if (job.metric === "daily") return Object.keys(state?.eg?.d3 || {}).filter((d) => inRange(job, d)).length;
  const solved = new Set();
  for (const a of record?.list || []) if (Array.isArray(a) && a[3] === 1 && inRange(job, a[6])) solved.add(a[1]);
  return solved.size;
}
const firstName = (name) => String(name || "").trim().split(/\s+/)[0].slice(0, 20) || "Student";

export default handler(async ({ req, body, query }) => {
  const me = await whoIs(req);
  const teacher = me.role === "teacher";
  if (!teacher && !["student", "parent"].includes(me.role)) throw new HttpError(403, "This account cannot see challenges.");
  if (req.method === "GET") {
    const ids = await kv("SMEMBERS", "challenges");
    const jobs = ids?.length ? (await kv("MGET", ...ids.map((id) => "ch:" + id))).map(read).filter(Boolean) : [];
    const child = me.role === "parent" ? await whose(me, query) : null;
    const myName = child?.username || (teacher ? null : me.id);
    const myBatch = child?.batch ?? me.batch;
    const today = typeof query.today === "string" && DAY.test(query.today) ? query.today : new Date().toISOString().slice(0, 10);
    const visible = jobs.filter((job) => (teacher || sameBatch(myBatch, job.batch)) && job.end >= addDays(today, teacher ? -30 : -3))
      .sort((a, b) => b.start.localeCompare(a.start));
    if (!visible.length) return { challenges: [] };
    const students = (await listUsers()).filter((u) => u.role === "student" && visible.some((job) => sameBatch(u.batch, job.batch)));
    const [states, records] = students.length ? await Promise.all([
      kv("MGET", ...students.map((s) => "p:" + s.username)),
      kv("MGET", ...students.map((s) => "at:" + s.username)),
    ]) : [[], []];
    return { challenges: visible.map((job) => {
      const board = students.flatMap((s, i) => sameBatch(s.batch, job.batch) ? [{
        name: teacher ? s.name : firstName(s.name),
        value: challengeScore(job, read(states[i])?.state, parseRecord(records[i])),
        ...(s.username === myName ? { me: true } : {}),
      }] : []).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
      return { ...job, label: METRICS[job.metric], board };
    }) };
  }
  if (!teacher) throw new HttpError(403, "Only teachers can change challenges.");
  if (req.method === "DELETE") {
    if (!/^[0-9a-f-]{36}$/.test(query.id || "")) throw new HttpError(400, "Choose a challenge to remove.");
    await kvPipe([["SREM", "challenges", query.id], ["DEL", "ch:" + query.id]]);
    return { ok: true };
  }
  if (req.method !== "POST") throw new HttpError(405, "Use GET, POST or DELETE.");
  const title = typeof body.title === "string" ? body.title.trim().replace(/\s+/g, " ").slice(0, 60) : "";
  const batch = slug(body.batch), batchName = typeof body.batch === "string" ? body.batch.trim().slice(0, 40) : "";
  const start = typeof body.start === "string" && DAY.test(body.start) && addDays(body.start, 0) === body.start ? body.start : "";
  const days = Number.isInteger(+body.days) ? +body.days : 0;
  if (!title || !batch || !start) throw new HttpError(400, "Enter a title, batch and start date.");
  if (!Object.hasOwn(METRICS, body.metric)) throw new HttpError(400, "Pick what the challenge counts.");
  if (days < 1 || days > 14) throw new HttpError(400, "A challenge lasts 1 to 14 days.");
  const challenge = { id: randomUUID(), title, batch, batchName, metric: body.metric, start, end: addDays(start, days - 1), days, createdAt: Date.now() };
  await kvPipe([["SET", "ch:" + challenge.id, JSON.stringify(challenge)], ["SADD", "challenges", challenge.id]]);
  return { challenge };
}, { needs: ["base", "db"] });
