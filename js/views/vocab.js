// ทบทวนคำศัพท์ด้วย spaced repetition
import { h, clear, pageHeader, emptyBox } from '../ui.js';
import { getAll, put, getSettings, saveSettings, logActivity } from '../db.js';
import { loadVocab, NO_CONTENT_TH } from '../content.js';
import { bangkokDay } from '../logic/dates.js';
import { pickToday, review, newState } from '../logic/srs.js';
import { speak, stopSpeaking, ttsSupported, refreshSettings } from '../tts.js';

const RATES = [['again', 'ลืม', 'Again'], ['hard', 'ยาก', 'Hard'], ['good', 'จำได้', 'Good'], ['easy', 'ง่าย', 'Easy']];

export async function render(root) {
  const deck = await loadVocab();
  if (!deck || !deck.cards || !deck.cards.length) {
    root.append(pageHeader('ทบทวนคำศัพท์', '#/learn'), emptyBox(NO_CONTENT_TH));
    return;
  }
  await refreshSettings();
  const today = bangkokDay();
  const settings = await getSettings();
  const states = Object.fromEntries((await getAll('cards')).map((c) => [c.id, c]));
  const byId = Object.fromEntries(deck.cards.map((c) => [c.id, c]));
  const pick = pickToday(deck.cards, states, today, settings.newPerDay);
  let queue = [...pick.due, ...pick.fresh].map((c) => c.id);
  const total = queue.length;
  let done = 0;
  let revealed = false;

  const box = h('div');
  root.append(pageHeader('ทบทวนคำศัพท์', '#/learn'), box);

  function summary() {
    return h('div', { class: 'card row between small' },
      h('span', null, `ถึงกำหนดวันนี้ ${pick.due.length} ใบ`), h('span', null, `คำใหม่ ${pick.fresh.length} ใบ (ตั้งไว้ ${settings.newPerDay}/วัน)`), h('span', null, `เหลือ ${queue.length}`));
  }

  function settingsRow() {
    const inp = h('input', { type: 'number', min: 0, max: 60, value: settings.newPerDay, style: 'width:80px', 'aria-label': 'จำนวนการ์ดใหม่ต่อวัน' });
    inp.addEventListener('change', async () => {
      const v = Math.max(0, Math.min(60, parseInt(inp.value, 10) || 0));
      await saveSettings({ newPerDay: v });
      location.reload();
    });
    return h('div', { class: 'row small muted', style: 'margin-top:14px' }, 'การ์ดใหม่ต่อวัน:', inp);
  }

  function show() {
    clear(box);
    stopSpeaking();
    box.append(summary());
    if (!queue.length) {
      box.append(h('div', { class: 'card empty' }, h('h2', null, total ? '🎉 ทบทวนครบแล้ววันนี้' : 'วันนี้ไม่มีการ์ดถึงกำหนด'),
        h('p', null, total ? `ทบทวนไป ${done} ครั้ง` : pick.newAvailable ? 'เพิ่มจำนวนการ์ดใหม่ต่อวันได้ด้านล่าง' : 'พรุ่งนี้ค่อยกลับมานะ'),
        h('a', { class: 'btn secondary', href: '#/' }, 'กลับหน้าแรก')), settingsRow());
      return;
    }
    const card = byId[queue[0]];
    const isNew = !states[card.id];
    box.append(h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${total ? (done / total) * 100 : 0}%` })));
    const front = h('div', { class: 'card flash', tabindex: 0, role: 'button', 'aria-label': 'แตะเพื่อดูความหมาย', onclick: reveal, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } } },
      isNew ? h('span', { class: 'pill' }, 'คำใหม่') : null,
      h('div', { class: 'word' }, card.word), h('div', { class: 'muted' }, `${card.pos || ''} · ${card.level || ''}`),
      revealed ? h('div', null, h('p', { style: 'font-size:1.3rem;margin:10px 0 4px' }, card.meaningTh), h('p', { class: 'muted' }, card.example)) : h('p', { class: 'muted small' }, 'แตะเพื่อดูความหมาย'));
    box.append(front);
    if (ttsSupported()) {
      box.append(h('div', { class: 'row', style: 'margin:8px 0' },
        h('button', { class: 'btn ghost sm', onclick: () => speak(card.word) }, '🔊 ฟังคำ'),
        revealed ? h('button', { class: 'btn ghost sm', onclick: () => speak(card.example) }, '🔊 ฟังประโยค') : null));
    }
    if (revealed) box.append(h('div', { class: 'rate' }, RATES.map(([g, th, en]) => h('button', { class: 'btn ' + (g === 'again' ? 'danger' : g === 'easy' ? '' : 'secondary'), onclick: () => rate(card, g) }, h('span', null, th), h('small', null, en)))));
    else box.append(h('button', { class: 'btn block', onclick: reveal }, 'ดูความหมาย'));
    box.append(settingsRow());
  }

  function reveal() { revealed = true; show(); }

  async function rate(card, g) {
    const prev = states[card.id] || newState(card.id, today);
    const next = { ...review(prev, g, today), id: card.id };
    states[card.id] = next;
    await put('cards', next);
    await logActivity('vocab');
    queue.shift();
    if (g === 'again') queue.push(card.id); // ลืม = ทวนอีกครั้งในรอบนี้
    else done++;
    revealed = false;
    show();
  }

  show();
  return () => stopSpeaking();
}
