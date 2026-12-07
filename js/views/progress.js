// ความก้าวหน้า: ประวัติวัดระดับ, แบนด์ IELTS ตามเวลา, streak, ปฏิทิน 30 วัน, จำนวนคำศัพท์
import { h, pageHeader, estBadge, fmtDate } from '../ui.js';
import { getAll, activityDays } from '../db.js';
import { computeStreak, lastDays } from '../logic/streak.js';
import { bangkokDay } from '../logic/dates.js';
import { listeningBand, readingBand, criteriaBand } from '../logic/band.js';
import { bandHistoryChart } from './chart.js';

function attemptBand(a) {
  if (a.status !== 'done') return null;
  if (a.part === 'listening') return listeningBand(a.raw);
  if (a.part === 'reading') return readingBand(a.raw);
  return a.selfBands ? criteriaBand(a.selfBands) : null;
}

export async function render(root) {
  const today = bangkokDay();
  const [days, placements, attempts, cards] = await Promise.all([activityDays(), getAll('placement'), getAll('attempts'), getAll('cards')]);
  const st = computeStreak(days, today);
  root.append(pageHeader('ความก้าวหน้า'),
    h('div', { class: 'grid' },
      h('div', { class: 'card center' }, h('div', { class: 'big' }, `🔥 ${st.current}`), h('div', { class: 'small muted' }, 'streak ปัจจุบัน (วัน)')),
      h('div', { class: 'card center' }, h('div', { class: 'big' }, st.longest), h('div', { class: 'small muted' }, 'streak สูงสุด (วัน)')),
      h('div', { class: 'card center' }, h('div', { class: 'big' }, cards.length), h('div', { class: 'small muted' }, 'คำศัพท์ที่เริ่มเรียนแล้ว')),
      h('div', { class: 'card center' }, h('div', { class: 'big' }, cards.filter((c) => c.interval >= 21).length), h('div', { class: 'small muted' }, 'คำที่จำได้นาน (ห่าง ≥ 21 วัน)'))),
    h('h2', null, 'กิจกรรม 30 วันล่าสุด'),
    h('div', { class: 'card' }, h('div', { class: 'cal', role: 'img', 'aria-label': 'ปฏิทินกิจกรรม 30 วัน' }, lastDays(days, today, 30).map((d) => h('i', { class: (d.active ? 'on' : '') + (d.day === today ? ' today' : ''), title: d.day }))),
      h('p', { class: 'small muted' }, 'ช่องสีเข้ม = วันที่เรียน (ซ้ายสุดเก่าสุด ขวาสุดวันนี้)')));

  // แบนด์ IELTS
  const done = attempts.filter((a) => a.status === 'done').sort((a, b) => a.startedAt - b.startedAt);
  root.append(h('h2', null, 'แบนด์ IELTS แต่ละพาร์ท'), h('div', { class: 'card' }, estBadge()));
  if (!done.length) root.append(h('div', { class: 'card empty' }, 'ยังไม่มีประวัติ — ลองทำข้อสอบสักพาร์ท'));
  else {
    const groups = { Listening: 'listening', Reading: 'reading', Writing: ['writing1', 'writing2'], Speaking: 'speaking' };
    const series = Object.entries(groups).map(([name, p]) => ({
      name, values: done.map((a) => ((Array.isArray(p) ? p.includes(a.part) : a.part === p) ? attemptBand(a) : null)),
    }));
    root.append(h('div', { class: 'card' }, bandHistoryChart(series, done.length), h('p', { class: 'small muted' }, 'แกนนอน = ครั้งที่ทำ (เก่า → ใหม่) · Writing/Speaking เป็นแบนด์ที่ตรวจเอง')),
      h('div', { class: 'card scroll-x' }, h('table', { class: 'data' }, h('thead', null, h('tr', null, ['วันที่', 'พาร์ท', 'คะแนน', 'แบนด์ (ประมาณ)', 'เวลา'].map((x) => h('th', null, x)))),
        h('tbody', null, [...done].reverse().map((a) => {
          const b = attemptBand(a);
          return h('tr', null, h('td', null, fmtDate(a.startedAt)), h('td', null, a.part), h('td', null, a.raw != null ? `${a.raw}/${a.total}` : a.words != null ? `${a.words} คำ` : '-'),
            h('td', null, b == null ? (a.part.startsWith('writing') || a.part === 'speaking' ? 'ยังไม่ได้ตรวจเอง' : '-') : b.toFixed(1)), h('td', null, a.usedMs ? Math.round(a.usedMs / 60000) + ' นาที' : '-'));
        })))));
  }
  root.append(h('h2', null, 'ประวัติวัดระดับ'));
  if (!placements.length) root.append(h('div', { class: 'card empty' }, 'ยังไม่เคยวัดระดับ', h('br'), h('a', { class: 'btn secondary', href: '#/placement' }, 'ทำแบบทดสอบ')));
  else root.append(h('div', { class: 'card link-list' }, placements.sort((a, b) => b.id - a.id).map((p) => h('div', { class: 'row between', style: 'padding:8px 0;border-bottom:1px solid var(--line)' }, h('span', null, fmtDate(p.id)), h('b', null, p.level), h('span', { class: 'small muted' }, `ถูก ${p.correct}/${p.total}`)))));
}
