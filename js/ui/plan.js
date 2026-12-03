// Screen "Plan"

import { esc } from '../util.js';
import { addDays, weekday, formatDayMonth, WEEKDAYS_LONG } from '../logic/dates.js';
import { PHASES, DELOAD_TEXT } from '../logic/program.js';
import { WEEK_PLAN } from '../data/workouts.js';
import { minutes, openPreview, mountThumbs } from './common.js';
import { launch } from './today.js';
import * as store from '../store.js';

export function render(root) {
  const { info, today } = store.state;
  const start = store.weekStart()(today);
  const tl = Array.from({ length: 12 }, (_, i) => {
    const w = i + 1;
    const ph = w <= 4 ? 'fundament' : w <= 8 ? 'aufbau' : 'intensitaet';
    const cls = [ph, w % 4 === 0 ? 'deload' : '', w === info.weekInCycle ? 'current' : '', w < info.weekInCycle ? 'past' : ''].join(' ');
    return `<div class="tl-week ${cls}" title="Woche ${w}">${w}</div>`;
  }).join('');

  const cards = WEEK_PLAN.map((id, i) => {
    const date = addDays(start, i);
    const p = store.planFor(id, date);
    const isToday = date === today;
    const first = p.sections.find((s) => s.kind === 'block' || s.kind === 'flow')?.items[0];
    return `<button class="card plan-card ${isToday ? 'today' : ''}" data-id="${id}" data-date="${date}" style="text-align:left;border:0;width:100%">
      <div class="row"><div class="thumb" data-anim="${first ? first.anim : 'liegestuetze'}"></div>
      <div class="grow"><span class="day">${WEEKDAYS_LONG[weekday(date)]} · ${formatDayMonth(date)}${isToday ? ' · heute' : ''}</span><h3>${esc(p.name)}</h3>
      <p class="small muted">ca. ${minutes(p.estimatedSec)} Min</p></div></div>
      <div class="chips mt-12">${p.focus.map((f) => `<span class="chip">${esc(f)}</span>`).join('')}${p.sunday ? '<span class="chip volt">doppelte XP</span>' : ''}</div>
    </button>`;
  }).join('');

  root.innerHTML = `<div class="inner">
    <div class="page-head"><div><h1>Plan</h1><p class="sub">Zyklus ${info.cycle} · Woche ${info.weekInCycle} von 12 · ${esc(info.phase.name)}</p></div></div>
    <div class="stack-lg stagger">
      <section class="card">
        <div class="row between"><h3>Dein 12-Wochen-Zyklus</h3>${info.deload ? '<span class="chip joker">Leichte Woche</span>' : ''}</div>
        <div class="timeline">${tl}</div>
        <div class="legend"><span><i style="background:#FFEDD5"></i>Fundament</span><span><i style="background:#FED7AA"></i>Aufbau</span><span><i style="background:#FDBA74"></i>Intensität</span><span><i style="background:repeating-linear-gradient(135deg,#ddd 0 3px,#fff 3px 6px)"></i>Leichte Woche</span></div>
      </section>
      <section>
        <h2 style="margin-bottom:12px">Diese Woche</h2>
        <div class="plan-grid">${cards}</div>
      </section>
      <section class="card">
        <h3>So funktioniert der Plan</h3>
        <div class="stack mt-12">
          ${Object.values(PHASES).map((p) => `<div class="principle"><div class="ic">${p.id === 'fundament' ? '🧱' : p.id === 'aufbau' ? '📈' : '⚡'}</div><div><b>${esc(p.name)} · Woche ${p.weeks}</b><p class="small muted">${esc(p.text)}</p></div></div>`).join('')}
          <div class="principle"><div class="ic">🌿</div><div><b>Leichte Wochen 4, 8 und 12</b><p class="small muted">Jeder Block eine Runde weniger, keine Sätze bis zum Muskelversagen. ${esc(DELOAD_TEXT)}</p></div></div>
          <div class="principle"><div class="ic">🔄</div><div><b>Nach 12 Wochen</b><p class="small muted">Ein neuer Zyklus beginnt – deine Stufen bleiben erhalten.</p></div></div>
        </div>
      </section>
    </div>
  </div>`;
  mountThumbs(root);
  root.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => {
    const { id, date } = b.dataset;
    openPreview(() => store.planFor(id, date), { onStart: date === today ? launch : null, title: `${WEEKDAYS_LONG[weekday(date)]}: ${store.planFor(id, date).name}` });
  }));
}
