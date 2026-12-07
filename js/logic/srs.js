// SM-2 แบบย่อ สำหรับการ์ดคำศัพท์ (ไม่แตะ DOM)
// สถานะการ์ด: { id, ease, interval (วัน), due ('YYYY-MM-DD' เวลาไทย), reps, lapses, firstDay, lastDay }
import { addDays } from './dates.js';

export const GRADES = ['again', 'hard', 'good', 'easy'];
export const MIN_EASE = 1.3;
export const START_EASE = 2.5;

export function newState(id, today) {
  return { id, ease: START_EASE, interval: 0, due: today, reps: 0, lapses: 0, firstDay: today, lastDay: null };
}

/** ให้คะแนนการ์ด คืน state ใหม่ (ไม่แก้ของเดิม) */
export function review(state, grade, today) {
  if (!GRADES.includes(grade)) throw new Error('grade ไม่ถูกต้อง: ' + grade);
  const s = { ...(state || newState(undefined, today)) };
  s.lastDay = today;
  if (grade === 'again') {
    s.lapses += 1;
    s.reps = 0;
    s.interval = 0; // กลับมาวันนี้ (แอปจะเอาไปต่อท้ายคิวของรอบนี้)
    s.ease = Math.max(MIN_EASE, s.ease - 0.2);
    s.due = today;
    return s;
  }
  if (grade === 'hard') {
    s.interval = s.reps === 0 ? 1 : Math.max(1, Math.round(s.interval * 1.2));
    s.ease = Math.max(MIN_EASE, s.ease - 0.15);
  } else if (grade === 'good') {
    s.interval = s.reps === 0 ? 1 : s.reps === 1 ? Math.max(3, s.interval + 1) : Math.max(s.interval + 1, Math.round(s.interval * s.ease));
  } else {
    s.interval = s.reps === 0 ? 3 : s.reps === 1 ? Math.max(6, s.interval + 3) : Math.max(s.interval + 2, Math.round(s.interval * s.ease * 1.3));
    s.ease = s.ease + 0.15;
  }
  s.reps += 1;
  s.due = addDays(today, s.interval);
  return s;
}

/**
 * เลือกการ์ดวันนี้: ที่ถึงกำหนด (due <= today) + การ์ดใหม่ไม่เกินโควตา
 * cards = deck, states = { [id]: state }, newLimit = โควตาการ์ดใหม่ต่อวัน
 * การ์ดใหม่ที่เริ่มเรียนไปแล้ววันนี้ (firstDay === today) นับรวมในโควตา
 */
export function pickToday(cards, states, today, newLimit = 10) {
  const due = [];
  const fresh = [];
  let introducedToday = 0;
  for (const c of cards) {
    const st = states[c.id];
    if (!st) fresh.push(c);
    else {
      if (st.firstDay === today) introducedToday++;
      if (st.due <= today) due.push(c);
    }
  }
  const quota = Math.max(0, newLimit - introducedToday);
  due.sort((a, b) => states[a.id].due.localeCompare(states[b.id].due));
  return { due, fresh: fresh.slice(0, quota), newAvailable: fresh.length, quota };
}
