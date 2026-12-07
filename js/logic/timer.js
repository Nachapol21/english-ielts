// นับเวลาถอยหลังจาก timestamp ที่บันทึกไว้ (สลับแอป/ล็อกจอแล้วไม่เพี้ยน) — ไม่แตะ DOM
// timer = { startedAt, pausedMs (เวลาที่หยุดสะสม), pausedAt (null ถ้าไม่ได้หยุดอยู่) }

/** เวลาที่ใช้ไปจริง (ms) ไม่รวมช่วงหยุด */
export function elapsedMs(t, now = Date.now()) {
  const pausedNow = t.pausedAt ? now - t.pausedAt : 0;
  return Math.max(0, now - t.startedAt - (t.pausedMs || 0) - pausedNow);
}

/** เวลาที่เหลือ (ms) ไม่ต่ำกว่า 0 */
export function remainingMs(t, durationMs, now = Date.now()) {
  return Math.max(0, durationMs - elapsedMs(t, now));
}

export function pause(t, now = Date.now()) {
  return t.pausedAt ? t : { ...t, pausedAt: now };
}

export function resume(t, now = Date.now()) {
  if (!t.pausedAt) return t;
  return { ...t, pausedMs: (t.pausedMs || 0) + (now - t.pausedAt), pausedAt: null };
}

/** 90000 -> '01:30' */
export function formatClock(ms) {
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60);
  return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
