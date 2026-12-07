// ผลรวมชุด: L/R (อัตโนมัติ ประมาณ) + W/S (ตรวจเอง) -> overall ประมาณ
import { h, pageHeader, estBadge, emptyBox } from '../ui.js';
import { latestDone } from '../db.js';
import { loadSet, NO_CONTENT_TH } from '../content.js';
import { listeningBand, readingBand, criteriaBand, writingBand, overallBand } from '../logic/band.js';
import { bandBox } from './section.js';

export async function render(root, { params }) {
  const [setId] = params;
  const set = await loadSet(setId);
  if (!set) { root.append(pageHeader('ผลรวม', '#/ielts'), emptyBox(NO_CONTENT_TH)); return; }
  const [l, r, w1, w2, s] = await Promise.all(['listening', 'reading', 'writing1', 'writing2', 'speaking'].map((p) => latestDone(setId, p)));
  const t1 = w1 && w1.selfBands ? criteriaBand(w1.selfBands) : null;
  const t2 = w2 && w2.selfBands ? criteriaBand(w2.selfBands) : null;
  const bands = {
    listening: l ? listeningBand(l.raw) : null,
    reading: r ? readingBand(r.raw) : null,
    writing: writingBand(t1, t2),
    speaking: s && s.selfBands ? criteriaBand(s.selfBands) : null,
  };
  const ov = overallBand(bands);
  const NAMES = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
  const hint = {
    listening: l ? `ถูก ${l.raw}/${l.total} (ตรวจอัตโนมัติ)` : 'ยังไม่ได้ทำ',
    reading: r ? `ถูก ${r.raw}/${r.total} (ตรวจอัตโนมัติ)` : 'ยังไม่ได้ทำ',
    writing: bands.writing != null ? `Task1 ${t1.toFixed(1)} · Task2 ${t2.toFixed(1)} (ตรวจเอง)` : !w1 && !w2 ? 'ยังไม่ได้ทำ' : 'ต้องทำและให้แบนด์ตรวจเองครบทั้ง Task 1 และ Task 2',
    speaking: bands.speaking != null ? '(ตรวจเอง)' : s ? 'ยังไม่ได้ให้แบนด์ตรวจเองครบ 4 เกณฑ์' : 'ยังไม่ได้ทำ',
  };
  root.append(pageHeader(`ผลรวม · ${set.title}`, `#/ielts/${setId}`),
    ov.complete ? bandBox('Overall (ประมาณ)', ov.band, 'เฉลี่ยของ 4 พาร์ท') : h('div', { class: 'card center' }, h('div', { class: 'muted' }, 'Overall'), h('div', { class: 'big' }, '–'), estBadge(), h('p', { class: 'small' }, 'ยังไม่ครบ 4 พาร์ท — ขาด: ' + ov.missing.map((k) => NAMES[k]).join(', '))),
    h('div', { class: 'grid' }, Object.keys(NAMES).map((k) => h('a', { class: 'card center', href: `#/ielts/${setId}/${k}`, style: 'text-decoration:none;color:inherit' },
      h('div', { class: 'muted' }, NAMES[k]), h('div', { class: 'big' }, bands[k] == null ? '–' : bands[k].toFixed(1)), estBadge(), h('div', { class: 'small muted' }, hint[k])))),
    h('p', { class: 'small muted', style: 'margin-top:12px' }, 'ทุกแบนด์เป็นค่าประมาณเพื่อการฝึกเท่านั้น Writing/Speaking มาจากการตรวจเองของคุณ จึงอาจต่างจากผู้ตรวจจริง'));
}
