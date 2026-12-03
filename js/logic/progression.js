// Progression (rein): Doppelprogression für Wiederholungen, Feedback für Zeit/Zirkel.

export const HISTORY_MAX = 5;

/** Aufstieg, wenn in allen Sätzen die Obergrenze erreicht wurde. */
export function allSetsAtTop(reps, target) {
  return Array.isArray(reps) && reps.length > 0 && Array.isArray(target) && reps.every((r) => r >= target[1]);
}

/** Erster Satz unter der Untergrenze? */
export function firstSetWeak(reps, target) {
  return Array.isArray(reps) && reps.length > 0 && Array.isArray(target) && reps[0] < target[0];
}

/**
 * Wertet eine Wiederholungsübung nach einer Einheit aus.
 * history: bisherige Einträge (ältester zuerst), current: { level, reps }, target: [min, max]
 */
export function evaluateReps({ history = [], current, target, canGoUp = true }) {
  const levelUp = canGoUp && allSetsAtTop(current.reps, target);
  const prev = history[history.length - 1];
  const suggestDown = !levelUp
    && firstSetWeak(current.reps, target)
    && !!prev && prev.level === current.level && firstSetWeak(prev.reps, target);
  return { levelUp, suggestDown };
}

/**
 * Wertet Feedback für zeitbasierte Übungen/Zirkel aus.
 * "easy" → Aufstieg, "ok" → bleibt, "hard" zweimal hintereinander → Vorschlag zurück.
 */
export function evaluateFeedback({ history = [], current, canGoUp = true }) {
  if (current.feedback === 'easy') return { levelUp: canGoUp, suggestDown: false };
  if (current.feedback === 'hard') {
    const prev = history[history.length - 1];
    return { levelUp: false, suggestDown: !!prev && prev.level === current.level && prev.feedback === 'hard' };
  }
  return { levelUp: false, suggestDown: false };
}

/** Hängt einen Eintrag an den Verlauf und behält die letzten HISTORY_MAX. */
export function pushHistory(history, entry, max = HISTORY_MAX) {
  return [...(history || []), entry].slice(-max);
}

/** Sätze einer Session nach Übung gruppieren (nur Wiederholungssätze mit Eingabe). */
export function groupRepSets(sets) {
  const map = new Map();
  for (const s of sets || []) {
    if (typeof s.reps !== 'number') continue;
    if (!map.has(s.exerciseId)) map.set(s.exerciseId, { exerciseId: s.exerciseId, level: s.level, target: s.target, reps: [] });
    map.get(s.exerciseId).reps.push(s.reps);
  }
  return [...map.values()];
}
