import test from 'node:test';
import assert from 'node:assert/strict';
import { listeningBand, readingBand, roundHalfUp, criteriaBand, writingBand, overallBand } from '../js/logic/band.js';

test('Listening raw -> band (ประมาณ)', () => {
  const cases = [[40, 9], [39, 9], [38, 8.5], [37, 8.5], [36, 8], [35, 8], [34, 7.5], [32, 7.5], [31, 7], [30, 7], [29, 6.5], [26, 6.5], [25, 6], [23, 6], [22, 5.5], [18, 5.5], [17, 5], [16, 5], [15, 4.5], [13, 4.5], [12, 4], [10, 4], [9, 3.5], [8, 3.5], [7, 3], [6, 3], [5, 2.5], [4, 2.5], [3, 2], [1, 1], [0, 0]];
  for (const [raw, band] of cases) assert.equal(listeningBand(raw), band, `raw ${raw}`);
});

test('Reading raw -> band (ประมาณ)', () => {
  const cases = [[40, 9], [39, 9], [38, 8.5], [36, 8], [34, 7.5], [33, 7.5], [32, 7], [30, 7], [29, 6.5], [27, 6.5], [26, 6], [23, 6], [22, 5.5], [19, 5.5], [18, 5], [15, 5], [14, 4.5], [13, 4.5], [12, 4], [10, 4], [9, 3.5], [8, 3.5], [7, 3], [5, 2.5], [4, 2.5], [0, 0]];
  for (const [raw, band] of cases) assert.equal(readingBand(raw), band, `raw ${raw}`);
});

test('roundHalfUp: x.25 -> x.5, x.75 -> x+1', () => {
  assert.equal(roundHalfUp(6.25), 6.5);
  assert.equal(roundHalfUp(6.75), 7);
  assert.equal(roundHalfUp(6.1), 6);
  assert.equal(roundHalfUp(6.24), 6);
  assert.equal(roundHalfUp(6.5), 6.5);
  assert.equal(roundHalfUp(6.74), 6.5);
  assert.equal(roundHalfUp(7), 7);
});

test('band ของ task จากเกณฑ์ 4 ด้าน', () => {
  assert.equal(criteriaBand({ TR: 6, CC: 6, LR: 6, GRA: 7 }), 6.5); // 6.25
  assert.equal(criteriaBand([6, 7, 7, 7]), 7); // 6.75
  assert.equal(criteriaBand({ TR: 6, CC: 6, LR: 6 }), null);
  assert.equal(criteriaBand({ TR: 6, CC: 6, LR: '', GRA: 6 }), null);
});

test('Writing = (T1 + 2*T2)/3 ปัด', () => {
  assert.equal(writingBand(6, 7), 6.5); // 6.67 -> 6.5
  assert.equal(writingBand(7, 7.5), 7.5); // 7.33 -> 7.5
  assert.equal(writingBand(5, 6.5), 6); // 6.0
  assert.equal(writingBand(null, 6), null);
});

test('overall = เฉลี่ย 4 พาร์ท / ไม่ครบต้องบอก', () => {
  const o = overallBand({ listening: 7, reading: 6.5, writing: 6, speaking: 6 });
  assert.equal(o.complete, true);
  assert.equal(o.band, 6.5); // 6.375 -> 6.5
  const m = overallBand({ listening: 7, reading: 6.5 });
  assert.equal(m.complete, false);
  assert.deepEqual(m.missing, ['writing', 'speaking']);
  assert.equal(m.band, null);
});
