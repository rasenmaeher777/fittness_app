// Serie (Streak) und Wochen-Joker (rein).
// Eingabe: Datums-IDs der Tage mit mindestens einer abgeschlossenen Session.

import { addDays, mondayOf } from './dates.js';

const NEVER = () => false;

/**
 * Berechnet die Serie bis einschließlich `today`.
 * Regeln: 1 Joker pro Woche, wird automatisch für einen verpassten Tag eingesetzt,
 * solange eine Serie läuft. Heute ist bis Mitternacht offen.
 * Geplante Ruhetage (isRest) sind neutral: Sie verlängern die Serie nicht und reißen sie nicht.
 * Wer an einem Ruhetag trotzdem trainiert, bekommt den Tag aber gutgeschrieben.
 * weekStart(id) liefert den ersten Tag der Woche (Standard: Montag; in der App: Programmstart-Wochentag).
 */
export function computeStreak(doneDates, today, weekStart = mondayOf, isRest = NEVER) {
  const done = new Set([...doneDates].filter((d) => d <= today));
  const sorted = [...done].sort();
  const empty = {
    current: 0, longest: 0, jokerDays: [], missedDays: [], jokerWeeks: [],
    jokerUsedThisWeek: false, breaks: 0, firstDate: null, todayDone: false,
  };
  if (!sorted.length) return empty;

  let streak = 0;
  let longest = 0;
  let breaks = 0;
  const jokerWeeks = new Set();
  const jokerDays = [];
  const missedDays = [];

  for (let d = sorted[0]; d <= today; d = addDays(d, 1)) {
    if (done.has(d)) {
      streak += 1;
      if (streak > longest) longest = streak;
    } else if (d === today || isRest(d)) {
      // heute noch offen bzw. geplanter Ruhetag
    } else {
      const wk = weekStart(d);
      if (streak > 0 && !jokerWeeks.has(wk)) {
        jokerWeeks.add(wk);
        jokerDays.push(d);
      } else {
        if (streak > 0) breaks += 1;
        streak = 0;
        missedDays.push(d);
      }
    }
  }

  return {
    current: streak,
    longest,
    jokerDays,
    missedDays,
    jokerWeeks: [...jokerWeeks],
    jokerUsedThisWeek: jokerWeeks.has(weekStart(today)),
    breaks,
    firstDate: sorted[0],
    todayDone: done.has(today),
  };
}

/** Status eines Tages für Wochenleiste und Kalender. */
export function dayStatus(id, today, done, streakResult, isRest = NEVER) {
  if (done.has(id)) return 'done';
  if (streakResult.jokerDays.includes(id)) return 'joker';
  if (isRest(id)) return 'rest';
  if (id === today) return 'today';
  if (id > today) return 'future';
  if (!streakResult.firstDate || id < streakResult.firstDate) return 'none';
  return 'missed';
}

/** Gab es eine komplette Woche (7 Tage ab Wochenbeginn), in der jeder Trainingstag erledigt war (ohne Joker)? */
export function hasPerfectWeek(doneDates, today, weekStart = mondayOf, isRest = NEVER) {
  const done = new Set(doneDates);
  const mondays = new Set([...done].map(weekStart));
  for (const mo of mondays) {
    if (addDays(mo, 6) > today) continue;
    let all = true;
    for (let i = 0; i < 7; i++) {
      const d = addDays(mo, i);
      if (!done.has(d) && !isRest(d)) { all = false; break; }
    }
    if (all) return true;
  }
  return false;
}

/** Flammen-Stufe für die Darstellung (0–5) nach Serienlänge 3/7/14/30/100. */
export function flameTier(streak) {
  const tiers = [3, 7, 14, 30, 100];
  let t = 0;
  for (const x of tiers) if (streak >= x) t += 1;
  return t;
}
