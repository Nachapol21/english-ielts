// Listening: จับเวลา 30 นาที บทพูดอ่านด้วย speechSynthesis ทีละบรรทัด (เสียง f/m)
import { h, clear, pageHeader, emptyBox, toast } from '../ui.js';
import { loadSet, NO_CONTENT_TH } from '../content.js';
import { logActivity } from '../db.js';
import { listeningBand } from '../logic/band.js';
import { gradeSection } from '../logic/grade.js';
import { renderGroups } from './questions.js';
import { createScriptPlayer, ttsSupported, loadVoices, stopSpeaking, refreshSettings } from '../tts.js';
import { newAttempt, saveAttempt, finishAttempt, inProgressAttempt, latestDone, timerBar, expiredBanner, gradedResult, nextLinks, debounce } from './section.js';

const scriptView = (lines) => h('div', null, (lines || []).map((l) => h('div', { class: 'script-line' }, h('b', null, l.speaker + ': '), l.text)));

export async function render(root, { params }) {
  const [setId] = params;
  const set = await loadSet(setId);
  const ls = set && set.listening;
  if (!ls || !ls.parts || !ls.parts.length) {
    root.append(pageHeader('Listening', `#/ielts/${setId}`), emptyBox(NO_CONTENT_TH, '#/ielts', 'กลับรายการข้อสอบ'));
    return;
  }
  await refreshSettings();
  loadVoices();
  const box = h('div');
  root.append(pageHeader(`Listening · ${set.title}`, `#/ielts/${setId}`), box);
  let timer = null;
  let player = null;
  const cleanup = () => { timer && timer.stop(); player && player.stop(); stopSpeaking(); };

  async function home() {
    cleanup();
    clear(box);
    const running = await inProgressAttempt(setId, 'listening');
    const done = await latestDone(setId, 'listening');
    box.append(h('div', { class: 'card stack' },
      h('p', null, `${ls.parts.length} พาร์ท · 40 ข้อ · ${ls.minutes || 30} นาที`),
      ttsSupported() ? null : h('div', { class: 'notice' }, 'เบราว์เซอร์นี้ไม่มีเสียงอ่าน (speechSynthesis) — ลองใช้ Safari บน iPhone หรือ Chrome/Edge บนคอม หรือกด "อ่านบทพูดแทน" ในหน้าทำข้อสอบ'),
      h('p', { class: 'muted small' }, 'โหมดสอบ: แต่ละพาร์ทเล่นได้ครั้งเดียว เวลาเดินตลอด · โหมดฝึก: เล่นซ้ำ/หยุด/ปรับความเร็ว/หยุดเวลาได้ · iPhone ต้องกดปุ่มเล่นเองทุกครั้ง · เปิดเสียงเครื่อง (ปิดโหมดเงียบ) ก่อนเริ่ม'),
      running ? h('button', { class: 'btn', onclick: () => run(running) }, 'ทำต่อจากที่ค้างไว้') : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn' + (running ? ' secondary' : ''), onclick: async () => run(await newAttempt(setId, 'listening', { mode: 'exam', played: {} })) }, running ? 'เริ่มใหม่ (โหมดสอบ)' : 'เริ่มโหมดสอบ'),
        h('button', { class: 'btn secondary', onclick: async () => run(await newAttempt(setId, 'listening', { mode: 'practice', played: {} })) }, 'เริ่มโหมดฝึก')),
      done ? h('button', { class: 'btn ghost', onclick: () => result(done) }, 'ดูผลครั้งล่าสุด') : null));
  }

  function run(attempt) {
    cleanup();
    clear(box);
    attempt.played ||= {};
    const exam = attempt.mode !== 'practice';
    const save = debounce(() => saveAttempt(attempt));
    const body = h('div');
    const banner = h('div');
    const paused = h('div', { class: 'notice', hidden: true }, '⏸ หยุดชั่วคราว — กด "ทำต่อ" เพื่อกลับมา');
    timer = timerBar(attempt, (ls.minutes || 30) * 60000, {
      pausable: !exam,
      onExpire: () => { banner.append(expiredBanner()); toast('หมดเวลาแล้ว'); },
      onPauseChange: (p) => { body.hidden = p; paused.hidden = !p; if (p && player) player.stop(); },
    });
    let pIdx = attempt.pIdx || 0;
    let rate = 1;
    let showScript = false;

    const allGroups = () => ls.parts.flatMap((p) => p.groups);
    const submit = h('button', { class: 'btn block', style: 'margin-top:14px', onclick: () => {
      const g = gradeSection(allGroups(), attempt.answers);
      const blank = g.items.filter((i) => String(i.user).trim() === '').length;
      if (blank && !confirm(`ยังไม่ได้ตอบ ${blank} ข้อ ส่งคำตอบเลยไหม?`)) return;
      finish();
    } }, 'ส่งคำตอบ');
    async function finish() {
      cleanup();
      const g = gradeSection(allGroups(), attempt.answers);
      await finishAttempt(attempt, { raw: g.raw, total: g.total });
      await logActivity('ielts');
      result(attempt, true);
    }

    function draw() {
      if (player) { player.stop(); player = null; }
      clear(body);
      const part = ls.parts[pIdx];
      const tabs = h('div', { class: 'tabs' }, ls.parts.map((p, i) => h('button', { class: i === pIdx ? 'on' : '', onclick: () => {
        if (i === pIdx) return;
        if (player && player.playing && exam && !confirm('กำลังเล่นเสียงอยู่ ถ้าเปลี่ยนพาร์ทจะเล่นพาร์ทนี้ซ้ำไม่ได้ในโหมดสอบ ไปต่อไหม?')) return;
        pIdx = i; attempt.pIdx = i; showScript = false; save(); draw();
      } }, p.title || `Part ${i + 1}`)));
      const status = h('div', { class: 'small muted' });
      const bar = h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: 'width:0%' }));
      const playBtn = h('button', { class: 'btn' });
      const stopBtn = h('button', { class: 'btn ghost', hidden: true, onclick: () => player && player.stop() }, '⏹ หยุด');
      const lineTxt = h('div', { class: 'script-line', hidden: true });
      const played = () => attempt.played[part.id] || 0;
      const paint = () => {
        const playing = player && player.playing;
        const locked = exam && played() >= 1;
        playBtn.disabled = !ttsSupported() || (exam && (locked || playing));
        playBtn.textContent = playing ? '🔊 กำลังเล่น...' : locked ? 'เล่นพาร์ทนี้แล้ว (โหมดสอบเล่นได้ครั้งเดียว)' : played() ? '▶ เล่นซ้ำ' : `▶ เล่น ${part.title || 'พาร์ทนี้'}`;
        stopBtn.hidden = exam || !playing;
        status.textContent = exam ? `เล่นแล้ว ${played()} / 1 ครั้ง` : `เล่นแล้ว ${played()} ครั้ง`;
      };
      player = createScriptPlayer(part.script || [], {
        rate,
        onLine: (i) => {
          bar.firstChild.style.width = `${(i / Math.max(1, part.script.length)) * 100}%`;
          if (!exam) { lineTxt.hidden = false; lineTxt.textContent = `${part.script[i].speaker}: ${part.script[i].text}`; }
        },
        onEnd: (fin) => { bar.firstChild.style.width = fin ? '100%' : '0%'; lineTxt.hidden = true; paint(); },
      });
      playBtn.addEventListener('click', () => {
        // ต้องเรียก play ตรงๆ ในการแตะ (iOS)
        attempt.played[part.id] = played() + 1;
        save.flush();
        player.setRate(rate);
        player.play();
        paint();
      });
      paint();
      const controls = h('div', { class: 'card stack' },
        part.context ? h('p', null, h('b', null, 'บริบท: '), part.context) : null, part.contextTh ? h('p', { class: 'small muted' }, part.contextTh) : null,
        h('div', { class: 'row' }, playBtn, stopBtn,
          exam ? null : h('label', { class: 'small' }, 'ความเร็ว ', h('select', { onchange: (e) => { rate = Number(e.target.value); player && player.setRate(rate); } }, [0.7, 0.85, 1, 1.15, 1.3].map((r) => h('option', { value: r, selected: r === rate }, r + 'x'))))),
        bar, status, lineTxt,
        ttsSupported() ? null : h('div', { class: 'notice' }, 'ไม่มีเสียงอ่านในเครื่องนี้'),
        h('button', { class: 'btn ghost sm', onclick: () => { showScript = !showScript; attempt.usedTranscript = attempt.usedTranscript || showScript; save(); draw(); } }, showScript ? 'ซ่อนบทพูด' : 'อ่านบทพูดแทนการฟัง'),
        showScript ? h('div', { class: 'passage' }, scriptView(part.script), h('p', { class: 'small muted' }, 'หมายเหตุ: ถ้าอ่านบทพูดระหว่างทำ ผลจะไม่เท่ากับการฟังจริง')) : null);
      body.append(tabs, controls, renderGroups(part.groups, { answers: attempt.answers, onAnswer: (id, v) => { attempt.answers[id] = v; save(); } }), submit);
    }
    box.append(timer.el, banner, paused, body);
    draw();
    if (attempt.pausedAt) { body.hidden = true; paused.hidden = false; }
  }

  function result(attempt, fresh) {
    cleanup();
    clear(box);
    const r = gradedResult({
      attempt, label: 'Listening', bandFn: listeningBand,
      sections: ls.parts.map((p, i) => ({
        title: p.title || `Part ${i + 1}`, groups: p.groups,
        extra: h('details', { class: 'card passage' }, h('summary', null, 'บทพูดเต็ม'), scriptView(p.script)),
      })),
    });
    box.append(r.el, nextLinks(setId, 'listening'), h('button', { class: 'btn ghost', onclick: home }, 'ทำพาร์ทนี้ใหม่'));
    if (fresh) toast('ส่งคำตอบแล้ว');
  }

  await home();
  return cleanup;
}
