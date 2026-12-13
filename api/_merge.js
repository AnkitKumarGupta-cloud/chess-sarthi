// The browser's own "combine two copies of progress" rules (public/app/progress-state.js), loaded here too,
// so the server can merge a save from an app that is too old to send a revision (a tab left open for days).
import { readFileSync } from "node:fs";
import vm from "node:vm";

let merge = null;
export function mergeProgress(a, b) {
  if (!merge) {
    const src = readFileSync(new URL("../public/app/progress-state.js", import.meta.url), "utf8");
    const box = {}; vm.createContext(box);
    vm.runInContext(src + "\n;globalThis.__merge = mergeProgress;", box);
    merge = box.__merge;
  }
  return JSON.parse(JSON.stringify(merge(a, b, null)));   // plain objects from this realm
}

// Puzzle tries for the teacher's table, straight from the attempts log (works even when an app cannot save progress).
//   list rows: [k, puzzleId, themes, ok, seconds, timestampMs, day]
export function triesSummary(rec) {
  const list = rec && Array.isArray(rec.list) ? rec.list : [];
  if (!list.length) return null;
  const solved = new Set(list.filter((a) => a[3] === 1).map((a) => a[1]));
  return { n: list.length, solved: solved.size, last: Math.max(...list.map((a) => +a[5] || 0)) };
}
