// สร้างไอคอน PNG (รูปทรงเดียวกับ icons/icon.svg: ฟองคำพูดสีขาวบนพื้นอินดิโก) โดยไม่ต้องติดตั้งอะไร
// รัน: node tools/make-icons.mjs

import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'icons');
mkdirSync(outDir, { recursive: true });

const C0 = [0x63, 0x66, 0xf1];
const C1 = [0x37, 0x30, 0xa3];
const DOT = [0x43, 0x38, 0xca];

function inRoundRect(px, py, x, y, w, h, r) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const dx = Math.abs(px - cx) - (w / 2 - r);
  const dy = Math.abs(py - cy) - (h / 2 - r);
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) <= r;
}
function inTri(px, py, [ax, ay], [bx, by], [cx, cy]) {
  const d = (x1, y1, x2, y2, x3, y3) => (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
  const d1 = d(px, py, ax, ay, bx, by);
  const d2 = d(px, py, bx, by, cx, cy);
  const d3 = d(px, py, cx, cy, ax, ay);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
const inBubble = (x, y) => inRoundRect(x, y, 96, 120, 320, 230, 50) || inTri(x, y, [174, 330], [260, 330], [174, 400]);
const inDot = (x, y) => [186, 256, 326].some((cx) => Math.hypot(x - cx, y - 235) <= 22);

function render(size, rounded) {
  const SS = 4;
  const scale = 512 / size;
  const px = Buffer.alloc(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let cov = 0;
      const acc = [0, 0, 0];
      const t = (i + j) / (2 * (size - 1));
      const bg = C0.map((c, k) => c + (C1[k] - c) * t);
      for (let sj = 0; sj < SS; sj++) {
        for (let si = 0; si < SS; si++) {
          const x = (i + (si + 0.5) / SS) * scale;
          const y = (j + (sj + 0.5) / SS) * scale;
          if (rounded && !inRoundRect(x, y, 0, 0, 512, 512, 112)) continue;
          cov++;
          const col = inBubble(x, y) ? (inDot(x, y) ? DOT : [255, 255, 255]) : bg;
          for (let k = 0; k < 3; k++) acc[k] += col[k];
        }
      }
      const o = (j * size + i) * 4;
      for (let k = 0; k < 3; k++) px[o + k] = cov ? Math.round(acc[k] / cov) : 0;
      px[o + 3] = Math.round((cov / (SS * SS)) * 255);
    }
  }
  return px;
}

function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const [name, size, rounded] of [['icon-192.png', 192, true], ['icon-512.png', 512, true], ['icon-maskable-512.png', 512, false], ['apple-touch-icon.png', 180, false]]) {
  writeFileSync(join(outDir, name), png(size, render(size, rounded)));
  console.log('สร้าง', name);
}
