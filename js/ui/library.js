// Übungsbibliothek: Liste und Detailansicht mit Animation, Anleitung, Stufenleiter.

import { esc, toast } from '../util.js';
import { EXERCISES, EXERCISE_MAP, CATEGORIES } from '../data/exercises.js';
import { availableStages, stageLabel, effectiveLevel } from '../logic/program.js';
import { resolveLoad, formatPerSide } from '../logic/plates.js';
import { mountFigure } from '../anim/figure.js';
import { ICONS, ic } from './icons.js';
import { mountThumbs } from './common.js';
import * as store from '../store.js';

export function renderList(root) {
  const groups = {};
  for (const e of EXERCISES) if (!e.nurGewicht) (groups[e.kategorie] ||= []).push(e);
  const lv = store.levels();
  const s = store.settings();
  root.innerHTML = `<div class="inner">
    <div class="page-head"><div><a href="#/profil" class="small">${ICONS.left.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')} Profil</a><h1>Übungsbibliothek</h1><p class="sub">${EXERCISES.length - 1} Übungen mit Anleitung und Stufen</p></div></div>
    <div class="stack-lg">
      ${Object.entries(groups).map(([cat, list]) => `<section class="card"><h3>${esc(CATEGORIES[cat])}</h3><div class="list mt-8">
        ${list.map((e) => `<a class="list-item" href="#/bibliothek/${e.id}" style="color:inherit"><div class="thumb" data-anim="${e.id}"></div>
          <div class="txt"><b>${esc(e.name)}</b><span>${e.stufen ? esc(stageLabel(e.id, effectiveLevel(e.id, lv, s), s)) : e.typ === 'time' ? 'Zeitbasiert' : ''}</span></div>${ICONS.chevron.replace('<svg', '<svg style="width:18px;height:18px;color:#9CA3AF"')}</a>`).join('')}
      </div></section>`).join('')}
    </div>
  </div>`;
  mountThumbs(root);
}

export function renderDetail(root, id) {
  const ex = EXERCISE_MAP[id];
  if (!ex) { root.innerHTML = '<p class="empty">Übung nicht gefunden.</p>'; return; }
  const s = store.settings();
  const draw = () => {
    const cur = ex.stufen ? effectiveLevel(id, store.levels(), s) : null;
    const avail = ex.stufen ? availableStages(id, s) : [];
    const stage = ex.stufen ? ex.stufen[cur] : null;
    const slow = !!(stage && stage.tempo && /absenken/.test(stage.tempo));
    root.innerHTML = `<div class="inner">
      <div class="page-head"><div><a href="#/bibliothek" class="small">${ICONS.left.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')} Bibliothek</a><h1>${esc(ex.name)}</h1><p class="sub">${esc(CATEGORIES[ex.kategorie])}${ex.proSeite ? ' · pro Seite' : ''}${ex.ausruestung.length ? ` · ${esc(ex.ausruestung.join(', '))}` : ''}</p></div></div>
      <div class="desk-grid">
        <div class="stack-lg">
          <div class="lib-figure" data-fig></div>
          ${ex.leise ? `<p class="small muted center">Leise Variante: ${esc(ex.leise.name)} (Workout-Profil „Keine Sprünge“)</p>` : ''}
          <section class="card">
            <h3>So geht's</h3>
            <ul class="bullets mt-8">${ex.ausfuehrung.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            ${ex.fehler.length ? `<h3 class="mt-16">Typische Fehler</h3><ul class="bullets bad mt-8">${ex.fehler.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
            ${ex.sicherheit ? `<div class="notice mt-16">⚠️ ${esc(ex.sicherheit)}</div>` : ''}
            ${ex.notiz ? `<div class="notice mt-12">${ic('bulb')}<span>${esc(ex.notiz)}</span></div>` : ''}
            <p class="tiny faint mt-12">Bei Schmerzen abbrechen.</p>
          </section>
        </div>
        ${ex.stufen && !ex.nurZirkel ? `<section class="card">
          <div class="card-title"><h3>Stufenleiter</h3><span class="small muted">Tippen zum Wechseln</span></div>
          <div class="stage-list">${avail.map((i, pos) => {
            const st = ex.stufen[i];
            const load = resolveLoad(st.last, s);
            const det = [st.ziel ? (ex.typ === 'time' ? `${st.ziel[0]} s` : `${st.ziel[0]}–${st.ziel[1]} Wdh.`) : '', load && load.perSide ? `pro Seite ${formatPerSide(load.perSide)}` : ''].filter(Boolean).join(' · ');
            return `<button class="stage ${i === cur ? 'current' : i < cur ? 'past' : ''}" data-i="${i}" style="border:0;text-align:left;width:100%">
              <span class="n">${pos + 1}</span><span class="grow">${esc(stageLabel(id, i, s))}${det ? `<small>${esc(det)}</small>` : ''}</span>${i === ex.startStufe ? '<span class="tiny">★ Start</span>' : ''}</button>`;
          }).join('')}</div>
        </section>` : ''}
      </div>
    </div>`;
    mountFigure(root.querySelector('[data-fig]'), ex.id, { tempo: slow, label: ex.name });
    root.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', async () => {
      const i = Number(b.dataset.i);
      if (i === cur) return;
      await store.setLevel(id, i);
      toast(`Stufe gesetzt: ${stageLabel(id, i, s)}`);
      draw();
    }));
  };
  draw();
}
