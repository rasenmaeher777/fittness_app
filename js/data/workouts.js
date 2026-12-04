// Basis-Workouts (Phase "Fundament", Dauer "mittel"). Phasen-, Dauer-, Intensitäts- und
// Ausrüstungsregeln wendet logic/program.js an.
// Blocktypen: straight (gerade Sätze), superset, circuit (Zirkel), flow (Mobility-Abfolge).
// rest = Pause zwischen Übungen bzw. Sätzen, roundRest = Pause nach einer Runde.
// kurz = Blöcke, die bei "5–10 Min" bleiben (Standard: der erste Block).
// stil: 'sanft' = eigene Einsteiger-Workouts: Zirkel mit leichten Übungen, nie bis zum Muskelversagen.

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
    kurz: ['A', 'E'],
  },

  // ---------------- Ganzkörper (Normal/Fordernd bei 3–4 Trainingstagen) ----------------
  gk_a: {
    id: 'gk_a', name: 'Ganzkörper A', kind: 'normal', focus: ['Beine', 'Brust', 'Rücken'], phaseBlockA: true,
    warmup: [t('armkreisen', 30), t('hampelmann', 45), t('kniebeuge_kg', 45), t('inchworm', 45)],
    blocks: [
      { id: 'A', type: 'superset', rounds: 3, rest: 30, roundRest: 60, items: [{ ex: 'goblet_squat' }, { ex: 'liegestuetze' }] },
      { id: 'B', type: 'superset', rounds: 2, rest: 30, roundRest: 60, items: [{ ex: 'rudern_einarmig' }, { ex: 'hip_thrust' }] },
      { id: 'C', type: 'superset', rounds: 2, rest: 15, roundRest: 45, items: [{ ex: 'seitheben' }, { ex: 'dead_bug' }] },
    ],
    cooldown: [ps('hueftbeuger', 30), ps('brust_wand', 30)],
  },
  gk_b: {
    id: 'gk_b', name: 'Ganzkörper B', kind: 'normal', focus: ['Beine einbeinig', 'Schultern', 'Rücken'], phaseBlockA: true,
    warmup: WARMUP_LEGS,
    blocks: [
      { id: 'A', type: 'straight', rounds: 3, rest: 45, items: [{ ex: 'bulgarian' }] },
      { id: 'B', type: 'superset', rounds: 3, rest: 30, roundRest: 60, items: [{ ex: 'schulterdruecken' }, { ex: 'rdl' }] },
      { id: 'C', type: 'superset', rounds: 2, rest: 30, roundRest: 45, items: [{ ex: 'pullover' }, { ex: 'hollow' }] },
    ],
    cooldown: [ps('hueftbeuger', 30), t('kindhaltung', 45)],
  },
  gk_c: {
    id: 'gk_c', name: 'Ganzkörper C', kind: 'normal', focus: ['Po', 'Arme', 'Rumpf'], phaseBlockA: true,
    warmup: [t('armkreisen', 30), t('hampelmann', 45), t('hueftkreisen', 30), t('ausfall_wechsel', 45)],
    blocks: [
      { id: 'A', type: 'superset', rounds: 3, rest: 30, roundRest: 60, items: [{ ex: 'rueckwaerts_ausfall' }, { ex: 'bodendruecken' }] },
      { id: 'B', type: 'superset', rounds: 2, rest: 30, roundRest: 60, items: [{ ex: 'sumo_squat' }, { ex: 'bizeps_curls' }] },
      { id: 'C', type: 'circuit', rounds: 2, rest: 15, roundRest: 45, items: [{ ex: 'stuhl_dips' }, { ex: 'plank_tippen' }, { ex: 'seitstuetz' }] },
    ],
    cooldown: [ps('brust_wand', 30), ps('hueftbeuger', 30)],
  },

  // ---------------- Sanft: Ganzkörper-Zirkel mit leichten Übungen ----------------
  sanft_a: {
    id: 'sanft_a', name: 'Kraft-Basis', kind: 'normal', stil: 'sanft', focus: ['Ganzkörper', 'Grundübungen'], phaseBlockA: true,
    warmup: [t('armkreisen', 30), t('hampelmann', 45), t('kniebeuge_kg', 30), t('katze_kuh', 30)],
    blocks: [
      { id: 'A', label: 'Zirkel', type: 'circuit', rounds: 2, rest: 20, roundRest: 60, items: [{ ex: 'kniebeuge' }, { ex: 'wand_liegestuetze' }, { ex: 'hip_thrust' }, { ex: 'bird_dog', sec: 40 }] },
      { id: 'B', label: 'Zirkel 2', type: 'circuit', rounds: 2, rest: 20, roundRest: 45, items: [{ ex: 'rudern_einarmig' }, { ex: 'dead_bug' }, { ex: 'wadenheben' }] },
    ],
    cooldown: [t('kindhaltung', 45), ps('brust_wand', 30)],
  },
  sanft_b: {
    id: 'sanft_b', name: 'Beine & Balance', kind: 'normal', stil: 'sanft', focus: ['Beine', 'Gleichgewicht', 'Rumpf'], phaseBlockA: true,
    warmup: [t('hueftkreisen', 30), t('hampelmann', 45), t('kniebeuge_kg', 30), t('armkreisen', 30)],
    blocks: [
      { id: 'A', label: 'Zirkel', type: 'circuit', rounds: 2, rest: 20, roundRest: 60, items: [{ ex: 'rueckwaerts_ausfall' }, { ex: 'wandsitzen' }, { ex: 'einbein_kreuzheben' }, { ex: 'wadenheben' }] },
      { id: 'B', label: 'Zirkel 2', type: 'circuit', rounds: 2, rest: 20, roundRest: 45, items: [{ ex: 'wand_liegestuetze' }, { ex: 'seitstuetz' }, { ex: 'superman', sec: 30 }] },
    ],
    cooldown: [ps('hueftbeuger', 30), ps('beinrueckseite', 30)],
  },
  sanft_c: {
    id: 'sanft_c', name: 'Haltung & Oberkörper', kind: 'normal', stil: 'sanft', focus: ['Rücken', 'Schultern', 'Rumpf'], phaseBlockA: true,
    warmup: [t('armkreisen', 30), t('katze_kuh', 30), t('hampelmann', 45), t('superman', 30)],
    blocks: [
      { id: 'A', label: 'Zirkel', type: 'circuit', rounds: 2, rest: 20, roundRest: 60, items: [{ ex: 'rudern_einarmig' }, { ex: 'wand_liegestuetze' }, { ex: 'ytw' }, { ex: 'kniebeuge' }] },
      { id: 'B', label: 'Zirkel 2', type: 'circuit', rounds: 2, rest: 20, roundRest: 45, items: [{ ex: 'bizeps_curls' }, { ex: 'plank_tippen' }, { ex: 'hip_thrust' }] },
    ],
    cooldown: [ps('brust_wand', 30), t('kindhaltung', 45)],
  },
  sanft_finale: {
    id: 'sanft_finale', name: 'Sanftes Wochenfinale', kind: 'sunday', stil: 'sanft', focus: ['Ganzkörper'], phaseBlockA: true, sunday: true,
    warmup: [t('hampelmann', 45), t('armkreisen', 30), t('kniebeuge_kg', 30), t('katze_kuh', 30), t('hueftkreisen', 30)],
    blocks: [
      { id: 'A', label: 'Zirkel', type: 'circuit', rounds: 2, rest: 20, roundRest: 60, items: [{ ex: 'kniebeuge' }, { ex: 'wand_liegestuetze' }, { ex: 'hip_thrust' }, { ex: 'rudern_einarmig' }] },
      { id: 'B', label: 'Zirkel 2', type: 'circuit', rounds: 2, rest: 20, roundRest: 60, items: [{ ex: 'rueckwaerts_ausfall' }, { ex: 'ytw' }, { ex: 'wadenheben' }, { ex: 'bizeps_curls' }] },
      { id: 'C', label: 'Rumpf', type: 'circuit', rounds: 2, rest: 15, roundRest: 45, items: [{ ex: 'dead_bug' }, { ex: 'seitstuetz' }, { ex: 'bird_dog', sec: 40 }] },
    ],
    cooldown: [t('kindhaltung', 45), ps('hueftbeuger', 30), ps('brust_wand', 30)],
    kurz: ['A', 'C'],
  },

  rettungsring: {
    id: 'rettungsring', name: 'Rettungsring', kind: 'rescue', focus: ['Ganzkörper', '8 Minuten'],
    noPhase: true, noProgression: true, fixedDuration: true,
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

  // Optionales Extra (nicht im Wochenplan): Kraft- und Dehnhaltungen aus dem Yoga plus leichte Übungen.
  yoga: {
    id: 'yoga', name: 'Yoga-Flow', kind: 'yoga', focus: ['Kraft', 'Beweglichkeit', 'Balance'], calm: true,
    noPhase: true, noProgression: true, fixedDuration: true,
    warmup: [t('katze_kuh', 45), t('herabschauender_hund', 45), t('inchworm', 40), ps('weltbeste_dehnung', 30)],
    blocks: [
      {
        id: 'K', label: 'Kraft-Flow', type: 'circuit', rounds: 2, rest: 10, roundRest: 30,
        items: [t('stuhlhaltung', 40), ps('krieger_2', 30), ps('krieger_3', 20), t('chaturanga', 30), t('kobra', 25), t('kniebeuge_kg', 30)],
      },
      {
        id: 'B', label: 'Rumpf & Balance', type: 'circuit', rounds: 1, rest: 10,
        items: [t('boot', 30), { ex: 'seitstuetz', sec: 25 }, ps('baum', 30)],
      },
    ],
    cooldown: [ps('taube', 45), ps('liegende_drehung', 30), t('kindhaltung', 60)],
  },
};

/** Workout je Programmtag bei täglichem Training (0 = Tag 1 = der Wochentag, an dem du gestartet bist). */
export const WEEK_PLAN = ['push', 'beine', 'mobility', 'pull', 'beine_rumpf', 'pump', 'sonntag'];

/**
 * Wochenpläne je Stil und Anzahl Trainingstage: der n-te Trainingstag einer Programmwoche
 * bekommt das n-te Workout. Weniger Tage = mehr Ganzkörper, Wochenfinale nur bei 5–7 Tagen.
 * "Fordernd" nutzt die normalen Pläne (mit eigenen Regeln in logic/program.js).
 */
export const WEEK_PLANS = {
  normal: {
    7: WEEK_PLAN,
    6: ['push', 'beine', 'pull', 'beine_rumpf', 'pump', 'sonntag'],
    5: ['push', 'beine', 'pull', 'beine_rumpf', 'sonntag'],
    4: ['gk_a', 'gk_b', 'pump', 'gk_c'],
    3: ['gk_a', 'gk_b', 'gk_c'],
  },
  sanft: {
    7: ['sanft_a', 'sanft_b', 'mobility', 'sanft_c', 'sanft_a', 'mobility', 'sanft_finale'],
    6: ['sanft_a', 'sanft_b', 'mobility', 'sanft_c', 'sanft_a', 'sanft_finale'],
    5: ['sanft_a', 'sanft_b', 'sanft_c', 'mobility', 'sanft_finale'],
    4: ['sanft_a', 'sanft_b', 'sanft_c', 'mobility'],
    3: ['sanft_a', 'sanft_b', 'sanft_c'],
  },
};
