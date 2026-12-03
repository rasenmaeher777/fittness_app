import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateReps, evaluateFeedback, pushHistory, groupRepSets } from '../js/logic/progression.js';

const target = [8, 12];

test('Aufstieg nur, wenn alle Sätze die Obergrenze erreichen', () => {
  assert.equal(evaluateReps({ current: { level: 2, reps: [12, 12, 12] }, target }).levelUp, true);
  assert.equal(evaluateReps({ current: { level: 2, reps: [13, 12, 14] }, target }).levelUp, true);
  assert.equal(evaluateReps({ current: { level: 2, reps: [12, 12, 11] }, target }).levelUp, false);
  assert.equal(evaluateReps({ current: { level: 2, reps: [] }, target }).levelUp, false);
  assert.equal(evaluateReps({ current: { level: 2, reps: [12, 12] }, target, canGoUp: false }).levelUp, false);
});

test('Abstiegs-Vorschlag erst nach 2 schwachen Einheiten in Folge', () => {
  const weak = { date: '2026-12-01', level: 3, reps: [6, 8, 8] };
  assert.equal(evaluateReps({ history: [], current: { level: 3, reps: [6, 7, 7] }, target }).suggestDown, false);
  assert.equal(evaluateReps({ history: [weak], current: { level: 3, reps: [7, 9, 9] }, target }).suggestDown, true);
  // Erster Satz okay → kein Vorschlag
  assert.equal(evaluateReps({ history: [weak], current: { level: 3, reps: [8, 6, 6] }, target }).suggestDown, false);
  // Vorherige Einheit auf anderer Stufe → kein Vorschlag
  assert.equal(evaluateReps({ history: [{ ...weak, level: 2 }], current: { level: 3, reps: [6, 6, 6] }, target }).suggestDown, false);
  // Dazwischen eine gute Einheit → kein Vorschlag
  const good = { date: '2026-12-03', level: 3, reps: [10, 9, 9] };
  assert.equal(evaluateReps({ history: [weak, good], current: { level: 3, reps: [6, 6, 6] }, target }).suggestDown, false);
});

test('Feedback-Logik für Zeitübungen und Zirkel', () => {
  assert.deepEqual(evaluateFeedback({ current: { level: 1, feedback: 'easy' } }), { levelUp: true, suggestDown: false });
  assert.deepEqual(evaluateFeedback({ current: { level: 1, feedback: 'ok' } }), { levelUp: false, suggestDown: false });
  assert.deepEqual(evaluateFeedback({ current: { level: 1, feedback: 'hard' } }), { levelUp: false, suggestDown: false });
  const prevHard = { level: 1, feedback: 'hard' };
  assert.deepEqual(evaluateFeedback({ history: [prevHard], current: { level: 1, feedback: 'hard' } }), { levelUp: false, suggestDown: true });
  assert.equal(evaluateFeedback({ history: [{ level: 1, feedback: 'ok' }], current: { level: 1, feedback: 'hard' } }).suggestDown, false);
  assert.equal(evaluateFeedback({ current: { level: 4, feedback: 'easy' }, canGoUp: false }).levelUp, false);
});

test('Verlauf behält maximal 5 Einträge', () => {
  let h = [];
  for (let i = 0; i < 8; i++) h = pushHistory(h, { i });
  assert.equal(h.length, 5);
  assert.equal(h[0].i, 3);
});

test('Sätze werden pro Übung gruppiert', () => {
  const g = groupRepSets([
    { exerciseId: 'a', level: 1, target: [8, 12], reps: 10 },
    { exerciseId: 'b', level: 0, target: [10, 15], reps: 12 },
    { exerciseId: 'a', level: 1, target: [8, 12], reps: 9 },
    { exerciseId: 'c', level: 0, target: 40, seconds: 40 },
  ]);
  assert.equal(g.length, 2);
  assert.deepEqual(g[0].reps, [10, 9]);
});
