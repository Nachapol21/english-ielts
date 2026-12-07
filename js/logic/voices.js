// ช่วยเรื่องเสียง TTS (ไม่แตะ DOM): เลือกเสียงตาม f/m และแปลงข้อความสะกดให้อ่านทีละตัว

const FEMALE = /(female|samantha|serena|kate|karen|moira|tessa|fiona|susan|zira|hazel|libby|sonia|natasha|catherine|victoria|allison|ava|joanna|amy|emma|olivia|martha|stephanie)/i;
const MALE = /(\bmale\b|daniel|oliver|alex\b|fred|george|david|mark|ryan|lee\b|james|arthur|thomas|aaron|guy|liam|william|rishi)/i;
const EN_ORDER = ['en-GB', 'en-AU', 'en-US'];

/** voices = SpeechSynthesisVoice[] -> เฉพาะเสียงอังกฤษ เรียง GB, AU, US ก่อน */
export function englishVoices(voices) {
  const rank = (v) => {
    const i = EN_ORDER.findIndex((l) => (v.lang || '').replace('_', '-').toLowerCase() === l.toLowerCase());
    return i === -1 ? 9 : i;
  };
  // เสียงในเครื่อง (localService !== false) มาก่อนเสียงออนไลน์เสมอ (ความเป็นส่วนตัว/ใช้ออฟไลน์ได้)
  const r2 = (v) => (v.localService === false ? 100 : 0) + rank(v);
  return (voices || []).filter((v) => /^en([-_]|$)/i.test(v.lang || '')).sort((a, b) => r2(a) - r2(b));
}

/**
 * เลือกเสียงตาม gender ('f'|'m') คืน { voice, pitch }
 * ถ้าไม่มีเสียงที่เดาเพศได้ตรง ให้ใช้เสียงเดิมแล้วเปลี่ยน pitch (f สูงขึ้น m ต่ำลง)
 */
export function pickVoice(voices, gender, preferredURI, variant = 0) {
  // variant = ลำดับผู้พูดคนที่เท่าไรในเพศเดียวกัน (0,1,2..) ให้เสียง/pitch ต่างกัน
  const en = englishVoices(voices);
  const vShift = variant === 0 ? 0 : (variant % 2 ? -1 : 1) * 0.15 * Math.ceil(variant / 2);
  if (!en.length) return { voice: null, pitch: (gender === 'f' ? 1.15 : 0.85) + vShift };
  const base = en.find((v) => v.voiceURI === preferredURI) || en[0];
  const re = gender === 'f' ? FEMALE : MALE;
  const other = gender === 'f' ? MALE : FEMALE;
  const same = en.filter((v) => re.test(v.name));
  // เรียงให้เสียงที่ผู้ใช้เลือกมาก่อน แล้วเลือกตาม variant; ถ้าเสียงไม่พอ วนซ้ำและเลื่อน pitch
  const local = same.filter((v) => v.localService !== false);
  const pool = local.length ? [...local] : en.some((v) => v.localService !== false) ? [] : [...same]; // มีเสียงในเครื่องก็ใช้เฉพาะนั้น (ไม่มีเสียงเพศนั้นในเครื่อง -> ใช้เสียงในเครื่องอื่นปรับ pitch)
  const pref = same.find((v) => v.voiceURI === preferredURI); // ผู้ใช้เลือกเองได้ (แม้เป็นออนไลน์)
  if (pref) { const i = pool.indexOf(pref); if (i > -1) pool.splice(i, 1); pool.unshift(pref); }
  if (pool.length) {
    const voice = pool[variant % pool.length];
    return { voice, pitch: variant >= pool.length ? 1 + vShift : 1 };
  }
  // ไม่เจอเสียงที่เดาเพศได้: ใช้ base แล้วปรับ pitch
  const baseIsOther = other.test(base.name);
  const shift = gender === 'f' ? (baseIsOther ? 1.25 : 1.1) : baseIsOther ? 1 : 0.8;
  return { voice: base, pitch: shift + vShift };
}

/** กำหนด variant ให้ผู้พูดแต่ละชื่อ: { 'Leila': {gender:'f',variant:0}, 'Marcus': {gender:'m',variant:0}, 'Dr Evans': {gender:'m',variant:1} } */
export function assignSpeakers(lines) {
  const map = {};
  const count = { f: 0, m: 0 };
  for (const l of lines || []) {
    if (map[l.speaker]) continue;
    const g = l.voice === 'm' ? 'm' : 'f';
    map[l.speaker] = { gender: g, variant: count[g]++ };
  }
  return map;
}

/** 'H-A-R-T' -> 'H. A. R. T.' ให้ TTS อ่านทีละตัว (ตัวอักษร/ตัวเลขคั่นด้วย - อย่างน้อย 3 ตัว) */
export function spellOut(text) {
  return String(text).replace(/\b[A-Za-z0-9](?:-[A-Za-z0-9]){2,}\b/g, (m) => m.split('-').join('. ') + '.');
}
