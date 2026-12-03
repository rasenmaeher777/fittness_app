# Leibesertüchtigung 💪

**Jeden Tag ein bisschen stärker.** Persönliche Fitness-WebApp (PWA) für tägliche 15–20-Minuten-Workouts zuhause, mit Kurzhanteln, Stuhl, Bett und Wand.

- Reines HTML/CSS/JavaScript (ES-Module), **kein Build-Schritt**
- Hosting auf **GitHub Pages**, Login und Daten über **Firebase** (Google-Login und Firestore)
- Push-Erinnerungen über **GitHub Actions** und **Firebase Cloud Messaging**
- Kosten: **0 €** (Firebase Spark-Tarif und öffentliches GitHub-Repo, keine Kreditkarte)

Firebase-JS-SDK: Version **13.4.0** (gepinnt in `js/firebase.js` und `firebase-messaging-sw.js`).

---

## Einrichtung Schritt für Schritt

### A. Firebase-Projekt

1. Öffne https://console.firebase.google.com → **„Projekt hinzufügen“** → Name z. B. `momentum-fitness` → Google Analytics **aus** → **Projekt erstellen**.
2. In der **Projektübersicht** auf das Web-Symbol **`</>`** („Web-App hinzufügen“) klicken → App-Name „Leibesertüchtigung“ → **kein** Häkchen bei Firebase Hosting → **App registrieren**.
   Firebase zeigt dir jetzt ein `firebaseConfig`-Objekt. Trag die Werte in **`firebase-config.js`** ein:
   ```js
   self.FIREBASE_CONFIG = {
     apiKey: '…',
     authDomain: 'momentum-fitness.firebaseapp.com',
     projectId: 'momentum-fitness',
     storageBucket: 'momentum-fitness.firebasestorage.app',
     messagingSenderId: '…',
     appId: '…',
   };
   ```
   Diese Werte sind öffentlich und dürfen ins Repo. Geschützt werden die Daten durch die Firestore-Regeln.
3. Links im Menü **Build → Authentication** → **„Jetzt starten“** → Reiter **Sign-in method** → **Google** → **Aktivieren** → Support-E-Mail auswählen → **Speichern**.
4. Authentication → Reiter **Einstellungen** → **Autorisierte Domains** → **Domain hinzufügen** → `<dein-github-name>.github.io` (`localhost` steht schon drin).
5. **Build → Firestore Database** → **„Datenbank erstellen“** → Standort **`europe-west3 (Frankfurt)`** → **Im Produktionsmodus starten** → **Erstellen**.
6. Firestore → Reiter **Regeln** → den kompletten Inhalt von **`firestore.rules`** hineinkopieren → **Veröffentlichen**.
7. Zahnrad oben links → **Projekteinstellungen** → Reiter **Cloud Messaging**:
   - Prüfen, dass **„Firebase Cloud Messaging API (V1)“** aktiviert ist.
   - Ganz unten **Web-Push-Zertifikate** → **„Schlüsselpaar generieren“** → den angezeigten Schlüssel in `firebase-config.js` bei `self.FIREBASE_VAPID_KEY = '…'` eintragen.
8. Projekteinstellungen → Reiter **Dienstkonten** → **„Neuen privaten Schlüssel generieren“** → JSON-Datei herunterladen.
   ⚠️ **Diese Datei niemals ins Repo hochladen!** (`.gitignore` blockt typische Namen.) Nach Schritt B.4 kannst du sie löschen.
9. *(Optional, empfohlen)* https://console.cloud.google.com → dein Projekt → **APIs & Dienste → Anmeldedaten** → den **Browser key** öffnen → **Anwendungseinschränkungen: Websites** → `https://<dein-github-name>.github.io/*` und `http://localhost:*/*` eintragen → Speichern.

### B. GitHub

1. Ein **öffentliches** Repository anlegen (z. B. `momentum`) und alle Dateien hochladen („Add file → Upload files“ im Browser oder `git push`).
2. Repo → **Settings → Pages** → Source **„Deploy from a branch“** → Branch **`main`**, Ordner **`/ (root)`** → **Save**.
   Nach 1–2 Minuten läuft die App unter `https://<dein-github-name>.github.io/<repo>/`.
3. **Settings → Actions → General** → ganz unten **Workflow permissions** → **„Read and write permissions“** → Save (für den Keepalive-Commit).
4. **Settings → Secrets and variables → Actions** → **„New repository secret“** → Name `FIREBASE_SERVICE_ACCOUNT`, Wert = **kompletter Inhalt** der JSON-Datei aus A.8 → **Add secret**.
   *(Optional: Unter „Variables“ eine Variable `APP_URL` anlegen, falls die App unter einer anderen Adresse läuft.)*
5. Tab **Actions** → Workflow **„Trainings-Erinnerungen“** → ggf. **„Enable workflow“** → **„Run workflow“** → Häkchen bei `test` → **Run**.
   Das schickt sofort eine Test-Benachrichtigung an alle deine Geräte. *(Erst sinnvoll nach Schritt C.)*

### C. iPhone

1. **Safari** öffnen → App-URL aufrufen → **Teilen-Symbol** → **„Zum Home-Bildschirm“**.
2. Leibesertüchtigung **vom Home-Bildschirm** öffnen → **Mit Google anmelden** → Onboarding.
   Wichtig: Die installierte WebApp hat **eigenen Speicher**. Du musst dich darin einmal neu anmelden, auch wenn du in Safari schon angemeldet warst.
3. **Profil → Benachrichtigungen → Aktivieren** → **Erlauben** (iOS 16.4 oder neuer).
4. In GitHub den Test aus **B.5** starten. Die Benachrichtigung sollte innerhalb einer Minute ankommen.
5. Fokus-Modi bzw. „Nicht stören“ können Benachrichtigungen unterdrücken. Erlaube Leibesertüchtigung dort gegebenenfalls.

### D. MacBook

1. **Safari** → App-URL → Menü **Ablage → Zum Dock hinzufügen** (macOS 14+). *Oder* **Chrome** → Installieren-Symbol rechts in der Adressleiste.
2. Anmelden und optional unter Profil die Benachrichtigungen aktivieren.

### E. Lokal testen

```bash
python3 -m http.server 8080
# → http://localhost:8080
```

Google-Login funktioniert auf `localhost`. Push lässt sich lokal nur eingeschränkt testen.
Ohne Firebase-Konfiguration kannst du auf der Startseite **„Ohne Konto ausprobieren“** wählen. Die Daten landen dann nur im Browser (localStorage), Push gibt es in diesem Modus nicht.

**Tests der reinen Logik** (Streak, Joker, Progression, Hantelrechner, Phasen, XP):

```bash
node --test tests/
```

**Entwickler-Extras:** Profil → Entwickler → **„Demo-Daten anzeigen“** (nur im Speicher, schreibt nichts in Firestore) und **„Animationen prüfen“** (`#/dev/animationen`).

### F. Kosten

Firebase Spark-Tarif + öffentliches GitHub-Repo = **0 €**. Die Action läuft alle 15 Minuten und braucht nur wenige Sekunden. Öffentliche Repos haben unbegrenzte Actions-Minuten.

### G. Fehlerbehebung

| Problem | Lösung |
|---|---|
| Login-Fenster schließt sich ohne Login | Autorisierte Domain prüfen (A.4). Pop-up-Blocker aus? |
| „Firebase ist noch nicht eingerichtet“ | `firebase-config.js` ausgefüllt und hochgeladen? |
| Keine Push-Nachricht | App installiert (C.1)? Berechtigung erlaubt? In Firestore unter `users/<uid>/fcmTokens` ein Token vorhanden? Secret richtig (B.4)? Actions-Log ansehen. Erinnerungen im Profil an? |
| Erinnerung kommt nicht pünktlich | GitHub Actions starten geplante Läufe teils mit Verspätung. Leibesertüchtigung toleriert bis zu 3 Stunden. |
| App zeigt alte Version | App schließen und neu öffnen. Notfalls vom Home-Bildschirm löschen und neu hinzufügen. |
| Workflow läuft nicht mehr | Bei 60 Tagen Inaktivität pausiert GitHub geplante Workflows. Der Keepalive-Schritt verhindert das (B.3 nötig). |

---

## Aufbau

```
index.html, manifest.webmanifest, firebase-config.js, firebase-messaging-sw.js, firestore.rules
css/styles.css
js/app.js            Start, Router (#/heute, #/plan, #/fortschritt, #/profil, #/bibliothek, #/dev/animationen)
js/store.js          Zustand + Abläufe (Workout abschließen, Feedback, Einstellungen)
js/firebase.js       Init, Google-Login
js/db.js             Firestore- bzw. localStorage-Backend
js/push.js           Berechtigung, Token, Speichern
js/player.js         Workout-Player (zeitstempelbasierte Timer, Wake Lock, Fortsetzen)
js/audio.js          Pieptöne (Web Audio)
js/charts.js         SVG-Diagramme + Kalender-Heatmap
js/anim/             Strichfiguren-Engine + Keyframes je Übung
js/logic/            reine Logik ohne DOM (auch von der GitHub Action genutzt)
js/data/             Übungen, Workouts, Tipps, Abzeichen, Sprüche
js/ui/               Screens
scripts/             GitHub-Action-Skript (firebase-admin)
tests/               node --test
```

Updates: Bei Änderungen die Versionsnummer in `index.html` (`?v=…`) und `APP_VERSION` in `js/store.js` erhöhen, damit das iPhone die neue Version lädt.
