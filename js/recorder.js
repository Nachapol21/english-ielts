// อัดเสียงด้วย MediaRecorder + (ถ้ามี) SpeechRecognition ถอดความ — ทำงานในเครื่อง/เบราว์เซอร์เท่านั้น

export const recorderSupported = () => typeof MediaRecorder !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
export const SpeechRec = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined;

/** เลือก mimeType ที่เครื่องรองรับ (Safari: audio/mp4, Chrome: audio/webm) */
export function pickMimeType() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  return ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
}

/** ข้อความภาษาไทยอธิบายข้อผิดพลาดของไมค์ */
export function micErrorTh(err) {
  const n = err && err.name;
  if (n === 'NotAllowedError' || n === 'SecurityError') {
    return 'ยังไม่ได้รับอนุญาตให้ใช้ไมโครโฟน · iPhone: ไปที่ ตั้งค่า > Safari > ไมโครโฟน แล้วเลือก "ถาม" หรือ "อนุญาต" (ถ้าเปิดจากไอคอนบนหน้าจอโฮม ให้ลองเปิดใน Safari แล้วอนุญาตก่อน) · คอม: กดรูปแม่กุญแจข้างช่องที่อยู่เว็บ แล้วอนุญาตไมโครโฟน จากนั้นรีเฟรชหน้า';
  }
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'ไม่พบไมโครโฟนในเครื่องนี้';
  if (n === 'NotReadableError') return 'ไมโครโฟนถูกแอปอื่นใช้อยู่ ลองปิดแอปอื่นแล้วลองใหม่';
  return 'เปิดไมโครโฟนไม่สำเร็จ: ' + ((err && err.message) || n || 'ไม่ทราบสาเหตุ');
}

/**
 * เริ่มอัด คืน { stop(): Promise<{blob, ms, transcript}> } — โยน error ถ้าเปิดไมค์ไม่ได้
 * opts: { transcribe: boolean, lang, onTranscript(text) }
 */
export async function startRecording(opts = {}) {
  if (!recorderSupported()) throw Object.assign(new Error('เบราว์เซอร์นี้อัดเสียงไม่ได้'), { name: 'Unsupported' });
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = pickMimeType();
  const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks = [];
  rec.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);
  const t0 = Date.now();

  // ถอดความ (เลือกเปิด): ถ้าเริ่มไม่ได้ก็ข้ามไป อัดเสียงต่อได้
  let finalText = '';
  let sr = null;
  let srActive = false;
  if (opts.transcribe && SpeechRec) {
    try {
      sr = new SpeechRec();
      sr.lang = opts.lang || 'en-GB';
      sr.continuous = true;
      sr.interimResults = true;
      sr.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalText += r[0].transcript + ' ';
          else interim += r[0].transcript;
        }
        opts.onTranscript && opts.onTranscript((finalText + interim).trim());
      };
      sr.onend = () => { if (srActive) { try { sr.start(); } catch { /* ignore */ } } }; // ต่อเองถ้าหยุดกลางคัน
      sr.onerror = () => { srActive = false; };
      srActive = true;
      sr.start();
    } catch { sr = null; srActive = false; }
  }

  rec.start();
  return {
    stop() {
      return new Promise((resolve) => {
        srActive = false;
        try { sr && sr.stop(); } catch { /* ignore */ }
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          resolve({ blob: new Blob(chunks, { type: rec.mimeType || mimeType || 'audio/webm' }), ms: Date.now() - t0, transcript: finalText.trim() });
        };
        if (rec.state !== 'inactive') rec.stop();
        else rec.onstop();
      });
    },
  };
}
