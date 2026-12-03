// Screen "Heute"

import { esc, greeting, openSheet, storage, toast, fmtInt } from '../util.js';
import { zonedParts, weekday, formatShort, addDays, WEEKDAYS_SHORT } from '../logic/dates.js';
import { flameTier } from '../logic/streak.js';
import { WORKOUTS, WEEK_PLAN } from '../data/workouts.js';
import { tipForDate } from '../data/tips.js';
import { flameSVG, ICONS } from './icons.js';
import { weekStripHtml, minutes, openPreview } from './common.js';
import { mountFigure } from '../anim/figure.js';
import { startPlayer, resumePlayer, savedRun, clearRun } from '../player.js';
import * as store from '../store.js';

export function launch(plan) {
  startPlayer(plan, { onExit: () => { location.hash = '#/heute'; window.dispatchEvent(new Event('hashchange')); } });
}

export function render(root) {
  const { today, info, streak } = store.state;
  const st = store.stats();
  const lv = store.levelSummary();
  const name = (store.state.user?.displayName || store.state.profile?.displayName || '').split(' ')[0];
  const hour = zonedParts(new Date(), store.tz()).hour;
  const wid = store.todaysWorkoutId();
  const plan = store.planFor(wid);
  const doneToday = store.todaySessions();
  const isDone = streak.todayDone;
  const tip = tipForDate(today);
  const tier = flameTier(streak.current);
  const run = savedRun();
  const isSunday = plan.sunday;
  const deload = info.deload;
  const askWeight = weekday(today) === 6 && storage.get('momentum.bwAsk') !== today && !store.bodyweight().some((b) => b.date === today);

  const heroClass = isDone ? 'card' : isSunday ? 'card sunday' : plan.calm ? 'card calm' : 'card';
  const todayStats = doneToday.reduce((a, s) => {
    a.min += s.durationSec / 60;
    a.reps += (s.sets || []).reduce((x, y) => x + (y.reps || 0), 0);
    a.xp += s.xpEarned || 0;
    return a;
  }, { min: 0, reps: 0, xp: 0 });

  root.innerHTML = `<div class="inner">
    <div class="page-head">
      <div><h1>${greeting(hour)}${name ? `, ${esc(name)}` : ''}</h1><p class="sub">${formatShort(today)} · Woche ${info.weekInCycle} · ${esc(info.phase.name)}${store.state.demo ? ' · <b>Demo-Daten</b>' : ''}</p></div>
      <a href="#/profil" aria-label="Profil">${avatarHtml()}</a>
    </div>
    ${run ? `<div class="banner fade-in mt-8" style="margin-bottom:14px"><span style="font-size:24px">⏯</span><div class="txt"><b>Workout fortsetzen?</b><br><span class="muted small">${esc(run.plan.name)} wurde unterbrochen.</span></div><button class="btn btn-sm btn-outline" data-a="discard">Verwerfen</button><button class="btn btn-sm btn-primary" data-a="resume">Fortsetzen</button></div>` : ''}
    <div class="desk-grid">
      <div class="stack stagger">
        <section class="${heroClass} workout-hero">
          ${isDone ? `
            <div class="success-state">
              <div class="big">💪</div>
              <h2>Erledigt! Bis morgen!</h2>
              <p class="muted mt-8">${doneToday.map((s) => esc(WORKOUTS[s.workoutId]?.name || 'Workout')).join(' + ')}</p>
              <div class="kpis mt-16">
                <div class="kpi"><b>${Math.round(todayStats.min)}</b><span>Minuten</span></div>
                <div class="kpi"><b>${fmtInt(todayStats.reps)}</b><span>Wdh.</span></div>
                <div class="kpi"><b>${fmtInt(todayStats.xp)}</b><span>XP</span></div>
              </div>
              <div class="hero-actions" style="justify-content:center"><button class="btn btn-outline" data-a="bonus">Noch ein Bonus-Workout</button></div>
              <p class="tiny faint mt-8">Bonus zählt nicht doppelt für die Serie, gibt aber XP.</p>
            </div>` : `
            <div class="mini-figure" data-fig="${plan.sections.find((s) => s.kind === 'block' || s.kind === 'flow')?.items[0]?.anim || 'liegestuetze'}"></div>
            <div class="row wrap">${isSunday ? '<span class="chip on-dark">🏁 Wochenfinale · doppelte XP</span>' : ''}<span class="chip ${isSunday ? 'on-dark' : 'accent'}">Woche ${info.weekInCycle} · ${esc(info.phase.name)}</span>${deload ? `<span class="chip ${isSunday ? 'on-dark' : 'joker'}">Leichte Woche</span>` : ''}</div>
            <h1 class="mt-12">${esc(plan.name)}</h1>
            <div class="meta"><span>⏱ ca. ${minutes(plan.estimatedSec)} Min</span><span>${plan.focus.map(esc).join(' · ')}</span></div>
            ${plan.notes.map((n) => `<div class="notice mt-8">💡 ${esc(n)}</div>`).join('')}
            <div class="hero-actions">
              <button class="btn ${isSunday ? 'btn-white' : 'btn-primary'} btn-xl" data-a="start">${ICONS.play} Start</button>
              <button class="btn btn-ghost" data-a="preview" ${isSunday ? 'style="color:#fff"' : ''}>Vorschau</button>
            </div>`}
        </section>
        ${isDone ? '' : `<div class="row wrap" style="gap:8px">
          <button class="btn btn-outline btn-sm" data-a="rescue">${ICONS.lifebuoy} Wenig Zeit? 8-Min-Rettungsring</button>
          <button class="btn btn-outline btn-sm" data-a="swap">${ICONS.swap} Workout tauschen</button>
        </div>`}
        ${askWeight ? `<section class="banner"><span style="font-size:22px">⚖️</span><div class="txt">Magst du dein Gewicht eintragen?</div><input class="input" style="width:92px" type="number" inputmode="decimal" step="0.1" min="30" max="250" placeholder="kg" data-bw><button class="btn btn-sm btn-primary" data-a="bw">OK</button><button class="icon-btn" style="width:34px;height:34px" data-a="bwno" aria-label="Später">${ICONS.close}</button></section>` : ''}
        <section class="card">
          <div class="row between"><span class="level-pill">Level ${lv.level}</span><b>${esc(lv.title)}</b></div>
          <div class="xp-bar mt-12"><i style="width:${(lv.progress * 100).toFixed(1)}%"></i></div>
          <p class="small muted mt-8">${fmtInt(lv.into)} / ${fmtInt(lv.needed)} XP bis Level ${lv.level + 1} · gesamt ${fmtInt(st.xp)} XP</p>
        </section>
        <section class="card tip-card"><div class="ic">${tip.icon}</div><div><p class="section-label">Tipp des Tages · ${esc(tip.label)}</p><p class="mt-8">${esc(tip.text)}</p></div></section>
      </div>
      <div class="stack stagger side-first">
        <section class="card">
          <div class="streak-card">
            ${flameSVG(tier, 'fh')}
            <div class="grow">
              <div class="streak-num">${streak.current}</div>
              <div class="muted">${streak.current === 1 ? 'Tag' : 'Tage'} in Folge${streak.longest > streak.current ? ` · Rekord ${streak.longest}` : ''}</div>
              <div class="mt-8">${streak.jokerUsedThisWeek ? '<span class="chip">Joker diese Woche schon verbraucht</span>' : '<span class="chip joker">🛡 Wochen-Joker verfügbar</span>'}</div>
            </div>
          </div>
          ${weekStripHtml()}
        </section>

      </div>
    </div>
  </div>`;

  const fig = root.querySelector('[data-fig]');
  if (fig) mountFigure(fig, fig.dataset.fig);

  root.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a, plan, root)));
}

function avatarHtml() {
  const u = store.state.user;
  if (u?.photoURL) return `<img class="avatar" src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`;
  const n = (u?.displayName || store.state.profile?.displayName || 'M').trim()[0] || 'M';
  return `<span class="avatar">${esc(n.toUpperCase())}</span>`;
}
export { avatarHtml };

async function act(a, plan, root) {
  switch (a) {
    case 'start': launch(plan); break;
    case 'preview': openPreview(() => store.planFor(store.todaysWorkoutId()), { onStart: launch }); break;
    case 'rescue': openPreview(() => store.planFor('rettungsring'), { onStart: launch, title: 'Rettungsring · 8 Minuten' }); break;
    case 'bonus': chooseWorkout('Bonus-Workout wählen', (id) => launch(store.planFor(id))); break;
    case 'swap': chooseWorkout('Workout für heute', (id) => { store.setSwap(id); toast(`Heute: ${WORKOUTS[id].name}`); }); break;
    case 'resume': {
      const run = savedRun();
      if (run) resumePlayer(run, { onExit: () => window.dispatchEvent(new Event('hashchange')) });
      break;
    }
    case 'discard': clearRun(); render(root); break;
    case 'bw': {
      const v = parseFloat(String(root.querySelector('[data-bw]').value).replace(',', '.'));
      if (!(v >= 30 && v <= 250)) { toast('Bitte ein Gewicht zwischen 30 und 250 kg eingeben.'); return; }
      await store.saveBodyweight(store.state.today, Math.round(v * 10) / 10);
      toast('Gespeichert 👍');
      render(root);
      break;
    }
    case 'bwno': storage.set('momentum.bwAsk', store.state.today); render(root); break;
    default: break;
  }
}

function chooseWorkout(title, onPick) {
  const start = store.weekStart()(store.state.today);
  const items = [...WEEK_PLAN, 'rettungsring'].map((id, i) => {
    const p = store.planFor(id);
    return `<button class="list-item clickable" style="width:100%;background:none;border:0;text-align:left" data-id="${id}">
      <div class="thumb" style="font-weight:700">${i < 7 ? WEEKDAYS_SHORT[weekday(addDays(start, i))] : '🛟'}</div>
      <div class="txt"><b>${esc(p.name)}</b><span>ca. ${minutes(p.estimatedSec)} Min · ${p.focus.map(esc).join(', ')}</span></div>${ICONS.chevron}</button>`;
  }).join('');
  const s = openSheet(`<h2>${esc(title)}</h2><div class="list mt-8">${items}</div>`);
  s.el.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => { s.close(); onPick(b.dataset.id); }));
}
