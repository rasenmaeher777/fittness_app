// Programm-Logik (rein): Woche/Phase/Zyklus, Workout des Tages, Phasenregeln,
// aufgelöste Workouts und die Schrittfolge für den Player. Läuft auch in Node.

import { diffDays, weekday } from './dates.js';
import { resolveLoad, loadShort, setupText, formatKg, DEFAULT_PLATE_SETTINGS } from './plates.js';
import { EXERCISE_MAP, OHNE_HANTELN, isPerSide, isSlowEccentric } from '../data/exercises.js';
import { WORKOUTS } from '../data/workouts.js';
import { profileFromSettings, workoutIdForDate as profileWorkoutForDate } from './profile.js';

export const CYCLE_WEEKS = 12;

export const PHASES = {
  fundament: { id: 'fundament', name: 'Fundament', weeks: '1–4', text: 'Saubere Technik, Gewohnheit aufbauen. Die Basis-Workouts wie geplant.' },
  aufbau: { id: 'aufbau', name: 'Aufbau', weeks: '5–8', text: 'Block A bekommt eine Runde mehr. Der letzte Satz von Block A geht bis kurz vor Muskelversagen.' },
  intensitaet: { id: 'intensitaet', name: 'Intensität', weeks: '9–12', text: 'Wie Aufbau, dazu kürzere Pausen und langsames Absenken bei allen Wiederholungsübungen.' },
};

export const DELOAD_TEXT = 'Erholung = Wachstum. Diese Woche etwas lockerer.';
export const INTRO_TEXT = 'Technik vor Tempo';
export const AMRAP_TEXT = '1–2 Wdh. im Tank lassen';
export const INTENSITY_TEMPO = '3 s absenken';

/** Woche, Zyklus und Phase aus dem Programmstart. */
export function programInfo(programStart, today) {
  const days = programStart ? Math.max(0, diffDays(today, programStart)) : 0;
  const weekIndex = Math.floor(days / 7) + 1;
  const weekInCycle = ((weekIndex - 1) % CYCLE_WEEKS) + 1;
  const cycle = Math.floor((weekIndex - 1) / CYCLE_WEEKS) + 1;
  const phase = weekInCycle <= 4 ? PHASES.fundament : weekInCycle <= 8 ? PHASES.aufbau : PHASES.intensitaet;
  const deload = weekInCycle % 4 === 0;
  const intro = cycle === 1 && weekInCycle === 1;
  return { days, weekIndex, weekInCycle, cycle, phase, deload, intro };
}

/**
 * Workout eines Tages. Der Wochenplan beginnt am Programmstart (Tag 1 = Push)
 * und wiederholt sich alle 7 Tage. Ohne Programmstart: Montag = Tag 1.
 */
export function programDay(dateId, programStart) {
  if (!programStart) return weekday(dateId);
  return (((diffDays(dateId, programStart)) % 7) + 7) % 7;
}

/** Workout eines Tages laut Workout-Profil (null = Ruhetag). Ohne Profil: täglich, Standardplan. */
export function workoutIdForDate(dateId, programStart, settings = {}) {
  return profileWorkoutForDate(dateId, programStart, settings);
}

// ---------------------------------------------------------------------------
// Stufen

/** Stufenindex für eine Übung (mit Grenzen). */
export function levelFor(exId, levels) {
  const ex = EXERCISE_MAP[exId];
  if (!ex || !ex.stufen || !ex.stufen.length) return null;
  const raw = levels && Number.isFinite(levels[exId]) ? levels[exId] : ex.startStufe ?? 0;
  return Math.max(0, Math.min(ex.stufen.length - 1, raw));
}

/**
 * Stufen, die mit dem aktuellen Hantel-Setup sinnvoll sind. Reine Gewichtsstufen,
 * deren Gewicht nicht erreichbar ist, fallen weg (sie wären Duplikate der höchsten Stufe).
 * Ohne Hanteln (Workout-Profil) fallen alle Hantelstufen weg, dafür zählen Stufen mit nurOhneHanteln.
 */
export function availableStages(exId, settings = DEFAULT_PLATE_SETTINGS) {
  const ex = EXERCISE_MAP[exId];
  if (!ex || !ex.stufen) return [];
  const ohne = profileFromSettings(settings).ausruestung === 'keine';
  const out = [];
  ex.stufen.forEach((st, i) => {
    if (st.nurOhneHanteln && !ohne) return;
    const load = resolveLoad(st.last, settings);
    if (ohne && load && (load.kind === 'pair' || load.kind === 'single')) return;
    if (load && load.capped && !st.tempo) return;
    out.push(i);
  });
  return out.length ? out : ex.stufen.map((_, i) => i);
}

/**
 * Stufe, die tatsächlich trainiert wird: die gespeicherte Stufe, falls sie mit der
 * Ausrüstung möglich ist, sonst die nächstleichtere verfügbare (bzw. die leichteste).
 */
export function effectiveLevel(exId, levels, settings = DEFAULT_PLATE_SETTINGS) {
  const raw = levelFor(exId, levels);
  if (raw == null) return null;
  const avail = availableStages(exId, settings);
  if (avail.includes(raw)) return raw;
  const lower = avail.filter((i) => i < raw);
  return lower.length ? lower[lower.length - 1] : avail[0];
}

/** Nächste verfügbare Stufe nach oben/unten (oder null). */
export function stepStage(exId, level, dir, settings) {
  const avail = availableStages(exId, settings);
  if (dir > 0) return avail.find((i) => i > level) ?? null;
  const lower = avail.filter((i) => i < level);
  return lower.length ? lower[lower.length - 1] : null;
}

/** Bezeichnung einer Stufe, z. B. "Tempo · 3 s absenken" oder "2× 10,6 kg". */
export function stageLabel(exId, index, settings = DEFAULT_PLATE_SETTINGS) {
  const ex = EXERCISE_MAP[exId];
  const st = ex?.stufen?.[index];
  if (!st) return '';
  const load = resolveLoad(st.last, settings);
  let base = st.label || (load ? loadShort(load) : 'Körpergewicht');
  if (st.tempo && !base.includes(st.tempo)) base += ` · ${st.tempo}`;
  return base;
}

/** Position einer Stufe in der verfügbaren Leiter: {pos (1-basiert), total}. */
export function stagePosition(exId, index, settings) {
  const avail = availableStages(exId, settings);
  let pos = avail.indexOf(index);
  if (pos < 0) pos = avail.filter((i) => i < index).length - 1;
  return { pos: Math.max(0, pos) + 1, total: avail.length };
}

function targetText(mode, target, perSide) {
  if (mode === 'time') return `${target} s${perSide ? ' pro Seite' : ''}`;
  return `${target[0]}–${target[1]} Wdh.${perSide ? ' pro Seite' : ''}`;
}

// ---------------------------------------------------------------------------
// Workouts auflösen

function simpleItem(exId, sec, perSide, quietMode) {
  const ex = EXERCISE_MAP[exId];
  const quiet = quietMode && ex.leise;
  return {
    exId,
    name: quiet ? ex.leise.name : ex.name,
    anim: quiet ? ex.leise.animation : exId,
    mode: 'time',
    sec,
    perSide: !!perSide,
    stageIdx: null,
    stageLabel: '',
    load: null,
    input: false,
    tempo: null,
  };
}

function resolveItem(item, block, ctx, workout) {
  const { levels, settings, quietMode } = ctx;
  const ex = EXERCISE_MAP[item.ex];
  if (!ex) throw new Error(`Unbekannte Übung im Plan: ${item.ex}`);
  const quiet = quietMode && ex.leise;
  const base = {
    exId: ex.id,
    name: quiet ? ex.leise.name : ex.name,
    anim: quiet ? ex.leise.animation : ex.id,
    amrap: false,
    hintTempo: null,
  };

  // Übung ohne Stufen (z. B. Bergsteiger, Kniebeugen ohne Gewicht, Rudern im Zirkel)
  if (!ex.stufen || !ex.stufen.length || ex.nurZirkel) {
    let load = null;
    if (block.zirkel && item.zirkelLoad) load = zirkelLoad(item.zirkelLoad, levels, settings);
    return {
      ...base,
      mode: 'time',
      sec: block.workSec || item.sec || 30,
      perSide: block.workSec ? false : !!item.perSide,
      stageIdx: null,
      stageLabel: load ? (item.zirkelLoad === 'one' ? `Eine Hantel · ${formatKg(load.kg)}` : 'Zirkel-Gewicht') : '',
      load,
      input: false,
      tempo: null,
      progression: false,
    };
  }

  const stageIdx = item.fixedStage ?? effectiveLevel(ex.id, levels, settings);
  const stage = ex.stufen[stageIdx];
  const perSide = isPerSide(ex, stage);
  let load = resolveLoad(stage.last, settings);
  let stageLbl = stageLabel(ex.id, stageIdx, settings);

  if (block.zirkel && item.zirkelLoad) {
    load = zirkelLoad(item.zirkelLoad, levels, settings);
    stageLbl = item.zirkelLoad === 'one' ? `Eine Hantel des Paares · ${formatKg(load.kg)}` : `Zirkel-Gewicht · ${loadShort(load)}`;
  }

  const timed = !!block.workSec || ex.typ === 'time';
  const progression = !workout.noProgression && item.fixedStage === undefined;
  if (timed) {
    const sec = block.workSec || item.sec || (stage.ziel ? stage.ziel[0] : 30);
    return {
      ...base, mode: 'time', sec, perSide: block.workSec ? false : perSide,
      stageIdx, stageLabel: stageLbl, load, input: false,
      tempo: stage.tempo || null, slow: isSlowEccentric(stage),
      progression, feedback: progression && !block.workSec,
    };
  }
  return {
    ...base, mode: 'reps', target: stage.ziel, perSide,
    stageIdx, stageLabel: stageLbl, load, input: !block.noInput,
    tempo: stage.tempo || null, slow: isSlowEccentric(stage),
    progression,
  };
}

function zirkelLoad(kind, levels, settings) {
  const zIdx = levelFor('zirkel_gewicht', levels);
  const pair = resolveLoad(EXERCISE_MAP.zirkel_gewicht.stufen[zIdx].last, settings);
  if (!pair) return null;
  if (kind === 'one') return { ...pair, kind: 'pairOne', totalKg: pair.kg };
  return pair;
}

function adjustRest(sec, info, workout, fordernd) {
  if (workout.noPhase || sec == null) return sec;
  let r = sec;
  if (info.intro) r += 15;
  if (!info.deload && !workout.sanft && info.phase.id === 'intensitaet' && r >= 30) r = Math.max(30, r - 15);
  // Fordernd: dichter trainieren (auch in leichten Wochen, nur nicht in der Einstiegswoche)
  if (fordernd && !info.intro && r >= 30) r = Math.max(20, r - 15);
  return r;
}

/** Finisher für "Fordernd": kurzer, harter Zirkel am Ende. */
const FINISHER = {
  id: 'F', label: 'Finisher', type: 'circuit', rounds: 2, rest: 10, roundRest: 20, workSec: 30, noInput: true,
  items: [{ ex: 'mountain_climbers' }, { ex: 'kniebeuge_kg' }, { ex: 'plank_tippen' }],
};

/**
 * Workout-Definition an das Profil anpassen: Ersatzübungen ohne Hanteln, Dauer, Finisher.
 * Liefert eine neue Definition (das Original bleibt unverändert).
 */
export function adaptDefinition(def, profile) {
  const ohne = profile.ausruestung === 'keine';
  const sanft = def.stil === 'sanft';
  const fordernd = profile.intensitaet === 'fordernd' && !sanft && !def.noPhase;
  const dauer = def.fixedDuration ? 'mittel' : profile.dauer;
  const swap = (it) => {
    const to = ohne ? OHNE_HANTELN[it.ex] : null;
    if (!to) return it;
    const { zirkelLoad, ...rest } = it;
    return { ...rest, ex: to, ersetzt: it.ex };
  };
  let warmup = def.warmup;
  let cooldown = def.cooldown;
  let blocks = def.blocks.map((b) => ({ ...b, items: b.type === 'flow' ? b.items : b.items.map(swap) }));
  if (fordernd && def.kind === 'normal' && dauer !== 'kurz') blocks.push(FINISHER);

  if (dauer === 'kurz') {
    const keep = def.kurz || [blocks[0].id];
    warmup = warmup.slice(0, 2);
    cooldown = cooldown.slice(0, 1);
    // Ein (beim Wochenfinale zwei) Blöcke, max. 2 Runden, Zirkel mit max. 3 Übungen, kürzere Rundenpausen
    blocks = blocks.filter((b) => keep.includes(b.id)).map((b) => (b.type === 'flow'
      ? { ...b, items: b.items.slice(0, 6) }
      : {
        ...b,
        rounds: Math.min(b.rounds, b.type === 'straight' ? 3 : 2),
        items: b.type === 'circuit' ? b.items.slice(0, 3) : b.items,
        roundRest: b.roundRest != null ? Math.min(b.roundRest, 45) : b.roundRest,
      }));
  } else if (dauer === 'lang') {
    blocks = blocks.map((b) => {
      if (b.type === 'flow') return { ...b, items: b.items.map((it) => (it.sec ? { ...it, sec: it.sec + 15 } : it)) };
      if (b.id === FINISHER.id) return b;
      return { ...b, rounds: b.rounds + 1 };
    });
  }

  let feedback = def.feedback;
  if (feedback) feedback = feedback.filter((id) => !(ohne && (id === 'zirkel_gewicht' || OHNE_HANTELN[id])));
  return { ...def, warmup, cooldown, blocks, feedback, sanft, fordernd, dauer };
}

/**
 * Löst ein Workout für einen Tag auf: Workout-Profil, Phasenregeln, Stufen, Gewichte.
 * ctx = { info, levels, settings } – das Workout-Profil steckt in settings.profil.
 * ctx.quietMode überschreibt "Keine Sprünge" (nur für Tests).
 */
export function buildWorkout(workoutId, ctx) {
  const base = WORKOUTS[workoutId];
  if (!base) throw new Error(`Unbekanntes Workout: ${workoutId}`);
  const settings = { ...DEFAULT_PLATE_SETTINGS, ...(ctx.settings || {}) };
  const profile = profileFromSettings(settings);
  const def = adaptDefinition(base, profile);
  const info = ctx.info || programInfo(null, '2000-01-03');
  // Sanft: grundsätzlich ohne Sprünge
  const quiet = ctx.quietMode ?? (profile.keineSpruenge || def.sanft);
  const c = { levels: ctx.levels || {}, settings, quietMode: !!quiet };
  const phased = !def.noPhase;
  const isAufbauPlus = phased && !info.deload && (info.phase.id === 'aufbau' || info.phase.id === 'intensitaet');
  const notes = [];
  if (phased && info.intro) notes.push(INTRO_TEXT);
  if (phased && info.deload) notes.push(DELOAD_TEXT);

  const sections = [];
  if (def.warmup.length) {
    sections.push({
      kind: 'warmup', label: 'Aufwärmen',
      items: def.warmup.map((w) => simpleItem(w.ex, w.sec, w.perSide, c.quietMode)),
    });
  }

  for (const b of def.blocks) {
    if (b.type === 'flow') {
      sections.push({
        kind: 'flow', id: b.id, label: def.name, type: 'flow', rounds: 1,
        items: b.items.map((it) => {
          if (it.useStage) {
            const r = resolveItem({ ex: it.ex }, { id: b.id }, c, def);
            return { ...r, progression: false, feedback: false };
          }
          return simpleItem(it.ex, it.sec, it.perSide, c.quietMode);
        }),
      });
      continue;
    }
    let rounds = b.rounds;
    // Bei 5–10 Min bleibt die Dauer gleich: Steigerung dort nur über Stufen
    if (isAufbauPlus && def.phaseBlockA && b.id === 'A' && def.dauer !== 'kurz') rounds += 1;
    if (phased && info.deload) rounds = Math.max(b.id === 'A' ? 2 : 1, rounds - 1);
    // Letzter Satz bis kurz vor Muskelversagen: ab Aufbau, bei "Fordernd" ab Woche 2. Nie bei "Sanft".
    const amrap = !def.sanft && !info.intro && !info.deload && def.phaseBlockA && b.id === 'A'
      && (isAufbauPlus || (phased && def.fordernd));
    const items = b.items.map((it) => {
      const r = resolveItem(it, b, c, def);
      if (it.ersetzt) r.ersetzt = it.ersetzt;
      if (phased && !def.sanft && !info.deload && info.phase.id === 'intensitaet' && r.mode === 'reps' && !r.tempo) {
        r.hintTempo = INTENSITY_TEMPO;
      }
      return r;
    });
    sections.push({
      kind: 'block', id: b.id, label: b.label || `Block ${b.id}`, type: b.type, rounds,
      rest: adjustRest(b.rest, info, def, def.fordernd),
      roundRest: adjustRest(b.roundRest ?? b.rest, info, def, def.fordernd),
      workSec: b.workSec || null,
      amrapLastRound: amrap,
      zirkel: !!b.zirkel,
      items,
    });
  }

  if (def.cooldown.length) {
    sections.push({
      kind: 'cooldown', label: 'Cool-down',
      items: def.cooldown.map((w) => simpleItem(w.ex, w.sec, w.perSide, c.quietMode)),
    });
  }

  // Feedback-Liste (zeitbasierte Übungen und Zirkel)
  let feedback = [];
  if (!def.noProgression) {
    if (def.feedback) feedback = def.feedback.slice();
    else {
      for (const s of sections) {
        if (s.kind !== 'block') continue;
        for (const it of s.items) if (it.feedback && !feedback.includes(it.exId)) feedback.push(it.exId);
      }
    }
  }

  const plan = {
    id: def.id, name: def.name, kind: def.kind, focus: def.focus,
    calm: !!def.calm, sunday: !!def.sunday, noProgression: !!def.noProgression,
    stil: def.sanft ? 'sanft' : def.fordernd ? 'fordernd' : 'normal', dauer: def.dauer,
    info, notes, sections, feedback,
  };
  plan.steps = buildSteps(plan);
  plan.estimatedSec = estimateSeconds(plan.steps);
  return plan;
}

// ---------------------------------------------------------------------------
// Schrittfolge für den Player

const TRANSITION = 10;
const SECTION_TRANSITION = 15;
const SETUP_SEC = 45;

function dumbbellNeed(section) {
  for (const it of section.items) {
    const l = it.load;
    if (!l) continue;
    if (l.kind === 'pair') return { kind: 'pair', kg: l.kg, load: l };
    if (l.kind === 'single') return { kind: 'single', kg: l.kg, load: l };
    if (l.kind === 'pairOne') return { kind: 'pair', kg: l.kg, load: { ...l, kind: 'pair' } };
  }
  return null;
}

function workStep(item, section, extra) {
  const step = {
    kind: 'work',
    section: section.kind,
    blockId: section.id || section.kind,
    exId: item.exId,
    name: item.name,
    anim: item.anim,
    mode: item.mode,
    perSide: !!item.perSide,
    stageIdx: item.stageIdx,
    stageLabel: item.stageLabel,
    tempo: item.tempo || null,
    hintTempo: item.hintTempo || null,
    slow: !!item.slow || !!item.hintTempo,
    load: item.load || null,
    input: !!item.input,
    progression: !!item.progression,
    ...extra,
  };
  if (item.mode === 'time') step.sec = item.sec;
  else step.target = item.target;
  step.targetText = item.mode === 'time' ? targetText('time', item.sec, item.perSide) : targetText('reps', item.target, item.perSide);
  return step;
}

export function buildSteps(plan) {
  const steps = [];
  const dumbbells = [null, null]; // aktuell beladene Gewichte (Hantel 1, Hantel 2)
  let pendingGap = null; // Pause vor dem nächsten Abschnitt

  const pushRest = (sec, opts = {}) => {
    if (!sec || sec <= 0) return;
    steps.push({ kind: 'rest', sec, transition: !!opts.transition, label: opts.label || (opts.transition ? 'Übergang' : 'Pause') });
  };

  plan.sections.forEach((section, sIdx) => {
    const isBlock = section.kind === 'block';
    // Übergang/Setup vor dem Abschnitt
    if (sIdx > 0) {
      const need = isBlock ? dumbbellNeed(section) : null;
      let needsSetup = false;
      if (need) {
        needsSetup = need.kind === 'pair'
          ? !(dumbbells[0] === need.kg && dumbbells[1] === need.kg)
          : !(dumbbells[0] === need.kg || dumbbells[1] === need.kg);
      }
      const gap = pendingGap ?? SECTION_TRANSITION;
      if (needsSetup) {
        steps.push({ kind: 'setup', sec: Math.max(SETUP_SEC, gap), text: setupText(need.load), load: need.load, label: 'Hantel-Setup' });
        if (need.kind === 'pair') { dumbbells[0] = need.kg; dumbbells[1] = need.kg; } else if (dumbbells[0] !== need.kg && dumbbells[1] !== need.kg) dumbbells[0] = need.kg;
      } else {
        pushRest(gap, { transition: pendingGap == null, label: pendingGap == null ? 'Übergang' : 'Pause' });
      }
    } else if (isBlock) {
      const need = dumbbellNeed(section);
      if (need) {
        steps.push({ kind: 'setup', sec: SETUP_SEC, text: setupText(need.load), load: need.load, label: 'Hantel-Setup' });
        dumbbells[0] = need.kg; if (need.kind === 'pair') dumbbells[1] = need.kg;
      }
    }
    pendingGap = null;

    if (!isBlock) {
      const n = section.items.length;
      section.items.forEach((item, i) => {
        if (i > 0) pushRest(TRANSITION, { transition: true });
        steps.push(workStep(item, section, {
          blockLabel: `${section.label} · ${i + 1}/${n}`,
          round: 1, rounds: 1,
        }));
      });
      return;
    }

    for (let r = 1; r <= section.rounds; r++) {
      section.items.forEach((item, i) => {
        const amrap = section.amrapLastRound && r === section.rounds && item.mode === 'reps';
        const label = section.type === 'straight'
          ? `${section.label} · Satz ${r}/${section.rounds}`
          : `${section.label} · Runde ${r}/${section.rounds}`;
        steps.push(workStep(item, section, { blockLabel: label, round: r, rounds: section.rounds, amrap }));
        if (i < section.items.length - 1) pushRest(section.rest);
      });
      if (r < section.rounds) pushRest(section.type === 'straight' ? section.rest : section.roundRest);
    }
    pendingGap = section.type === 'straight' ? section.rest : section.roundRest;
  });

  // Vorschau "Als Nächstes" für jeden Schritt
  for (let i = 0; i < steps.length; i++) {
    const next = steps.slice(i + 1).find((s) => s.kind === 'work');
    steps[i].nextName = next ? next.name : null;
    steps[i].nextIndex = next ? steps.indexOf(next) : null;
  }
  return steps;
}

/** Geschätzte Dauer eines einzelnen Schritts in Sekunden. */
export function estimateStepSeconds(step) {
  if (step.kind !== 'work') return step.sec || 0;
  if (step.mode === 'time') return step.sec * (step.perSide ? 2 : 1);
  const reps = Math.round((step.target[0] + step.target[1]) / 2);
  const per = step.tempo || step.hintTempo ? 5 : 3;
  return (reps * per + 5) * (step.perSide ? 2 : 1);
}

export function estimateSeconds(steps) {
  return steps.reduce((sum, s) => sum + estimateStepSeconds(s), 0);
}

export function workSteps(steps) {
  return steps.filter((s) => s.kind === 'work');
}
