import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionXp, levelInfo, xpForNext, titleFor, newBadges } from '../js/logic/xp.js';
import { BADGES } from '../js/data/badges.js';

test('XP je Workout-Art inkl. Serien-Bonus', () => {
  assert.equal(sessionXp({ kind: 'normal', streak: 1 }), 105);
  assert.equal(sessionXp({ kind: 'normal', streak: 12 }), 160);
  assert.equal(sessionXp({ kind: 'normal', streak: 50 }), 200); // Bonus max. 100
  assert.equal(sessionXp({ kind: 'mobility', streak: 0 }), 60);
  assert.equal(sessionXp({ kind: 'sunday', streak: 20 }), 300);
  assert.equal(sessionXp({ kind: 'rescue', streak: 20 }), 100); // halbe XP
  assert.equal(sessionXp({ kind: 'bonus', streak: 20 }), 50);
  assert.equal(sessionXp({ kind: 'normal', streak: 0, levelUps: 2, badges: 1 }), 100 + 50 + 50);
});

test('Levelgrenzen', () => {
  assert.equal(xpForNext(1), 200);
  assert.equal(xpForNext(2), 250);
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(199).level, 1);
  assert.equal(levelInfo(200).level, 2);
  assert.equal(levelInfo(449).level, 2);
  assert.equal(levelInfo(450).level, 3);
  assert.equal(levelInfo(450).into, 0);
  assert.equal(levelInfo(500).into, 50);
  assert.equal(levelInfo(500).needed, 300);
});

test('Titel', () => {
  assert.equal(titleFor(1), 'Einsteiger');
  assert.equal(titleFor(4), 'Einsteiger');
  assert.equal(titleFor(5), 'Durchstarter');
  assert.equal(titleFor(10), 'Athlet');
  assert.equal(titleFor(15), 'Maschine');
  assert.equal(titleFor(20), 'Biest');
  assert.equal(titleFor(29), 'Biest');
  assert.equal(titleFor(30), 'Legende');
});

test('Abzeichen werden nur einmal vergeben', () => {
  const ctx = { totalWorkouts: 1, longestStreak: 3, currentStreak: 3, levelUpsTotal: 0, totalPushups: 0, totalKg: 0, sundaySessions: 0, finishHour: 7, daysSinceStart: 3 };
  const got = newBadges(BADGES, ctx, {});
  assert.deepEqual(got.sort(), ['dreierpack', 'erster_schritt', 'fruehaufsteher']);
  assert.deepEqual(newBadges(BADGES, ctx, { erster_schritt: 1, dreierpack: 1, fruehaufsteher: 1 }), []);
});

test('Yoga-Flow: 60 XP, halber Serien-Bonus, als Extra ohne Serien-Bonus', () => {
  assert.equal(sessionXp({ kind: 'yoga', streak: 0 }), 60);
  assert.equal(sessionXp({ kind: 'yoga', streak: 20 }), 110); // 60 + 100/2
  assert.equal(sessionXp({ kind: 'yoga', streak: 20, factor: 1.5 }), 110); // feste Dauer, kein Faktor
  assert.equal(sessionXp({ kind: 'yoga', streak: 20, extra: true }), 60);
  assert.equal(sessionXp({ kind: 'yoga', streak: 0, extra: true, levelUps: 1, badges: 1 }), 60 + 25 + 50);
});
