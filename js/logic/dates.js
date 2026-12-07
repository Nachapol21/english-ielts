// วันที่ตามเวลาไทย (Asia/Bangkok = UTC+7 ไม่มี DST) ใช้ string 'YYYY-MM-DD' เป็นตัวแทนวัน
const OFFSET_MS = 7 * 3600 * 1000;
const DAY_MS = 86400000;

/** timestamp (ms) -> 'YYYY-MM-DD' ตามเวลาไทย */
export function bangkokDay(ts = Date.now()) {
  return new Date(ts + OFFSET_MS).toISOString().slice(0, 10);
}

function dayToUtcMs(day) {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/** บวก/ลบวัน: addDays('2026-01-31', 1) = '2026-02-01' */
export function addDays(day, n) {
  return new Date(dayToUtcMs(day) + n * DAY_MS).toISOString().slice(0, 10);
}

/** จำนวนวันจาก a ถึง b (b - a) */
export function diffDays(a, b) {
  return Math.round((dayToUtcMs(b) - dayToUtcMs(a)) / DAY_MS);
}
