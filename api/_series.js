import { createHash } from "node:crypto";
import { HttpError, kv } from "./_lib.js";

const CREATE = `
-- create-class-series
local previous = redis.call('GET', KEYS[1])
if previous then return previous end
for i = 4, #KEYS do
  redis.call('SET', KEYS[i], ARGV[(i - 4) * 2 + 3])
  redis.call('SADD', KEYS[2], ARGV[(i - 4) * 2 + 4])
end
redis.call('SET', KEYS[1], ARGV[1])
redis.call('SADD', KEYS[3], ARGV[2])
return ARGV[1]`;

export async function createSeries(template, schedule, requestId) {
  if (typeof requestId !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(requestId) ||
      !Array.isArray(schedule) || schedule.length < 2 || schedule.length > 12) {
    throw new HttpError(400, "Choose 2 to 12 weeks for a weekly class.");
  }
  const times = schedule.map(value => typeof value === "string" ? Date.parse(value) : NaN);
  const week = 7 * 86400000;
  if (times[0] !== Date.parse(template.startsAt) || times.some((time, i) => !Number.isFinite(time) ||
      (i && Math.abs(time - times[i - 1] - week) > 2 * 3600000))) {
    throw new HttpError(400, "Each occurrence must be one week after the previous one.");
  }
  const digest = JSON.stringify(createHash("sha256").update(JSON.stringify({ template, times })).digest("hex"));
  const scheduled = times.map((time, i) => {
    const id = createHash("sha256").update(requestId + ":" + i).digest("hex").slice(0, 12);
    return { ...template, id, roomName: "cs-" + id, startsAt: new Date(time).toISOString(),
      series: { id: requestId, position: i + 1, total: times.length } };
  });
  const keys = ["series:" + requestId, "classes", "series", ...scheduled.map(c => "c:" + c.id)];
  const stored = await kv("EVAL", CREATE, keys.length, ...keys, digest, requestId, ...scheduled.flatMap(c => [JSON.stringify(c), c.id]));
  if (stored !== digest) throw new HttpError(409, "This series was already saved with a different schedule. Reload to start a fresh series.");
  const current = (await kv("MGET", ...keys.slice(3))).filter(Boolean).map(JSON.parse);
  return { classes: current };
}
