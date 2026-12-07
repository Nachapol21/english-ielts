// Writing: Task 1 (20 นาที, กราฟ SVG) และ Task 2 (40 นาที) · นับคำสด · บันทึกร่างอัตโนมัติ · ตรวจเอง · คัดลอกให้ทอร์ตี้
import { h, clear, pageHeader, emptyBox, toast } from '../ui.js';
import { loadSet, loadRubric, NO_CONTENT_TH } from '../content.js';
import { logActivity } from '../db.js';
import { countWords } from '../logic/grade.js';
import { criteriaBand } from '../logic/band.js';
import { renderChart } from './chart.js';
import { renderSelfCheck, renderSamples, tortieButton } from './selfcheck.js';
import { newAttempt, saveAttempt, finishAttempt, inProgressAttempt, latestDone, timerBar, expiredBanner, nextLinks, debounce, bandBox, minutesText } from './section.js';

export async function render(root, { params }) {
  const [setId, taskNo] = params;
  const set = await loadSet(setId);
  const wr = set && set.writing;
  if (!wr || !wr.task1 || !wr.task2) {
    root.append(pageHeader('Writing', `#/ielts/${setId}`), emptyBox(NO_CONTENT_TH, '#/ielts', 'กลับรายการข้อสอบ'));
    return;
  }
  if (!taskNo) return chooser(root, set);
  const rubric = await loadRubric();
  return task(root, set, Number(taskNo), rubric);
}

async function chooser(root, set) {
  root.append(pageHeader(`Writing · ${set.title}`, `#/ielts/${set.id}`));
  for (const n of [1, 2]) {
    const t = set.writing['task' + n];
    const done = await latestDone(set.id, 'writing' + n);
    const running = await inProgressAttempt(set.id, 'writing' + n);
    const band = done && done.selfBands ? criteriaBand(done.selfBands) : null;
    root.append(h('a', { class: 'card', href: `#/ielts/${set.id}/writing/${n}`, style: 'display:block;text-decoration:none;color:inherit' },
      h('div', { class: 'row between' }, h('h3', { style: 'margin:0' }, `Task ${n}`), h('span', { class: 'pill' }, `${t.minutes} นาที · อย่างน้อย ${t.minWords} คำ`)),
      h('div', { class: 'small muted' }, done ? `ทำแล้ว${band != null ? ` · แบนด์ตรวจเอง ${band.toFixed(1)} (ประมาณ)` : ' · ยังไม่ได้ตรวจเอง'}` : running ? 'ทำค้างอยู่ (ทำต่อได้)' : 'ยังไม่ได้ทำ')));
  }
  root.append(nextLinks(set.id, 'writing'));
}

async function task(root, set, n, rubric) {
  const t = set.writing['task' + n];
  const part = 'writing' + n;
  const setId = set.id;
  const box = h('div');
  root.append(pageHeader(`Writing Task ${n} · ${set.title}`, `#/ielts/${setId}/writing`), box);
  let timer = null;
  const cleanup = () => timer && timer.stop();

  const promptCard = () => h('div', { class: 'card' }, h('div', { style: 'white-space:pre-wrap' }, t.prompt));

  async function home() {
    cleanup();
    clear(box);
    const running = await inProgressAttempt(setId, part);
    const done = await latestDone(setId, part);
    box.append(h('div', { class: 'card stack' },
      h('p', null, `${t.minutes} นาที · อย่างน้อย ${t.minWords} คำ · บันทึกร่างอัตโนมัติ`),
      h('p', { class: 'muted small' }, 'โหมดสอบ: จับเวลาเดินตลอด · โหมดฝึก: หยุดเวลาได้ · หมดเวลาแล้วระบบจะแจ้งเตือนแต่ยังเขียนต่อและส่งได้'),
      running ? h('button', { class: 'btn', onclick: () => run(running) }, 'ทำต่อจากร่างที่ค้างไว้') : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn' + (running ? ' secondary' : ''), onclick: async () => run(await newAttempt(setId, part, { mode: 'exam', draft: '' })) }, running ? 'เริ่มใหม่ (โหมดสอบ)' : 'เริ่มโหมดสอบ'),
        h('button', { class: 'btn secondary', onclick: async () => run(await newAttempt(setId, part, { mode: 'practice', draft: '' })) }, 'เริ่มโหมดฝึก')),
      done ? h('button', { class: 'btn ghost', onclick: () => review(done) }, 'ดูงานที่ทำล่าสุด / ตรวจเอง') : null));
  }

  function run(attempt) {
    cleanup();
    clear(box);
    const save = debounce(() => saveAttempt(attempt), 500);
    const banner = h('div');
    const body = h('div');
    const paused = h('div', { class: 'notice', hidden: true }, '⏸ หยุดชั่วคราว');
    timer = timerBar(attempt, t.minutes * 60000, {
      pausable: attempt.mode === 'practice',
      onExpire: () => { banner.append(expiredBanner()); toast('หมดเวลาแล้ว'); },
      onPauseChange: (p) => { body.hidden = p; paused.hidden = !p; },
    });
    const wc = h('span', { class: 'wc' });
    const ta = h('textarea', { 'aria-label': 'พื้นที่เขียนคำตอบ', placeholder: 'เขียนคำตอบเป็นภาษาอังกฤษที่นี่...', spellcheck: 'false', autocapitalize: 'sentences' });
    ta.value = attempt.draft || '';
    const updateWc = () => {
      const w = countWords(ta.value);
      wc.textContent = `${w} คำ`;
      wc.classList.toggle('low', w < t.minWords);
      warn.hidden = w >= t.minWords;
      warn.textContent = `ยังไม่ถึงขั้นต่ำ ${t.minWords} คำ (ขาดอีก ${t.minWords - w} คำ) — ถ้าสั้นเกินไปจะเสียคะแนน`;
    };
    const warn = h('div', { class: 'notice' });
    ta.addEventListener('input', () => { attempt.draft = ta.value; save(); updateWc(); });
    updateWc();
    body.append(...[promptCard(), n === 1 && t.chart ? renderChart(t.chart) : null, ta].filter(Boolean), h('div', { class: 'row between' }, wc, h('span', { class: 'small muted' }, 'บันทึกร่างอัตโนมัติ')), warn,
      h('button', { class: 'btn block', style: 'margin-top:12px', onclick: async () => {
        const w = countWords(ta.value);
        if (w === 0 && !confirm('ยังไม่ได้เขียนอะไรเลย ส่งเลยไหม?')) return;
        if (w > 0 && w < t.minWords && !confirm(`เขียนได้ ${w} คำ น้อยกว่าขั้นต่ำ ${t.minWords} คำ ส่งเลยไหม?`)) return;
        cleanup();
        attempt.draft = ta.value;
        await finishAttempt(attempt, { answer: ta.value, words: w });
        await logActivity('writing');
        review(attempt, true);
      } }, 'ส่งงาน แล้วไปตรวจเอง'));
    box.append(timer.el, banner, paused, body);
    if (attempt.pausedAt) { body.hidden = true; paused.hidden = false; }
  }

  function review(attempt, fresh) {
    cleanup();
    clear(box);
    const text = attempt.answer ?? attempt.draft ?? '';
    const words = attempt.words ?? countWords(text);
    const save = debounce(() => saveAttempt(attempt), 300);
    box.append(h('div', { class: 'card' }, h('div', { class: 'row between' }, h('b', null, 'งานของคุณ'), h('span', { class: 'wc' + (words < t.minWords ? ' low' : '') }, `${words} คำ · ใช้เวลา ${minutesText(attempt.usedMs)}`)),
      h('details', null, h('summary', null, 'ดูโจทย์'), h('div', { style: 'white-space:pre-wrap' }, t.prompt)), n === 1 && t.chart ? renderChart(t.chart) : null,
      h('div', { class: 'passage', style: 'white-space:pre-wrap;margin-top:8px' }, text || '(ไม่ได้เขียน)')));
    if (rubric && rubric.writing) {
      box.append(h('h2', null, 'ตรวจเอง'), rubric.disclaimerTh ? h('p', { class: 'small muted' }, rubric.disclaimerTh) : '',
        renderSelfCheck(rubric.writing, attempt, { task1: n === 1, onChange: save }));
    } else box.append(h('div', { class: 'notice' }, 'ยังไม่มีเกณฑ์ตรวจเอง (rubric) — ' + NO_CONTENT_TH));
    box.append(renderSamples(t.samples) || '',
      tortieButton(() => ({
        kind: 'writing', title: set.title, taskLabel: `Writing Task ${n}`, promptText: t.prompt, chart: n === 1 ? t.chart : null,
        answerText: text, wordCount: words, minWords: t.minWords, usedSeconds: attempt.usedMs != null ? Math.round(attempt.usedMs / 1000) : null, limitSeconds: t.minutes * 60,
        selfBands: attempt.selfBands || {}, criteria: (rubric && rubric.writing) || [],
      })),
      n === 1 ? h('div', { class: 'row', style: 'margin-top:12px' }, h('a', { class: 'btn', href: `#/ielts/${setId}/writing/2` }, 'ต่อ Task 2 ›')) : nextLinks(setId, 'writing'),
      h('button', { class: 'btn ghost', style: 'margin-top:8px', onclick: home }, 'เขียนใหม่'));
    if (fresh) toast('ส่งงานแล้ว');
  }

  await home();
  return cleanup;
}
