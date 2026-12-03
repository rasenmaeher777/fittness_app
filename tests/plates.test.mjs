import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pairLevels, singleLevels, resolveLoad, formatKg, setupText, DEFAULT_PLATE_SETTINGS } from '../js/logic/plates.js';

const kgs = (lv) => lv.map((l) => l.kg);
const sides = (lv) => lv.map((l) => l.perSide);

test('Paar-Stufen G0–G3 mit Standardwerten', () => {
  const lv = pairLevels(DEFAULT_PLATE_SETTINGS);
  assert.deepEqual(kgs(lv), [5.6, 8.0, 10.6, 13.0]);
  assert.deepEqual(sides(lv), [[], [1.2], [2.5], [2.5, 1.2]]);
});

test('Einzel-Stufen E0–E6 mit Standardwerten', () => {
  const lv = singleLevels(DEFAULT_PLATE_SETTINGS);
  assert.deepEqual(kgs(lv), [5.6, 8.0, 10.6, 13.0, 15.6, 18.0, 20.4]);
  assert.deepEqual(sides(lv), [[], [1.2], [2.5], [2.5, 1.2], [2.5, 2.5], [2.5, 2.5, 1.2], [2.5, 2.5, 1.2, 1.2]]);
});

test('Stange 2,8 kg verschiebt alle Stufen', () => {
  const s = { ...DEFAULT_PLATE_SETTINGS, barWeight: 2.8 };
  assert.deepEqual(kgs(pairLevels(s)), [2.8, 5.2, 7.8, 10.2]);
  assert.deepEqual(kgs(singleLevels(s)), [2.8, 5.2, 7.8, 10.2, 12.8, 15.2, 17.6]);
});

test('Maximal 2 Scheiben pro Seite', () => {
  const s = { ...DEFAULT_PLATE_SETTINGS, maxPlatesPerSide: 2 };
  assert.deepEqual(kgs(pairLevels(s)), [5.6, 8.0, 10.6, 13.0]);
  const single = singleLevels(s);
  assert.deepEqual(kgs(single), [5.6, 8.0, 10.6, 13.0, 15.6]);
  assert.deepEqual(single[4].perSide, [2.5, 2.5]);
});

test('Stufen werden auf die höchste verfügbare begrenzt', () => {
  const s = { ...DEFAULT_PLATE_SETTINGS, maxPlatesPerSide: 2 };
  const l = resolveLoad('E6', s);
  assert.equal(l.kg, 15.6);
  assert.equal(l.capped, true);
  assert.equal(resolveLoad('E4', s).capped, false);
});

test('Lastarten auflösen', () => {
  assert.equal(resolveLoad('kg'), null);
  assert.equal(resolveLoad('rucksack').kind, 'household');
  const g = resolveLoad('G2');
  assert.equal(g.kind, 'pair');
  assert.equal(g.kg, 10.6);
  assert.equal(g.totalKg, 21.2);
});

test('Deutsches Zahlenformat und Setup-Text', () => {
  assert.equal(formatKg(10.6), '10,6 kg');
  assert.equal(formatKg(8), '8,0 kg');
  assert.equal(setupText(resolveLoad('G2')), 'Beide Hanteln: 10,6 kg — pro Seite 2,5 kg');
  assert.equal(setupText(resolveLoad('E4')), 'Eine Hantel: 15,6 kg — pro Seite 2,5 + 2,5 kg');
});
