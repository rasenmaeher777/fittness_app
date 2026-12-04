// Screen "Heute"

import { esc, greeting, openSheet, storage, toast, fmtInt, animateNumbers, fillBar, reducedMotion } from '../util.js';
import { zonedParts, weekday, formatShort, addDays, WEEKDAYS_SHORT, WEEKDAYS_LONG } from '../logic/dates.js';
import { flameTier } from '../logic/streak.js';
import { WORKOUTS } from '../data/workouts.js';
import { nextTraining, xpFactor, isDaily } from '../logic/profile.js';
import { tipForDate } from '../data/tips.js';
import { flameSVG, ICONS, TIP_ICONS, ic } from './icons.js';
import { sessionXp } from '../logic/xp.js';
import { weekStripHtml, minutes, openPreview } from './common.js';
import { mountFigure } from '../anim/figure.js';
import { startPlayer, resumePlayer, savedRun, clearRun } from '../player.js';
import * as store from '../store.js';

export function launch(plan) {
  startPlayer(plan, { onExit: () => { location.hash = '#/heute'; window.dispatchEvent(new Event('hashchange')); } });
}

/** Start mit Übergang: Die Workout-Karte dehnt sich zum Player aus (wo der Browser das kann). */
function launchFromHero(plan, root) {
  const hero = root.querySelector('.workout-hero');
  if (!hero || !document.startViewTransition || reducedMotion()) { launch(plan); return; }
  hero.style.viewTransitionName = 'hero';
  const t = document.startViewTransition(() => {
    hero.style.viewTransitionName = '';
    launch(plan);
    const p = document.querySelector('.player');
    if (p) p.style.viewTransitionName = 'hero';
  });
  t.finished.finally(() => {
    const p = document.querySelector('.player');
    if (p) p.style.viewTransitionName = '';
  });
}

export function render(root) {
  const { today, info, streak } = store.state;
  const st = store.stats();
  const lv = store.levelSummary();
  const name = store.displayName().split(' ')[0];
  const hour = zonedParts(new Date(), store.tz()).hour;
  const wid = store.todaysWorkoutId();
  const plan = wid ? store.planFor(wid) : null; // null = Ruhetag
  const prof = store.workoutProfile();
  const daily = isDaily(prof);
  const next = nextTraining(today, store.state.profile?.programStart, store.settings());
  const untilNext = !next || next.date === addDays(today, 1) ? 'Bis morgen!' : `Bis ${WEEKDAYS_LONG[weekday(next.date)]}!`;
  const doneToday = store.todaySessions();
  // Yoga hält die Serie, die Karte zeigt aber weiter das geplante Workout, bis es erledigt ist
  const yogaDone = doneToday.some((s) => s.kind === 'yoga');
  const isDone = plan ? store.planDoneToday() : streak.todayDone;
  const restDay = !plan && !isDone;
  const tip = tipForDate(today);
  const tier = flameTier(streak.current);
  const run = savedRun();
  const isSunday = !!plan?.sunday;
  const deload = info.deload;
  const askWeight = weekday(today) === 6 && storage.get('momentum.bwAsk') !== today && !store.bodyweight().some((b) => b.date === today);

  // Workout-Karte: farbige „Bühne“ mit wanderndem Licht; erledigt = ruhige weiße Karte
  const heroClass = isDone ? 'card hero-done' : restDay ? 'card hero-rest' : `card hero ${isSunday ? 'sunday' : plan.calm ? 'calm' : 'ember'}`;
  const todayStats = doneToday.reduce((a, s) => {
    a.min += s.durationSec / 60;
    a.reps += (s.sets || []).reduce((x, y) => x + (y.reps || 0), 0);
    a.xp += s.xpEarned || 0;
    return a;
  }, { min: 0, reps: 0, xp: 0 });
  // XP, die das heutige Workout (mindestens) bringt – gleiche Formel wie beim Speichern
  const xpToday = isDone || !plan ? 0 : sessionXp({ kind: plan.kind, streak: streak.current + (streak.todayDone ? 0 : 1), factor: xpFactor(prof) });
  const xpLine = isDone || !xpToday
    ? `${fmtInt(lv.into)} / ${fmtInt(lv.needed)} XP bis Level ${lv.level + 1} · gesamt ${fmtInt(st.xp)} XP`
    : lv.into === 0
      ? `Dein heutiges Workout bringt dir <b class="xp-gain">+${fmtInt(xpToday)} XP</b> – ${fmtInt(lv.needed)} XP brauchst du für Level ${lv.level + 1}.`
      : `${fmtInt(lv.into)} / ${fmtInt(lv.needed)} XP bis Level ${lv.level + 1} · heute <b class="xp-gain">+${fmtInt(xpToday)} XP</b>`;

  root.innerHTML = `<div class="inner">
    <div class="page-head">
      <div><h1>${greeting(hour)}${name ? `, ${esc(name)}` : ''}</h1><p class="sub">${formatShort(today)}${store.state.demo ? ' · <b>Demo-Daten</b>' : ''}</p></div>
      <a href="#/profil" aria-label="Profil">${avatarHtml()}</a>
    </div>
    ${run ? `<div class="banner fade-in mt-8" style="margin-bottom:14px"><span class="banner-ic">${ICONS.resume}</span><div class="txt"><b>Workout fortsetzen?</b><br><span class="muted small">${esc(run.plan.name)} wurde unterbrochen.</span></div><button class="btn btn-sm btn-outline" data-a="discard">Verwerfen</button><button class="btn btn-sm btn-primary" data-a="resume">Fortsetzen</button></div>` : ''}
    <div class="desk-grid today-grid">
      <div class="stack stagger">
        <section class="${heroClass} workout-hero">
          ${isDone || restDay ? '' : '<div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div>'}
          ${restDay ? `
            <div class="hero-head">
              <div class="grow">
                <div class="row wrap chips"><span class="chip">Woche ${info.weekInCycle} · ${esc(info.phase.name)}</span></div>
                <h1 class="mt-12">Ruhetag</h1>
                <p class="muted mt-8">Erholung gehört zum Training. Deine Serie bleibt heute einfach stehen.</p>
                ${next ? `<p class="mt-8">Nächstes Workout: <b>${esc(WEEKDAYS_LONG[weekday(next.date)])}</b> · ${esc(WORKOUTS[next.workoutId].name)}</p>` : ''}
              </div>
              <div class="rest-ic" aria-hidden="true">${ICONS.moon}</div>
            </div>
            <div class="hero-actions">
              <button class="btn btn-primary" data-a="restday">${ICONS.play} Trotzdem trainieren</button>
              <button class="btn btn-outline" data-a="rescue">${ICONS.lifebuoy} 8 Min</button>
              <button class="btn btn-outline" data-a="yoga">${ICONS.yoga} Yoga</button>
            </div>
            <p class="tiny faint mt-8">Ein Workout am Ruhetag zählt für die Serie und bringt volle XP.</p>` : isDone ? `
            <div class="success-state">
              <div class="big done-ic">${ICONS.check}</div>
              <h2>Erledigt! ${untilNext}</h2>
              <p class="muted mt-8">${doneToday.map((s) => esc(WORKOUTS[s.workoutId]?.name || 'Workout')).join(' + ')}</p>
              <div class="kpis mt-16">
                <div class="kpi"><b data-count="${Math.round(todayStats.min)}" data-count-key="today-min">${Math.round(todayStats.min)}</b><span>Minuten</span></div>
                <div class="kpi"><b data-count="${Math.round(todayStats.reps)}" data-count-key="today-reps" data-count-delay="80">${fmtInt(todayStats.reps)}</b><span>Wdh.</span></div>
                <div class="kpi"><b data-count="${Math.round(todayStats.xp)}" data-count-key="today-xp" data-count-delay="160">${fmtInt(todayStats.xp)}</b><span>XP</span></div>
              </div>
              <div class="hero-actions" style="justify-content:center"><button class="btn btn-outline" data-a="bonus">Noch ein Bonus-Workout</button><button class="btn btn-outline" data-a="yoga">${ICONS.yoga} Yoga-Flow</button></div>
              <p class="tiny faint mt-8">Bonus zählt nicht doppelt für die Serie, gibt aber XP.</p>
            </div>` : `
            <div class="hero-head">
              <div class="grow">
                <div class="row wrap chips">${isSunday ? `<span class="chip on-dark">${ic('flag')} Wochenfinale · doppelte XP</span>` : ''}<span class="chip on-dark">Woche ${info.weekInCycle} · ${esc(info.phase.name)}</span>${deload ? '<span class="chip on-dark">Leichte Woche</span>' : ''}${yogaDone ? `<span class="chip on-dark">${ic('check')} Yoga erledigt</span>` : ''}${plan.notes.map((n) => `<span class="chip on-dark note-chip">${ic('bulb')} ${esc(n)}</span>`).join('')}</div>
                <h1 class="mt-12">${esc(plan.name)}</h1>
                <div class="meta"><span class="meta-i">${ic('timer')} ca. ${minutes(plan.estimatedSec)} Min</span><span>${plan.focus.map(esc).join(' · ')}</span></div>
              </div>
              <div class="hero-figure" data-fig="${plan.sections.find((s) => s.kind === 'block' || s.kind === 'flow')?.items[0]?.anim || 'liegestuetze'}"></div>
            </div>
            ${plan.notes.map((n) => `<div class="notice mt-8 hero-notice">${ic('bulb')}<span>${esc(n)}</span></div>`).join('')}
            <div class="hero-actions">
              <button class="btn btn-white btn-xl" data-a="start">${ICONS.play} Start</button>
              <button class="btn btn-ghost" data-a="preview">Vorschau</button>
              <span class="hero-mini-wrap">
                <button class="btn hero-mini" data-a="rescue" title="Wenig Zeit? 8-Min-Rettungsring">${ICONS.lifebuoy} 8 Min</button>
                <button class="btn hero-mini" data-a="swap" title="Workout tauschen">${ICONS.swap} Tauschen</button>
                <button class="btn hero-mini" data-a="yoga" title="Yoga-Flow · ca. 20 Min, zusätzlich zum Plan">${ICONS.yoga} Yoga</button>
              </span>
            </div>
            ${heroListHtml(plan)}`}
        </section>
        ${isDone || restDay ? '' : `<div class="row wrap hero-extra" style="gap:8px">
          <button class="btn btn-outline btn-sm" data-a="rescue">${ICONS.lifebuoy} Wenig Zeit? 8-Min-Rettungsring</button>
          <button class="btn btn-outline btn-sm" data-a="swap">${ICONS.swap} Workout tauschen</button>
          <button class="btn btn-outline btn-sm" data-a="yoga">${ICONS.yoga} Yoga-Flow</button>
        </div>`}
        ${askWeight ? `<section class="banner"><span class="banner-ic">${ICONS.scale}</span><div class="txt">Magst du dein Gewicht eintragen?</div><input class="input" style="width:92px" type="number" inputmode="decimal" step="0.1" min="30" max="250" placeholder="kg" data-bw><button class="btn btn-sm btn-primary" data-a="bw">OK</button><button class="icon-btn" style="width:34px;height:34px" data-a="bwno" aria-label="Später">${ICONS.close}</button></section>` : ''}
      </div>
      <div class="stack stagger">
        <section class="card streak-box">
          <div class="streak-card">
            ${flameSVG(tier, 'fh')}
            <div class="grow">
              ${streak.current > 0 ? `
                <div class="streak-line"><span class="streak-num" data-count="${streak.current}" data-count-key="streak">${streak.current}</span><span class="streak-unit">${daily ? (streak.current === 1 ? 'Tag' : 'Tage') : (streak.current === 1 ? 'Training' : 'Trainings')} in Folge</span></div>
                ${streak.longest > streak.current ? `<p class="small muted">Rekord: ${streak.longest} ${daily ? 'Tage' : 'Trainings'}</p>` : ''}` : `
                <h2 class="streak-start">Starte heute deine Serie</h2>
                <p class="small muted">Ein Workout heute – und deine Flamme brennt.${streak.longest ? ` Rekord: ${streak.longest} ${streak.longest === 1 ? 'Tag' : 'Tage'}.` : ''}</p>`}
              <div class="mt-8">${streak.jokerUsedThisWeek ? '<span class="chip">Joker diese Woche schon verbraucht</span>' : `<span class="chip joker">${ic('shield')} Wochen-Joker verfügbar</span>`}</div>
            </div>
          </div>
          ${weekStripHtml()}
        </section>
        <section class="card">
          <div class="row between"><span class="level-pill">Level ${lv.level}</span><b>${esc(lv.title)}</b></div>
          <div class="xp-bar mt-12" role="progressbar" aria-label="XP bis zum nächsten Level" aria-valuemin="0" aria-valuemax="${lv.needed}" aria-valuenow="${lv.into}"><i style="width:${(lv.progress * 100).toFixed(1)}%"></i></div>
          <p class="small muted mt-8">${xpLine}</p>
        </section>
        <section class="card tip-card"><div class="ic">${ICONS[TIP_ICONS[tip.cat]] || ICONS.bulb}</div><div><p class="section-label">Tipp des Tages · ${esc(tip.label)}</p><p class="mt-8">${esc(tip.text)}</p></div></section>
      </div>
    </div>
  </div>`;

  const fig = root.querySelector('[data-fig]');
  if (fig) mountFigure(fig, fig.dataset.fig, { tone: 'accent' });
  root.querySelectorAll('[data-hl-anim]').forEach((el) => mountFigure(el, el.dataset.hlAnim, { still: true, tone: 'accent' }));
  // Liste scrollt am Desktop in der Karte: unten ausblenden, solange noch etwas folgt
  const rowsBox = root.querySelector('.hl-rows');
  if (rowsBox) {
    const fade = () => rowsBox.classList.toggle('more', rowsBox.scrollTop + rowsBox.clientHeight < rowsBox.scrollHeight - 2);
    rowsBox.addEventListener('scroll', fade, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(fade).observe(rowsBox);
    fade();
  }
  animateNumbers(root);
  fillBar(root.querySelector('.xp-bar'), lv.progress, { key: `xp-${lv.level}`, delay: 350 });

  root.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a, plan, root)));
}

/**
 * Kompakte Übungsliste für die Workout-Karte (nur sichtbar, wenn die Karte breit genug ist – siehe CSS):
 * eine Zeile je Block mit kleinen Figuren, Übungsnamen und Runden; Aufwärmen/Cool-down je eine ruhige Zeile.
 * Ziel und Stufe jeder Übung stehen im Tooltip, die ausführliche Fassung in der Vorschau.
 */
function heroListHtml(plan) {
  const target = (it) => (it.mode === 'time' ? `${it.sec} s` : `${it.target[0]}–${it.target[1]} Wdh.`) + (it.perSide ? ' pro Seite' : '');
  const TYPE = { superset: 'Supersatz', circuit: 'Zirkel', straight: 'Gerade Sätze' };
  const rows = plan.sections.map((sec) => {
    if (sec.kind !== 'block') {
      const n = sec.items.length;
      const icon = sec.kind === 'cooldown' ? ICONS.moon : ICONS.zap;
      return `<div class="hl-row soft" title="${esc(sec.items.map((it) => `${it.name} (${target(it)})`).join(', '))}"><span class="hl-tag">${icon}</span><span class="hl-names"><b>${esc(sec.label)}</b>${esc(sec.items.map((it) => it.name).join(', '))}</span><span class="hl-meta">${n} ${n === 1 ? 'Übung' : 'Übungen'}</span></div>`;
    }
    const tip = `${TYPE[sec.type] || 'Block'} · ${sec.rounds} Runden\n${sec.items.map((it) => `${it.name}: ${target(it)}${it.stageLabel && it.stageLabel !== it.name ? ` · ${it.stageLabel}` : ''}`).join('\n')}`;
    const figs = sec.items.slice(0, 3).map((it) => `<i data-hl-anim="${esc(it.anim)}"></i>`).join('');
    return `<div class="hl-row" title="${esc(tip)}"><span class="hl-tag">${esc(sec.id)}</span><span class="hl-figs">${figs}</span><span class="hl-names">${esc(sec.items.map((it) => it.name).join(' + '))}</span><span class="hl-meta">${sec.rounds}×</span></div>`;
  }).join('');
  return `<div class="hero-list" aria-label="Übungen in diesem Workout"><p class="hl-label">Heute dran</p><div class="hl-rows">${rows}</div></div>`;
}

function avatarHtml() {
  const u = store.state.user;
  if (u?.photoURL) return `<img class="avatar" src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`;
  const n = store.displayName()[0] || 'M';
  return `<span class="avatar">${esc(n.toUpperCase())}</span>`;
}
export { avatarHtml };

async function act(a, plan, root) {
  switch (a) {
    case 'start': launchFromHero(plan, root); break;
    case 'preview': openPreview(() => store.planFor(store.todaysWorkoutId()), { onStart: launch }); break;
    case 'rescue': openPreview(() => store.planFor('rettungsring'), { onStart: launch, title: 'Rettungsring · 8 Minuten' }); break;
    case 'yoga': openPreview(() => store.planFor('yoga'), { onStart: launch, title: 'Yoga-Flow · Kraft & Dehnung', note: 'Zusätzlich zum Plan: zählt für deine Serie und bringt 60 XP. Dein Plan-Workout bleibt offen.' }); break;
    case 'bonus': chooseWorkout('Bonus-Workout wählen', (id) => launch(store.planFor(id))); break;
    case 'swap': chooseWorkout('Workout für heute', (id) => { store.setSwap(id); toast(`Heute: ${WORKOUTS[id].name}`); }); break;
    case 'restday': chooseWorkout('Workout für heute', (id) => launch(store.planFor(id))); break;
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
  // Workouts dieser Programmwoche (laut Workout-Profil) plus Rettungsring
  const start = store.weekStart()(store.state.today);
  const week = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(start, i);
    const id = store.workoutIdOn(date);
    if (id && !week.some((w) => w.id === id)) week.push({ id, label: WEEKDAYS_SHORT[weekday(date)] });
  }
  const items = [...week, { id: 'rettungsring', label: '🛟' }].map(({ id, label }) => {
    const p = store.planFor(id);
    return `<button class="list-item clickable" style="width:100%;background:none;border:0;text-align:left" data-id="${id}">
      <div class="thumb" style="font-weight:700">${label}</div>
      <div class="txt"><b>${esc(p.name)}</b><span>ca. ${minutes(p.estimatedSec)} Min · ${p.focus.map(esc).join(', ')}</span></div>${ICONS.chevron}</button>`;
  }).join('');
  const s = openSheet(`<h2>${esc(title)}</h2><div class="list mt-8">${items}</div>`);
  s.el.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => { s.close(); onPick(b.dataset.id); }));
}
