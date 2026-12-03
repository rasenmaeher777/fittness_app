// Start, Router, Layout.

import { $, esc, storage, toast } from './util.js';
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
  { route: 'einstellungen', label: 'Einstellungen', icon: ICONS.settings, iconOnlyMobile: true },
];

function renderTabbar(active) {
  tabbar.innerHTML = `<div class="brand"><img src="icons/icon-192.png" alt=""><span>Leibes&shy;ertüchtigung</span></div>${TABS.map((t) => `
    <a class="tab ${t.route === active ? 'active' : ''}" href="#/${t.route}" ${t.route === active ? 'aria-current="page"' : ''} aria-label="${t.label}">${t.icon}<span class="${t.iconOnlyMobile ? 'label-desk' : ''}">${t.label}</span></a>`).join('')}`;
}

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
  const tab = TABS.some((t) => t.route === r) ? r : r === 'bibliothek' ? 'profil' : r === 'dev' ? 'einstellungen' : 'heute';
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
    if (!document.querySelector('.modal-backdrop')) route();
  }
});

window.addEventListener('hashchange', () => { if (!playerOpen()) route(); });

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
