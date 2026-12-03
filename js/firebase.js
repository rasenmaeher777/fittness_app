// Firebase: Init, Google-Login, Firestore-Zugriff (CDN-ES-Module von gstatic.com).

export const FIREBASE_VERSION = '13.4.0'; // gleiche Version in firebase-messaging-sw.js!
export const FIREBASE_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;

export function isConfigured() {
  const c = self.FIREBASE_CONFIG;
  return !!(c && c.apiKey && c.projectId && !/^DEIN/i.test(c.apiKey) && !/^DEIN/i.test(c.projectId));
}

let fb = null;

export async function initFirebase() {
  if (fb) return fb;
  const [appM, authM, fsM] = await Promise.all([
    import(`${FIREBASE_CDN}/firebase-app.js`),
    import(`${FIREBASE_CDN}/firebase-auth.js`),
    import(`${FIREBASE_CDN}/firebase-firestore.js`),
  ]);
  const app = appM.initializeApp(self.FIREBASE_CONFIG);
  const auth = authM.initializeAuth(app, {
    persistence: authM.browserLocalPersistence,
    popupRedirectResolver: authM.browserPopupRedirectResolver,
  });
  const db = fsM.getFirestore(app);
  fb = { app, auth, db, authM, fsM };
  return fb;
}

export async function onAuthChange(cb) {
  const { auth, authM } = await initFirebase();
  return authM.onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle() {
  const { auth, authM } = await initFirebase();
  const provider = new authM.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return authM.signInWithPopup(auth, provider);
}

export async function signOutUser() {
  const { auth, authM } = await initFirebase();
  return authM.signOut(auth);
}

export function authErrorText(e) {
  const code = e && e.code ? e.code : '';
  switch (code) {
    case 'auth/popup-blocked':
      return 'Das Login-Fenster wurde blockiert. Erlaube Pop-ups für diese Seite und versuch es nochmal.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Login abgebrochen. Tipp nochmal auf „Mit Google anmelden“.';
    case 'auth/unauthorized-domain':
      return 'Diese Domain ist in Firebase nicht freigegeben (Authentication → Einstellungen → Autorisierte Domains).';
    case 'auth/network-request-failed':
      return 'Keine Verbindung. Prüf dein Internet und versuch es nochmal.';
    case 'auth/operation-not-allowed':
      return 'Google-Login ist in Firebase noch nicht aktiviert.';
    case 'auth/web-storage-unsupported':
      return 'Dein Browser blockiert den Speicher, den der Login braucht (z. B. privater Modus).';
    default:
      return `Login hat nicht geklappt${code ? ` (${code})` : ''}. Versuch es nochmal.`;
  }
}
