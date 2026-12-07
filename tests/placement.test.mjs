import test from 'node:test';
import assert from 'node:assert/strict';
import { scorePlacement } from '../js/logic/placement.js';

const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const SK = ['grammar', 'grammar', 'grammar', 'vocab', 'vocab', 'reading', 'reading', 'listening'];
// ข้อสอบจำลอง: ระดับละ 8 ข้อ คำตอบถูกคือ index 1 ทุกข้อ
const questions = LV.flatMap((level) => SK.map((skill, i) => ({ id: `${level}-${i}`, level, skill, answer: 1 })));
// สร้างคำตอบ: correctPerLevel = จำนวนข้อถูกในแต่ละระดับ
function answersFor(correctPerLevel) {
  const a = {};
  LV.forEach((level, li) => {
    for (let i = 0; i < 8; i++) a[`${level}-${i}`] = i < correctPerLevel[li] ? 1 : 0;
  });
  return a;
}

test('ถูกหมด -> C1', () => {
  const r = scorePlacement(questions, answersFor([8, 8, 8, 8, 8]));
  assert.equal(r.level, 'C1');
  assert.equal(r.correct, 40);
  assert.equal(r.complete, true);
  assert.equal(r.startFromBasics, false);
});

test('ขอบ 5/8 ผ่าน, 4/8 ไม่ผ่าน', () => {
  assert.equal(scorePlacement(questions, answersFor([5, 5, 5, 4, 8])).level, 'B1');
  assert.equal(scorePlacement(questions, answersFor([5, 4, 8, 8, 8])).level, 'A1');
});

test('ได้ระดับสูงแต่ระดับล่างพลาด -> ระดับหยุดที่ล่างสุดที่ผ่านต่อเนื่อง', () => {
  const r = scorePlacement(questions, answersFor([8, 4, 8, 8, 8]));
  assert.equal(r.level, 'A1');
  assert.equal(r.startFromBasics, false); // A1 ผ่านแล้ว
});

test('A1 ไม่ถึง -> A1 + เริ่มจากพื้นฐาน', () => {
  const r = scorePlacement(questions, answersFor([4, 8, 8, 8, 8]));
  assert.equal(r.level, 'A1');
  assert.equal(r.startFromBasics, true);
});

test('ทำไม่ครบ: ข้อที่ไม่ตอบนับผิด + complete=false', () => {
  const a = answersFor([8, 8, 8, 8, 8]);
  for (let i = 0; i < 8; i++) delete a[`C1-${i}`];
  delete a['B2-0'];
  delete a['B2-1'];
  delete a['B2-2'];
  const r = scorePlacement(questions, a);
  assert.equal(r.complete, false);
  assert.equal(r.answered, 40 - 8 - 3);
  assert.equal(r.level, 'B2'); // B2 ถูก 5/8 ผ่านพอดี, C1 ไม่ได้ตอบ
  assert.equal(scorePlacement(questions, {}).level, 'A1');
  assert.equal(scorePlacement(questions, {}).startFromBasics, true);
});

test('คะแนนรายระดับ/รายทักษะ', () => {
  const r = scorePlacement(questions, answersFor([8, 6, 0, 0, 0]));
  assert.deepEqual(r.byLevel.A2, { correct: 6, total: 8 });
  assert.equal(r.bySkill.grammar.total, 15);
  assert.equal(r.bySkill.listening.total, 5);
  // A1 ถูกทุกทักษะ + A2 ข้อ 0-5 (grammar 3, vocab 2, reading 1)
  assert.equal(r.bySkill.grammar.correct, 6);
  assert.equal(r.bySkill.listening.correct, 1);
});
