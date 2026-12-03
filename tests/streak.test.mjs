import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStreak, hasPerfectWeek, flameTier } from '../js/logic/streak.js';
import { zonedParts, weekday, addDays, mondayOf, isoWeekKey } from '../js/logic/dates.js';

// 2026-11-30 ist ein Montag
const range = (from, n) => Array.from({ length: n }, (_, i) => addDays(from, i));

test('Wochentage und Wochen', () => {
  assert.equal(weekday('2026-11-30'), 0);
  assert.equal(weekday('2026-12-06'), 6);
  assert.equal(mondayOf('2026-12-06'), '2026-11-30');
  assert.equal(isoWeekKey('2026-12-31'), '2026-W53');
  assert.equal(isoWeekKey('2027-01-04'), '2027-W01');
});

test('Durchgehende Serie', () => {
  const r = computeStreak(range('2026-11-30', 5), '2026-12-04');
  assert.equal(r.current, 5);
  assert.equal(r.longest, 5);
  assert.equal(r.jokerUsedThisWeek, false);
});

test('Ein verpasster Tag mit freiem Joker → Serie läuft weiter', () => {
  const done = ['2026-11-30', '2026-12-01', '2026-12-03', '2026-12-04'];
  const r = computeStreak(done, '2026-12-04');
  assert.equal(r.current, 4);
  assert.deepEqual(r.jokerDays, ['2026-12-02']);
  assert.equal(r.jokerUsedThisWeek, true);
});

test('Zwei verpasste Tage in derselben Woche → Serie reißt', () => {
  const done = ['2026-11-30', '2026-12-01', '2026-12-04', '2026-12-05'];
  const r = computeStreak(done, '2026-12-05');
  assert.equal(r.current, 2);
  assert.equal(r.longest, 2);
  assert.deepEqual(r.jokerDays, ['2026-12-02']);
  assert.deepEqual(r.missedDays, ['2026-12-03']);
  assert.equal(r.breaks, 1);
});

test('Verpasster Sonntag und Montag (verschiedene Wochen) → beide gedeckt', () => {
  // Mo 23.11. – Sa 28.11. trainiert, So 29.11. verpasst, Mo 30.11. verpasst, Di 1.12. trainiert
  const done = [...range('2026-11-23', 6), '2026-12-01'];
  const r = computeStreak(done, '2026-12-01');
  assert.equal(r.current, 7);
  assert.deepEqual(r.jokerDays, ['2026-11-29', '2026-11-30']);
  assert.equal(r.missedDays.length, 0);
});

test('Heute noch offen → Serie bleibt intakt', () => {
  const done = range('2026-11-30', 3); // Mo–Mi
  const r = computeStreak(done, '2026-12-03'); // Do, noch nichts
  assert.equal(r.current, 3);
  assert.equal(r.jokerDays.length, 0);
  assert.equal(r.todayDone, false);
});

test('Tage vor dem ersten Workout zählen nicht', () => {
  const r = computeStreak(['2026-12-03'], '2026-12-04');
  assert.equal(r.current, 1);
  assert.equal(r.missedDays.length, 0);
});

test('Nach einem Bruch wird der Joker nicht verschwendet', () => {
  // Woche 1: Mo, Di trainiert; Mi Joker; Do verpasst (Bruch); Fr verpasst; Sa, So trainiert
  const done = ['2026-11-30', '2026-12-01', '2026-12-05', '2026-12-06'];
  const r = computeStreak(done, '2026-12-06');
  assert.equal(r.current, 2);
  assert.deepEqual(r.missedDays, ['2026-12-03', '2026-12-04']);
});

test('Zeitumstellung März: lokale Datums-IDs stimmen (Europe/Berlin)', () => {
  // 29.03.2026: 02:00 → 03:00 Uhr
  assert.equal(zonedParts(new Date('2026-03-28T22:30:00Z'), 'Europe/Berlin').dateId, '2026-03-28'); // 23:30 MEZ
  assert.equal(zonedParts(new Date('2026-03-28T23:30:00Z'), 'Europe/Berlin').dateId, '2026-03-29'); // 00:30 MEZ
  assert.equal(zonedParts(new Date('2026-03-29T22:30:00Z'), 'Europe/Berlin').dateId, '2026-03-30'); // 00:30 MESZ
  const done = range('2026-03-26', 6); // 26.03.–31.03.
  assert.equal(computeStreak(done, '2026-03-31').current, 6);
});

test('Zeitumstellung Oktober: Tage gehen nicht verloren', () => {
  // 25.10.2026: 03:00 → 02:00 Uhr (25-Stunden-Tag)
  assert.equal(zonedParts(new Date('2026-10-24T22:30:00Z'), 'Europe/Berlin').dateId, '2026-10-25'); // 00:30 MESZ
  assert.equal(zonedParts(new Date('2026-10-25T22:30:00Z'), 'Europe/Berlin').dateId, '2026-10-25'); // 23:30 MEZ
  assert.equal(addDays('2026-10-25', 1), '2026-10-26');
  const done = range('2026-10-23', 5);
  const r = computeStreak(done, '2026-10-27');
  assert.equal(r.current, 5);
  assert.equal(r.jokerDays.length, 0);
});

test('Perfekte Woche und Flammen-Stufen', () => {
  assert.equal(hasPerfectWeek(range('2026-11-30', 7), '2026-12-07'), true);
  assert.equal(hasPerfectWeek(range('2026-12-01', 7), '2026-12-08'), false);
  assert.equal(flameTier(2), 0);
  assert.equal(flameTier(7), 2);
  assert.equal(flameTier(100), 5);
});

test('Woche am Programmstart ausgerichtet (Joker pro Programmwoche)', async () => {
  const { weekStartOf } = await import('../js/logic/dates.js');
  const start = '2026-12-02'; // Mittwoch
  assert.equal(weekStartOf('2026-12-02', start), '2026-12-02');
  assert.equal(weekStartOf('2026-12-08', start), '2026-12-02');
  assert.equal(weekStartOf('2026-12-09', start), '2026-12-09');
  assert.equal(weekStartOf('2026-12-01', start), '2026-11-25');
  assert.equal(weekStartOf('2026-12-03'), '2026-11-30'); // ohne Anker: Montag
  const ws = (d) => weekStartOf(d, start);
  // Verpasst: So 6.12. und Mo 7.12. → verschiedene Kalenderwochen, aber dieselbe Programmwoche (Mi–Di)
  const done = new Set(['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-08']);
  assert.equal(computeStreak(done, '2026-12-08').current, 5); // Kalenderwochen: beide Tage per Joker gedeckt
  assert.equal(computeStreak(done, '2026-12-08', ws).current, 1); // Programmwoche: nur ein Joker → Serie reißt
});
