// แปลงคะแนนดิบเป็นแบนด์ "แบบประมาณ" เท่านั้น
// ตารางด้านล่างเป็นตารางที่เผยแพร่ทั่วไปแบบคร่าวๆ — ผลสอบจริงอาจต่างกันในแต่ละชุด/แต่ละรอบสอบ
// ห้ามนำไปอ้างเป็นผลสอบจริง (UI ต้องติดป้าย "ค่าประมาณ — ไม่ใช่ผลสอบจริง" ทุกที่)

// [คะแนนดิบขั้นต่ำ, แบนด์] เรียงจากสูงไปต่ำ
const LISTENING = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];
const READING = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];

function lookup(table, raw) {
  const r = Math.max(0, Math.floor(Number(raw) || 0));
  for (const [min, band] of table) if (r >= min) return band;
  return 0;
}

export const listeningBand = (raw) => lookup(LISTENING, raw);
export const readingBand = (raw) => lookup(READING, raw);

/** ปัดเป็นช่วง 0.5 แบบ IELTS: x.25 -> x.5, x.75 -> x+1 (ปัดขึ้นที่กึ่งกลาง) */
export function roundHalfUp(x) {
  return Math.floor(x * 2 + 0.5 + 1e-9) / 2;
}

/** แบนด์ของ task/พาร์ทพูด จากเกณฑ์ 4 ด้าน (object หรือ array ของตัวเลข 0–9) -> เฉลี่ยแล้วปัด; ไม่ครบ 4 = null */
export function criteriaBand(scores) {
  const vals = (Array.isArray(scores) ? scores : Object.values(scores || {})).map((v) => (v === '' || v == null ? NaN : Number(v)));
  if (vals.length < 4 || vals.some((v) => Number.isNaN(v))) return null;
  return roundHalfUp(vals.reduce((a, b) => a + b, 0) / vals.length);
}

/** Writing = (Task1 + 2×Task2)/3 แล้วปัด; ถ้า task ใดยังไม่มี = null */
export function writingBand(task1, task2) {
  if (task1 == null || task2 == null) return null;
  return roundHalfUp((task1 + 2 * task2) / 3);
}

/** overall = เฉลี่ย 4 พาร์ทแล้วปัด; ไม่ครบ 4 -> { complete:false, missing:[...] } */
export function overallBand({ listening, reading, writing, speaking } = {}) {
  const parts = { listening, reading, writing, speaking };
  const missing = Object.keys(parts).filter((k) => parts[k] == null);
  if (missing.length) return { complete: false, band: null, missing };
  const avg = (listening + reading + writing + speaking) / 4;
  return { complete: true, band: roundHalfUp(avg), missing: [] };
}
