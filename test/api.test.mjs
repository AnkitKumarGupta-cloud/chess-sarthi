// Runs the API against a fake Redis and a fake LiveKit so the logic is checked without any account: npm test
import assert from "node:assert/strict";
import { useEnv, db, lk, decodeLk } from "./fakes.mjs";
useEnv();

const load = async (f) => (await import("../api/" + f + ".js")).default;
async function call(file, { method = "GET", body, query = {}, auth } = {}) {
  const h = await load(file); let status, out;
  const res = { setHeader() {}, status(s) { status = s; return this; }, json(j) { out = j; } };
  await h({ method, body, query, headers: auth ? { authorization: "Bearer " + auth } : {} }, res);
  return { status, ...out };
}
const login = async (username, password) => call("login", { method: "POST", body: { username, password } });

// --- sign in ---
assert.equal((await login("teacher", "nope")).status, 401);
assert.equal((await login("", "")).status, 400);
const t = await login("Teacher", "chess-teacher-pw"); assert.equal(t.status, 200); const T = t.token;
assert.equal((await call("me", { auth: T })).user.role, "teacher");
assert.equal((await call("me")).status, 401);
assert.equal((await call("me", { auth: "a.b.c" })).status, 401);

// --- teacher adds a student ---
assert.equal((await call("users", { method: "POST", body: { name: "Rohan" } })).status, 401);
const made = await call("users", { method: "POST", auth: T, body: { name: "Rohan Gupta", batch: "Beginners Saturday" } });
assert.equal(made.status, 200); assert.equal(made.accounts.length, 1, "no parent login any more"); const [stu] = made.accounts;
assert.equal(stu.username, "rohangupta");
// older parent accounts (made before parent logins were removed) keep working for recordings
const lib = await import("../api/_lib.js"); const par = { username: "rohangupta-parent", password: "parentpw1" };
await lib.putUser({ username: par.username, name: "Rohan Gupta", role: "parent", child: stu.username, batch: "beginners-saturday", batchName: "Beginners Saturday", pw: lib.hashPassword(par.password), createdAt: Date.now() }); assert.match(stu.password, /^[a-z2-9]{8}$/);
const stored = db.get("u:rohangupta"); assert.ok(!stored.includes(stu.password), "password must be stored hashed");
let S = (await login(stu.username, stu.password)).token;
const P = (await login(par.username, par.password)).token;
assert.equal((await login(stu.username, "wrong")).status, 401);
assert.equal((await call("me", { auth: S })).user.batch, "beginners-saturday");
// same name again gets a different username
const again = await call("users", { method: "POST", auth: T, body: { name: "Rohan Gupta", batch: "Beginners Saturday", withParent: false } });
assert.notEqual(again.accounts[0].username, "rohangupta"); assert.equal(again.accounts.length, 1);
// students cannot manage accounts or classes
assert.equal((await call("users", { auth: S })).status, 403);
assert.equal((await call("users", { method: "POST", auth: S, body: { name: "x", batch: "y" } })).status, 403);
assert.equal((await call("classes", { method: "POST", auth: S, body: {} })).status, 403);
assert.equal((await call("users", { auth: T })).users.length, 3);

// --- lock after too many wrong passwords ---
for (let i = 0; i < 8; i++) await login("rohangupta-parent", "bad" + i);
assert.equal((await login("rohangupta-parent", par.password)).status, 429);
db.delete("rl:rohangupta-parent");

// --- change password ---
assert.equal((await call("password", { method: "POST", auth: S, body: { oldPassword: "wrong", newPassword: "newpass99" } })).status, 401);
assert.equal((await call("password", { method: "POST", auth: S, body: { oldPassword: stu.password, newPassword: "abc" } })).status, 400);
assert.equal((await call("password", { method: "POST", auth: S, body: { oldPassword: stu.password, newPassword: "newpass99" } })).status, 200);
assert.equal((await call("me", { auth: S })).status, 401, "changing password invalidates the old session");
assert.equal((await login(stu.username, stu.password)).status, 401); assert.equal((await login(stu.username, "newpass99")).status, 200);
const rs = await call("users", { method: "POST", auth: T, body: { action: "reset", username: stu.username } });
S = (await login(stu.username, rs.password)).token;
// teacher can type a password for a student (6-40 characters) or leave it empty to get a random one
{ const k = await call("users", { method: "POST", auth: T, body: { name: "Kabir Mehta", batch: "Beginners Saturday", password: "kabir-2026" } });
  assert.equal(k.status, 200); assert.equal(k.accounts[0].password, "kabir-2026"); assert.equal((await login(k.accounts[0].username, "kabir-2026")).status, 200);
  assert.ok(!db.get("u:" + k.accounts[0].username).includes("kabir-2026"), "chosen password is stored hashed too");
  assert.equal((await call("users", { method: "POST", auth: T, body: { name: "Short Pw", batch: "B", password: "abc" } })).status, 400);
  assert.equal((await call("users", { method: "POST", auth: T, body: { name: "Long Pw", batch: "B", password: "x".repeat(41) } })).status, 400);
  assert.equal((await call("users", { method: "POST", auth: S, body: { name: "x", batch: "y", password: "abcdef" } })).status, 403, "students can not set passwords for others");
  const r1 = await call("users", { method: "POST", auth: T, body: { action: "reset", username: stu.username, password: "my-own-pass" } });
  assert.equal(r1.status, 200); assert.equal(r1.password, "my-own-pass"); assert.equal((await login(stu.username, "my-own-pass")).status, 200); assert.equal((await login(stu.username, rs.password)).status, 401);
  assert.equal((await call("users", { method: "POST", auth: T, body: { action: "reset", username: stu.username, password: "123" } })).status, 400);
  assert.equal((await login(stu.username, "my-own-pass")).status, 200, "a refused reset leaves the old password working");
  const r2 = await call("users", { method: "POST", auth: T, body: { action: "reset", username: stu.username } });   // empty = random again
  assert.equal(r2.status, 200); assert.ok(r2.password.length >= 6);
  assert.equal((await call("me", { auth: S })).status, 401);
  S = (await login(stu.username, r2.password)).token;
  await call("users", { method: "DELETE", auth: T, query: { username: k.accounts[0].username } }); }

// --- classes ---
const mk = (batch, at = "2026-11-20T11:00:00Z") => call("classes", { method: "POST", auth: T, body: { title: "Knight forks", batch, startsAt: at, durationMin: 60 } });
assert.equal((await call("classes", { method: "POST", auth: T, body: { title: "", batch: "x" } })).status, 400);
const c1 = (await mk("Beginners Saturday")).class, c2 = (await mk("Advanced Sunday")).class;
assert.equal(c1.roomName, "cs-" + c1.id);
const tl = await call("classes", { auth: T }); assert.equal(tl.classes.length, 2); assert.equal(tl.recordingReady, true);
const sl = await call("classes", { auth: S }); assert.deepEqual(sl.classes.map((c) => c.id), [c1.id]);
assert.equal((await call("classes", { auth: P })).classes.length, 1);

// --- joining ---
assert.equal((await call("join", { method: "POST", auth: P, body: { classId: c1.id } })).status, 403);
assert.equal((await call("join", { method: "POST", auth: S, body: { classId: c2.id } })).status, 404);
assert.equal((await call("join", { method: "POST", auth: S, body: { classId: "../etc" } })).status, 400);
const js = await call("join", { method: "POST", auth: S, body: { classId: c1.id } });
assert.equal(js.serverUrl, "wss://demo.livekit.cloud"); assert.equal(js.isTeacher, false);
const sg = decodeLk(js.token); assert.equal(sg.video.room, c1.roomName); assert.equal(sg.video.roomAdmin, undefined); assert.deepEqual(sg.video.canPublishSources, ["camera", "microphone", "screen_share", "screen_share_audio"]); assert.equal(sg.sub, "rohangupta");
const jt = await call("join", { method: "POST", auth: T, body: { classId: c1.id } });
const tg = decodeLk(jt.token); assert.equal(tg.video.roomAdmin, true); assert.equal(tg.video.canPublishSources, undefined); assert.equal(jt.isTeacher, true);
assert.equal((await call("join", { method: "POST", auth: S, body: { classId: c1.id, stage: "lobby" } })).token, undefined);

// --- live status + recording ---
lk.rooms[c1.roomName] = 3;
assert.equal((await call("classes", { auth: S })).classes[0].live, true);
assert.equal((await call("record", { method: "POST", auth: S, body: { classId: c1.id, action: "start" } })).status, 403);
assert.equal((await call("record", { method: "POST", auth: T, body: { classId: c1.id, action: "start" } })).started, true);
assert.equal((await call("record", { method: "POST", auth: T, body: { classId: c1.id, action: "start" } })).already, true);
assert.equal(Object.keys(lk.egress).length, 1);
assert.deepEqual((await call("recordings", { query: { classId: c1.id }, auth: S })).recordings, []);   // still recording
assert.equal((await call("record", { method: "POST", auth: T, body: { classId: c1.id, action: "stop" } })).stopped, true);
const recs = (await call("recordings", { query: { classId: c1.id }, auth: P })).recordings;
assert.equal(recs.length, 1);
const playback = new URL(recs[0].url);
assert.equal(playback.hostname, "acct.r2.cloudflarestorage.com");
assert.match(playback.pathname, /^\/recs\/recordings\/[a-f0-9]{12}\/\d+-[a-f0-9]{16}\.mp4$/);
assert.equal(playback.searchParams.get("X-Amz-Expires"), "900");
assert.ok(playback.searchParams.has("X-Amz-Signature"));
assert.equal((await call("recordings", { query: { classId: c2.id }, auth: P })).status, 404);   // other batch
// teacher left without pressing stop: recording is wrapped up once the room is empty
await call("record", { method: "POST", auth: T, body: { classId: c1.id, action: "start" } }); lk.rooms[c1.roomName] = 0;
assert.equal((await call("recordings", { query: { classId: c1.id }, auth: S })).recordings.length, 2);
assert.ok(Object.values(lk.egress).every((e) => e.stopped));

// --- progress ---
assert.equal((await call("progress", { method: "POST", body: { state: {} } })).status, 401);
assert.equal((await call("progress", { method: "POST", auth: P, body: { state: { lessons: {} } } })).status, 403);   // only students
assert.equal((await call("progress", { method: "POST", auth: T, body: { state: { lessons: {} } } })).status, 403);
assert.equal((await call("progress", { method: "POST", auth: S, body: {} })).status, 400);
assert.equal((await call("progress", { method: "POST", auth: S, body: { state: { tests: ["x".repeat(210000)] } } })).status, 413);
assert.equal((await call("progress", { auth: S })).progress, null);   // nothing saved yet
const saved = await call("progress", { method: "POST", auth: S, body: {
  state: { lv: { unlocked: 3, done: { 1: { stars: 3 } } }, practice: { a: true }, liveToken: "must-not-be-stored", hack: 1 },
  summary: { xp: 75, rank: "Pawn", puzzlesSolved: 12, puzzleLevel: 3, levelsDone: 1, lastTest: { score: 7, total: 10, tier: "Beginner" }, evil: "<script>",
    lvs: [[1, "3"], [2, "oso--"], [3, "<b>"], "junk", [0, "o"]], bs: { learn: 1, name: 2, find: 3, timed: 9, pieces: [3, 9, 2, 1, 0, 3, 3], lv: 108, rules: 4, rpz: 99, pname: 2, evil: 1 },
    insight: { first: [6, 3, 1, 1], themes: [["fork", 4, 1], ["<b>pin", 3, 3], "junk"], misses: [[2, 4, "s", "2026-11-15"], [1, 0, "<x>", "<img>"]], extra: 1 } } } });
assert.equal(saved.status, 200); assert.ok(saved.at);
const mine = (await call("progress", { auth: S })).progress;
assert.deepEqual(Object.keys(mine.state).sort(), ["lv", "practice"], "only progress fields are stored");
const board = await call("progress", { auth: T });
const row = board.students.find((x) => x.username === stu.username);
assert.deepEqual(row.summary.insight.first, [6, 3, 1, 1]); assert.deepEqual(row.summary.insight.themes, [["fork", 4, 1], ["bpin", 3, 3]]);
assert.deepEqual(row.summary.insight.misses, [[2, 4, "s", "2026-11-15"], [1, 0, "w", ""]]); assert.equal(row.summary.insight.extra, undefined);
assert.equal(row.summary.puzzlesSolved, 12); assert.equal(row.summary.lastTest.score, 7); assert.equal(row.summary.evil, undefined);
assert.deepEqual(row.summary.lvs, [[1, "3"], [2, "oso--"]], "level puzzle list is cleaned");
assert.deepEqual(row.summary.bs, { learn: 1, name: 2, find: 3, timed: 9, pieces: [3, 3, 2, 1, 0, 3], lv: 108, rules: 4, rpz: 42, pname: 2, ln: 0, lnm: 0, lnd: 0 }, "chess basics summary is cleaned and limited");
{
  const writes = await Promise.all([1, 2].map(i => call("progress", { method: "POST", auth: S,
    body: { revision: saved.revision, state: { ...mine.state, p0: { learn: i } }, summary: row.summary } })));
  assert.deepEqual(writes.map(r => r.status).sort(), [200, 409], "a simultaneous snapshot must not silently replace the first");
}
{
  // An app from before 3 Dec 2026 (a tab left open for days) sends no revision: the server merges instead of refusing forever.
  const before = (await call("progress", { auth: S })).progress;
  const old = await call("progress", { method: "POST", auth: S, body: { state: { lv: { unlocked: 5, done: { 4: { stars: 2, count: 10 } } }, practice: { z: true } }, summary: { puzzlesSolved: 30 } } });
  assert.equal(old.status, 200, "an old app's save is accepted");
  const after = (await call("progress", { auth: S })).progress.state;
  assert.equal(after.lv.unlocked, 5); assert.ok(after.lv.done[4] && after.lv.done[1], "both copies' levels are kept");
  assert.ok(after.practice.z && Object.keys(after.practice).length >= Object.keys(before.state.practice || {}).length, "nothing already saved is lost");
  let t = (await call("progress", { auth: T })).students.find((x) => x.username === stu.username);
  assert.equal(t.sync.m, "old-app");
  // A new app that reports a problem: the teacher sees it; a clean save clears it
  const cur = (await call("progress", { auth: S })).progress;
  const d = await call("progress", { method: "POST", auth: S, body: { revision: cur.revision, state: cur.state, summary: {}, diag: "summary: boom" } });
  t = (await call("progress", { auth: T })).students.find((x) => x.username === stu.username); assert.equal(t.sync.m, "summary: boom");
  await call("progress", { method: "POST", auth: S, body: { revision: d.revision, state: cur.state, summary: {} } });
  t = (await call("progress", { auth: T })).students.find((x) => x.username === stu.username); assert.equal(t.sync, null, "a clean save clears the warning");
  assert.ok(t.summary.puzzlesSolved > 0 && t.summary.puzzleLevel >= 5, "an empty summary from the app is rebuilt from the saved levels, so the teacher never sees zeros");
  // Debugger: the newest app error reaches the teacher, trimmed to the known fields
  const c2 = (await call("progress", { auth: S })).progress;
  await call("progress", { method: "POST", auth: S, body: { revision: c2.revision, state: c2.state, summary: {},
    debug: { t: Date.now() - 1000, a: "render drill", m: "x is undefined", r: "drill", okAt: "practice: pin #3: played Bb5", n: 2, errors: 3, before: ["✓ nav: → drill", "✗ render drill: BROKE"], junk: "x".repeat(9000), stack: "y".repeat(5000) } } });
  t = (await call("progress", { auth: T })).students.find((x) => x.username === stu.username);
  assert.equal(t.debug.a, "render drill"); assert.equal(t.debug.okAt, "practice: pin #3: played Bb5"); assert.equal(t.debug.n, 2);
  assert.equal(t.debug.junk, undefined); assert.ok(t.debug.stack.length <= 600); assert.equal(t.debug.before.length, 2);
}
assert.equal(board.students.some((x) => x.role === "parent"), false, "parents are not listed");
assert.equal(board.students.find((x) => x.username !== stu.username).summary, null);   // never synced
// "last opened": set when a student signs in or the app calls /me; null for a student who never signed in
assert.ok(row.seen > 0); assert.equal(board.students.find((x) => x.username !== stu.username).seen, null);
{ const before = row.seen; await new Promise((r) => setTimeout(r, 5)); await call("me", { auth: S });
  const again = (await call("progress", { auth: T })).students.find((x) => x.username === stu.username); assert.ok(again.seen > before);
  const ul = (await call("users", { auth: T })).users; assert.ok(ul.find((x) => x.username === stu.username).seen > 0); }

// --- class-specific trial invitations ---
process.env.DEMO_PASSWORD = "retired-test-login";
assert.equal((await login("demo", process.env.DEMO_PASSWORD)).status, 401);
assert.equal((await call("users", { auth: T })).demo, undefined);
const trial = (await mk("Beginners Saturday", new Date(Date.now() + 10 * 60000).toISOString())).class;
const { invite } = await call("classes", { method: "POST", auth: T, body: { action: "invite", classId: trial.id } });
assert.ok(invite);
const guest = (id, name) => call("join", { method: "POST", body: { invite, classId: id, name } });
assert.equal((await guest(trial.id)).code, "name");
assert.equal((await guest(c2.id, "Kabir")).status, 403);
const j1 = await guest(trial.id, "  Riya   Shah ");
const j2 = await guest(trial.id, "Kabir");
assert.equal(j1.status, 200); assert.equal(j1.userName, "Riya Shah (demo)"); assert.equal(j2.status, 200);
assert.notEqual(decodeLk(j1.token).sub, decodeLk(j2.token).sub, "two visitors on the demo login get different identities");
assert.equal((await call("me", { auth: invite })).status, 401);
const edited = await call("classes", { method: "POST", auth: T, body: { action: "edit", classId: trial.id,
  title: "Rescheduled trial", batch: trial.batchName, startsAt: new Date(Date.now() + 20 * 60000).toISOString(), durationMin: 45 } });
assert.equal(edited.class.id, trial.id);
assert.equal((await guest(trial.id, "Kabir")).status, 403, "rescheduling revokes old invitations");
const invite2 = (await call("classes", { method: "POST", auth: T, body: { action: "invite", classId: trial.id } })).invite;
lk.rooms[trial.roomName] = 2;
lk.participants[trial.roomName] = [stu.username];
const priorRemovals = lk.calls.filter(name => name === "RoomService/RemoveParticipant").length;
assert.equal((await call("classes", { method: "POST", auth: T, body: { action: "end", classId: trial.id } })).status, 200);
assert.equal(lk.rooms[trial.roomName], undefined);
assert.equal(lk.calls.filter(name => name === "RoomService/RemoveParticipant").length - priorRemovals, 3, "connected students and previously issued guest tickets are revoked");
assert.equal((await call("join", { method: "POST", body: { invite: invite2, classId: trial.id, name: "Kabir" } })).code, "class-ended");
assert.equal((await call("join", { method: "POST", auth: S, body: { classId: trial.id } })).code, "class-ended");
await call("classes", { method: "DELETE", auth: T, query: { id: trial.id } });
// a student called "Demo" or "Teacher" can't take those usernames
const named = await call("users", { method: "POST", auth: T, body: { name: "Demo", batch: "Beginners Saturday" } });
assert.notEqual(named.accounts[0].username, "demo");

const assignment = await call("progress", { method: "POST", query: { x: "assignments" }, auth: T,
  body: { title: "Finish level one", batch: "Beginners Saturday", kind: "level", level: 1, due: "2026-12-18" } });
assert.equal(assignment.status, 200);
assert.equal((await call("progress", { query: { x: "assignments" }, auth: S })).assignments[0].status, "done");
assert.equal((await call("progress", { query: { x: "assignments" }, auth: T })).assignments[0].students.find(s => s.name === stu.name).status, "done");
assert.equal((await call("progress", { method: "DELETE", query: { x: "assignments", id: assignment.assignment.id }, auth: S })).status, 403);
assert.equal((await call("progress", { query: { x: "assignments" }, auth: P })).assignments[0].status, "done");
assert.equal((await call("progress", { query: { x: "assignments", student: "elsewhere" }, auth: P })).status, 403);

// Class challenges: the teacher runs one for a batch; classmates see first names and scores worked out from saved progress.
const today = new Date().toISOString().slice(0, 10);
const challenge = await call("progress", { method: "POST", query: { x: "challenges" }, auth: T,
  body: { title: "Fork week", batch: "Beginners Saturday", metric: "xp", start: today, days: 7 } });
assert.equal(challenge.status, 200);
assert.equal(challenge.challenge.end > today, true);
assert.equal((await call("progress", { method: "POST", query: { x: "challenges" }, auth: T, body: { title: "x", batch: "Beginners Saturday", metric: "time", start: today, days: 7 } })).status, 400);
assert.equal((await call("progress", { method: "POST", query: { x: "challenges" }, auth: T, body: { title: "x", batch: "Beginners Saturday", metric: "xp", start: today, days: 30 } })).status, 400);
assert.equal((await call("progress", { method: "POST", query: { x: "challenges" }, auth: S, body: { title: "x", batch: "Beginners Saturday", metric: "xp", start: today, days: 3 } })).status, 403);
const seenByStudent = (await call("progress", { query: { x: "challenges", today }, auth: S })).challenges;
assert.equal(seenByStudent.length, 1);
const myRow = seenByStudent[0].board.find(r => r.me);
assert.ok(myRow, "the student finds their own row");
assert.equal(myRow.name, stu.name.split(" ")[0], "classmates only see first names");
assert.equal((await call("progress", { query: { x: "challenges", today }, auth: P })).challenges[0].board.some(r => r.me), true);
assert.equal((await call("progress", { query: { x: "challenges" }, auth: T })).challenges[0].board.length >= 1, true);
assert.equal((await call("progress", { method: "DELETE", query: { x: "challenges", id: challenge.challenge.id }, auth: S })).status, 403);
assert.equal((await call("progress", { method: "DELETE", query: { x: "challenges", id: challenge.challenge.id }, auth: T })).status, 200);
assert.equal((await call("progress", { query: { x: "challenges", today }, auth: S })).challenges.length, 0);
{
  const { challengeScore } = await import("../api/_challenges.js");
  const job = { metric: "xp", start: "2026-12-01", end: "2026-12-07" };
  assert.equal(challengeScore(job, { days: { "2026-11-30": 50, "2026-12-01": 20, "2026-12-07": 15, "2026-12-08": 99 } }), 35);
  assert.equal(challengeScore({ ...job, metric: "daily" }, { eg: { d3: { "2026-12-02": 1, "2026-12-09": 1 } } }), 1);
  assert.equal(challengeScore({ ...job, metric: "puzzles" }, null, { list: [["a", "p1", "fork", 1, 5, 0, "2026-12-02"], ["b", "p1", "fork", 1, 5, 0, "2026-12-03"], ["c", "p2", "pin", 0, 5, 0, "2026-12-03"], ["d", "p3", "pin", 1, 5, 0, "2026-11-20"]] }), 1);
}

// A series is saved once, including if the teacher retries the same request.
const orig = new Date(Date.now() + 5 * 60000);
const schedule = [0, 7, 14].map(days => new Date(+orig + days * 86400000).toISOString());
const weekly = { title: "Weekly chess", batch: "Beginners Saturday", startsAt: schedule[0], durationMin: 60,
  schedule, requestId: "98c9bead-44ad-487e-8348-cca2628fbdab" };
const series = await call("classes", { method: "POST", auth: T, body: weekly });
assert.equal(series.status, 200);
assert.deepEqual(series.classes.map(c => c.startsAt), schedule);
assert.deepEqual(series.classes.map(c => c.series.position), [1, 2, 3]);
assert.deepEqual((await call("classes", { method: "POST", auth: T, body: weekly })).classes, series.classes);
assert.equal((await call("classes", { method: "POST", auth: T, body: { ...weekly, title: "Conflicting retry" } })).status, 409);
assert.equal((await call("classes", { method: "POST", auth: T, body: { ...weekly, schedule: [schedule[0], schedule[2]] } })).status, 400);

// Attendance requires the student and teacher to actually be in the same room.
const attend = who => call("classes", { method: "POST", auth: who, body: { action: "attend", classId: series.classes[0].id } });
const room = series.classes[0].roomName;
assert.equal((await attend(P)).status, 403);
assert.equal((await attend(S)).attended, false);
lk.participants[room] = [stu.username];
assert.equal((await attend(S)).attended, false);
lk.participants[room].push("teacher");
assert.equal((await attend(S)).attended, true);
assert.equal((await attend(S)).attended, true);
assert.equal((await call("classes", { auth: S })).classes.find(c => c.id === series.classes[0].id).attended, true);
assert.equal((await call("classes", { auth: P, query: { attendance: series.classes[0].id } })).status, 403);
assert.ok((await call("classes", { auth: T, query: { attendance: series.classes[0].id } })).attendance.find(r => r.name === stu.name).attendedAt);
const parentReport = await call("progress", { auth: P, query: { x: "attempts" } });
assert.equal(parentReport.attendance.length, 1);
assert.equal(parentReport.attendance[0].title, "Weekly chess");
for (const cls of series.classes) assert.equal((await call("classes", { method: "DELETE", auth: T, query: { id: cls.id } })).ok, true);
assert.deepEqual((await call("classes", { method: "POST", auth: T, body: weekly })).classes, [], "retrying a series does not recreate removed classes");

// --- backup and keep-alive ---
assert.equal((await call("backup", { auth: S })).status, 403);
const bk = await call("backup", { auth: T });
assert.equal(bk.status, 200); assert.ok(bk.data["u:" + stu.username] && bk.data["c:" + c1.id]);
assert.ok(bk.data["p:" + stu.username], "progress is in the backup");
assert.ok(!JSON.stringify(bk).includes(stu.password), "no plain-text passwords in the backup");
{
  db.set("t:" + stu.username, JSON.stringify({ list: [{ id: "sample" }] }));
  const { exportBackup, restoreBackup } = await import("../api/_backup-data.js");
  assert.equal((await exportBackup()).data["t:" + stu.username], undefined);
  const archive = await exportBackup({ privateData: true }), before = new Map(db);
  assert.ok(archive.data["t:" + stu.username]);
  assert.ok(archive.data["attendance:" + stu.username]);
  assert.ok(archive.data["series:" + weekly.requestId]);
  db.clear();
  assert.equal((await restoreBackup(archive)).applied, false);
  assert.equal(db.size, 0);
  await restoreBackup(archive, { apply: true });
  assert.deepEqual((await exportBackup({ privateData: true })).data, archive.data);
  await restoreBackup(archive, { apply: true });
  db.clear(); before.forEach((v,k)=>db.set(k,v));
}
assert.equal((await call("keepalive")).ok, true); assert.ok(db.has("keepalive"));

// --- delete ---
lk.rooms[c2.roomName] = 3;   // people are in the class
assert.equal((await call("classes", { method: "DELETE", auth: T, query: { id: c2.id } })).ok, true);
assert.equal(lk.rooms[c2.roomName], undefined, "deleting a live class closes its room");
assert.equal((await call("classes", { auth: T })).classes.length, 1);
assert.equal((await call("users", { method: "DELETE", auth: T, query: { username: stu.username } })).ok, true);
assert.equal((await call("me", { auth: S })).status, 401);   // deleted account is cut off
assert.equal(db.has("p:" + stu.username) || db.has("ps:" + stu.username), false, "progress removed with the account");

// --- missing settings give a friendly message ---
delete process.env.LIVEKIT_API_KEY;
const noLive = await call("join", { method: "POST", auth: P, body: { classId: c1.id } });
assert.equal(noLive.status, 503); assert.match(noLive.error, /LIVEKIT_API_KEY/);
console.log("All API checks passed.");

// Batches typed differently still match ("Batch 1" == "batch1").
{
  const lib = await import("../api/_lib.js");
  assert.equal(lib.sameBatch("batch-1", "batch1"), true);
  assert.equal(lib.sameBatch("Beginners Saturday", "beginners-saturday"), true);
  assert.equal(lib.sameBatch("batch1", "batch2"), false);
  assert.equal(lib.sameBatch("", ""), false);
  assert.equal(lib.canSee({ role: "student", batch: "batch1" }, { batch: "batch-1" }), true);
  console.log("Batch matching checks passed.");
}

// Merging a device with no pm and one whose pm has zero tries must keep the counts (a lost pm.n blanked one student's teacher summary).
{
  const { mergeProgress } = await import("../api/_merge.js");
  const fresh = { n: [0, 0, 0, 0], th: {}, miss: [] };
  for (const [a, b] of [[{}, { pm: fresh }], [{ pm: fresh }, {}], [{ pm: { miss: [] } }, { pm: fresh }]]) {
    const m = mergeProgress(a, b);
    if (!Array.isArray(m.pm?.n) || !m.pm.th) throw new Error("pm counts lost in merge: " + JSON.stringify(m.pm));
  }
  console.log("Progress merge keeps puzzle-mistake counts.");
}
