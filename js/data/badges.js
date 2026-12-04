// Abzeichen. check(ctx) bekommt Kennzahlen nach einer Session bzw. beim App-Start:
// { totalWorkouts, currentStreak, longestStreak, perfectWeek, sundaySessions, levelUpsTotal,
//   totalPushups, totalKg, finishHour, comeback, rescueUsed, daysSinceStart }

export const BADGES = [
  { id: 'erster_schritt', icon: '👟', name: 'Erster Schritt', desc: 'Dein erstes Workout', check: (c) => c.totalWorkouts >= 1 },
  { id: 'dreierpack', icon: '🔥', name: 'Dreierpack', desc: '3 Tage Serie', check: (c) => c.longestStreak >= 3 },
  { id: 'wochenheld', icon: '🗓️', name: 'Wochenheld', desc: '7 Tage Serie', check: (c) => c.longestStreak >= 7 },
  { id: 'zwei_wochen', icon: '💪', name: 'Zwei Wochen stark', desc: '14 Tage Serie', check: (c) => c.longestStreak >= 14 },
  { id: 'monatsmaschine', icon: '⚙️', name: 'Monatsmaschine', desc: '30 Tage Serie', check: (c) => c.longestStreak >= 30 },
  { id: 'club50', icon: '🎖️', name: '50er-Club', desc: '50 Tage Serie', check: (c) => c.longestStreak >= 50 },
  { id: 'tage100', icon: '💯', name: '100 Tage', desc: '100 Tage Serie', check: (c) => c.longestStreak >= 100 },
  { id: 'jahresheld', icon: '🏆', name: 'Jahresheld', desc: '365 Tage Serie', check: (c) => c.longestStreak >= 365 },
  { id: 'perfekte_woche', icon: '✨', name: 'Perfekte Woche', desc: 'Alle Trainingstage einer Woche geschafft, ohne Joker', check: (c) => !!c.perfectWeek },
  { id: 'sonntagskind', icon: '🏁', name: 'Finalist', desc: '5-mal das Wochenfinale geschafft', check: (c) => c.sundaySessions >= 5 },
  { id: 'aufsteiger', icon: '📈', name: 'Aufsteiger', desc: 'Erste Stufe hoch', check: (c) => c.levelUpsTotal >= 1 },
  { id: 'leiterkletterer', icon: '🪜', name: 'Leiterkletterer', desc: '10 Stufen-Aufstiege', check: (c) => c.levelUpsTotal >= 10 },
  { id: 'liegestuetze1000', icon: '🙌', name: '1000 Liegestütze', desc: '1000 Liegestütze, alle Varianten zusammen', check: (c) => c.totalPushups >= 1000 },
  { id: 'tonnen10', icon: '🏋️', name: '10 Tonnen', desc: '10.000 kg bewegt (Gewicht × Wdh.)', check: (c) => c.totalKg >= 10000 },
  { id: 'fruehaufsteher', icon: '🌅', name: 'Frühaufsteher', desc: 'Workout vor 8 Uhr beendet', check: (c) => c.finishHour != null && c.finishHour < 8 },
  { id: 'nachteule', icon: '🦉', name: 'Nachteule', desc: 'Workout nach 22 Uhr beendet', check: (c) => c.finishHour != null && c.finishHour >= 22 },
  { id: 'comeback', icon: '🔁', name: 'Comeback', desc: 'Nach gerissener Serie wieder 7 Tage am Stück', check: (c) => !!c.comeback },
  { id: 'rettungsring', icon: '🛟', name: 'Rettungsring', desc: 'Rettungsring-Workout genutzt', check: (c) => !!c.rescueUsed },
  { id: 'zyklus', icon: '🔄', name: 'Zyklus geschafft', desc: '12 Wochen seit deinem Start', check: (c) => c.daysSinceStart >= 84 },
];

export const BADGE_MAP = Object.fromEntries(BADGES.map((b) => [b.id, b]));
