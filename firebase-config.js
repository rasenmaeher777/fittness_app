// Firebase-Konfiguration (klassisches Skript – wird von index.html UND vom Service Worker geladen).
// Diese Werte sind öffentlich und dürfen im Repo stehen. Der Schutz der Daten passiert über
// die Firestore-Regeln (firestore.rules). Werte aus der Firebase-Konsole eintragen – siehe README.

self.FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBDeN3ugeavjYP4BFkPIdL83ID51mDI1Bg',
  authDomain: 'fittnessapp-90306.firebaseapp.com',
  projectId: 'fittnessapp-90306',
  storageBucket: 'fittnessapp-90306.firebasestorage.app',
  messagingSenderId: '990666262434',
  appId: '1:990666262434:web:1a8aee2ec0f7436ab954fb',
};

// Projekteinstellungen → Cloud Messaging → Web-Push-Zertifikate → Schlüsselpaar
self.FIREBASE_VAPID_KEY = 'BFd3Q7ZnSgO1dDpR2-70l0ahq5eX-koIhq7KiZHGsOJHWbPym9T_LcbV05brDiLAwMKp4jU4RFfkZP5jz3XUVlg';
