import { HttpError, kv } from "./_lib.js";

const WRITE = `
-- write-checked
local watched = tonumber(ARGV[1])
local guarded = ARGV[2] ~= ''
local offset = guarded and 2 or 0
if guarded then
  if redis.call('EXISTS', KEYS[1]) == 0 then return 'missing' end
  if (tonumber(redis.call('GET', KEYS[2])) or 0) > tonumber(ARGV[2]) then return 'reset' end
end
for i = 1, watched do
  if (redis.call('GET', KEYS[offset + i]) or '') ~= ARGV[i + 2] then return 'conflict' end
end
for i = offset + watched + 1, #KEYS do
  local arg = watched + 3 + (i - offset - watched - 1) * 2
  if ARGV[arg] == 'del' then redis.call('DEL', KEYS[i])
  else redis.call('SET', KEYS[i], ARGV[arg + 1]) end
end
return 'ok'`;

export async function writeChecked(expected, writes, { student, resetAck = 0 } = {}) {
  const keys = [...(student ? ["u:" + student, "reset:" + student] : []), ...expected.map(([key]) => key), ...writes.map(([key]) => key)];
  const result = await kv("EVAL", WRITE, keys.length, ...keys, expected.length, student ? String(+resetAck || 0) : "",
    ...expected.map(([, raw]) => raw ?? ""), ...writes.flatMap(([, value]) => value == null ? ["del", ""] : ["set", value]));
  if (result === "missing") throw new HttpError(401, "This account is no longer active.", "signin");
  if (result === "reset") throw new HttpError(409, "Your saved data was erased by your parent or teacher.", "reset");
  if (result === "conflict") return false;
  if (result !== "ok") throw new HttpError(502, "The database could not save this change.", "db");
  return true;
}

export async function updateRecords(keys, build, guard) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const previous = await kv("MGET", ...keys);
    const { writes, result } = build(previous);
    if (await writeChecked(keys.map((key, i) => [key, previous[i]]), writes, guard)) return result;
  }
  throw new HttpError(409, "Another device is saving changes. Please try again.", "write-conflict");
}

const ERASE = `
-- erase-student-data
local version = math.max(tonumber(ARGV[1]), (tonumber(redis.call('GET', KEYS[1])) or 0) + 1)
redis.call('SET', KEYS[1], version)
for i = 2, #KEYS do redis.call('DEL', KEYS[i]) end
return version`;

export async function eraseStudentData(username) {
  const keys = ["reset:", "at:", "g:", "p:", "ps:", "t:", "attendance:", "pdiag:", "pdbg:"].map(prefix => prefix + username);
  return kv("EVAL", ERASE, keys.length, ...keys, Date.now());
}
