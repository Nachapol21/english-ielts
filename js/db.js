// IndexedDB: เก็บข้อมูลทั้งหมดในเครื่อง (ไม่ส่งออกนอกเครื่อง)
// stores: kv (การตั้งค่า/ความคืบหน้าชั่วคราว) · placement (ผลวัดระดับ) · attempts (ความพยายามทำ IELTS)
//         cards (สถานะ SRS) · activity (กิจกรรมรายวัน) · audio (Blob เสียงที่อัด)
import { bangkokDay } from './logic/dates.js';

const DB_NAME = 'english-ielts';
const DB_VERSION = 1;
export const STORES = { kv: 'key', placement: 'id', attempts: 'id', cards: 'id', activity: 'day', audio: 'id' };

let dbPromise;
function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        for (const [name, keyPath] of Object.entries(STORES)) if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name, { keyPath });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function run(store, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const out = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export const get = (store, key) => run(store, 'readonly', (s) => s.get(key));
export const getAll = (store) => run(store, 'readonly', (s) => s.getAll());
export const put = (store, value) => run(store, 'readwrite', (s) => s.put(value));
export const del = (store, key) => run(store, 'readwrite', (s) => s.delete(key));
export const clearStore = (store) => run(store, 'readwrite', (s) => s.clear());

// --- kv ---
export async function kvGet(key, fallback = null) {
  const r = await get('kv', key);
  return r ? r.value : fallback;
}
export const kvSet = (key, value) => put('kv', { key, value });
export const kvDel = (key) => del('kv', key);

export const DEFAULT_SETTINGS = { voiceURI: '', rate: 0.95, newPerDay: 10, theme: 'auto', recognition: false };
export async function getSettings() {
  return { ...DEFAULT_SETTINGS, ...(await kvGet('settings', {})) };
}
export async function saveSettings(patch) {
  const s = { ...(await getSettings()), ...patch };
  await kvSet('settings', s);
  return s;
}

// --- กิจกรรมรายวัน (ใช้คำนวณ streak) ---
/** kind: 'vocab' | 'placement' | 'ielts' | 'writing' | 'speaking' ... นับวันตามเวลาไทย */
export async function logActivity(kind) {
  const day = bangkokDay();
  const cur = (await get('activity', day)) || { day, counts: {} };
  cur.counts[kind] = (cur.counts[kind] || 0) + 1;
  await put('activity', cur);
}
export async function activityDays() {
  return (await getAll('activity')).map((a) => a.day);
}

// --- ความพยายามทำ IELTS ---
export async function attemptsFor(setId, part) {
  return (await getAll('attempts')).filter((a) => a.setId === setId && (part == null || a.part === part)).sort((a, b) => a.startedAt - b.startedAt);
}
export async function inProgressAttempt(setId, part) {
  return (await attemptsFor(setId, part)).reverse().find((a) => a.status === 'running') || null;
}
export async function latestDone(setId, part) {
  return (await attemptsFor(setId, part)).reverse().find((a) => a.status === 'done') || null;
}

// --- export / import / clear ---
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
async function dataUrlToBlob(url) {
  return (await fetch(url)).blob(); // data: URL เป็น local ไม่ออกเครือข่าย
}

export async function exportAll({ includeAudio = false } = {}) {
  const data = { app: 'english-ielts', version: DB_VERSION, exportedAt: new Date().toISOString(), includeAudio, stores: {} };
  for (const name of Object.keys(STORES)) {
    if (name === 'audio') continue;
    data.stores[name] = await getAll(name);
  }
  data.stores.audio = [];
  if (includeAudio) {
    for (const a of await getAll('audio')) data.stores.audio.push({ id: a.id, type: a.blob.type, data: await blobToDataUrl(a.blob) });
  }
  return data;
}

export async function importAll(data) {
  if (!data || data.app !== 'english-ielts' || !data.stores) throw new Error('ไฟล์นี้ไม่ใช่ไฟล์สำรองของเว็บนี้');
  for (const name of Object.keys(STORES)) {
    const rows = data.stores[name];
    if (!Array.isArray(rows)) continue;
    if (name === 'audio' && !data.includeAudio) continue; // ไม่มีเสียงในไฟล์: ไม่แตะเสียงที่มีอยู่
    await clearStore(name);
    for (const row of rows) {
      if (name === 'audio') await put('audio', { id: row.id, blob: await dataUrlToBlob(row.data) });
      else await put(name, row);
    }
  }
}

export async function clearAll() {
  for (const name of Object.keys(STORES)) await clearStore(name);
  try { localStorage.removeItem('ei-theme'); } catch { /* ignore */ }
}
