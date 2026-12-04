// Workout-Player: Schritt für Schritt durch Aufwärmen, Blöcke und Cool-down.
// Timer sind zeitstempelbasiert – nach Bildschirmsperre oder App-Wechsel stimmt die Zeit trotzdem.

import { esc, h, storage, openSheet, confirmSheet, toast, confetti, animateNumbers, fillBar, fmtInt, fmtClock } from './util.js';
import { ICONS, flameSVG, ic } from './ui/icons.js';
import { mountFigure } from './anim/figure.js';
import { unlockAudio, resumeAudio, sounds, setSoundEnabled } from './audio.js';
import { estimateStepSeconds } from './logic/program.js';
import { formatKg, formatPerSide, loadShort } from './logic/plates.js';
import { flameTier } from './logic/streak.js';
import { stageLabel } from './logic/program.js';
import { EXERCISE_MAP } from './data/exercises.js';
import { BADGE_MAP } from './data/badges.js';
import { pickQuote } from './data/quotes.js';
import { AMRAP_TEXT } from './logic/program.js';
import * as store from './store.js';

const KEY = 'momentum.player.v1';
const READY_SEC = 5;
const COUNT_THRESHOLD = 0.75;
const RING_C = 2 * Math.PI * 54;

export function savedRun() {
  const r = storage.get(KEY);
  if (!r || !r.plan) return null;
  if (Date.now() - (r.updatedAt || 0) > 12 * 3600 * 1000) { storage.remove(KEY); return null; }
  return r;
}
export function clearRun() { storage.remove(KEY); }

let current = null;

// Statusleiste/Browserleiste passend zum dunklen Player einfärben
const THEME_DARK = '#0D0E12';
function setThemeColor(dark) {
  const m = document.querySelector('meta[name="theme-color"]');
  if (!m) return;
  if (!m.dataset.light) m.dataset.light = m.content;
  m.content = dark ? THEME_DARK : m.dataset.light;
}

export function startPlayer(plan, opts = {}) {
  unlockAudio();
  const run = {
    v: 1, plan, date: store.state.today, startedAt: Date.now(), idx: -1, stepStart: Date.now(),
    paused: false, pauseStart: null, results: {}, extra: {}, updatedAt: Date.now(),
  };
  open(run, opts);
}

export function resumePlayer(run, opts = {}) {
  unlockAudio();
  if (run.paused && run.pauseStart) {
    // Pause beim Neuladen beibehalten
  }
  open(run, opts);
}

function open(run, opts) {
  if (current) current.destroy();
  current = new Player(run, opts);
}

class Player {
  constructor(run, opts) {
    this.run = run;
    this.opts = opts;
    this.plan = run.plan;
    this.steps = run.plan.steps;
    this.totalEst = this.steps.reduce((a, s) => a + estimateStepSeconds(s), 0) + READY_SEC;
    this.root = h(`<div class="player ${this.plan.calm ? 'calm' : ''}" role="application" aria-label="Workout-Player"></div>`);
    document.body.appendChild(this.root);
    document.body.classList.add('player-open');
    setThemeColor(true);
    setSoundEnabled(store.settings().sound);
    this.fig = null;
    this.lastBeep = null;
    this.halfDone = false;
    this.ytwIdx = -1;
    this.lastTick = null;
    this.wakeLock = null;
    this.onVis = () => this.visibility();
    document.addEventListener('visibilitychange', this.onVis);
    this.requestWake(true);
    this.renderStep();
    this.timer = setInterval(() => this.tick(), 200);
  }

  destroy() {
    clearInterval(this.timer);
    document.removeEventListener('visibilitychange', this.onVis);
    this.releaseWake();
    if (this.fig) this.fig.destroy();
    this.root.remove();
    document.body.classList.remove('player-open');
    setThemeColor(false);
    if (current === this) current = null;
  }

  persist() {
    this.run.updatedAt = Date.now();
    storage.set(KEY, this.run);
  }

  // ---------- Wake Lock ----------
  async requestWake(first) {
    try {
      if ('wakeLock' in navigator) {
        this.wakeLock = await navigator.wakeLock.request('screen');
      } else if (first) {
        toast('Tipp: Stell die automatische Bildschirmsperre hoch, damit der Bildschirm anbleibt.', { duration: 4500 });
      }
    } catch { /* z. B. Energiesparmodus */ }
  }
  releaseWake() {
    try { this.wakeLock && this.wakeLock.release(); } catch { /* egal */ }
    this.wakeLock = null;
  }
  visibility() {
    if (document.visibilityState === 'visible') {
      resumeAudio();
      this.requestWake(false);
      this.tick();
    }
  }

  // ---------- Zeit ----------
  now() { return this.run.paused ? this.run.pauseStart : Date.now(); }
  elapsed() { return (this.now() - this.run.stepStart) / 1000; }
  step() { return this.run.idx < 0 ? null : this.steps[this.run.idx]; }
  stepDuration(step = this.step()) {
    if (!step) return READY_SEC;
    const extra = this.run.extra[this.run.idx] || 0;
    if (step.kind === 'work') return step.mode === 'time' ? step.sec * (step.perSide ? 2 : 1) : null;
    return step.sec + extra;
  }

  togglePause() {
    if (this.run.paused) {
      this.run.stepStart += Date.now() - this.run.pauseStart;
      this.run.paused = false;
      this.run.pauseStart = null;
      resumeAudio();
    } else {
      this.run.paused = true;
      this.run.pauseStart = Date.now();
    }
    this.persist();
    this.renderStep();
  }

  tick() {
    if (this.run.paused) return;
    let guard = 0;
    // Mehrere abgelaufene Zeitschritte nachholen (z. B. nach Bildschirmsperre)
    while (guard++ < 200) {
      const dur = this.stepDuration();
      if (dur == null) break; // Wiederholungsschritt wartet auf Eingabe
      const el = this.elapsed();
      if (el < dur) break;
      const overflow = el - dur;
      if (overflow < 1.5) sounds.end();
      this.complete({ seconds: dur }, overflow);
      if (overflow < 1.5) return;
    }
    this.updateLive();
  }

  /** Schritt abschließen und zum nächsten. overflow = bereits verstrichene Sekunden des nächsten. */
  complete(result, overflow = 0) {
    const s = this.step();
    if (s && s.kind === 'work') this.run.results[this.run.idx] = result;
    this.run.idx += 1;
    this.run.stepStart = Date.now() - overflow * 1000;
    this.lastBeep = null;
    this.halfDone = false;
    this.ytwIdx = -1;
    if (this.run.idx >= this.steps.length) {
      this.finish(true);
      return;
    }
    this.persist();
    this.renderStep();
  }

  skip() {
    const s = this.step();
    if (s && s.kind === 'work') this.complete({ skipped: true });
    else this.complete({});
  }

  back() {
    let i = this.run.idx - 1;
    while (i >= 0 && this.steps[i].kind !== 'work') i -= 1;
    if (i < 0) i = -1;
    delete this.run.results[i];
    this.run.idx = i;
    this.run.stepStart = Date.now();
    this.run.paused = false;
    this.lastBeep = null;
    this.halfDone = false;
    this.persist();
    this.renderStep();
  }

  addRest(sec) {
    this.run.extra[this.run.idx] = (this.run.extra[this.run.idx] || 0) + sec;
    this.persist();
    this.updateLive();
  }

  // ---------- Darstellung ----------
  progressFraction() {
    let done = this.run.idx < 0 ? 0 : READY_SEC;
    for (let i = 0; i < this.run.idx; i++) done += estimateStepSeconds(this.steps[i]);
    return { frac: Math.min(1, done / this.totalEst), remainMin: Math.max(1, Math.round((this.totalEst - done) / 60)) };
  }

  renderStep() {
    if (this.fig) { this.fig.destroy(); this.fig = null; }
    const s = this.step();
    const { frac, remainMin } = this.progressFraction();
    const isRest = !s || s.kind !== 'work';
    this.root.classList.toggle('rest-mode', isRest);
    this.root.classList.toggle('pause-mode', !!s && isRest);
    const workIdx = this.steps.filter((x, i) => x.kind === 'work' && i <= this.run.idx).length;
    const workTotal = this.steps.filter((x) => x.kind === 'work').length;
    const title = !s ? 'Gleich geht\'s los' : s.kind === 'work' ? s.blockLabel : (s.kind === 'setup' ? 'Hantel-Setup' : s.label);

    this.root.innerHTML = `
      <div class="p-top">
        <button class="icon-btn" data-a="exit" aria-label="Beenden">${ICONS.close}</button>
        <div class="titles"><b>${esc(title)}</b><span>${this.plan.name} · Übung ${Math.max(1, workIdx)}/${workTotal} · noch ca. ${remainMin} Min</span></div>
        <button class="icon-btn" data-a="pause" aria-label="${this.run.paused ? 'Weiter' : 'Pause'}">${this.run.paused ? ICONS.play : ICONS.pause}</button>
      </div>
      <div class="p-progress"><i style="width:${(frac * 100).toFixed(1)}%"></i></div>
      ${s && isRest ? this.restBannerHtml(s) : ''}
      <div class="p-main">${this.mainHtml(s)}</div>
      <div class="p-bottom">${this.bottomHtml(s)}</div>
      ${this.run.paused ? `<div class="p-paused"><h2>Pausiert</h2><p class="muted">Lass dir Zeit.</p><button class="btn btn-primary btn-lg" data-a="pause">${ICONS.play} Weiter</button><button class="btn btn-ghost" data-a="exit">Workout beenden</button></div>` : ''}
    `;
    this.root.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', (e) => this.action(e.currentTarget.dataset.a)));

    const figBox = this.root.querySelector('.p-figure-wrap');
    if (figBox) {
      const showStep = s && s.kind === 'work' ? s : this.nextWork();
      if (showStep) this.fig = mountFigure(figBox, showStep.anim, { tempo: showStep.slow, label: showStep.name, tone: 'night' });
      if (this.run.paused && this.fig) this.fig.pause();
    }
    this.updateLive();
  }

  restBannerHtml(s) {
    const word = s.kind === 'setup' ? 'Umbau' : s.transition ? 'Übergang' : 'Pause';
    // --len: Schriftgröße passt sich der Wortlänge an, damit das Wort nie über den Rand läuft
    return `<div class="p-rest-banner" aria-live="polite"><span style="--len:${word.length}">${word}</span></div>`;
  }

  nextWork() {
    for (let i = Math.max(0, this.run.idx + 1); i < this.steps.length; i++) if (this.steps[i].kind === 'work') return this.steps[i];
    if (this.run.idx < 0) return this.steps.find((x) => x.kind === 'work');
    return null;
  }

  ring(inner) {
    // In Pausen kühles Blau statt Orange/Türkis, damit man Pause und Übung sofort unterscheidet
    const s = this.step();
    const rest = s && s.kind !== 'work';
    const [c0, c1] = rest ? ['#60A5FA', '#818CF8'] : this.plan.calm ? ['#14B8A6', '#0EA5E9'] : ['#F97316', '#DC4A0B'];
    return `<div class="p-ring-wrap">
      <svg viewBox="0 0 120 120"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
        <circle class="p-ring-bg" cx="60" cy="60" r="54" fill="none" stroke-width="9"/>
        <circle class="p-ring-fg" cx="60" cy="60" r="54" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="0"/>
      </svg>
      <div class="p-ring-center">${inner}</div>
    </div>`;
  }

  loadHtml(load) {
    if (!load) return '';
    if (load.kind === 'household') return `<span class="p-load">🎒 ${esc(load.label)}</span>`;
    const side = load.perSide && load.perSide.length ? `pro Seite ${formatPerSide(load.perSide)}` : 'leere Stange';
    const who = load.kind === 'pair' ? `2× ${formatKg(load.kg)}` : load.kind === 'pairOne' ? `Eine Hantel ${formatKg(load.kg)}` : formatKg(load.kg);
    return `<span class="p-load">🏋️ ${esc(who)} · ${esc(side)}</span>`;
  }

  mainHtml(s) {
    if (!s) {
      const n = this.nextWork();
      return `<div class="p-col p-fig-col"><div class="p-figure-wrap"></div></div>
        <div class="p-col p-txt-col">
          <div class="p-info p-info-top">
            <div class="p-name">${esc(n ? n.name : '')}</div>
            <p class="p-stage">${esc(pickQuote('start', Date.now() / 86400000))}</p>
          </div>
          ${this.ring('<span class="p-big" data-live="big">5</span><span class="p-unit">Bereit?</span>')}
          <div class="p-info p-info-bottom">${this.plan.notes.map((t) => `<span class="chip accent">${esc(t)}</span>`).join('')}</div>
        </div>`;
    }
    if (s.kind === 'work') {
      const ex = EXERCISE_MAP[s.exId];
      const hints = [];
      if (s.tempo) hints.push(`<span class="chip accent">${ic('timer')} ${esc(s.tempo)}</span>`);
      if (s.hintTempo) hints.push(`<span class="chip accent">${ic('timer')} ${esc(s.hintTempo)}</span>`);
      if (s.amrap) hints.push(`<span class="chip flame">${ic('flame')} Bis kurz vor Muskelversagen · ${AMRAP_TEXT}</span>`);
      if (s.perSide && s.mode === 'reps') hints.push('<span class="chip">Eingabe pro Seite</span>');
      if (this.plan.calm) hints.push('<span class="chip">🌿 Ruhig atmen</span>');
      if (ex.sicherheit) hints.push(`<span class="chip">⚠️ ${esc(ex.sicherheit)}</span>`);
      let ringInner;
      let last = '';
      if (s.mode === 'time') {
        ringInner = `<span class="p-big" data-live="big">${s.sec * (s.perSide ? 2 : 1)}</span><span class="p-unit">${s.perSide ? `${s.sec} s pro Seite` : 'Sekunden'}</span>${ex.ytw ? '<span class="ytw-letter" data-live="ytw">Y</span>' : ''}`;
      } else {
        ringInner = `<span class="p-big range">${s.target[0]}–${s.target[1]}</span><span class="p-unit">Wdh.${s.perSide ? ' pro Seite' : ''}</span><span class="p-unit faint" data-live="up">0:00</span>`;
        const le = store.lastEntry(s.exId);
        if (le && le.reps && le.reps.length) last = `<p class="p-last">Letztes Mal: ${le.reps.join(' · ')}</p>`;
      }
      return `<div class="p-col p-fig-col"><div class="p-figure-wrap"></div><div data-live="switch"></div></div>
        <div class="p-col p-txt-col">
          <div class="p-info p-info-top">
            <div class="row" style="justify-content:center;gap:6px"><div class="p-name">${esc(s.name)}</div>
              <button class="icon-btn" style="width:34px;height:34px" data-a="info" aria-label="Anleitung">${ICONS.info}</button></div>
            ${s.stageLabel && !(s.load && s.load.kind !== 'household' && /kg/.test(s.stageLabel)) ? `<p class="p-stage">${esc(s.stageLabel)}</p>` : ''}
            ${this.loadHtml(s.load)}
          </div>
          ${this.ring(ringInner)}
          <div class="p-info p-info-bottom">${last}${hints.length ? `<div class="p-hints">${hints.join('')}</div>` : ''}</div>
        </div>`;
    }
    if (s.kind === 'setup') {
      const plates = (s.load.perSide || []).map((w) => `<span class="plate ${w === 2.5 ? 'p25' : w === 1.2 ? 'p12' : 'other'}"></span>`);
      const visual = `<div class="plates">${[...plates].reverse().join('')}<span class="bar-seg"></span>${plates.join('')}</div>`;
      return `<div class="p-col"><div class="p-setup">🔧 ${esc(s.text)}${visual}<p class="small muted mt-8">${s.load.kind === 'pair' ? 'Beide Hanteln gleich beladen.' : 'Nur eine Hantel beladen.'} Verschlüsse fest anziehen.</p></div></div>
        <div class="p-col">${this.ring('<span class="p-big" data-live="big">45</span><span class="p-unit">Umbau &amp; Pause</span>')}</div>`;
    }
    // Pause / Übergang
    const n = this.steps[s.nextIndex] || this.nextWork();
    return `<div class="p-col p-fig-col"><div class="p-figure-wrap"></div></div>
      <div class="p-col p-txt-col">
        <div class="p-info p-info-top">
          <p class="p-stage">${s.transition ? 'Gleich:' : esc(pickQuote('pause', this.run.idx))}</p>
          <div class="p-name">${n ? esc(n.name) : 'Geschafft'}</div>
          ${n && n.stageLabel ? `<p class="p-stage">${esc(n.stageLabel)} · ${esc(n.targetText)}</p>` : n ? `<p class="p-stage">${esc(n.targetText)}</p>` : ''}
        </div>
        ${this.ring(`<span class="p-big" data-live="big">${s.sec}</span><span class="p-unit">Sekunden</span>`)}
      </div>`;
  }

  bottomHtml(s) {
    const next = s ? this.steps.slice(this.run.idx + 1).find((x) => x.kind === 'work') : null;
    const nextLine = s && s.kind === 'work' ? `<div class="p-next">Als Nächstes: <b>${next ? esc(next.name) : 'Geschafft! 🎉'}</b></div>` : '<div class="p-next">&nbsp;</div>';
    let center;
    if (!s) center = `<button class="btn btn-primary btn-lg" data-a="skip">Los geht's</button>`;
    else if (s.kind === 'work' && s.mode === 'reps') center = `<button class="btn btn-primary btn-lg" data-a="done">${ICONS.check} Fertig</button>`;
    else if (s.kind === 'work') center = `<button class="btn btn-primary btn-lg" data-a="pause">${this.run.paused ? ICONS.play : ICONS.pause} ${this.run.paused ? 'Weiter' : 'Pause'}</button>`;
    else center = `<button class="btn btn-outline btn-lg" data-a="plus15">+15 s</button>`;
    return `${nextLine}<div class="p-controls">
        <button class="icon-btn" data-a="back" aria-label="Zurück">${ICONS.back}</button>
        ${center}
        <button class="icon-btn" data-a="skip" aria-label="Überspringen">${ICONS.skip}</button>
      </div>`;
  }

  updateLive() {
    const s = this.step();
    const big = this.root.querySelector('[data-live="big"]');
    const fg = this.root.querySelector('.p-ring-fg');
    const el = this.elapsed();
    const dur = this.stepDuration();
    if (dur != null) {
      const remain = Math.max(0, dur - el);
      const sec = Math.ceil(remain - 0.001);
      if (big) {
        const clock = sec >= 60 && s && s.kind !== 'work';
        big.textContent = clock ? fmtClock(sec) : String(sec);
        big.classList.toggle('clock', clock); // „1:26“ ist breiter als „86“ – etwas kleiner, damit es im Ring bleibt
      }
      if (fg) fg.style.strokeDashoffset = String((RING_C * (1 - remain / dur)).toFixed(1));
      // 3-2-1
      if (!this.run.paused && sec <= 3 && sec >= 1 && this.lastBeep !== sec && remain > 0.05) {
        this.lastBeep = sec;
        sounds.count();
      }
      // Seitenwechsel
      if (s && s.kind === 'work' && s.perSide && !this.halfDone && el >= dur / 2) {
        this.halfDone = true;
        if (el - dur / 2 < 1.5) {
          sounds.sideSwitch();
          const sw = this.root.querySelector('[data-live="switch"]');
          if (sw) { sw.innerHTML = '<div class="p-switch">↔ Seitenwechsel</div>'; setTimeout(() => { sw.innerHTML = ''; }, 1800); }
        }
      }
      // Y-T-W
      if (s && s.exId === 'ytw' && s.kind === 'work') {
        const i = Math.min(2, Math.floor(el / (dur / 3)));
        if (i !== this.ytwIdx) {
          if (this.ytwIdx >= 0) sounds.soft();
          this.ytwIdx = i;
          const l = this.root.querySelector('[data-live="ytw"]');
          if (l) l.textContent = 'YTW'[i];
        }
      }
    } else {
      const up = this.root.querySelector('[data-live="up"]');
      if (up) up.textContent = fmtClock(el);
      if (fg) fg.style.strokeDashoffset = '0';
    }
    // Tempo-Klicks
    if (s && s.kind === 'work' && s.slow && store.settings().tempoClicks && !this.run.paused) {
      const sec = Math.floor(el);
      if (sec !== this.lastTick) { this.lastTick = sec; sounds.tick(); }
    }
  }

  action(a) {
    resumeAudio();
    switch (a) {
      case 'pause': this.togglePause(); break;
      case 'skip': this.skip(); break;
      case 'back': this.back(); break;
      case 'plus15': this.addRest(15); break;
      case 'done': this.askReps(); break;
      case 'info': this.showInfo(); break;
      case 'exit': this.askExit(); break;
      default: break;
    }
  }

  showInfo() {
    const s = this.step();
    if (!s || s.kind !== 'work') return;
    const ex = EXERCISE_MAP[s.exId];
    const ausf = s.name !== ex.name && ex.leise ? ex.leise.ausfuehrung : ex.ausfuehrung;
    const info = openSheet(`<h2>${esc(s.name)}</h2>
      ${s.stageLabel ? `<p class="muted mt-8">${esc(s.stageLabel)}</p>` : ''}
      <p class="section-label mt-16">So geht's</p><ul class="bullets">${ausf.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${ex.fehler.length ? `<p class="section-label mt-16">Typische Fehler</p><ul class="bullets bad">${ex.fehler.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${ex.notiz ? `<div class="notice mt-16">${ic('bulb')}<span>${esc(ex.notiz)}</span></div>` : ''}
      <p class="small faint mt-16">Bei Schmerzen abbrechen.</p>
      <div class="sheet-actions"><button class="btn btn-primary" data-close>Alles klar</button></div>`);
    info.el.querySelector('[data-close]').addEventListener('click', () => info.close());
  }

  askReps() {
    const s = this.step();
    const le = store.lastEntry(s.exId);
    const prev = le && le.reps && le.level === s.stageIdx ? (le.reps[s.round - 1] ?? le.reps[le.reps.length - 1]) : null;
    let val = prev ?? s.target[1];
    const sheet = openSheet(`<div class="numpad">
      <h3>${esc(s.name)}</h3>
      <p class="muted small">Wie viele Wiederholungen${s.perSide ? ' pro Seite' : ''}? Ziel ${s.target[0]}–${s.target[1]}</p>
      <div class="val" data-v>${val}</div>
      <div class="ctrls"><button data-d="-1" aria-label="Weniger">−</button><button data-d="1" aria-label="Mehr">+</button></div>
      <div class="sheet-actions"><button class="btn btn-primary btn-lg" data-ok>OK</button></div>
    </div>`);
    const v = sheet.el.querySelector('[data-v]');
    sheet.el.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
      val = Math.max(0, Math.min(200, val + Number(b.dataset.d)));
      v.textContent = val;
    }));
    sheet.el.querySelector('[data-ok]').addEventListener('click', () => {
      sheet.close();
      this.complete({ reps: val, seconds: Math.round(this.elapsed()) });
    });
  }

  workStats() {
    const work = this.steps.map((s, i) => [s, i]).filter(([s]) => s.kind === 'work');
    const done = work.filter(([, i]) => this.run.results[i] && !this.run.results[i].skipped).length;
    return { done, total: work.length, frac: work.length ? done / work.length : 0 };
  }

  async askExit() {
    const { frac } = this.workStats();
    const counts = frac >= COUNT_THRESHOLD;
    const pct = Math.round(frac * 100);
    const ok = await confirmSheet({
      title: 'Workout beenden?',
      text: counts
        ? `Du hast ${pct} % geschafft – das zählt für deine Serie. 💪`
        : `Du hast ${pct} % geschafft. Ab 75 % zählt das Workout. Es wird als abgebrochen gespeichert.`,
      ok: 'Beenden',
      cancel: 'Weitermachen',
      danger: !counts,
    });
    if (ok) this.finish(false);
  }

  // ---------- Abschluss ----------
  async finish(reachedEnd) {
    clearInterval(this.timer);
    this.releaseWake();
    if (this.fig) { this.fig.destroy(); this.fig = null; }
    const { frac } = this.workStats();
    const completed = reachedEnd || frac >= COUNT_THRESHOLD;
    this.root.classList.remove('rest-mode', 'pause-mode', 'calm');
    this.root.classList.add('done-mode');
    this.root.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    let summary;
    try {
      summary = await store.completeWorkout({
        plan: this.plan, date: this.run.date, startedAt: this.run.startedAt, finishedAt: Date.now(), results: this.run.results, completed,
      });
      clearRun();
    } catch (e) {
      console.error(e);
      this.root.innerHTML = `<div class="loading stack center" style="flex-direction:column;gap:14px">
        <h2>Speichern hat nicht geklappt</h2><p class="muted">${esc(e.message || '')}</p>
        <button class="btn btn-primary" data-retry>Nochmal versuchen</button></div>`;
      this.root.querySelector('[data-retry]').addEventListener('click', () => this.finish(reachedEnd));
      return;
    }
    if (completed) { sounds.done(); confetti(); }
    this.renderFinish(summary, completed);
  }

  renderFinish(sum, completed) {
    const dur = Math.round(sum.session.durationSec / 60);
    const feedbackIds = completed ? this.plan.feedback : [];
    const fbState = {};
    const lvUps = sum.levelUps.map((id) => {
      const ex = EXERCISE_MAP[id];
      const idx = store.levels()[id];
      return `<div class="levelup-banner"><span class="ic">🚀</span><div>${esc(ex.name)}: Stufe ${idx + 1} freigeschaltet — ${esc(stageLabel(id, idx, store.settings()))}!</div></div>`;
    }).join('');
    const downs = sum.downSuggestions.map((id) => `<div class="banner" data-down="${id}"><div class="txt"><b>${esc(EXERCISE_MAP[id].name)}</b><br><span class="muted small">Zweimal knapp unter dem Ziel. Eine Stufe zurück?</span></div>
      <button class="btn btn-sm btn-outline" data-down-no>Nein</button><button class="btn btn-sm btn-primary" data-down-yes>Ja</button></div>`).join('');
    const fbRows = feedbackIds.map((id) => {
      const ex = EXERCISE_MAP[id];
      const lv = store.levels()[id];
      const label = id === 'zirkel_gewicht' ? `Zirkel-Gewicht (${loadShort(this.loadForZirkel())})` : `${ex.name} · ${stageLabel(id, lv, store.settings())}`;
      return `<div class="fb-row" data-fb="${id}"><div class="txt">${esc(label)}</div><div class="fb-btns">
        <button data-v="easy">Zu leicht</button><button data-v="ok">Passt</button><button data-v="hard">Zu schwer</button></div></div>`;
    }).join('');

    this.root.innerHTML = `<div style="overflow-y:auto;flex:1;-webkit-overflow-scrolling:touch">
      <div class="finish stack-lg" style="max-width:560px;margin:0 auto;padding:16px 0 24px">
        ${completed
          ? `<div class="trophy">${sum.kind === 'sunday' ? '🏆' : '💪'}</div><h1>${esc(pickQuote('finish', Date.now() / 1000))}</h1>`
          : '<div class="trophy">🙂</div><h1>Gespeichert</h1><p class="muted">Diesmal als abgebrochen – zählt nicht für die Serie. Morgen wieder!</p>'}
        ${completed ? `<div class="card streak-card" style="justify-content:center">${flameSVG(flameTier(sum.streak), 'ff')}<div style="text-align:left"><div class="streak-num" data-count="${sum.streak}" data-count-from="${Math.max(0, sum.streak - 1)}" data-count-delay="700">${sum.streak}</div><div class="muted">${sum.streak === 1 ? 'Tag' : 'Tage'} in Folge</div></div></div>` : ''}
        <div class="kpis">
          <div class="kpi"><b data-count="${dur}" data-count-delay="850">${dur}</b><span>Minuten</span></div>
          <div class="kpi"><b data-count="${sum.setCount}" data-count-delay="930">${sum.setCount}</b><span>Sätze</span></div>
          <div class="kpi"><b data-count="${Math.round(sum.reps)}" data-count-delay="1010">${fmtInt(sum.reps)}</b><span>Wiederholungen</span></div>
          <div class="kpi"><b data-count="${Math.round(sum.kg)}" data-count-delay="1090">${fmtInt(sum.kg)}</b><span>kg bewegt</span></div>
          <div class="kpi"><b data-count="${Math.round(sum.xp)}" data-count-delay="1170">${fmtInt(sum.xp)}</b><span>XP verdient</span></div>
          <div class="kpi"><b>${sum.after.level}</b><span>${esc(sum.after.title)}</span></div>
        </div>
        <div class="card finish-xp">
          <div class="row between"><span class="level-pill">Level ${sum.before.level}</span><span class="small muted">+${fmtInt(sum.xp)} XP</span></div>
          <div class="xp-bar mt-12" role="progressbar" aria-label="XP bis zum nächsten Level"><i style="width:${(sum.before.progress * 100).toFixed(1)}%"></i></div>
        </div>
        ${lvUps}
        ${downs}
        ${fbRows ? `<div class="card" style="text-align:left"><h3>Wie war's?</h3><p class="small muted">Dein Feedback steuert die nächste Stufe.</p><div class="mt-8">${fbRows}</div></div>` : ''}
        <button class="btn btn-primary btn-lg btn-block" data-close>Fertig</button>
      </div></div>`;
    animateNumbers(this.root);
    // XP-Balken füllt sich vom alten Stand; bei Level-up läuft er voll, leuchtet und springt ins neue Level
    const xpBar = this.root.querySelector('.finish-xp .xp-bar');
    const levelUp = sum.after.level > sum.before.level;
    const xpFill = fillBar(xpBar, levelUp ? 1 : sum.after.progress, { from: sum.before.progress, delay: 1500 }).then(() => {
      if (!levelUp || !xpBar.isConnected) return;
      const pill = this.root.querySelector('.finish-xp .level-pill');
      pill.textContent = `Level ${sum.after.level}`;
      pill.classList.add('bump');
      return fillBar(xpBar, sum.after.progress, { from: 0, delay: 250 });
    });

    this.root.querySelectorAll('[data-fb]').forEach((row) => {
      row.querySelectorAll('button').forEach((b) => b.addEventListener('click', async () => {
        if (row.dataset.sent) return;
        row.dataset.sent = '1';
        b.classList.add('sel');
        row.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        try {
          const res = await store.applyFeedback(sum.sessionId, row.dataset.fb, b.dataset.v, fbState);
          if (res.levelUp) {
            row.insertAdjacentHTML('afterend', `<div class="levelup-banner mt-8"><span class="ic">🚀</span><div>${esc(res.exercise.name)}: nächste Stufe — ${esc(stageLabel(res.exercise.id, res.newLevel, store.settings()))}! +25 XP</div></div>`);
          } else if (res.suggestDown) {
            const ok = await confirmSheet({ title: 'Eine Stufe zurück?', text: `${res.exercise.name} war zweimal hintereinander zu schwer.`, ok: 'Ja, zurück', cancel: 'Nein' });
            if (ok) { await store.acceptLevelDown(res.exercise.id); toast('Stufe angepasst.'); }
          }
        } catch (e) { toast('Feedback konnte nicht gespeichert werden.', { error: true }); }
      }));
    });
    this.root.querySelectorAll('[data-down]').forEach((row) => {
      row.querySelector('[data-down-yes]').addEventListener('click', async () => {
        await store.acceptLevelDown(row.dataset.down);
        row.innerHTML = '<div class="txt">Stufe angepasst. 👍</div>';
      });
      row.querySelector('[data-down-no]').addEventListener('click', () => row.remove());
    });
    this.root.querySelector('[data-close]').addEventListener('click', () => {
      this.destroy();
      if (this.opts.onExit) this.opts.onExit();
    });

    // Abzeichen und Level-up nacheinander als Modal
    const queue = [];
    // Weiter zum nächsten, egal ob über „Weiter“, Kreuz, Hintergrund oder Wischen geschlossen
    const next = { onClose: () => setTimeout(() => showNext(), 250) };
    if (sum.after.level > sum.before.level) queue.push(() => openSheet(`<div class="lvl-up"><p class="section-label">Level-up</p><div class="ring">${sum.after.level}</div><h2>${esc(sum.after.title)}</h2><p class="muted mt-8">Level ${sum.after.level} erreicht. Stark!</p><div class="sheet-actions"><button class="btn btn-primary" data-x>Weiter</button></div></div>`, next));
    for (const b of sum.badges) {
      const bd = BADGE_MAP[b];
      queue.push(() => openSheet(`<div class="lvl-up"><p class="section-label">Neues Abzeichen</p><div class="ring" style="font-size:58px">${bd.icon}</div><h2>${esc(bd.name)}</h2><p class="muted mt-8">${esc(bd.desc)} · +50 XP</p><div class="sheet-actions"><button class="btn btn-primary" data-x>Weiter</button></div></div>`, next));
    }
    const showNext = () => {
      const fn = queue.shift();
      if (!fn) return;
      const s = fn();
      s.el.querySelector('[data-x]').addEventListener('click', () => s.close());
    };
    if (queue.length) xpFill.then(() => setTimeout(showNext, levelUp ? 200 : 600));
  }

  loadForZirkel() {
    const st = this.steps.find((x) => x.exId === 'bizeps_curls' && x.load);
    return st ? st.load : null;
  }
}

/** Ist gerade ein Player offen? */
export function playerOpen() { return !!current; }
