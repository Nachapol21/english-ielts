// แผนวันนี้แบบง่ายๆ ตามระดับ (ไม่แตะ DOM)
const PARTS = [
  { part: 'listening', label: 'Listening' },
  { part: 'reading', label: 'Reading' },
  { part: 'writing', label: 'Writing' },
  { part: 'speaking', label: 'Speaking' },
];

/** ctx: { level (หรือ null), dueCount, newCount, dayIndex (ใช้หมุนพาร์ท), setId } -> [{ text, href }] */
export function todayPlan({ level, dueCount = 0, newCount = 0, dayIndex = 0, setId = null } = {}) {
  const plan = [];
  if (!level) plan.push({ text: 'ทำแบบทดสอบวัดระดับก่อน (40 ข้อ ประมาณ 20 นาที)', href: '#/placement' });
  const cards = dueCount + newCount;
  if (cards > 0) plan.push({ text: `ทบทวนคำศัพท์ ${dueCount} ใบที่ถึงกำหนด${newCount ? ` + คำใหม่ ${newCount} ใบ` : ''}`, href: '#/vocab' });
  else plan.push({ text: 'คำศัพท์วันนี้ครบแล้ว', href: '#/vocab' });
  if (setId) {
    const p = PARTS[((dayIndex % 4) + 4) % 4];
    const easy = level === 'A1' || level === 'A2' || level === 'B1';
    plan.push({
      text: easy ? `ลองทำ IELTS ${p.label} แบบสบายๆ ในโหมดฝึก ไม่ต้องกดดันเรื่องเวลา` : `ทำ IELTS ${p.label} หนึ่งพาร์ท (จับเวลาจริง)`,
      href: `#/ielts/${setId}/${p.part}`,
    });
  } else {
    plan.push({ text: 'ดูรายการข้อสอบ IELTS', href: '#/ielts' });
  }
  return plan;
}
