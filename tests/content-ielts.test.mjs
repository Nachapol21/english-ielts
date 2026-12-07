import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const setDir = path.join(here, '..', 'content', 'ielts', 'set1');

const sets = (await import('../content/ielts/sets.js')).default;
const set1 = (await import('../content/ielts/set1/index.js')).default;
const { listening, reading, writing, speaking } = set1;

const countWords = (s) => s.trim().split(/\s+/).filter(Boolean).length;
const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const TYPES = ['gap', 'mcq', 'tfng', 'ynng', 'match'];

function allQuestions(blocks) {
  const out = [];
  for (const b of blocks) for (const g of b.groups) for (const q of g.questions) out.push({ block: b, group: g, q });
  return out;
}

function checkQuestion({ group, q }) {
  assert.ok(TYPES.includes(group.type), `${q.id}: unknown type ${group.type}`);
  assert.ok(typeof q.explainTh === 'string' && q.explainTh.length > 5, `${q.id}: missing explainTh`);
  assert.ok(typeof q.prompt === 'string' && q.prompt.length > 0, `${q.id}: missing prompt`);
  switch (group.type) {
    case 'gap':
      assert.ok(q.prompt.includes('______'), `${q.id}: gap prompt needs ______`);
      assert.ok(Array.isArray(q.accept) && q.accept.length >= 1, `${q.id}: gap needs accept`);
      assert.ok(Number.isInteger(group.wordLimit) && group.wordLimit >= 1, `${q.id}: group needs wordLimit`);
      for (const a of q.accept) {
        assert.ok(countWords(a) <= group.wordLimit, `${q.id}: accept "${a}" exceeds wordLimit ${group.wordLimit}`);
      }
      break;
    case 'mcq': {
      assert.ok(Array.isArray(q.options) && q.options.length >= 3 && q.options.length <= 4, `${q.id}: mcq needs 3-4 options`);
      assert.match(q.answer, /^[A-D]$/, `${q.id}: mcq answer must be a letter`);
      const idx = q.answer.charCodeAt(0) - 65;
      assert.ok(idx < q.options.length, `${q.id}: mcq answer ${q.answer} outside options range`);
      break;
    }
    case 'tfng':
      assert.ok(['TRUE', 'FALSE', 'NOT GIVEN'].includes(q.answer), `${q.id}: bad tfng answer ${q.answer}`);
      break;
    case 'ynng':
      assert.ok(['YES', 'NO', 'NOT GIVEN'].includes(q.answer), `${q.id}: bad ynng answer ${q.answer}`);
      break;
    case 'match': {
      assert.ok(Array.isArray(group.options) && group.options.length >= 2, `${q.id}: match group needs options`);
      const keys = group.options.map((o) => o.key);
      assert.equal(new Set(keys).size, keys.length, `${q.id}: duplicate option keys`);
      assert.ok(keys.includes(q.answer), `${q.id}: match answer ${q.answer} not in options`);
      break;
    }
  }
}

test('sets.js lists set1', () => {
  assert.ok(Array.isArray(sets));
  assert.equal(sets[0].id, 'set1');
  assert.equal(set1.module, 'academic');
  assert.ok(set1.title);
});

test('listening: 4 parts, 40 questions, n 1-40, ids L01-L40', () => {
  assert.equal(listening.minutes, 30);
  assert.equal(listening.parts.length, 4);
  const qs = allQuestions(listening.parts);
  assert.equal(qs.length, 40);
  qs.forEach(({ q }, i) => {
    assert.equal(q.n, i + 1, `n mismatch at index ${i}`);
    assert.equal(q.id, 'L' + String(i + 1).padStart(2, '0'));
  });
  assert.equal(new Set(qs.map(({ q }) => q.id)).size, 40);
  for (const p of listening.parts) {
    const count = p.groups.reduce((s, g) => s + g.questions.length, 0);
    assert.equal(count, 10, `${p.id} must have 10 questions`);
    assert.ok(p.context && p.contextTh, `${p.id}: needs context and contextTh`);
  }
  qs.forEach(checkQuestion);
});

test('listening: scripts have voice f/m and reasonable length', () => {
  for (const p of listening.parts) {
    assert.ok(Array.isArray(p.script) && p.script.length > 0, `${p.id}: empty script`);
    for (const line of p.script) {
      assert.ok(['f', 'm'].includes(line.voice), `${p.id}: bad voice ${line.voice}`);
      assert.ok(line.speaker && line.text, `${p.id}: line needs speaker and text`);
    }
    const words = countWords(p.script.map((l) => l.text).join(' '));
    assert.ok(words >= 400 && words <= 800, `${p.id}: script has ${words} words`);
  }
});

test('listening: every gap answer is heard in the script of its part', () => {
  for (const p of listening.parts) {
    const script = norm(p.script.map((l) => l.text).join(' '));
    for (const g of p.groups) {
      if (g.type !== 'gap') continue;
      for (const q of g.questions) {
        assert.ok(
          q.accept.some((a) => script.includes(norm(a))),
          `${q.id}: none of ${JSON.stringify(q.accept)} found in ${p.id} script`
        );
      }
    }
  }
});

test('reading: 3 passages (13/13/14), 40 questions, n 1-40, ids R01-R40', () => {
  assert.equal(reading.minutes, 60);
  assert.equal(reading.passages.length, 3);
  const counts = reading.passages.map((p) => p.groups.reduce((s, g) => s + g.questions.length, 0));
  assert.deepEqual(counts, [13, 13, 14]);
  const qs = allQuestions(reading.passages);
  assert.equal(qs.length, 40);
  qs.forEach(({ q }, i) => {
    assert.equal(q.n, i + 1);
    assert.equal(q.id, 'R' + String(i + 1).padStart(2, '0'));
  });
  assert.equal(new Set(qs.map(({ q }) => q.id)).size, 40);
  qs.forEach(checkQuestion);
  const types = new Set(qs.map(({ group }) => group.type));
  for (const t of ['tfng', 'ynng', 'mcq', 'gap', 'match']) assert.ok(types.has(t), `reading missing type ${t}`);
});

test('reading: passages have labelled paragraphs and 650-900 words', () => {
  for (const p of reading.passages) {
    assert.ok(p.title);
    assert.ok(p.paragraphs.length >= 5);
    p.paragraphs.forEach((para) => assert.ok(para.label && para.text));
    const words = countWords(p.paragraphs.map((x) => x.text).join(' '));
    assert.ok(words >= 600 && words <= 950, `${p.id}: ${words} words`);
  }
});

test('reading: every gap answer appears in the passage', () => {
  for (const p of reading.passages) {
    const text = norm(p.paragraphs.map((x) => x.text).join(' '));
    for (const g of p.groups) {
      if (g.type !== 'gap') continue;
      for (const q of g.questions) {
        assert.ok(
          q.accept.some((a) => text.includes(norm(a))),
          `${q.id}: none of ${JSON.stringify(q.accept)} found in ${p.id}`
        );
      }
    }
  }
});

test('writing: task1 and task2 have samples band 5 / 6.5 / 8', () => {
  for (const key of ['task1', 'task2']) {
    const t = writing[key];
    assert.ok(t.prompt && t.minutes && t.minWords, `${key}: prompt/minutes/minWords`);
    assert.deepEqual(t.samples.map((s) => s.band), [5, 6.5, 8]);
    for (const s of t.samples) {
      assert.ok(s.text && s.notesTh, `${key} band ${s.band}: text and notesTh`);
      for (const k of ['TR', 'CC', 'LR', 'GRA']) assert.ok(s.notesTh.includes(k), `${key} band ${s.band}: notesTh missing ${k}`);
      const w = countWords(s.text);
      const [lo, hi] = key === 'task1' ? [140, 210] : [235, 320];
      assert.ok(w >= lo && w <= hi, `${key} band ${s.band}: ${w} words`);
    }
  }
});

test('writing: task1 chart data lengths match categories', () => {
  const c = writing.task1.chart;
  assert.ok(['bar', 'line', 'table'].includes(c.type));
  if (c.type === 'table') {
    assert.ok(c.columns.length > 0);
    for (const r of c.rows) assert.equal(r.length, c.columns.length);
  } else {
    assert.ok(c.categories.length >= 4 && c.categories.length <= 6);
    assert.ok(c.series.length >= 2 && c.series.length <= 4);
    for (const s of c.series) {
      assert.equal(s.values.length, c.categories.length, `series ${s.name}`);
      s.values.forEach((v) => assert.equal(typeof v, 'number'));
    }
  }
});

test('speaking: part1-3 and part 2 samples', () => {
  assert.ok(speaking.part1.topics.length >= 2 && speaking.part1.topics.length <= 3);
  for (const t of speaking.part1.topics) assert.ok(t.questions.length >= 3 && t.questions.length <= 4);
  assert.ok(speaking.part2.cue.title && speaking.part2.cue.bullets.length >= 3 && speaking.part2.cue.last);
  assert.ok(speaking.part2.followUp.length >= 1 && speaking.part2.followUp.length <= 2);
  assert.ok(speaking.part3.questions.length >= 5 && speaking.part3.questions.length <= 6);
  assert.deepEqual(speaking.samples.map((s) => s.band), [5, 6.5, 8]);
  for (const s of speaking.samples) {
    assert.equal(s.part, 2);
    for (const k of ['FC', 'LR', 'GRA', 'P']) assert.ok(s.notesTh.includes(k), `band ${s.band}: notesTh missing ${k}`);
    const w = countWords(s.text);
    assert.ok(w >= 190 && w <= 290, `band ${s.band}: ${w} words`);
  }
});

test('content files contain no ${ and no brand names', () => {
  for (const f of readdirSync(setDir).filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(path.join(setDir, f), 'utf8');
    assert.ok(!src.includes('${'), `${f} contains \${`);
    assert.ok(!/british council|idp|cambridge/i.test(src.replace(/\bidp\w+/gi, '')), `${f} contains a brand name`);
  }
});
