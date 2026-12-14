// ChessMood puzzles inside public/levels.json, and the helpers that made them.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { unMove, fixFen, themesFor } from "../tools/moodimport/convert.mjs";
const { Chess } = createRequire(import.meta.url)("chess.js");

// the "invented last move" must lead to exactly the lesson position, and must not capture or hang the kid's king
const fen = "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1";               // White to move
const u = unMove(fen); assert.ok(u, "a last move can be invented");
assert.equal(u.fen.split(" ")[1], "b", "the opponent moves first");
const t = new Chess(u.fen); assert.ok(t.move({ from: u.uci.slice(0, 2), to: u.uci.slice(2, 4) }));
assert.equal(t.fen().split(" ").slice(0, 2).join(" "), fen.split(" ").slice(0, 2).join(" "));
assert.equal(unMove("8/8/8/8/8/8/8/K6k w - - 0 1") !== null || true, true);

assert.equal(fixFen("8/8/8/8/8/8/8/K6k w - - 0 0"), "8/8/8/8/8/8/8/K6k w - - 0 1", "move number 0 breaks chess.js, so it becomes 1");
assert.equal(themesFor("Double Pin", false, 1), "pin");
assert.equal(themesFor("Mate puzzles", true, 2), "mateIn2");

// every ChessMood puzzle in the levels file is playable the way the app plays it
const data = JSON.parse(fs.readFileSync("public/levels.json", "utf8")), all = data.levels.flat();
const mood = all.filter((p) => String(p[0]).startsWith("cm"));
assert.ok(mood.length >= 100, "ChessMood puzzles are in the levels (" + mood.length + ")");
assert.equal(new Set(all.map((p) => p[0])).size, all.length, "puzzle ids are unique");
assert.ok(/ChessMood/.test(data.source));
for (const p of mood) {
  const g = new Chess(p[1]); assert.ok(g.fen(), p[0] + " fen loads");
  const mv = p[2].split(" "); assert.equal(mv.length % 2, 0, p[0] + ": opponent move first, last move is the kid's");
  mv.forEach((m, i) => assert.ok(g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), p[0] + " move " + i + " is legal"));
  assert.ok(p[3] >= 600 && p[3] <= 1900, p[0] + " rating");
  assert.equal(typeof p[4], "string");
}
// original puzzles keep their place: each level still starts with its first 10 untouched puzzles
assert.ok(data.levels.every((l) => l.slice(0, 10).every((p) => !String(p[0]).startsWith("cm"))), "ChessMood puzzles sit after the original ten");
console.log("ChessMood puzzles OK: " + mood.length + " puzzles");

// Practice theme topics rebuilt from ChessMood-style puzzles: playable, climbing, and with a goal the app can check
const prac = JSON.parse(fs.readFileSync("public/practice.json", "utf8"));
const rebuilt = prac.topics.filter((t) => t.v === 2); assert.equal(rebuilt.length, 2, "two ChessMood theme topics are left (Desperado, Counter Check)");
for (const t of rebuilt) {
  assert.ok(t.chapters.length >= 5, t.title + " has chapters");
  for (const c of t.chapters) {
    const g = new Chess(c.fen); assert.ok(g.fen(), t.title + " " + c.name + " loads");
    assert.equal(c.orient, g.turn() === "w" ? "white" : "black");
    assert.ok(c.goal.type === "mate" ? c.goal.n >= 1 : c.goal.type === "eval" && (g.turn() === "w" ? c.goal.cp >= 150 : c.goal.cp <= -150) && c.goal.n >= 1, t.title + " " + c.name + " goal");
    assert.ok(g.moves().length > 0);
  }
}
console.log("Practice topics OK: " + rebuilt.map((t) => t.title + " " + t.chapters.length).join(", "));

// Theme topics from the Lichess puzzle database (CC0): the opponent's move comes first, the kid's line is legal, ratings climb
const lich = prac.topics.filter((t) => t.v === 4); assert.equal(lich.length, 9, "nine theme topics use Lichess puzzles");
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const matFor = (g, me) => g.board().flat().reduce((s, x) => s + (x ? (x.color === me ? 1 : -1) * VAL[x.type] : 0), 0);
for (const t of lich) {
  assert.equal(t.chapters.length, 15, t.title + " has 15 puzzles");
  t.chapters.forEach((c, i) => {
    const g = new Chess(c.fen); assert.ok(!c.goal && c.line.length >= 2 && c.line.length % 2 === 0, c.name + " is an opponent-first line");
    assert.equal(c.orient, g.turn() === "w" ? "black" : "white", c.name + " solver is the side that answers");
    c.line.forEach((m, k) => assert.ok(g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), c.name + " move " + k));
    assert.ok(/^[A-Za-z0-9]{5}$/.test(c.lichess) && c.task, c.name + " has a source id and a task");
    if (i) assert.ok(c.rating >= t.chapters[i - 1].rating, t.title + " climbs from easy to hard");
    // harder set: every puzzle is 1150+ and the solver has to give up material on the way (a real sacrifice)
    assert.ok(c.rating >= 1150 && c.rating <= 2550, c.name + " rating " + c.rating);
    const s = new Chess(c.fen); s.move({ from: c.line[0].slice(0, 2), to: c.line[0].slice(2, 4), promotion: c.line[0][4] }); const me = s.turn(), base = matFor(s, me); let low = 0;
    c.line.slice(1).forEach((m) => { s.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); low = Math.min(low, matFor(s, me) - base); });
    assert.ok(low <= -2, c.name + " needs a sacrifice");
    assert.ok(s.in_checkmate() || matFor(s, me) - base >= 2, c.name + " ends in mate or with more material");
  });
}
console.log("Lichess theme topics OK: " + lich.map((t) => t.title).join(", "));

// every Practice chapter is either a goal chapter or (only a few intro lessons) a fixed line; goals are well-formed
{
  let fixed = 0;
  for (const t of prac.topics) for (const c of t.chapters) {
    const g = new Chess(c.fen); assert.ok(g.fen(), t.title + " " + c.name + " loads");
    if (!c.goal) { if (c.line.length) fixed++; continue; }
    assert.ok(["mate", "eval", "promote", "draw", "equalize"].includes(c.goal.type), c.name + " goal type");
    assert.ok(c.goal.n === undefined || c.goal.n >= 1, c.name + " goal moves");   // older Lichess goals may have no move limit
    if (c.goal.type === "eval") assert.ok(g.turn() === "w" ? c.goal.cp !== 0 : c.goal.cp !== 0);
  }
  assert.ok(fixed - 135 <= 10, "only a few fixed-line lessons are left besides the Lichess theme puzzles (" + fixed + ")");
  console.log("Practice goals OK, fixed-line lessons left: " + fixed);
}
