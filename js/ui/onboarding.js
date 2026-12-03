// Onboarding (4 Schritte) und Installationsanleitung.

import { esc, toast, isStandalone, isIOS } from '../util.js';
import { pairLevels, singleLevels, formatKg } from '../logic/plates.js';
import { LADDER_EXERCISES, defaultLevels } from '../data/exercises.js';
import { stageLabel, availableStages } from '../logic/program.js';
import { ICONS } from './icons.js';
import { enablePush, pushSupported } from '../push.js';
import * as store from '../store.js';

export function installGuideHtml() {
  if (isIOS()) {
    return `<ol class="install-guide mt-16">
      <li>Öffne Leibesertüchtigung in <b>Safari</b>.</li>
      <li>Tippe auf <span class="share-ic">${ICONS.share}</span> <b>Teilen</b>.</li>
      <li>Wähle <b>„Zum Home-Bildschirm“</b>.</li>
      <li>Öffne Leibesertüchtigung vom Home-Bildschirm und melde dich einmal neu an.</li></ol>`;
  }
  return `<ol class="install-guide mt-16">
    <li><b>Safari (Mac):</b> Menü Ablage → „Zum Dock hinzufügen“.</li>
    <li><b>Chrome:</b> Installieren-Symbol rechts in der Adressleiste.</li>
    <li>Leibesertüchtigung aus dem Dock öffnen und anmelden.</li></ol>`;
}

export function render(root, { onDone }) {
  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone) || 'Europe/Berlin';
  const draft = {
    settings: {
      barWeight: 5.6, plates: { '2.5': 4, '1.2': 4 }, maxPlatesPerSide: 4,
      reminderFirst: '18:00', reminderSecond: '21:00', remindersEnabled: false, timezone: tz,
    },
    levels: defaultLevels(),
  };
  let step = 0;

  const preview = () => {
    const p = pairLevels(draft.settings);
    const e = singleLevels(draft.settings);
    return `<p class="label mt-16">Paar (zwei Hanteln)</p><div class="weights-preview">${p.map((l) => `<span class="chip accent">${formatKg(l.kg)}</span>`).join('')}</div>
      <p class="label mt-12">Einzeln (eine Hantel)</p><div class="weights-preview">${e.map((l) => `<span class="chip">${formatKg(l.kg)}</span>`).join('')}</div>`;
  };

  const steps = [
    () => `<h1>Willkommen bei Leibesertüchtigung 👋</h1>
      <p class="muted mt-8">Jeden Tag ein bisschen stärker. So läuft's:</p>
      <div class="principles mt-16">
        <div class="principle"><div class="ic">${ICONS.timer}</div><div><b>Täglich kurz</b><p class="small muted">15–20 Minuten zuhause, mit deinen Hanteln und Möbeln.</p></div></div>
        <div class="principle"><div class="ic">${ICONS.flag}</div><div><b>Tag 7: Wochenfinale</b><p class="small muted">Eine längere Ganzkörper-Session mit doppelten XP. Dein Plan startet heute mit Tag 1.</p></div></div>
        <div class="principle"><div class="ic">${ICONS.shield}</div><div><b>Ein Joker pro Woche</b><p class="small muted">Ein verpasster Tag pro Woche reißt deine Serie nicht.</p></div></div>
        <div class="principle"><div class="ic">${ICONS.progress}</div><div><b>Stufen steigen automatisch</b><p class="small muted">Schaffst du alle Sätze am oberen Ende, geht's eine Stufe hoch.</p></div></div>
      </div>`,
    () => `<h1>Deine Hanteln</h1><p class="muted mt-8">Daraus berechnet Leibesertüchtigung alle möglichen Gewichte.</p>
      <div class="card mt-16">
        <div class="setting"><div class="txt"><b>Leere Stange</b><span>kg pro Stange</span></div><input class="input" style="width:96px" type="number" step="0.1" inputmode="decimal" data-f="barWeight" value="${draft.settings.barWeight}"></div>
        <div class="setting"><div class="txt"><b>Scheiben 2,5 kg</b></div><input class="input" style="width:96px" type="number" min="0" data-p="2.5" value="${draft.settings.plates['2.5']}"></div>
        <div class="setting"><div class="txt"><b>Scheiben 1,2 kg</b></div><input class="input" style="width:96px" type="number" min="0" data-p="1.2" value="${draft.settings.plates['1.2']}"></div>
        <div class="setting"><div class="txt"><b>Max. Scheiben pro Seite</b></div><input class="input" style="width:96px" type="number" min="0" data-f="maxPlatesPerSide" value="${draft.settings.maxPlatesPerSide}"></div>
        <div data-preview>${preview()}</div>
      </div>`,
    () => `<h1>Startstufen</h1><p class="muted mt-8">Schon passend zu dir vorausgefüllt. Ändere sie, wenn sich etwas falsch anfühlt.</p>
      <div class="card mt-16"><div class="list">${LADDER_EXERCISES.filter((e) => !e.nurGewicht).map((e) => `
        <div class="list-item"><div class="txt"><b>${esc(e.name)}</b><span data-lbl="${e.id}">${esc(stageLabel(e.id, draft.levels[e.id], draft.settings))}</span></div>
        <div class="stepper"><button data-lv="${e.id}" data-d="-1" aria-label="Leichter">−</button><button data-lv="${e.id}" data-d="1" aria-label="Schwerer">+</button></div></div>`).join('')}
      </div></div>`,
    () => `<h1>Erinnerungen</h1><p class="muted mt-8">Leibesertüchtigung erinnert dich nur, wenn du an dem Tag noch nicht trainiert hast.</p>
      <div class="card mt-16">
        <div class="setting"><div class="txt"><b>Erinnerung 1</b></div><input class="input" type="time" data-t="reminderFirst" value="${draft.settings.reminderFirst}"></div>
        <div class="setting"><div class="txt"><b>Erinnerung 2</b><span>Nur wenn's noch offen ist</span></div><input class="input" type="time" data-t="reminderSecond" value="${draft.settings.reminderSecond}"></div>
      </div>
      ${store.state.mode === 'local' ? '<p class="notice mt-16">Im lokalen Modus gibt es keine Push-Erinnerungen. Melde dich dafür mit Google an.</p>'
        : isStandalone() && pushSupported()
          ? '<button class="btn btn-primary btn-block mt-16" data-push>🔔 Benachrichtigungen aktivieren</button>'
          : `<div class="card mt-16"><h3>Erst installieren</h3><p class="small muted mt-8">Benachrichtigungen funktionieren, wenn Leibesertüchtigung als App installiert ist. Das kannst du auch später im Profil machen.</p>${installGuideHtml()}</div>`}`,
  ];

  const draw = () => {
    root.innerHTML = `<div class="onb fade-in">
      <div class="onb-steps">${steps.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
      ${steps[step]()}
      <div class="onb-nav">
        ${step > 0 ? '<button class="btn btn-outline" data-back>Zurück</button>' : ''}
        ${step < steps.length - 1 ? '<button class="btn btn-primary" data-next>Weiter</button>' : `<button class="btn btn-outline" data-finish>Später</button><button class="btn btn-primary" data-finish>Los geht's</button>`}
      </div></div>`;
    bind();
  };

  const bind = () => {
    root.querySelector('[data-next]')?.addEventListener('click', () => { step += 1; draw(); window.scrollTo(0, 0); });
    root.querySelector('[data-back]')?.addEventListener('click', () => { step -= 1; draw(); });
    root.querySelectorAll('[data-finish]').forEach((b) => b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await store.finishOnboarding(draft);
        onDone();
      } catch (e) {
        console.error(e);
        toast('Speichern hat nicht geklappt. Versuch es nochmal.', { error: true });
        b.disabled = false;
      }
    }));
    root.querySelectorAll('[data-f]').forEach((i) => i.addEventListener('input', () => {
      const v = parseFloat(String(i.value).replace(',', '.'));
      if (!Number.isFinite(v) || v < 0) return;
      draft.settings[i.dataset.f] = i.dataset.f === 'maxPlatesPerSide' ? Math.round(v) : v;
      root.querySelector('[data-preview]').innerHTML = preview();
    }));
    root.querySelectorAll('[data-p]').forEach((i) => i.addEventListener('input', () => {
      draft.settings.plates[i.dataset.p] = Math.max(0, Math.round(Number(i.value) || 0));
      root.querySelector('[data-preview]').innerHTML = preview();
    }));
    root.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.lv;
      const avail = availableStages(id, draft.settings);
      const pos = Math.max(0, avail.indexOf(draft.levels[id]));
      const np = Math.max(0, Math.min(avail.length - 1, pos + Number(b.dataset.d)));
      draft.levels[id] = avail[np];
      root.querySelector(`[data-lbl="${id}"]`).textContent = stageLabel(id, draft.levels[id], draft.settings);
    }));
    root.querySelectorAll('[data-t]').forEach((i) => i.addEventListener('change', () => { draft.settings[i.dataset.t] = i.value; }));
    root.querySelector('[data-push]')?.addEventListener('click', async (e) => {
      try {
        // Profil muss existieren, bevor der Token gespeichert wird
        draft.settings.remindersEnabled = true;
        await enablePush();
        e.target.textContent = '✓ Benachrichtigungen aktiv';
        e.target.disabled = true;
      } catch (err) { toast(err.message || 'Hat nicht geklappt.', { error: true, duration: 5000 }); draft.settings.remindersEnabled = false; }
    });
  };
  draw();
}
