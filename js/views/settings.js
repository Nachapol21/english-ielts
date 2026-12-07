// ตั้งค่า: เสียง TTS, ทดสอบไมค์, การ์ดใหม่/วัน, ธีม, export/import, ล้างข้อมูล, เกี่ยวกับ
import { h, pageHeader, toast, download, applyTheme } from '../ui.js';
import { getSettings, saveSettings, exportAll, importAll, clearAll } from '../db.js';
import { listEnglishVoices, speak, stopSpeaking, ttsSupported, refreshSettings } from '../tts.js';
import { recorderSupported, startRecording, micErrorTh, SpeechRec } from '../recorder.js';

export async function render(root) {
  const s = await getSettings();
  const voices = await listEnglishVoices();
  const upd = async (patch) => { await saveSettings(patch); await refreshSettings(); };

  // เสียง
  const voiceSel = h('select', { 'aria-label': 'เสียงอ่าน', onchange: (e) => upd({ voiceURI: e.target.value }) },
    h('option', { value: '' }, 'อัตโนมัติ'), voices.map((v) => h('option', { value: v.voiceURI, selected: v.voiceURI === s.voiceURI }, `${v.name} (${v.lang})${v.localService === false ? ' (ออนไลน์)' : ''}`)));
  const rateOut = h('span', null, s.rate.toFixed(2) + 'x');
  const rate = h('input', { type: 'range', min: 0.6, max: 1.4, step: 0.05, value: s.rate, 'aria-label': 'ความเร็ว', oninput: (e) => { rateOut.textContent = Number(e.target.value).toFixed(2) + 'x'; }, onchange: (e) => upd({ rate: Number(e.target.value) }) });
  const ttsCard = h('div', { class: 'card stack' }, h('h3', null, '🔊 เสียงอ่าน (TTS)'),
    ttsSupported() ? [h('div', null, voiceSel), voices.some((v) => v.localService === false) ? h('p', { class: 'small muted' }, 'เสียงที่มีเครื่องหมาย (ออนไลน์) จะส่งข้อความไปประมวลผลภายนอกเครื่อง และใช้ออฟไลน์ไม่ได้ — ระบบเลือกเสียงในเครื่องก่อนเสมอ แนะนำให้เลือกเสียงที่ไม่มีเครื่องหมายนี้') : null, voices.length ? null : h('p', { class: 'small muted' }, 'ไม่พบเสียงอังกฤษในเครื่อง — iPhone: ตั้งค่า > การช่วยการเข้าถึง > เนื้อหาที่พูด > เสียง เพื่อดาวน์โหลดเสียงภาษาอังกฤษ'),
      h('div', { class: 'row' }, 'ความเร็ว', rate, rateOut),
      h('div', { class: 'row' }, h('button', { class: 'btn secondary', onclick: () => speak('Hello! This is a test of the reading voice. H-A-R-T.', { gender: 'f' }) }, 'ทดสอบเสียงหญิง'), h('button', { class: 'btn secondary', onclick: () => speak('Good morning. This is the male voice.', { gender: 'm' }) }, 'ทดสอบเสียงชาย'), h('button', { class: 'btn ghost', onclick: stopSpeaking }, 'หยุด'))]
      : h('p', { class: 'notice' }, 'เบราว์เซอร์นี้ไม่มีเสียงอ่าน (speechSynthesis)'));

  // ไมค์
  const micMsg = h('div', { class: 'small' });
  const micCard = h('div', { class: 'card stack' }, h('h3', null, '🎤 ทดสอบไมโครโฟน'),
    h('button', { class: 'btn secondary', disabled: !recorderSupported(), onclick: async () => {
      micMsg.textContent = '';
      try {
        const r = await startRecording({});
        micMsg.textContent = 'กำลังอัด 3 วินาที พูดอะไรก็ได้...';
        await new Promise((res) => setTimeout(res, 3000));
        const out = await r.stop();
        const url = URL.createObjectURL(out.blob);
        micMsg.textContent = `อัดได้แล้ว (${out.blob.type || 'ไม่ทราบชนิด'}, ${Math.round(out.blob.size / 1024)} KB) กดเล่นเพื่อฟัง`;
        micMsg.append(h('audio', { controls: true, src: url, style: 'width:100%;display:block;margin-top:6px' }));
      } catch (e) { micMsg.textContent = micErrorTh(e); }
    } }, 'อัดทดสอบ 3 วินาที'), micMsg,
    h('p', { class: 'small muted' }, recorderSupported() ? 'ถอดเสียงอัตโนมัติ: ' + (SpeechRec ? 'เครื่องนี้รองรับ (เลือกเปิดได้ด้านล่าง)' : 'เครื่องนี้ไม่รองรับ (ยังอัดเสียงได้ปกติ)') : 'เครื่องนี้อัดเสียงไม่ได้'),
    SpeechRec ? h('label', { class: 'row small' }, h('input', { type: 'checkbox', checked: s.recognition, onchange: (e) => upd({ recognition: e.target.checked }) }), 'เปิดถอดเสียงเป็นตัวหนังสือตอนอัด Speaking เป็นค่าเริ่มต้น') : '');

  // ทั่วไป
  const newIn = h('input', { type: 'number', min: 0, max: 60, value: s.newPerDay, style: 'width:80px', 'aria-label': 'การ์ดใหม่ต่อวัน', onchange: (e) => upd({ newPerDay: Math.max(0, Math.min(60, parseInt(e.target.value, 10) || 0)) }) });
  const themeSel = h('select', { 'aria-label': 'ธีม', onchange: async (e) => { applyTheme(e.target.value); await upd({ theme: e.target.value }); } },
    [['auto', 'ตามเครื่อง'], ['light', 'สว่าง'], ['dark', 'มืด']].map(([v, t]) => h('option', { value: v, selected: s.theme === v }, t)));
  const general = h('div', { class: 'card stack' }, h('h3', null, 'ทั่วไป'), h('div', { class: 'row' }, 'คำศัพท์ใหม่ต่อวัน', newIn), h('div', { class: 'row' }, 'ธีม', themeSel));

  // ข้อมูล
  const incAudio = h('input', { type: 'checkbox' });
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || data.app !== 'english-ielts' || !data.stores || typeof data.stores !== 'object') throw new Error('ไฟล์นี้ไม่ใช่ไฟล์สำรองของเว็บนี้');
      if (!confirm('นำเข้าจะ "แทนที่" ข้อมูลปัจจุบันในเครื่องนี้ ทำต่อไหม?')) return;
      await importAll(data);
      toast('นำเข้าแล้ว');
      location.reload();
    } catch (err) { alert('นำเข้าไม่สำเร็จ: ' + err.message); }
    e.target.value = '';
  } });
  const data = h('div', { class: 'card stack' }, h('h3', null, '💾 ข้อมูลของคุณ'),
    h('p', { class: 'small muted' }, 'ข้อมูลทั้งหมดอยู่ในเครื่องนี้เท่านั้น ยังไม่มีการซิงก์ ถ้าล้างข้อมูลเบราว์เซอร์หรือเปลี่ยนเครื่อง ข้อมูลจะหาย — สำรองไฟล์ไว้เป็นระยะ'),
    h('label', { class: 'row small' }, incAudio, 'รวมไฟล์เสียงที่อัดไว้ (ไฟล์จะใหญ่)'),
    h('div', { class: 'row' },
      h('button', { class: 'btn secondary', onclick: async () => {
        const d = await exportAll({ includeAudio: incAudio.checked });
        download(`english-ielts-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(d));
        toast('ส่งออกแล้ว');
      } }, 'ส่งออก (Export)'),
      h('button', { class: 'btn secondary', onclick: () => file.click() }, 'นำเข้า (Import)'), file),
    h('button', { class: 'btn danger', onclick: async () => {
      if (!confirm('ล้างข้อมูลทั้งหมด (ผลวัดระดับ ประวัติข้อสอบ คำศัพท์ เสียงที่อัด การตั้งค่า)? ย้อนกลับไม่ได้')) return;
      if (!confirm('ยืนยันอีกครั้ง: ลบทุกอย่างจริงๆ ใช่ไหม?')) return;
      await clearAll();
      toast('ล้างข้อมูลแล้ว');
      location.hash = '#/';
      location.reload();
    } }, 'ล้างข้อมูลทั้งหมด'));

  const about = h('div', { class: 'card' }, h('h3', null, 'เกี่ยวกับ'),
    h('p', { class: 'small' }, 'ฝึกอังกฤษ · เตรียม IELTS — เว็บฝึกส่วนตัว ใช้คนเดียว ไม่มีโฆษณา ไม่มีบัญชี ไม่ส่งข้อมูลออกนอกเครื่อง'),
    h('p', { class: 'notice small' }, 'เว็บฝึกส่วนตัว ไม่เกี่ยวข้องกับผู้จัดสอบ IELTS · IELTS เป็นเครื่องหมายการค้าของเจ้าของ · แบนด์ทั้งหมดเป็นค่าประมาณ ไม่ใช่ผลสอบจริง · ข้อสอบทั้งหมดแต่งขึ้นเองเพื่อฝึก'));

  root.append(pageHeader('ตั้งค่า'), ttsCard, micCard, general, data, about);
  return () => stopSpeaking();
}
