// Firebase-Konfiguration (klassisches Skript – wird von index.html UND vom Service Worker geladen).
// Diese Werte sind öffentlich und dürfen im Repo stehen. Der Schutz der Daten passiert über
// die Firestore-Regeln (firestore.rules). Werte aus der Firebase-Konsole eintragen – siehe README.

self.FIREBASE_CONFIG = {
  apiKey: 'DEIN_API_KEY',
  authDomain: 'DEIN-PROJEKT.firebaseapp.com',
  projectId: 'DEIN-PROJEKT',
  storageBucket: 'DEIN-PROJEKT.firebasestorage.app',
  messagingSenderId: 'DEINE_SENDER_ID',
  appId: 'DEINE_APP_ID',
};

// Projekteinstellungen → Cloud Messaging → Web-Push-Zertifikate → Schlüsselpaar
self.FIREBASE_VAPID_KEY = 'DEIN_VAPID_KEY';
