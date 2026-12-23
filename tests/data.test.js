import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildModel } from '../src/utils/model.js';
import { growth, margin } from '../src/utils/financials.js';
import { parseDate } from '../src/utils/normalize.js';
import { parseFilings } from '../src/utils/load.js';

const text = readFileSync(new URL('../public/data/filings.json', import.meta.url), 'utf8');
const source = JSON.parse(text);
const m = buildModel(source);
const year = (fy) => m.series.find((p) => p.fy === fy);

test('original records are preserved', () => {
  assert.deepEqual(m.records.map((r) => r.raw), JSON.parse(text).filings);
  assert.deepEqual(source, JSON.parse(text));
  assert.ok(Object.isFrozen(m.records[0].raw));
});

test('duplicate is marked, not deleted', () => {
  assert.equal(m.records.length, 19);
  assert.equal(m.unique.length, 18);
});

test('units convert to lakh', () => {
  assert.equal(year(2016).revenue, 18.4);
  assert.equal(year(2022).revenue, 638);
});

test('FY2023-24 stays as filed; crore reading is only an alternative', () => {
  assert.equal(year(2023).revenue, 8.91);
  assert.equal(year(2023).profit, 0.77);
  assert.deepEqual(year(2023).alternative, { assumedUnit: 'crores', revenue: 891, profit: 77 });
  assert.deepEqual(m.series.filter((p) => p.alternative).map((p) => p.fy), [2023]);
});

test('revised filing is selected and the original kept', () => {
  assert.equal(year(2021).revenue, 412.9);
  assert.equal(year(2021).superseded[0].revenue.lakh, 402.9);
});

test('missing year is a gap, with no growth across it', () => {
  assert.equal(year(2020).missing, true);
  assert.equal(year(2020).revenue, null);
  assert.equal(m.summary.yearsAvailable, 8);
});

test('headline metrics', () => {
  assert.equal(m.summary.latest.revenue, 1124.6);
  assert.equal(m.summary.revenueGrowth.toFixed(1), '12521.8');
  assert.equal(m.summary.alternativeGrowth.toFixed(1), '26.2');
  assert.equal(m.summary.margin.toFixed(2), '9.10');
});

test('calculation edge cases', () => {
  assert.equal(growth(10, 0), null);
  assert.equal(growth(null, 5), null);
  assert.equal(growth(5, -10), 150);
  assert.equal(margin(1, 0), null);
});

test('dates', () => {
  assert.equal(parseDate('29/10/2019').iso, '2019-10-29');
  assert.equal(parseDate('2019-02-31').iso, null);
});

test('loan order is flagged High and timeline is chronological', () => {
  assert.ok(m.anomalies.some((a) => a.severity === 'High' && a.title.includes('repaid before')));
  const d = m.timeline.map((e) => e.iso);
  assert.deepEqual(d, [...d].sort());
});

test('bad input gives a helpful error, odd records do not crash', () => {
  assert.throws(() => parseFilings('<!doctype html>'), /public\/data/);
  assert.throws(() => parseFilings('{oops'));
  assert.throws(() => parseFilings('{"filings":1}'), /filings/);
  assert.throws(() => parseFilings('{"filings":[]}'), /empty/);
  const odd = buildModel({ filings: [null, { form: 'Mystery' }, { form: 'Accounts', unit: 'dollars', revenue: null }] });
  assert.equal(odd.series.length, 0);
  assert.ok(odd.anomalies.some((a) => a.id === 'unknown-type'));
});
