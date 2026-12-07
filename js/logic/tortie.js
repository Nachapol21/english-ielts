// สร้างข้อความ markdown ภาษาไทยสำหรับคัดลอกไปให้ทอร์ตี้ (ติวเตอร์ AI) ตรวจ — ไม่แตะ DOM
import { formatClock } from './timer.js';

/** แปลงข้อมูลกราฟเป็นตารางตัวหนังสือ (markdown) เพราะทอร์ตี้มองไม่เห็นภาพ */
export function chartToText(chart) {
  if (!chart) return '';
  const lines = [];
  if (chart.title) lines.push(`ชื่อกราฟ: ${chart.title}`);
  const meta = [chart.type && `ชนิด: ${chart.type}`, chart.unit && `หน่วย: ${chart.unit}`, chart.xLabel && `แกน X: ${chart.xLabel}`, chart.yLabel && `แกน Y: ${chart.yLabel}`].filter(Boolean);
  if (meta.length) lines.push(meta.join(' · '));
  lines.push('');
  let header;
  let rows;
  if (chart.type === 'table') {
    header = chart.columns || [];
    rows = chart.rows || [];
  } else {
    header = ['', ...(chart.categories || [])];
    rows = (chart.series || []).map((s) => [s.name, ...s.values]);
  }
  lines.push('| ' + header.join(' | ') + ' |');
  lines.push('|' + header.map(() => '---').join('|') + '|');
  for (const r of rows) lines.push('| ' + r.join(' | ') + ' |');
  return lines.join('\n');
}

function secText(sec) {
  return sec == null ? '-' : formatClock(sec * 1000);
}

function bandsText(selfBands, criteria) {
  const parts = criteria.map((c) => `${c.key} ${selfBands && selfBands[c.key] != null && selfBands[c.key] !== '' ? selfBands[c.key] : '-'}`);
  return parts.join(', ');
}

const REQUEST = `ช่วยตรวจงานนี้เหมือนผู้ตรวจ IELTS แล้วตอบเป็นภาษาไทย ดังนี้
1. ให้แบนด์ประมาณรายเกณฑ์ (4 เกณฑ์ข้างบน) พร้อมเหตุผลของแต่ละเกณฑ์
2. จุดที่ควรแก้ 3 อันดับแรก (เรียงตามผลต่อคะแนน)
3. ประโยคที่ควรเขียนใหม่ พร้อมตัวอย่างประโยคที่ปรับแล้ว
(แบนด์ที่ให้เป็นค่าประมาณเพื่อการฝึก ไม่ใช่ผลสอบจริง)`;

/**
 * kind: 'writing' | 'speaking'
 * writing: { title, taskLabel, promptText, chart, answerText, wordCount, minWords, usedSeconds, limitSeconds, selfBands, criteria }
 * speaking: { title, taskLabel, items:[{label, question, text}], hasAudio, usedSeconds, limitSeconds, selfBands, criteria }
 */
export function buildTortieText(o) {
  const L = [];
  const skill = o.kind === 'speaking' ? 'Speaking' : 'Writing';
  L.push(`# ขอให้ตรวจ IELTS ${skill} — ${o.title} · ${o.taskLabel}`);
  L.push('');
  if (o.kind === 'speaking') {
    L.push('## คำถาม และคำตอบของฉัน');
    for (const it of o.items || []) {
      L.push(`### ${it.label}`);
      L.push(`คำถาม: ${it.question}`);
      L.push(`คำตอบ (${it.source || 'ถอดเสียง/สรุปที่ฉันพิมพ์'}): ${it.text && it.text.trim() ? it.text.trim() : '(ไม่มีข้อความ)'}`);
      L.push('');
    }
    L.push(o.hasAudio ? 'หมายเหตุ: ฉันอัดเสียงไว้ในเครื่องแล้ว แต่ส่งไฟล์เสียงให้ไม่ได้ ให้ประเมินจากข้อความ (เกณฑ์ Pronunciation ให้ประเมินจากข้อความไม่ได้ ถ้าไม่แน่ใจให้บอกตรงๆ)' : 'หมายเหตุ: ไม่มีไฟล์เสียง');
  } else {
    L.push('## โจทย์');
    L.push(o.promptText || '');
    if (o.chart) {
      L.push('');
      L.push('### ข้อมูลกราฟ (แปลงเป็นตารางตัวหนังสือ)');
      L.push(chartToText(o.chart));
    }
    L.push('');
    L.push('## คำตอบของฉัน');
    L.push(o.answerText && o.answerText.trim() ? o.answerText.trim() : '(ยังไม่ได้เขียน)');
  }
  L.push('');
  L.push('## ข้อมูลประกอบ');
  if (o.kind !== 'speaking') L.push(`- จำนวนคำ: ${o.wordCount}${o.minWords ? ` (ขั้นต่ำ ${o.minWords})` : ''}`);
  L.push(`- เวลาที่ใช้: ${secText(o.usedSeconds)}${o.limitSeconds ? ` จากที่กำหนด ${secText(o.limitSeconds)}` : ''}`);
  L.push(`- แบนด์ที่ฉันประเมินเอง (ค่าประมาณ): ${bandsText(o.selfBands, o.criteria || [])}`);
  L.push('');
  L.push('## เกณฑ์ที่ใช้ตรวจ');
  for (const c of o.criteria || []) L.push(`- ${c.key} — ${c.nameEn}${c.nameTh ? ` (${c.nameTh})` : ''}`);
  L.push('');
  L.push('## สิ่งที่ขอ');
  L.push(REQUEST);
  return L.join('\n');
}
