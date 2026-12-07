import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStreak, lastDays } from '../js/logic/streak.js';
import { bangkokDay } from '../js/logic/dates.js';

test('ไม่มีกิจกรรม = 0', () => {
  assert.deepEqual(computeStreak([], '2026-03-10'), { current: 0, longest: 0, activeToday: false });
});

test('จบที่วันนี้', () => {
  const r = computeStreak(['2026-03-08', '2026-03-09', '2026-03-10'], '2026-03-10');
  assert.equal(r.current, 3);
  assert.equal(r.activeToday, true);
});

test('วันนี้ยังไม่เรียน แต่เมื่อวานเรียน -> streak ยังไม่ขาด', () => {
  const r = computeStreak(['2026-03-08', '2026-03-09'], '2026-03-10');
  assert.equal(r.current, 2);
  assert.equal(r.activeToday, false);
});

test('ขาดเมื่อวาน (เว้น 2 วัน) -> 0, longest ยังจำ', () => {
  const r = computeStreak(['2026-03-05', '2026-03-06', '2026-03-07'], '2026-03-10');
  assert.equal(r.current, 0);
  assert.equal(r.longest, 3);
});

test('longest ข้ามหลายช่วง', () => {
  const r = computeStreak(['2026-01-01', '2026-01-02', '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-09'], '2026-01-09');
  assert.equal(r.longest, 4);
  assert.equal(r.current, 1);
});

test('ข้ามเดือน/ปี (รวมปีอธิกสุรทิน)', () => {
  assert.equal(computeStreak(['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02'], '2026-01-02').current, 4);
  assert.equal(computeStreak(['2024-02-28', '2024-02-29', '2024-03-01'], '2024-03-01').current, 3);
  assert.equal(computeStreak(['2025-02-28', '2025-03-01'], '2025-03-01').current, 2);
});

test('ซ้ำวันเดียวกันไม่ทำให้นับเบิ้ล', () => {
  assert.equal(computeStreak(['2026-03-10', '2026-03-10'], '2026-03-10').current, 1);
});

test('ใกล้เที่ยงคืนไทย: 23:59 กับ 00:01 เป็นคนละวัน', () => {
  const d1 = bangkokDay(Date.UTC(2026, 2, 10, 16, 59)); // 23:59 ไทย วันที่ 10
  const d2 = bangkokDay(Date.UTC(2026, 2, 10, 17, 1)); // 00:01 ไทย วันที่ 11
  assert.equal(d1, '2026-03-10');
  assert.equal(d2, '2026-03-11');
  assert.equal(computeStreak([d1], d2).current, 1); // ข้ามเที่ยงคืนแล้ว วันนี้ยังไม่เรียน แต่ไม่ขาด
  assert.equal(computeStreak([d1, d2], d2).current, 2);
});

test('lastDays: 30 วัน เก่า -> ใหม่', () => {
  const r = lastDays(['2026-03-10', '2026-03-01'], '2026-03-10', 30);
  assert.equal(r.length, 30);
  assert.equal(r[29].day, '2026-03-10');
  assert.equal(r[29].active, true);
  assert.equal(r[0].day, '2026-02-09');
  assert.equal(r.filter((x) => x.active).length, 2);
});
