// Datenzugriff: Profil, Sessions, Körpergewicht, Push-Tokens.
// Zwei Backends mit gleicher Schnittstelle: Firestore (normal) und localStorage (Ausprobieren ohne Konto).

import { clean, deepMerge, storage } from './util.js';

const toMs = (v) => {
  if (v == null) return null;
  if (typeof v === 'number') return v;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (v instanceof Date) return v.getTime();
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : t;
};

function normSession(id, d) {
  return { ...d, id, startedAt: toMs(d.startedAt), finishedAt: toMs(d.finishedAt) };
}

export function createFirestoreBackend(fb, uid) {
  const { db, fsM } = fb;
  const {
    doc, getDoc, setDoc, updateDoc, deleteDoc, collection, addDoc, query, where, orderBy, getDocs, serverTimestamp, Timestamp,
  } = fsM;
  const userRef = doc(db, 'users', uid);
  return {
    kind: 'firebase',
    async getProfile() {
      const snap = await getDoc(userRef);
      return snap.exists() ? snap.data() : null;
    },
    async createProfile(data) {
      await setDoc(userRef, clean({ ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }), { merge: true });
    },
    async saveProfile(partial) {
      await setDoc(userRef, clean({ ...partial, updatedAt: serverTimestamp() }), { merge: true });
    },
    async listSessions(fromDate) {
      const q = query(collection(userRef, 'sessions'), where('date', '>=', fromDate), orderBy('date'));
      const snap = await getDocs(q);
      return snap.docs.map((d) => normSession(d.id, d.data()));
    },
    async addSession(s) {
      const data = clean({ ...s, startedAt: Timestamp.fromMillis(s.startedAt), finishedAt: Timestamp.fromMillis(s.finishedAt) });
      const ref = await addDoc(collection(userRef, 'sessions'), data);
      return ref.id;
    },
    async updateSession(id, partial) {
      await updateDoc(doc(userRef, 'sessions', id), clean(partial));
    },
    async listBodyweight() {
      const snap = await getDocs(query(collection(userRef, 'bodyweight'), orderBy('date')));
      return snap.docs.map((d) => ({ date: d.data().date, kg: d.data().kg }));
    },
    async setBodyweight(date, kg) {
      await setDoc(doc(userRef, 'bodyweight', date), { date, kg, createdAt: serverTimestamp() });
    },
    async deleteBodyweight(date) {
      await deleteDoc(doc(userRef, 'bodyweight', date));
    },
    async saveToken(id, data, isNew) {
      const payload = { ...data, lastSeen: serverTimestamp() };
      if (isNew) payload.createdAt = serverTimestamp();
      await setDoc(doc(userRef, 'fcmTokens', id), clean(payload), { merge: true });
    },
    async deleteToken(id) {
      await deleteDoc(doc(userRef, 'fcmTokens', id));
    },
    /** Profil, Workouts und Körpergewicht löschen (Push-Tokens des Geräts bleiben). */
    async resetAll() {
      for (const sub of ['sessions', 'bodyweight']) {
        const snap = await getDocs(collection(userRef, sub));
        await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      }
      await deleteDoc(userRef);
    },
  };
}

const LOCAL_KEY = 'momentum.local.v1';

export function createLocalBackend() {
  const load = () => storage.get(LOCAL_KEY, { profile: null, sessions: [], bodyweight: {} });
  const save = (d) => storage.set(LOCAL_KEY, d);
  return {
    kind: 'local',
    async getProfile() { return load().profile; },
    async createProfile(data) {
      const d = load();
      d.profile = deepMerge(d.profile || {}, { ...data, createdAt: Date.now(), updatedAt: Date.now() });
      save(d);
    },
    async saveProfile(partial) {
      const d = load();
      d.profile = deepMerge(d.profile || {}, { ...partial, updatedAt: Date.now() });
      save(d);
    },
    async listSessions(fromDate) {
      return load().sessions.filter((s) => s.date >= fromDate).sort((a, b) => (a.date < b.date ? -1 : 1));
    },
    async addSession(s) {
      const d = load();
      const id = `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      d.sessions.push({ ...clean(s), id });
      save(d);
      return id;
    },
    async updateSession(id, partial) {
      const d = load();
      const s = d.sessions.find((x) => x.id === id);
      if (s) Object.assign(s, clean(partial));
      save(d);
    },
    async listBodyweight() {
      return Object.values(load().bodyweight).sort((a, b) => (a.date < b.date ? -1 : 1));
    },
    async setBodyweight(date, kg) {
      const d = load();
      d.bodyweight[date] = { date, kg };
      save(d);
    },
    async deleteBodyweight(date) {
      const d = load();
      delete d.bodyweight[date];
      save(d);
    },
    async saveToken() { /* lokal ohne Push */ },
    async deleteToken() {},
    async resetAll() { storage.remove(LOCAL_KEY); },
  };
}
