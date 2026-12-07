// แบบทดสอบวัดระดับ 40 ข้อ: ทีละข้อ ทำต่อจากที่ค้างได้ (บันทึกลง IndexedDB ทุกข้อ)
import { h, clear, pageHeader, emptyBox } from '../ui.js';
import { kvGet, kvSet, kvDel, put, getAll, logActivity } from '../db.js';
import { loadPlacement, loadLevels, NO_CONTENT_TH } from '../content.js';
import { scorePlacement, LEVELS, SKILLS, PASS } from '../logic/placement.js';
import { speak, stopSpeaking, ttsSupported, refreshSettings } from '../tts.js';

const MAX_PLAYS = 2;
const SKILL_TH = { grammar: 'ไวยากรณ์', vocab: 'คำศัพท์', reading: 'อ่าน', listening: 'ฟัง' };
const LABEL = ['A', 'B', 'C', 'D'];

export async function render(root) {
  const data = await loadPlacement();
  if (!data || !data.questions || !data.questions.length) {
    root.append(pageHeader('วัดระดับ', '#/learn'), emptyBox(NO_CONTENT_TH));
    return;
  }
  await refreshSettings();
  const qs = data.questions;
  let prog = await kvGet('placement-progress', null);
  if (prog && prog.version !== data.version) prog = null; // เนื้อหาเปลี่ยนเวอร์ชัน เริ่มใหม่
  const box = h('div');
  root.append(pageHeader('วัดระดับ', '#/learn'), box);

  async function save() { await kvSet('placement-progress', prog); }

  async function intro() {
    clear(box);
    const last = (await getAll('placement')).sort((a, b) => b.id - a.id)[0];
    box.append(h('div', { class: 'card stack' },
      h('p', null, `แบบทดสอบ ${qs.length} ข้อ (ไวยากรณ์ คำศัพท์ อ่าน ฟัง) จากง่ายไปยาก ใช้เวลาประมาณ 20 นาที ไม่จับเวลา`),
      h('p', { class: 'muted small' }, 'ข้อฟังจะมีปุ่มให้กดฟัง (เล่นซ้ำได้ ' + (MAX_PLAYS - 1) + ' ครั้ง) และจะไม่แสดงตัวหนังสือก่อนตอบ · ตอบข้อไหนไม่ได้ก็เดาได้ ปิดหน้าไปแล้วกลับมาทำต่อได้'),
      prog ? h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => ask() }, `ทำต่อ (ข้อ ${Math.min(prog.index + 1, qs.length)}/${qs.length})`),
        h('button', { class: 'btn ghost', onclick: async () => { prog = null; await kvDel('placement-progress'); start(); } }, 'เริ่มใหม่'))
        : h('button', { class: 'btn', onclick: start }, 'เริ่มทำแบบทดสอบ'),
      last ? h('button', { class: 'btn secondary', onclick: () => result(last) }, `ดูผลล่าสุด (${last.level})`) : null));
  }

  async function start() {
    prog = { version: data.version, index: 0, answers: {}, plays: {}, startedAt: Date.now() };
    await save();
    ask();
  }

  function ask() {
    stopSpeaking();
    clear(box);
    const i = prog.index;
    const q = qs[i];
    const chosen = prog.answers[q.id];
    const left = MAX_PLAYS - (prog.plays[q.id] || 0);
    box.append(h('div', { class: 'row between small muted' }, h('span', null, `ข้อ ${i + 1} / ${qs.length}`), h('span', null, `ตอบแล้ว ${Object.keys(prog.answers).length}`)),
      h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(i / qs.length) * 100}%` })));
    const card = h('div', { class: 'card stack' });
    if (q.audio) {
      const btn = h('button', { class: 'btn', disabled: left <= 0 || !ttsSupported() }, left > 0 ? `🔊 ฟัง (เหลือ ${left} ครั้ง)` : 'ฟังครบแล้ว');
      btn.addEventListener('click', () => {
        prog.plays[q.id] = (prog.plays[q.id] || 0) + 1;
        save();
        const rest = MAX_PLAYS - prog.plays[q.id];
        btn.textContent = rest > 0 ? `🔊 ฟังอีกครั้ง (เหลือ ${rest} ครั้ง)` : 'ฟังครบแล้ว';
        btn.disabled = true;
        speak(q.audio, { gender: 'f' }).then(() => { btn.disabled = rest <= 0; });
      });
      card.append(btn);
      if (!ttsSupported()) {
        prog.readInstead ||= {};
        card.append(h('p', { class: 'notice' }, 'เครื่อง/เบราว์เซอร์นี้ไม่มีเสียงอ่าน (TTS) — กด "อ่านบทพูดแทน" เพื่อตอบจากตัวหนังสือ (จะบันทึกไว้ว่าข้อนี้อ่านแทนฟัง)'));
        if (prog.readInstead[q.id]) card.append(h('div', { class: 'passage' }, q.audio));
        else card.append(h('button', { class: 'btn ghost sm', onclick: () => { prog.readInstead[q.id] = true; save(); ask(); } }, 'อ่านบทพูดแทน'));
      }
    }
    if (q.passage) card.append(h('div', { class: 'passage muted' }, q.passage));
    card.append(h('p', { style: 'font-size:1.1rem;white-space:pre-line' }, q.prompt));
    card.append(h('div', { class: 'opts' }, q.options.map((o, k) => h('label', { class: 'opt' + (chosen === k ? ' sel' : '') },
      h('input', { type: 'radio', name: 'q', checked: chosen === k, onchange: () => { prog.answers[q.id] = k; save(); ask(); } }), h('span', null, `${LABEL[k]}. ${o}`)))));
    box.append(card, h('div', { class: 'row between' },
      h('button', { class: 'btn ghost', disabled: i === 0, onclick: () => { prog.index--; save(); ask(); } }, '‹ ก่อนหน้า'),
      i < qs.length - 1 ? h('button', { class: 'btn', onclick: () => { prog.index++; save(); ask(); } }, chosen === undefined ? 'ข้าม ›' : 'ถัดไป ›')
        : h('button', { class: 'btn', onclick: finish }, 'ส่งและดูผล')));
  }

  async function finish() {
    const unanswered = qs.length - Object.keys(prog.answers).length;
    if (unanswered && !confirm(`ยังไม่ได้ตอบ ${unanswered} ข้อ (นับเป็นผิด) ส่งเลยไหม?`)) return;
    const s = scorePlacement(qs, prog.answers);
    const rec = { id: Date.now(), level: s.level, startFromBasics: s.startFromBasics, byLevel: s.byLevel, bySkill: s.bySkill, correct: s.correct, total: s.total, answered: s.answered, answers: prog.answers, version: data.version, readInstead: prog.readInstead || {} };
    await put('placement', rec);
    await kvDel('placement-progress');
    await logActivity('placement');
    prog = null;
    result(rec);
  }

  async function result(rec) {
    stopSpeaking();
    clear(box);
    const levels = await loadLevels();
    const lv = levels && levels[rec.level];
    box.append(h('div', { class: 'card center' },
      h('div', { class: 'muted' }, 'ระดับของคุณ (ประมาณ)'), h('div', { class: 'big' }, rec.level), lv ? h('div', null, lv.nameTh) : null,
      h('p', { class: 'small muted' }, `ถูก ${rec.correct}/${rec.total} ข้อ` + (rec.answered < rec.total ? ` · ไม่ได้ตอบ ${rec.total - rec.answered} ข้อ` : ''))));
    const readCount = Object.keys(rec.readInstead || {}).length;
    if (readCount > 0) box.append(h('div', { class: 'notice' }, `มี ${readCount} ข้อฟังที่อ่านบทพูดแทนการฟัง — ผลอาจสูงกว่าทักษะการฟังจริงเล็กน้อย`));
    if (rec.startFromBasics) box.append(h('div', { class: 'notice' }, `ระดับ A1 ยังตอบถูกไม่ถึง ${PASS}/8 ข้อ — แนะนำให้เริ่มจากพื้นฐาน ไม่ต้องกังวล ทุกคนเริ่มจากตรงนี้ได้`));
    if (lv) {
      box.append(h('div', { class: 'card' }, h('p', null, lv.summaryTh),
        h('h3', null, 'ทำอะไรได้แล้ว'), h('ul', null, (lv.canDoTh || []).map((t) => h('li', null, t))),
        h('h3', null, 'ควรเรียนต่อ'), h('ul', null, (lv.focusTh || []).map((t) => h('li', null, t))),
        lv.ieltsApproxTh ? h('p', { class: 'small muted' }, lv.ieltsApproxTh) : null));
    }
    box.append(h('h2', null, 'คะแนนรายระดับ'), h('div', { class: 'card' }, LEVELS.map((l) => scoreRow(l, rec.byLevel[l]))),
      h('h2', null, 'คะแนนรายทักษะ'), h('div', { class: 'card' }, SKILLS.map((s) => scoreRow(SKILL_TH[s], rec.bySkill[s]))));
    // เฉลย
    const answers = rec.answers || {};
    const key = data.questions;
    const review = h('details', { class: 'card' }, h('summary', null, 'เฉลยรายข้อ'));
    key.forEach((q, i) => {
      const a = answers[q.id];
      const ok = a === q.answer;
      review.append(h('div', { class: 'q ' + (ok ? 'correct' : 'wrong') },
        h('div', null, h('span', { class: 'qn' }, i + 1 + '.'), ` [${q.level}] `, q.prompt),
        q.audio ? h('div', { class: 'small muted' }, 'บทพูด: ' + q.audio + ((rec.readInstead || {})[q.id] ? ' (ข้อนี้อ่านบทพูดแทนการฟัง)' : '')) : null,
        h('div', { class: 'small' }, `คุณตอบ: ${a === undefined ? '(ไม่ได้ตอบ)' : LABEL[a] + '. ' + q.options[a]} · เฉลย: ${LABEL[q.answer]}. ${q.options[q.answer]}`),
        h('div', { class: 'explain' }, q.explainTh)));
    });
    box.append(review, h('div', { class: 'row' }, h('button', { class: 'btn', onclick: start }, 'ทำใหม่'), h('a', { class: 'btn secondary', href: '#/vocab' }, 'ไปทบทวนคำศัพท์')));
  }

  function scoreRow(label, s) {
    const c = s ? s.correct : 0;
    const t = s ? s.total : 0;
    return h('div', { style: 'margin:6px 0' }, h('div', { class: 'row between small' }, h('span', null, label), h('span', null, `${c}/${t}`)), h('div', { class: 'bar' }, h('i', { style: `width:${t ? (c / t) * 100 : 0}%` })));
  }

  intro();
  return () => stopSpeaking();
}
