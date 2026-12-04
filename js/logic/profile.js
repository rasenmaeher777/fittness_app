// Workout-Profil (rein): Ausrüstung, Intensität, Dauer, Trainingstage, keine Sprünge.
// Gespeichert in settings.profil; Änderungen der Trainingstage zusätzlich in settings.tageVerlauf,
// damit frühere Wochen für Serie und Kalender mit den damals gültigen Tagen bewertet werden.

import { weekday, weekStartOf, mondayOf, addDays } from './dates.js';
import { WEEK_PLANS } from '../data/workouts.js';

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
export const MIN_DAYS = 3;

export const AUSRUESTUNG = {
  hanteln: { label: 'Kurzhanteln', text: 'Mit deinen Kurzhanteln und Scheiben' },
  keine: { label: 'Ohne Geräte', text: 'Körpergewicht, dazu Stuhl, Wand, Tisch und Handtuch' },
};

export const INTENSITAETEN = {
  sanft: { label: 'Sanft', text: 'Leichte Übungen im Zirkel, kurze Pausen, nie bis zur Erschöpfung. Ideal zum Einstieg.' },
  normal: { label: 'Normal', text: 'Supersätze nach Muskelgruppen, das 12-Wochen-Programm mit Steigerung.' },
  fordernd: { label: 'Fordernd', text: 'Höhere Startstufen, kürzere Pausen, Sätze bis kurz vor Muskelversagen und ein Finisher.' },
};

export const DAUERN = {
  kurz: { label: '5–10 Min', text: 'Kompakt: kurzes Aufwärmen und der wichtigste Block', xp: 0.5 },
  mittel: { label: '15–25 Min', text: 'Das komplette Workout', xp: 1 },
  lang: { label: '25–35 Min', text: 'Eine Runde mehr pro Block', xp: 1.5 },
};

export const DEFAULT_PROFILE = Object.freeze({
  ausruestung: 'hanteln',
  intensitaet: 'normal',
  dauer: 'mittel',
  tage: ALL_DAYS,
  keineSpruenge: false,
});

export const PRESETS = [
  {
    id: 'sanft', icon: '🌱', name: 'Sanft starten', text: 'Leichte Ganzkörper-Zirkel ohne Geräte, 3 Tage pro Woche.',
    profil: { ausruestung: 'keine', intensitaet: 'sanft', dauer: 'mittel', tage: [0, 2, 4], keineSpruenge: true },
  },
  {
    id: 'koerpergewicht', icon: '🤸', name: 'Nur Körpergewicht', text: 'Der normale Plan ohne Hanteln – mit Stuhl, Wand, Tisch und Handtuch. 5 Tage.',
    profil: { ausruestung: 'keine', intensitaet: 'normal', dauer: 'mittel', tage: [0, 1, 2, 3, 4], keineSpruenge: false },
  },
  {
    id: 'wenig_zeit', icon: '⏱', name: 'Wenig Zeit', text: '5–10 Minuten ohne Geräte, dafür jeden Tag.',
    profil: { ausruestung: 'keine', intensitaet: 'normal', dauer: 'kurz', tage: ALL_DAYS, keineSpruenge: false },
  },
  {
    id: 'standard', icon: '🏋️', name: 'Mit Kurzhanteln', text: 'Der komplette Plan mit Kurzhanteln, jeden Tag.',
    profil: { ausruestung: 'hanteln', intensitaet: 'normal', dauer: 'mittel', tage: ALL_DAYS, keineSpruenge: false },
  },
  {
    id: 'fordernd', icon: '🔥', name: 'Fordernd', text: 'Mehr Dichte, kürzere Pausen und ein Finisher. Kurzhanteln, 6 Tage.',
    profil: { ausruestung: 'hanteln', intensitaet: 'fordernd', dauer: 'lang', tage: [0, 1, 2, 3, 4, 5], keineSpruenge: false },
  },
];

function cleanDays(tage) {
  if (!Array.isArray(tage)) return null;
  const out = [...new Set(tage.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
  return out.length >= MIN_DAYS ? out : null;
}

/** Vollständiges, gültiges Profil (fehlende oder ungültige Werte → Standard). */
export function normalizeProfile(p = {}, legacy = {}) {
  const src = p || {};
  return {
    ausruestung: AUSRUESTUNG[src.ausruestung] ? src.ausruestung : DEFAULT_PROFILE.ausruestung,
    intensitaet: INTENSITAETEN[src.intensitaet] ? src.intensitaet : DEFAULT_PROFILE.intensitaet,
    dauer: DAUERN[src.dauer] ? src.dauer : DEFAULT_PROFILE.dauer,
    tage: cleanDays(src.tage) || [...ALL_DAYS],
    // Früher hieß das „Leise Wohnung“ (settings.quietMode)
    keineSpruenge: typeof src.keineSpruenge === 'boolean' ? src.keineSpruenge : !!legacy.quietMode,
  };
}

export function profileFromSettings(settings) {
  return normalizeProfile(settings?.profil, { quietMode: settings?.quietMode });
}

export function sameDays(a, b) {
  return a.length === b.length && a.every((d, i) => d === b[i]);
}

export function sameProfile(a, b) {
  const x = normalizeProfile(a);
  const y = normalizeProfile(b);
  return x.ausruestung === y.ausruestung && x.intensitaet === y.intensitaet && x.dauer === y.dauer
    && x.keineSpruenge === y.keineSpruenge && sameDays(x.tage, y.tage);
}

/** Passende Vorlage oder null (= eigenes Profil). */
export function matchPreset(profile) {
  return PRESETS.find((p) => sameProfile(p.profil, profile)) || null;
}

export function isDaily(profile) {
  return normalizeProfile(profile).tage.length === 7;
}

/** Sanft-Stil für die Wochenpläne; "fordernd" nutzt die normalen Workouts. */
export function planStyle(profile) {
  return normalizeProfile(profile).intensitaet === 'sanft' ? 'sanft' : 'normal';
}

/** Workout-IDs der Trainingstage einer Woche, in Reihenfolge. */
export function weekPlan(profile) {
  const p = normalizeProfile(profile);
  const plans = WEEK_PLANS[planStyle(p)];
  return plans[p.tage.length] || plans[7];
}

/** Alle Workouts, die im Plan vorkommen können (ohne Doppelte). */
export function planWorkoutIds(profile) {
  return [...new Set(weekPlan(profile))];
}

/** Trainingstage (Wochentage 0 = Mo … 6 = So), die an einem Datum gelten. */
export function trainingDaysAt(settings, dateId) {
  const hist = Array.isArray(settings?.tageVerlauf) ? settings.tageVerlauf.filter((h) => h && typeof h.ab === 'string') : [];
  if (hist.length) {
    const sorted = [...hist].sort((a, b) => (a.ab < b.ab ? -1 : 1));
    let entry = sorted[0];
    for (const h of sorted) if (h.ab <= dateId) entry = h;
    const days = cleanDays(entry.tage);
    if (days) return days;
  }
  return profileFromSettings(settings).tage;
}

export function isRestDay(settings, dateId) {
  return !trainingDaysAt(settings, dateId).includes(weekday(dateId));
}

/** Neuer Verlauf der Trainingstage, wenn ab `today` andere Tage gelten. */
export function nextDaysHistory(settings, newDays, today) {
  const prevDays = trainingDaysAt(settings, addDays(today, -1));
  const before = (Array.isArray(settings?.tageVerlauf) ? settings.tageVerlauf : [])
    .filter((h) => h && typeof h.ab === 'string' && h.ab < today);
  if (sameDays(prevDays, newDays)) return before;
  const base = before.length ? before : [{ ab: '2000-01-01', tage: prevDays }];
  return [...base, { ab: today, tage: newDays }].slice(-30);
}

/**
 * Workout eines Tages oder null (Ruhetag). Die Programmwoche beginnt am Wochentag des
 * Programmstarts; der n-te Trainingstag darin bekommt das n-te Workout des Wochenplans.
 * Bei täglichem Training ist das genau Tag 1 = Push … Tag 7 = Wochenfinale.
 */
export function workoutIdForDate(dateId, programStart, settings = {}) {
  const tage = trainingDaysAt(settings, dateId);
  if (!tage.includes(weekday(dateId))) return null;
  const plan = weekPlan({ ...profileFromSettings(settings), tage });
  const start = programStart ? weekStartOf(dateId, programStart) : mondayOf(dateId);
  let idx = 0;
  for (let d = start; d < dateId; d = addDays(d, 1)) if (tage.includes(weekday(d))) idx += 1;
  return plan[idx % plan.length];
}

/** Nächster Trainingstag nach `dateId` (max. 7 Tage voraus) mit Workout. */
export function nextTraining(dateId, programStart, settings) {
  for (let i = 1; i <= 7; i++) {
    const d = addDays(dateId, i);
    const id = workoutIdForDate(d, programStart, settings);
    if (id) return { date: d, workoutId: id };
  }
  return null;
}

/** XP-Faktor nach gewählter Dauer. */
export function xpFactor(profile) {
  return DAUERN[normalizeProfile(profile).dauer].xp;
}

/** Kurze Zusammenfassung, z. B. "Sanft · Ohne Geräte · 15–25 Min · 3 Tage". */
export function profileSummary(profile) {
  const p = normalizeProfile(profile);
  return [
    INTENSITAETEN[p.intensitaet].label,
    AUSRUESTUNG[p.ausruestung].label,
    DAUERN[p.dauer].label,
    p.tage.length === 7 ? 'täglich' : `${p.tage.length} Tage`,
  ].join(' · ');
}
