// Keyframes je Übung. Frame = [pose, Dauer bis zur nächsten Pose (s), Halteanteil 0–1].
// slow: Segmente, die bei Tempo-Stufen verlangsamt werden (Abwärtsphase).
// Koordinaten: viewBox 200×200, Knöchel stehen bei y=182, Boden bei y=188.

const FL = 182;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const dirv = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
const angTo = (f, t) => deg(Math.atan2(t[0] - f[0], t[1] - f[1]));
const TORSO = 46;

/** Hüfte so platzieren, dass die Schulter an `sh` liegt. */
const fromShoulder = (sh, torso) => {
  const d = dirv(torso);
  return [sh[0] - d[0] * TORSO, sh[1] - d[1] * TORSO];
};

/** Gerader Körper vom Knöchel (ax, ay) bis zur Schulterhöhe sy. */
function bodyLine(ax, ay, sy) {
  const len = 70 + TORSO;
  const dy = ay - sy;
  const dx = Math.sqrt(Math.max(0, len * len - dy * dy));
  const t = 70 / len;
  const hip = [ax + dx * t, ay - dy * t];
  return { hip, torso: angTo(hip, [ax + dx, sy]), shoulder: [ax + dx, sy] };
}

function plank(ax, ay, sy, hands, extra = {}) {
  const b = bodyLine(ax, ay, sy);
  return {
    hip: b.hip, torso: b.torso,
    legN: { to: [ax, ay], bend: 1 }, legF: { to: [ax - 3, ay], bend: 1 }, footN: 10,
    armN: { to: hands, bend: -1 }, armF: { to: [hands[0] - 3, hands[1]], bend: -1 },
    ...extra,
  };
}

const stand = (x = 100, extra = {}) => ({
  hip: [x, 112], torso: 180,
  armN: { a: [6, 3] }, armF: { a: [-6, -3] },
  legN: { to: [x + 3, FL], bend: 1 }, legF: { to: [x - 3, FL], bend: 1 },
  ...extra,
});

const standFront = (extra = {}) => ({
  hip: [100, 112], torso: 180,
  arm: { a: [10, 4] }, leg: { a: [2, 2] },
  ...extra,
});

// Vierfüßlerstand
const quad = (x = 72, extra = {}) => {
  const hip = [x, 147];
  const sh = [x + 43.5, 132];
  return {
    hip, torso: angTo(hip, sh),
    legN: { a: [0, -90] }, legF: { a: [0, -90] }, footN: -90,
    armN: { to: [sh[0], FL], bend: -1 }, armF: { to: [sh[0] - 2, FL], bend: -1 },
    ...extra,
  };
};

// Rückenlage, Kopf rechts
const supine = (hipX, extra = {}) => ({
  hip: [hipX, 178], torso: 90, head: 0,
  armN: { a: [-90, -90] }, armF: { a: [-90, -90] },
  legN: { a: [-90, -90] }, legF: { a: [-90, -90] }, footN: 180,
  ...extra,
});

const DB2 = [{ type: 'db', at: 'handF', mode: 'disc', far: true }, { type: 'db', at: 'handN', mode: 'disc' }];
const DB2_FRONT_H = [{ type: 'db', at: 'handL', mode: 'h' }, { type: 'db', at: 'handR', mode: 'h' }];
const DB2_FRONT_DISC = [{ type: 'db', at: 'handL', mode: 'disc' }, { type: 'db', at: 'handR', mode: 'disc' }];

export const ANIMATIONS = {
  _fallback: { view: 'side', props: {}, frames: [[stand(), 1], [stand(100, { armN: { a: [20, 30] } }), 1]] },

  // ---------------- Aufwärmen & Mobility ----------------
  armkreisen: {
    view: 'side', props: {}, ease: 'linear',
    frames: [0, 90, 180, 270, 360].map((a, i, arr) => [
      stand(100, { armN: { a: [a + 4, a + 4] }, armF: { a: [a - 10, a - 10] } }),
      i === arr.length - 1 ? 0 : 0.45,
    ]),
  },
  hampelmann: {
    view: 'front', props: {},
    frames: [
      [standFront({ arm: { a: [12, 6] } }), 0.38, 0.1],
      [standFront({ hip: [100, 117], arm: { a: [158, 168] }, leg: { a: [21, 21] }, footR: 80 }), 0.38, 0.1],
    ],
  },
  hampelmann_leise: {
    view: 'front', props: {},
    frames: [
      [standFront({ arm: { a: [12, 6] } }), 0.45, 0.15],
      [standFront({ hip: [96, 114], arm: { a: [160, 170] }, legR: { to: [131, FL], bend: 1 }, legL: { a: [-2, -2] } }), 0.45, 0.15],
      [standFront({ arm: { a: [12, 6] } }), 0.45, 0.15],
      [standFront({ hip: [104, 114], arm: { a: [160, 170] }, legL: { to: [69, FL], bend: -1 }, legR: { a: [2, 2] } }), 0.45, 0.15],
    ],
  },
  inchworm: {
    view: 'side', props: {},
    frames: [
      [stand(52), 0.9, 0.2],
      [{ hip: [50, 108], torso: 18, head: -10, legN: { to: [55, FL], bend: 1 }, legF: { to: [52, FL], bend: 1 }, armN: { to: [82, FL], bend: -1 }, armF: { to: [79, FL], bend: -1 } }, 1.0],
      [plank(55, 176, 132, [162, FL], { footN: 8 }), 1.0, 0.3],
      [{ hip: [50, 108], torso: 18, head: -10, legN: { to: [55, FL], bend: 1 }, legF: { to: [52, FL], bend: 1 }, armN: { to: [82, FL], bend: -1 }, armF: { to: [79, FL], bend: -1 } }, 0.9],
    ],
  },
  katze_kuh: {
    view: 'side', props: {},
    frames: [
      [quad(72, { arch: 15, head: -55 }), 1.4, 0.25],
      [quad(72, { arch: -11, head: 35 }), 1.4, 0.25],
    ],
  },
  kniebeuge_kg: {
    view: 'side', props: {},
    frames: [
      [stand(96, { torso: 176, armN: { a: [70, 80] }, armF: { a: [66, 76] }, legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 } }), 0.9, 0.15],
      [{ hip: [76, 148], torso: 140, armN: { a: [92, 92] }, armF: { a: [88, 88] }, legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 } }, 0.8, 0.15],
    ],
  },
  hueftkreisen: {
    view: 'front', props: {}, ease: 'linear',
    frames: [
      [standFront({ hip: [92, 113], torso: 174, arm: { rel: [10, -42], bend: 1 }, legR: { to: [109, FL], bend: 1 }, legL: { to: [91, FL], bend: -1 } }), 0.55],
      [standFront({ hip: [100, 109], torso: 180, arm: { rel: [10, -42], bend: 1 }, legR: { to: [109, FL], bend: 1 }, legL: { to: [91, FL], bend: -1 } }), 0.55],
      [standFront({ hip: [108, 113], torso: 186, arm: { rel: [10, -42], bend: 1 }, legR: { to: [109, FL], bend: 1 }, legL: { to: [91, FL], bend: -1 } }), 0.55],
      [standFront({ hip: [100, 116], torso: 180, arm: { rel: [10, -42], bend: 1 }, legR: { to: [109, FL], bend: 1 }, legL: { to: [91, FL], bend: -1 } }), 0.55],
    ],
  },
  ausfall_wechsel: {
    view: 'side', props: {},
    frames: [
      [stand(92), 0.7, 0.15],
      [{ hip: [100, 140], torso: 178, armN: { a: [-8, -4] }, armF: { a: [8, 4] }, legN: { to: [136, FL], bend: 1 }, legF: { to: [58, 176], bend: 1 }, footF: 62 }, 0.7, 0.2],
      [stand(92), 0.7, 0.15],
      [{ hip: [100, 140], torso: 178, armN: { a: [8, 4] }, armF: { a: [-8, -4] }, legF: { to: [136, FL], bend: 1 }, legN: { to: [58, 176], bend: 1 }, footN: 62, footF: 90 }, 0.7, 0.2],
    ],
  },
  superman: {
    view: 'side', props: {},
    frames: [
      [{ hip: [86, 178], torso: 90, head: 0, armN: { a: [90, 90] }, armF: { a: [90, 90] }, legN: { a: [-90, -90] }, legF: { a: [-90, -90] }, footN: -90 }, 1.1, 0.2],
      [{ hip: [86, 178], torso: 97, arch: -7, head: 6, armN: { a: [104, 104] }, armF: { a: [102, 102] }, legN: { a: [-99, -99] }, legF: { a: [-97, -97] }, footN: -100 }, 1.3, 0.5],
    ],
  },
  weltbeste_dehnung: {
    view: 'side', props: {},
    frames: [
      [{ hip: [92, 154], torso: 112, head: 0, legN: { to: [138, FL], bend: 1 }, legF: { to: [26, 177], bend: 1 }, footF: 62, armN: { to: [128, FL], bend: -1 }, armF: { to: [132, FL], bend: -1 } }, 1.2, 0.3],
      [{ hip: [92, 154], torso: 120, head: 40, legN: { to: [138, FL], bend: 1 }, legF: { to: [26, 177], bend: 1 }, footF: 62, armN: { a: [176, 176] }, armF: { to: [132, FL], bend: -1 } }, 1.3, 0.45],
    ],
  },
  huefte_9090: {
    view: 'front', props: {},
    frames: [
      [{ hip: [100, 176], torso: 184, arm: { to: [134, FL], bend: 1 }, legR: { abs: true, a: [96, 0], len: [1, 0.25] }, legL: { abs: true, a: [120, 80], len: [0.4, 1] }, footR: 90, footL: 90 }, 1.2, 0.3],
      [{ hip: [100, 176], torso: 180, arm: { to: [134, FL], bend: 1 }, legR: { abs: true, a: [155, 20] }, legL: { abs: true, a: [-155, -20] }, footR: 90, footL: -90 }, 0.9],
      [{ hip: [100, 176], torso: 176, arm: { to: [134, FL], bend: 1 }, legR: { abs: true, a: [-120, -80], len: [0.4, 1] }, legL: { abs: true, a: [-96, 0], len: [1, 0.25] }, footR: -90, footL: -90 }, 1.2, 0.3],
      [{ hip: [100, 176], torso: 180, arm: { to: [134, FL], bend: 1 }, legR: { abs: true, a: [155, 20] }, legL: { abs: true, a: [-155, -20] }, footR: 90, footL: -90 }, 0.9],
    ],
  },
  hueftbeuger: {
    view: 'side', props: { cushion: { x: 62, w: 26 } },
    frames: [
      [{ hip: [96, 144], torso: 180, legN: { to: [132, FL], bend: 1 }, legF: { a: [-24, -90] }, footF: -90, armN: { rel: [12, -44], bend: 1 }, armF: { rel: [10, -44], bend: 1 } }, 1.4, 0.3],
      [{ hip: [104, 147], torso: 186, arch: -4, legN: { to: [132, FL], bend: 1 }, legF: { a: [-36, -90] }, footF: -90, armN: { a: [182, 182] }, armF: { rel: [10, -44], bend: 1 } }, 1.6, 0.5],
    ],
  },
  open_book: {
    view: 'side', props: { floor: false },
    frames: [
      [{ hip: [70, 122], torso: 90, head: 0, legN: { a: [180, -90] }, legF: { a: [178, -92] }, footN: -90, armN: { a: [178, 178] }, armF: { a: [180, 180] } }, 1.5, 0.3],
      [{ hip: [70, 122], torso: 90, head: 0, legN: { a: [180, -90] }, legF: { a: [178, -92] }, footN: -90, armN: { a: [2, 2] }, armF: { a: [180, 180] } }, 1.5, 0.4],
    ],
  },
  tiefe_hocke: {
    view: 'side', props: {},
    frames: [
      [{ hip: [86, 164], torso: 154, head: 10, legN: { to: [104, FL], bend: 1 }, legF: { to: [101, FL], bend: 1 }, armN: { rel: [26, -26], bend: -1 }, armF: { rel: [24, -26], bend: -1 } }, 1.6, 0.2],
      [{ hip: [86, 166], torso: 150, head: 10, legN: { to: [104, FL], bend: 1 }, legF: { to: [101, FL], bend: 1 }, armN: { rel: [26, -26], bend: -1 }, armF: { rel: [24, -26], bend: -1 } }, 1.6, 0.2],
    ],
  },
  beinrueckseite: {
    view: 'side', props: { bed: { x: 132, w: 64, h: 44 } },
    frames: [
      [{ hip: [86, 113], torso: 176, legF: { to: [86, FL], bend: 1 }, legN: { to: [150, 140], bend: 1 }, footN: 160, armN: { a: [30, 40] }, armF: { a: [24, 34] } }, 1.4, 0.3],
      [{ hip: [84, 113], torso: 128, head: -10, legF: { to: [86, FL], bend: 1 }, legN: { to: [150, 140], bend: 1 }, footN: 160, armN: { a: [30, 28] }, armF: { a: [26, 24] } }, 1.6, 0.5],
    ],
  },
  brust_wand: {
    view: 'side', props: { wall: { x: 70 } },
    frames: [
      [stand(98, { armN: { to: [74, 44], bend: 1 }, armF: { a: [4, 2] } }), 1.5, 0.3],
      [stand(104, { torso: 172, armN: { to: [74, 44], bend: 1 }, armF: { a: [4, 2] }, legN: { to: [107, FL], bend: 1 }, legF: { to: [101, FL], bend: 1 } }), 1.6, 0.5],
    ],
  },
  bird_dog: {
    view: 'side', props: {},
    frames: [
      [quad(84), 0.9, 0.2],
      [quad(84, { armN: { a: [100, 100] }, legF: { a: [-92, -92] }, footF: -90 }), 0.9, 0.45],
      [quad(84), 0.9, 0.2],
      [quad(84, { armF: { a: [100, 100] }, legN: { a: [-92, -92] }, footN: -90 }), 0.9, 0.45],
    ],
  },
  kindhaltung: {
    view: 'side', props: {},
    frames: [
      [{ hip: [58, 164], torso: 80, head: -8, arch: 5, legN: { a: [60, -90] }, legF: { a: [60, -90] }, footN: -90, armN: { to: [170, 180], bend: 1 }, armF: { to: [168, 180], bend: 1 } }, 2, 0.2],
      [{ hip: [58, 162], torso: 82, head: -8, arch: 9, legN: { a: [62, -90] }, legF: { a: [62, -90] }, footN: -90, armN: { to: [170, 180], bend: 1 }, armF: { to: [168, 180], bend: 1 } }, 2, 0.2],
    ],
  },

  // ---------------- Push ----------------
  liegestuetze: {
    view: 'side', props: {}, slow: [0],
    frames: [
      [plank(36, 176, 132, [143, FL]), 1.0, 0.2],
      [plank(36, 176, 160, [143, FL]), 0.8, 0.1],
    ],
  },
  enge_liegestuetze: {
    view: 'side', props: {}, slow: [0],
    frames: [
      [plank(36, 176, 132, [141, FL], { armF: { to: [139, FL], bend: -1 } }), 1.0, 0.2],
      [plank(36, 176, 158, [141, FL], { armF: { to: [139, FL], bend: -1 } }), 0.8, 0.1],
    ],
  },
  stuhl_dips: {
    view: 'side', props: { chair: { x: 28, w: 52, seat: 42, back: 'left' }, wall: { x: 22 } },
    slow: [0],
    frames: [
      [{ hip: [84, 141], torso: 180, armN: { to: [78, 146], bend: -1 }, armF: { to: [74, 146], bend: -1 }, legN: { to: [148, FL], bend: 1 }, legF: { to: [145, FL], bend: 1 }, footN: 150 }, 1.0, 0.2],
      [{ hip: [86, 165], torso: 178, armN: { to: [78, 146], bend: -1 }, armF: { to: [74, 146], bend: -1 }, legN: { to: [148, FL], bend: 1 }, legF: { to: [145, FL], bend: 1 }, footN: 150 }, 0.8, 0.1],
    ],
  },
  pike_liegestuetze: {
    view: 'side', props: {}, slow: [0],
    frames: [
      [{ hip: [100, 108], torso: 40, head: 0, legN: { to: [76, 178], bend: 1 }, legF: { to: [73, 178], bend: 1 }, footN: 30, armN: { to: [160, FL], bend: -1 }, armF: { to: [157, FL], bend: -1 } }, 1.0, 0.2],
      [{ hip: [106, 118], torso: 62, head: 0, legN: { to: [76, 178], bend: 1 }, legF: { to: [73, 178], bend: 1 }, footN: 30, armN: { to: [160, FL], bend: -1 }, armF: { to: [157, FL], bend: -1 } }, 0.8, 0.1],
    ],
  },
  schulterdruecken: {
    view: 'front', props: { chair: { x: 74, w: 52, seat: 38, back: 'front' } }, slow: [1],
    gear: DB2_FRONT_H,
    frames: [
      [{ hip: [100, 145], torso: 180, arm: { a: [94, 178] }, leg: { a: [90, 0], len: [0.45, 1] }, footR: 90 }, 0.8, 0.2],
      [{ hip: [100, 145], torso: 180, arm: { a: [162, 176] }, leg: { a: [90, 0], len: [0.45, 1] }, footR: 90 }, 1.0, 0.25],
    ],
  },
  bodendruecken: {
    view: 'side', props: {}, slow: [1], gear: DB2,
    frames: [
      [supine(74, { legN: { to: [44, FL], bend: -1 }, legF: { to: [41, FL], bend: -1 }, footN: 90, armN: { a: [180, 180] }, armF: { a: [178, 178] } }), 0.8, 0.2],
      [supine(74, { legN: { to: [44, FL], bend: -1 }, legF: { to: [41, FL], bend: -1 }, footN: 90, armN: { to: [104, 154], bend: 1 }, armF: { to: [102, 154], bend: 1 } }), 1.0, 0.25],
    ],
  },
  seitheben: {
    view: 'front', props: {}, slow: [1], gear: DB2_FRONT_DISC,
    frames: [
      [standFront({ arm: { a: [14, 10] } }), 0.9, 0.2],
      [standFront({ arm: { a: [86, 80] } }), 1.0, 0.25],
    ],
  },
  trizeps_ueberkopf: {
    view: 'side', props: { chair: { x: 64, w: 52, seat: 38, back: 'left' } }, slow: [0],
    gear: [{ type: 'db', at: 'hands', mode: 'v' }],
    frames: [
      [{ hip: [90, 147], torso: 180, legN: { a: [90, 0] }, legF: { a: [88, 0] }, armN: { a: [174, 178] }, armF: { a: [172, 176] } }, 1.0, 0.2],
      [{ hip: [90, 147], torso: 180, legN: { a: [90, 0] }, legF: { a: [88, 0] }, armN: { a: [168, -22] }, armF: { a: [166, -24] } }, 0.9, 0.15],
    ],
  },

  // ---------------- Pull ----------------
  rudern_einarmig: {
    view: 'side', props: { bed: { x: 40, w: 150, h: 42 } }, slow: [1],
    gear: [{ type: 'db', at: 'handN', mode: 'disc' }],
    frames: [
      [{ hip: [78, 110], torso: 108, legN: { to: [76, FL], bend: 1 }, legF: { a: [0, -90] }, footF: -90, armF: { to: [121, 145], bend: -1 }, armN: { a: [2, 2] } }, 0.8, 0.2],
      [{ hip: [78, 110], torso: 106, legN: { to: [76, FL], bend: 1 }, legF: { a: [0, -90] }, footF: -90, armF: { to: [121, 145], bend: -1 }, armN: { to: [104, 116], bend: -1 } }, 1.0, 0.3],
    ],
  },
  rudern_vorgebeugt: {
    view: 'side', props: {}, slow: [1], gear: DB2,
    frames: [
      [{ hip: [82, 120], torso: 133, head: -10, legN: { to: [97, FL], bend: 1 }, legF: { to: [94, FL], bend: 1 }, armN: { a: [2, 2] }, armF: { a: [-2, -2] } }, 0.8, 0.2],
      [{ hip: [82, 120], torso: 133, head: -10, legN: { to: [97, FL], bend: 1 }, legF: { to: [94, FL], bend: 1 }, armN: { to: [100, 116], bend: -1 }, armF: { to: [98, 116], bend: -1 } }, 1.0, 0.3],
    ],
  },
  pullover: {
    view: 'side', props: {}, slow: [0], gear: [{ type: 'db', at: 'hands', mode: 'disc' }],
    frames: [
      [supine(74, { legN: { to: [44, FL], bend: -1 }, legF: { to: [41, FL], bend: -1 }, footN: 90, armN: { a: [176, 170] }, armF: { a: [176, 170] } }), 1.1, 0.2],
      [supine(74, { legN: { to: [44, FL], bend: -1 }, legF: { to: [41, FL], bend: -1 }, footN: 90, armN: { a: [104, 96] }, armF: { a: [104, 96] } }), 1.0, 0.2],
    ],
  },
  ytw: {
    view: 'front', props: { floor: false },
    frames: [
      [standFront({ hip: [100, 120], arm: { a: [148, 152] } }), 1.3, 0.6],
      [standFront({ hip: [100, 120], arm: { a: [90, 90] } }), 1.3, 0.6],
      [standFront({ hip: [100, 120], arm: { a: [58, 150] } }), 1.3, 0.6],
    ],
  },
  bizeps_curls: {
    view: 'side', props: {}, slow: [1], gear: DB2,
    frames: [
      [stand(98, { armN: { a: [4, 8] }, armF: { a: [0, 4] } }), 0.8, 0.15],
      [stand(98, { armN: { a: [4, 150] }, armF: { a: [0, 146] } }), 1.0, 0.25],
    ],
  },

  // ---------------- Beine ----------------
  goblet_squat: {
    view: 'side', props: {}, slow: [0], gear: [{ type: 'db', at: 'hands', mode: 'v' }],
    frames: [
      [stand(94, { torso: 177, armN: { rel: [18, -16], bend: -1 }, armF: { rel: [16, -16], bend: -1 }, legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 } }), 1.0, 0.15],
      [{ hip: [78, 150], torso: 148, armN: { rel: [18, -16], bend: -1 }, armF: { rel: [16, -16], bend: -1 }, legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 } }, 0.8, 0.15],
    ],
  },
  bulgarian: {
    view: 'side', props: { bed: { x: 6, w: 50, h: 42 } }, slow: [0],
    frames: [
      [{ hip: [94, 117], torso: 178, armN: { a: [6, 3] }, armF: { a: [-6, -3] }, legN: { to: [124, FL], bend: 1 }, legF: { to: [50, 141], bend: 1 }, footF: -90 }, 1.0, 0.15],
      [{ hip: [92, 148], torso: 172, armN: { a: [6, 3] }, armF: { a: [-6, -3] }, legN: { to: [124, FL], bend: 1 }, legF: { to: [50, 141], bend: 1 }, footF: -90 }, 0.8, 0.15],
    ],
  },
  rdl: {
    view: 'side', props: {}, slow: [0], gear: DB2,
    frames: [
      [stand(94, { legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 }, armN: { a: [4, 4] }, armF: { a: [0, 0] } }), 1.0, 0.15],
      [{ hip: [72, 117], torso: 112, head: -6, legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 }, armN: { a: [-14, -14] }, armF: { a: [-17, -17] } }, 0.9, 0.15],
    ],
  },
  hip_thrust: {
    view: 'side', props: { bed: { x: 118, w: 80, h: 44 } }, slow: [1],
    frames: [
      [{ hip: fromShoulder([126, 140], 128), torso: 128, head: -20, legN: { to: [58, FL], bend: -1 }, legF: { to: [55, FL], bend: -1 }, armN: { a: [-40, -60] }, armF: { a: [-40, -60] } }, 0.9, 0.15],
      [{ hip: fromShoulder([126, 140], 92), torso: 92, head: -30, legN: { to: [58, FL], bend: -1 }, legF: { to: [55, FL], bend: -1 }, armN: { a: [-40, -60] }, armF: { a: [-40, -60] } }, 0.9, 0.35],
    ],
  },
  wadenheben: {
    view: 'side', props: { step: { x: 88, w: 34, h: 13 }, wall: { x: 158 } }, slow: [1],
    frames: [
      [{ hip: [98, 105], torso: 179, armN: { to: [151, 82], bend: -1 }, armF: { a: [-4, -2] }, legN: { to: [100, 175], bend: 1 }, legF: { a: [10, -60] }, footN: 118, footF: 30 }, 0.8, 0.2],
      [{ hip: [98, 92], torso: 179, armN: { to: [151, 82], bend: -1 }, armF: { a: [-4, -2] }, legN: { to: [100, 162], bend: 1 }, legF: { a: [10, -60] }, footN: 52, footF: 30 }, 1.0, 0.3],
    ],
  },
  wandsitzen: {
    view: 'side', props: { wall: { x: 50 } },
    frames: [
      [{ hip: [60, 147], torso: 180, legN: { a: [90, 0] }, legF: { a: [88, 0] }, armN: { a: [10, 20] }, armF: { a: [6, 16] } }, 1.6, 0.2],
      [{ hip: [60, 148], torso: 180, legN: { a: [90, 0] }, legF: { a: [88, 0] }, armN: { a: [12, 22] }, armF: { a: [8, 18] } }, 1.6, 0.2],
    ],
  },
  rueckwaerts_ausfall: {
    view: 'side', props: {}, slow: [0],
    frames: [
      [stand(104, { legF: { to: [108, FL], bend: 1 }, legN: { to: [102, FL], bend: 1 } }), 0.9, 0.2],
      [{ hip: [96, 141], torso: 178, armN: { a: [6, 3] }, armF: { a: [-6, -3] }, legF: { to: [116, FL], bend: 1 }, legN: { to: [50, 176], bend: 1 }, footN: 62 }, 0.9, 0.2],
    ],
  },
  sumo_squat: {
    view: 'front', props: {}, slow: [0], gear: [{ type: 'db', at: 'hands', mode: 'v' }],
    frames: [
      [standFront({ hip: [100, 116], arm: { to: [101, 160], bend: 1 }, leg: { to: [131, FL], bend: 1 }, footR: 60 }), 1.0, 0.15],
      [standFront({ hip: [100, 142], arm: { to: [101, 186], bend: 1 }, leg: { to: [131, FL], bend: 1 }, footR: 60 }), 0.8, 0.15],
    ],
  },
  einbein_kreuzheben: {
    view: 'side', props: {}, slow: [0],
    frames: [
      [stand(96, { legN: { to: [100, FL], bend: 1 }, legF: { a: [-6, -6] }, footF: 20 }), 1.0, 0.15],
      [{ hip: [92, 116], torso: 98, head: -8, legN: { to: [100, FL], bend: 1 }, legF: { a: [-98, -98] }, footF: 0, armN: { a: [2, 2] }, armF: { a: [-2, -2] } }, 0.9, 0.2],
    ],
  },

  // ---------------- Core ----------------
  plank_tippen: {
    view: 'side', props: {},
    frames: [
      [plank(36, 176, 132, [143, FL]), 0.45, 0.2],
      [plank(36, 176, 132, [143, FL], { armN: { rel: [8, -6], bend: -1 } }), 0.45, 0.3],
      [plank(36, 176, 132, [143, FL]), 0.45, 0.2],
      [plank(36, 176, 132, [143, FL], { armF: { rel: [8, -6], bend: -1 } }), 0.45, 0.3],
    ],
  },
  seitstuetz: {
    view: 'front', props: {},
    frames: [
      [{ hip: [86, 152], torso: 110, head: 0, armR: { abs: true, a: [0, 90], len: [1, 0.6] }, armL: { abs: true, a: [182, 182] }, legR: { abs: true, a: [-70, -70] }, legL: { abs: true, a: [-70, -70] }, footR: 20, footL: 20 }, 1.6, 0.3],
      [{ hip: [86, 149], torso: 111, head: 0, armR: { abs: true, a: [3, 90], len: [1, 0.6] }, armL: { abs: true, a: [182, 182] }, legR: { abs: true, a: [-71, -71] }, legL: { abs: true, a: [-71, -71] }, footR: 20, footL: 20 }, 1.6, 0.3],
    ],
  },
  hollow: {
    view: 'side', props: {},
    frames: [
      [{ hip: [96, 177], torso: 102, arch: 5, head: 8, armN: { a: [108, 108] }, armF: { a: [106, 106] }, legN: { a: [-104, -104] }, legF: { a: [-102, -102] }, footN: -100 }, 1.5, 0.3],
      [{ hip: [96, 177], torso: 104, arch: 6, head: 8, armN: { a: [110, 110] }, armF: { a: [108, 108] }, legN: { a: [-106, -106] }, legF: { a: [-104, -104] }, footN: -100 }, 1.5, 0.3],
    ],
  },
  reverse_crunch: {
    view: 'side', props: {}, slow: [1],
    frames: [
      [supine(96, { torso: 90, legN: { a: [178, -92] }, legF: { a: [176, -94] }, footN: -90, armN: { a: [-90, -90] }, armF: { a: [-90, -90] } }), 0.9, 0.2],
      [{ ...supine(0, {}), hip: fromShoulder([142, 178], 78), torso: 78, legN: { a: [150, -120] }, legF: { a: [148, -122] }, footN: -100, armN: { a: [-90, -90] }, armF: { a: [-90, -90] } }, 1.0, 0.25],
    ],
  },
  dead_bug: {
    view: 'side', props: {},
    frames: [
      [supine(90, { armN: { a: [180, 180] }, armF: { a: [178, 178] }, legN: { a: [180, -90] }, legF: { a: [178, -92] }, footN: -90 }), 0.9, 0.2],
      [supine(90, { armN: { a: [96, 96] }, armF: { a: [178, 178] }, legN: { a: [180, -90] }, legF: { a: [-94, -94] }, footN: -90, footF: -90 }), 0.9, 0.35],
      [supine(90, { armN: { a: [180, 180] }, armF: { a: [178, 178] }, legN: { a: [180, -90] }, legF: { a: [178, -92] }, footN: -90 }), 0.9, 0.2],
      [supine(90, { armN: { a: [180, 180] }, armF: { a: [96, 96] }, legN: { a: [-94, -94] }, legF: { a: [178, -92] }, footN: -90, footF: -90 }), 0.9, 0.35],
    ],
  },
  mountain_climbers: {
    view: 'side', props: {},
    frames: [
      [plank(36, 176, 134, [143, FL], { legN: { to: [100, 174], bend: 1 }, footN: 40 }), 0.28],
      [plank(36, 176, 134, [143, FL], { legF: { to: [97, 174], bend: 1 }, footF: 40 }), 0.28],
    ],
  },
  mountain_climbers_leise: {
    view: 'side', props: {},
    frames: [
      [plank(36, 176, 134, [143, FL]), 0.5, 0.2],
      [plank(36, 176, 134, [143, FL], { legN: { to: [100, 174], bend: 1 }, footN: 40 }), 0.6, 0.3],
      [plank(36, 176, 134, [143, FL]), 0.5, 0.2],
      [plank(36, 176, 134, [143, FL], { legF: { to: [97, 174], bend: 1 }, footF: 40 }), 0.6, 0.3],
    ],
  },
};

// ---------------- Ohne Hanteln & Sanft ----------------
Object.assign(ANIMATIONS, {
  kniebeuge: {
    view: 'side', props: { chair: { x: 38, w: 44, seat: 44, back: 'left' } }, slow: [0],
    frames: [
      [stand(96, { torso: 176, armN: { a: [70, 80] }, armF: { a: [66, 76] }, legN: { to: [102, FL], bend: 1 }, legF: { to: [99, FL], bend: 1 } }), 1.0, 0.15],
      [{ hip: [74, 141], torso: 144, armN: { a: [92, 92] }, armF: { a: [88, 88] }, legN: { to: [102, FL], bend: 1 }, legF: { to: [99, FL], bend: 1 } }, 0.8, 0.2],
    ],
  },
  wand_liegestuetze: {
    view: 'side', props: { wall: { x: 166 } }, slow: [0],
    frames: [
      [plank(40, 180, 86, [157, 98], { footN: 40 }), 1.0, 0.2],
      [plank(40, 180, 99, [157, 98], { footN: 40 }), 0.8, 0.1],
    ],
  },
  tisch_rudern: {
    view: 'side', props: { table: { x: 126, w: 68, h: 84 } }, slow: [0],
    frames: [
      [plank(26, 180, 152, [140, 106], { footN: 170, armN: { to: [140, 106], bend: 1 }, armF: { to: [137, 106], bend: 1 } }), 1.0, 0.2],
      [plank(26, 180, 124, [140, 106], { footN: 170, armN: { to: [140, 106], bend: 1 }, armF: { to: [137, 106], bend: 1 } }), 0.8, 0.3],
    ],
  },
  handtuch_zug: {
    view: 'side', props: {}, slow: [1],
    frames: [
      [{ hip: [80, 178], torso: 95, arch: -4, head: 4, armN: { a: [100, 100] }, armF: { a: [98, 98] }, legN: { a: [-92, -92] }, legF: { a: [-91, -91] }, footN: -95 }, 0.9, 0.2],
      [{ hip: [80, 178], torso: 98, arch: -6, head: 6, armN: { a: [-102, 122] }, armF: { a: [-100, 120] }, legN: { a: [-92, -92] }, legF: { a: [-91, -91] }, footN: -95 }, 1.0, 0.35],
    ],
  },
  handtuch_curls: {
    view: 'side', props: { towel: { x: 88, y: 183, w: 28, h: 5 } }, slow: [1],
    frames: [
      [stand(98, { armN: { a: [4, 8] }, armF: { a: [0, 4] } }), 0.9, 0.15],
      [stand(98, { armN: { a: [4, 150] }, armF: { a: [0, 146] } }), 1.2, 0.25],
    ],
  },
});

// ---------------- Yoga ----------------
// Haltungen werden gehalten: lange Haltephasen, kleine Atembewegung zwischen den Keyframes.

/** Herabschauender Hund: Arme und Rumpf in einer Linie, Beine gestreckt, Fersen Richtung Boden. */
const dog = (extra = {}) => ({
  hip: [80, 118], torso: 48, head: -25,
  armN: { a: [48, 48] }, armF: { a: [46, 46] },
  legN: { to: [52, FL], bend: 1 }, legF: { to: [49, FL], bend: 1 },
  ...extra,
});

/** Krieger II (Frontansicht): vorderes Knie über dem Knöchel, hinteres Bein lang, Arme waagerecht. */
const warrior2 = (hipY, armA) => ({
  hip: [100, hipY], torso: 180,
  arm: { a: [armA, armA] },
  legR: { a: [90, 0] }, legL: { a: [-60, -60] }, footR: 90, footL: -60,
});

/** Baum (Frontansicht): Standbein links im Bild, rechter Fuß an der Innenseite des Oberschenkels. */
const tree = (arm) => ({
  hip: [100, 112], torso: 180,
  arm,
  legL: { a: [-1, -1] }, footL: -90,
  legR: { to: [98, 150], bend: 1 }, footR: -10,
});

/** Liegende Drehung, von oben gesehen: Kopf rechts, Arme in T-Form. */
const supineTop = (legR) => ({
  hip: [86, 104], torso: 90, head: 0,
  armR: { abs: true, a: [0, 0] }, armL: { abs: true, a: [180, 180] },
  legL: { abs: true, a: [-96, -96] }, footL: -96,
  legR, footR: -84,
});

Object.assign(ANIMATIONS, {
  herabschauender_hund: {
    view: 'side', props: {},
    frames: [
      [dog(), 1.8, 0.5],
      [dog({ legN: { to: [60, 176], bend: 1 }, footN: 55 }), 1.1, 0.3],
      [dog(), 1.8, 0.5],
      [dog({ legF: { to: [57, 176], bend: 1 }, footF: 55 }), 1.1, 0.3],
    ],
  },
  stuhlhaltung: {
    view: 'side', props: {},
    frames: [
      [{ hip: [80, 140], torso: 152, head: -16, armN: { a: [170, 170] }, armF: { a: [168, 168] }, legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 } }, 2.0, 0.55],
      [{ hip: [79, 143], torso: 150, head: -16, armN: { a: [168, 168] }, armF: { a: [166, 166] }, legN: { to: [100, FL], bend: 1 }, legF: { to: [97, FL], bend: 1 } }, 2.0, 0.55],
    ],
  },
  krieger_2: {
    view: 'front', props: {},
    frames: [
      [warrior2(146, 90), 2.0, 0.55],
      [warrior2(149, 92), 2.0, 0.55],
    ],
  },
  krieger_3: {
    view: 'side', still: 1, props: {},
    frames: [
      [stand(96, { legF: { to: [99, FL], bend: 1 }, legN: { a: [-12, -12] }, footN: 20, footF: 90, armN: { a: [172, 172] }, armF: { a: [170, 170] } }), 1.3, 0.3],
      [{ hip: [92, 112], torso: 90, head: 24, armN: { a: [76, 76] }, armF: { a: [74, 74] }, legF: { to: [97, FL], bend: 1 }, legN: { a: [-90, -90] }, footN: 0, footF: 90 }, 2.4, 0.6],
    ],
  },
  chaturanga: {
    view: 'side', props: {}, slow: [0],
    frames: [
      [plank(36, 176, 132, [140, FL]), 1.6, 0.3],
      [plank(36, 176, 164, [136, FL]), 1.4, 0.45],
    ],
  },
  kobra: {
    view: 'side', still: 1, props: {},
    frames: [
      [{ hip: [86, 178], torso: 92, head: 0, armN: { to: [112, FL], bend: -1 }, armF: { to: [109, FL], bend: -1 }, legN: { a: [-90, -90] }, legF: { a: [-91, -91] }, footN: -90 }, 1.3, 0.3],
      [{ hip: [86, 178], torso: 124, arch: -9, head: -18, armN: { to: [116, FL], bend: -1 }, armF: { to: [113, FL], bend: -1 }, legN: { a: [-90, -90] }, legF: { a: [-91, -91] }, footN: -90 }, 2.0, 0.6],
    ],
  },
  boot: {
    view: 'side', still: 1, props: {},
    frames: [
      [{ hip: [96, 176], torso: -162, head: -6, armN: { a: [110, 110] }, armF: { a: [108, 108] }, legN: { to: [140, FL], bend: 1 }, legF: { to: [137, FL], bend: 1 } }, 1.4, 0.4],
      [{ hip: [96, 176], torso: -135, head: -25, armN: { a: [90, 90] }, armF: { a: [88, 88] }, legN: { a: [128, 128] }, legF: { a: [126, 126] }, footN: 140 }, 2.2, 0.6],
    ],
  },
  baum: {
    view: 'front', still: 1, props: {},
    frames: [
      [tree({ to: [102, 92], bend: -1 }), 1.5, 0.45],
      [tree({ to: [101, 24], bend: -1 }), 2.4, 0.6],
    ],
  },
  taube: {
    view: 'side', props: {},
    frames: [
      [{ hip: [90, 172], torso: 162, head: -10, armN: { to: [114, 179], bend: -1 }, armF: { to: [111, 179], bend: -1 }, legN: { a: [78, -92] }, legF: { a: [-82, -82] }, footN: -100, footF: -90 }, 2.0, 0.55],
      [{ hip: [90, 172], torso: 100, head: 0, armN: { a: [92, 92] }, armF: { a: [90, 90] }, legN: { a: [78, -92] }, legF: { a: [-82, -82] }, footN: -100, footF: -90 }, 2.4, 0.6],
    ],
  },
  liegende_drehung: {
    view: 'front', still: 1, props: { floor: false },
    frames: [
      [supineTop({ abs: true, a: [-84, -84] }), 1.6, 0.35],
      [supineTop({ abs: true, a: [-176, -84] }), 2.4, 0.6],
    ],
  },
});

// Zirkel-Gewicht hat keine eigene Bewegung – zeigt Curls.
ANIMATIONS.zirkel_gewicht = ANIMATIONS.bizeps_curls;
