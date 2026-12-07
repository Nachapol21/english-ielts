import test from 'node:test';
import assert from 'node:assert/strict';
import { remainingMs, elapsedMs, pause, resume, formatClock } from '../js/logic/timer.js';
import { buildTortieText, chartToText } from '../js/logic/tortie.js';
import { pickVoice, englishVoices, spellOut } from '../js/logic/voices.js';
import { todayPlan } from '../js/logic/plan.js';

test('timer: เหลือจาก startedAt + pausedMs', () => {
  const t = { startedAt: 1000, pausedMs: 0, pausedAt: null };
  const D = 20 * 60000;
  assert.equal(remainingMs(t, D, 1000 + 5 * 60000), 15 * 60000);
  assert.equal(remainingMs({ ...t, pausedMs: 60000 }, D, 1000 + 5 * 60000), 16 * 60000);
  assert.equal(remainingMs(t, D, 1000 + 99 * 60000), 0);
});

test('timer: หยุด/ต่อ ไม่เดินระหว่างหยุด', () => {
  let t = { startedAt: 0, pausedMs: 0, pausedAt: null };
  t = pause(t, 10000);
  assert.equal(elapsedMs(t, 50000), 10000);
  t = resume(t, 50000);
  assert.equal(t.pausedMs, 40000);
  assert.equal(elapsedMs(t, 60000), 20000);
  assert.equal(formatClock(90000), '01:30');
  assert.equal(formatClock(0), '00:00');
});

test('tortie: Writing มีโจทย์ คำตอบ จำนวนคำ เกณฑ์ ตารางกราฟ', () => {
  const chart = { type: 'bar', title: 'Cars', unit: '%', categories: ['2000', '2010'], series: [{ name: 'A', values: [10, 20] }] };
  const txt = buildTortieText({
    kind: 'writing', title: 'Practice Test 1', taskLabel: 'Task 1', promptText: 'The chart shows cars.', chart,
    answerText: 'My answer here.', wordCount: 3, minWords: 150, usedSeconds: 600, limitSeconds: 1200,
    selfBands: { TR: 6, CC: 6.5, LR: '', GRA: 6 },
    criteria: [{ key: 'TR', nameEn: 'Task Achievement', nameTh: 'ตอบโจทย์' }, { key: 'CC', nameEn: 'Coherence' }, { key: 'LR', nameEn: 'Lexical' }, { key: 'GRA', nameEn: 'Grammar' }],
  });
  for (const s of ['Practice Test 1', 'Task 1', 'The chart shows cars.', 'My answer here.', 'จำนวนคำ: 3 (ขั้นต่ำ 150)', '10:00', '20:00', 'TR 6', 'LR -', 'Task Achievement', '| A | 10 | 20 |', 'ภาษาไทย', 'แบนด์ประมาณรายเกณฑ์', '3 อันดับแรก']) {
    assert.ok(txt.includes(s), 'ควรมี: ' + s);
  }
});

test('tortie: Speaking มีคำถาม ข้อความ และหมายเหตุไฟล์เสียง', () => {
  const txt = buildTortieText({
    kind: 'speaking', title: 'Set', taskLabel: 'Part 2', items: [{ label: 'Part 2', question: 'Describe a trip', text: 'I went to ...' }],
    hasAudio: true, usedSeconds: 120, selfBands: {}, criteria: [{ key: 'FC', nameEn: 'Fluency' }],
  });
  assert.ok(txt.includes('Describe a trip') && txt.includes('I went to ...') && txt.includes('อัดเสียงไว้ในเครื่อง'));
});

test('chartToText: table', () => {
  const t = chartToText({ type: 'table', columns: ['Year', 'Sales'], rows: [['2020', 5]] });
  assert.ok(t.includes('| Year | Sales |') && t.includes('| 2020 | 5 |'));
});

test('voices: spellOut และเลือกเสียง', () => {
  assert.equal(spellOut('It is H-A-R-T, ok'), 'It is H. A. R. T., ok');
  assert.equal(spellOut('well-known and 3-4 days'), 'well-known and 3-4 days');
  const voices = [{ name: 'Daniel', lang: 'en-GB', voiceURI: 'd' }, { name: 'Samantha', lang: 'en-US', voiceURI: 's' }, { name: 'Thai', lang: 'th-TH', voiceURI: 't' }];
  assert.equal(englishVoices(voices).length, 2);
  assert.equal(pickVoice(voices, 'f').voice.name, 'Samantha');
  assert.equal(pickVoice(voices, 'm').voice.name, 'Daniel');
  const one = [{ name: 'Voice X', lang: 'en-US', voiceURI: 'x' }];
  const f = pickVoice(one, 'f');
  const m = pickVoice(one, 'm');
  assert.ok(f.pitch > m.pitch);
  assert.equal(pickVoice([], 'f').voice, null);
});

test('voices: ผู้พูด 3 คนได้เสียง/pitch ไม่ซ้ำกัน', async () => {
  const { assignSpeakers } = await import('../js/logic/voices.js');
  const lines = [{ speaker: 'Leila', voice: 'f' }, { speaker: 'Marcus', voice: 'm' }, { speaker: 'Dr Evans', voice: 'm' }, { speaker: 'Leila', voice: 'f' }];
  const sp = assignSpeakers(lines);
  assert.deepEqual(sp, { Leila: { gender: 'f', variant: 0 }, Marcus: { gender: 'm', variant: 0 }, 'Dr Evans': { gender: 'm', variant: 1 } });
  const one = [{ name: 'Voice X', lang: 'en-US', voiceURI: 'x' }];
  const a = pickVoice(one, 'm', '', 0), b = pickVoice(one, 'm', '', 1);
  assert.notEqual(a.pitch, b.pitch);
  const two = [{ name: 'Daniel', lang: 'en-GB', voiceURI: 'd' }, { name: 'Oliver', lang: 'en-GB', voiceURI: 'o' }];
  assert.notEqual(pickVoice(two, 'm', '', 0).voice.name, pickVoice(two, 'm', '', 1).voice.name);
});

test('plan: แผนวันนี้', () => {
  const p = todayPlan({ level: null, dueCount: 3, newCount: 10, setId: 'set1', dayIndex: 1 });
  assert.equal(p[0].href, '#/placement');
  assert.ok(p.some((x) => x.href === '#/vocab'));
  assert.ok(p.some((x) => x.href === '#/ielts/set1/reading'));
  assert.ok(todayPlan({ level: 'B2' }).length >= 2);
});

test('voices: เสียงในเครื่อง (localService) มาก่อนเสียงออนไลน์เสมอ', () => {
  const voices = [
    { name: 'Google UK English Female', lang: 'en-GB', voiceURI: 'g', localService: false },
    { name: 'Samantha', lang: 'en-US', voiceURI: 's', localService: true },
    { name: 'Google UK English Male', lang: 'en-GB', voiceURI: 'gm', localService: false },
  ];
  assert.equal(englishVoices(voices)[0].voiceURI, 's');
  assert.equal(pickVoice(voices, 'f').voice.voiceURI, 's');
  // ไม่มีเสียงชายในเครื่อง: ใช้เสียงในเครื่องที่มี (ปรับ pitch) ไม่ใช้ออนไลน์ถ้าไม่จำเป็น
  const m = pickVoice(voices, 'm');
  assert.ok(m.voice.voiceURI === 'gm' || m.voice.voiceURI === 's');
  // ผู้ใช้เลือกเองได้
  assert.equal(pickVoice(voices, 'f', 'g').voice.voiceURI, 'g');
});
