import crypto from "node:crypto";
import { handler, HttpError, kv, getUser, listUsers } from "./_lib.js";
import { refreshList } from "./_tournaments.js";
import { dueReminder, reminderMail, todayIST } from "./_tourney.js";
import { sendMail } from "./_mail.js";
import { updateRecords } from "./_storage.js";

// The daily job (Vercel Cron, see vercel.json). It does two things, once a day, around 8 AM in Bangalore:
//  1. refreshes the shared Karnataka tournament list from the AICF site;
//  2. emails the parents of every child whose tournament has a reminder due today (7 days / 1 day / the day itself, as the parent chose).
// Vercel Cron sends  Authorization: Bearer <CRON_SECRET>.  Without CRON_SECRET set, the job refuses to run, so nobody else can trigger emails.
// Every reminder is recorded on the tournament (sent:[days]), so a second run the same day sends nothing new.
const same = (a, b) => { const x = crypto.createHash("sha256").update(String(a)).digest(), y = crypto.createHash("sha256").update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };

// Send every reminder that is due. `send` can be swapped in tests.
export async function sendDue({ today, send = sendMail, appUrl = "" } = {}) {
  const users = await listUsers(), kids = users.filter((u) => u.role === "student"), out = { checked: 0, sent: 0, noEmail: 0, failed: 0, notConfigured: 0 };
  if (!kids.length) return out;
  const vals = await kv("MGET", ...kids.map((k) => "t:" + k.username)), emails = {};
  const addressesFor = async (child) => {
    if (!emails[child]) emails[child] = [...new Set((await Promise.all(users.filter((u) => u.role === "parent" && u.child === child)
      .map((p) => getUser(p.username)))).map(r => r?.email?.toLowerCase()).filter(Boolean))];
    return emails[child];
  };
  for (let i = 0; i < kids.length; i++) {
    let rec; try { rec = vals[i] ? JSON.parse(vals[i]) : null; } catch { rec = null; }
    if (!rec || !Array.isArray(rec.list)) continue;
    const child = kids[i].username, recordKey = "t:" + child, deliveries = [];
    const resetAck = await kv("GET", "reset:" + child);
    for (const t of rec.list) {
      const due = dueReminder(t, today); out.checked++;
      if (!due) continue;
      const to = await addressesFor(kids[i].username);
      if (!to.length) { out.noEmail++; continue; }                 // stays unsent: an address added later can still get it
      // Recheck just before contacting the provider. The family may have removed the plan since the scan.
      const fresh = JSON.parse(await kv("GET", recordKey))?.list?.find(item => item.id === t.id);
      if (fresh?.start !== t.start || dueReminder(fresh, today)?.day !== due.day) continue;
      const mail = reminderMail(fresh, due.left, appUrl);
      t.delivered = fresh.delivered;
      const delivered = t.delivered ||= {};
      for (const a of to) {
        const key = crypto.createHash("sha256").update(a).digest("hex");
        if (delivered[key]?.includes(due.day)) continue;
        const r = await send({ to: a, subject: mail.subject, text: mail.text,
          idempotencyKey: `tournament/${t.id}/${t.start}/${due.day}/${key}` });
        if (r.ok) {
          out.sent++;
          delivered[key] = [...new Set([...(delivered[key] || []), ...due.mark])];
        } else if (r.reason === "not-configured") out.notConfigured++;
        else out.failed++;
      }
      if (to.every(a => delivered[crypto.createHash("sha256").update(a).digest("hex")]?.includes(due.day))) {
        t.sent = [...new Set([...(fresh.sent || []), ...due.mark])];
      }
      deliveries.push(t);
    }
    if (deliveries.length) {
      try {
        await updateRecords([recordKey], ([raw]) => {
          const current = JSON.parse(raw);
          if (!Array.isArray(current?.list)) return { writes: [] };
          for (const item of current.list) {
            const sent = deliveries.find(t => t.id === item.id && t.start === item.start);
            if (!sent) continue;
            const marks = new Set(item.rem || []);
            item.sent = [...new Set([...(item.sent || []), ...(sent.sent || [])])].filter(day => marks.has(day));
            item.delivered ||= {};
            for (const [key,days] of Object.entries(sent.delivered || {})) {
              item.delivered[key] = [...new Set([...(item.delivered[key] || []), ...days])].filter(day => marks.has(day));
            }
          }
          return { writes: [[recordKey, JSON.stringify(current)]] };
        }, { student: child, resetAck });
      } catch (e) {
        if (!["reset", "signin"].includes(e.code)) throw e;
      }
    }
  }
  return out;
}

export default handler(async ({ req }) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new HttpError(503, "The reminder job is not set up yet. Missing settings: CRON_SECRET", "setup");
  if (!same((req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim(), secret)) throw new HttpError(401, "Not allowed.");
  const now = Date.now(), list = await refreshList({ now });
  const mail = await sendDue({ today: todayIST(now), appUrl: (process.env.APP_URL || "").replace(/\/+$/, "") });
  return { list, mail };
}, { needs: ["db"] });
