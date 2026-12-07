// กราฟ SVG วาดเอง (bar / line / table) สำหรับ Writing Task 1 และกราฟแบนด์ในหน้าความก้าวหน้า
import { h } from '../ui.js';

const NS = 'http://www.w3.org/2000/svg';
const COLORS = ['#4f46e5', '#0d9488', '#d97706', '#9333ea', '#0284c7', '#65a30d'];

function s(tag, attrs, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
  kids.forEach((k) => el.append(k instanceof Node ? k : document.createTextNode(String(k))));
  return el;
}

function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((x) => x >= v) || v;
}

/** วาดแกน + เส้นตาราง คืน { svg, plot, x(i,n), y(v) } */
function frame(W, H, yMax, M, title) {
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': title || 'กราฟ' });
  const ph = H - M.t - M.b;
  const y = (v) => M.t + ph - (v / yMax) * ph;
  for (let i = 0; i <= 5; i++) {
    const v = (yMax / 5) * i;
    svg.append(s('line', { x1: M.l, x2: W - M.r, y1: y(v), y2: y(v), class: 'grid-line' }), s('text', { x: M.l - 6, y: y(v) + 4, 'text-anchor': 'end' }, +v.toFixed(2)));
  }
  return { svg, y, pw: W - M.l - M.r };
}

function legend(svg, names, W, y0) {
  names.forEach((n, i) => {
    svg.append(s('rect', { x: 10 + i * 110, y: y0, width: 10, height: 10, fill: COLORS[i % COLORS.length] }), s('text', { x: 24 + i * 110, y: y0 + 9 }, n));
  });
}

/** chart ตาม schema: { type, title, unit, xLabel, yLabel, categories, series | columns, rows } */
export function renderChart(chart) {
  const wrap = h('div', { class: 'card' });
  if (chart.title) wrap.append(h('h3', null, chart.title));
  if (chart.type === 'table') {
    wrap.append(h('div', { class: 'scroll-x' }, h('table', { class: 'data' },
      h('thead', null, h('tr', null, (chart.columns || []).map((c) => h('th', null, c)))),
      h('tbody', null, (chart.rows || []).map((r) => h('tr', null, r.map((c) => h('td', null, c))))))));
    if (chart.unit) wrap.append(h('p', { class: 'small muted' }, 'หน่วย: ' + chart.unit));
    return wrap;
  }
  const cats = chart.categories || [];
  const series = chart.series || [];
  const all = series.flatMap((x) => x.values);
  const yMax = niceMax(Math.max(...all, 1));
  const W = 560, Ht = 300, M = { l: 44, r: 12, t: 36, b: 56 };
  const { svg, y, pw } = frame(W, Ht, yMax, M, chart.title);
  const slot = pw / Math.max(cats.length, 1);
  cats.forEach((c, i) => svg.append(s('text', { x: M.l + slot * (i + 0.5), y: Ht - M.b + 16, 'text-anchor': 'middle' }, c)));
  if (chart.type === 'line') {
    series.forEach((se, k) => {
      const pts = se.values.map((v, i) => [M.l + slot * (i + 0.5), y(v)]);
      svg.append(s('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: COLORS[k % COLORS.length], 'stroke-width': 2.5 }));
      pts.forEach((p) => svg.append(s('circle', { cx: p[0], cy: p[1], r: 3.5, fill: COLORS[k % COLORS.length] })));
    });
  } else {
    const bw = Math.min(40, (slot * 0.8) / Math.max(series.length, 1));
    series.forEach((se, k) => se.values.forEach((v, i) => {
      const x = M.l + slot * (i + 0.5) - (bw * series.length) / 2 + bw * k;
      svg.append(s('rect', { x, y: y(v), width: bw - 2, height: y(0) - y(v), fill: COLORS[k % COLORS.length] }));
      svg.append(s('text', { x: x + (bw - 2) / 2, y: y(v) - 3, 'text-anchor': 'middle', style: 'font-size:9px' }, v));
    }));
  }
  legend(svg, series.map((x) => x.name), W, 8);
  if (chart.xLabel) svg.append(s('text', { x: M.l + pw / 2, y: Ht - 8, 'text-anchor': 'middle' }, chart.xLabel));
  if (chart.yLabel || chart.unit) svg.append(s('text', { x: 4, y: 26 }, [chart.yLabel, chart.unit && `(${chart.unit})`].filter(Boolean).join(' ')));
  wrap.append(svg);
  return wrap;
}

/** กราฟเส้นแบนด์ตามลำดับครั้ง: series = [{ name, values:[number|null] }], 0–9 */
export function bandHistoryChart(series, n) {
  const W = 560, Ht = 260, M = { l: 34, r: 12, t: 34, b: 28 };
  const { svg, y, pw } = frame(W, Ht, 9, M, 'กราฟแบนด์');
  const xAt = (i) => M.l + (n <= 1 ? pw / 2 : (pw * i) / (n - 1));
  series.forEach((se, k) => {
    const col = COLORS[k % COLORS.length];
    const pts = se.values.map((v, i) => (v == null ? null : [xAt(i), y(v)])).filter(Boolean);
    if (pts.length > 1) svg.append(s('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: col, 'stroke-width': 2.5 }));
    pts.forEach((p) => svg.append(s('circle', { cx: p[0], cy: p[1], r: 4, fill: col })));
  });
  legend(svg, series.map((x) => x.name), W, 8);
  return svg;
}
