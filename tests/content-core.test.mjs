import test from 'node:test';
import assert from 'node:assert/strict';

const levels = (await import('../content/levels.js')).default;
const placement = (await import('../content/placement.js')).default;
const vocab = (await import('../content/vocab-starter.js')).default;
const rubric = (await import('../content/rubric.js')).default;

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const nonEmpty = (s) => typeof s === 'string' && s.trim().length > 0;

function collectStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

test('levels: ครบ 5 ระดับพร้อมฟิลด์', () => {
  assert.deepEqual(Object.keys(levels), LEVELS);
  for (const l of LEVELS) {
    const v = levels[l];
    assert.ok(nonEmpty(v.nameTh), `${l} nameTh`);
    assert.ok(nonEmpty(v.summaryTh), `${l} summaryTh`);
    assert.ok(Array.isArray(v.canDoTh) && v.canDoTh.length >= 3 && v.canDoTh.length <= 5, `${l} canDoTh`);
    assert.ok(Array.isArray(v.focusTh) && v.focusTh.length >= 3 && v.focusTh.length <= 5, `${l} focusTh`);
    assert.ok(v.canDoTh.every(nonEmpty) && v.focusTh.every(nonEmpty));
    assert.ok(nonEmpty(v.ieltsApproxTh) && v.ieltsApproxTh.includes('ประมาณ'), `${l} ieltsApproxTh`);
  }
});

test('placement: 40 ข้อ ระดับละ 8 สัดส่วนทักษะตรง', () => {
  const qs = placement.questions;
  assert.equal(qs.length, 40);
  for (const l of LEVELS) {
    const inLevel = qs.filter((q) => q.level === l);
    assert.equal(inLevel.length, 8, `${l} count`);
    const count = (s) => inLevel.filter((q) => q.skill === s).length;
    assert.equal(count('grammar'), 3, `${l} grammar`);
    assert.equal(count('vocab'), 2, `${l} vocab`);
    assert.equal(count('reading'), 2, `${l} reading`);
    assert.equal(count('listening'), 1, `${l} listening`);
  }
  // เรียงจากง่ายไปยาก
  const order = qs.map((q) => LEVELS.indexOf(q.level));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test('placement: รูปแบบข้อ', () => {
  const ids = new Set();
  for (const q of placement.questions) {
    assert.ok(!ids.has(q.id), `id ซ้ำ ${q.id}`);
    ids.add(q.id);
    assert.ok(nonEmpty(q.prompt), `${q.id} prompt`);
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `${q.id} options`);
    assert.ok(q.options.every(nonEmpty), `${q.id} options ว่าง`);
    assert.equal(new Set(q.options.map((o) => o.trim().toLowerCase())).size, 4, `${q.id} options ซ้ำ`);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, `${q.id} answer`);
    assert.ok(nonEmpty(q.explainTh), `${q.id} explainTh`);
    if (q.skill === 'listening') assert.ok(nonEmpty(q.audio), `${q.id} audio`);
    if (q.skill === 'reading') assert.ok(nonEmpty(q.passage), `${q.id} passage`);
    if (q.skill !== 'listening') assert.equal(q.audio, undefined, `${q.id} ไม่ควรมี audio`);
  }
});

test('placement: คำตอบกระจายทุกตำแหน่ง', () => {
  const counts = [0, 0, 0, 0];
  placement.questions.forEach((q) => counts[q.answer]++);
  for (const c of counts) assert.ok(c >= 8 && c <= 12, `กระจายไม่สมดุล ${counts}`);
});

test('vocab-starter: 60 ใบ จำนวนต่อระดับตรง', () => {
  assert.equal(vocab.deckId, 'starter');
  assert.ok(nonEmpty(vocab.titleTh));
  assert.equal(vocab.cards.length, 60);
  const ids = new Set();
  const words = new Set();
  for (const c of vocab.cards) {
    assert.ok(!ids.has(c.id), `id ซ้ำ ${c.id}`);
    ids.add(c.id);
    assert.ok(!words.has(c.word), `word ซ้ำ ${c.word}`);
    words.add(c.word);
    for (const f of ['word', 'pos', 'meaningTh', 'example', 'topic']) assert.ok(nonEmpty(c[f]), `${c.id} ${f}`);
    assert.ok(['A2', 'B1', 'B2', 'C1'].includes(c.level), `${c.id} level`);
  }
  const n = (l) => vocab.cards.filter((c) => c.level === l).length;
  assert.equal(n('A2'), 10);
  assert.equal(n('B1'), 20);
  assert.equal(n('B2'), 20);
  assert.equal(n('C1'), 10);
});

test('rubric: ครบ key ทั้งสองฝั่ง และ bandsTh 4-9', () => {
  assert.ok(nonEmpty(rubric.disclaimerTh));
  const check = (list, keys, side) => {
    assert.deepEqual(list.map((c) => c.key), keys, `${side} keys`);
    for (const c of list) {
      assert.ok(nonEmpty(c.nameEn) && nonEmpty(c.nameTh), `${side} ${c.key} names`);
      assert.ok(Array.isArray(c.checklistTh) && c.checklistTh.length >= 4 && c.checklistTh.length <= 6, `${side} ${c.key} checklist`);
      assert.ok(c.checklistTh.every(nonEmpty));
      assert.deepEqual(Object.keys(c.bandsTh).map(Number).sort((a, b) => a - b), [4, 5, 6, 7, 8, 9], `${side} ${c.key} bands`);
      assert.ok(Object.values(c.bandsTh).every(nonEmpty));
    }
  };
  check(rubric.writing, ['TR', 'CC', 'LR', 'GRA'], 'writing');
  check(rubric.speaking, ['FC', 'LR', 'GRA', 'P'], 'speaking');
  assert.ok(nonEmpty(rubric.writing[0].task1NoteTh), 'TR task1NoteTh');
});

test('ไม่มี ${ ในข้อความของไฟล์ใดๆ และไม่มีชื่อแบรนด์ผู้จัดสอบ', () => {
  const all = collectStrings([levels, placement, vocab, rubric]);
  for (const s of all) {
    assert.ok(!s.includes('${'), `พบ \${ ใน: ${s.slice(0, 40)}`);
    assert.ok(!/british council|\bidp\b|cambridge/i.test(s), `พบชื่อแบรนด์ใน: ${s.slice(0, 40)}`);
  }
});
