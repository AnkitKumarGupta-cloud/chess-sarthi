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
await lib.putUser({ username: par.username, name: "Rohan Gupta", role: "parent", batch: "beginners-saturday", batchName: "Beginners Saturday", pw: lib.hashPassword(par.password), createdAt: Date.now() }); assert.match(stu.password, /^[a-z2-9]{8}$/);
const stored = db.get("u:rohangupta"); assert.ok(!stored.includes(stu.password), "password must be stored hashed");
const S = (await login(stu.username, stu.password)).token, P = (await login(par.username, par.password)).token;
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
assert.equal((await login(stu.username, stu.password)).status, 401); assert.equal((await login(stu.username, "newpass99")).status, 200);
const rs = await call("users", { method: "POST", auth: T, body: { action: "reset", username: stu.username } });
assert.equal((await login(stu.username, rs.password)).status, 200);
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
  assert.equal(r2.status, 200); assert.ok(r2.password.length >= 6); assert.equal((await login(stu.username, r2.password)).status, 200);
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
assert.equal(recs.length, 1); assert.match(recs[0].url, /^https:\/\/pub-demo\.r2\.dev\/recordings\/[a-f0-9]{12}\/\d+-[a-f0-9]{16}\.mp4$/);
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
    lvs: [[1, "3"], [2, "oso--"], [3, "<b>"], "junk", [0, "o"]], bs: { learn: 1, name: 2, find: 3, timed: 9, pieces: [3, 9, 2, 1, 0, 3, 3], lv: 12, rules: 4, rpz: 99, pname: 2, evil: 1 },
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
assert.deepEqual(row.summary.bs, { learn: 1, name: 2, find: 3, timed: 9, pieces: [3, 3, 2, 1, 0, 3], lv: 12, rules: 4, rpz: 16, pname: 2 }, "chess basics summary is cleaned and limited");
assert.equal(board.students.some((x) => x.role === "parent"), false, "parents are not listed");
assert.equal(board.students.find((x) => x.username !== stu.username).summary, null);   // never synced
// "last opened": set when a student signs in or the app calls /me; null for a student who never signed in
assert.ok(row.seen > 0); assert.equal(board.students.find((x) => x.username !== stu.username).seen, null);
{ const before = row.seen; await new Promise((r) => setTimeout(r, 5)); await call("me", { auth: S });
  const again = (await call("progress", { auth: T })).students.find((x) => x.username === stu.username); assert.ok(again.seen > before);
  const ul = (await call("users", { auth: T })).users; assert.ok(ul.find((x) => x.username === stu.username).seen > 0); }

// --- demo login (one shared, permanent login; password = DEMO_PASSWORD) ---
delete process.env.DEMO_PASSWORD;
assert.equal((await login("demo", "ankit@12")).status, 401);                        // off until the setting exists
assert.equal((await call("users", { auth: T })).demo, null);
process.env.DEMO_PASSWORD = "ankit@12";
assert.equal((await login("demo", "wrong")).status, 401);
const DM = (await login("Demo", "ankit@12")).token;
assert.equal((await call("me", { auth: DM })).user.role, "demo");
assert.deepEqual((await call("users", { auth: T })).demo, { username: "demo", password: "ankit@12" });   // teacher sees it to share
assert.equal((await call("classes", { auth: DM })).classes.length, (await call("classes", { auth: T })).classes.length);   // any class
assert.equal((await call("join", { method: "POST", auth: DM, body: { classId: c1.id } })).code, "name");     // must type a name
const j1 = await call("join", { method: "POST", auth: DM, body: { classId: c1.id, name: "  Riya   Shah " } });
const j2 = await call("join", { method: "POST", auth: DM, body: { classId: c2.id, name: "Kabir" } });
assert.equal(j1.status, 200); assert.equal(j1.userName, "Riya Shah (demo)"); assert.equal(j2.status, 200);
assert.notEqual(decodeLk(j1.token).sub, decodeLk(j2.token).sub, "two visitors on the demo login get different identities");
assert.equal((await call("password", { method: "POST", auth: DM, body: { oldPassword: "ankit@12", newPassword: "hacked123" } })).status, 403);
assert.equal((await call("progress", { method: "POST", auth: DM, body: { state: { lessons: {} } } })).status, 403);
assert.equal((await call("users", { auth: DM })).status, 403);
assert.equal((await call("classes", { method: "POST", auth: DM, body: {} })).status, 403);
// a student called "Demo" or "Teacher" can't take those usernames
const named = await call("users", { method: "POST", auth: T, body: { name: "Demo", batch: "Beginners Saturday" } });
assert.notEqual(named.accounts[0].username, "demo");

// --- backup and keep-alive ---
assert.equal((await call("backup", { auth: S })).status, 403);
const bk = await call("backup", { auth: T });
assert.equal(bk.status, 200); assert.ok(bk.data["u:" + stu.username] && bk.data["c:" + c1.id]);
assert.ok(bk.data["p:" + stu.username], "progress is in the backup");
assert.ok(!JSON.stringify(bk).includes(stu.password), "no plain-text passwords in the backup");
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
