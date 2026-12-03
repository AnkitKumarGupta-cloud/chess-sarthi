import { HttpError, kv } from "./_lib.js";
import { updateRecords } from "./_storage.js";

const keyFor = id => "tickets:" + id;
const parse = value => { try { return JSON.parse(value); } catch { return null; } };

export async function rememberClassTicket(cls, identity, now = Date.now()) {
  const key = keyFor(cls.id);
  return updateRecords(["c:" + cls.id, key], ([rawClass, rawTickets]) => {
    const current = parse(rawClass);
    if (!current || current.endedAt) throw new HttpError(409, "This class has ended.", "class-ended");
    if ((current.inviteVersion || "") !== (cls.inviteVersion || "")) throw new HttpError(409, "This class was rescheduled. Open it again.");
    const tickets = Object.fromEntries(Object.entries(parse(rawTickets) || {}).filter(([, until]) => until >= now));
    // Initial tokens expire in five minutes. Connected identities are also read directly from LiveKit at closure.
    tickets[identity] = now + 5 * 60000;
    return { writes: [[key, JSON.stringify(tickets)]] };
  });
}

export async function classTicketIdentities(id) {
  const now = Date.now(), tickets = parse(await kv("GET", keyFor(id))) || {};
  return Object.entries(tickets).filter(([, until]) => until >= now).map(([identity]) => identity);
}
