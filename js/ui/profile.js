// Screen "Profil": Level, Abzeichen, Bibliothek, Einstellungen.

import { esc, fmtInt, toast, openSheet, confirmSheet, isStandalone } from '../util.js';
import { BADGES } from '../data/badges.js';
import { pairLevels, singleLevels, formatKg } from '../logic/plates.js';
import { ICONS } from './icons.js';
import { avatarHtml } from './today.js';
import { installGuideHtml } from './onboarding.js';
import { enablePush, pushSupported, pushNeedsInstall, permission } from '../push.js';
import { setSoundEnabled } from '../audio.js';
import * as store from '../store.js';

export function render(root, { onSignOut }) {
  const st = store.stats();
  const lv = store.levelSummary();
  const s = store.settings();
  const owned = store.state.profile?.badges || {};
  const name = store.state.user?.displayName || store.state.profile?.displayName || 'Du';
  const local = store.state.mode === 'local';
  const perm = permission();

  const sw = (key, label, sub) => `<label class="setting"><div class="txt"><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</div>
    <span class="switch"><input type="checkbox" data-set="${key}" ${s[key] ? 'checked' : ''}><span></span></span></label>`;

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
        <section class="card">
          <div class="card-title"><h3>Abzeichen</h3><span class="small muted">${Object.keys(owned).length}/${BADGES.length}</span></div>
          <div class="badge-grid">${BADGES.map((b) => `<button class="badge ${owned[b.id] ? 'got' : 'locked'}" data-badge="${b.id}" style="border:0"><span class="ic">${b.icon}</span><b>${esc(b.name)}</b></button>`).join('')}</div>
        </section>
        <a class="card row" href="#/bibliothek" style="color:inherit"><div class="thumb" style="font-size:26px">📚</div><div class="grow"><h3>Übungsbibliothek</h3><p class="small muted">Animationen, Anleitungen und Stufen</p></div>${ICONS.chevron.replace('<svg', '<svg style="width:20px;height:20px;color:#9CA3AF"')}</a>
      </div>
      <div class="stack-lg stagger">
        <section class="card">
          <h3>Hanteln</h3>
          <div class="setting"><div class="txt"><b>Leere Stange</b><span>kg pro Stange</span></div><input class="input" style="width:96px" type="number" step="0.1" min="0" max="30" inputmode="decimal" data-num="barWeight" value="${s.barWeight}"></div>
          <div class="setting"><div class="txt"><b>Scheiben 2,5 kg</b><span>Anzahl gesamt</span></div><input class="input" style="width:96px" type="number" min="0" max="20" data-plate="2.5" value="${s.plates['2.5'] ?? 0}"></div>
          <div class="setting"><div class="txt"><b>Scheiben 1,2 kg</b><span>Anzahl gesamt</span></div><input class="input" style="width:96px" type="number" min="0" max="20" data-plate="1.2" value="${s.plates['1.2'] ?? 0}"></div>
          <div class="setting"><div class="txt"><b>Max. Scheiben pro Seite</b></div><input class="input" style="width:96px" type="number" min="0" max="8" data-num="maxPlatesPerSide" value="${s.maxPlatesPerSide}"></div>
          <p class="small muted mt-8">Paar: ${pairLevels(s).map((l) => formatKg(l.kg)).join(' · ')}<br>Einzeln: ${singleLevels(s).map((l) => formatKg(l.kg)).join(' · ')}</p>
        </section>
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
          ${sw('quietMode', 'Leise Wohnung', 'Hampelmänner → Step-Jacks, Bergsteiger → langsam')}
        </section>
        <section class="card">
          <h3>Entwickler</h3>
          <label class="setting"><div class="txt"><b>Demo-Daten anzeigen</b><span>Für die Diagramme. Schreibt nichts in die Datenbank.</span></div>
            <span class="switch"><input type="checkbox" data-demo ${store.state.demo ? 'checked' : ''}><span></span></span></label>
          <a class="setting" href="#/dev/animationen" style="color:inherit"><div class="txt"><b>Animationen prüfen</b><span>Alle Übungsanimationen im Raster</span></div>${ICONS.chevron.replace('<svg', '<svg style="width:18px;height:18px"')}</a>
        </section>
        <button class="btn btn-outline btn-block" data-a="logout">${ICONS.logout} ${local ? 'Lokalen Modus verlassen' : 'Abmelden'}</button>
        <p class="tiny faint center">Momentum ${store.APP_VERSION}${isStandalone() ? ' · installiert' : ''}</p>
      </div>
    </div>
  </div>`;

  root.querySelectorAll('[data-badge]').forEach((b) => b.addEventListener('click', () => {
    const bd = BADGES.find((x) => x.id === b.dataset.badge);
    const got = owned[bd.id];
    openSheet(`<div class="lvl-up"><div class="ring" style="font-size:58px;${got ? '' : 'filter:grayscale(1);opacity:.5'}">${bd.icon}</div><h2>${esc(bd.name)}</h2>
      <p class="muted mt-8">${got ? `Erhalten am ${new Date(got).toLocaleDateString('de-DE')}` : `So bekommst du es: ${esc(bd.desc)}`}</p></div>`);
  }));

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
    render(root, { onSignOut });
  }));
  root.querySelectorAll('[data-plate]').forEach((i) => i.addEventListener('change', async () => {
    const v = Math.max(0, Math.round(Number(i.value) || 0));
    await save({ plates: { ...store.settings().plates, [i.dataset.plate]: v } });
    render(root, { onSignOut });
  }));
  root.querySelector('[data-demo]').addEventListener('change', (e) => { store.setDemo(e.target.checked); toast(e.target.checked ? 'Demo-Daten an' : 'Demo-Daten aus'); });
  root.querySelector('[data-a="push"]').addEventListener('click', async () => {
    if (pushNeedsInstall()) { openSheet(`<h2>Erst installieren</h2><p class="muted mt-8">Auf dem iPhone gehen Benachrichtigungen nur, wenn Momentum auf dem Home-Bildschirm liegt.</p>${installGuideHtml()}`); return; }
    try {
      await enablePush();
      if (!store.settings().remindersEnabled) await store.saveSettings({ remindersEnabled: true });
      toast('Benachrichtigungen aktiv 🔔');
      render(root, { onSignOut });
    } catch (e) { toast(e.message || 'Hat nicht geklappt.', { error: true, duration: 5000 }); }
  });
  root.querySelector('[data-a="logout"]').addEventListener('click', async () => {
    const ok = await confirmSheet({ title: local ? 'Lokalen Modus verlassen?' : 'Abmelden?', text: local ? 'Deine lokalen Daten bleiben auf diesem Gerät gespeichert.' : '', ok: local ? 'Verlassen' : 'Abmelden' });
    if (ok) onSignOut();
  });
}
