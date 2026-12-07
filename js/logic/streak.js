// streak วันเรียนต่อเนื่อง (วันตามเวลาไทย) — ไม่แตะ DOM
import { addDays } from './dates.js';

/**
 * days = รายการวัน 'YYYY-MM-DD' ที่มีกิจกรรมเรียนอย่างน้อย 1 อย่าง, today = วันนี้ (เวลาไทย)
 * current: วันติดกันที่จบที่วันนี้ หรือเมื่อวาน (วันนี้ยังไม่จบ จึงยังไม่ขาด)
 * longest: ช่วงติดกันที่ยาวที่สุดตลอดประวัติ
 */
export function computeStreak(days, today) {
  const set = new Set(days);
  let current = 0;
  let cursor = set.has(today) ? today : addDays(today, -1);
  while (set.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  const sorted = [...set].sort();
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    if (run > longest) longest = run;
    prev = d;
  }
  return { current, longest, activeToday: set.has(today) };
}

/** รายการวันย้อนหลัง n วัน (เก่า -> ใหม่) พร้อมธงว่ามีกิจกรรมไหม สำหรับปฏิทิน */
export function lastDays(days, today, n = 30) {
  const set = new Set(days);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(today, -i);
    out.push({ day: d, active: set.has(d) });
  }
  return out;
}
