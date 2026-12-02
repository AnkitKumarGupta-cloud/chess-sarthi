import { handler, HttpError, whoIs, kv, kvPipe, listUsers, seenTimes } from "./_lib.js";
import attempts from "./_attempts.js";
import games from "./_games.js";
import tournaments from "./_tournaments.js";
import reminders from "./_reminders.js";

// Student progress, saved so the teacher can see it and so it follows the student to any device.
//  POST  (student)  { state, summary }  -> saves both
//  GET   (student)                      -> { progress: { state, at } | null }   (to restore on a new device)
//  GET   (teacher)                      -> { students: [{ username, name, batch, batchName, summary, at, seen }] }
//         seen = when the student last opened the app (ms), or null if they never signed in
// Redis keys: p:<username> = full state, ps:<username> = small summary for the teacher's table.
const MAX_STATE = 200_000; // bytes of JSON; a very active student is well under this
const STATE_KEYS = ["puzzles", "tests", "practice", "days", "lv", "pr", "pm", "sc", "p0"];   // sc = Sathi Check settings (Phase 4); p0 = beginner basics (Phase 0)
const parse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const num = (v, max = 1e7) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.round(+v))) : 0);
const str = (v, n = 40) => (typeof v === "string" ? v.slice(0, n) : "");
const arr = (v) => (Array.isArray(v) ? v : []);

// What the student gets wrong: first-try counts, per-theme counts and their latest missed puzzles.
function cleanInsight(x) {
  if (!x || typeof x !== "object") return null;
  const arr = (v) => (Array.isArray(v) ? v : []);
  return {
    first: [0, 1, 2, 3].map((i) => num(arr(x.first)[i], 99999)),
    themes: arr(x.themes).slice(0, 24).filter(Array.isArray).map((t) => [str(t[0], 24).replace(/[^A-Za-z0-9]/g, ""), num(t[1], 99999), num(t[2], 99999)]),
    misses: arr(x.misses).slice(-15).filter(Array.isArray).map((m) => [num(m[0], 999), num(m[1], 99), ["w", "ww", "h", "s"].includes(m[2]) ? m[2] : "w", str(m[3], 10).replace(/[^0-9-]/g, "")]),
  };
}

// Which level puzzles were solved: [[level, "3"]] = finished with 3 stars; [[level, "oso--"]] = in progress (o first try, s with help, - not yet).
function cleanLvs(a) {
  return arr(a).slice(0, 130).filter(Array.isArray).map((x) => [num(x[0], 999), str(x[1], 24).replace(/[^0-9osx-]/g, "")]).filter((x) => x[0] > 0 && x[1]);
}
// Chess basics (Phase 0): stars and counts only.
function cleanBs(x) {
  if (!x || typeof x !== "object") return null;
  return { learn: num(x.learn, 1), name: num(x.name, 3), find: num(x.find, 3), timed: num(x.timed, 999), pieces: arr(x.pieces).slice(0, 6).map((v) => num(v, 3)),
    lv: num(x.lv, 90), rules: num(x.rules, 6), rpz: num(x.rpz, 16), pname: num(x.pname, 3) };
}
function cleanSummary(s = {}) {
  const lt = s.lastTest && typeof s.lastTest === "object" ? s.lastTest : null;
  return {
    xp: num(s.xp), rank: str(s.rank, 12), streak: num(s.streak, 9999), todayXP: num(s.todayXP),
    week: Array.isArray(s.week) ? s.week.slice(0, 7).map((x) => num(x)) : [],
    puzzlesSolved: num(s.puzzlesSolved, 99999), puzzleLevel: num(s.puzzleLevel, 999), levelsDone: num(s.levelsDone, 999),
    levelsTotal: num(s.levelsTotal, 999), stars: num(s.stars, 9999), classicSolved: num(s.classicSolved, 9999),
    practiceSolved: num(s.practiceSolved, 9999), practiceTotal: num(s.practiceTotal, 9999),
    tests: num(s.tests, 9999), bestTest: s.bestTest == null ? null : num(s.bestTest, 100),
    lastTest: lt ? { score: num(lt.score, 100), total: num(lt.total, 100), tier: str(lt.tier, 16), at: str(lt.at, 30) } : null,
    lastActive: str(s.lastActive, 10),
    daysActive: num(s.daysActive, 99999),
    puzzleRating: s.puzzleRating == null ? null : num(s.puzzleRating, 4000), ratedPuzzles: num(s.ratedPuzzles, 99999),
    insight: cleanInsight(s.insight),
    lvs: cleanLvs(s.lvs), bs: cleanBs(s.bs),
  };
}

const progressHandler = handler(async ({ req, body }) => {
  const me = await whoIs(req);
  if (req.method === "GET") {
    if (me.role === "teacher") {
      const users = (await listUsers()).filter((u) => u.role === "student");
      if (!users.length) return { students: [] };
      const [vals, seen] = await Promise.all([kv("MGET", ...users.map((u) => "ps:" + u.username)), seenTimes(users.map((u) => u.username))]);
      return { students: users.map((u, i) => { const p = parse(vals[i]); return { ...u, summary: p ? p.summary : null, at: p ? p.at : null, seen: seen[i] }; }) };
    }
    // reset = when a parent or the teacher erased this child's data (ms). The phone clears its own copy when it sees a newer one.
    const [p, reset] = await Promise.all([kv("GET", "p:" + me.id), kv("GET", "reset:" + me.id)]);
    return { progress: parse(p), reset: +reset > 0 ? +reset : null };
  }
  if (req.method !== "POST") throw new HttpError(405, "Use GET or POST.");
  if (me.role !== "student") throw new HttpError(403, "Only students' progress is saved.");
  // A phone that has not yet seen the latest "erase" (resetAck older than reset:) must not put the old data back.
  if ((+(await kv("GET", "reset:" + me.id)) || 0) > (+body.resetAck || 0)) throw new HttpError(409, "Your saved progress was erased by your parent or teacher.", "reset");
  const src = body.state && typeof body.state === "object" ? body.state : null;
  if (!src) throw new HttpError(400, "No progress was sent.");
  const state = {}; for (const k of STATE_KEYS) if (src[k] !== undefined) state[k] = src[k];
  const json = JSON.stringify(state);
  if (json.length > MAX_STATE) throw new HttpError(413, "Progress is too large to save.");
  const at = Date.now();
  await kvPipe([
    ["SET", "p:" + me.id, JSON.stringify({ state, at })],
    ["SET", "ps:" + me.id, JSON.stringify({ summary: cleanSummary(body.summary), at })],
  ]);
  return { at };
}, { needs: ["base", "db"] });

// Vercel's free plan allows 12 serverless functions, so related endpoints share this one.
// vercel.json rewrites /api/attempts -> /api/progress?x=attempts (the browser still calls /api/attempts).
const SUB = { attempts, games, tournaments, reminders };
export default function (req, res) {
  const x = req.query && req.query.x;
  return x && SUB[x] ? SUB[x](req, res) : progressHandler(req, res);
}
