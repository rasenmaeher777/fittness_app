// Basis-Workouts (Phase "Fundament"). Phasenregeln wendet logic/program.js an.
// Blocktypen: straight (gerade Sätze), superset, circuit (Zirkel), flow (Mobility-Abfolge).
// rest = Pause zwischen Übungen bzw. Sätzen, roundRest = Pause nach einer Runde.

const t = (ex, sec, extra = {}) => ({ ex, sec, ...extra });
const ps = (ex, sec) => ({ ex, sec, perSide: true });

const WARMUP_LEGS = [t('hampelmann', 45), t('kniebeuge_kg', 45), t('hueftkreisen', 30), t('ausfall_wechsel', 45)];

export const WORKOUTS = {
  push: {
    id: 'push', name: 'Push', kind: 'normal', focus: ['Brust', 'Schultern', 'Trizeps'], phaseBlockA: true,
    warmup: [t('armkreisen', 30), t('hampelmann', 45), t('inchworm', 45), t('katze_kuh', 30)],
    blocks: [
      { id: 'A', type: 'superset', rounds: 3, rest: 30, roundRest: 60, items: [{ ex: 'liegestuetze' }, { ex: 'schulterdruecken' }] },
      { id: 'B', type: 'superset', rounds: 2, rest: 30, roundRest: 60, items: [{ ex: 'bodendruecken' }, { ex: 'stuhl_dips' }] },
      { id: 'C', type: 'straight', rounds: 2, rest: 45, items: [{ ex: 'seitheben' }] },
    ],
    cooldown: [ps('brust_wand', 30)],
  },
  beine: {
    id: 'beine', name: 'Beine & Po', kind: 'normal', focus: ['Oberschenkel', 'Po', 'Waden'], phaseBlockA: true,
    warmup: WARMUP_LEGS,
    blocks: [
      { id: 'A', type: 'straight', rounds: 3, rest: 60, items: [{ ex: 'goblet_squat' }] },
      { id: 'B', type: 'superset', rounds: 3, rest: 30, roundRest: 60, items: [{ ex: 'rdl' }, { ex: 'hip_thrust' }] },
      { id: 'C', type: 'circuit', rounds: 2, rest: 15, roundRest: 45, items: [{ ex: 'wadenheben' }, { ex: 'wandsitzen' }, { ex: 'dead_bug' }] },
    ],
    cooldown: [ps('hueftbeuger', 30)],
  },
  mobility: {
    id: 'mobility', name: 'Mobility & Core', kind: 'mobility', focus: ['Beweglichkeit', 'Rumpf'], calm: true,
    noPhase: true, noProgression: true,
    warmup: [],
    blocks: [
      {
        id: 'M', type: 'flow', rounds: 1, items: [
          t('katze_kuh', 45), ps('weltbeste_dehnung', 45), t('huefte_9090', 60), ps('hueftbeuger', 45),
          ps('open_book', 45), t('tiefe_hocke', 45), ps('beinrueckseite', 45), t('bird_dog', 45),
          t('dead_bug', 40), { ex: 'seitstuetz', useStage: true }, t('kindhaltung', 60),
        ],
      },
    ],
    cooldown: [],
  },
  pull: {
    id: 'pull', name: 'Pull & Arme', kind: 'normal', focus: ['Rücken', 'Hintere Schulter', 'Bizeps'], phaseBlockA: true,
    warmup: [t('armkreisen', 30), t('hampelmann', 45), t('katze_kuh', 30), t('superman', 30)],
    blocks: [
      { id: 'A', type: 'straight', rounds: 3, rest: 45, items: [{ ex: 'rudern_einarmig' }] },
      { id: 'B', type: 'superset', rounds: 3, rest: 30, roundRest: 45, items: [{ ex: 'pullover' }, { ex: 'ytw' }] },
      { id: 'C', type: 'superset', rounds: 2, rest: 30, roundRest: 45, items: [{ ex: 'bizeps_curls' }, { ex: 'hollow' }] },
    ],
    cooldown: [t('kindhaltung', 45), ps('brust_wand', 30)],
  },
  beine_rumpf: {
    id: 'beine_rumpf', name: 'Beine & Rumpf', kind: 'normal', focus: ['Beine einbeinig', 'Rumpf'], phaseBlockA: true,
    warmup: WARMUP_LEGS,
    blocks: [
      { id: 'A', type: 'straight', rounds: 3, rest: 45, items: [{ ex: 'bulgarian' }] },
      { id: 'B', type: 'superset', rounds: 2, rest: 30, roundRest: 60, items: [{ ex: 'sumo_squat' }, { ex: 'einbein_kreuzheben' }] },
      { id: 'C', type: 'circuit', rounds: 2, rest: 15, roundRest: 45, items: [{ ex: 'hollow' }, { ex: 'plank_tippen' }, { ex: 'reverse_crunch' }, { ex: 'seitstuetz' }] },
    ],
    cooldown: [ps('hueftbeuger', 30)],
  },
  pump: {
    id: 'pump', name: 'Oberkörper-Pump', kind: 'normal', focus: ['Ganzer Oberkörper'], phaseBlockA: false,
    warmup: [t('armkreisen', 30), t('hampelmann', 45), t('inchworm', 45)],
    blocks: [
      {
        id: 'Z', label: 'Zirkel', type: 'circuit', rounds: 3, rest: 20, roundRest: 60, workSec: 40, zirkel: true, noInput: true,
        items: [
          { ex: 'enge_liegestuetze' },
          { ex: 'rudern_vorgebeugt', zirkelLoad: 'pair' },
          { ex: 'pike_liegestuetze' },
          { ex: 'bizeps_curls', zirkelLoad: 'pair' },
          { ex: 'trizeps_ueberkopf', zirkelLoad: 'one' },
        ],
      },
    ],
    cooldown: [ps('brust_wand', 30)],
    // Feedback am Ende: Übungen mit eigener Stufe + das gemeinsame Zirkel-Gewicht
    feedback: ['enge_liegestuetze', 'pike_liegestuetze', 'zirkel_gewicht'],
  },
  sonntag: {
    id: 'sonntag', name: 'Wochenfinale', kind: 'sunday', focus: ['Ganzkörper'], phaseBlockA: true, sunday: true,
    warmup: [t('hampelmann', 60), t('inchworm', 45), ps('weltbeste_dehnung', 30), t('kniebeuge_kg', 45), t('armkreisen', 30)],
    blocks: [
      { id: 'A', type: 'superset', rounds: 3, rest: 30, roundRest: 60, items: [{ ex: 'goblet_squat' }, { ex: 'liegestuetze' }] },
      { id: 'B', type: 'superset', rounds: 2, rest: 30, roundRest: 60, items: [{ ex: 'rudern_einarmig' }, { ex: 'rueckwaerts_ausfall' }] },
      { id: 'C', type: 'superset', rounds: 3, rest: 30, roundRest: 60, items: [{ ex: 'schulterdruecken' }, { ex: 'hip_thrust' }] },
      { id: 'D', type: 'superset', rounds: 2, rest: 30, roundRest: 45, items: [{ ex: 'bizeps_curls' }, { ex: 'stuhl_dips' }] },
      { id: 'E', type: 'circuit', rounds: 2, rest: 15, roundRest: 45, items: [{ ex: 'mountain_climbers', sec: 30 }, { ex: 'hollow' }, { ex: 'seitstuetz' }] },
    ],
    cooldown: [t('kindhaltung', 60), ps('hueftbeuger', 30), ps('brust_wand', 30)],
  },
  rettungsring: {
    id: 'rettungsring', name: 'Rettungsring', kind: 'rescue', focus: ['Ganzkörper', '8 Minuten'],
    noPhase: true, noProgression: true,
    warmup: [],
    blocks: [
      {
        id: 'R', label: 'Zirkel', type: 'circuit', rounds: 2, rest: 20, roundRest: 20, workSec: 40, noInput: true,
        items: [
          { ex: 'kniebeuge_kg' },
          { ex: 'liegestuetze', fixedStage: 0 },
          { ex: 'rueckwaerts_ausfall', fixedStage: 0 },
          { ex: 'plank_tippen', fixedStage: 0 },
        ],
      },
    ],
    cooldown: [],
  },
};

/** Workout je Programmtag (0 = Tag 1 = der Wochentag, an dem du gestartet bist). */
export const WEEK_PLAN = ['push', 'beine', 'mobility', 'pull', 'beine_rumpf', 'pump', 'sonntag'];

export const WORKOUT_LIST = WEEK_PLAN.map((id) => WORKOUTS[id]);
