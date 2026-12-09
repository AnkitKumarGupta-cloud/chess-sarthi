// Content checks: beginner puzzle mix, theme tags, Practice goals and the Tests question bank.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Chess } from "chess.js";

const lv = JSON.parse(readFileSync(new URL("../public/levels.json", import.meta.url))).levels;
const isMate = (p) => p[4].split(" ").some((t) => t === "mate" || t.startsWith("mateIn"));

// every puzzle has at least one theme, so hints and weak-theme tracking work
for (const l of lv) for (const p of l) assert.ok(p[4].trim(), p[0] + " has a theme");

// levels 1-10: checkmates are under half, with free-piece and save-your-piece puzzles in every level
{
  let all = 0, mates = 0;
  lv.slice(0, 10).forEach((l, i) => {
    all += l.length; mates += l.filter(isMate).length;
    assert.ok(l.filter((p) => p[4].includes("hangingPiece")).length >= 4, "level " + (i + 1) + " has free-piece puzzles");
    assert.ok(l.filter((p) => p[4].includes("savePiece")).length >= 3, "level " + (i + 1) + " has save-your-piece puzzles");
  });
  assert.ok(mates / all < 0.4, "early levels are not mostly checkmates (" + mates + "/" + all + ")");
}

// save-your-piece puzzles: the opponent attacks one of our pieces and the answer moves that piece
for (const l of lv) for (const p of l) if (p[4].includes("savePiece")) {
  const g = new Chess(p[1]); const [a, b] = p[2].split(" ");
  g.move({ from: a.slice(0, 2), to: a.slice(2, 4) });
  const piece = g.get(b.slice(0, 2)); assert.ok(piece && piece.color === g.turn(), p[0] + " moves our own piece");
  { const f = g.fen().split(" "); f[1] = f[1] === "w" ? "b" : "w"; f[3] = "-"; const h = new Chess(f.join(" "));
    assert.ok(h.moves({ verbose: true }).some((m) => m.to === b.slice(0, 2)), p[0] + " piece starts under attack"); }
  g.move({ from: b.slice(0, 2), to: b.slice(2, 4), promotion: "q" });
}

// Practice: no chapter is left without a way to finish, and FENs load
{
  const prac = JSON.parse(readFileSync(new URL("../public/practice.json", import.meta.url)));
  for (const t of prac.topics) for (const c of t.chapters) {
    new Chess(c.fen);
    assert.ok(c.goal || c.line.length, t.title + " / " + c.name + " has a goal or a line");
  }
  const size = (title) => prac.topics.find((t) => t.title === title).chapters.length;
  for (const t of ["Zugzwang", "Zwischenzug", "Undermining", "Interference", "Greek Gift", "Counter Check"]) assert.ok(size(t) >= 10, t + " has at least 10 positions");
  assert.equal(new Set(prac.topics.map((t) => t.title)).size, prac.topics.length, "topic titles are unique");
}

// Tests: each tier has a big enough bank that a regular student does not see repeats quickly
{
  const src = readFileSync(new URL("../public/app/main.js", import.meta.url), "utf8");
  const i = src.indexOf("const QBANK="), j = src.indexOf("QNEW.forEach");
  const QB = new Function(src.slice(i, j) + "QNEW.forEach((t,i)=>QBANK[i].push(...t));return QBANK")();
  QB.forEach((t, k) => {
    assert.ok(t.length >= 30, "tier " + k + " has 30+ questions");
    assert.equal(new Set(t.map((q) => q.q)).size, t.length, "tier " + k + " has no repeated question");
    for (const q of t) assert.ok(q.o.length === 4 && q.a >= 0 && q.a < 4 && new Set(q.o).size === 4, q.q);
  });
  console.log("Content OK: " + QB.map((t) => t.length).join("/") + " questions per tier");
}
console.log("Puzzle levels OK: every puzzle tagged, early levels mixed");
