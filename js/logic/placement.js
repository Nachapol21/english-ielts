// ให้คะแนนแบบทดสอบวัดระดับ (ไม่แตะ DOM)
// กฎ: ระดับ = ระดับสูงสุด L ที่ "ทุกระดับตั้งแต่ A1 ถึง L" ตอบถูก >= PASS (5/8)
// ถ้า A1 ยังไม่ถึงเกณฑ์ ก็ได้ A1 พร้อม startFromBasics = true
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const SKILLS = ['grammar', 'vocab', 'reading', 'listening'];
export const PASS = 5;

/** questions = รายการข้อสอบ, answers = { [id]: index ที่เลือก } ข้อที่ไม่ได้ตอบนับเป็นผิด */
export function scorePlacement(questions, answers = {}) {
  const byLevel = {};
  const bySkill = {};
  for (const l of LEVELS) byLevel[l] = { correct: 0, total: 0 };
  for (const s of SKILLS) bySkill[s] = { correct: 0, total: 0 };
  let answered = 0;
  let correctAll = 0;
  for (const q of questions) {
    const a = answers[q.id];
    const has = a !== undefined && a !== null;
    if (has) answered++;
    const ok = has && Number(a) === q.answer;
    if (ok) correctAll++;
    const L = (byLevel[q.level] ||= { correct: 0, total: 0 });
    L.total++;
    if (ok) L.correct++;
    const S = (bySkill[q.skill] ||= { correct: 0, total: 0 });
    S.total++;
    if (ok) S.correct++;
  }
  let level = 'A1';
  let startFromBasics = false;
  if (byLevel.A1.correct < PASS) {
    startFromBasics = true;
  } else {
    for (const l of LEVELS) {
      if (byLevel[l].total > 0 && byLevel[l].correct >= PASS) level = l;
      else break;
    }
  }
  return { level, startFromBasics, byLevel, bySkill, answered, total: questions.length, correct: correctAll, complete: answered === questions.length };
}
