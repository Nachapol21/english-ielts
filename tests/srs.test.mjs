import test from 'node:test';
import assert from 'node:assert/strict';
import { review, newState, pickToday, MIN_EASE } from '../js/logic/srs.js';
import { bangkokDay, addDays, diffDays } from '../js/logic/dates.js';

const T = '2026-03-10';

test('วันเวลาไทย: UTC 17:00 = เที่ยงคืนไทย = วันใหม่', () => {
  assert.equal(bangkokDay(Date.UTC(2026, 0, 1, 16, 59, 59)), '2026-01-01');
  assert.equal(bangkokDay(Date.UTC(2026, 0, 1, 17, 0, 0)), '2026-01-02');
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
  assert.equal(addDays('2026-01-01', -1), '2025-12-31');
  assert.equal(diffDays('2026-01-01', '2026-03-01'), 59);
});

test('การ์ดใหม่ + Good -> 1 วัน, Good อีก -> 3 วัน, แล้วคูณ ease', () => {
  let s = newState('v1', T);
  s = review(s, 'good', T);
  assert.equal(s.interval, 1);
  assert.equal(s.due, '2026-03-11');
  s = review(s, 'good', '2026-03-11');
  assert.equal(s.interval, 3);
  s = review(s, 'good', '2026-03-14');
  assert.equal(s.interval, Math.round(3 * 2.5)); // 8
  assert.equal(s.ease, 2.5);
});

test('Again: รีเซ็ต interval กลับมาวันนี้ ease ลดแต่ไม่ต่ำกว่า 1.3', () => {
  let s = review(review(newState('v1', T), 'good', T), 'good', T);
  s = review(s, 'again', T);
  assert.equal(s.interval, 0);
  assert.equal(s.reps, 0);
  assert.equal(s.due, T);
  assert.equal(s.lapses, 1);
  assert.equal(s.ease, 2.3);
  for (let i = 0; i < 20; i++) s = review(s, 'again', T);
  assert.equal(s.ease, MIN_EASE);
});

test('Hard ลด ease interval โตช้า, Easy เพิ่ม ease interval โตเร็ว', () => {
  const base = { ...newState('v', T), reps: 2, interval: 10 };
  const hard = review(base, 'hard', T);
  const good = review(base, 'good', T);
  const easy = review(base, 'easy', T);
  assert.equal(hard.interval, 12);
  assert.ok(hard.interval < good.interval && good.interval < easy.interval);
  assert.ok(hard.ease < 2.5 && easy.ease > 2.5);
  assert.equal(good.due, addDays(T, good.interval));
});

test('review ไม่แก้ state เดิม + grade ผิดต้อง error', () => {
  const s = newState('v', T);
  review(s, 'good', T);
  assert.equal(s.reps, 0);
  assert.throws(() => review(s, 'wow', T));
});

test('pickToday: ถึงกำหนด + ใหม่ไม่เกินโควตา', () => {
  const cards = Array.from({ length: 30 }, (_, i) => ({ id: 'c' + i }));
  const states = {
    c0: { ...newState('c0', '2026-03-01'), due: '2026-03-09', reps: 1 }, // เลยกำหนด
    c1: { ...newState('c1', '2026-03-01'), due: T, reps: 1 }, // ถึงกำหนดวันนี้
    c2: { ...newState('c2', '2026-03-01'), due: '2026-03-11', reps: 1 }, // ยังไม่ถึง
  };
  const p = pickToday(cards, states, T, 10);
  assert.deepEqual(p.due.map((c) => c.id), ['c0', 'c1']);
  assert.equal(p.fresh.length, 10);
  assert.equal(p.newAvailable, 27);
  // การ์ดใหม่ที่เริ่มไปแล้ววันนี้ หักจากโควตา
  states.c3 = newState('c3', T);
  states.c4 = newState('c4', T);
  const p2 = pickToday(cards, states, T, 10);
  assert.equal(p2.fresh.length, 8);
  assert.equal(p2.due.length, 4); // c3, c4 due = วันนี้
  assert.equal(pickToday(cards, states, T, 0).fresh.length, 0);
  assert.equal(pickToday(cards, states, T, 1).fresh.length, 0);
});
