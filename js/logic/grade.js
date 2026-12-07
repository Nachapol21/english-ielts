// ตรวจคำตอบข้อสอบ IELTS ตามชนิดใน docs/content-schema.md (ไม่แตะ DOM)

/** ทำให้ข้อความเทียบกันได้: ตัวพิมพ์เล็ก, ช่องว่างซ้ำ/หน้าหลังถูกตัด, ตัดจุดท้าย */
export function normalizeAnswer(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // ตัดเครื่องหมายเน้นเสียง café = cafe
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.\s]+$/g, '')
    .trim();
}

/**
 * รูปแบบเทียบคำตอบ gap (ใช้ทั้งฝั่งผู้ใช้และ accept): normalize ปกติ + p.m./a.m. -> pm/am, "6:30"->"6.30",
 * ตัดสัญลักษณ์ £ $ € %, ตัด ".00" ท้ายตัวเลข, ตัด a/an/the นำหน้า
 */
export function canonAnswer(s) {
  let t = normalizeAnswer(s)
    .replace(/\b([ap])\.\s?m\b\.?/g, '$1m')
    .replace(/(\d)\s+(am|pm)\b/g, '$1$2')
    .replace(/(\d):(\d)/g, '$1.$2')
    .replace(/[£$€%]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(\d)\.00$/, '$1')
    .replace(/[.\s]+$/g, '');
  const m = /^(?:a|an|the)\s+(.+)$/.exec(t);
  return m ? m[1] : t;
}

/** หน่วยที่โจทย์พิมพ์ต่อท้ายช่องว่างไว้แล้ว เช่น "______ weeks" -> 'weeks', "______ p.m." -> 'pm' */
function unitAfterBlank(prompt) {
  const m = /_{3,}\s*([^\s_]+)/.exec(String(prompt || ''));
  return m ? canonAnswer(m[1].replace(/[,;:)]+$/, '')) : '';
}

/** นับคำ (แยกด้วยช่องว่าง; ตัวเลข/คำมีขีดกลางนับเป็น 1 คำ) */
export function countWords(s) {
  const t = String(s ?? '').trim();
  return t ? t.split(/\s+/).length : 0;
}

/** ตรวจข้อเดียว: group = กลุ่ม (มี type, wordLimit), q = คำถาม, user = คำตอบผู้ใช้ */
export function gradeOne(group, q, user) {
  if (user == null || String(user).trim() === '') return false;
  if (group.type === 'gap') {
    const u = canonAnswer(user);
    if (!u) return false;
    const accepts = new Set((q.accept || []).map(canonAnswer));
    // ผู้ใช้อาจพิมพ์หน่วยที่โจทย์มีอยู่แล้วซ้ำ: ลองตัดหน่วยท้ายคำตอบด้วย (wordLimit นับจากคำตอบที่ตัดหน่วยแล้ว)
    const cands = [u];
    const unit = unitAfterBlank(q.prompt);
    if (unit && u.endsWith(unit)) {
      const base = u.slice(0, -unit.length).trim();
      if (base) cands.push(base);
    }
    return cands.some((c) => (!group.wordLimit || countWords(c) <= group.wordLimit) && accepts.has(c));
  }
  // mcq / tfng / ynng / match: เทียบตัวอักษร/คำตอบแบบไม่สนตัวพิมพ์
  return String(user).trim().toUpperCase() === String(q.answer).trim().toUpperCase();
}

/** คำตอบที่ถูก (สำหรับแสดงเฉลย) */
export function expectedText(group, q) {
  if (group.type === 'gap') return (q.accept || []).join(' / ');
  return String(q.answer);
}

/** ทำรายการคำถามแบนราบจากกลุ่ม */
export function flattenQuestions(groups) {
  const out = [];
  for (const g of groups || []) for (const q of g.questions || []) out.push({ group: g, q });
  return out;
}

/** ตรวจทั้งชุด: answers = { [qid]: คำตอบ } -> { items, raw, total } */
export function gradeSection(groups, answers = {}) {
  const items = flattenQuestions(groups).map(({ group, q }) => {
    const user = answers[q.id] ?? '';
    return { id: q.id, n: q.n, type: group.type, user, expected: expectedText(group, q), correct: gradeOne(group, q, user), explainTh: q.explainTh || '' };
  });
  return { items, raw: items.filter((i) => i.correct).length, total: items.length };
}
