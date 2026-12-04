// XP, Level und Abzeichen-Auswertung (rein).

export const XP_BASE = { normal: 100, mobility: 60, sunday: 200, rescue: 50, bonus: 50, yoga: 60 };
// Feste Dauer: kein Faktor aus dem Workout-Profil, nur halber Serien-Bonus
const FIXED = new Set(['rescue', 'yoga']);
export const XP_LEVEL_UP = 25;
export const XP_BADGE = 50;

export function streakBonus(streak) {
  return 5 * Math.min(Math.max(0, streak || 0), 20);
}

/**
 * XP für eine abgeschlossene Session.
 * Bonus-Workouts (zweites Workout am Tag) bekommen keinen Serien-Bonus.
 * Rettungsring = halbe XP (auch beim Serien-Bonus).
 * Yoga-Flow (optionales Extra) = 60 XP und halber Serien-Bonus; extra = an diesem Tag wurde
 * schon trainiert → kein Serien-Bonus.
 * factor = gewählte Dauer im Workout-Profil (5–10 Min = 0,5 · 15–25 = 1 · 25–35 = 1,5);
 * gilt für die Basis-XP, nicht für Rettungsring und Yoga (feste Dauer).
 */
export function sessionXp({ kind, streak = 0, levelUps = 0, badges = 0, factor = 1, extra = false }) {
  let xp = XP_BASE[kind] ?? XP_BASE.normal;
  if (!FIXED.has(kind)) xp = Math.round(xp * factor);
  if (kind !== 'bonus' && !extra) {
    const sb = streakBonus(streak);
    xp += FIXED.has(kind) ? Math.round(sb / 2) : sb;
  }
  return xp + XP_LEVEL_UP * levelUps + XP_BADGE * badges;
}

/** XP, die man für Level n → n+1 braucht. */
export function xpForNext(level) {
  return 200 + 50 * (level - 1);
}

export const TITLES = [
  [30, 'Legende'], [20, 'Biest'], [15, 'Maschine'], [10, 'Athlet'], [5, 'Durchstarter'], [1, 'Einsteiger'],
];

export function titleFor(level) {
  for (const [min, t] of TITLES) if (level >= min) return t;
  return 'Einsteiger';
}

export function levelInfo(totalXp) {
  let level = 1;
  let rest = Math.max(0, Math.floor(totalXp || 0));
  while (rest >= xpForNext(level)) {
    rest -= xpForNext(level);
    level += 1;
  }
  const needed = xpForNext(level);
  return { level, title: titleFor(level), into: rest, needed, progress: rest / needed };
}

/** Neue Abzeichen ermitteln. badges: Liste {id, check(ctx)}; owned: {id: ts} */
export function newBadges(badges, ctx, owned = {}) {
  return badges.filter((b) => !owned[b.id] && b.check(ctx)).map((b) => b.id);
}
