// Hantelrechner (rein, ohne DOM). Alles wird aus den Einstellungen berechnet.

export const DEFAULT_PLATE_SETTINGS = Object.freeze({
  barWeight: 5.6,
  plates: { '2.5': 4, '1.2': 4 },
  maxPlatesPerSide: 4,
});

const MERGE_KG = 0.3;

const round2 = (x) => Math.round(x * 100) / 100;

function plateTypes(plates) {
  return Object.entries(plates || {})
    .map(([w, c]) => ({ w: Number(w), c: Math.max(0, Math.floor(Number(c) || 0)) }))
    .filter((p) => p.w > 0 && p.c > 0)
    .sort((a, b) => b.w - a.w);
}

/**
 * Alle möglichen Gewichte für eine Hantel, wenn jede Scheibe pro Seite
 * `platesPerUnit`-mal im Bestand vorhanden sein muss (Paar: 4, Einzel: 2).
 */
function buildLevels(settings, platesPerUnit) {
  const bar = Number(settings.barWeight) || 0;
  const maxPerSide = Math.max(0, Math.floor(Number(settings.maxPlatesPerSide) || 0));
  const types = plateTypes(settings.plates);
  const options = [];
  const counts = new Array(types.length).fill(0);

  const rec = (i, used) => {
    if (i === types.length) {
      const perSide = [];
      types.forEach((t, j) => {
        for (let k = 0; k < counts[j]; k++) perSide.push(t.w);
      });
      const side = perSide.reduce((a, b) => a + b, 0);
      options.push({ kg: round2(bar + 2 * side), perSide, plateCount: perSide.length });
      return;
    }
    const limit = Math.min(Math.floor(types[i].c / platesPerUnit), maxPerSide - used);
    for (let n = 0; n <= limit; n++) {
      counts[i] = n;
      rec(i + 1, used + n);
    }
    counts[i] = 0;
  };
  rec(0, 0);

  options.sort((a, b) => a.kg - b.kg || a.plateCount - b.plateCount);

  // Werte, die weniger als 0,3 kg auseinanderliegen, zusammenfassen.
  // Bevorzugt wird die Beladung mit weniger Scheiben (bei Gleichstand das höhere Gewicht).
  const result = [];
  let cluster = [];
  const flush = () => {
    if (!cluster.length) return;
    const best = [...cluster].sort((a, b) => a.plateCount - b.plateCount || b.kg - a.kg)[0];
    result.push(best);
    cluster = [];
  };
  for (const o of options) {
    if (cluster.length && o.kg - cluster[0].kg >= MERGE_KG) flush();
    cluster.push(o);
  }
  flush();
  return result.map((o, index) => ({ index, kg: o.kg, perSide: o.perSide }));
}

/** Paar-Gewichte (zwei Hanteln gleich beladen): G0, G1, … */
export function pairLevels(settings = DEFAULT_PLATE_SETTINGS) {
  return buildLevels(settings, 4);
}

/** Einzel-Gewichte (eine Hantel mit dem ganzen Bestand): E0, E1, … */
export function singleLevels(settings = DEFAULT_PLATE_SETTINGS) {
  return buildLevels(settings, 2);
}

/** 10.6 → "10,6 kg" */
export function formatKg(kg, withUnit = true) {
  const s = (Math.round(kg * 10) / 10).toFixed(1).replace('.', ',');
  return withUnit ? `${s} kg` : s;
}

/** [2.5, 1.2] → "2,5 + 1,2 kg" bzw. "keine Scheiben" */
export function formatPerSide(perSide) {
  if (!perSide || !perSide.length) return 'keine Scheiben';
  return `${perSide.map((w) => formatKg(w, false)).join(' + ')} kg`;
}

export const HOUSEHOLD_LOADS = {
  flaschen05: { label: 'Wasserflaschen 0,5 l', short: '0,5-l-Flaschen' },
  flaschen15: { label: 'Wasserflaschen 1,5 l', short: '1,5-l-Flaschen' },
  rucksack: { label: 'Rucksack (mit Büchern/Wasserflaschen gefüllt)', short: 'Rucksack' },
};

/**
 * Löst eine Lastangabe ("kg", "G2", "E4", "flaschen15", "rucksack") auf.
 * Rückgabe: null (Körpergewicht) oder {kind, ...}.
 */
export function resolveLoad(last, settings = DEFAULT_PLATE_SETTINGS) {
  if (!last || last === 'kg') return null;
  if (HOUSEHOLD_LOADS[last]) return { kind: 'household', key: last, ...HOUSEHOLD_LOADS[last] };
  const m = /^([GE])(\d+)$/.exec(last);
  if (!m) return null;
  const pair = m[1] === 'G';
  const levels = pair ? pairLevels(settings) : singleLevels(settings);
  if (!levels.length) return null;
  const wanted = Number(m[2]);
  const idx = Math.min(wanted, levels.length - 1);
  const lv = levels[idx];
  return {
    kind: pair ? 'pair' : 'single',
    code: `${m[1]}${idx}`,
    index: idx,
    capped: idx < wanted,
    kg: lv.kg,
    perSide: lv.perSide,
    // Bewegtes Gesamtgewicht pro Wiederholung (Paar = zwei Hanteln)
    totalKg: pair ? round2(lv.kg * 2) : lv.kg,
  };
}

/** Kurzer Text fürs Gewicht: "2× 10,6 kg" / "15,6 kg" / "Rucksack" */
export function loadShort(load) {
  if (!load) return 'Körpergewicht';
  if (load.kind === 'household') return load.short;
  if (load.kind === 'pair') return `2× ${formatKg(load.kg)}`;
  return formatKg(load.kg);
}

/** Text für den Hantel-Setup-Schritt. */
export function setupText(load) {
  if (!load || (load.kind !== 'pair' && load.kind !== 'single')) return '';
  const who = load.kind === 'pair' ? 'Beide Hanteln' : 'Eine Hantel';
  const side = load.perSide.length ? `pro Seite ${formatPerSide(load.perSide)}` : 'leere Stange';
  return `${who}: ${formatKg(load.kg)} — ${side}`;
}
