// อ่านออกเสียงด้วย speechSynthesis ของเครื่อง (ไม่ส่งข้อมูลออกนอกเครื่อง)
// iOS: ต้องเริ่ม speak() จากการแตะของผู้ใช้ครั้งแรก — ฟังก์ชันที่เรียกจากปุ่มจึงเรียก speak ทันทีโดยไม่ await อื่นก่อน
import { pickVoice, englishVoices, spellOut, assignSpeakers } from './logic/voices.js';
import { getSettings } from './db.js';

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

let voicesCache = [];
let settingsCache = { voiceURI: '', rate: 0.95 };
export function refreshSettings() {
  return getSettings().then((s) => (settingsCache = s)).catch(() => settingsCache);
}

/** รอรายชื่อเสียง (บางเบราว์เซอร์โหลดช้า) */
export function loadVoices(timeout = 1500) {
  if (!ttsSupported()) return Promise.resolve([]);
  return new Promise((resolve) => {
    const done = () => { voicesCache = speechSynthesis.getVoices(); resolve(voicesCache); };
    const now = speechSynthesis.getVoices();
    if (now.length) return done();
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, timeout);
  });
}

export const listEnglishVoices = async () => englishVoices(await loadVoices());

/** พูดข้อความหนึ่งชิ้น คืน Promise ที่จบเมื่อพูดจบ/ถูกยกเลิก; opts: { gender, rate, spell } */
export function speak(text, opts = {}) {
  if (!ttsSupported()) return Promise.resolve(false);
  const voices = voicesCache.length ? voicesCache : speechSynthesis.getVoices();
  const { voice, pitch } = opts.gender ? pickVoice(voices, opts.gender, settingsCache.voiceURI, opts.variant || 0) : { voice: englishVoices(voices).find((v) => v.voiceURI === settingsCache.voiceURI) || englishVoices(voices)[0] || null, pitch: 1 };
  const u = new SpeechSynthesisUtterance(opts.spell === false ? text : spellOut(text));
  if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-GB';
  u.pitch = pitch;
  u.rate = (opts.rate || settingsCache.rate || 1) * 1;
  return new Promise((resolve) => {
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (ttsSupported()) speechSynthesis.cancel();
}

/**
 * เครื่องเล่นบทพูดทีละบรรทัด: lines = [{speaker, voice, text}]
 * onLine(i) ถูกเรียกเมื่อเริ่มบรรทัด, onEnd(finished) เมื่อจบ/หยุด
 */
export function createScriptPlayer(lines, { rate = 1, onLine, onEnd } = {}) {
  let token = 0;
  let playing = false;
  const speakers = assignSpeakers(lines);
  return {
    get playing() { return playing; },
    setRate(r) { rate = r; },
    async play() {
      stopSpeaking();
      const my = ++token;
      playing = true;
      let finished = true;
      for (let i = 0; i < lines.length; i++) {
        if (my !== token) { finished = false; break; }
        onLine && onLine(i);
        const sp = speakers[lines[i].speaker] || { gender: 'f', variant: 0 };
        await speak(lines[i].text, { gender: sp.gender, variant: sp.variant, rate });
        if (my !== token) { finished = false; break; }
        await new Promise((r) => setTimeout(r, 350)); // เว้นจังหวะสั้นๆ ระหว่างผู้พูด
      }
      if (my === token) { playing = false; onEnd && onEnd(finished); }
    },
    stop() {
      token++;
      playing = false;
      stopSpeaking();
      onEnd && onEnd(false);
    },
  };
}
