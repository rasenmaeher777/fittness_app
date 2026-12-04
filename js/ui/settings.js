// Screen "Einstellungen": Konto, Programm, Hanteln, Erinnerungen, Training, Daten, Entwickler.

import { esc, toast, openSheet, confirmSheet, isStandalone } from '../util.js';
import { pairLevels, singleLevels, formatKg } from '../logic/plates.js';
import { formatShort, weekday, WEEKDAYS_LONG } from '../logic/dates.js';
import { ICONS } from './icons.js';
import { installGuideHtml } from './onboarding.js';
import { enablePush, pushSupported, pushNeedsInstall, permission } from '../push.js';
import { setSoundEnabled } from '../audio.js';
import { profileSummary } from '../logic/profile.js';
import * as store from '../store.js';

export function render(root, { onSignOut, onReset }) {
  const s = store.settings();
  const { info } = store.state;
  const local = store.state.mode === 'local';
  const perm = permission();
  const start = store.state.profile?.programStart;
  const acct = store.accountName();
  const custom = (s.customName || '').trim();
  const prof = store.workoutProfile();

  const sw = (key, label, sub) => `<label class="setting"><div class="txt"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</div>
    <span class="switch"><input type="checkbox" data-set="${key}" ${s[key] ? 'checked' : ''}><span></span></span></label>`;

  root.innerHTML = `<div class="inner">
    <div class="page-head"><div><h1>Einstellungen</h1><p class="sub">Alles an einem Ort</p></div></div>
    <div class="desk-grid">
      <div class="stack-lg stagger">
        <section class="card">
          <h3>Konto</h3>
          <div class="setting setting-col">
            <label class="txt" for="name-input"><b>Dein Name</b><span>So begrüßt dich die App. ${acct ? `Leer lassen, um den Namen aus deinem Google-Konto zu nutzen (${esc(acct)}).` : 'Leer lassen für eine Begrüßung ohne Namen.'}</span></label>
            <form class="name-form" data-name-form novalidate>
              <input id="name-input" class="input" type="text" maxlength="${store.NAME_MAX}" autocomplete="nickname" enterkeyhint="done" placeholder="${esc(acct || 'Dein Name')}" value="${esc(custom)}">
              <button class="btn btn-sm btn-primary" type="submit">Speichern</button>
            </form>
            ${custom && acct ? '<button class="link small" type="button" data-a="name-reset">Wieder den Google-Namen verwenden</button>' : ''}
          </div>
          <div class="setting"><div class="txt"><b>${local ? 'Lokaler Modus' : esc(store.state.user?.displayName || 'Google-Konto')}</b><span>${local ? 'Daten liegen nur auf diesem Gerät' : esc(store.state.user?.email || '')}</span></div></div>
          <div class="setting"><div class="txt"><b>${local ? 'Lokalen Modus verlassen' : 'Abmelden'}</b><span>${local ? 'Deine Daten bleiben auf dem Gerät' : 'Deine Daten bleiben in deinem Konto'}</span></div>
            <button class="btn btn-sm btn-outline" data-a="logout">${ICONS.logout} ${local ? 'Verlassen' : 'Abmelden'}</button></div>
        </section>
        <section class="card">
          <h3>Programm</h3>
          <div class="setting"><div class="txt"><b>Gestartet am</b><span>${start ? `${esc(formatShort(start))} · deine Woche beginnt ${esc(WEEKDAYS_LONG[weekday(start)].toLowerCase())}s` : '–'}</span></div></div>
          <div class="setting"><div class="txt"><b>Aktueller Stand</b><span>Zyklus ${info.cycle} · Woche ${info.weekInCycle} von 12 · ${esc(info.phase.name)}</span></div></div>
          <a class="setting" href="#/workout-profil" style="color:inherit"><div class="txt"><b>Workout-Profil</b><span>${esc(profileSummary(prof))}</span></div>${ICONS.chevron.replace('<svg', '<svg style="width:18px;height:18px"')}</a>
          <div class="setting"><div class="txt"><b>Programm neu starten</b><span>Ab heute wieder Woche 1, Tag 1. Stufen, XP und Abzeichen bleiben.</span></div>
            <button class="btn btn-sm btn-outline" data-a="restart">Neu starten</button></div>
        </section>
        ${prof.ausruestung === 'keine' ? `<section class="card">
          <h3>Hanteln</h3>
          <p class="small muted mt-8">Dein Workout-Profil ist auf „Ohne Geräte“ gestellt. Wenn du Kurzhanteln nutzen willst, ändere das im <a href="#/workout-profil">Workout-Profil</a>.</p>
        </section>` : `<section class="card">
          <h3>Hanteln</h3>
          <div class="setting"><div class="txt"><b>Leere Stange</b><span>kg pro Stange</span></div><input class="input" style="width:96px" type="number" step="0.1" min="0" max="30" inputmode="decimal" data-num="barWeight" value="${s.barWeight}"></div>
          <div class="setting"><div class="txt"><b>Scheiben 2,5 kg</b><span>Anzahl gesamt</span></div><input class="input" style="width:96px" type="number" min="0" max="20" data-plate="2.5" value="${s.plates['2.5'] ?? 0}"></div>
          <div class="setting"><div class="txt"><b>Scheiben 1,2 kg</b><span>Anzahl gesamt</span></div><input class="input" style="width:96px" type="number" min="0" max="20" data-plate="1.2" value="${s.plates['1.2'] ?? 0}"></div>
          <div class="setting"><div class="txt"><b>Max. Scheiben pro Seite</b></div><input class="input" style="width:96px" type="number" min="0" max="8" data-num="maxPlatesPerSide" value="${s.maxPlatesPerSide}"></div>
          <p class="small muted mt-8">Paar: ${pairLevels(s).map((l) => formatKg(l.kg)).join(' · ')}<br>Einzeln: ${singleLevels(s).map((l) => formatKg(l.kg)).join(' · ')}</p>
        </section>`}
      </div>
      <div class="stack-lg stagger">
        <section class="card">
          <h3>Erinnerungen</h3>
          ${sw('remindersEnabled', 'Erinnerungen an', 'Nur wenn du heute noch nicht trainiert hast')}
          <div class="setting"><div class="txt"><b>Erinnerung 1</b></div><input class="input" type="time" data-time="reminderFirst" value="${esc(s.reminderFirst)}"></div>
          <div class="setting"><div class="txt"><b>Erinnerung 2</b><span>Falls du's noch nicht geschafft hast</span></div><input class="input" type="time" data-time="reminderSecond" value="${esc(s.reminderSecond)}"></div>
          <div class="setting"><div class="txt"><b>Benachrichtigungen</b><span>${local ? 'Nur mit Google-Anmeldung' : perm === 'granted' ? 'Auf diesem Gerät erlaubt ✓' : pushNeedsInstall() ? 'Erst die App zum Home-Bildschirm hinzufügen' : !pushSupported() ? 'Hier nicht unterstützt' : 'Noch nicht aktiviert'}</span></div>
            <button class="btn btn-sm btn-primary" data-a="push" ${local ? 'disabled' : ''}>${ICONS.bell} ${perm === 'granted' ? 'Erneuern' : 'Aktivieren'}</button></div>
        </section>
        <section class="card">
          <h3>Training</h3>
          ${sw('sound', 'Ton', 'Pieptöne im Workout')}
          ${sw('tempoClicks', 'Tempo-Klicks', 'Leises Ticken pro Sekunde bei Tempo-Stufen')}
        </section>
        <section class="card">
          <h3>Daten</h3>
          <div class="setting"><div class="txt"><b>Profildaten zurücksetzen</b><span>Löscht Profil, alle Workouts, Stufen, XP, Abzeichen und Körpergewicht${local ? ' auf diesem Gerät' : ' in deinem Konto'}. Danach startest du mit dem Onboarding neu.</span></div>
            <button class="btn btn-sm btn-danger" data-a="reset">Zurücksetzen</button></div>
        </section>
        <section class="card">
          <h3>Entwickler</h3>
          <label class="setting"><div class="txt"><b>Demo-Daten anzeigen</b><span>Für die Diagramme. Schreibt nichts in die Datenbank.</span></div>
            <span class="switch"><input type="checkbox" data-demo ${store.state.demo ? 'checked' : ''}><span></span></span></label>
          <a class="setting" href="#/dev/animationen" style="color:inherit"><div class="txt"><b>Animationen prüfen</b><span>Alle Übungsanimationen im Raster</span></div>${ICONS.chevron.replace('<svg', '<svg style="width:18px;height:18px"')}</a>
        </section>
        <p class="tiny faint center">Leibesertüchtigung ${store.APP_VERSION}${isStandalone() ? ' · installiert' : ''}</p>
      </div>
    </div>
  </div>`;

  const rerender = () => render(root, { onSignOut, onReset });
  const save = async (partial) => {
    try { await store.saveSettings(partial); } catch (e) { toast('Speichern fehlgeschlagen.', { error: true }); }
  };
  root.querySelectorAll('[data-set]').forEach((i) => i.addEventListener('change', async () => {
    const key = i.dataset.set;
    if (key === 'sound') setSoundEnabled(i.checked);
    await save({ [key]: i.checked });
    if (key === 'remindersEnabled' && i.checked && permission() !== 'granted' && !local) toast('Tipp: Aktiviere unten noch die Benachrichtigungen.');
  }));
  root.querySelectorAll('[data-time]').forEach((i) => i.addEventListener('change', () => { if (/^\d\d:\d\d$/.test(i.value)) save({ [i.dataset.time]: i.value }); }));
  root.querySelectorAll('[data-num]').forEach((i) => i.addEventListener('change', async () => {
    const v = parseFloat(String(i.value).replace(',', '.'));
    if (!Number.isFinite(v) || v < 0) return;
    await save({ [i.dataset.num]: i.dataset.num === 'maxPlatesPerSide' ? Math.round(v) : v });
    rerender();
  }));
  root.querySelectorAll('[data-plate]').forEach((i) => i.addEventListener('change', async () => {
    const v = Math.max(0, Math.round(Number(i.value) || 0));
    await save({ plates: { ...store.settings().plates, [i.dataset.plate]: v } });
    rerender();
  }));
  const saveName = async (value) => {
    try {
      const n = await store.saveDisplayName(value);
      toast(n ? `Gespeichert – hallo, ${n.split(' ')[0]}!` : acct ? 'Es wird wieder dein Google-Name verwendet.' : 'Name entfernt.');
    } catch (e) { toast('Speichern fehlgeschlagen.', { error: true }); }
  };
  root.querySelector('[data-name-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = root.querySelector('#name-input').value;
    if (v.trim() === custom) { toast('Der Name ist schon gespeichert.'); return; }
    saveName(v);
  });
  root.querySelector('[data-a="name-reset"]')?.addEventListener('click', () => saveName(''));
  root.querySelector('[data-demo]').addEventListener('change', (e) => { store.setDemo(e.target.checked); toast(e.target.checked ? 'Demo-Daten an' : 'Demo-Daten aus'); });
  root.querySelector('[data-a="push"]').addEventListener('click', async () => {
    if (pushNeedsInstall()) { openSheet(`<h2>Erst installieren</h2><p class="muted mt-8">Auf dem iPhone gehen Benachrichtigungen nur, wenn Leibesertüchtigung auf dem Home-Bildschirm liegt.</p>${installGuideHtml()}`); return; }
    try {
      await enablePush();
      if (!store.settings().remindersEnabled) await store.saveSettings({ remindersEnabled: true });
      toast('Benachrichtigungen aktiv 🔔');
      rerender();
    } catch (e) { toast(e.message || 'Hat nicht geklappt.', { error: true, duration: 5000 }); }
  });
  root.querySelector('[data-a="restart"]').addEventListener('click', async () => {
    const ok = await confirmSheet({
      title: 'Programm ab heute neu starten?',
      text: `Heute wird Tag 1 von Woche 1, deine Woche beginnt dann immer ${WEEKDAYS_LONG[weekday(store.state.today)].toLowerCase()}s. Stufen, XP, Abzeichen und dein Verlauf bleiben erhalten.`,
      ok: 'Neu starten',
    });
    if (!ok) return;
    try { await store.restartProgram(); toast('Programm neu gestartet – heute ist Tag 1 💪'); } catch (e) { toast('Hat nicht geklappt.', { error: true }); }
  });
  root.querySelector('[data-a="reset"]').addEventListener('click', async () => {
    const ok = await confirmSheet({
      title: 'Alle Profildaten löschen?',
      text: `Profil, Workouts, Stufen, XP, Abzeichen und Körpergewicht werden endgültig gelöscht${local ? ' (auf diesem Gerät)' : ' (in deinem Konto)'}. Das kann nicht rückgängig gemacht werden.`,
      ok: 'Endgültig löschen',
      danger: true,
    });
    if (!ok) return;
    try {
      await store.resetAllData();
      toast('Alles zurückgesetzt. Auf ein Neues!');
      onReset();
    } catch (e) {
      console.error(e);
      toast('Zurücksetzen hat nicht geklappt.', { error: true, duration: 5000 });
    }
  });
  root.querySelector('[data-a="logout"]').addEventListener('click', async () => {
    const ok = await confirmSheet({ title: local ? 'Lokalen Modus verlassen?' : 'Abmelden?', text: local ? 'Deine lokalen Daten bleiben auf diesem Gerät gespeichert.' : '', ok: local ? 'Verlassen' : 'Abmelden' });
    if (ok) onSignOut();
  });
}
