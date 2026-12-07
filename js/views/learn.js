import { h, pageHeader } from '../ui.js';

const SKILLS = [
  { icon: '🧩', name: 'Grammar', th: 'ไวยากรณ์' },
  { icon: '🃏', name: 'Vocabulary', th: 'คำศัพท์', href: '#/vocab', ready: true },
  { icon: '🎧', name: 'Listening', th: 'ฟัง', href: '#/ielts' },
  { icon: '📖', name: 'Reading', th: 'อ่าน', href: '#/ielts' },
  { icon: '✍️', name: 'Writing', th: 'เขียน', href: '#/ielts' },
  { icon: '🎤', name: 'Speaking', th: 'พูด', href: '#/ielts' },
];

export async function render(root) {
  root.append(
    pageHeader('ศูนย์รวมทักษะ'),
    h('div', { class: 'card' }, h('p', null, 'ยังไม่แน่ใจว่าเริ่มตรงไหน? '), h('a', { class: 'btn secondary', href: '#/placement' }, '🎯 ทำแบบทดสอบวัดระดับ')),
    h('div', { class: 'grid' }, SKILLS.map((s) => h('div', { class: 'card' },
      h('div', { class: 'big' }, s.icon), h('h3', null, `${s.name} · ${s.th}`),
      s.ready ? h('a', { class: 'btn block', href: s.href }, 'เริ่มทบทวน')
        : h('p', { class: 'muted small' }, 'จะเพิ่มเนื้อหาในรอบถัดไป'),
      !s.ready && s.href ? h('a', { class: 'small', href: s.href }, 'ฝึกผ่านข้อสอบ IELTS') : null))));
}
