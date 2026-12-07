// QA (เก็คโค่): กรณีขอบของแบนด์/การให้คะแนน/การตรวจคำตอบ ที่ tests อื่นยังไม่ครอบคลุม
// รอบ 2: บั๊กรอบ 1 แก้แล้ว เทสต์ todo ถูกเปลี่ยนเป็นเทสต์ปกติ
import test from 'node:test';
import assert from 'node:assert/strict';
import { listeningBand, readingBand, roundHalfUp, criteriaBand, writingBand, overallBand } from '../js/logic/band.js';
import { normalizeAnswer, countWords, gradeOne, gradeSection } from '../js/logic/grade.js';

const set1 = (await import('../content/ielts/sets.js')).default[0];
const allGroups = (blocks) => blocks.flatMap((b) => b.groups);

test('QA band: ตารางเป็น monotonic ไม่ลดลงเมื่อคะแนนเพิ่ม และแบนด์เป็นทวีคูณของ 0.5 (0..40)', () => {
  for (const fn of [listeningBand, readingBand]) {
    let prev = -1;
    for (let r = 0; r <= 40; r++) {
      const b = fn(r);
      assert.ok(b >= prev, `raw ${r}: ${b} < ${prev}`);
      assert.equal((b * 2) % 1, 0, `raw ${r}: ${b} ไม่ใช่ทวีคูณของ 0.5`);
      prev = b;
    }
    assert.equal(fn(40), 9);
    assert.equal(fn(0), 0);
  }
});

test('QA band: ขอบสำคัญที่ผู้ใช้ถามเอง 30/29/23/22 (L และ R)', () => {
  assert.deepEqual([30, 29, 23, 22].map(listeningBand), [7, 6.5, 6, 5.5]);
  assert.deepEqual([30, 29, 23, 22].map(readingBand), [7, 6.5, 6, 5.5]);
});

test('QA band: ค่าแปลก (ติดลบ, ทศนิยม, NaN, สตริง, เกิน 40) ไม่พัง', () => {
  assert.equal(listeningBand(-5), 0);
  assert.equal(listeningBand(NaN), 0);
  assert.equal(listeningBand(undefined), 0);
  assert.equal(listeningBand('30'), 7);
  assert.equal(listeningBand(29.9), 6.5); // floor
  assert.equal(readingBand(99), 9);
});

test('QA roundHalfUp: ทุกจุดสี่ส่วนระหว่าง 0–9 ปัดถูก และไม่เพี้ยนจาก floating point', () => {
  for (let i = 0; i <= 36; i++) {
    const x = i / 4; // 0, .25, .5, .75 ...
    const frac = x % 1;
    const expect = frac === 0.25 ? Math.floor(x) + 0.5 : frac === 0.75 ? Math.floor(x) + 1 : x;
    assert.equal(roundHalfUp(x), expect, `x=${x}`);
  }
  // ค่าเฉลี่ยจริงของ 4 พาร์ทที่ผลรวมเป็นทศนิยมยาว
  assert.equal(roundHalfUp((6.5 + 6 + 6.5 + 6) / 4), 6.5); // 6.25
  assert.equal(roundHalfUp((7 + 6.5 + 7 + 6.5) / 4), 7); // 6.75
  assert.equal(roundHalfUp((5.5 + 6 + 6 + 6) / 4), 6); // 5.875 -> 6
  assert.equal(roundHalfUp(6.2499), 6);
  assert.equal(roundHalfUp(6.7499), 6.5);
});

test('QA writingBand: (T1 + 2*T2)/3 ปัดตามกติกา x.25->x.5 x.75->x+1', () => {
  assert.equal(writingBand(6, 6), 6);
  assert.equal(writingBand(5, 7), 6.5); // 6.33 -> 6.5
  assert.equal(writingBand(7, 5), 5.5); // 5.67 -> 5.5
  assert.equal(writingBand(6, 6.5), 6.5); // 6.33 -> 6.5
  assert.equal(writingBand(6.5, 6), 6); // 6.17 -> 6
  assert.equal(writingBand(0, 0), 0);
  assert.equal(writingBand(undefined, 6), null);
  assert.equal(writingBand(6, undefined), null);
});

test('QA criteriaBand: ทุกคู่เฉลี่ยที่ลงท้าย .25/.75 + ค่าสตริงจาก <select>', () => {
  assert.equal(criteriaBand({ a: 6, b: 6, c: 6, d: 7 }), 6.5); // 6.25
  assert.equal(criteriaBand({ a: 6, b: 7, c: 7, d: 7 }), 7); // 6.75
  assert.equal(criteriaBand({ a: '6', b: '6.5', c: '6.5', d: '6.5' }), 6.5); // 6.375 -> 6.5 (ค่าจาก <select> เป็นสตริง)
});

test('QA criteriaBand: ค่าเฉลี่ย 6.125 ต้องปัดลงเป็น 6.0 (ไม่ใช่ 6.5)', () => {
  assert.equal(criteriaBand({ a: 6, b: 6, c: 6, d: 6.5 }), 6);
});

test('QA criteriaBand: 5 เกณฑ์ขึ้นไปก็คำนวณได้, ว่าง/ขาดเกณฑ์ = null, 0 ถูกนับเป็นค่า', () => {
  assert.equal(criteriaBand([0, 0, 0, 0]), 0);
  assert.equal(criteriaBand({ a: 6, b: 6, c: 6, d: null }), null);
  assert.equal(criteriaBand({}), null);
  assert.equal(criteriaBand(undefined), null);
});

test('QA overallBand: ไม่ครบ = ไม่คำนวณ แม้เป็น 0 ก็ถือว่า "มีค่า"', () => {
  assert.equal(overallBand({ listening: 0, reading: 0, writing: 0, speaking: 0 }).complete, true);
  assert.equal(overallBand({ listening: 7, reading: 7, writing: 7 }).complete, false);
  assert.deepEqual(overallBand().missing, ['listening', 'reading', 'writing', 'speaking']);
});

// ---------- grade ----------
test('QA grade: คำตอบที่ผู้ใช้พิมพ์ติดช่องว่างพิเศษ/NBSP/ตัวพิมพ์ใหญ่ทั้งคำ/วรรคตอนซ้ำ', () => {
  const g = { type: 'gap', wordLimit: 2 };
  const q = { accept: ['structural soil'] };
  assert.equal(gradeOne(g, q, 'STRUCTURAL   SOIL'), true);
  assert.equal(gradeOne(g, q, 'structural soil'), true); // NBSP จาก iOS keyboard
  assert.equal(gradeOne(g, q, '\tstructural soil\n'), true);
  assert.equal(gradeOne(g, q, 'structural soil...'), true);
  assert.equal(gradeOne(g, q, 'structural-soil'), false);
});

test('QA grade: เครื่องหมาย ’ และ é/ñ/ü', () => {
  assert.equal(gradeOne({ type: 'gap', wordLimit: 2 }, { accept: ["friends' club"] }, 'friends’ club'), true);
  assert.equal(gradeOne({ type: 'gap', wordLimit: 1 }, { accept: ['café'] }, 'CAFÉ'), true);
  assert.equal(gradeOne({ type: 'gap', wordLimit: 1 }, { accept: ['cafe'] }, 'café'), true);
});

test('QA grade: wordLimit นับหลัง normalize และตัวเลข+หน่วยนับ 2 คำ', () => {
  const g1 = { type: 'gap', wordLimit: 1 };
  assert.equal(gradeOne(g1, { accept: ['8'] }, '8 weeks'), false); // เกิน 1 คำ
  assert.equal(countWords(normalizeAnswer('  8   weeks.  ')), 2);
  assert.equal(gradeOne(g1, { accept: ['8'] }, ' 8 '), true);
});

test('QA grade: radio/select แบบ mcq ที่ค่าเป็นสตริงอื่นหรือช่องว่างไม่ถูก', () => {
  assert.equal(gradeOne({ type: 'mcq' }, { answer: 'A' }, ' a '), true);
  assert.equal(gradeOne({ type: 'mcq' }, { answer: 'A' }, 'AA'), false);
  assert.equal(gradeOne({ type: 'tfng' }, { answer: 'NOT GIVEN' }, 'NOT  GIVEN'), false); // ช่องว่างซ้ำไม่ได้ normalize (UI ใช้ radio จึงไม่เกิด)
  assert.equal(gradeOne({ type: 'ynng' }, { answer: 'NO' }, 'no'), true);
});

test('QA grade: ตรวจทั้งชุดจริงของ set1 ด้วยคำตอบแรกใน accept/answer = 40/40 ทั้ง L และ R', () => {
  for (const [name, groups] of [['listening', allGroups(set1.listening.parts)], ['reading', allGroups(set1.reading.passages)]]) {
    const answers = {};
    for (const g of groups) for (const q of g.questions) answers[q.id] = g.type === 'gap' ? q.accept[0] : q.answer;
    const r = gradeSection(groups, answers);
    assert.equal(r.total, 40, name);
    assert.equal(r.raw, 40, name);
    assert.equal(gradeSection(groups, {}).raw, 0, name);
  }
});

test('QA grade: ทุกคำตอบใน accept ของ set1 ต้องผ่านการตรวจของมันเอง (ไม่มีคำตอบที่เข้าไม่ถึง)', () => {
  for (const g of [...allGroups(set1.listening.parts), ...allGroups(set1.reading.passages)]) {
    if (g.type !== 'gap') continue;
    for (const q of g.questions) for (const a of q.accept) assert.equal(gradeOne(g, q, a), true, `${q.id}: "${a}"`);
  }
});

// ---------- กรณีจริงที่ผู้ใช้น่าจะพิมพ์ (รอบ 1 พบ — แก้แล้ว) ----------
const L = (id) => {
  for (const g of allGroups(set1.listening.parts)) for (const q of g.questions) if (q.id === id) return { g, q };
  throw new Error(id);
};

test('QA gap ข้อ 3 (เวลา): "6.30" / "6:30" / "6.30pm" / "six thirty" ที่ accept ไว้ ผ่านทั้งหมด', () => {
  const { g, q } = L('L03');
  for (const a of ['6.30', '6:30', '6.30pm', '6:30pm', 'six thirty', 'Six Thirty', '6.30 ']) assert.equal(gradeOne(g, q, a), true, a);
});

test('QA gap ข้อ 3 (เวลา): "6.30 p.m." ควรถูก (ผู้ใช้พิมพ์ซ้ำ p.m. ตามที่โจทย์พิมพ์ไว้หลังช่อง)', () => {
  const { g, q } = L('L03');
  assert.equal(gradeOne(g, q, '6.30 p.m.'), true);
});
test('QA gap ข้อ 3 (เวลา): "6:30 pm" / "6.30 pm" (เว้นวรรคก่อน pm) ควรถูก', () => {
  const { g, q } = L('L03');
  assert.equal(gradeOne(g, q, '6:30 pm'), true);
  assert.equal(gradeOne(g, q, '6.30 pm'), true);
});
test('QA gap: นำหน้าด้วย the/a/an เมื่อโจทย์มี the อยู่แล้ว ("the library", "the café", "the newsletter") ควรถูก', () => {
  for (const [id, ans] of [['L07', 'the newsletter'], ['L09', 'the library'], ['L10', 'the cafe']]) {
    const { g, q } = L(id);
    assert.equal(gradeOne(g, q, ans), true, `${id} "${ans}"`);
  }
});
test('QA gap: ตอบพร้อมหน่วยที่โจทย์พิมพ์ต่อท้ายไว้แล้ว ("second floor", "8 weeks", "3 years", "20 degrees", "7%") ควรถูกเมื่อไม่เกิน wordLimit', () => {
  for (const [id, ans] of [['L08', 'second floor'], ['L04', '8 weeks'], ['L38', '3 years'], ['L32', '20 degrees'], ['L34', '7%']]) {
    const { g, q } = L(id);
    assert.equal(gradeOne(g, q, ans), true, `${id} "${ans}"`);
  }
});
test('QA gap ข้อ 5 (£): "£96", "96", "£ 96", "£96.00" ควรถูก', () => {
  const { g, q } = L('L05');
  for (const a of ['96', '£96', '£ 96', '£96.00', '96.00']) assert.equal(gradeOne(g, q, a), true, a);
});
