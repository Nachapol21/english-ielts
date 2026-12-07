import { h } from '../ui.js';
import { getAll, activityDays, getSettings } from '../db.js';
import { loadLevels, loadVocab, loadSets } from '../content.js';
import { computeStreak } from '../logic/streak.js';
import { bangkokDay, diffDays } from '../logic/dates.js';
import { pickToday } from '../logic/srs.js';
import { todayPlan } from '../logic/plan.js';

export async function render(root) {
  const today = bangkokDay();
  const [days, placements, cardRows, vocab, levels, sets, settings] = await Promise.all([activityDays(), getAll('placement'), getAll('cards'), loadVocab(), loadLevels(), loadSets(), getSettings()]);
  const st = computeStreak(days, today);
  const last = placements.sort((a, b) => b.id - a.id)[0];
  const states = Object.fromEntries(cardRows.map((c) => [c.id, c]));
  const pick = vocab ? pickToday(vocab.cards || [], states, today, settings.newPerDay) : { due: [], fresh: [] };
  const plan = todayPlan({ level: last && last.level, dueCount: pick.due.length, newCount: pick.fresh.length, dayIndex: diffDays('2026-01-01', today), setId: sets[0] && sets[0].id });
  const lv = last && levels && levels[last.level];

  root.append(
    h('div', { class: 'card' },
      h('div', { class: 'row between' },
        h('div', null, h('div', { class: 'big' }, `🔥 ${st.current}`), h('div', { class: 'muted small' }, st.current ? 'วันติดกัน' + (st.activeToday ? ' (วันนี้เรียนแล้ว)' : ' (วันนี้ยังไม่ได้เรียน)') : 'เริ่มวันนี้เลย!')),
        h('div', { class: 'center' }, h('div', { class: 'muted small' }, 'ระดับล่าสุด'), h('div', { class: 'big' }, last ? last.level : '–'), lv ? h('div', { class: 'small' }, lv.nameTh) : null)),
      last ? h('p', { class: 'small muted' }, `วัดระดับเมื่อ ${new Date(last.id).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok' })}`) : h('p', { class: 'small' }, 'ยังไม่ได้วัดระดับ — ทำแบบทดสอบ 40 ข้อเพื่อรู้จุดเริ่มต้น')),
    h('h2', null, 'แผนวันนี้'),
    h('div', { class: 'card link-list' }, plan.map((p) => h('a', { href: p.href }, '▶ ' + p.text))),
    h('h2', null, 'ทางลัด'),
    h('div', { class: 'grid' },
      h('a', { class: 'btn secondary', href: '#/vocab' }, '🃏 ทบทวนคำศัพท์'),
      h('a', { class: 'btn secondary', href: '#/placement' }, '🎯 วัดระดับ'),
      h('a', { class: 'btn secondary', href: '#/ielts' }, '📝 ข้อสอบ IELTS'),
      h('a', { class: 'btn secondary', href: '#/progress' }, '📈 ความก้าวหน้า')),
    h('p', { class: 'muted small', style: 'margin-top:16px' }, 'ข้อมูลทั้งหมดเก็บในเครื่องนี้เท่านั้น อย่าลืมสำรองข้อมูลที่หน้า ตั้งค่า')
  );
}
