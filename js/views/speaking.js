// Speaking: Part 1 / Part 2 (เตรียม 60 วิ + พูด 120 วิ) / Part 3 · อัดเสียงเก็บในเครื่อง · ถอดความ (ถ้ามี) · ตรวจเอง
import { h, clear, pageHeader, emptyBox, toast } from '../ui.js';
import { loadSet, loadRubric, NO_CONTENT_TH } from '../content.js';
import { logActivity, get, put, del, getSettings } from '../db.js';
import { startRecording, recorderSupported, micErrorTh, SpeechRec } from '../recorder.js';
import { speak, stopSpeaking, ttsSupported, refreshSettings } from '../tts.js';
import { formatClock } from '../logic/timer.js';
import { criteriaBand } from '../logic/band.js';
import { renderSelfCheck, renderSamples, tortieButton } from './selfcheck.js';
import { newAttempt, saveAttempt, finishAttempt, inProgressAttempt, latestDone, timerBar, expiredBanner, nextLinks, debounce, minutesText } from './section.js';

/** รายการข้อทั้งหมดของ speaking เรียงตามลำดับ */
export function buildItems(sp) {
  const items = [];
  (sp.part1 && sp.part1.topics || []).forEach((t, ti) => t.questions.forEach((q, qi) => items.push({ key: `p1-${ti}-${qi}`, part: 1, label: `Part 1 · ${t.topic}`, question: q })));
  if (sp.part2 && sp.part2.cue) {
    const c = sp.part2.cue;
    items.push({ key: 'p2', part: 2, label: 'Part 2', question: [c.title, ...(c.bullets || []).map((b) => 'You should say: ' + b), c.last].join('\n') });
    (sp.part2.followUp || []).forEach((q, i) => items.push({ key: `p2-f${i}`, part: 2, label: 'Part 2 · คำถามปิดท้าย', question: q }));
  }
  (sp.part3 && sp.part3.questions || []).forEach((q, i) => items.push({ key: `p3-${i}`, part: 3, label: 'Part 3', question: q }));
  return items;
}

const audioId = (attempt, key) => `${attempt.id}|${key}`;

async function audioPlayer(id) {
  const rec = await get('audio', id);
  if (!rec) return null;
  const url = URL.createObjectURL(rec.blob);
  const el = h('audio', { controls: true, src: url, preload: 'metadata', style: 'width:100%' });
  el.dataset.url = url;
  return el;
}

export async function render(root, { params }) {
  const [setId] = params;
  const set = await loadSet(setId);
  const sp = set && set.speaking;
  const items = sp ? buildItems(sp) : [];
  if (!items.length) {
    root.append(pageHeader('Speaking', `#/ielts/${setId}`), emptyBox(NO_CONTENT_TH, '#/ielts', 'กลับรายการข้อสอบ'));
    return;
  }
  await refreshSettings();
  const settings = await getSettings();
  const rubric = await loadRubric();
  const box = h('div');
  root.append(pageHeader(`Speaking · ${set.title}`, `#/ielts/${setId}`), box);
  let timer = null;
  let rec = null;
  let tick = null;
  const urls = [];
  const cleanup = () => {
    timer && timer.stop();
    clearInterval(tick);
    stopSpeaking();
    if (rec) { rec.stop().catch(() => {}); rec = null; }
    urls.forEach((u) => URL.revokeObjectURL(u));
  };
  const totalMs = (((sp.part1 && sp.part1.minutes) || 5) * 60 + ((sp.part2 && (sp.part2.prepSeconds + sp.part2.talkSeconds)) || 180) + ((sp.part3 && sp.part3.minutes) || 5) * 60) * 1000;

  async function home() {
    cleanup();
    clear(box);
    const running = await inProgressAttempt(setId, 'speaking');
    const done = await latestDone(setId, 'speaking');
    box.append(h('div', { class: 'card stack' },
      h('p', null, `${items.length} ข้อ: Part 1 → Part 2 (เตรียม ${sp.part2.prepSeconds} วิ พูด ${sp.part2.talkSeconds} วิ) → Part 3`),
      !recorderSupported() ? h('div', { class: 'notice' }, 'เบราว์เซอร์นี้อัดเสียงไม่ได้ — ยังทำได้โดยพิมพ์สรุปสิ่งที่พูดเอง') : h('p', { class: 'muted small' }, 'เสียงที่อัดเก็บในเครื่องนี้เท่านั้น ครั้งแรกเบราว์เซอร์จะขออนุญาตใช้ไมโครโฟน'),
      running ? h('button', { class: 'btn', onclick: () => run(running) }, 'ทำต่อจากที่ค้างไว้') : null,
      h('button', { class: 'btn' + (running ? ' secondary' : ''), onclick: async () => run(await newAttempt(setId, 'speaking', { step: 0, items: {} })) }, running ? 'เริ่มใหม่' : 'เริ่มทำ Speaking'),
      done ? h('button', { class: 'btn ghost', onclick: () => review(done) }, 'ดูผลครั้งล่าสุด / ตรวจเอง') : null));
  }

  function run(attempt) {
    cleanup();
    clear(box);
    attempt.items ||= {};
    const save = debounce(() => saveAttempt(attempt), 500);
    const banner = h('div');
    const body = h('div');
    timer = timerBar(attempt, totalMs, { pausable: true, onExpire: () => { banner.append(expiredBanner()); toast('หมดเวลาแล้ว'); }, onPauseChange: (p) => { body.hidden = p; } });
    box.append(timer.el, banner, body);
    let useSR = settings.recognition && !!SpeechRec;

    async function draw() {
      clearInterval(tick);
      clear(body);
      const step = Math.min(attempt.step || 0, items.length - 1);
      const it = items[step];
      const data = (attempt.items[it.key] ||= {});
      body.append(h('div', { class: 'row between small muted' }, h('span', null, `ข้อ ${step + 1} / ${items.length}`), h('span', { class: 'pill' }, it.label)),
        h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(step / items.length) * 100}%` })));
      const q = h('div', { class: 'card' }, h('div', { style: 'white-space:pre-line;font-size:1.1rem' }, it.question),
        ttsSupported() ? h('button', { class: 'btn ghost sm', style: 'margin-top:8px', onclick: () => speak(it.question.split('\n')[0], { gender: 'm' }) }, '🔊 อ่านคำถาม') : null);
      body.append(q);

      // Part 2: เตรียม 60 วิ + โน้ต
      let prepBox = null;
      const status = h('div', { class: 'big center', 'aria-live': 'off' });
      if (it.key === 'p2') {
        const prep = h('div', { class: 'card stack' }, h('h3', null, `เตรียมตัว ${sp.part2.prepSeconds} วินาที`));
        const prepBtn = h('button', { class: 'btn secondary', onclick: () => { data.prepStartedAt = Date.now(); save(); startPrep(); } }, `เริ่มนับเวลาเตรียม ${sp.part2.prepSeconds} วิ`);
        const notes = h('textarea', { 'aria-label': 'โน้ตเตรียมพูด', placeholder: 'จดโน้ตสั้นๆ ที่นี่...', style: 'min-height:90px' });
        notes.value = data.notes || '';
        notes.addEventListener('input', () => { data.notes = notes.value; save(); });
        const prepClock = h('div', { class: 'big center' });
        const startPrep = () => {
          prepBtn.hidden = true;
          clearInterval(tick);
          const paint = () => {
            const left = Math.max(0, sp.part2.prepSeconds * 1000 - (Date.now() - data.prepStartedAt));
            prepClock.textContent = left > 0 ? formatClock(left) : 'หมดเวลาเตรียม — เริ่มพูดได้เลย';
            if (left <= 0) clearInterval(tick);
          };
          paint();
          tick = setInterval(paint, 500);
        };
        prep.append(prepBtn, prepClock, notes);
        prepBox = prep;
        body.append(prep);
        if (data.prepStartedAt && !data.text) startPrep();
      }

      // ตัวอัดเสียง
      const textArea = h('textarea', { 'aria-label': 'ข้อความที่พูด', placeholder: 'ข้อความถอดเสียงจะขึ้นที่นี่ หรือพิมพ์สรุปสิ่งที่พูดเอง...', style: 'min-height:110px' });
      textArea.value = data.text || '';
      textArea.addEventListener('input', () => { data.text = textArea.value; save(); });
      const recBtn = h('button', { class: 'btn' }, '⏺ เริ่มอัดเสียง');
      const msg = h('div');
      const playBox = h('div');
      const showAudio = async () => {
        clear(playBox);
        if (data.audioId) {
          const a = await audioPlayer(audioId(attempt, it.key));
          if (a) { urls.push(a.dataset.url); playBox.append(h('p', { class: 'small muted' }, `ฟังย้อน (${Math.round((data.ms || 0) / 1000)} วิ)`), a); }
        }
      };
      const stopRec = async () => {
        if (!rec) return;
        const r = rec; rec = null;
        clearInterval(tick);
        recBtn.disabled = true;
        const out = await r.stop();
        await put('audio', { id: audioId(attempt, it.key), blob: out.blob });
        data.audioId = audioId(attempt, it.key);
        data.ms = out.ms;
        data.mime = out.blob.type;
        if (out.transcript && !textArea.value.trim()) { textArea.value = out.transcript; data.text = out.transcript; }
        await saveAttempt(attempt);
        recBtn.disabled = false;
        recBtn.textContent = '⏺ อัดใหม่';
        status.textContent = '';
        await showAudio();
      };
      recBtn.addEventListener('click', async () => {
        if (rec) { await stopRec(); return; }
        try {
          if (!recorderSupported()) throw Object.assign(new Error('unsupported'), { name: 'Unsupported' });
          clear(msg);
          const t0 = Date.now();
          const base = textArea.value.trim();
          rec = await startRecording({ transcribe: useSR, lang: 'en-GB', onTranscript: (tx) => { textArea.value = (base ? base + ' ' : '') + tx; data.text = textArea.value; save(); } });
          recBtn.textContent = '⏹ หยุดอัด';
          clearInterval(tick);
          const limit = it.key === 'p2' ? sp.part2.talkSeconds * 1000 : 0;
          tick = setInterval(() => {
            const el = Date.now() - t0;
            status.textContent = limit ? `${formatClock(Math.max(0, limit - el))}` : `● ${formatClock(el)}`;
            if (limit && el >= limit) { toast('หมดเวลาพูดแล้ว'); stopRec(); }
          }, 300);
        } catch (e) {
          rec = null;
          msg.append(h('div', { class: 'notice' }, e.name === 'Unsupported' ? 'เบราว์เซอร์นี้อัดเสียงไม่ได้ — พิมพ์สรุปสิ่งที่พูดในช่องด้านล่างแทนได้' : micErrorTh(e)));
        }
      });
      const srLabel = SpeechRec
        ? h('label', { class: 'small row' }, h('input', { type: 'checkbox', checked: useSR, onchange: (e) => { useSR = e.target.checked; } }), 'ถอดเสียงเป็นตัวหนังสือระหว่างอัด (ถ้าเครื่องรองรับ อาจต้องใช้อินเทอร์เน็ตตามเบราว์เซอร์)')
        : h('p', { class: 'small muted' }, 'เครื่องนี้ไม่มีการถอดเสียงอัตโนมัติ — อัดเสียงได้ตามปกติ และพิมพ์สรุปสิ่งที่พูดเองในช่องด้านล่าง');
      body.append(h('div', { class: 'card stack' }, status, recBtn, msg, srLabel, playBox, h('b', null, 'สิ่งที่พูด (ถอดเสียง/พิมพ์สรุปเอง)'), textArea));
      await showAudio();
      const last = step === items.length - 1;
      body.append(h('div', { class: 'row between' },
        h('button', { class: 'btn ghost', disabled: step === 0, onclick: async () => { await stopRec(); attempt.step = step - 1; await saveAttempt(attempt); draw(); } }, '‹ ก่อนหน้า'),
        last ? h('button', { class: 'btn', onclick: async () => {
          await stopRec();
          cleanup();
          await finishAttempt(attempt);
          await logActivity('speaking');
          review(attempt, true);
        } }, 'จบการพูด แล้วไปตรวจเอง')
          : h('button', { class: 'btn', onclick: async () => { await stopRec(); attempt.step = step + 1; await saveAttempt(attempt); draw(); } }, 'ข้อถัดไป ›')));
    }
    draw();
    if (attempt.pausedAt) body.hidden = true;
  }

  async function review(attempt, fresh) {
    cleanup();
    clear(box);
    const save = debounce(() => saveAttempt(attempt), 300);
    const list = h('div');
    box.append(h('div', { class: 'card' }, h('b', null, `คำตอบของคุณ · ใช้เวลา ${minutesText(attempt.usedMs)}`), list));
    for (const it of items) {
      const d = (attempt.items || {})[it.key] || {};
      const row = h('details', null, h('summary', null, `${it.label}: ${it.question.split('\n')[0]}`),
        h('p', { style: 'white-space:pre-wrap' }, d.text || '(ไม่มีข้อความ)'));
      if (d.audioId) { const a = await audioPlayer(d.audioId); if (a) { urls.push(a.dataset.url); row.append(a); } }
      list.append(row);
    }
    if (rubric && rubric.speaking) {
      box.append(h('h2', null, 'ตรวจเอง'), rubric.disclaimerTh ? h('p', { class: 'small muted' }, rubric.disclaimerTh) : '', renderSelfCheck(rubric.speaking, attempt, { onChange: save }));
    } else box.append(h('div', { class: 'notice' }, 'ยังไม่มีเกณฑ์ตรวจเอง (rubric) — ' + NO_CONTENT_TH));
    box.append(renderSamples(sp.samples) || '',
      tortieButton(() => ({
        kind: 'speaking', title: set.title, taskLabel: 'Speaking (Part 1–3)',
        items: items.map((it) => ({ label: it.label, question: it.question.replace(/\n/g, ' / '), text: ((attempt.items || {})[it.key] || {}).text || '' })),
        hasAudio: Object.values(attempt.items || {}).some((d) => d.audioId),
        usedSeconds: attempt.usedMs != null ? Math.round(attempt.usedMs / 1000) : null, limitSeconds: Math.round(totalMs / 1000),
        selfBands: attempt.selfBands || {}, criteria: (rubric && rubric.speaking) || [],
      })),
      nextLinks(setId, 'speaking'), h('button', { class: 'btn ghost', onclick: home }, 'ทำพาร์ทนี้ใหม่'));
    if (fresh) toast('บันทึกแล้ว');
  }

  await home();
  return cleanup;
}
