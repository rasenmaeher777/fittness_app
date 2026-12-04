// Demo-Daten für die Diagramme (nur im Speicher, wird NIE nach Firestore geschrieben).

import { addDays, weekday } from './logic/dates.js';
import { workoutIdForDate } from './logic/program.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makeDemoData(today, levels, programStart, settings = {}) {
  const rand = rng(42);
  const sessions = [];
  const bodyweight = [];
  const days = 150;
  let kg = 69;
  const progress = { liegestuetze: 11, goblet_squat: 13, rudern_einarmig: 9, bizeps_curls: 9, schulterdruecken: 9, hip_thrust: 13 };
  for (let i = days; i >= 1; i--) {
    const date = addDays(today, -i);
    const wd = weekday(date);
    const r = rand();
    if (r < 0.08) continue; // verpasst
    const planned = workoutIdForDate(date, programStart, settings);
    if (!planned && r > 0.1) continue; // Ruhetag
    const workoutId = r < 0.13 ? 'rettungsring' : planned || 'mobility';
    const finale = workoutId === 'sonntag' || workoutId === 'sanft_finale';
    const dur = workoutId === 'rettungsring' ? 480 : finale ? 2500 + rand() * 400 : workoutId === 'mobility' ? 820 : 1150 + rand() * 300;
    const sets = [];
    for (const [ex, base] of Object.entries(progress)) {
      if (rand() < 0.5) continue;
      const lv = levels[ex] ?? 1;
      const reps = Math.round(base + (days - i) / 40 + rand() * 2);
      for (let s = 1; s <= 3; s++) sets.push({ exerciseId: ex, block: 'A', round: s, level: Math.max(0, lv - (i > 75 ? 1 : 0)), target: [8, 15], reps: reps - s + 1, weightKg: ex === 'liegestuetze' || ex === 'hip_thrust' ? undefined : 10.6 });
    }
    sessions.push({
      id: `demo${i}`, date, workoutId, kind: workoutId === 'rettungsring' ? 'rescue' : finale ? 'sunday' : workoutId === 'mobility' ? 'mobility' : 'normal',
      durationSec: Math.round(dur), completed: true, sets, feedback: {}, xpEarned: 120, levelUps: [],
      startedAt: Date.parse(`${date}T17:00:00Z`), finishedAt: Date.parse(`${date}T17:20:00Z`),
    });
    if (wd === 6 && rand() < 0.8) {
      kg += 0.12 + (rand() - 0.4) * 0.3;
      bodyweight.push({ date, kg: Math.round(kg * 10) / 10 });
    }
  }
  return { sessions, bodyweight };
}
