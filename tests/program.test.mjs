import { test } from 'node:test';
import assert from 'node:assert/strict';
import { programInfo, workoutIdForDate, buildWorkout, workSteps, stageLabel, availableStages, stepStage } from '../js/logic/program.js';
import { defaultLevels } from '../js/data/exercises.js';
import { addDays } from '../js/logic/dates.js';

const START = '2026-11-30'; // Montag
const infoForWeek = (w) => programInfo(START, addDays(START, (w - 1) * 7 + 2));
const ctx = (w, extra = {}) => ({ info: infoForWeek(w), levels: defaultLevels(), settings: {}, ...extra });
const block = (plan, id) => plan.sections.find((s) => s.kind === 'block' && s.id === id);

test('Woche, Zyklus und Phase aus programStart', () => {
  let i = programInfo(START, START);
  assert.equal(i.weekIndex, 1); assert.equal(i.cycle, 1); assert.equal(i.phase.id, 'fundament'); assert.equal(i.intro, true);
  i = programInfo(START, addDays(START, 6));
  assert.equal(i.weekIndex, 1);
  i = programInfo(START, addDays(START, 7));
  assert.equal(i.weekIndex, 2); assert.equal(i.intro, false);
  i = programInfo(START, addDays(START, 7 * 4));
  assert.equal(i.weekInCycle, 5); assert.equal(i.phase.id, 'aufbau');
  i = programInfo(START, addDays(START, 7 * 8));
  assert.equal(i.weekInCycle, 9); assert.equal(i.phase.id, 'intensitaet');
  i = programInfo(START, addDays(START, 7 * 12));
  assert.equal(i.weekIndex, 13); assert.equal(i.weekInCycle, 1); assert.equal(i.cycle, 2); assert.equal(i.intro, false);
});

test('Leichte Wochen 4, 8, 12', () => {
  for (const w of [4, 8, 12, 16]) assert.equal(infoForWeek(w).deload, true, `Woche ${w}`);
  for (const w of [1, 3, 5, 9, 11]) assert.equal(infoForWeek(w).deload, false, `Woche ${w}`);
});

test('Workout des Tages je Wochentag', () => {
  const ids = Array.from({ length: 7 }, (_, i) => workoutIdForDate(addDays(START, i)));
  assert.deepEqual(ids, ['push', 'beine', 'mobility', 'pull', 'beine_rumpf', 'pump', 'sonntag']);
});

test('Einstiegswoche: Pausen +15 s, kein Muskelversagen', () => {
  const p = buildWorkout('push', ctx(1));
  assert.equal(block(p, 'A').rest, 45);
  assert.equal(block(p, 'A').roundRest, 75);
  assert.equal(block(p, 'A').amrapLastRound, false);
  assert.ok(p.notes.includes('Technik vor Tempo'));
  const p2 = buildWorkout('push', ctx(2));
  assert.equal(block(p2, 'A').rest, 30);
});

test('Aufbau: Block A +1 Runde und letzter Satz bis kurz vor Muskelversagen', () => {
  const p = buildWorkout('push', ctx(5));
  assert.equal(block(p, 'A').rounds, 4);
  assert.equal(block(p, 'B').rounds, 2);
  assert.equal(block(p, 'A').amrapLastRound, true);
  const amrap = p.steps.filter((s) => s.amrap);
  assert.equal(amrap.length, 2); // Liegestütze + Schulterdrücken in Runde 4
  assert.ok(amrap.every((s) => s.round === 4));
  // Samstag hat keine Block-A-Regel
  assert.equal(block(buildWorkout('pump', ctx(5)), 'Z').rounds, 3);
});

test('Intensität: Pausen −15 s (mind. 30 s) und Tempo-Hinweis', () => {
  const p = buildWorkout('push', ctx(9));
  assert.equal(block(p, 'A').rounds, 4);
  assert.equal(block(p, 'A').rest, 30); // 30 bleibt 30
  assert.equal(block(p, 'A').roundRest, 45); // 60 → 45
  assert.equal(block(p, 'C').rest, 30); // 45 → 30
  const b = buildWorkout('beine', ctx(9));
  assert.equal(block(b, 'C').rest, 15); // kurze Zirkelpausen bleiben
  const seitheben = block(p, 'C').items[0];
  assert.equal(seitheben.hintTempo, '3 s absenken');
  const pushups = block(p, 'A').items[0]; // Startstufe ist schon eine Tempo-Stufe
  assert.equal(pushups.hintTempo, null);
});

test('Leichte Woche überschreibt: −1 Runde, Block A mind. 2, kein Muskelversagen', () => {
  const p = buildWorkout('push', ctx(8));
  assert.equal(block(p, 'A').rounds, 2);
  assert.equal(block(p, 'B').rounds, 1);
  assert.equal(block(p, 'C').rounds, 1);
  assert.equal(block(p, 'A').amrapLastRound, false);
  assert.ok(p.notes.some((n) => n.startsWith('Erholung')));
  assert.equal(block(buildWorkout('pump', ctx(12)), 'Z').rounds, 2);
});

test('Hantel-Setup nur zwischen Blöcken, mit richtigem Text', () => {
  const p = buildWorkout('push', ctx(2));
  const setups = p.steps.filter((s) => s.kind === 'setup');
  assert.equal(setups[0].text, 'Beide Hanteln: 5,6 kg — pro Seite keine Scheiben'.replace(' — pro Seite keine Scheiben', ' — leere Stange'));
  assert.equal(setups[1].text, 'Beide Hanteln: 10,6 kg — pro Seite 2,5 kg');
  // Innerhalb eines Blocks kein Setup: zwischen zwei Work-Schritten desselben Blocks liegen nur Pausen
  let lastBlock = null;
  for (const s of p.steps) {
    if (s.kind === 'work') lastBlock = s.blockId;
    if (s.kind === 'setup') assert.notEqual(lastBlock, p.steps[p.steps.indexOf(s) + 1].blockId);
  }
});

test('Dauerschätzung liegt im erwarteten Bereich', () => {
  const mins = (id) => buildWorkout(id, ctx(2)).estimatedSec / 60;
  for (const id of ['push', 'beine', 'pull', 'beine_rumpf', 'pump']) {
    const m = mins(id);
    // Formel aus der Spezifikation (Wdh. × 3 s + 5 s, Tempo × 5 s) – ergibt 20–32 Min.
    assert.ok(m > 15 && m < 33, `${id}: ${m.toFixed(1)} min`);
  }
  assert.ok(mins('mobility') > 10 && mins('mobility') < 18);
  assert.ok(mins('sonntag') > 35 && mins('sonntag') < 55);
  const r = mins('rettungsring');
  assert.ok(r > 7 && r < 9.5, `rettungsring ${r}`);
});

test('Samstags-Zirkel nutzt das gemeinsame Zirkel-Gewicht ohne Eingaben', () => {
  const p = buildWorkout('pump', ctx(2));
  const z = block(p, 'Z');
  assert.ok(z.items.every((i) => i.mode === 'time' && i.sec === 40 && !i.input));
  const curls = z.items.find((i) => i.exId === 'bizeps_curls');
  assert.equal(curls.load.kg, 8.0); // zirkel_gewicht Start G1
  assert.deepEqual(p.feedback, ['enge_liegestuetze', 'pike_liegestuetze', 'zirkel_gewicht']);
});

test('Leise Wohnung ersetzt Sprungübungen', () => {
  const p = buildWorkout('push', { ...ctx(2), quietMode: true });
  const names = p.sections[0].items.map((i) => i.name);
  assert.ok(names.includes('Step-Jacks'));
  assert.ok(!names.includes('Hampelmänner'));
});

test('Stufen-Bezeichnungen und verfügbare Stufen', () => {
  assert.equal(stageLabel('liegestuetze', 1), 'Tempo · 3 s absenken');
  assert.equal(stageLabel('schulterdruecken', 2), '2× 10,6 kg');
  assert.equal(stageLabel('rudern_einarmig', 4), '15,6 kg');
  const s = { barWeight: 5.6, plates: { '2.5': 4, '1.2': 4 }, maxPlatesPerSide: 2 };
  // E5/E6 fallen bei max. 2 Scheiben weg, Technikstufen bleiben
  assert.deepEqual(availableStages('rudern_einarmig', s), [0, 1, 2, 3, 4, 7, 8]);
  assert.equal(stepStage('rudern_einarmig', 4, +1, s), 7);
});

test('Rettungsring: feste Varianten, keine Progression', () => {
  const p = buildWorkout('rettungsring', ctx(9));
  assert.equal(p.noProgression, true);
  assert.equal(p.feedback.length, 0);
  assert.ok(workSteps(p.steps).every((s) => !s.progression && s.mode === 'time'));
});

test('Plan beginnt am Starttag statt am Montag', () => {
  const wed = '2026-12-02'; // Mittwoch
  assert.equal(workoutIdForDate(wed, wed), 'push');
  assert.equal(workoutIdForDate(addDays(wed, 1), wed), 'beine');
  assert.equal(workoutIdForDate(addDays(wed, 6), wed), 'sonntag'); // Wochenfinale an Tag 7 (Dienstag)
  assert.equal(workoutIdForDate(addDays(wed, 7), wed), 'push');
  assert.equal(workoutIdForDate(addDays(wed, -1), wed), 'sonntag');
  // Bestehende Profile mit Montag als Start: unverändert
  assert.equal(workoutIdForDate('2026-12-07', START), workoutIdForDate('2026-12-07'));
  assert.equal(workoutIdForDate('2026-12-07'), 'push');
});

test('Yoga-Flow: fest ca. 20 Min, ohne Stufenänderung, unabhängig vom Profil', () => {
  const p = buildWorkout('yoga', ctx(5));
  assert.equal(p.kind, 'yoga');
  assert.equal(p.noProgression, true);
  assert.deepEqual(p.feedback, []);
  assert.deepEqual(p.notes, []);
  const min = p.estimatedSec / 60;
  assert.ok(min >= 18 && min <= 23, `Dauer ${min.toFixed(1)} Min`);
  assert.ok(workSteps(p.steps).every((s) => s.mode === 'time' && !s.progression));
  // Kraft-Flow: 2 Runden, Pro-Seite-Haltungen bleiben pro Seite
  const k = block(p, 'K');
  assert.equal(k.rounds, 2);
  assert.equal(k.items.find((it) => it.exId === 'krieger_2').perSide, true);
  assert.equal(k.items.find((it) => it.exId === 'stuhlhaltung').perSide, false);
  // Dauer, Intensität und Phase ändern nichts
  for (const profil of [{ dauer: 'kurz' }, { dauer: 'lang' }, { intensitaet: 'fordernd' }, { ausruestung: 'keine' }]) {
    const q = buildWorkout('yoga', { ...ctx(10), settings: { profil } });
    assert.equal(q.estimatedSec, p.estimatedSec, JSON.stringify(profil));
  }
});
