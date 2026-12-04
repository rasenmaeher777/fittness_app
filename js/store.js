// App-Zustand und Abläufe (Workout abschließen, Feedback, Einstellungen).
// Die reine Logik steckt in js/logic/*, hier wird sie mit den Daten verbunden.

import { todayId, zonedParts, addDays, diffDays, weekStartOf } from './logic/dates.js';
import { programInfo, workoutIdForDate, buildWorkout, stepStage, effectiveLevel } from './logic/program.js';
import { profileFromSettings, normalizeProfile, isRestDay as restDayFor, nextDaysHistory, xpFactor } from './logic/profile.js';
import { computeStreak, hasPerfectWeek } from './logic/streak.js';
import { evaluateReps, evaluateFeedback, pushHistory, groupRepSets } from './logic/progression.js';
import { sessionXp, levelInfo, newBadges, XP_LEVEL_UP } from './logic/xp.js';
import { defaultLevels, EXERCISE_MAP } from './data/exercises.js';
import { BADGES } from './data/badges.js';
import { storage } from './util.js';
import { makeDemoData } from './demo.js';

export const APP_VERSION = '1.2.0';

export const DEFAULT_SETTINGS = Object.freeze({
  barWeight: 5.6,
  plates: { '2.5': 4, '1.2': 4 },
  maxPlatesPerSide: 4,
  reminderFirst: '18:00',
  reminderSecond: '21:00',
  remindersEnabled: false,
  timezone: 'Europe/Berlin',
  sound: true,
  tempoClicks: false,
  customName: '', // eigener Anzeigename; leer = Name aus dem Google-Konto
});

export const NAME_MAX = 40;

const EMPTY_STATS = {
  xp: 0, level: 1, currentStreak: 0, longestStreak: 0, lastWorkoutDate: '', jokerUsedThisWeek: false,
  totalWorkouts: 0, totalMinutes: 0, totalPushups: 0, totalKg: 0, levelUpsTotal: 0, sundaySessions: 0,
};

const PUSHUP_IDS = new Set(['liegestuetze', 'enge_liegestuetze', 'pike_liegestuetze']);
const HISTORY_DAYS = 400;

export const state = {
  mode: null, // 'firebase' | 'local'
  user: null,
  db: null,
  profile: null,
  realSessions: [],
  realBodyweight: [],
  demo: false,
  today: null,
  info: null,
  streak: null,
};

export const listeners = new Set();
export function emit() { for (const l of listeners) l(); }

// ---------- Ableitungen ----------
export function settings() {
  return { ...DEFAULT_SETTINGS, ...(state.profile?.settings || {}), plates: { ...DEFAULT_SETTINGS.plates, ...(state.profile?.settings?.plates || {}) } };
}
/** Name aus dem Google-Konto (bzw. beim Onboarding gespeichert). */
export function accountName() {
  return (state.user?.displayName || state.profile?.displayName || '').trim();
}
/** Angezeigter Name: eigener Name aus den Einstellungen, sonst der Kontoname. */
export function displayName() {
  return (settings().customName || '').trim() || accountName();
}
export function tz() { return settings().timezone || 'Europe/Berlin'; }
/** Workout-Profil (Ausrüstung, Intensität, Dauer, Trainingstage, keine Sprünge). */
export function workoutProfile() { return profileFromSettings(settings()); }
/** Ist das ein geplanter Ruhetag? */
export function isRestDay(id) { return restDayFor(settings(), id); }
export function levels() { return { ...defaultLevels(workoutProfile().intensitaet), ...(state.profile?.levels || {}) }; }
/** Erster Tag einer Programmwoche (am Wochentag des Programmstarts ausgerichtet). */
export function weekStart() {
  const anchor = state.profile?.programStart || null;
  return (id) => weekStartOf(id, anchor);
}
export function stats() { return { ...EMPTY_STATS, ...(state.profile?.stats || {}) }; }
export function sessions() {
  if (state.demo) return demoData().sessions;
  return state.realSessions;
}
export function bodyweight() {
  if (state.demo) return demoData().bodyweight;
  return state.realBodyweight;
}

let demoCache = null;
function demoData() {
  if (!demoCache) demoCache = makeDemoData(state.today, levels(), state.profile?.programStart, settings());
  return demoCache;
}
export function setDemo(on) {
  state.demo = !!on;
  demoCache = null;
  storage.set('momentum.demo', state.demo);
  recompute();
  emit();
}

export function doneDates() {
  return new Set(sessions().filter((s) => s.completed).map((s) => s.date));
}

export function recompute() {
  state.today = todayId(tz());
  state.info = programInfo(state.profile?.programStart || state.today, state.today);
  state.streak = computeStreak(doneDates(), state.today, weekStart(), isRestDay);
}

/** Workout für heute (getauscht oder laut Plan) oder null an einem Ruhetag. */
export function todaysWorkoutId() {
  const swap = storage.get('momentum.swap');
  if (swap && swap.date === state.today && swap.workoutId) return swap.workoutId;
  return workoutIdForDate(state.today, state.profile?.programStart, settings());
}
/** Workout eines Tages laut Plan oder null (Ruhetag). */
export function workoutIdOn(dateId) {
  return workoutIdForDate(dateId, state.profile?.programStart, settings());
}
export function setSwap(workoutId) {
  storage.set('momentum.swap', { date: state.today, workoutId });
  emit();
}

export function planFor(workoutId, dateId = state.today) {
  const info = programInfo(state.profile?.programStart || dateId, dateId);
  return buildWorkout(workoutId, { info, levels: levels(), settings: settings() });
}

export function todaySessions() {
  return sessions().filter((s) => s.date === state.today && s.completed);
}
/** Ist das heutige Plan-Workout erledigt? Yoga allein zählt dafür nicht (nur für die Serie). */
export function planDoneToday() {
  return todaySessions().some((s) => s.kind !== 'yoga');
}

export function levelSummary() {
  return levelInfo(stats().xp);
}

export function lastEntry(exId) {
  const h = state.profile?.exerciseHistory?.[exId];
  return h && h.length ? h[h.length - 1] : null;
}

// ---------- Laden ----------
export async function loadAll() {
  state.profile = await state.db.getProfile();
  state.demo = !!storage.get('momentum.demo', false);
  const from = addDays(todayId(tz()), -HISTORY_DAYS);
  const start = state.profile?.programStart && state.profile.programStart > from ? state.profile.programStart : from;
  const [ss, bw] = await Promise.all([
    state.profile ? state.db.listSessions(addDays(start, -7)) : [],
    state.profile ? state.db.listBodyweight() : [],
  ]);
  state.realSessions = ss;
  state.realBodyweight = bw;
  recompute();
}

/** Serien-Kennzahlen im Profil aktualisieren (liest auch die GitHub Action). */
export async function syncStats() {
  if (!state.profile || state.demo) return;
  const st = stats();
  const s = state.streak;
  const lastWorkoutDate = [...doneDates()].sort().pop() || '';
  const next = {
    currentStreak: s.current,
    longestStreak: Math.max(st.longestStreak || 0, s.longest),
    lastWorkoutDate,
    jokerUsedThisWeek: s.jokerUsedThisWeek,
  };
  const changed = Object.keys(next).some((k) => st[k] !== next[k]);
  if (!changed) return;
  state.profile.stats = { ...st, ...next };
  await state.db.saveProfile({ stats: next });
}

// ---------- Onboarding ----------
export async function finishOnboarding({ settings: s, levels: lv }) {
  const today = todayId(s.timezone || 'Europe/Berlin');
  const data = {
    displayName: (state.user?.displayName || '').slice(0, 100),
    programStart: today, // Plan beginnt am Tag, an dem du loslegst
    onboardingDone: true,
    settings: { ...DEFAULT_SETTINGS, ...s },
    stats: { ...EMPTY_STATS },
    levels: lv,
    exerciseHistory: {},
    badges: {},
  };
  await state.db.createProfile(data);
  state.profile = { ...(state.profile || {}), ...data };
  recompute();
  emit();
}

export async function saveSettings(partial) {
  const next = { ...settings(), ...partial };
  state.profile.settings = next;
  await state.db.saveProfile({ settings: partial });
  demoCache = null;
  recompute();
  emit();
}

/**
 * Workout-Profil speichern. Geänderte Trainingstage gelten ab heute (frühere Wochen behalten
 * ihre Tage für Serie und Kalender). Stufen, XP und Verlauf bleiben; restart = Programm neu starten.
 */
export async function saveWorkoutProfile(profil, { restart = false } = {}) {
  const p = normalizeProfile(profil);
  const cur = settings();
  const today = todayId(tz());
  const tageVerlauf = nextDaysHistory(cur, p.tage, today);
  const partial = { profil: p, tageVerlauf };
  state.profile.settings = { ...cur, ...partial };
  await state.db.saveProfile({ settings: partial });
  storage.remove('momentum.swap');
  demoCache = null;
  if (restart) await restartProgram();
  else { recompute(); emit(); }
}

/** Eigenen Anzeigenamen speichern. Leerer Text = wieder den Kontonamen verwenden. */
export async function saveDisplayName(name) {
  const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  await saveSettings({ customName: clean });
  return clean;
}

/** Plan ab heute neu beginnen (Tag 1, Woche 1). Stufen, XP und Verlauf bleiben. */
export async function restartProgram() {
  const today = todayId(tz());
  state.profile.programStart = today;
  await state.db.saveProfile({ programStart: today });
  storage.remove('momentum.swap');
  demoCache = null;
  recompute();
  emit();
}

/** Löscht Profil, Workouts und Körpergewicht. Danach startet das Onboarding neu. */
export async function resetAllData() {
  await state.db.resetAll();
  for (const k of ['momentum.swap', 'momentum.bwAsk', 'momentum.player.v1', 'momentum.progressEx', 'momentum.demo']) storage.remove(k);
  state.profile = null;
  state.realSessions = [];
  state.realBodyweight = [];
  state.demo = false;
  demoCache = null;
  recompute();
}

export async function setLevel(exId, idx) {
  state.profile.levels = { ...(state.profile.levels || {}), [exId]: idx };
  await state.db.saveProfile({ levels: { [exId]: idx } });
  emit();
}

export async function saveBodyweight(date, kg) {
  await state.db.setBodyweight(date, kg);
  const rest = state.realBodyweight.filter((b) => b.date !== date);
  state.realBodyweight = [...rest, { date, kg }].sort((a, b) => (a.date < b.date ? -1 : 1));
  emit();
}

// ---------- Workout abschließen ----------

/**
 * run = { plan, date, startedAt, finishedAt, results: {stepIndex: {reps|seconds|skipped}}, completed }
 */
export async function completeWorkout(run) {
  const { plan } = run;
  const s = settings();
  const date = run.date;
  // Yoga ist ein optionales Extra: Es zählt für die Serie, macht ein später am Tag
  // absolviertes Plan-Workout aber nicht zum Bonus.
  const isYoga = plan.kind === 'yoga';
  const doneThatDay = sessions().filter((x) => x.date === date && x.completed);
  const alreadyDone = isYoga ? doneThatDay.length > 0 : doneThatDay.some((x) => x.kind !== 'yoga');
  let kind = plan.kind;
  if (run.completed && alreadyDone && !isYoga) kind = 'bonus';

  // Sätze sammeln (nur Hauptblöcke)
  const sets = [];
  plan.steps.forEach((step, i) => {
    if (step.kind !== 'work' || step.section !== 'block') return;
    const r = run.results[i];
    if (!r || r.skipped) return;
    const load = step.load;
    const weightKg = load && load.totalKg ? load.totalKg : undefined;
    const set = {
      exerciseId: step.exId,
      block: step.blockId,
      round: step.round,
      level: step.stageIdx ?? undefined,
      load: load ? (load.code || load.key || load.kind) : undefined,
      weightKg,
      target: step.mode === 'reps' ? step.target : step.sec,
      side: step.perSide ? 'je Seite' : undefined,
    };
    if (typeof r.reps === 'number') set.reps = r.reps;
    if (typeof r.seconds === 'number') set.seconds = Math.round(r.seconds);
    if (step.progression && step.mode === 'reps' && step.input) set.prog = true;
    sets.push(set);
  });

  const durationSec = Math.min(14400, Math.max(0, Math.round((run.finishedAt - run.startedAt) / 1000)));
  const profile = state.profile;
  const lv = levels();
  const hist = { ...(profile.exerciseHistory || {}) };
  const levelUps = [];
  const downSuggestions = [];
  const changedLevels = {};
  const changedHist = {};

  if (run.completed && !plan.noProgression) {
    for (const g of groupRepSets(sets.filter((x) => x.prog))) {
      const ex = g.exerciseId;
      const level = effectiveLevel(ex, lv, s);
      if (g.level !== level) continue; // Stufe wurde zwischendurch geändert
      const next = stepStage(ex, level, +1, s);
      const res = evaluateReps({ history: hist[ex] || [], current: { level, reps: g.reps }, target: g.target, canGoUp: next != null });
      hist[ex] = pushHistory(hist[ex], { date, level, reps: g.reps });
      changedHist[ex] = hist[ex];
      if (res.levelUp) {
        changedLevels[ex] = next;
        levelUps.push(ex);
      } else if (res.suggestDown) {
        downSuggestions.push(ex);
      }
    }
  }
  // "Letztes Mal" auch ohne Abschluss merken? Nein – nur vollständige Einheiten zählen.
  for (const x of sets) delete x.prog;

  // Serie nach diesem Workout
  const doneAfter = doneDates();
  if (run.completed) doneAfter.add(date);
  const streakAfter = computeStreak(doneAfter, state.today, weekStart(), isRestDay);

  const st = stats();
  const pushups = sets.filter((x) => PUSHUP_IDS.has(x.exerciseId) && x.reps).reduce((a, x) => a + x.reps * (x.side ? 2 : 1), 0);
  const kg = sets.filter((x) => x.reps && x.weightKg).reduce((a, x) => a + x.reps * x.weightKg * (x.side ? 2 : 1), 0);
  const newStats = { ...st };
  if (run.completed) {
    newStats.totalWorkouts += 1;
    newStats.totalMinutes += Math.round(durationSec / 60);
    newStats.totalPushups += pushups;
    newStats.totalKg = Math.round(newStats.totalKg + kg);
    newStats.levelUpsTotal += levelUps.length;
    if (kind === 'sunday') newStats.sundaySessions += 1;
    newStats.currentStreak = streakAfter.current;
    newStats.longestStreak = Math.max(st.longestStreak, streakAfter.longest);
    newStats.lastWorkoutDate = date;
    newStats.jokerUsedThisWeek = streakAfter.jokerUsedThisWeek;
  }

  // Abzeichen
  let earned = [];
  if (run.completed) {
    const ctx = {
      totalWorkouts: newStats.totalWorkouts,
      currentStreak: streakAfter.current,
      longestStreak: newStats.longestStreak,
      perfectWeek: hasPerfectWeek(doneAfter, state.today, weekStart(), isRestDay),
      sundaySessions: newStats.sundaySessions,
      levelUpsTotal: newStats.levelUpsTotal,
      totalPushups: newStats.totalPushups,
      totalKg: newStats.totalKg,
      finishHour: zonedParts(new Date(run.finishedAt), s.timezone).hour,
      comeback: streakAfter.breaks > 0 && streakAfter.current >= 7,
      rescueUsed: plan.id === 'rettungsring',
      daysSinceStart: profile.programStart ? diffDays(state.today, profile.programStart) : 0,
    };
    earned = newBadges(BADGES, ctx, profile.badges || {});
  }

  const xp = run.completed ? sessionXp({ kind, streak: streakAfter.current, levelUps: levelUps.length, badges: earned.length, factor: xpFactor(workoutProfile()), extra: isYoga && alreadyDone }) : 0;
  const before = levelInfo(st.xp);
  newStats.xp = st.xp + xp;
  const after = levelInfo(newStats.xp);
  newStats.level = after.level;

  const session = {
    date,
    workoutId: plan.id,
    kind,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt,
    durationSec,
    completed: !!run.completed,
    sets,
    feedback: {},
    xpEarned: xp,
    levelUps,
  };

  const now = Date.now();
  const badgeMap = {};
  for (const b of earned) badgeMap[b] = now;

  let sessionId = null;
  if (!state.demo) {
    sessionId = await state.db.addSession(session);
    await state.db.saveProfile({
      stats: newStats,
      levels: changedLevels,
      exerciseHistory: changedHist,
      badges: badgeMap,
    });
    state.realSessions = [...state.realSessions, { ...session, id: sessionId }];
  }
  profile.stats = newStats;
  profile.levels = { ...(profile.levels || {}), ...changedLevels };
  profile.exerciseHistory = hist;
  profile.badges = { ...(profile.badges || {}), ...badgeMap };
  recompute();
  emit();

  return {
    sessionId, session, kind, xp, before, after, levelUps, downSuggestions, badges: earned,
    streak: streakAfter.current, pushups, kg, sets,
    reps: sets.reduce((a, x) => a + (x.reps || 0) * (x.side ? 2 : 1), 0),
    setCount: sets.length,
  };
}

/** Feedback "easy"|"ok"|"hard" für eine Zeitübung bzw. das Zirkel-Gewicht. */
export async function applyFeedback(sessionId, exId, value, sessionFeedback) {
  const s = settings();
  const level = effectiveLevel(exId, levels(), s);
  const hist = state.profile.exerciseHistory?.[exId] || [];
  const next = stepStage(exId, level, +1, s);
  const res = evaluateFeedback({ history: hist, current: { level, feedback: value }, canGoUp: next != null });
  const newHist = pushHistory(hist, { date: state.today, level, feedback: value });
  const patch = { exerciseHistory: { [exId]: newHist } };
  state.profile.exerciseHistory = { ...(state.profile.exerciseHistory || {}), [exId]: newHist };
  if (res.levelUp) {
    const st = stats();
    st.xp += XP_LEVEL_UP;
    st.level = levelInfo(st.xp).level;
    st.levelUpsTotal += 1;
    state.profile.stats = st;
    state.profile.levels = { ...(state.profile.levels || {}), [exId]: next };
    patch.levels = { [exId]: next };
    patch.stats = { xp: st.xp, level: st.level, levelUpsTotal: st.levelUpsTotal };
  }
  if (!state.demo) {
    await state.db.saveProfile(patch);
    if (sessionId) {
      sessionFeedback[exId] = value;
      await state.db.updateSession(sessionId, { feedback: { ...sessionFeedback } });
    }
  }
  emit();
  return { ...res, newLevel: res.levelUp ? next : level, exercise: EXERCISE_MAP[exId] };
}

export async function acceptLevelDown(exId) {
  const lv = effectiveLevel(exId, levels(), settings());
  const prev = stepStage(exId, lv, -1, settings());
  if (prev == null) return null;
  await setLevel(exId, prev);
  return prev;
}

export async function awardBadgeCheckOnStart() {
  // Abzeichen, die auch ohne neues Workout fällig werden können (z. B. Zyklus geschafft).
  if (!state.profile || state.demo) return [];
  const st = stats();
  const ctx = {
    totalWorkouts: st.totalWorkouts, currentStreak: state.streak.current, longestStreak: Math.max(st.longestStreak, state.streak.longest),
    perfectWeek: hasPerfectWeek(doneDates(), state.today, weekStart(), isRestDay), sundaySessions: st.sundaySessions, levelUpsTotal: st.levelUpsTotal,
    totalPushups: st.totalPushups, totalKg: st.totalKg, finishHour: null,
    comeback: state.streak.breaks > 0 && state.streak.current >= 7, rescueUsed: false,
    daysSinceStart: state.profile.programStart ? diffDays(state.today, state.profile.programStart) : 0,
  };
  // Zyklus-Abzeichen erst nach mindestens einem Workout
  if (!st.totalWorkouts) return [];
  const got = newBadges(BADGES, ctx, state.profile.badges || {});
  if (!got.length) return [];
  const now = Date.now();
  const map = Object.fromEntries(got.map((b) => [b, now]));
  st.xp += 50 * got.length;
  st.level = levelInfo(st.xp).level;
  state.profile.badges = { ...(state.profile.badges || {}), ...map };
  state.profile.stats = st;
  await state.db.saveProfile({ badges: map, stats: { xp: st.xp, level: st.level } });
  return got;
}
