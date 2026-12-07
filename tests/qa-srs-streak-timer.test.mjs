// QA (เก็คโค่): กรณีขอบของ SRS / streak / ตัวจับเวลา / ข้อความทอร์ตี้
import test from 'node:test';
import assert from 'node:assert/strict';
import { review, newState, pickToday, MIN_EASE, GRADES } from '../js/logic/srs.js';
import { computeStreak, lastDays } from '../js/logic/streak.js';
import { bangkokDay, addDays, diffDays } from '../js/logic/dates.js';
import { elapsedMs, remainingMs, pause, resume, formatClock } from '../js/logic/timer.js';
import { buildTortieText, chartToText } from '../js/logic/tortie.js';

const T = '2026-03-10';

// ---------- SRS ----------
test('QA srs: ลำดับคำตอบสุ่มแบบกำหนดผลได้ 5,000 ครั้ง — ease >= 1.3, interval ไม่ติดลบ, due ไม่ก่อนวันนี้, reps/lapses ไม่ติดลบ', () => {
  let seed = 12345;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let s = newState('x', T);
  let day = T;
  for (let i = 0; i < 5000; i++) {
    const g = GRADES[Math.floor(rnd() * 4)];
    s = review(s, g, day);
    assert.ok(s.ease >= MIN_EASE - 1e-9, `ease ${s.ease} ที่รอบ ${i} (${g})`);
    assert.ok(Number.isInteger(s.interval) && s.interval >= 0, `interval ${s.interval}`);
    assert.ok(s.due >= day, `due ${s.due} < ${day}`);
    assert.ok(s.reps >= 0 && s.lapses >= 0);
    day = s.due > day ? s.due : day; // ไปถึงวันที่ถึงกำหนด
  }
});

test('QA srs: Again ที่การ์ดใหม่ (ยังไม่เคยเรียน) นับ lapse แต่ due = วันนี้ และไม่ทำให้ ease ต่ำกว่า 1.3', () => {
  const s = review(newState('n', T), 'again', T);
  assert.equal(s.due, T);
  assert.equal(s.interval, 0);
  assert.equal(s.lapses, 1);
  assert.equal(s.ease, 2.3);
});

test('QA srs: Easy ซ้ำๆ interval โตขึ้นทุกครั้งและ ease เพิ่มทีละ 0.15', () => {
  let s = newState('e', T);
  let prev = 0;
  for (let i = 0; i < 8; i++) {
    s = review(s, 'easy', s.due);
    assert.ok(s.interval > prev, `รอบ ${i}: ${s.interval} <= ${prev}`);
    prev = s.interval;
  }
  assert.ok(Math.abs(s.ease - (2.5 + 0.15 * 8)) < 1e-9);
});

test('QA srs: Good หลัง Easy ครั้งแรก (reps=1) ไม่ควรได้ interval เท่าเดิม/ต่ำกว่า Hard', () => {
  const afterEasy = review(newState('q', T), 'easy', T); // interval 3, reps 1
  const good = review(afterEasy, 'good', afterEasy.due);
  const hard = review(afterEasy, 'hard', afterEasy.due);
  assert.ok(good.interval > afterEasy.interval, `good ${good.interval} <= ${afterEasy.interval}`);
  assert.ok(hard.interval <= good.interval, `hard ${hard.interval} > good ${good.interval}`);
});

test('QA srs: review ข้ามเดือน/ปีอธิกสุรทิน due ถูกต้อง', () => {
  const s = { ...newState('y', '2028-02-27'), reps: 2, interval: 2, ease: 2.5 };
  const g = review(s, 'good', '2028-02-27'); // 2 * 2.5 = 5 -> 2028-03-03
  assert.equal(g.interval, 5);
  assert.equal(g.due, '2028-03-03');
  assert.equal(addDays('2028-12-31', 1), '2029-01-01');
});

test('QA srs pickToday: โควตา 0/ติดลบ/มากกว่าจำนวนการ์ด และเรียงการ์ดที่ถึงกำหนดจากเก่าสุดก่อน', () => {
  const cards = Array.from({ length: 5 }, (_, i) => ({ id: 'c' + i }));
  assert.equal(pickToday(cards, {}, T, 0).fresh.length, 0);
  assert.equal(pickToday(cards, {}, T, -3).fresh.length, 0);
  assert.equal(pickToday(cards, {}, T, 99).fresh.length, 5);
  const states = {
    c0: { ...newState('c0', '2026-01-01'), due: '2026-03-09' },
    c1: { ...newState('c1', '2026-01-01'), due: '2026-03-01' },
    c2: { ...newState('c2', '2026-01-01'), due: T },
  };
  assert.deepEqual(pickToday(cards, states, T, 10).due.map((c) => c.id), ['c1', 'c0', 'c2']);
});

test('QA srs pickToday: การ์ดที่เรียนไปแล้ววันนี้ถูกกด Again ยังอยู่ในกองถึงกำหนด แต่ไม่ถูกนับเป็นการ์ดใหม่ซ้ำ', () => {
  const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const a = review(newState('a', T), 'again', T); // due วันนี้, firstDay วันนี้
  const p = pickToday(cards, { a }, T, 2);
  assert.deepEqual(p.due.map((c) => c.id), ['a']);
  assert.deepEqual(p.fresh.map((c) => c.id), ['b']); // โควตา 2 - 1 ที่เริ่มแล้ว
});

// ---------- streak / วันไทย ----------
test('QA bangkokDay: ตรงรอยต่อ 16:59:59.999 UTC กับ 17:00:00.000 UTC (เที่ยงคืนไทย) และข้ามปี', () => {
  assert.equal(bangkokDay(Date.UTC(2025, 11, 31, 16, 59, 59, 999)), '2025-12-31');
  assert.equal(bangkokDay(Date.UTC(2025, 11, 31, 17, 0, 0, 0)), '2026-01-01');
  assert.equal(bangkokDay(Date.UTC(2024, 1, 28, 17, 0, 0, 0)), '2024-02-29'); // ปีอธิกสุรทิน
  assert.equal(bangkokDay(Date.UTC(2024, 1, 29, 17, 0, 0, 0)), '2024-03-01');
});

test('QA streak: เรียน 23:59 ไทย แล้วเรียนอีกที 00:01 ไทย ข้ามคืน = 2 วันติด', () => {
  const d1 = bangkokDay(Date.UTC(2026, 11, 30, 16, 59)); // 23:59 วันที่ 30 ธ.ค.
  const d2 = bangkokDay(Date.UTC(2026, 11, 30, 17, 1)); // 00:01 วันที่ 31 ธ.ค.
  const d3 = bangkokDay(Date.UTC(2026, 11, 31, 17, 1)); // 00:01 วันที่ 1 ม.ค.
  assert.deepEqual([d1, d2, d3], ['2026-12-30', '2026-12-31', '2027-01-01']);
  assert.equal(computeStreak([d1, d2, d3], d3).current, 3);
});

test('QA streak: วันนี้ยังไม่เรียน + เมื่อวานเรียน ไม่ดับ แต่ถ้าเมื่อวานก็ไม่เรียนจะดับ (ขอบ 2 วัน)', () => {
  assert.equal(computeStreak(['2026-03-08', '2026-03-09'], T).current, 2);
  assert.equal(computeStreak(['2026-03-07', '2026-03-08'], T).current, 0);
  assert.equal(computeStreak(['2026-03-08'], T).current, 0);
});

test('QA streak: ลำดับสลับ/ซ้ำ/ไม่เรียงก็ได้ค่าเดียวกัน และ 400 วันติดกันคำนวณได้ไว', () => {
  const days = [];
  for (let i = 0; i < 400; i++) days.push(addDays('2026-03-10', -i));
  const shuffled = [...days].reverse().concat(days.slice(0, 50));
  const t0 = Date.now();
  const r = computeStreak(shuffled, '2026-03-10');
  assert.equal(r.current, 400);
  assert.equal(r.longest, 400);
  assert.ok(Date.now() - t0 < 200, 'ช้าเกินไป');
});

test('QA streak: longest ข้ามเดือน/ปีอธิกสุรทิน และมีช่องว่าง 1 วัน = แยกช่วง', () => {
  const r = computeStreak(['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01', '2024-03-03'], '2024-03-03');
  assert.equal(r.longest, 4);
  assert.equal(r.current, 1);
});

test('QA lastDays: ข้ามเดือนสั้น และธงวันนี้/วันอื่นถูกต้อง', () => {
  const r = lastDays(['2026-03-01', '2026-02-28'], '2026-03-02', 5);
  assert.deepEqual(r.map((x) => x.day), ['2026-02-26', '2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02']);
  assert.deepEqual(r.map((x) => x.active), [false, false, true, true, false]);
  assert.equal(diffDays('2026-02-28', '2026-03-02'), 2);
});

// ---------- timer ----------
test('QA timer: รีโหลดหน้า (สร้าง object จาก timestamp เดิม) เวลาเหลือเท่าเดิม ไม่ขึ้นกับจำนวนครั้งที่ tick', () => {
  const t = { startedAt: 1_000_000, pausedMs: 0, pausedAt: null };
  const D = 30 * 60000;
  assert.equal(remainingMs(t, D, 1_000_000 + 10 * 60000), 20 * 60000);
  const reloaded = JSON.parse(JSON.stringify(t));
  assert.equal(remainingMs(reloaded, D, 1_000_000 + 25 * 60000), 5 * 60000);
});

test('QA timer: หมดเวลาแล้ว remaining = 0 (ไม่ติดลบ) และ elapsed ยังเดินต่อ', () => {
  const t = { startedAt: 0, pausedMs: 0, pausedAt: null };
  assert.equal(remainingMs(t, 60000, 90000), 0);
  assert.equal(elapsedMs(t, 90000), 90000);
});

test('QA timer: นาฬิกาเครื่องถอยหลัง (now < startedAt) ไม่ทำให้ติดลบหรือเกินระยะเวลา', () => {
  const t = { startedAt: 5000, pausedMs: 0, pausedAt: null };
  assert.equal(elapsedMs(t, 1000), 0);
  assert.equal(remainingMs(t, 60000, 1000), 60000);
});

test('QA timer: หยุด/ทำต่อหลายรอบ เวลาที่หยุดไม่ถูกนับ; resume ตอนไม่ได้หยุด/pause ซ้ำ ไม่เปลี่ยนค่า', () => {
  let t = { startedAt: 0, pausedMs: 0, pausedAt: null };
  t = pause(t, 10_000);
  assert.equal(elapsedMs(t, 100_000), 10_000); // หยุดอยู่ เวลาไม่เดิน
  assert.equal(pause(t, 50_000), t); // pause ซ้ำ ไม่ขยับ pausedAt
  t = resume(t, 40_000); // หยุดไป 30 วินาที
  assert.equal(t.pausedMs, 30_000);
  assert.equal(elapsedMs(t, 70_000), 40_000); // 70 - 30
  assert.equal(resume(t, 80_000), t);
  t = pause(t, 80_000);
  t = resume(t, 90_000);
  assert.equal(t.pausedMs, 40_000);
});

test('QA timer: รีโหลดระหว่างหยุด (pausedAt ถูกบันทึกไว้) ยังหยุดอยู่และเวลาไม่เดิน', () => {
  const saved = JSON.parse(JSON.stringify({ startedAt: 0, pausedMs: 5000, pausedAt: 20_000 }));
  assert.equal(elapsedMs(saved, 20_000), 15_000);
  assert.equal(elapsedMs(saved, 9_999_999), 15_000);
});

test('QA timer formatClock: 0, ปัดขึ้นเป็นวินาที, 60:00, ค่าติดลบ', () => {
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(1), '00:01');
  assert.equal(formatClock(59_001), '01:00');
  assert.equal(formatClock(60 * 60000), '60:00');
  assert.equal(formatClock(12 * 60000 + 5 * 1000), '12:05');
  assert.match(formatClock(-5000), /^-?\d/); // ไม่ throw
});

// ---------- tortie ----------
const CRITERIA = [
  { key: 'TR', nameEn: 'Task Response', nameTh: 'ตอบโจทย์' }, { key: 'CC', nameEn: 'Coherence', nameTh: 'เชื่อมโยง' },
  { key: 'LR', nameEn: 'Lexical Resource', nameTh: 'คำศัพท์' }, { key: 'GRA', nameEn: 'Grammar', nameTh: 'ไวยากรณ์' },
];

test('QA tortie: Writing Task 1 ครบทุกส่วนที่ผู้ใช้กำหนด (โจทย์เต็ม, ตารางกราฟ, คำตอบ, จำนวนคำ, เวลา, แบนด์ตรวจเอง, เกณฑ์ 4 ด้าน, ขอให้ตอบไทย)', () => {
  const chart = { type: 'line', title: 'Visitors', unit: '%', categories: ['2000', '2010'], series: [{ name: 'A', values: [10, 20] }, { name: 'B', values: [5, 7] }] };
  const text = buildTortieText({ kind: 'writing', title: 'Test 1', taskLabel: 'Writing Task 1', promptText: 'The chart shows visitors.\nSummarise it.', chart, answerText: ' My answer here. ', wordCount: 3, minWords: 150, usedSeconds: 1234, limitSeconds: 1200, selfBands: { TR: 6, CC: 6.5, LR: '', GRA: 5.5 }, criteria: CRITERIA });
  for (const must of ['The chart shows visitors.', 'Summarise it.', '| 2000 | 2010 |', '| A | 10 | 20 |', '| B | 5 | 7 |', 'My answer here.', 'จำนวนคำ: 3 (ขั้นต่ำ 150)', '20:34', 'จากที่กำหนด 20:00', 'TR 6', 'CC 6.5', 'LR -', 'GRA 5.5', 'Task Response', 'ภาษาไทย', 'ค่าประมาณ']) {
    assert.ok(text.includes(must), `ขาด: ${must}`);
  }
});

test('QA tortie: คำตอบว่าง/ไม่มี selfBands/ไม่มีเวลา ไม่ throw และไม่พิมพ์ undefined/null/NaN', () => {
  const text = buildTortieText({ kind: 'writing', title: 'T', taskLabel: 'W2', promptText: 'P', answerText: '', wordCount: 0, minWords: 250, usedSeconds: null, limitSeconds: 2400, selfBands: undefined, criteria: CRITERIA });
  assert.ok(text.includes('(ยังไม่ได้เขียน)'));
  assert.ok(!/undefined|null|NaN/.test(text), text);
});

test('QA tortie: Speaking ระบุว่าไม่มีไฟล์เสียง/มีไฟล์เสียง และข้อที่ไม่ได้พูดแสดง (ไม่มีข้อความ)', () => {
  const base = { kind: 'speaking', title: 'T', taskLabel: 'Speaking', items: [{ label: 'Part 1', question: 'Q1?', text: 'hello' }, { label: 'Part 2', question: 'Q2?', text: '  ' }], usedSeconds: 60, limitSeconds: 780, selfBands: { FC: 6 }, criteria: CRITERIA };
  const a = buildTortieText({ ...base, hasAudio: true });
  const b = buildTortieText({ ...base, hasAudio: false });
  assert.ok(a.includes('อัดเสียงไว้ในเครื่องแล้ว') && b.includes('ไม่มีไฟล์เสียง'));
  assert.ok(a.includes('(ไม่มีข้อความ)') && a.includes('hello'));
  assert.ok(!/undefined|null|NaN/.test(a), a);
});

test('QA tortie chartToText: ชนิด table / ไม่มี chart / series ว่าง', () => {
  assert.equal(chartToText(null), '');
  const t = chartToText({ type: 'table', title: 'T', columns: ['Year', 'Sales'], rows: [['2000', 5], ['2001', 7]] });
  assert.ok(t.includes('| Year | Sales |') && t.includes('| 2001 | 7 |'));
  assert.doesNotThrow(() => chartToText({ type: 'bar', categories: ['a'], series: [] }));
});
