import { kv, kvPipe } from "./_lib.js";

const scopes = {
  users: ["u:", "p:", "ps:", "at:", "g:", "seen:", "reset:", "attendance:"],
  classes: ["c:", "r:"],
  series: ["series:"],
  assignments: ["as:"],
};
const globals = ["tl:ka", "tl:mod", "schema:version"];

function allowedKeys(sets, privateData) {
  return new Set([
    ...globals,
    ...Object.entries(scopes).flatMap(([set, prefixes]) => (sets[set] || []).flatMap(id => prefixes.map(prefix => prefix + id))),
    ...(privateData ? (sets.users || []).map(id => "t:" + id) : []),
  ]);
}

export async function exportBackup({ privateData = false } = {}) {
  const sets = Object.fromEntries(await Promise.all(Object.keys(scopes).map(async key => [key, (await kv("SMEMBERS", key) || []).sort()])));
  const keys = [...allowedKeys(sets, privateData)];
  const data = {};
  for (let i = 0; i < keys.length; i += 100) {
    const chunk = keys.slice(i, i + 100), values = await kv("MGET", ...chunk);
    chunk.forEach((key, j) => { if (values[j] != null) data[key] = values[j]; });
  }
  return { app: "chess-sathi", version: 2, createdAt: new Date().toISOString(), scope: privateData ? "operator" : "teacher", sets, data };
}

export async function restoreBackup(backup, { apply = false } = {}) {
  if (backup?.app !== "chess-sathi" || ![1, 2].includes(backup.version) ||
      !backup.sets || !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) throw new Error("This is not a supported Chess Sathi backup.");
  const sets = Object.fromEntries(Object.keys(scopes).map(set => {
    const ids = backup.sets[set] ?? [];
    if (!Array.isArray(ids) || ids.some(id => typeof id !== "string" || !/^[a-z0-9._-]{1,40}$/i.test(id))) throw new Error("Invalid backup index: " + set);
    return [set, [...new Set(ids)]];
  }));
  const allowed = allowedKeys(sets, backup.scope === "operator");
  const data = Object.entries(backup.data);
  for (const [key, value] of data) {
    if (!allowed.has(key) || !["string", "number"].includes(typeof value)) throw new Error("Unexpected backup value: " + key);
    JSON.parse(String(value));
  }
  for (const [set, ids] of Object.entries(sets)) {
    const existing = await kv("SMEMBERS", set) || [];
    if (existing.some(id => !ids.includes(id))) throw new Error("The destination contains other " + set + ". Use an isolated database.");
  }
  for (let i = 0; i < data.length; i += 100) {
    const chunk = data.slice(i, i + 100), stored = await kv("MGET", ...chunk.map(([key]) => key));
    if (chunk.some(([, value], j) => stored[j] != null && String(stored[j]) !== String(value))) {
      throw new Error("The destination contains different records. Use an isolated database.");
    }
  }
  if (apply) {
    for (let i = 0; i < data.length; i += 100) {
      const chunk = data.slice(i, i + 100);
      const results = await kvPipe(chunk.map(([key, value]) => ["SET", key, value, "NX"]));
      for (const [j,result] of results.entries()) {
        const [key,value] = chunk[j];
        if (result === null && String(await kv("GET", key)) !== String(value)) throw new Error("Destination changed during restore. Use an isolated database.");
      }
    }
    for (const [set, ids] of Object.entries(sets)) {
      for (let i = 0; i < ids.length; i += 100) await kvPipe(ids.slice(i,i+100).map(id => ["SADD",set,id]));
    }
  }
  return { records: data.length, sets: Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.length])), applied: apply };
}
