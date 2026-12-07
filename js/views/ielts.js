// รายการชุดข้อสอบ + หน้าเลือกพาร์ทของแต่ละชุด
import { h, pageHeader, emptyBox } from '../ui.js';
import { attemptsFor } from '../db.js';
import { loadSets, loadSet, NO_CONTENT_TH } from '../content.js';
import { PARTS } from './section.js';
import { listeningBand, readingBand, criteriaBand } from '../logic/band.js';

export async function render(root, { params, mode }) {
  if (mode === 'list') return list(root);
  return setPage(root, params[0]);
}

async function list(root) {
  const sets = await loadSets();
  root.append(pageHeader('ข้อสอบ IELTS ฝึกฝน'), h('p', { class: 'muted small' }, 'ข้อสอบแต่งขึ้นเองเพื่อฝึก ไม่ใช่ข้อสอบจริง · แบนด์เป็นค่าประมาณทั้งหมด'));
  if (!sets.length) { root.append(emptyBox(NO_CONTENT_TH)); return; }
  for (const s of sets) {
    const done = (await attemptsFor(s.id)).filter((a) => a.status === 'done').length;
    root.append(h('a', { class: 'card', href: `#/ielts/${s.id}`, style: 'display:block;text-decoration:none;color:inherit' },
      h('h3', null, s.title), h('div', { class: 'small muted' }, `${s.module === 'academic' ? 'Academic' : s.module} · ทำเสร็จแล้ว ${done} พาร์ท`)));
  }
}

function partBand(part, a) {
  if (!a) return null;
  if (part === 'listening') return listeningBand(a.raw);
  if (part === 'reading') return readingBand(a.raw);
  return null;
}

async function setPage(root, id) {
  const set = await loadSet(id);
  if (!set) {
    root.append(pageHeader('ไม่พบชุดข้อสอบ', '#/ielts'), emptyBox(NO_CONTENT_TH));
    return;
  }
  const all = await attemptsFor(id);
  const last = (part) => all.filter((a) => a.part === part && a.status === 'done').pop();
  const running = (part) => all.some((a) => a.part === part && a.status === 'running');
  root.append(pageHeader(set.title, '#/ielts', '‹ ทุกชุด'),
    h('div', { class: 'row' }, h('a', { class: 'btn', href: `#/ielts/${id}/listening` }, '▶ ทำทั้งชุด (เริ่มที่ Listening)'), h('a', { class: 'btn secondary', href: `#/ielts/${id}/result` }, 'ผลรวมชุด')),
    h('p', { class: 'muted small' }, 'เลือกทำทีละพาร์ทก็ได้ · ทำเสร็จแต่ละพาร์ทจะมีปุ่มไปพาร์ทถัดไป'));
  for (const [part, name, icon] of PARTS) {
    let status = 'ยังไม่ได้ทำ';
    if (part === 'writing') {
      const t1 = last('writing1');
      const t2 = last('writing2');
      status = t1 || t2 ? `Task 1 ${t1 ? 'เสร็จ' : '–'} · Task 2 ${t2 ? 'เสร็จ' : '–'}` : running('writing1') || running('writing2') ? 'ทำค้างอยู่' : status;
    } else if (part === 'speaking') {
      const a = last('speaking');
      status = a ? 'ทำแล้ว' + (a.selfBands && criteriaBand(a.selfBands) != null ? ` · แบนด์ตรวจเอง ${criteriaBand(a.selfBands).toFixed(1)} (ประมาณ)` : '') : running('speaking') ? 'ทำค้างอยู่' : status;
    } else {
      const a = last(part);
      status = a ? `ล่าสุด ${a.raw}/${a.total} · แบนด์ประมาณ ${partBand(part, a).toFixed(1)}` : running(part) ? 'ทำค้างอยู่ (ทำต่อได้)' : status;
    }
    const mins = part === 'listening' ? set.listening && set.listening.minutes : part === 'reading' ? set.reading && set.reading.minutes : part === 'writing' ? '20 + 40' : '11-14';
    root.append(h('a', { class: 'card', href: `#/ielts/${id}/${part}`, style: 'display:block;text-decoration:none;color:inherit' },
      h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, `${icon} ${name}`), h('span', { class: 'pill' }, `${mins || ''} นาที`)), h('div', { class: 'small muted' }, status)));
  }
}
