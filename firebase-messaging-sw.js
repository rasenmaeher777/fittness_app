/* Service Worker – nur für Push-Benachrichtigungen (kein Offline-Cache). */

// Eigener Klick-Handler VOR dem Firebase-Init, damit er zuerst läuft:
// App fokussieren bzw. öffnen.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.stopImmediatePropagation();
  const data = event.notification.data || {};
  const fcm = data.FCM_MSG || {};
  const link = (fcm.fcmOptions && fcm.fcmOptions.link) || (fcm.notification && fcm.notification.click_action) || self.registration.scope;
  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
    }
    return clients.openWindow(link);
  })());
});

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(clients.claim()));

// Gleiche Version wie in js/firebase.js
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js');
importScripts('./firebase-config.js');

if (self.FIREBASE_CONFIG && !/^DEIN/.test(self.FIREBASE_CONFIG.apiKey || '')) {
  firebase.initializeApp(self.FIREBASE_CONFIG);
  // Nachrichten mit "notification"-Payload zeigt der Browser selbst an.
  firebase.messaging();
}
