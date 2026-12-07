// QA รอบ 2: การตรวจ gap ต้องไม่หลวมเกิน — คำตอบผิดต้องยังผิด
import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeOne, gradeSection } from '../js/logic/grade.js';

const set1 = (await import('../content/ielts/sets.js')).default[0];
const find = (id) => {
  for (const b of [...set1.listening.parts, ...set1.reading.passages]) for (const g of b.groups) for (const q of g.questions) if (q.id === id) return { g, q };
  throw new Error(id);
};
const no = (id, list) => { const { g, q } = find(id); for (const a of list) assert.equal(gradeOne(g, q, a), false, `${id} "${a}" ต้องผิด`); };
const yes = (id, list) => { const { g, q } = find(id); for (const a of list) assert.equal(gradeOne(g, q, a), true, `${id} "${a}" ต้องถูก`); };

test('QA strict: ตัวเลข/เวลาผิดต้องผิด (L03 L04 L05 L32 L34 L38)', () => {
  no('L03', ['7.30', '7:30 pm', '6.00', '6.35 p.m.', '6.30 a.m.', '16.30', '6']);
  no('L04', ['9', '10', '7 weeks', '18']);
  no('L05', ['£69', '£120', '960', '£9.6']);
  no('L32', ['2', '200', '15 degrees']);
  no('L34', ['5', '5%', '17 percent']);
  no('L38', ['4', '2 years', '30']);
  yes('L03', ['6.30 p.m.', '6:30 pm', '6.30 PM', 'Six thirty']);
});

test('QA strict: คำอื่นที่มีหน่วยเดียวกันต้องผิด', () => {
  no('L08', ['first floor', 'third floor', 'ground floor', 'floor']);
  no('L04', ['eight months', 'twelve weeks']);
  no('L38', ['four years', 'many years']);
  no('L09', ['the museum', 'museum', 'the gallery']);
  no('L10', ['the restaurant', 'a bar']);
  yes('L08', ['second floor', 'the second floor', '2nd floor']);
  yes('L04', ['8 weeks', 'eight weeks']);
});

test('QA strict: คำตอบที่เป็นแค่หน่วย/แค่ article/ว่าง ต้องผิด', () => {
  for (const [id, list] of [['L04', ['weeks', 'week', 'weeks.']], ['L08', ['floor', 'the floor']], ['L38', ['years', 'year']], ['L34', ['percent', '%', '% percent']], ['L03', ['pm', 'p.m.', 'am']], ['L05', ['£', '£ ', '$', '%']], ['L10', ['the', 'a', 'an', 'the the']], ['L09', ['the ', ' the', '   ', '', '.', '..'] ]]) no(id, list);
});

test('QA strict: เกิน wordLimit หลังตัดหน่วย/article ยังผิด', () => {
  no('L04', ['8 9 weeks', 'about 8 weeks', 'eight 8 weeks']);
  no('L09', ['the old library', 'the big library near']);
  no('L02', ['Thursday evening class', 'every Thursday evening']); // เกิน 2 คำ + ไม่ตรง
  no('L36', ['the structural soil mix', 'special structural soil']);
  yes('L36', ['structural soil', 'Structural Soil.', 'the structural soil']); // article ไม่นับรวมแล้วอยู่ในลิมิต
});

test('QA strict: ตัด article แล้วต้องตรงคำตอบเต็มเท่านั้น (ไม่ใช่ prefix/suffix/substring)', () => {
  no('L01', ['the Whit', 'Whitlock Smith', 'a Whitlocks', 'whit lock']);
  no('L02', ['Thursdays', 'the Thursday evening', 'thu']);
  yes('L01', ['whitlock', 'WHITLOCK.', 'the Whitlock']);
});

test('QA strict: คำตอบเฉพาะข้ออื่นไม่ข้ามข้อ (สลับคำตอบข้อ 4 ไปข้อ 5 ต้องผิด)', () => {
  no('L05', ['8', 'eight']);
  no('L04', ['96', '£96']);
  no('L06', ['library', 'newsletter']);
});

test('QA strict: mcq/tfng/match ไม่ถูกกระทบจากการตัด article/หน่วย', () => {
  assert.equal(gradeOne({ type: 'mcq' }, { answer: 'A' }, 'the A'), false);
  assert.equal(gradeOne({ type: 'tfng' }, { answer: 'TRUE' }, 'the true'), false);
  assert.equal(gradeOne({ type: 'match' }, { answer: 'C' }, 'c'), true);
});

test('QA strict: ทุก gap ของ set1 — คำตอบจากข้ออื่นทั้งหมดต้องไม่ถูกข้อนี้ (ไม่หลวมข้ามข้อ) และ "ว่าง/หน่วยล้วน" ผิดหมด', () => {
  const gaps = [];
  for (const b of [...set1.listening.parts, ...set1.reading.passages]) for (const g of b.groups) if (g.type === 'gap') for (const q of g.questions) gaps.push({ g, q });
  const wrongOnes = [];
  for (const { g, q } of gaps) {
    for (const other of gaps) {
      if (other.q.id === q.id) continue;
      const clash = other.q.accept.some((a) => q.accept.map((x) => x.toLowerCase()).includes(a.toLowerCase()));
      if (clash) continue;
      for (const a of other.q.accept) if (gradeOne(g, q, a)) wrongOnes.push(`${q.id} รับคำตอบของ ${other.q.id}: "${a}"`);
    }
    for (const a of ['weeks', 'floor', 'years', 'percent', 'degrees', 'pm', 'the', 'a', '£', '%', '.']) {
      if (gradeOne(g, q, a) && !q.accept.some((x) => x.toLowerCase() === a)) wrongOnes.push(`${q.id} รับ "${a}"`);
    }
  }
  assert.deepEqual(wrongOnes, []);
});

test('QA strict: gradeSection ตอบผิดทั้งชุดด้วยคำยอดฮิต = 0 คะแนนในส่วน gap', () => {
  const groups = set1.listening.parts.flatMap((p) => p.groups).filter((g) => g.type === 'gap');
  const answers = {};
  for (const g of groups) for (const q of g.questions) answers[q.id] = 'the';
  assert.equal(gradeSection(groups, answers).raw, 0);
});
