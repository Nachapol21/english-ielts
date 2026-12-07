// Service worker: network-first แล้ว fallback cache (กันไฟล์เก่าค้างตอนพัฒนา แต่ยังใช้ออฟไลน์ได้)
// ถ้าเพิ่ม/ลบไฟล์ของแอป ให้แก้ FILES และเพิ่มเลข VERSION
// ไฟล์ที่ยังไม่มี (เช่น เนื้อหายังไม่ครบ) จะถูกข้ามตอน precache ไม่ทำให้ติดตั้งล้มเหลว

const VERSION = 'v2';
const CACHE = `english-ielts-${VERSION}`;

const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'js/app.js',
  'js/db.js',
  'js/ui.js',
  'js/content.js',
  'js/tts.js',
  'js/recorder.js',
  'js/logic/band.js',
  'js/logic/dates.js',
  'js/logic/grade.js',
  'js/logic/placement.js',
  'js/logic/plan.js',
  'js/logic/srs.js',
  'js/logic/streak.js',
  'js/logic/timer.js',
  'js/logic/tortie.js',
  'js/logic/voices.js',
  'js/views/chart.js',
  'js/views/home.js',
  'js/views/ielts.js',
  'js/views/learn.js',
  'js/views/listening.js',
  'js/views/placement.js',
  'js/views/progress.js',
  'js/views/questions.js',
  'js/views/reading.js',
  'js/views/result.js',
  'js/views/section.js',
  'js/views/selfcheck.js',
  'js/views/settings.js',
  'js/views/speaking.js',
  'js/views/vocab.js',
  'js/views/writing.js',
  // เนื้อหา (ตาม docs/content-schema.md)
  'content/levels.js',
  'content/placement.js',
  'content/vocab-starter.js',
  'content/rubric.js',
  'content/ielts/sets.js',
  'content/ielts/set1/index.js',
  'content/ielts/set1/listening.js',
  'content/ielts/set1/reading.js',
  'content/ielts/set1/writing.js',
  'content/ielts/set1/speaking.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.allSettled(FILES.map((f) => cache.add(new Request(f, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('english-ielts-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// network-first: ได้ไฟล์ล่าสุดเสมอเมื่อออนไลน์ แล้วเก็บลงแคช; ออฟไลน์ค่อยใช้แคช
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // ไม่แตะคำขอข้ามโดเมน (แอปนี้ไม่ควรมี)
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await cache.match('index.html') : undefined) || new Response('ออฟไลน์และยังไม่มีไฟล์นี้ในแคช', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      })
  );
});
