import { handler, HttpError, whoIs, kv, listUsers, seenTimes } from "./_lib.js";
import { randomUUID } from "node:crypto";
import attempts from "./_attempts.js";
import games from "./_games.js";
import tournaments from "./_tournaments.js";
import reminders from "./_reminders.js";
import assignments from "./_assignments.js";
import challenges from "./_challenges.js";
import { mergeProgress, triesSummary } from "./_merge.js";

// Student progress, saved so the teacher can see it and so it follows the student to any device.
//  POST  (student)  { state, summary }  -> saves both
//  GET   (student)                      -> { progress: { state, at } | null }   (to restore on a new device)
//  GET   (teacher)                      -> { students: [{ username, name, batch, batchName, summary, at, seen }] }
//         seen = when the student last opened the app (ms), or null if they never signed in
// Redis keys: p:<username> = full state, ps:<username> = small summary for the teacher's table.
const MAX_STATE = 200_000; // bytes of JSON; a very active student is well under this
const STATE_KEYS = ["puzzles", "tests", "practice", "days", "lv", "pr", "pm", "sc", "p0", "mk", "eg"];   // sc = Sathi Check settings (Phase 4); p0 = beginner basics (Phase 0); mk = mistake types; eg = Daily 3, Puzzle Rush, badges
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
    lv: num(x.lv, 108), rules: num(x.rules, 6), rpz: num(x.rpz, 42), pname: num(x.pname, 3),
    ln: num(x.ln, 999), lnm: num(x.lnm, 999), lnd: num(x.lnd, 40) };
}
// Why points are lost: counts per mistake type, split by where it happened [puzzles, practice, tests], plus the latest ones.
const MK_TYPES = ["hung", "allowedMate", "missedMate", "missedCapture", "lostMaterial", "bigMistake"], MK_SRC = ["pz", "pr", "ts"];
export function cleanMk(x) {
  if (!x || typeof x !== "object") return null;
  const c = {}; for (const t of MK_TYPES) { const v = x.c && x.c[t]; if (Array.isArray(v)) c[t] = [0, 1, 2].map((i) => num(v[i], 99999)); }
  const r = arr(x.r).slice(-30).filter(Array.isArray).filter((m) => MK_TYPES.includes(m[0]))
    .map((m) => [m[0], MK_SRC.includes(m[1]) ? m[1] : "pz", str(m[2], 10).replace(/[^0-9-]/g, "")]);
  return { c, r };
}
// Practice solved per topic: [[topicId, solved, total], ...]
function cleanPt(x) {
  if (!Array.isArray(x)) return undefined;
  return x.slice(0, 60).filter(Array.isArray).map((t) => [str(t[0], 16).replace(/[^A-Za-z0-9_-]/g, ""), num(t[1], 999), num(t[2], 999)]).filter((t) => t[0]);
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
    lvs: cleanLvs(s.lvs), bs: cleanBs(s.bs), mk: cleanMk(s.mk), pt: cleanPt(s.pt),
    badges: arr(s.badges).slice(0, 40).map((b) => str(b, 24).replace(/[^a-z0-9-]/g, "")).filter(Boolean),
    rush: num(s.rush, 999), d3: num(s.d3, 9999),
  };
}

// The teacher's numbers, worked out from the saved progress itself. Used when a student's app sends an empty or broken
// summary (an old open tab, or one broken part of the summary), so the teacher never sees zeros while the progress is saved.
export function summaryFromState(st) {
  if (!st || typeof st !== "object") return {};
  const lv = st.lv && typeof st.lv === "object" ? st.lv : {}, done = Object.values(lv.done && typeof lv.done === "object" ? lv.done : {}).filter((d) => d && typeof d === "object");
  const days = Object.keys(st.days && typeof st.days === "object" ? st.days : {}).filter((k) => /^\d{4}-\d\d-\d\d$/.test(k) && +st.days[k] > 0).sort();
  const practice = Object.values(st.practice && typeof st.practice === "object" ? st.practice : {}).filter(Boolean).length;
  const tests = arr(st.tests), scores = tests.map((t) => (t && t.total ? Math.round((100 * (+t.score || 0)) / +t.total) : null)).filter((x) => x != null);
  const stars = done.reduce((a, d) => a + (+d.stars || 0), 0), pr = st.pr && typeof st.pr === "object" ? st.pr : {};
  const out = {
    puzzleLevel: +lv.unlocked || 1, levelsDone: done.length, stars, puzzlesSolved: done.reduce((a, d) => a + (+d.count || 10), 0),
    classicSolved: Object.values(st.puzzles && typeof st.puzzles === "object" ? st.puzzles : {}).filter(Boolean).length,
    practiceSolved: practice, tests: tests.length, bestTest: scores.length ? Math.max(...scores) : null,
    lastActive: days[days.length - 1] || "", daysActive: days.length,
    puzzleRating: Number.isFinite(+pr.r) && pr.r != null ? +pr.r : null, ratedPuzzles: +pr.n || 0,
    xp: practice * 10 + stars * 10, mk: st.mk && st.mk.c ? { c: st.mk.c, r: arr(st.mk.r) } : null,
    lvs: Object.entries(lv.done && typeof lv.done === "object" ? lv.done : {}).map(([l, d]) => [+l, String(Math.max(1, +d?.stars || 1))]),
  };
  return out;
}
// A summary is "empty" when the app could not build it: nothing the teacher table needs is there.
const emptySummary = (s) => !s || typeof s !== "object" || !(s.puzzlesSolved > 0 || s.levelsDone > 0 || s.xp > 0 || s.practiceSolved > 0 || s.tests > 0 || s.puzzleRating > 0);

function repairLegacyBasics(summary, progress) {
  const p0 = progress?.state?.p0, bs = summary?.bs;
  if (summary?.practiceTotal === 316 || summary?.practiceTotal === 382 || summary?.practiceTotal === 417) summary.practiceTotal = 717;
  if (!bs || !p0) return;
  if (bs.rpz === 16) bs.rpz = num(Object.values(p0.rpz || {}).filter(Boolean).length, 42);
  if (bs.lv === 90) bs.lv = num("kqrbnp".split("").reduce((total, piece) =>
    total + arr(p0.pieces?.[piece]?.lv).slice(0,6).reduce((n, stars) => n + num(stars, 3), 0), 0), 108);
}

// Keep only the fields the teacher view shows, as short strings, so a student's app cannot store anything large or odd.
function cleanDebug(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const t = Number(d.t);
  if (!Number.isFinite(t) || t <= 0) return null;
  return { t: Math.min(t, Date.now()), at: Date.now(), a: str(d.a, 60), m: str(d.m, 200), r: str(d.r, 40), okAt: str(d.okAt, 200), ctx: str(d.ctx, 200),
    n: Math.max(1, Math.min(9999, Math.floor(Number(d.n) || 1))), errors: Math.max(1, Math.min(99, Math.floor(Number(d.errors) || 1))),
    dev: str(d.dev, 80), stack: str(d.stack, 600), before: (Array.isArray(d.before) ? d.before : []).slice(-10).map(x => str(x, 200)) };
}

const progressHandler = handler(async ({ req, body }) => {
  const me = await whoIs(req);
  if (req.method === "GET") {
    if (me.role === "teacher") {
      const users = (await listUsers()).filter((u) => u.role === "student");
      if (!users.length) return { students: [] };
      const names = users.map((u) => u.username);
      const [vals, seen, tries, issues, bugs] = await Promise.all([kv("MGET", ...names.map((n) => "ps:" + n)), seenTimes(names),
        kv("MGET", ...names.map((n) => "at:" + n)), kv("MGET", ...names.map((n) => "pdiag:" + n)), kv("MGET", ...names.map((n) => "pdbg:" + n))]);
      // tries = puzzle attempts log (saved separately, so it still counts when an app cannot save progress)
      // sync  = the last problem a student's app reported while saving progress
      const students = users.map((u, i) => { const p = parse(vals[i]);
        return { ...u, summary: p ? p.summary : null, at: p ? p.at : null, seen: seen[i], tries: triesSummary(parse(tries[i])), sync: parse(issues[i]), debug: parse(bugs[i]) }; });
      const blank = students.filter(s => emptySummary(s.summary));
      if (blank.length) {
        const full = await kv("MGET", ...blank.map(s => "p:" + s.username));
        blank.forEach((s, i) => { const p = parse(full[i]); if (!p || !p.state) return;
          const fb = summaryFromState(p.state); if (emptySummary(fb)) return;
          s.summary = cleanSummary({ ...fb, ...Object.fromEntries(Object.entries(s.summary || {}).filter(([, v]) => v != null && v !== "" && v !== 0 && !(Array.isArray(v) && !v.length))) });
          s.at = s.at || p.at; s.rebuilt = true; });
      }
      const legacy = students.filter(s => s.summary?.bs?.lv === 90 || s.summary?.bs?.rpz === 16 || [316, 382, 417].includes(s.summary?.practiceTotal));
      if (legacy.length) {
        const old = await kv("MGET", ...legacy.map(s => "p:" + s.username));
        legacy.forEach((s,i) => repairLegacyBasics(s.summary, parse(old[i])));
      }
      return { students };
    }
    // reset = when a parent or the teacher erased this child's data (ms). The phone clears its own copy when it sees a newer one.
    const [p, reset] = await kv("MGET", "p:" + me.id, "reset:" + me.id);
    return { progress: parse(p), reset: +reset > 0 ? +reset : null };
  }
  if (req.method !== "POST") throw new HttpError(405, "Use GET or POST.");
  if (me.role !== "student") throw new HttpError(403, "Only students' progress is saved.");
  const keys = ["p:" + me.id, "ps:" + me.id, "reset:" + me.id, "u:" + me.id];
  const [saved, reset, diagNow] = await kv("MGET", keys[0], keys[2], "pdiag:" + me.id);
  const erased = () => new HttpError(409, "Your saved progress was erased by your parent or teacher.", "reset");
  if ((+reset || 0) > (+body.resetAck || 0)) throw erased();
  const current = parse(saved);
  const revision = current?.revision ?? current?.at ?? null;
  const changed = () => new HttpError(409, "Progress also changed on another device. Syncing again.", "progress-conflict");
  // An app from before 3 Dec 2026 sends no revision and ignores a conflict, so it could never save again.
  // Merge its copy with the saved one here instead (nothing either copy has is lost).
  const oldApp = !Object.hasOwn(body, "revision") && current?.revision != null;
  if (!oldApp && Object.hasOwn(body, "revision") && body.revision !== revision) throw changed();
  const src = body.state && typeof body.state === "object" ? body.state : null;
  if (!src) throw new HttpError(400, "No progress was sent.");
  let state = {}; for (const k of STATE_KEYS) if (src[k] !== undefined) state[k] = src[k];
  if (oldApp) {
    try { const m = mergeProgress(state, current.state || {}); state = {}; for (const k of STATE_KEYS) if (m[k] !== undefined) state[k] = m[k]; }
    catch (e) { console.error(e); throw changed(); }
    await kv("SET", "pdiag:" + me.id, JSON.stringify({ t: Date.now(), m: "old-app" }), "EX", 30 * 86400);
  }
  // Debugger: the newest error the student's app recorded (what broke, the last step that worked, the steps before it)
  const bug = cleanDebug(body.debug);
  if (bug) await kv("SET", "pdbg:" + me.id, JSON.stringify(bug), "EX", 30 * 86400);
  if (typeof body.diag === "string" && body.diag) await kv("SET", "pdiag:" + me.id, JSON.stringify({ t: Date.now(), m: body.diag.slice(0, 300) }), "EX", 30 * 86400);
  else if (!oldApp && diagNow) await kv("DEL", "pdiag:" + me.id);
  const json = JSON.stringify(state);
  if (Buffer.byteLength(json) > MAX_STATE) throw new HttpError(413, "Progress is too large to save.");
  const at = Date.now();
  const next = randomUUID();
  const result = await kv("EVAL", SAVE_PROGRESS, keys.length, ...keys, +body.resetAck || 0, saved || "",
    JSON.stringify({ state, at, revision: next }), JSON.stringify({ summary: cleanSummary(emptySummary(body.summary) ? { ...(body.summary || {}), ...summaryFromState(state) } : (body.summary || {})), at }));
  if (result === "reset") throw erased();
  if (result === "conflict") throw changed();
  if (result === "missing") throw new HttpError(401, "This account is no longer active.", "signin");
  return { at, revision: next };
}, { needs: ["base", "db"] });

const SAVE_PROGRESS = `
-- save-progress
if redis.call('EXISTS', KEYS[4]) == 0 then return 'missing' end
if (tonumber(redis.call('GET', KEYS[3])) or 0) > tonumber(ARGV[1]) then return 'reset' end
if (redis.call('GET', KEYS[1]) or '') ~= ARGV[2] then return 'conflict' end
redis.call('MSET', KEYS[1], ARGV[3], KEYS[2], ARGV[4])
return 'ok'`;

// Vercel's free plan allows 12 serverless functions, so related endpoints share this one.
// vercel.json rewrites /api/attempts -> /api/progress?x=attempts (the browser still calls /api/attempts).
const SUB = { attempts, games, tournaments, reminders, assignments, challenges };
export default function (req, res) {
  const x = req.query && req.query.x;
  return typeof x === "string" && Object.hasOwn(SUB, x) ? SUB[x](req, res) : progressHandler(req, res);
}
