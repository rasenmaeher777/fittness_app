// Start, Router, Layout.

import { $, esc, storage, toast, reducedMotion } from './util.js';
import { ICONS } from './ui/icons.js';
import { isConfigured, initFirebase, onAuthChange, signOutUser } from './firebase.js';
import { createFirestoreBackend, createLocalBackend } from './db.js';
import { refreshPush } from './push.js';
import { setSoundEnabled } from './audio.js';
import { playerOpen } from './player.js';
import * as store from './store.js';
import * as today from './ui/today.js';
import * as plan from './ui/plan.js';
import * as progress from './ui/progress.js';
import * as profile from './ui/profile.js';
import * as settingsView from './ui/settings.js';
import * as library from './ui/library.js';
import * as workoutProfile from './ui/workoutprofile.js';
import * as onboarding from './ui/onboarding.js';
import * as login from './ui/login.js';
import * as dev from './ui/dev.js';

const MODE_KEY = 'momentum.mode';
const view = $('#view');
const tabbar = $('#tabbar');

const TABS = [
  { route: 'heute', label: 'Heute', icon: ICONS.home },
  { route: 'plan', label: 'Plan', icon: ICONS.plan },
  { route: 'fortschritt', label: 'Fortschritt', icon: ICONS.progress },
  { route: 'profil', label: 'Profil', icon: ICONS.profile },
  { route: 'einstellungen', label: 'Einstellungen', icon: ICONS.settings, desktopOnly: true },
];

// Position der Markierung hinter dem aktiven Tab (zuletzt gezeichnet), damit sie beim Wechsel hinübergleitet
let pillBox = null;

function renderTabbar(active) {
  // Auf dem Handy liegen die Einstellungen im Profil: dort ist dann „Profil“ markiert.
  tabbar.innerHTML = `<div class="brand"><img src="icons/icon-192.png" alt=""><span>Leibesertüchtigung</span></div><span class="tab-pill" aria-hidden="true"></span>${TABS.map((t) => `
    <a class="tab ${t.route === active ? 'active' : ''} ${t.desktopOnly ? 'desk-only' : ''} ${t.route === 'profil' && active === 'einstellungen' ? 'active-mobile' : ''}" href="#/${t.route}" ${t.route === active ? 'aria-current="page"' : ''}>${t.icon}<span>${t.label}</span></a>`).join('')}`;
  placePill(true);
}

/** Markierung unter den aktiven Tab schieben: Handy = Pille hinter dem Symbol, Desktop = ganze Zeile. */
function placePill(animate) {
  const pill = tabbar.querySelector('.tab-pill');
  if (!pill) return;
  const visible = (t) => t && t.offsetWidth > 0;
  const tabs = [...tabbar.querySelectorAll('.tab')];
  const target = tabs.find((t) => t.classList.contains('active') && visible(t)) || tabs.find((t) => t.classList.contains('active-mobile') && visible(t));
  if (!target) { pill.style.opacity = '0'; return; }
  const bar = tabbar.getBoundingClientRect();
  const desk = window.matchMedia('(min-width: 900px)').matches;
  let box;
  if (desk) {
    const r = target.getBoundingClientRect();
    box = { x: r.left - bar.left, y: r.top - bar.top, w: r.width, h: r.height };
  } else {
    const r = target.querySelector('svg').getBoundingClientRect();
    box = { x: r.left - bar.left + r.width / 2 - 30, y: r.top - bar.top - 4, w: 60, h: r.height + 8 };
  }
  const apply = (b) => {
    pill.style.width = `${b.w}px`;
    pill.style.height = `${b.h}px`;
    pill.style.transform = `translate(${b.x}px, ${b.y}px)`;
  };
  const from = animate && pillBox && pillBox.desk === desk && !reducedMotion() ? pillBox : null;
  // Ohne vorherige Position (erster Aufruf, Größenänderung) direkt hinsetzen, nicht aus der Ecke gleiten
  pill.style.transition = 'none';
  apply(from || box);
  void pill.offsetWidth;
  pill.style.transition = '';
  if (from) apply(box);
  pillBox = { ...box, desk };
}
window.addEventListener('resize', () => placePill(false));
// Schriften und Logo verschieben beim ersten Laden noch die Tabs: danach neu ausrichten
window.addEventListener('load', () => placePill(false));
if (document.fonts) document.fonts.ready.then(() => placePill(false));

function showChrome(on) {
  document.body.classList.toggle('hide-tabbar', !on);
  view.classList.toggle('no-tabbar', !on);
}

function loading() {
  showChrome(false);
  view.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
}

let booted = false;

function route() {
  if (!store.state.db) return;
  if (!store.state.profile?.onboardingDone) {
    showChrome(false);
    onboarding.render(view, { onDone: () => { location.hash = '#/heute'; route(); } });
    return;
  }
  const hash = location.hash.replace(/^#\/?/, '') || 'heute';
  const [r, arg] = hash.split('/');
  const tab = TABS.some((t) => t.route === r) ? r : r === 'bibliothek' || r === 'workout-profil' ? 'profil' : r === 'dev' ? 'einstellungen' : 'heute';
  showChrome(true);
  renderTabbar(tab);
  window.scrollTo(0, 0);
  try {
    switch (r) {
      case 'plan': plan.render(view); break;
      case 'fortschritt': progress.render(view); break;
      case 'profil': profile.render(view); break;
      case 'einstellungen': settingsView.render(view, { onSignOut: signOut, onReset: () => { location.hash = '#/heute'; route(); } }); break;
      case 'bibliothek': arg ? library.renderDetail(view, arg) : library.renderList(view); break;
      case 'workout-profil': workoutProfile.render(view); break;
      case 'dev': dev.render(view); break;
      default: today.render(view);
    }
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="card"><h2>Ups.</h2><p class="muted mt-8">${esc(e.message)}</p></div>`;
  }
}

async function enter(mode, user) {
  loading();
  store.state.mode = mode;
  store.state.user = user;
  if (mode === 'local') {
    store.state.db = createLocalBackend();
  } else {
    const fb = await initFirebase();
    store.state.db = createFirestoreBackend(fb, user.uid);
  }
  try {
    await store.loadAll();
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="login"><h2>Daten konnten nicht geladen werden</h2><p class="muted mt-8">${esc(e.message || '')}</p><button class="btn btn-primary mt-16" onclick="location.reload()">Neu laden</button></div>`;
    return;
  }
  setSoundEnabled(store.settings().sound);
  route();
  if (store.state.profile?.onboardingDone) {
    store.syncStats().catch((e) => console.warn(e));
    store.awardBadgeCheckOnStart().then((got) => { if (got.length) toast(`Neues Abzeichen freigeschaltet! 🏅`); }).catch(() => {});
    refreshPush();
  }
}

function showLogin() {
  store.state.db = null;
  store.state.profile = null;
  showChrome(false);
  login.render(view, {
    onLocal: () => {
      storage.set(MODE_KEY, 'local');
      enter('local', { uid: 'local', displayName: '' });
    },
  });
}

async function signOut() {
  if (store.state.mode === 'local') {
    storage.remove(MODE_KEY);
    showLogin();
    return;
  }
  await signOutUser();
}

// Re-Render bei Änderungen am Zustand (nicht während des Players)
store.listeners.add(() => {
  if (!playerOpen() && booted && store.state.profile?.onboardingDone) {
    // nur Screens mit sichtbaren Kennzahlen neu zeichnen, wenn kein Sheet offen ist
    if (!document.querySelector('.modal-backdrop:not(.closing)')) route();
  }
});

// Seitenwechsel mit weichem Übergang (View Transitions), wo der Browser das kann
window.addEventListener('hashchange', () => {
  if (playerOpen()) return;
  if (document.startViewTransition && !reducedMotion() && booted && store.state.profile?.onboardingDone) document.startViewTransition(() => route());
  else route();
});

// Neuer Tag (z. B. App über Nacht offen): beim Zurückkehren neu berechnen
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !store.state.profile || playerOpen()) return;
  const before = store.state.today;
  store.recompute();
  if (store.state.today !== before) route();
});

window.addEventListener('momentum:push', (e) => {
  const n = e.detail || {};
  toast(`${n.title || 'Leibesertüchtigung'} – ${n.body || ''}`, { duration: 5000 });
});

async function boot() {
  loading();
  const params = new URLSearchParams(location.search);
  if (params.get('local') === '1') storage.set(MODE_KEY, 'local');
  if (storage.get(MODE_KEY) === 'local') {
    booted = true;
    await enter('local', { uid: 'local', displayName: '' });
    return;
  }
  if (!isConfigured()) {
    booted = true;
    showLogin();
    return;
  }
  try {
    await onAuthChange(async (user) => {
      booted = true;
      if (storage.get(MODE_KEY) === 'local') return;
      if (user) await enter('firebase', { uid: user.uid, displayName: user.displayName, email: user.email, photoURL: user.photoURL });
      else showLogin();
    });
  } catch (e) {
    console.error(e);
    booted = true;
    view.innerHTML = `<div class="login"><h2>Firebase konnte nicht geladen werden</h2><p class="muted mt-8">Prüf deine Internetverbindung.</p><button class="btn btn-primary mt-16" onclick="location.reload()">Neu laden</button></div>`;
  }
}

boot();
