// Push-Benachrichtigungen: Berechtigung, Service Worker, FCM-Token speichern.

import { initFirebase, FIREBASE_CDN, isConfigured } from './firebase.js';
import { state } from './store.js';
import { storage, isStandalone, isIOS } from './util.js';

const TOKEN_KEY = 'momentum.fcmTokenHash';

export function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

/** Auf dem iPhone geht Push nur in der installierten WebApp. */
export function pushNeedsInstall() {
  return isIOS() && !isStandalone();
}

export function permission() {
  return 'Notification' in window ? Notification.permission : 'unsupported';
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function platformName() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  if (/Macintosh/.test(ua)) return 'mac';
  if (/Android/.test(ua)) return 'android';
  if (/Windows/.test(ua)) return 'windows';
  return 'web';
}

async function registerSW() {
  const reg = await navigator.serviceWorker.register('./firebase-messaging-sw.js', { scope: './' });
  await navigator.serviceWorker.ready;
  return reg;
}

async function fetchAndStoreToken() {
  const fb = await initFirebase();
  const msgM = await import(`${FIREBASE_CDN}/firebase-messaging.js`);
  if (!(await msgM.isSupported())) throw new Error('Push wird von diesem Browser nicht unterstützt.');
  const reg = await registerSW();
  const messaging = msgM.getMessaging(fb.app);
  const token = await msgM.getToken(messaging, { vapidKey: self.FIREBASE_VAPID_KEY, serviceWorkerRegistration: reg });
  if (!token) throw new Error('Kein Push-Token erhalten.');
  const hash = await sha256(token);
  const prev = storage.get(TOKEN_KEY);
  await state.db.saveToken(hash, {
    token,
    platform: platformName(),
    userAgent: navigator.userAgent.slice(0, 300),
  }, prev !== hash);
  if (prev && prev !== hash) state.db.deleteToken(prev).catch(() => {});
  storage.set(TOKEN_KEY, hash);
  msgM.onMessage(messaging, (payload) => {
    const n = payload.notification || {};
    window.dispatchEvent(new CustomEvent('momentum:push', { detail: n }));
  });
  return token;
}

/** Nur nach Tippen aufrufen (iOS verlangt eine Nutzeraktion). */
export async function enablePush() {
  if (state.mode !== 'firebase' || !isConfigured()) throw new Error('Push braucht die Firebase-Anmeldung.');
  if (!pushSupported()) throw new Error('Dein Browser unterstützt hier keine Push-Benachrichtigungen.');
  if (!self.FIREBASE_VAPID_KEY || /^DEIN/.test(self.FIREBASE_VAPID_KEY)) throw new Error('Der VAPID-Schlüssel fehlt in firebase-config.js.');
  const p = await Notification.requestPermission();
  if (p !== 'granted') throw new Error('Benachrichtigungen wurden nicht erlaubt. Du kannst das in den Systemeinstellungen ändern.');
  return fetchAndStoreToken();
}

/** Beim App-Start: Token erneuern und lastSeen aktualisieren. */
export async function refreshPush() {
  if (state.mode !== 'firebase' || !pushSupported() || permission() !== 'granted') return;
  if (!state.profile?.settings?.remindersEnabled) return;
  try { await fetchAndStoreToken(); } catch (e) { console.warn('Push-Token konnte nicht erneuert werden:', e.message); }
}
