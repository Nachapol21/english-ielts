// ตัวช่วย UI เล็กๆ: สร้าง element, toast, คัดลอก, ดาวน์โหลด
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  const add = (kid) => {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(add);
    else el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  };
  kids.forEach(add);
  return el;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

let toastTimer;
export function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

export const EST_BADGE_TEXT = 'ค่าประมาณ — ไม่ใช่ผลสอบจริง';
export const estBadge = () => h('span', { class: 'est' }, EST_BADGE_TEXT);

export function emptyBox(text, linkHref, linkText) {
  return h('div', { class: 'card empty' }, h('p', null, text), linkHref ? h('a', { class: 'btn secondary', href: linkHref }, linkText) : null);
}

/** คัดลอกข้อความ: clipboard API ก่อน ไม่ได้ก็ใช้ textarea + select (iOS) */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* ไปทาง fallback */ }
  const ta = h('textarea', { readonly: true, style: 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;min-height:0' });
  ta.value = text;
  document.body.append(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

/** หน้าต่างแสดงตัวอย่างข้อความก่อนคัดลอก (ปุ่มทอร์ตี้) */
export function showCopyDialog(title, text, note) {
  const close = () => overlay.remove();
  const pre = h('pre', { class: 'preview' }, text);
  const overlay = h('div', { class: 'overlay', onclick: (e) => { if (e.target === overlay) close(); } },
    h('div', { class: 'sheet', role: 'dialog', 'aria-label': title },
      h('h2', null, title),
      note ? h('p', { class: 'muted small' }, note) : null,
      pre,
      h('div', { class: 'row', style: 'margin-top:12px' },
        h('button', { class: 'btn', onclick: async () => {
          const ok = await copyText(text);
          if (ok) { toast('คัดลอกแล้ว'); close(); }
          else {
            // iOS บางกรณีคัดลอกอัตโนมัติไม่ได้: เลือกข้อความทั้งหมดให้ผู้ใช้กดคัดลอกเอง
            const r = document.createRange(); r.selectNodeContents(pre);
            const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
            toast('คัดลอกอัตโนมัติไม่ได้ เลือกข้อความให้แล้ว กดคัดลอกค้างไว้ได้เลย');
          }
        } }, 'คัดลอก'),
        h('button', { class: 'btn ghost', onclick: close }, 'ปิด'))));
  document.body.append(overlay);
  return close;
}

export function download(filename, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function pageHeader(title, backHref, backText = '‹ กลับ') {
  return h('div', { class: 'row between' }, h('h1', null, title), backHref ? h('a', { class: 'btn ghost sm', href: backHref }, backText) : null);
}

export function applyTheme(theme) {
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
  try { localStorage.setItem('ei-theme', theme || 'auto'); } catch { /* ignore */ }
}

export const fmtDate = (ts) => new Date(ts).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' });
