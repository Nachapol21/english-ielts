// ตัวช่วยร่วมของทุกพาร์ท IELTS: ความพยายาม (attempt) ตัวจับเวลา ป้ายค่าประมาณ ลิงก์พาร์ทถัดไป
import { h, estBadge } from '../ui.js';
import { put, inProgressAttempt, latestDone } from '../db.js';
import { gradeSection } from '../logic/grade.js';
import { renderGroups } from './questions.js';
import { remainingMs, elapsedMs, pause, resume, formatClock } from '../logic/timer.js';

export const PARTS = [
  ['listening', 'Listening', '🎧'],
  ['reading', 'Reading', '📖'],
  ['writing', 'Writing', '✍️'],
  ['speaking', 'Speaking', '🎤'],
];

/** สร้าง attempt ใหม่ (status 'running') และบันทึกทันที เพื่อทำต่อได้ถ้าปิดกลางคัน */
export async function newAttempt(setId, part, extra = {}) {
  const now = Date.now();
  const a = { id: `${setId}|${part}|${now}`, setId, part, status: 'running', startedAt: now, pausedMs: 0, pausedAt: null, answers: {}, ...extra };
  await put('attempts', a);
  return a;
}
export const saveAttempt = (a) => put('attempts', a);
export { inProgressAttempt, latestDone };

/** เสร็จแล้ว: บันทึกเวลาที่ใช้จริง */
export async function finishAttempt(a, patch = {}) {
  Object.assign(a, patch, { status: 'done', finishedAt: Date.now(), usedMs: elapsedMs(a), pausedAt: null });
  await saveAttempt(a);
  return a;
}

/** debounce สำหรับบันทึกร่างอัตโนมัติ */
const pendingSaves = new Set();
export function debounce(fn, ms = 600) {
  let t;
  const run = () => { clearTimeout(t); pendingSaves.delete(wrapped); fn(); };
  const wrapped = () => { clearTimeout(t); pendingSaves.add(wrapped); t = setTimeout(run, ms); };
  wrapped.flush = run;
  return wrapped;
}
// ซ่อนหน้า/ปิดแท็บ/สลับแอป: บันทึกร่างที่ค้างอยู่ทันที กันหายบน iOS
const flushAll = () => [...pendingSaves].forEach((w) => w.flush());
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushAll(); });
  window.addEventListener('pagehide', flushAll);
}

/**
 * แถบจับเวลาถอยหลัง (คำนวณจาก timestamp ใน attempt)
 * opts: { pausable, onExpire(), onPauseChange(paused) } คืน { el, stop }
 */
export function timerBar(attempt, durationMs, { pausable = false, onExpire, onPauseChange } = {}) {
  const clock = h('span', { class: 'clock', 'aria-live': 'off' });
  const note = h('span', { class: 'small muted' });
  const btn = pausable ? h('button', { class: 'btn sm secondary' }, 'หยุดชั่วคราว') : null;
  const el = h('div', { class: 'timerbar' }, h('div', null, clock, ' ', note), btn);
  let expired = false;
  const paintBtn = () => { if (btn) btn.textContent = attempt.pausedAt ? '▶ ทำต่อ' : '⏸ หยุดชั่วคราว'; };
  function tick() {
    const rem = remainingMs(attempt, durationMs);
    clock.textContent = formatClock(rem);
    note.textContent = attempt.pausedAt ? 'หยุดอยู่' : `ใช้ไป ${formatClock(elapsedMs(attempt))}`;
    el.classList.toggle('low', rem > 0 && rem < 5 * 60000);
    if (rem <= 0 && !expired && !attempt.pausedAt) {
      expired = true;
      note.textContent = 'หมดเวลา';
      onExpire && onExpire();
    }
  }
  if (btn) {
    paintBtn();
    btn.addEventListener('click', async () => {
      Object.assign(attempt, attempt.pausedAt ? resume(attempt) : pause(attempt));
      await saveAttempt(attempt);
      paintBtn();
      tick();
      onPauseChange && onPauseChange(!!attempt.pausedAt);
    });
  }
  tick();
  const iv = setInterval(tick, 500);
  const vis = () => tick();
  document.addEventListener('visibilitychange', vis);
  return { el, stop() { clearInterval(iv); document.removeEventListener('visibilitychange', vis); } };
}

export function expiredBanner() {
  return h('div', { class: 'notice', role: 'alert' }, '⏰ หมดเวลาแล้ว — กดส่งคำตอบได้เลย (ระบบยังไม่ตัดคำตอบของคุณ)');
}

/** ป้ายแบนด์ + ป้ายค่าประมาณ */
export function bandBox(label, band, sub) {
  return h('div', { class: 'card center' },
    h('div', { class: 'muted' }, label), h('div', { class: 'big' }, band == null ? '–' : band.toFixed(1)), estBadge(), sub ? h('div', { class: 'small muted', style: 'margin-top:6px' }, sub) : null);
}

/**
 * หน้าผล Listening/Reading: raw/40 + แบนด์ประมาณ + เฉลยรายข้อพร้อม explainTh
 * sections = [{ title, groups, extra? (Node) }] · bandFn(raw) -> band
 */
export function gradedResult({ attempt, sections, bandFn, label }) {
  const allGroups = sections.flatMap((s) => s.groups);
  const g = gradeSection(allGroups, attempt.answers);
  const band = bandFn(g.raw);
  const map = new Map(g.items.map((i) => [i.id, i]));
  const box = h('div', null,
    bandBox(`${label} (แบนด์ประมาณ)`, band, `ถูก ${g.raw}/${g.total} ข้อ · ใช้เวลา ${minutesText(attempt.usedMs)}${attempt.mode === 'practice' ? ' · โหมดฝึก' : ''}`));
  for (const s of sections) {
    box.append(h('h2', null, s.title), s.extra || '', renderGroups(s.groups, { answers: attempt.answers, graded: map }));
  }
  return { el: box, raw: g.raw, total: g.total, band };
}

export const minutesText = (ms) => (ms == null ? '-' : `${Math.max(1, Math.round(ms / 60000))} นาที`);

/** ลิงก์ไปพาร์ทถัดไป/ผลรวม */
export function nextLinks(setId, current) {
  const idx = PARTS.findIndex((p) => p[0] === current);
  const next = PARTS[idx + 1];
  return h('div', { class: 'row', style: 'margin:14px 0' },
    next ? h('a', { class: 'btn', href: `#/ielts/${setId}/${next[0]}` }, `ต่อ ${next[1]} ›`) : null,
    h('a', { class: 'btn secondary', href: `#/ielts/${setId}/result` }, 'ดูผลรวมชุด'),
    h('a', { class: 'btn ghost', href: `#/ielts/${setId}` }, 'กลับรายการพาร์ท'));
}
