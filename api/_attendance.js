import { getClassFor, HttpError, kv, listUsers, roomParticipants, sameBatch } from "./_lib.js";
import { updateRecords } from "./_storage.js";
import { todayIST } from "./_tourney.js";

export function attendanceList(raw) {
  try {
    const items = JSON.parse(raw);
    return Array.isArray(items) ? items : [];
  } catch { return []; }
}

export function weeklyAttendance(raw, now = Date.now()) {
  const today = todayIST(now);
  const first = new Date(Date.parse(today) - 6 * 86400000).toISOString().slice(0, 10);
  return attendanceList(raw).filter(item => item?.day >= first && item.day <= today);
}

export async function markAttendance(student, classId) {
  const cls = await getClassFor(student, classId);
  const now = Date.now(), start = Date.parse(cls.startsAt);
  if (cls.endedAt || now < start - 30 * 60000 || now > start + (cls.durationMin + 30) * 60000) {
    throw new HttpError(409, "This class is outside its attendance window.", "attendance-window");
  }
  const key = "attendance:" + student.id;
  const [saved, reset] = await kv("MGET", key, "reset:" + student.id);
  if (attendanceList(saved).some(item => item.id === cls.id)) return { attended: true };
  const participants = await roomParticipants(cls.roomName);
  if (!participants.some(p => p.identity === student.id) || !participants.some(p => p.identity === "teacher")) return { attended: false };
  return updateRecords([key], ([raw]) => {
    const items = attendanceList(raw);
    if (items.some(item => item.id === cls.id)) return { writes: [], result: { attended: true } };
    const entry = { id: cls.id, title: cls.title, day: todayIST(now), at: now };
    return { writes: [[key, JSON.stringify([entry, ...items].slice(0, 120))]], result: { attended: true } };
  }, { student: student.id, resetAck: reset });
}

export async function attendanceForClass(teacher, classId) {
  const cls = await getClassFor(teacher, classId);
  const students = (await listUsers()).filter(user => user.role === "student" && sameBatch(user.batch, cls.batch));
  if (!students.length) return [];
  const states = await kv("MGET", ...students.map(student => "attendance:" + student.username));
  return students.map((student, i) => ({
    name: student.name,
    attendedAt: attendanceList(states[i]).find(item => item.id === cls.id)?.at ?? null,
  }));
}
