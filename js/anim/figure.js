// Strichfiguren-Engine: Posen über Gelenkwinkel (Vorwärtskinematik, Wurzel = Hüfte),
// optional Zielpunkte für Hände/Füße (2-Gelenk-IK). Gliedmaßen behalten immer ihre Länge.
//
// Winkelkonvention (Grad): 0 = nach unten, 90 = nach vorn (+x), 180 = nach oben, −90 = nach hinten.
// Seitenansicht: Figur schaut nach rechts. Frontansicht: "R" = rechte Bildseite, "L" wird gespiegelt.

import { ANIMATIONS } from './poses.js';

const NS = 'http://www.w3.org/2000/svg';
export const SEG = { torso: 46, neck: 6, head: 11, ua: 26, fa: 24, th: 35, sh: 35, foot: 11 };
export const GROUND_Y = 188;
// Farbpaletten: 'default' für helle Flächen, 'night' für den dunklen Player,
// 'accent' für farbige Karten (Workout-Karte auf „Heute“).
const PALETTES = {
  default: { body: '#111827', far: '#C3C8D2', propFill: '#EEF0F5', propLine: '#CDD2DC', floor: '#DDE1E8', chair: '#B8BFCC', solid: '#E4E7EE', bar: '#6B7280', g0: '#F97316', g1: '#DC4A0B' },
  night: { body: '#F5F6FA', far: '#5B6170', propFill: 'rgba(255,255,255,.06)', propLine: 'rgba(255,255,255,.22)', floor: 'rgba(255,255,255,.16)', chair: 'rgba(255,255,255,.34)', solid: 'rgba(255,255,255,.12)', bar: '#9CA3AF', g0: '#FB923C', g1: '#EA580C' },
  accent: { body: '#FFFFFF', far: 'rgba(255,255,255,.45)', propFill: 'rgba(255,255,255,.10)', propLine: 'rgba(255,255,255,.38)', floor: 'rgba(255,255,255,.34)', chair: 'rgba(255,255,255,.5)', solid: 'rgba(255,255,255,.18)', bar: 'rgba(255,255,255,.8)', g0: '#FFF7ED', g1: '#FED7AA' },
};
const STROKE = 8;
let uid = 0;

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
export const dirv = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
export const step = (p, a, l) => {
  const d = dirv(a);
  return [p[0] + d[0] * l, p[1] + d[1] * l];
};
export const angTo = (f, t) => deg(Math.atan2(t[0] - f[0], t[1] - f[1]));
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** 2-Gelenk-IK: bend = +1/−1 wählt die Seite des Mittelgelenks. */
function ik(root, target, l1, l2, bend = 1) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const d = Math.hypot(dx, dy);
  const dc = Math.min(l1 + l2 - 0.001, Math.max(Math.abs(l1 - l2) + 0.001, d));
  const base = deg(Math.atan2(dx, dy));
  const cos = (l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc);
  const off = deg(Math.acos(Math.max(-1, Math.min(1, cos))));
  const j = step(root, base + bend * off, l1);
  const end = step(j, angTo(j, target), l2);
  return { mid: j, end };
}

function solveLimb(root, spec, l1, l2, ctx) {
  const { mirror, torsoA, cx } = ctx;
  const s1 = l1 * (spec.len ? spec.len[0] : 1);
  const s2 = l2 * (spec.len ? spec.len[1] : 1);
  const m = mirror && !spec.abs;
  if (spec.a) {
    const a1 = m ? -spec.a[0] : spec.a[0];
    const a2 = m ? -spec.a[1] : spec.a[1];
    const j = step(root, a1, s1);
    return { mid: j, end: step(j, a2, s2) };
  }
  let target;
  const bend = (spec.bend ?? 1) * (m ? -1 : 1);
  if (spec.rel) {
    const u = dirv(torsoA);
    const fwd = [-u[1], u[0]];
    const f = spec.rel[0] * (m ? -1 : 1);
    target = [root[0] + fwd[0] * f + u[0] * spec.rel[1], root[1] + fwd[1] * f + u[1] * spec.rel[1]];
  } else {
    target = m ? [2 * cx - spec.to[0], spec.to[1]] : spec.to;
  }
  return ik(root, target, s1, s2, bend);
}

const DEF_ARM = { a: [4, 2] };
const DEF_LEG = { a: [0, 0] };

/** Berechnet alle Punkte einer Pose. */
export function solvePose(pose, view = 'side') {
  const hip = pose.hip;
  const torsoA = pose.torso ?? 180;
  const neck = step(hip, torsoA, SEG.torso);
  const headC = step(neck, torsoA + (pose.head || 0), SEG.neck + SEG.head);
  const out = { view, hip, neck, headC, arch: pose.arch || 0, limbs: {}, feet: {} };

  if (view === 'front') {
    const u = dirv(torsoA);
    const perp = [-u[1], u[0]]; // rechts
    const sh = step(hip, torsoA, SEG.torso - 5);
    const shR = [sh[0] + perp[0] * 15, sh[1] + perp[1] * 15];
    const shL = [sh[0] - perp[0] * 15, sh[1] - perp[1] * 15];
    const hipR = [hip[0] + perp[0] * 8, hip[1] + perp[1] * 8];
    const hipL = [hip[0] - perp[0] * 8, hip[1] - perp[1] * 8];
    Object.assign(out, { shR, shL, hipR, hipL });
    const ctx = (mirror) => ({ mirror, torsoA, cx: hip[0] });
    const armR = pose.armR || pose.arm || DEF_ARM;
    const armL = pose.armL || pose.arm || DEF_ARM;
    const legR = pose.legR || pose.leg || DEF_LEG;
    const legL = pose.legL || pose.leg || DEF_LEG;
    out.limbs.armR = { root: shR, ...solveLimb(shR, armR, SEG.ua, SEG.fa, ctx(false)) };
    out.limbs.armL = { root: shL, ...solveLimb(shL, armL, SEG.ua, SEG.fa, ctx(!pose.armL)) };
    out.limbs.legR = { root: hipR, ...solveLimb(hipR, legR, SEG.th, SEG.sh, ctx(false)) };
    out.limbs.legL = { root: hipL, ...solveLimb(hipL, legL, SEG.th, SEG.sh, ctx(!pose.legL)) };
    const fR = pose.footR ?? 90;
    const fL = pose.footL ?? (pose.footR != null ? -pose.footR : -90);
    out.feet.legR = step(out.limbs.legR.end, fR, 6);
    out.feet.legL = step(out.limbs.legL.end, fL, 6);
  } else {
    const ctx = { mirror: false, torsoA, cx: hip[0] };
    const armN = pose.armN || DEF_ARM;
    const armF = pose.armF || pose.armN || DEF_ARM;
    const legN = pose.legN || DEF_LEG;
    const legF = pose.legF || pose.legN || DEF_LEG;
    out.limbs.armF = { root: neck, ...solveLimb(neck, armF, SEG.ua, SEG.fa, ctx) };
    out.limbs.legF = { root: hip, ...solveLimb(hip, legF, SEG.th, SEG.sh, ctx) };
    out.limbs.legN = { root: hip, ...solveLimb(hip, legN, SEG.th, SEG.sh, ctx) };
    out.limbs.armN = { root: neck, ...solveLimb(neck, armN, SEG.ua, SEG.fa, ctx) };
    out.feet.legN = step(out.limbs.legN.end, pose.footN ?? 90, SEG.foot);
    out.feet.legF = step(out.limbs.legF.end, pose.footF ?? pose.footN ?? 90, SEG.foot);
  }

  // Ganze Figur drehen (z. B. Seitstütz)
  if (pose.rot) {
    const { deg: d, about, to } = pose.rot;
    const c = Math.cos(rad(d));
    const s = Math.sin(rad(d));
    const tx = (to ? to[0] : about[0]) - about[0];
    const ty = (to ? to[1] : about[1]) - about[1];
    const R = (p) => {
      const x = p[0] - about[0];
      const y = p[1] - about[1];
      return [about[0] + x * c - y * s + tx, about[1] + x * s + y * c + ty];
    };
    const walk = (o) => {
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number') o[k] = R(v);
        else if (v && typeof v === 'object' && !Array.isArray(v)) walk(v);
      }
    };
    walk(out);
    out.rotDeg = d;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Interpolation

function lerp(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerp(v, b[i] ?? v, t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {};
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      if (!(k in a)) o[k] = b[k];
      else if (!(k in b)) o[k] = a[k];
      else o[k] = lerp(a[k], b[k], t);
    }
    return o;
  }
  return t < 0.5 ? a : b;
}

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function segmentDurations(anim, tempo) {
  return anim.frames.map((f, i) => {
    let d = f[1];
    if (tempo && (anim.slow || [0]).includes(i) && d > 0) d = Math.max(d, 2.6);
    return d;
  });
}

export function poseAt(anim, timeSec, tempo = false) {
  const frames = anim.frames;
  if (frames.length === 1) return frames[0][0];
  const durs = segmentDurations(anim, tempo);
  const total = durs.reduce((a, b) => a + b, 0) || 1;
  let t = ((timeSec % total) + total) % total;
  for (let i = 0; i < frames.length; i++) {
    const d = durs[i];
    if (t <= d && d > 0) {
      const hold = frames[i][2] || 0; // Anteil, der in der Pose gehalten wird
      let f = t / d;
      f = f < hold ? 0 : (f - hold) / (1 - hold);
      const e = anim.ease === 'linear' ? f : easeInOut(f);
      return lerp(frames[i][0], frames[(i + 1) % frames.length][0], e);
    }
    t -= d;
  }
  return frames[0][0];
}

// ---------------------------------------------------------------------------
// SVG-Aufbau

function el(name, attrs = {}, parent) {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

const pts = (arr) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

function drawProps(g, props, P) {
  if (!props) return;
  if (props.floor !== false) el('line', { x1: 8, y1: GROUND_Y, x2: 192, y2: GROUND_Y, stroke: P.floor, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  if (props.wall) {
    const w = props.wall;
    el('rect', { x: w.x - 8, y: 14, width: 8, height: GROUND_Y - 14, rx: 2, fill: P.propFill, stroke: P.propLine, 'stroke-width': 1.5 }, g);
  }
  if (props.bed) {
    const b = props.bed;
    const top = GROUND_Y - b.h;
    el('rect', { x: b.x, y: top, width: b.w, height: b.h - 1, rx: 7, fill: P.propFill, stroke: P.propLine, 'stroke-width': 1.5 }, g);
    el('line', { x1: b.x + 4, y1: top + 9, x2: b.x + b.w - 4, y2: top + 9, stroke: P.propLine, 'stroke-width': 1.5 }, g);
  }
  if (props.chair) {
    const c = props.chair; // x, w, seat (Höhe über Boden), back: 'left'|'right'|false, front: bool
    const top = GROUND_Y - c.seat;
    const st = { stroke: P.chair, 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' };
    el('line', { x1: c.x, y1: top, x2: c.x + c.w, y2: top, ...st, 'stroke-width': 6 }, g);
    el('line', { x1: c.x + 3, y1: top, x2: c.x + 3, y2: GROUND_Y, ...st }, g);
    el('line', { x1: c.x + c.w - 3, y1: top, x2: c.x + c.w - 3, y2: GROUND_Y, ...st }, g);
    if (c.back === 'left') el('line', { x1: c.x + 3, y1: top, x2: c.x + 3, y2: top - 44, ...st }, g);
    if (c.back === 'right') el('line', { x1: c.x + c.w - 3, y1: top, x2: c.x + c.w - 3, y2: top - 44, ...st }, g);
    if (c.back === 'front') el('rect', { x: c.x + 4, y: top - 46, width: c.w - 8, height: 40, rx: 6, fill: P.propFill, stroke: P.propLine, 'stroke-width': 1.5 }, g);
  }
  if (props.table) {
    const tb = props.table; // x, w, h (Höhe der Tischplatte über dem Boden)
    const top = GROUND_Y - tb.h;
    const st = { stroke: P.chair, 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' };
    el('line', { x1: tb.x, y1: top, x2: tb.x + tb.w, y2: top, ...st, 'stroke-width': 6 }, g);
    el('line', { x1: tb.x + 4, y1: top, x2: tb.x + 4, y2: GROUND_Y, ...st }, g);
    el('line', { x1: tb.x + tb.w - 4, y1: top, x2: tb.x + tb.w - 4, y2: GROUND_Y, ...st }, g);
  }
  if (props.step) {
    const s = props.step;
    el('rect', { x: s.x, y: GROUND_Y - s.h, width: s.w, height: s.h, rx: 3, fill: P.solid, stroke: P.propLine, 'stroke-width': 1.5 }, g);
  }
  if (props.cushion) {
    const s = props.cushion;
    el('rect', { x: s.x, y: GROUND_Y - 7, width: s.w, height: 7, rx: 3.5, fill: P.solid }, g);
  }
  if (props.towel) {
    const s = props.towel;
    el('rect', { x: s.x, y: s.y, width: s.w, height: s.h, rx: 4, fill: P.solid }, g);
  }
}

function makeGear(g, gear, gradId, P) {
  return (gear || []).map((it) => {
    const grp = el('g', { opacity: it.far ? 0.55 : 1 }, g);
    if (it.type === 'db') {
      if (it.mode === 'disc') {
        el('circle', { cx: 0, cy: 0, r: 9, fill: `url(#${gradId})` }, grp);
        el('circle', { cx: 0, cy: 0, r: 3, fill: '#fff', opacity: 0.55 }, grp);
      } else {
        el('line', { x1: -12, y1: 0, x2: 12, y2: 0, stroke: P.bar, 'stroke-width': 4, 'stroke-linecap': 'round' }, grp);
        el('rect', { x: -15, y: -9, width: 6, height: 18, rx: 2, fill: `url(#${gradId})` }, grp);
        el('rect', { x: 9, y: -9, width: 6, height: 18, rx: 2, fill: `url(#${gradId})` }, grp);
      }
    } else if (it.type === 'bottle') {
      el('rect', { x: -4.5, y: -11, width: 9, height: 20, rx: 3, fill: '#7DD3FC', opacity: 0.9 }, grp);
      el('rect', { x: -2.5, y: -15, width: 5, height: 5, rx: 1.5, fill: '#0EA5E9' }, grp);
    } else if (it.type === 'pack') {
      el('rect', { x: -10, y: -12, width: 20, height: 24, rx: 6, fill: '#F59E0B' }, grp);
      el('rect', { x: -6, y: 2, width: 12, height: 7, rx: 2, fill: '#D97706' }, grp);
    }
    return { it, grp };
  });
}

function gearPos(J, it) {
  const L = J.limbs;
  const handOf = (k) => (L[k] ? L[k].end : J.hip);
  switch (it.at) {
    case 'handN': return handOf('armN');
    case 'handF': return handOf('armF');
    case 'handR': return handOf('armR');
    case 'handL': return handOf('armL');
    case 'hands': return J.view === 'front' ? mid(handOf('armR'), handOf('armL')) : mid(handOf('armN'), handOf('armF'));
    case 'back': {
      const d = [J.neck[0] - J.hip[0], J.neck[1] - J.hip[1]];
      const n = Math.hypot(d[0], d[1]) || 1;
      const back = [d[1] / n, -d[0] / n];
      const p = [J.hip[0] + d[0] * 0.55, J.hip[1] + d[1] * 0.55];
      return [p[0] + back[0] * 11, p[1] + back[1] * 11];
    }
    case 'lap': {
      const k = L.legN ? L.legN : L.legR;
      return [(J.hip[0] + k.mid[0]) / 2, (J.hip[1] + k.mid[1]) / 2 - 10];
    }
    case 'hip': return [J.hip[0], J.hip[1] - 10];
    default: return J.hip;
  }
}

/** Erzeugt ein Figuren-SVG und liefert eine Update-Funktion. */
export function createFigureSVG(anim, opts = {}) {
  const id = `fg${++uid}`;
  const svg = el('svg', { viewBox: '0 0 200 200', role: 'img', 'aria-label': opts.label || 'Übungsanimation' });
  const defs = el('defs', {}, svg);
  const P = PALETTES[opts.tone] || PALETTES.default;
  const DARK = P.body;
  const FAR = P.far;
  const lg = el('linearGradient', { id: `${id}g`, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
  el('stop', { offset: '0%', 'stop-color': P.g0 }, lg);
  el('stop', { offset: '100%', 'stop-color': P.g1 }, lg);
  const propsG = el('g', {}, svg);
  drawProps(propsG, anim.props || {}, P);

  const lineAttrs = (color) => ({ fill: 'none', stroke: color, 'stroke-width': STROKE, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const gearDefs = anim.gear || [];
  const farGear = makeGear(el('g', {}, svg), gearDefs.filter((x) => x.far), `${id}g`, P);
  const farG = el('g', {}, svg);
  const bodyG = el('g', {}, svg);
  const nearG = el('g', {}, svg);
  const nearGear = makeGear(el('g', {}, svg), gearDefs.filter((x) => !x.far), `${id}g`, P);
  const gearItems = [...farGear, ...nearGear];

  const view = anim.view || 'side';
  const parts = {};
  if (view === 'front') {
    parts.legL = el('polyline', lineAttrs(DARK), bodyG);
    parts.legR = el('polyline', lineAttrs(DARK), bodyG);
    parts.pelvis = el('line', lineAttrs(DARK), bodyG);
    parts.spine = el('path', lineAttrs(DARK), bodyG);
    parts.shoulders = el('line', lineAttrs(DARK), bodyG);
    parts.armL = el('polyline', lineAttrs(DARK), bodyG);
    parts.armR = el('polyline', lineAttrs(DARK), bodyG);
  } else {
    parts.armF = el('polyline', lineAttrs(FAR), farG);
    parts.legF = el('polyline', lineAttrs(FAR), farG);
    parts.spine = el('path', lineAttrs(DARK), bodyG);
    parts.legN = el('polyline', lineAttrs(DARK), nearG);
    parts.armN = el('polyline', lineAttrs(DARK), nearG);
  }
  parts.head = el('circle', { r: SEG.head, fill: DARK }, bodyG);

  function render(pose) {
    const J = solvePose(pose, view);
    const L = J.limbs;
    for (const k of Object.keys(L)) {
      if (!parts[k]) continue;
      const seq = [L[k].root, L[k].mid, L[k].end];
      if (J.feet[k]) seq.push(J.feet[k]);
      parts[k].setAttribute('points', pts(seq));
    }
    // Wirbelsäule (mit optionaler Krümmung)
    const h = J.hip;
    const n = J.neck;
    const d = [n[0] - h[0], n[1] - h[1]];
    const len = Math.hypot(d[0], d[1]) || 1;
    const back = [d[1] / len, -d[0] / len];
    const c = [(h[0] + n[0]) / 2 + back[0] * J.arch, (h[1] + n[1]) / 2 + back[1] * J.arch];
    parts.spine.setAttribute('d', `M${h[0].toFixed(1)},${h[1].toFixed(1)} Q${c[0].toFixed(1)},${c[1].toFixed(1)} ${n[0].toFixed(1)},${n[1].toFixed(1)}`);
    if (view === 'front') {
      parts.pelvis.setAttribute('x1', J.hipL[0]); parts.pelvis.setAttribute('y1', J.hipL[1]);
      parts.pelvis.setAttribute('x2', J.hipR[0]); parts.pelvis.setAttribute('y2', J.hipR[1]);
      parts.shoulders.setAttribute('x1', J.shL[0]); parts.shoulders.setAttribute('y1', J.shL[1]);
      parts.shoulders.setAttribute('x2', J.shR[0]); parts.shoulders.setAttribute('y2', J.shR[1]);
    }
    parts.head.setAttribute('cx', J.headC[0].toFixed(1));
    parts.head.setAttribute('cy', J.headC[1].toFixed(1));
    for (const { it, grp } of gearItems) {
      const p = gearPos(J, it);
      let r = it.rot || 0;
      if (it.mode === 'v') r += 90;
      if (pose.gearRot != null && it.mode !== 'disc') r += pose.gearRot;
      if (J.rotDeg) r += J.rotDeg;
      grp.setAttribute('transform', `translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) rotate(${r.toFixed(1)})`);
    }
  }
  return { svg, render };
}

// ---------------------------------------------------------------------------
// Gemeinsamer Animations-Takt

const active = new Set();
let rafId = null;

function loop(now) {
  for (const f of active) {
    if (!f.svg.isConnected) { active.delete(f); continue; }
    if (f.paused) continue;
    const t = (now - f.t0) / 1000;
    f.render(poseAt(f.anim, t * f.speed, f.tempo));
  }
  rafId = active.size ? requestAnimationFrame(loop) : null;
}

function ensureLoop() {
  if (!rafId && typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(loop);
}

export function getAnimation(id) {
  return ANIMATIONS[id] || ANIMATIONS._fallback;
}

/**
 * Hängt eine Figur in `container` ein.
 * opts: { tempo: bool, frame: index (statisch), still: bool (erste Pose), label }
 */
export function mountFigure(container, animId, opts = {}) {
  const anim = getAnimation(animId);
  const { svg, render } = createFigureSVG(anim, opts);
  container.innerHTML = '';
  container.appendChild(svg);
  if (opts.frame != null || opts.still) {
    render(anim.frames[Math.min(opts.frame ?? anim.still ?? 0, anim.frames.length - 1)][0]);
    return { svg, setTempo() {}, pause() {}, resume() {}, destroy() { svg.remove(); } };
  }
  const f = { svg, render, anim, tempo: !!opts.tempo, t0: performance.now(), speed: opts.speed || 1, paused: false };
  render(anim.frames[0][0]);
  active.add(f);
  ensureLoop();
  return {
    svg,
    setTempo(v) { f.tempo = !!v; },
    pause() { f.paused = true; },
    resume() { f.paused = false; ensureLoop(); },
    destroy() { active.delete(f); svg.remove(); },
  };
}

export function animationIds() {
  return Object.keys(ANIMATIONS).filter((k) => !k.startsWith('_'));
}
