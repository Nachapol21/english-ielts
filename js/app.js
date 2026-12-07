// Hash router หน้าเดียว: แต่ละ view เป็นโมดูลที่ export render(root, params) -> (optional) cleanup()
import { h, clear, applyTheme } from './ui.js';
import { getSettings } from './db.js';
import { refreshSettings } from './tts.js';

const ROUTES = [
  [/^\/?$/, 'home', 'views/home.js'],
  [/^\/placement$/, 'learn', 'views/placement.js'],
  [/^\/learn$/, 'learn', 'views/learn.js'],
  [/^\/vocab$/, 'learn', 'views/vocab.js'],
  [/^\/ielts$/, 'ielts', 'views/ielts.js', 'list'],
  [/^\/ielts\/([\w-]+)$/, 'ielts', 'views/ielts.js', 'set'],
  [/^\/ielts\/([\w-]+)\/listening$/, 'ielts', 'views/listening.js'],
  [/^\/ielts\/([\w-]+)\/reading$/, 'ielts', 'views/reading.js'],
  [/^\/ielts\/([\w-]+)\/writing(?:\/([12]))?$/, 'ielts', 'views/writing.js'],
  [/^\/ielts\/([\w-]+)\/speaking$/, 'ielts', 'views/speaking.js'],
  [/^\/ielts\/([\w-]+)\/result$/, 'ielts', 'views/result.js'],
  [/^\/progress$/, 'progress', 'views/progress.js'],
  [/^\/settings$/, 'settings', 'views/settings.js'],
];

const root = document.getElementById('app');
let cleanup = null;
let seq = 0;

async function route() {
  const my = ++seq;
  if (cleanup) { try { cleanup(); } catch (e) { console.warn(e); } cleanup = null; }
  const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
  let matched = null;
  for (const [re, tab, file, mode] of ROUTES) {
    const m = path.match(re);
    if (m) { matched = { tab, file, mode, params: m.slice(1) }; break; }
  }
  document.querySelectorAll('#tabbar a').forEach((a) => a.classList.toggle('on', matched && a.dataset.r === matched.tab));
  clear(root);
  if (!matched) {
    root.append(h('div', { class: 'card empty' }, h('p', null, 'ไม่พบหน้านี้'), h('a', { class: 'btn', href: '#/' }, 'กลับหน้าแรก')));
    return;
  }
  try {
    const mod = await import('./' + matched.file);
    if (my !== seq) return;
    const ret = await mod.render(root, { params: matched.params, mode: matched.mode });
    if (my !== seq) { if (typeof ret === 'function') ret(); return; }
    if (typeof ret === 'function') cleanup = ret;
    window.scrollTo(0, 0);
  } catch (e) {
    console.error(e);
    clear(root);
    root.append(h('div', { class: 'card' }, h('h2', null, 'หน้านี้มีปัญหา'), h('p', { class: 'muted' }, String(e && e.message || e)), h('a', { class: 'btn', href: '#/' }, 'กลับหน้าแรก')));
  }
}

window.addEventListener('hashchange', route);

(async () => {
  try {
    const s = await getSettings();
    applyTheme(s.theme);
    await refreshSettings();
  } catch (e) { console.warn('อ่านการตั้งค่าไม่ได้', e); }
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('ลงทะเบียน service worker ไม่ได้', e));
  }
})();
