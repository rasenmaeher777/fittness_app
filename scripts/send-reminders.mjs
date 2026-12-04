// Verschickt Trainings-Erinnerungen (läuft alle 15 Minuten als GitHub Action).
// Nutzt dieselbe Programm-Logik wie die App (js/logic, js/data).
//
// Umgebungsvariablen:
//   FIREBASE_SERVICE_ACCOUNT  JSON des Dienstkonto-Schlüssels (GitHub-Secret)
//   APP_URL                   optional, sonst aus GITHUB_REPOSITORY abgeleitet
//   TEST_MODE                 "true" → sofort eine Test-Benachrichtigung an alle Tokens

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { zonedParts, timeToMinutes, addDays, weekStartOf } from '../js/logic/dates.js';
import { programInfo, workoutIdForDate, buildWorkout } from '../js/logic/program.js';
import { computeStreak } from '../js/logic/streak.js';
import { isRestDay } from '../js/logic/profile.js';

const WINDOW_MIN = 180; // max. 3 Stunden Verspätung tolerieren

function appUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/?$/, '/');
  const repo = process.env.GITHUB_REPOSITORY || '';
  const [owner, name] = repo.split('/');
  if (!owner || !name) return 'https://example.github.io/momentum/';
  if (name.toLowerCase() === `${owner.toLowerCase()}.github.io`) return `https://${owner.toLowerCase()}.github.io/`;
  return `https://${owner.toLowerCase()}.github.io/${name}/`;
}

const pick = (list, seed) => list[Math.abs(seed) % list.length];
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ''));

const FIRST = [
  ['Zeit für dein Workout 💪', 'Heute: {workout} · {min} Min. Deine Serie: {streak}.'],
  ['Los geht\'s! 🔥', '{workout} wartet – {min} Minuten, dann ist der Tag gewonnen.'],
  ['Dein Training ruft', 'Heute steht {workout} an. Serie: {streak}.'],
  ['Kurz und knackig?', '{min} Min {workout}. Du schaffst das.'],
  ['Hey, Sportler 👋', 'Bock auf {workout}? Deine Serie steht bei {streak}.'],
  ['Zeit für Leibesertüchtigung ⏱', '{workout} · {min} Min. Musik an und los.'],
  ['Kleiner Schritt, großer Effekt', 'Heute: {workout}. Halt deine {streak} am Leben.'],
  ['Dein zukünftiges Ich wartet', '{min} Minuten {workout} – mehr braucht es heute nicht.'],
  ['Ready? 💥', '{workout} ist dran. Serie: {streak}.'],
  ['Training statt Scrollen 📱', '{min} Min {workout}. Danach fühlst du dich besser.'],
  ['Heute zählt', '{workout} wartet auf dich. Serie: {streak}.'],
];
const SECOND_JOKER = [
  ['Deine Serie wartet 🔥', 'Noch nicht trainiert. 8 Minuten Rettungsring reichen!'],
  ['Noch drin für heute?', 'Der Rettungsring dauert nur 8 Minuten und zählt voll.'],
  ['Kurz vor Schluss ⏰', 'Deine {streak} freuen sich über 8 Minuten Bewegung.'],
  ['Nur 8 Minuten', 'Rettungsring starten, Serie sichern. Zur Not hast du noch deinen Joker.'],
  ['Letzter Aufruf für heute', 'Ein kurzer Zirkel und der Tag ist grün.'],
  ['Schaffst du noch was?', '8 Minuten Rettungsring – kein Equipment nötig.'],
  ['Hey, nicht vergessen 💪', 'Ein kleines Workout hält deine Serie warm.'],
  ['Die Serie lebt noch', 'Mit 8 Minuten bleibt sie es auch. Los!'],
  ['Mini-Workout?', 'Rettungsring: 4 Übungen, 2 Runden, fertig.'],
  ['Heute noch grün machen?', 'Ein kurzer Rettungsring reicht völlig.'],
];
const SECOND_DANGER = [
  ['Serie in Gefahr! 🔥', 'Dein Joker ist diese Woche schon weg. Rette deine {streak}, auch 8 Minuten zählen.'],
  ['Achtung, Serie! ⚠️', 'Kein Joker mehr diese Woche. 8 Minuten Rettungsring retten deine {streak}.'],
  ['Jetzt zählt\'s', 'Ohne Training reißt heute deine Serie ({streak}). Rettungsring?'],
  ['Nicht aufgeben 💪', 'Joker verbraucht – aber 8 Minuten reichen, um {streak} zu retten.'],
  ['Last Call 🔥', 'Deine {streak} stehen auf dem Spiel. Kurz rein, kurz raus.'],
  ['Rette die Serie', 'Rettungsring: 8 Minuten, zählt voll. Der Joker ist schon weg.'],
  ['Heute oder nie', 'Ohne Workout ist die Serie morgen bei 0. Du schaffst 8 Minuten!'],
  ['Gib nicht auf', '{streak} sind zu schade zum Verlieren. Rettungsring starten!'],
  ['Kurz vor knapp ⏰', 'Joker weg – 8 Minuten trennen dich vom grünen Kästchen.'],
  ['Serie retten?', 'Nur ein kurzer Zirkel und die {streak} leben weiter.'],
];

async function main() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    console.log('FIREBASE_SERVICE_ACCOUNT fehlt – nichts zu tun.');
    return;
  }
  const app = initializeApp({ credential: cert(JSON.parse(raw)) });
  const db = getFirestore(app);
  const messaging = getMessaging(app);
  const url = appUrl();
  const test = String(process.env.TEST_MODE || '').toLowerCase() === 'true';
  const now = new Date();

  const usersSnap = test
    ? await db.collection('users').get()
    : await db.collection('users').where('settings.remindersEnabled', '==', true).get();
  let sent = 0;
  let skipped = 0;
  let removed = 0;

  for (const userDoc of usersSnap.docs) {
    const u = userDoc.data();
    const s = u.settings || {};
    const tz = s.timezone || 'Europe/Berlin';
    const local = zonedParts(now, tz);
    const today = local.dateId;

    const tokensSnap = await userDoc.ref.collection('fcmTokens').get();
    const tokens = tokensSnap.docs.map((d) => ({ id: d.id, token: d.data().token })).filter((t) => t.token);
    if (!tokens.length) { skipped += 1; continue; }

    let message = null;
    let stateUpdate = null;

    if (test) {
      message = { title: 'Test von Leibesertüchtigung 🔔', body: 'Wenn du das liest, funktionieren deine Erinnerungen.' };
    } else {
      // Geplanter Ruhetag laut Workout-Profil: keine Erinnerung
      if (isRestDay(s, today)) { skipped += 1; continue; }

      const doneSnap = await userDoc.ref.collection('sessions').where('date', '==', today).where('completed', '==', true).limit(1).get();
      if (!doneSnap.empty) { skipped += 1; continue; }

      const stateRef = db.collection('notifyState').doc(userDoc.id);
      const ns = (await stateRef.get()).data() || {};
      const first = timeToMinutes(s.reminderFirst || '18:00');
      const second = timeToMinutes(s.reminderSecond || '21:00');
      const inWindow = (t) => local.minutes >= t && local.minutes < t + WINDOW_MIN;

      let type = null;
      if (inWindow(first) && ns.lastFirst !== today) type = 'first';
      else if (inWindow(second) && ns.lastSecond !== today) type = 'second';
      if (!type) { skipped += 1; continue; }

      // Serie und Joker aus den Sessions der letzten 120 Tage berechnen (aktueller als stats)
      const since = addDays(today, -120);
      const recent = await userDoc.ref.collection('sessions').where('date', '>=', since).get();
      const doneDates = new Set(recent.docs.map((d) => d.data()).filter((d) => d.completed).map((d) => d.date));
      const sr = computeStreak(doneDates, today, (d) => weekStartOf(d, u.programStart), (d) => isRestDay(s, d));
      const st = u.stats || {};
      let streak = sr.current;
      if (sr.firstDate === since && st.currentStreak > streak) streak = st.currentStreak;
      const streakTxt = streak === 1 ? '1 Tag' : `${streak} Tage`;

      const workoutId = workoutIdForDate(today, u.programStart, s);
      const plan = buildWorkout(workoutId, {
        info: programInfo(u.programStart || today, today),
        levels: u.levels || {},
        settings: s,
      });
      const vars = { workout: plan.name, min: Math.max(1, Math.round(plan.estimatedSec / 60)), streak: streakTxt };
      const seed = Number(today.replace(/-/g, ''));
      let tpl;
      if (type === 'first') tpl = pick(FIRST, seed);
      else if (streak > 0 && sr.jokerUsedThisWeek) tpl = pick(SECOND_DANGER, seed);
      else tpl = pick(SECOND_JOKER, seed);
      message = { title: fill(tpl[0], vars), body: fill(tpl[1], vars) };
      stateUpdate = { ref: stateRef, data: type === 'first' ? { lastFirst: today } : { lastSecond: today } };
    }

    const res = await messaging.sendEachForMulticast({
      tokens: tokens.map((t) => t.token),
      notification: message,
      webpush: {
        notification: { icon: `${url}icons/icon-192.png`, badge: `${url}icons/icon-192.png` },
        fcmOptions: { link: url },
      },
    });
    sent += res.successCount;

    // Ungültige Tokens löschen
    await Promise.all(res.responses.map(async (r, i) => {
      if (r.success) return;
      const code = r.error && r.error.code;
      if (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-argument' || code === 'messaging/invalid-registration-token') {
        await userDoc.ref.collection('fcmTokens').doc(tokens[i].id).delete();
        removed += 1;
      }
    }));

    if (stateUpdate && res.successCount > 0) await stateUpdate.ref.set(stateUpdate.data, { merge: true });
  }

  // Nur Zahlen loggen – keine E-Mails, keine Tokens.
  console.log(`Nutzer geprüft: ${usersSnap.size} · Nachrichten zugestellt: ${sent} · übersprungen: ${skipped} · ungültige Tokens entfernt: ${removed}${test ? ' · TESTMODUS' : ''}`);
}

main().catch((e) => {
  console.error('Fehler beim Senden der Erinnerungen:', e.code || '', e.message);
  process.exitCode = 1;
});
