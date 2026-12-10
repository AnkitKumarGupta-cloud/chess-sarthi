// Checks every Basics level in public/app/learn.js: legal, solvable, and with the intended answers only.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { Chess } = require("chess.js");
const ctx = { Chess, p0: () => ({}), console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../public/app/learn.js", import.meta.url), "utf8") + ";Object.assign(this,{LN_ST,lParse,lSolve,lDanger,lMoves,lPlay,lnSolutions});", ctx);
const { LN_ST, lParse, lSolve, lDanger, lMoves, lPlay, lnSolutions } = ctx;
let n = 0;
// Positions must be reachable: one king each, side not to move is not in check, no pawns on the end rows,
// castling rights match where king and rooks stand, and an en passant square has a pawn that really just jumped.
function legalPosition(fen, tag) {
  const [rows, turn, castle, ep] = fen.split(" ");
  const B = {}; rows.split("/").forEach((r, i) => { let f = 0; for (const ch of r) { if (/\d/.test(ch)) f += +ch; else { B["abcdefgh"[f] + (8 - i)] = ch; f++; } } });
  const count = c => Object.values(B).filter(x => x === c).length;
  assert.equal(count("K"), 1, tag + ": one white king"); assert.equal(count("k"), 1, tag + ": one black king");
  assert.ok(!Object.entries(B).some(([sq, p]) => /p/i.test(p) && /[18]/.test(sq[1])), tag + ": no pawn on the first or last row");
  const other = new Chess(fen.replace(" " + turn + " ", " " + (turn === "w" ? "b" : "w") + " ").replace(/ [a-h][36] /, " - "));
  assert.ok(!other.in_check(), tag + ": the side not to move is not in check");
  const need = { K: ["e1", "K", "h1", "R"], Q: ["e1", "K", "a1", "R"], k: ["e8", "k", "h8", "r"], q: ["e8", "k", "a8", "r"] };
  for (const c of castle.replace("-", "")) { const [ks, kp, rs, rp] = need[c]; assert.ok(B[ks] === kp && B[rs] === rp, tag + ": castling right " + c + " matches the board"); }
  if (ep !== "-") {
    const f = ep[0], up = turn === "w"; const pawnSq = f + (up ? 5 : 4), from = f + (up ? 7 : 2);
    assert.equal(B[pawnSq], up ? "p" : "P", tag + ": a pawn really jumped past " + ep);
    assert.ok(!B[ep] && !B[from], tag + ": the squares it jumped over are empty");
  }
}
const ids = new Set();
for (const s of LN_ST) {
  assert.ok(!ids.has(s.id), "unique stage id " + s.id); ids.add(s.id);
  assert.ok(s.lv.length >= 4, s.id + " has at least 4 levels");
  s.lv.forEach((L, i) => {
    const tag = `${s.id} level ${i + 1}`;
    assert.ok(L, tag + " exists");
    n++;
    if (s.kind === "go") {
      const st = lParse(L);
      const d = lDanger(st);
      assert.ok(!d.has(st.at), tag + ": start square is not attacked");
      st.stars.forEach(x => { assert.ok(!d.has(x), tag + ": star " + x + " is safe"); });
      const r = lSolve(st, 30);
      assert.ok(r, tag + " is solvable");
      if (L.cap) assert.ok(Object.keys(st.en).length > 0, tag + " has pieces to capture");
      else {
        assert.equal(st.stars.length, i + 1, tag + " has one star per level number");
        assert.equal(new Set(st.stars).size, st.stars.length, tag + " has no duplicate stars");
        assert.equal(r.par, st.stars.length, tag + " collects one star per move on the shortest route");
        if (i < 5) {
          const choices = lMoves(st).filter(to => st.stars.includes(to) || st.en[to]).map(to => lPlay(st, to));
          assert.equal(choices.length, 2, tag + " offers two opening choices");
          assert.ok(choices.every(choice => !choice.lost.length), tag + " both choices are safe");
          assert.equal(choices.filter(choice => choice.won || lSolve(choice.st, r.par - 1)).length, 1,
            tag + " offers exactly one opening that can collect every star in time");
        }
      }
      if (i > 0) { const prev = lSolve(lParse(s.lv[i - 1]), 30).par; assert.ok(r.par >= Math.min(prev, 4) - 1, tag + " does not get much easier than the level before"); }
    } else {
      const g = new Chess(L.fen);
      assert.equal(g.fen().split(" ").slice(0, 4).join(" "), L.fen.split(" ").slice(0, 4).join(" "), tag + ": fen loads");
      assert.ok(!g.in_checkmate() && !g.in_stalemate(), tag + " is not already over");
      legalPosition(L.fen, tag);
      if (L.q) {
        assert.ok(Array.isArray(L.a) && L.a.length >= 2 && L.a[L.ok], tag + ": question has answers and a right one");
        assert.ok(L.t && L.why && L.no, tag + ": question has a task, a reason and a nudge");
        const ms = g.moves({ verbose: true });
        if (L.v === "nocastle") assert.ok(!ms.some(m => /[kq]/.test(m.flags)), tag + ": castling really is impossible");
        if (L.v === "noep") assert.ok(!ms.some(m => m.flags.includes("e")), tag + ": en passant really is impossible");
        if (L.v === "notstale") {
          const kingMoves = ms.filter(m => m.piece === "k");
          assert.ok(!g.in_check() && !kingMoves.length && ms.length > 0, tag + ": king is stuck but another piece can move");
        }
        assert.ok(["nocastle", "noep", "notstale"].includes(L.v), tag + ": question is checked");
        return;
      }
      const sol = lnSolutions(L, g);
      assert.ok(sol.length >= 1, tag + " has an answer");
      assert.ok(sol.length <= 4, tag + " has few answers (" + sol.map(m => m.san).join(", ") + ")");
      if (L.g === "mate2") assert.ok(!g.moves({ verbose: true }).some(m => { g.move(m); const x = g.in_checkmate(); g.undo(); return x; }), tag + ": no mate in one");
      assert.ok(L.t && L.t.length > 5, tag + " has a task");
    }
  });
}
assert.ok(n >= 100, "at least 100 levels, found " + n);
console.log("learn levels ok:", n);
