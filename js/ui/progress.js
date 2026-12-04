// Screen "Fortschritt": Kalender-Heatmap, Kennzahlen, Diagramme, Stufen-Übersicht.

import { esc, fmtInt, toast, storage, animateNumbers } from '../util.js';
import { ICONS } from './icons.js';
import { addDays, mondayOf, formatDayMonth, parseDateId } from '../logic/dates.js';
import { barChart, lineChart, heatmap } from '../charts.js';
import { LADDER_EXERCISES, EXERCISE_MAP, CATEGORIES, OHNE_HANTELN } from '../data/exercises.js';
import { stagePosition, stageLabel, effectiveLevel } from '../logic/program.js';
import { WORKOUTS } from '../data/workouts.js';
import * as store from '../store.js';

const PROGRESS_EX = LADDER_EXERCISES.filter((e) => e.typ === 'reps' && !e.nurGewicht);

export function render(root) {
  const { today, streak } = store.state;
  const sessions = store.sessions();
  const done = sessions.filter((s) => s.completed);
  const st = store.stats();
  const demo = store.state.demo;

  // Kennzahlen (im Demo-Modus aus den Demo-Daten berechnet)
  const totals = demo ? {
    workouts: done.length,
    minutes: Math.round(done.reduce((a, s) => a + s.durationSec / 60, 0)),
    pushups: done.reduce((a, s) => a + (s.sets || []).filter((x) => x.exerciseId === 'liegestuetze').reduce((b, x) => b + (x.reps || 0), 0), 0),
    kg: Math.round(done.reduce((a, s) => a + (s.sets || []).reduce((b, x) => b + (x.reps || 0) * (x.weightKg || 0), 0), 0)),
  } : { workouts: st.totalWorkouts, minutes: st.totalMinutes, pushups: st.totalPushups, kg: st.totalKg };
  const longest = Math.max(streak.longest, demo ? 0 : st.longestStreak);

  const selEx = storage.get('momentum.progressEx', 'liegestuetze');

  root.innerHTML = `<div class="inner">
    <div class="page-head"><div><h1>Fortschritt</h1><p class="sub">${demo ? 'Demo-Daten aktiv · nichts davon wird gespeichert' : 'Jedes Kästchen zählt.'}</p></div></div>
    <div class="stack-lg stagger">
      <section class="card">
        <div class="card-title"><h3>Kalender</h3><span class="small muted">${streak.current} Tage Serie</span></div>
        <div data-heat></div>
        <div class="legend"><span><i style="background:linear-gradient(90deg,#FED7AA,#FB923C,#C2410C)" title="heller = kürzer"></i>Erledigt</span><span><i style="background:#38BDF8"></i>Joker</span><span><i style="background:#ECEEF3"></i>Nichts</span><span><i style="background:#fff;box-shadow:inset 0 0 0 1.5px #FDBA74"></i>Wochenfinale</span></div>
      </section>
      <section class="kpis k5 kpi-cards">
        ${[
          ['workouts', 'check', totals.workouts, 'Workouts'],
          ['minutes', 'timer', totals.minutes, 'Minuten'],
          ['longest', 'flame', longest, 'Längste Serie'],
          ['pushups', 'zap', totals.pushups, 'Liegestütze'],
          ['kg', 'dumbbell', totals.kg, 'kg bewegt'],
        ].map(([k, icon, v, label], i) => `<div class="kpi"><span class="kpi-ic">${ICONS[icon]}</span><b data-count="${Math.round(v)}" data-count-key="prog-${k}${demo ? '-demo' : ''}" data-count-delay="${i * 70}">${fmtInt(v)}</b><span>${label}</span></div>`).join('')}
      </section>
      <div class="desk-grid">
        <div class="stack-lg">
          <section class="card"><div class="card-title"><h3>Trainingsminuten pro Woche</h3></div><div data-weekly></div></section>
          <section class="card">
            <div class="card-title"><h3>Übungs-Fortschritt</h3></div>
            <select class="select" data-ex aria-label="Übung wählen">${PROGRESS_EX.map((e) => `<option value="${e.id}" ${e.id === selEx ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select>
            <p class="small muted mt-8">Gesamtvolumen pro Einheit (Wdh. bzw. Wdh. × kg). Dunkler Punkt = Stufenwechsel.</p>
            <div data-exchart class="mt-8"></div>
          </section>
        </div>
        <div class="stack-lg">
          <section class="card">
            <div class="card-title"><h3>Körpergewicht</h3></div>
            <div class="row"><input class="input" type="number" inputmode="decimal" step="0.1" min="30" max="250" placeholder="Gewicht heute (kg)" data-bwin><button class="btn btn-primary" data-bwsave>Speichern</button></div>
            <div data-bw class="mt-12"></div>
          </section>
          <section class="card">
            <div class="card-title"><h3>Deine Stufen</h3><a href="#/bibliothek" class="small">Bibliothek</a></div>
            <div data-ladders></div>
          </section>
        </div>
      </div>
    </div>
  </div>`;

  animateNumbers(root);

  // Heatmap
  const doneMap = new Map();
  for (const s of done) doneMap.set(s.date, (doneMap.get(s.date) || 0) + s.durationSec / 60);
  const first = sessions.length ? sessions[0].date : today;
  const sixMonths = addDays(today, -182);
  const from = first < sixMonths ? first : sixMonths;
  heatmap(root.querySelector('[data-heat]'), {
    from, to: today,
    statusOf: (id) => {
      if (doneMap.has(id)) return { kind: 'done', minutes: doneMap.get(id) };
      if (streak.jokerDays.includes(id)) return { kind: 'joker' };
      return { kind: 'none' };
    },
    isMarked: (id) => !!WORKOUTS[store.workoutIdOn(id)]?.sunday,
  });

  // Minuten pro Woche (letzte 12 Wochen)
  const weeks = [];
  for (let i = 11; i >= 0; i--) {
    const mo = addDays(mondayOf(today), -7 * i);
    const min = done.filter((s) => s.date >= mo && s.date <= addDays(mo, 6)).reduce((a, s) => a + s.durationSec / 60, 0);
    const { d, m } = parseDateId(mo);
    weeks.push({ label: `${d}.${m}.`, value: Math.round(min), tip: `Woche ab ${formatDayMonth(mo)}: ${Math.round(min)} Min` });
  }
  barChart(root.querySelector('[data-weekly]'), weeks, { unit: 'Min' });

  // Übungsfortschritt
  const drawEx = (exId) => {
    const pts = [];
    let lastLevel = null;
    for (const s of done) {
      const sets = (s.sets || []).filter((x) => x.exerciseId === exId && typeof x.reps === 'number');
      if (!sets.length) continue;
      const vol = sets.reduce((a, x) => a + x.reps * (x.side ? 2 : 1) * (x.weightKg || 1), 0);
      const level = sets[0].level;
      const marker = lastLevel != null && level !== lastLevel;
      lastLevel = level;
      const { d, m } = parseDateId(s.date);
      pts.push({ label: `${d}.${m}.`, value: Math.round(vol), marker, tip: `${formatDayMonth(s.date)}: ${fmtInt(vol)}${sets[0].weightKg ? ' kg·Wdh.' : ' Wdh.'}${marker ? ' · neue Stufe' : ''}` });
    }
    lineChart(root.querySelector('[data-exchart]'), pts.slice(-30), { minZero: true });
  };
  drawEx(selEx);
  root.querySelector('[data-ex]').addEventListener('change', (e) => { storage.set('momentum.progressEx', e.target.value); drawEx(e.target.value); });

  // Körpergewicht
  const bw = store.bodyweight();
  const bwBox = root.querySelector('[data-bw]');
  if (bw.length) {
    lineChart(bwBox, bw.slice(-40).map((b) => {
      const { d, m } = parseDateId(b.date);
      return { label: `${d}.${m}.`, value: b.kg, tip: `${formatDayMonth(b.date)}: ${String(b.kg).replace('.', ',')} kg` };
    }), { decimals: 1, color: '#22C55E' });
  } else {
    bwBox.innerHTML = '<p class="empty">Noch keine Einträge. Trag dein Gewicht ab und zu ein – ganz ohne Druck.</p>';
  }
  root.querySelector('[data-bwsave]').addEventListener('click', async () => {
    const v = parseFloat(String(root.querySelector('[data-bwin]').value).replace(',', '.'));
    if (!(v >= 30 && v <= 250)) { toast('Bitte ein Gewicht zwischen 30 und 250 kg eingeben.'); return; }
    if (store.state.demo) { toast('Im Demo-Modus wird nichts gespeichert.'); return; }
    await store.saveBodyweight(today, Math.round(v * 10) / 10);
    toast('Gespeichert 👍');
    render(root);
  });

  // Stufen-Leitern
  const lv = store.levels();
  const s = store.settings();
  const groups = {};
  // Ohne Hanteln: Hantelübungen ausblenden (sie werden im Plan ersetzt)
  const ohne = store.workoutProfile().ausruestung === 'keine';
  for (const e of LADDER_EXERCISES) if (!(ohne && OHNE_HANTELN[e.id])) (groups[e.kategorie] ||= []).push(e);
  root.querySelector('[data-ladders]').innerHTML = Object.entries(groups).map(([cat, list]) => `
    <p class="section-label mt-12">${esc(CATEGORIES[cat])}</p>
    ${list.map((e) => {
      const cur = effectiveLevel(e.id, lv, s);
      const p = stagePosition(e.id, cur, s);
      return `<a class="list-item" href="#/bibliothek/${e.id}" style="color:inherit;display:block">
        <div class="row between"><b style="font-weight:600">${esc(e.name)}</b><span class="small muted tabnum">${p.pos}/${p.total}</span></div>
        <div class="small muted">${esc(stageLabel(e.id, cur, s))}</div>
        <div class="ladder">${Array.from({ length: p.total }, (_, i) => `<i class="${i + 1 < p.pos ? 'on' : i + 1 === p.pos ? 'cur' : ''}"></i>`).join('')}</div>
      </a>`;
    }).join('')}`).join('');
}

export { EXERCISE_MAP };
