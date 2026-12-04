import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  workoutIdForDate, normalizeProfile, matchPreset, PRESETS, nextDaysHistory, trainingDaysAt, isRestDay, xpFactor, weekPlan,
} from '../js/logic/profile.js';
import { programInfo, buildWorkout, availableStages, effectiveLevel } from '../js/logic/program.js';
import { computeStreak, hasPerfectWeek, dayStatus } from '../js/logic/streak.js';
import { sessionXp } from '../js/logic/xp.js';
import { defaultLevels, EXERCISE_MAP, OHNE_HANTELN } from '../js/data/exercises.js';
import { WEEK_PLAN, WEEK_PLANS } from '../js/data/workouts.js';
import { addDays } from '../js/logic/dates.js';

const START = '2026-11-30'; // Montag
const week = (w) => programInfo(START, addDays(START, (w - 1) * 7 + 2));
const S = (profil, extra = {}) => ({ profil, ...extra });
const MWF = [0, 2, 4];
const build = (id, profil, w = 2, levels) => buildWorkout(id, { info: week(w), levels: levels || defaultLevels(profil.intensitaet), settings: S(profil) });
const allIds = (style) => [...new Set(Object.values(WEEK_PLANS[style]).flat())];

test('Ohne Profil: täglicher Standardplan wie bisher', () => {
  const ids = Array.from({ length: 7 }, (_, i) => workoutIdForDate(addDays(START, i), START, {}));
  assert.deepEqual(ids, WEEK_PLAN);
  // Programmstart Mittwoch: Tag 1 = Push am Mittwoch
  const wed = '2026-12-02';
  assert.equal(workoutIdForDate(wed, wed, {}), 'push');
  assert.equal(workoutIdForDate(addDays(wed, 6), wed, {}), 'sonntag');
});

test('Altes „Leise Wohnung“ wird zu „Keine Sprünge“', () => {
  assert.equal(normalizeProfile(undefined, { quietMode: true }).keineSpruenge, true);
  assert.equal(normalizeProfile({ keineSpruenge: false }, { quietMode: true }).keineSpruenge, false);
  assert.deepEqual(normalizeProfile({ tage: [1, 1, 9] }).tage, [0, 1, 2, 3, 4, 5, 6]); // zu wenig gültige Tage → täglich
});

test('3 Trainingstage: Ganzkörper A/B/C, sonst Ruhetage', () => {
  const s = S({ tage: MWF });
  const ids = Array.from({ length: 7 }, (_, i) => workoutIdForDate(addDays(START, i), START, s));
  assert.deepEqual(ids, ['gk_a', null, 'gk_b', null, 'gk_c', null, null]);
  assert.equal(isRestDay(s, '2026-12-01'), true);
  assert.equal(isRestDay(s, '2026-12-02'), false);
});

test('Wochenfinale ist der letzte Trainingstag bei 5–7 Tagen, nicht bei 3–4', () => {
  for (const style of ['normal', 'sanft']) {
    for (const n of [5, 6, 7]) assert.ok(WEEK_PLANS[style][n].at(-1).includes('sonntag') || WEEK_PLANS[style][n].at(-1).includes('finale'), `${style} ${n}`);
    for (const n of [3, 4]) assert.ok(!WEEK_PLANS[style][n].some((id) => id === 'sonntag' || id === 'sanft_finale'), `${style} ${n}`);
  }
  const fiveDays = S({ intensitaet: 'sanft', tage: [0, 1, 2, 3, 4] });
  assert.equal(workoutIdForDate('2026-12-04', START, fiveDays), 'sanft_finale');
  assert.equal(weekPlan({ intensitaet: 'fordernd', tage: MWF })[0], 'gk_a');
});

test('Vorlagen sind gültige Profile und werden wiedererkannt', () => {
  for (const p of PRESETS) assert.equal(matchPreset(p.profil)?.id, p.id);
  assert.equal(matchPreset({ ...PRESETS[0].profil, dauer: 'lang' }), null);
  assert.equal(matchPreset({}).id, 'standard'); // Standardprofil = dein bisheriger Plan
});

test('Geänderte Trainingstage gelten erst ab heute', () => {
  const before = S({ tage: [0, 1, 2, 3, 4, 5, 6] });
  const hist = nextDaysHistory(before, MWF, '2026-12-09');
  const after = S({ tage: MWF }, { tageVerlauf: hist });
  assert.deepEqual(trainingDaysAt(after, '2026-12-01'), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(trainingDaysAt(after, '2026-12-09'), MWF);
  assert.equal(isRestDay(after, '2026-12-01'), false); // Dienstag war damals Trainingstag
  // Zurück auf die alten Tage am selben Tag → Verlauf ohne neuen Eintrag
  assert.deepEqual(nextDaysHistory(after, [0, 1, 2, 3, 4, 5, 6], '2026-12-09'), [{ ab: '2000-01-01', tage: [0, 1, 2, 3, 4, 5, 6] }]);
  // Keine Änderung → kein Verlauf
  assert.deepEqual(nextDaysHistory(before, [0, 1, 2, 3, 4, 5, 6], '2026-12-09'), []);
});

test('Serie: Ruhetage sind neutral, der Joker deckt verpasste Trainingstage', () => {
  const s = S({ tage: MWF });
  const rest = (d) => isRestDay(s, d);
  const done = ['2026-11-30', '2026-12-02', '2026-12-04', '2026-12-07', '2026-12-09', '2026-12-11'];
  let r = computeStreak(done, '2026-12-13', undefined, rest);
  assert.equal(r.current, 6);
  assert.equal(r.jokerDays.length, 0);
  assert.equal(hasPerfectWeek(done, '2026-12-13', undefined, rest), true);
  // Mittwoch verpasst → Joker
  r = computeStreak(['2026-11-30', '2026-12-04'], '2026-12-06', undefined, rest);
  assert.equal(r.current, 2);
  assert.deepEqual(r.jokerDays, ['2026-12-02']);
  // Training an einem Ruhetag zählt mit
  r = computeStreak(['2026-11-30', '2026-12-01', '2026-12-02'], '2026-12-02', undefined, rest);
  assert.equal(r.current, 3);
  assert.equal(dayStatus('2026-12-03', '2026-12-02', new Set(), r, rest), 'rest');
});

test('Ohne Hanteln: keine Hantelübungen, keine Gewichte, kein Hantel-Setup', () => {
  for (const inten of ['sanft', 'normal', 'fordernd']) {
    for (const dauer of ['kurz', 'mittel', 'lang']) {
      const profil = { ausruestung: 'keine', intensitaet: inten, dauer };
      for (const id of allIds(inten === 'sanft' ? 'sanft' : 'normal')) {
        const p = build(id, profil);
        for (const step of p.steps) {
          assert.notEqual(step.kind, 'setup', `${id}: Hantel-Setup`);
          if (step.kind !== 'work') continue;
          assert.ok(!OHNE_HANTELN[step.exId], `${id}: ${step.exId} sollte ersetzt sein`);
          assert.ok(!step.load || step.load.kind === 'household', `${id}: ${step.exId} hat Hantelgewicht`);
        }
      }
    }
  }
  const pull = build('pull', { ausruestung: 'keine' });
  assert.ok(pull.steps.some((s) => s.exId === 'tisch_rudern'));
});

test('Stufen je Ausrüstung', () => {
  const ohne = S({ ausruestung: 'keine' });
  const bul = availableStages('bulgarian', ohne);
  assert.ok(bul.every((i) => !/^[GE]\d/.test(EXERCISE_MAP.bulgarian.stufen[i].last)));
  assert.ok(bul.includes(8) && bul.includes(9));
  assert.ok(!availableStages('bulgarian', {}).includes(8)); // nurOhneHanteln
  // Gespeicherte Hantelstufe → nächstleichtere verfügbare Stufe ohne Hanteln
  assert.equal(effectiveLevel('bulgarian', { bulgarian: 5 }, ohne), 2);
  assert.equal(effectiveLevel('bulgarian', { bulgarian: 5 }), 5); // Standard-Hantel-Setup
});

test('Sanft: leichteste Stufen, keine Sprünge, nie bis zum Muskelversagen', () => {
  assert.equal(defaultLevels('sanft').liegestuetze, 0);
  assert.equal(defaultLevels('fordernd').liegestuetze, defaultLevels().liegestuetze + 1);
  const profil = { intensitaet: 'sanft', ausruestung: 'keine' };
  for (const w of [5, 9]) {
    const p = build('sanft_a', profil, w);
    assert.ok(p.sections.every((s) => !s.amrapLastRound));
    assert.ok(p.steps.every((s) => !s.hintTempo));
  }
  assert.equal(build('sanft_a', profil, 5).sections.find((s) => s.id === 'A').rounds, 3); // Aufbau: +1 Runde
  const warm = build('sanft_a', profil).sections[0].items.map((i) => i.name);
  assert.ok(warm.includes('Step-Jacks'));
  const first = build('sanft_a', profil).sections.find((s) => s.id === 'A').items[0];
  assert.equal(first.stageLabel, 'Zum Stuhl (kurz antippen)');
});

test('Fordernd: kürzere Pausen, Muskelversagen ab Woche 2, Finisher', () => {
  const normal = build('push', {}, 2);
  const hard = build('push', { intensitaet: 'fordernd' }, 2);
  const A = (p) => p.sections.find((s) => s.id === 'A');
  assert.equal(A(normal).amrapLastRound, false);
  assert.equal(A(hard).amrapLastRound, true);
  assert.ok(A(hard).roundRest < A(normal).roundRest);
  assert.ok(hard.sections.some((s) => s.id === 'F'));
  assert.ok(!build('push', { intensitaet: 'fordernd', dauer: 'kurz' }, 2).sections.some((s) => s.id === 'F'));
  assert.ok(!build('mobility', { intensitaet: 'fordernd' }, 2).sections.some((s) => s.id === 'F'));
  assert.equal(A(build('push', { intensitaet: 'fordernd' }, 1)).amrapLastRound, false); // Einstiegswoche
  assert.equal(A(build('push', { intensitaet: 'fordernd' }, 4)).amrapLastRound, false); // leichte Woche
});

test('Dauer: 5–10 Min bleibt kurz, 25–35 Min ist länger als mittel', () => {
  for (const inten of ['sanft', 'normal', 'fordernd']) {
    for (const aus of ['hanteln', 'keine']) {
      for (const id of allIds(inten === 'sanft' ? 'sanft' : 'normal')) {
        for (const w of [1, 2, 5, 9]) {
          const kurz = build(id, { intensitaet: inten, ausruestung: aus, dauer: 'kurz' }, w);
          const mittel = build(id, { intensitaet: inten, ausruestung: aus, dauer: 'mittel' }, w);
          const lang = build(id, { intensitaet: inten, ausruestung: aus, dauer: 'lang' }, w);
          const max = kurz.sunday ? 22 : 14;
          assert.ok(kurz.estimatedSec / 60 <= max, `${inten}/${aus}/${id}/W${w}: kurz ${Math.round(kurz.estimatedSec / 60)} Min`);
          assert.ok(kurz.estimatedSec < mittel.estimatedSec && mittel.estimatedSec < lang.estimatedSec, `${inten}/${aus}/${id}/W${w}`);
        }
      }
    }
  }
  // Rettungsring bleibt immer gleich
  assert.equal(build('rettungsring', { dauer: 'kurz' }).estimatedSec, build('rettungsring', { dauer: 'lang' }).estimatedSec);
});

test('Standardprofil ändert deinen bisherigen Plan nicht', () => {
  for (const id of WEEK_PLAN) {
    for (const w of [1, 5, 8, 9]) {
      const a = buildWorkout(id, { info: week(w), levels: defaultLevels(), settings: {} });
      const b = buildWorkout(id, { info: week(w), levels: defaultLevels(), settings: S(normalizeProfile({})) });
      assert.equal(a.estimatedSec, b.estimatedSec);
      assert.deepEqual(a.steps.map((s) => s.exId || s.kind), b.steps.map((s) => s.exId || s.kind));
    }
  }
});

test('XP nach Dauer', () => {
  assert.equal(xpFactor({ dauer: 'kurz' }), 0.5);
  assert.equal(sessionXp({ kind: 'normal', streak: 0, factor: 0.5 }), 50);
  assert.equal(sessionXp({ kind: 'sunday', streak: 0, factor: 1.5 }), 300);
  assert.equal(sessionXp({ kind: 'rescue', streak: 0, factor: 0.5 }), 50); // Rettungsring immer gleich
  assert.equal(sessionXp({ kind: 'normal', streak: 1 }), 105);
});
