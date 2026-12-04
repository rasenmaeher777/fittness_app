// Gemeinsame UI-Bausteine: Wochenleiste, Workout-Vorschau, Stufen-Steuerung.

import { esc, openSheet, toast } from '../util.js';
import { addDays, weekday, mondayOf, WEEKDAYS_SHORT } from '../logic/dates.js';
import { ICONS, ic } from './icons.js';
import { dayStatus } from '../logic/streak.js';
import { stagePosition, stepStage, stageLabel, effectiveLevel } from '../logic/program.js';
import { formatPerSide } from '../logic/plates.js';
import { mountFigure } from '../anim/figure.js';
import * as store from '../store.js';

// Status des heutigen Tages beim letzten Zeichnen: wechselt er auf „erledigt“, springt der Punkt einmal auf.
let lastToday = null;

export function weekStripHtml() {
  const { today, streak } = store.state;
  const done = store.doneDates();
  const rest = store.isRestDay;
  // Anzeige immer als Kalenderwoche Montag bis Sonntag (Status je Tag unverändert aus der Serien-Logik)
  const start = mondayOf(today);
  const label = { done: 'erledigt', joker: 'Joker eingesetzt', missed: 'verpasst', today: 'heute', future: 'kommt noch', rest: 'Ruhetag', none: '' };
  return `<div class="week-strip" role="list" aria-label="Diese Woche">${Array.from({ length: 7 }, (_, i) => {
    const id = addDays(start, i);
    const d = WEEKDAYS_SHORT[weekday(id)];
    const st = dayStatus(id, today, done, streak, rest);
    const isToday = id === today;
    const num = id.slice(8).replace(/^0/, '');
    const sym = st === 'done' ? ICONS.check : st === 'joker' ? ICONS.shield : st === 'missed' ? ICONS.close : st === 'rest' ? ICONS.moon : num;
    const aria = `${d} ${num}.${isToday ? ', heute' : ''}${label[st] && st !== 'today' ? `, ${label[st]}` : ''}`;
    let pop = '';
    if (isToday) {
      if (st === 'done' && lastToday && lastToday.id === id && lastToday.st !== 'done') pop = 'pop';
      lastToday = { id, st };
    }
    return `<div class="wday ${isToday ? 'is-today' : ''}" role="listitem" aria-label="${aria}"><span class="wdot ${st} ${isToday ? 'is-today' : ''} ${pop}" aria-hidden="true">${sym}</span><span aria-hidden="true">${d}</span></div>`;
  }).join('')}</div>`;
}

export function minutes(sec) {
  return Math.max(1, Math.round(sec / 60));
}

function itemLine(it, editable) {
  const pos = it.stageIdx != null && it.progression !== false ? stagePosition(it.exId, it.stageIdx, store.settings()) : null;
  const target = it.mode === 'time' ? `${it.sec} s${it.perSide ? ' pro Seite' : ''}` : `${it.target[0]}–${it.target[1]} Wdh.${it.perSide ? ' pro Seite' : ''}`;
  const load = it.load && it.load.perSide ? ` · pro Seite ${formatPerSide(it.load.perSide)}` : '';
  const ctrl = editable && pos && it.progression ? `<div class="stepper" data-ex="${it.exId}"><button data-d="-1" aria-label="Leichter">−</button><span class="val">${pos.pos}/${pos.total}</span><button data-d="1" aria-label="Schwerer">+</button></div>` : '';
  return `<div class="list-item"><div class="thumb" data-anim="${it.anim}"></div><div class="txt"><b>${esc(it.name)}</b><span>${esc([it.stageLabel, target].filter(Boolean).join(' · '))}${esc(load)}${it.hintTempo ? ` · ${esc(it.hintTempo)}` : ''}</span></div>${ctrl}</div>`;
}

export function planOutlineHtml(plan, editable = false) {
  return plan.sections.map((sec) => {
    if (sec.kind !== 'block') {
      return `<div class="block-head"><span class="section-label">${esc(sec.label)}</span></div><div class="list">${sec.items.map((it) => itemLine(it, editable)).join('')}</div>`;
    }
    const type = sec.type === 'superset' ? 'Supersatz' : sec.type === 'circuit' ? 'Zirkel' : 'Gerade Sätze';
    const rest = sec.type === 'straight' ? `Pause ${sec.rest} s` : `${sec.workSec ? `${sec.workSec} s Arbeit · ` : ''}${sec.rest} s / ${sec.roundRest} s`;
    return `<div class="block-head"><span class="block-tag">${esc(sec.id)}</span><b>${type} ×${sec.rounds}</b><span class="small muted">· ${rest}</span></div>
      ${sec.amrapLastRound ? `<p class="small icon-line" style="color:#C2410C">${ic('flame')} Letzter Satz bis kurz vor Muskelversagen</p>` : ''}
      <div class="list">${sec.items.map((it) => itemLine(it, editable)).join('')}</div>`;
  }).join('');
}

export function mountThumbs(root) {
  root.querySelectorAll('[data-anim]').forEach((el) => mountFigure(el, el.dataset.anim, { still: true }));
}

/** Vorschau als Sheet. onStart optional (zeigt Start-Button). */
export function openPreview(getPlan, { onStart, title, note } = {}) {
  let plan = getPlan();
  const sheet = openSheet('<div data-body></div>');
  const body = sheet.el.querySelector('[data-body]');
  const render = () => {
    plan = getPlan();
    body.innerHTML = `
      <h2>${esc(title || plan.name)}</h2>
      <p class="muted small mt-8">ca. ${minutes(plan.estimatedSec)} Min · ${plan.focus.map(esc).join(', ')}</p>
      ${[...(note ? [note] : []), ...plan.notes].map((n) => `<div class="notice mt-8">${ic('bulb')}<span>${esc(n)}</span></div>`).join('')}
      <div class="mt-8">${planOutlineHtml(plan, true)}</div>
      ${plan.sections.some((sec) => sec.items.some((it) => it.stageIdx != null && it.progression)) ? '<p class="small faint mt-16">Mit −/+ änderst du die Stufe einer Übung dauerhaft.</p>' : ''}
      <div class="sheet-actions">
        <button class="btn btn-outline" data-close>Schließen</button>
        ${onStart ? '<button class="btn btn-primary" data-start>Start</button>' : ''}
      </div>`;
    mountThumbs(body);
    body.querySelector('[data-close]').addEventListener('click', () => sheet.close());
    const st = body.querySelector('[data-start]');
    if (st) st.addEventListener('click', () => { sheet.close(); onStart(plan); });
    body.querySelectorAll('.stepper').forEach((sp) => sp.querySelectorAll('button').forEach((b) => b.addEventListener('click', async () => {
      const ex = sp.dataset.ex;
      const cur = effectiveLevel(ex, store.levels(), store.settings());
      const nxt = stepStage(ex, cur, Number(b.dataset.d), store.settings());
      if (nxt == null) { toast(Number(b.dataset.d) > 0 ? 'Das ist schon die höchste Stufe.' : 'Das ist schon die leichteste Stufe.'); return; }
      await store.setLevel(ex, nxt);
      toast(`Neue Stufe: ${stageLabel(ex, nxt, store.settings())}`);
      render();
    })));
  };
  render();
  return sheet;
}
