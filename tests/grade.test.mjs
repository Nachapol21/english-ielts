import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAnswer, countWords, gradeOne, gradeSection } from '../js/logic/grade.js';

const gapGroup = { type: 'gap', wordLimit: 2, questions: [
  { id: 'L01', n: 1, prompt: 'Street: ______', accept: ['Harbour Road', 'Harbour Rd'], explainTh: 'x' },
  { id: 'L02', n: 2, prompt: 'Rooms: ______', accept: ['15', 'fifteen'], explainTh: 'x' },
] };

test('normalize: ตัวพิมพ์ ช่องว่าง จุดท้าย', () => {
  assert.equal(normalizeAnswer('  Harbour   ROAD. '), 'harbour road');
  assert.equal(normalizeAnswer(null), '');
  assert.equal(countWords('  a  b '), 2);
  assert.equal(countWords(''), 0);
});

test('normalize: ตัดเครื่องหมายเน้นเสียง café = cafe', () => {
  assert.equal(normalizeAnswer('Café'), 'cafe');
  assert.equal(gradeOne({ type: 'gap', wordLimit: 1 }, { accept: ['café'] }, 'cafe'), true);
});

test('gap: ยอมรับ accept ไม่สนตัวพิมพ์/ช่องว่าง/จุดท้าย', () => {
  const q = gapGroup.questions[0];
  assert.equal(gradeOne(gapGroup, q, 'harbour road'), true);
  assert.equal(gradeOne(gapGroup, q, '  HARBOUR   Rd.  '), true);
  assert.equal(gradeOne(gapGroup, q, 'Harbor Road'), false);
  assert.equal(gradeOne(gapGroup, q, ''), false);
  assert.equal(gradeOne(gapGroup, q, undefined), false);
});

test('gap: เกิน wordLimit = ผิด แม้มี accept ตรงบางส่วน', () => {
  const g = { type: 'gap', wordLimit: 1, questions: [] };
  const q = { id: 'x', accept: ['harbour', 'harbour road'] };
  assert.equal(gradeOne(g, q, 'harbour'), true);
  assert.equal(gradeOne(g, q, 'harbour road'), false); // 2 คำ > 1
  assert.equal(gradeOne(gapGroup, gapGroup.questions[1], 'Fifteen'), true);
  assert.equal(gradeOne(gapGroup, gapGroup.questions[1], 'about 15 rooms'), false);
});

test('mcq / tfng / ynng / match', () => {
  const mcq = { type: 'mcq' };
  assert.equal(gradeOne(mcq, { answer: 'B' }, 'b'), true);
  assert.equal(gradeOne(mcq, { answer: 'B' }, 'C'), false);
  assert.equal(gradeOne({ type: 'tfng' }, { answer: 'NOT GIVEN' }, 'not given'), true);
  assert.equal(gradeOne({ type: 'tfng' }, { answer: 'TRUE' }, 'FALSE'), false);
  assert.equal(gradeOne({ type: 'ynng' }, { answer: 'YES' }, 'YES'), true);
  assert.equal(gradeOne({ type: 'match' }, { answer: 'C' }, 'C'), true);
  assert.equal(gradeOne({ type: 'match' }, { answer: 'C' }, ''), false);
});

test('gradeSection: raw score + รายข้อ', () => {
  const groups = [gapGroup, { type: 'tfng', questions: [{ id: 'R03', n: 3, prompt: 'p', answer: 'TRUE', explainTh: 'e' }] }];
  const r = gradeSection(groups, { L01: 'harbour road', L02: '16', R03: 'TRUE' });
  assert.equal(r.total, 3);
  assert.equal(r.raw, 2);
  assert.deepEqual(r.items.map((i) => i.correct), [true, false, true]);
  assert.equal(r.items[0].expected, 'Harbour Road / Harbour Rd');
  assert.equal(gradeSection(groups, {}).raw, 0);
});

test('gap: เวลา p.m./pm/colon, article, สกุลเงิน, หน่วยท้าย', () => {
  const g = (prompt, accept, wordLimit = 2) => [{ type: 'gap', wordLimit }, { prompt, accept }];
  const [g1, q1] = g('Start: ______ p.m.', ['6.30', 'six thirty', '6.30pm']);
  for (const a of ['6.30 p.m.', '6:30 pm', '6.30 PM', '6:30', 'Six Thirty']) assert.equal(gradeOne(g1, q1, a), true, a);
  const [g2, q2] = g('Fee: £______', ['96', '£96']);
  for (const a of ['£ 96', '£96.00', '96.00', '96']) assert.equal(gradeOne(g2, q2, a), true, a);
  assert.equal(gradeOne(g2, q2, '97'), false);
  const [g3, q3] = g('Meet at ______ library.', ['library'], 1);
  assert.equal(gradeOne(g3, q3, 'the library'), true);
  const [g4, q4] = g('Length: ______ weeks', ['8', 'eight'], 1);
  assert.equal(gradeOne(g4, q4, '8 weeks'), true); // หน่วยที่โจทย์มีแล้ว
  assert.equal(gradeOne(g4, q4, '8 days'), false);
  assert.equal(gradeOne(g4, q4, 'about 8 weeks'), false); // เกิน wordLimit หลังตัดหน่วย
  const [g5, q5] = g('Rate: ______%', ['7'], 1);
  assert.equal(gradeOne(g5, q5, '7%'), true);
});
