// ตรวจเอง Writing/Speaking: checklist + เลือกแบนด์รายเกณฑ์ + ตัวอย่างคำตอบ + ปุ่มคัดลอกให้ทอร์ตี้
import { h, estBadge, showCopyDialog } from '../ui.js';
import { criteriaBand } from '../logic/band.js';
import { buildTortieText } from '../logic/tortie.js';

const BAND_OPTIONS = [];
for (let b = 9; b >= 0; b -= 0.5) BAND_OPTIONS.push(b);

/**
 * rubricList = rubric.writing หรือ rubric.speaking · attempt เก็บ checks:{key:[bool]} และ selfBands:{key:number}
 * opts: { task1: boolean, onChange(), onBand(band|null) }
 */
export function renderSelfCheck(rubricList, attempt, { task1 = false, onChange = () => {}, onBand = () => {} } = {}) {
  attempt.checks ||= {};
  attempt.selfBands ||= {};
  const bandOut = h('div', { class: 'big' });
  const refresh = () => {
    const b = criteriaBand(attempt.selfBands);
    bandOut.textContent = b == null ? '–' : b.toFixed(1);
    onBand(b);
  };
  const wrap = h('div', null);
  for (const c of rubricList) {
    const checks = (attempt.checks[c.key] ||= []);
    const descBox = h('p', { class: 'small muted' });
    const showDesc = () => {
      const v = attempt.selfBands[c.key];
      const key = v == null || v === '' ? null : Math.max(4, Math.min(9, Math.floor(Number(v))));
      descBox.textContent = key && c.bandsTh && c.bandsTh[key] ? `แบนด์ ${key}: ${c.bandsTh[key]}` : '';
    };
    const sel = h('select', { 'aria-label': 'แบนด์ ' + c.key, onchange: (e) => { attempt.selfBands[c.key] = e.target.value === '' ? '' : Number(e.target.value); showDesc(); refresh(); onChange(); } },
      h('option', { value: '' }, '— เลือกแบนด์ —'),
      BAND_OPTIONS.map((b) => h('option', { value: b, selected: attempt.selfBands[c.key] === b }, b.toFixed(1))));
    wrap.append(h('div', { class: 'card' },
      h('h3', null, `${c.key} · ${c.nameTh || ''}`), h('div', { class: 'small muted' }, c.nameEn),
      task1 && c.task1NoteTh ? h('p', { class: 'small' }, c.task1NoteTh) : null,
      (c.checklistTh || []).map((t, i) => h('label', { class: 'opt', style: 'margin:4px 0' },
        h('input', { type: 'checkbox', checked: !!checks[i], onchange: (e) => { checks[i] = e.target.checked; onChange(); } }), h('span', null, t))),
      h('div', { class: 'row', style: 'margin-top:8px' }, h('span', null, 'ให้แบนด์:'), sel), descBox));
    showDesc();
  }
  refresh();
  return h('div', null, wrap, h('div', { class: 'card center' }, h('div', { class: 'muted' }, 'แบนด์จากการตรวจเอง'), bandOut, estBadge()));
}

export function renderSamples(samples) {
  if (!samples || !samples.length) return null;
  return h('div', { class: 'card' }, h('h3', null, 'ตัวอย่างคำตอบแต่ละแบนด์'),
    h('p', { class: 'small muted' }, 'ใช้เทียบกับงานของคุณ ตัวอย่างเขียนขึ้นเองเพื่อการฝึก'),
    samples.map((s) => h('details', null, h('summary', null, `แบนด์ ${s.band}` + (s.part ? ` (Part ${s.part})` : '')),
      h('div', { style: 'white-space:pre-wrap' }, s.text),
      s.notesTh ? h('div', { class: 'notice small' }, h('b', null, 'ทำไมได้แบนด์นี้: '), s.notesTh) : null)));
}

/** ปุ่มคัดลอกไปให้ทอร์ตี้ตรวจ: getInfo() คืนพารามิเตอร์ของ buildTortieText (เรียกตอนกดเพื่อให้ได้ข้อมูลล่าสุด) */
export function tortieButton(getInfo) {
  return h('button', { class: 'btn block', onclick: () => {
    const text = buildTortieText(getInfo());
    showCopyDialog('คัดลอกไปให้ทอร์ตี้ตรวจ 🐢', text, 'ตรวจข้อความด้านล่าง แล้วกด "คัดลอก" จากนั้นนำไปวางในแชตของทอร์ตี้');
  } }, '🐢 คัดลอกไปให้ทอร์ตี้ตรวจ');
}
