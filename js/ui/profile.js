// Screen "Profil": Level, Abzeichen, Bibliothek. Einstellungen liegen in ui/settings.js.

import { esc, fmtInt, openSheet } from '../util.js';
import { BADGES } from '../data/badges.js';
import { ICONS } from './icons.js';
import { avatarHtml } from './today.js';
import { profileSummary } from '../logic/profile.js';
import * as store from '../store.js';

export function render(root) {
  const st = store.stats();
  const lv = store.levelSummary();
  const owned = store.state.profile?.badges || {};
  const name = store.displayName() || 'Du';
  const local = store.state.mode === 'local';
  const chevron = ICONS.chevron.replace('<svg', '<svg style="width:20px;height:20px;color:#5B6472"');

  root.innerHTML = `<div class="inner">
    <div class="page-head"><h1>Profil</h1></div>
    <div class="desk-grid">
      <div class="stack-lg stagger">
        <section class="card">
          <div class="row" style="gap:14px">${avatarHtml().replace('class="avatar"', 'class="avatar lg"')}
            <div class="grow"><h2>${esc(name)}</h2><p class="muted small">${local ? 'Lokaler Modus (nur dieses Gerät)' : esc(store.state.user?.email || '')}</p>
            <div class="row mt-8"><span class="level-pill">Level ${lv.level}</span><b>${esc(lv.title)}</b></div></div></div>
          <div class="xp-bar mt-16"><i style="width:${(lv.progress * 100).toFixed(1)}%"></i></div>
          <p class="small muted mt-8">${fmtInt(st.xp)} XP gesamt · noch ${fmtInt(lv.needed - lv.into)} XP bis Level ${lv.level + 1}</p>
        </section>
        <a class="card row" href="#/workout-profil" style="color:inherit"><div class="thumb thumb-ic">${ICONS.dumbbell}</div><div class="grow"><h3>Workout-Profil</h3><p class="small muted">${esc(profileSummary(store.workoutProfile()))}</p></div>${chevron}</a>
        <a class="card row" href="#/bibliothek" style="color:inherit"><div class="thumb thumb-ic">${ICONS.book}</div><div class="grow"><h3>Übungsbibliothek</h3><p class="small muted">Animationen, Anleitungen und Stufen</p></div>${chevron}</a>
        <a class="card row" href="#/einstellungen" style="color:inherit"><div class="thumb thumb-ic">${ICONS.settings}</div><div class="grow"><h3>Einstellungen</h3><p class="small muted">Hanteln, Erinnerungen, Programm, Daten zurücksetzen</p></div>${chevron}</a>
      </div>
      <div class="stack-lg stagger">
        <section class="card">
          <div class="card-title"><h3>Abzeichen</h3><span class="small muted">${Object.keys(owned).length}/${BADGES.length}</span></div>
          <div class="badge-grid">${BADGES.map((b) => `<button class="badge ${owned[b.id] ? 'got' : 'locked'}" data-badge="${b.id}" style="border:0"><span class="ic">${b.icon}</span><b>${esc(b.name)}</b></button>`).join('')}</div>
        </section>
      </div>
    </div>
  </div>`;

  root.querySelectorAll('[data-badge]').forEach((b) => b.addEventListener('click', () => {
    const bd = BADGES.find((x) => x.id === b.dataset.badge);
    const got = owned[bd.id];
    openSheet(`<div class="lvl-up"><div class="ring" style="font-size:58px;${got ? '' : 'filter:grayscale(1);opacity:.5'}">${bd.icon}</div><h2>${esc(bd.name)}</h2>
      <p class="muted mt-8">${got ? `Erhalten am ${new Date(got).toLocaleDateString('de-DE')}` : `So bekommst du es: ${esc(bd.desc)}`}</p></div>`);
  }));
}
