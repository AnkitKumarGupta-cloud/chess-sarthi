function nextPuzzleReview(previous, today, clean) {
  const run = clean ? Math.min((previous?.run || 0) + 1, 3) : 0;
  const interval = [1, 2, 4, 7][run];
  const due = new Date(Date.parse(today + "T00:00:00Z") + interval * 86400000).toISOString().slice(0, 10);
  return { at: today, due, run };
}

function duePuzzleReviews(misses, history, today, puzzleAt) {
  const result = [], seen = new Set();
  for (const [level, index] of [...misses].reverse()) {
    const puzzle = puzzleAt(level, index);
    if (!puzzle || seen.has(puzzle[0])) continue;
    const past = history?.[puzzle[0]];
    if (typeof past === "string" ? past >= today : past?.due > today) continue;
    seen.add(puzzle[0]);
    result.push(puzzle);
    if (result.length === 5) break;
  }
  return result;
}
