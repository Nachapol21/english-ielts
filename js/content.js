// โหลดไฟล์เนื้อหาแบบ dynamic import ถ้าไฟล์ยังไม่มี/พัง คืน null (หน้าเว็บแสดง "ยังไม่มีเนื้อหา" แทนที่จะพัง)
const cache = new Map();

async function load(key, loader) {
  if (!cache.has(key)) {
    try {
      cache.set(key, (await loader()).default ?? null);
    } catch (e) {
      console.warn('โหลดเนื้อหาไม่ได้:', key, e.message);
      cache.set(key, null);
    }
  }
  return cache.get(key);
}

export const loadLevels = () => load('levels', () => import('../content/levels.js'));
export const loadPlacement = () => load('placement', () => import('../content/placement.js'));
export const loadVocab = () => load('vocab', () => import('../content/vocab-starter.js'));
export const loadRubric = () => load('rubric', () => import('../content/rubric.js'));
export const loadSets = async () => (await load('sets', () => import('../content/ielts/sets.js'))) || [];
export async function loadSet(id) {
  return (await loadSets()).find((s) => s.id === id) || null;
}

export const NO_CONTENT_TH = 'ยังไม่มีเนื้อหาส่วนนี้ — จะเพิ่มให้เร็วๆ นี้';
