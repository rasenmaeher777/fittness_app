// Serie (Streak) und Wochen-Joker (rein).
// Eingabe: Datums-IDs der Tage mit mindestens einer abgeschlossenen Session.

import { addDays, mondayOf } from './dates.js';

/**
 * Berechnet die Serie bis einschließlich `today`.
 * Regeln: 1 Joker pro Woche (Mo–So), wird automatisch für einen verpassten Tag eingesetzt,
 * solange eine Serie läuft. Heute ist bis Mitternacht offen.
 */
export function computeStreak(doneDates, today) {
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
    } else if (d === today) {
      // heute noch offen
    } else {
      const wk = mondayOf(d);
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
    jokerUsedThisWeek: jokerWeeks.has(mondayOf(today)),
    breaks,
    firstDate: sorted[0],
    todayDone: done.has(today),
  };
}

/** Status eines Tages für Wochenleiste und Kalender. */
export function dayStatus(id, today, done, streakResult) {
  if (done.has(id)) return 'done';
  if (streakResult.jokerDays.includes(id)) return 'joker';
  if (id === today) return 'today';
  if (id > today) return 'future';
  if (!streakResult.firstDate || id < streakResult.firstDate) return 'none';
  return 'missed';
}

/** Gab es eine komplette Woche (Mo–So) mit 7 Trainingstagen ohne Joker? */
export function hasPerfectWeek(doneDates, today) {
  const done = new Set(doneDates);
  const mondays = new Set([...done].map(mondayOf));
  for (const mo of mondays) {
    if (addDays(mo, 6) > today) continue;
    let all = true;
    for (let i = 0; i < 7; i++) if (!done.has(addDays(mo, i))) { all = false; break; }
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
