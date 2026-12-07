// แสดงกลุ่มคำถามตาม schema (gap/mcq/tfng/ynng/match) ทั้งตอนทำและตอนดูเฉลย
import { h } from '../ui.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const CHOICES = { tfng: ['TRUE', 'FALSE', 'NOT GIVEN'], ynng: ['YES', 'NO', 'NOT GIVEN'] };

/**
 * groups = กลุ่มคำถาม · answers = { [qid]: คำตอบ }
 * onAnswer(qid, value) เรียกเมื่อผู้ใช้เปลี่ยนคำตอบ · graded = Map(qid -> item จาก gradeSection) ถ้าตรวจแล้ว (ล็อกช่องและแสดงเฉลย)
 */
export function renderGroups(groups, { answers = {}, onAnswer = () => {}, graded = null } = {}) {
  const frag = h('div');
  for (const g of groups || []) {
    const box = h('div', { class: 'qgroup card' });
    if (g.instructions) box.append(h('div', { class: 'instr' }, g.instructions));
    if (g.type === 'match' && g.options) {
      box.append(h('ul', { class: 'small' }, g.options.map((o) => h('li', null, h('b', null, o.key + '  '), o.text))));
    }
    for (const q of g.questions || []) box.append(renderQuestion(g, q, answers[q.id] ?? '', onAnswer, graded && graded.get(q.id)));
    frag.append(box);
  }
  return frag;
}

function renderQuestion(g, q, value, onAnswer, item) {
  const locked = !!item;
  const el = h('div', { class: 'q' + (item ? (item.correct ? ' correct' : ' wrong') : ''), id: 'q-' + q.id });
  const label = h('span', { class: 'qn' }, q.n + '.');
  if (g.type === 'gap') {
    const input = (extra) => h('input', { type: 'text', class: 'gap', value, disabled: locked, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'คำตอบข้อ ' + q.n, oninput: (e) => onAnswer(q.id, e.target.value), ...extra });
    const parts = String(q.prompt).split(/_{3,}/);
    if (parts.length > 1) el.append(label, parts[0], input(), parts.slice(1).join(' ______ '));
    else el.append(label, q.prompt, ' ', input());
  } else if (g.type === 'match') {
    const sel = h('select', { disabled: locked, 'aria-label': 'ข้อ ' + q.n, onchange: (e) => onAnswer(q.id, e.target.value) },
      h('option', { value: '' }, '— เลือก —'), (g.options || []).map((o) => h('option', { value: o.key, selected: value === o.key }, o.key)));
    el.append(label, q.prompt, ' ', sel);
  } else {
    el.append(label, q.prompt);
    const opts = g.type === 'mcq' ? (q.options || []).map((t, i) => ({ v: LETTERS[i], t: `${LETTERS[i]}. ${t}` })) : (CHOICES[g.type] || []).map((c) => ({ v: c, t: c }));
    const name = 'r-' + q.id;
    const wrap = h('div', { class: 'opts' });
    for (const o of opts) {
      const lab = h('label', { class: 'opt' + (value === o.v ? ' sel' : '') },
        h('input', { type: 'radio', name, value: o.v, checked: value === o.v, disabled: locked, onchange: () => { onAnswer(q.id, o.v); wrap.querySelectorAll('.opt').forEach((x) => x.classList.remove('sel')); lab.classList.add('sel'); } }), h('span', null, o.t));
      wrap.append(lab);
    }
    el.append(wrap);
  }
  if (item) {
    el.append(h('div', { class: 'explain' },
      h('b', null, item.correct ? '✓ ถูก' : '✗ ผิด'), ` · คุณตอบ: ${item.user === '' ? '(ว่าง)' : item.user} · เฉลย: ${item.expected}`,
      item.explainTh ? h('div', null, item.explainTh) : null));
  }
  return el;
}
