// Reading: จับเวลา 60 นาที บทความ + คำถาม (คอมสองคอลัมน์ มือถือสลับแท็บ)
import { h, clear, pageHeader, emptyBox, toast, estBadge } from '../ui.js';
import { loadSet, NO_CONTENT_TH } from '../content.js';
import { logActivity } from '../db.js';
import { readingBand } from '../logic/band.js';
import { gradeSection } from '../logic/grade.js';
import { renderGroups } from './questions.js';
import { newAttempt, saveAttempt, finishAttempt, inProgressAttempt, latestDone, timerBar, expiredBanner, gradedResult, nextLinks, debounce } from './section.js';

export async function render(root, { params }) {
  const [setId] = params;
  const set = await loadSet(setId);
  const rd = set && set.reading;
  if (!rd || !rd.passages || !rd.passages.length) {
    root.append(pageHeader('Reading', `#/ielts/${setId}`), emptyBox(NO_CONTENT_TH, '#/ielts', 'กลับรายการข้อสอบ'));
    return;
  }
  const box = h('div');
  root.append(pageHeader(`Reading · ${set.title}`, `#/ielts/${setId}`), box);
  let timer = null;
  const cleanup = () => timer && timer.stop();

  async function home() {
    cleanup();
    clear(box);
    const running = await inProgressAttempt(setId, 'reading');
    const done = await latestDone(setId, 'reading');
    box.append(h('div', { class: 'card stack' },
      h('p', null, `${rd.passages.length} บทความ · 40 ข้อ · ${rd.minutes || 60} นาที (Academic)`),
      h('p', { class: 'muted small' }, 'โหมดสอบ: จับเวลาเดินตลอด หยุดไม่ได้ · โหมดฝึก: หยุดเวลาได้ · เวลานับจากเวลาจริง สลับแอปหรือล็อกจอก็ไม่เพี้ยน'),
      running ? h('button', { class: 'btn', onclick: () => run(running) }, 'ทำต่อจากที่ค้างไว้') : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn' + (running ? ' secondary' : ''), onclick: async () => run(await newAttempt(setId, 'reading', { mode: 'exam' })) }, running ? 'เริ่มใหม่ (โหมดสอบ)' : 'เริ่มโหมดสอบ'),
        h('button', { class: 'btn secondary', onclick: async () => run(await newAttempt(setId, 'reading', { mode: 'practice' })) }, 'เริ่มโหมดฝึก')),
      done ? h('button', { class: 'btn ghost', onclick: () => result(done) }, 'ดูผลครั้งล่าสุด') : null));
  }

  function run(attempt) {
    cleanup();
    clear(box);
    const save = debounce(() => saveAttempt(attempt));
    let pIdx = attempt.pIdx || 0;
    const body = h('div');
    const banner = h('div');
    const paused = h('div', { class: 'notice', hidden: true }, '⏸ หยุดชั่วคราว — กด "ทำต่อ" เพื่อกลับมาทำข้อสอบ');
    timer = timerBar(attempt, (rd.minutes || 60) * 60000, {
      pausable: attempt.mode === 'practice',
      onExpire: () => { banner.append(expiredBanner()); toast('หมดเวลาแล้ว'); },
      onPauseChange: (p) => { body.hidden = p; paused.hidden = !p; },
    });
    const submit = h('button', { class: 'btn block', style: 'margin-top:14px', onclick: () => {
      const g = gradeSection(rd.passages.flatMap((p) => p.groups), attempt.answers);
      const blank = g.items.filter((i) => String(i.user).trim() === '').length;
      if (blank && !confirm(`ยังไม่ได้ตอบ ${blank} ข้อ ส่งคำตอบเลยไหม?`)) return;
      finish();
    } }, 'ส่งคำตอบ');
    async function finish() {
      cleanup();
      const g = gradeSection(rd.passages.flatMap((p) => p.groups), attempt.answers);
      await finishAttempt(attempt, { raw: g.raw, total: g.total });
      await logActivity('ielts');
      result(attempt, true);
    }
    box.append(timer.el, banner, paused, body);
    let paneOn = attempt.pane || 'article';
    function draw() {
      clear(body);
      const tabs = h('div', { class: 'tabs' }, rd.passages.map((p, i) => h('button', { class: i === pIdx ? 'on' : '', onclick: () => { pIdx = i; attempt.pIdx = i; save(); draw(); } }, `Passage ${i + 1}`)));
      const p = rd.passages[pIdx];
      const narrow = h('div', { class: 'tabs only-narrow' },
        h('button', { class: paneOn === 'article' ? 'on' : '', onclick: () => { paneOn = 'article'; attempt.pane = paneOn; draw(); } }, 'บทความ'),
        h('button', { class: paneOn === 'questions' ? 'on' : '', onclick: () => { paneOn = 'questions'; attempt.pane = paneOn; draw(); } }, 'คำถาม'));
      const article = h('div', { class: 'pane card passage' + (paneOn === 'article' ? ' on' : '') }, h('h2', { style: 'margin-top:0' }, p.title),
        (p.paragraphs || []).map((pa) => h('p', null, pa.label ? h('span', { class: 'plabel' }, pa.label + '  ') : null, pa.text)));
      const qs = h('div', { class: 'pane' + (paneOn === 'questions' ? ' on' : '') },
        renderGroups(p.groups, { answers: attempt.answers, onAnswer: (id, v) => { attempt.answers[id] = v; save(); } }));
      body.append(tabs, narrow, h('div', { class: 'split' }, article, qs), submit);
    }
    draw();
    if (attempt.pausedAt) { body.hidden = true; paused.hidden = false; }
  }

  function result(attempt, fresh) {
    cleanup();
    clear(box);
    const r = gradedResult({
      attempt, label: 'Reading', bandFn: readingBand,
      sections: rd.passages.map((p, i) => ({
        title: `Passage ${i + 1}: ${p.title}`, groups: p.groups,
        extra: h('details', { class: 'card passage' }, h('summary', null, 'ดูบทความ'), (p.paragraphs || []).map((pa) => h('p', null, pa.label ? h('span', { class: 'plabel' }, pa.label + '  ') : null, pa.text))),
      })),
    });
    box.append(r.el, nextLinks(setId, 'reading'), h('button', { class: 'btn ghost', onclick: home }, 'ทำพาร์ทนี้ใหม่'));
    if (fresh) toast('ส่งคำตอบแล้ว');
  }

  await home();
  return cleanup;
}
