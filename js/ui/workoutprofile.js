// Screen "Workout-Profil" (#/workout-profil): Vorlagen, Anpassen (Ausrüstung, Intensität, Dauer,
// Trainingstage, keine Sprünge) und eine Vorschau der nächsten 7 Tage vor dem Speichern.
// Der Editor wird auch im Onboarding verwendet.

import { esc, toast } from '../util.js';
import { addDays, weekday, WEEKDAYS_SHORT } from '../logic/dates.js';
import {
  PRESETS, AUSRUESTUNG, INTENSITAETEN, DAUERN, MIN_DAYS,
  normalizeProfile, matchPreset, sameProfile, workoutIdForDate, profileSummary,
} from '../logic/profile.js';
import { programInfo, buildWorkout } from '../logic/program.js';
import { defaultLevels } from '../data/exercises.js';
import { ICONS } from './icons.js';
import { minutes } from './common.js';
import * as store from '../store.js';

/** Vorschau der nächsten 7 Tage (ab heute) für einen Profil-Entwurf. */
export function weekPreviewHtml(profil, { settings = {}, levels, programStart, today }) {
  const s = { ...settings, profil: normalizeProfile(profil), tageVerlauf: [] };
  const start = programStart || today;
  const lv = levels || defaultLevels(s.profil.intensitaet);
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(today, i);
    const id = workoutIdForDate(d, start, s);
    const wd = i === 0 ? 'Heute' : WEEKDAYS_SHORT[weekday(d)];
    if (!id) {
      rows.push(`<div class="list-item rest"><div class="thumb">${wd === 'Heute' ? ICONS.moon : wd}</div><div class="txt"><b>Ruhetag</b>${i === 0 ? '<span>heute</span>' : ''}</div></div>`);
      continue;
    }
    const p = buildWorkout(id, { info: programInfo(start, d), levels: lv, settings: s });
    rows.push(`<div class="list-item"><div class="thumb" ${i === 0 ? 'style="font-size:11px"' : ''}>${wd}</div><div class="txt"><b>${esc(p.name)}${p.sunday ? ' · Finale' : ''}</b><span>ca. ${minutes(p.estimatedSec)} Min · ${p.focus.map(esc).join(', ')}</span></div></div>`);
  }
  return rows.join('');
}

function editorHtml(p) {
  const preset = matchPreset(p);
  const seg = (key, opts) => `<div class="seg" role="group">${Object.entries(opts).map(([k, o]) => `<button type="button" class="${p[key] === k ? 'on' : ''}" data-seg="${key}" data-v="${k}" aria-pressed="${p[key] === k}">${esc(o.label)}</button>`).join('')}</div>`;
  const sanft = p.intensitaet === 'sanft';
  const n = p.tage.length;
  return `
    <p class="section-label">Vorlagen</p>
    <div class="preset-grid mt-8">${PRESETS.map((x) => `<button type="button" class="preset ${preset?.id === x.id ? 'on' : ''}" data-preset="${x.id}" aria-pressed="${preset?.id === x.id}"><span class="pi" aria-hidden="true">${x.icon}</span><span><b>${esc(x.name)}</b><span class="small">${esc(x.text)}</span></span></button>`).join('')}</div>
    <p class="section-label mt-16">Anpassen${preset ? '' : ' · eigenes Profil'}</p>
    <div class="prof-field"><b>Ausrüstung</b>${seg('ausruestung', AUSRUESTUNG)}<p class="hint">${esc(AUSRUESTUNG[p.ausruestung].text)}</p></div>
    <div class="prof-field"><b>Intensität</b>${seg('intensitaet', INTENSITAETEN)}<p class="hint">${esc(INTENSITAETEN[p.intensitaet].text)}</p></div>
    <div class="prof-field"><b>Dauer pro Workout</b>${seg('dauer', DAUERN)}<p class="hint">${esc(DAUERN[p.dauer].text)}. ${p.dauer === 'mittel' ? '' : `XP: ${String(DAUERN[p.dauer].xp).replace('.', ',')}-fach.`}</p></div>
    <div class="prof-field"><b>Trainingstage</b>
      <div class="day-toggles" role="group" aria-label="Trainingstage">${WEEKDAYS_SHORT.map((d, i) => `<button type="button" class="${p.tage.includes(i) ? 'on' : ''}" data-day="${i}" aria-pressed="${p.tage.includes(i)}">${d}</button>`).join('')}</div>
      <p class="hint">${n === 7 ? 'Jeden Tag' : `${n} Tage pro Woche`} (mindestens ${MIN_DAYS}). ${n >= 5 ? 'Der letzte Trainingstag deiner Woche ist das Wochenfinale.' : 'Mit 3–4 Tagen trainierst du jedes Mal den ganzen Körper, ohne Wochenfinale.'}${n < 7 ? ' Ruhetage reißen deine Serie nicht.' : ''}</p>
    </div>
    <label class="prof-field setting"><div class="txt"><b>Keine Sprünge</b><span>${sanft ? 'Bei „Sanft“ immer ohne Sprünge.' : 'Für Mitbewohner und Nachbarn: Hampelmänner → Step-Jacks, Bergsteiger → langsam.'}</span></div>
      <span class="switch"><input type="checkbox" data-quiet ${p.keineSpruenge || sanft ? 'checked' : ''} ${sanft ? 'disabled' : ''}><span></span></span></label>`;
}

/**
 * Editor in `container` einhängen. onChange(profil) bei jeder Änderung.
 * Gibt { get() } zurück.
 */
export function mountProfileEditor(container, initial, onChange = () => {}) {
  let draft = normalizeProfile(initial);
  const draw = () => {
    container.innerHTML = editorHtml(draft);
    container.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
      const pr = PRESETS.find((x) => x.id === b.dataset.preset);
      draft = normalizeProfile(pr.profil);
      changed();
    }));
    container.querySelectorAll('[data-seg]').forEach((b) => b.addEventListener('click', () => {
      draft = { ...draft, [b.dataset.seg]: b.dataset.v };
      changed();
    }));
    container.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
      const d = Number(b.dataset.day);
      const has = draft.tage.includes(d);
      if (has && draft.tage.length <= MIN_DAYS) { toast(`Mindestens ${MIN_DAYS} Trainingstage pro Woche.`); return; }
      draft = { ...draft, tage: has ? draft.tage.filter((x) => x !== d) : [...draft.tage, d].sort((a, b) => a - b) };
      changed();
    }));
    container.querySelector('[data-quiet]').addEventListener('change', (e) => {
      draft = { ...draft, keineSpruenge: e.target.checked };
      changed();
    });
  };
  const changed = () => { draw(); onChange(draft); };
  draw();
  return { get: () => draft };
}

export function render(root) {
  const cur = store.workoutProfile();
  const s = store.settings();
  const { today } = store.state;
  const programStart = store.state.profile?.programStart || today;
  let draft = cur;
  let restart = false;

  root.innerHTML = `<div class="inner">
    <div class="page-head"><div><a href="#/profil" class="small">${ICONS.left.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')} Profil</a><h1>Workout-Profil</h1><p class="sub">Wie, wie lange und wie oft du trainierst</p></div></div>
    <div class="desk-grid">
      <div class="stack-lg"><section class="card" data-editor></section></div>
      <div class="stack-lg">
        <section class="card"><div class="card-title"><h3>Deine nächsten 7 Tage</h3></div><div class="list week-preview" data-preview></div></section>
        <section class="card prof-save" data-save></section>
      </div>
    </div>
  </div>`;

  const preview = root.querySelector('[data-preview]');
  const saveBox = root.querySelector('[data-save]');

  const drawSave = () => {
    const dirty = !sameProfile(draft, cur);
    const daysChanged = draft.tage.join() !== cur.tage.join();
    saveBox.innerHTML = dirty ? `
      <h3>Änderungen speichern?</h3>
      <p class="small muted mt-8">Neu: ${esc(profileSummary(draft))}. Deine Stufen, XP und Abzeichen bleiben erhalten${daysChanged ? '; die neuen Trainingstage gelten ab heute' : ''}.</p>
      ${draft.ausruestung === 'hanteln' && cur.ausruestung !== 'hanteln' ? '<p class="small mt-8">Tipp: Prüfe danach deine Hanteln in den <a href="#/einstellungen">Einstellungen</a>.</p>' : ''}
      <label class="setting"><div class="txt"><b>Programm ab heute neu starten</b><span>Heute wird Woche 1, Tag 1</span></div>
        <span class="switch"><input type="checkbox" data-restart ${restart ? 'checked' : ''}><span></span></span></label>
      <div class="row mt-12" style="gap:10px"><button class="btn btn-outline" data-reset style="flex:1">Verwerfen</button><button class="btn btn-primary" data-ok style="flex:1">Speichern</button></div>`
      : `<div class="row" style="gap:12px"><div class="thumb thumb-ic">${ICONS.check}</div><div class="grow"><b>Aktuelles Profil</b><p class="small muted">${esc(profileSummary(cur))}</p></div></div>`;
    saveBox.querySelector('[data-restart]')?.addEventListener('change', (e) => { restart = e.target.checked; update(draft); });
    saveBox.querySelector('[data-reset]')?.addEventListener('click', () => { draft = cur; restart = false; editor = mountProfileEditor(root.querySelector('[data-editor]'), cur, update); update(cur); });
    saveBox.querySelector('[data-ok]')?.addEventListener('click', async (e) => {
      e.target.disabled = true;
      try {
        await store.saveWorkoutProfile(draft, { restart });
        toast(restart ? 'Profil gespeichert – heute ist Tag 1 💪' : 'Workout-Profil gespeichert 💪');
        render(root);
      } catch (err) {
        console.error(err);
        toast('Speichern hat nicht geklappt.', { error: true });
        e.target.disabled = false;
      }
    });
  };

  const update = (p) => {
    draft = p;
    preview.innerHTML = weekPreviewHtml(draft, { settings: s, levels: store.levels(), programStart: restart ? today : programStart, today });
    drawSave();
  };

  let editor = mountProfileEditor(root.querySelector('[data-editor]'), cur, update);
  update(editor.get());
}
