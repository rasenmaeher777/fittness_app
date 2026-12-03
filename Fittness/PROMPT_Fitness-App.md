# Prompt für Claude Code: Persönliche Fitness-WebApp „Momentum“

> **Kopiere alles ab hier in Claude Code.**

---

## 0. Deine Aufgabe

Baue mir eine persönliche Fitness-WebApp (installierbare PWA) namens **„Momentum“**. Sie soll mich dazu bringen, **jeden Tag** 15–20 Minuten zuhause Sport zu machen und dabei Muskeln aufzubauen. Die App läuft auf **GitHub Pages** (statische Dateien). Login und Datenspeicherung laufen über **Firebase** (Google-Login und Firestore). Push-Erinnerungen werden per **GitHub Actions und Firebase Cloud Messaging** verschickt.

Arbeitsweise:
- Setze das Projekt in den Phasen aus Abschnitt 22 um. Prüfe jede Phase, bevor du weitermachst.
- **Kein Framework und kein Build-Schritt**: reines HTML, CSS und JavaScript (ES-Module). Firebase per CDN (ES-Module von `gstatic.com`). Prüfe die aktuelle stabile Version des Firebase-JS-SDK (`npm view firebase version`) und pinne sie überall gleich.
- Alle Pfade **relativ** halten, weil die App unter `https://<user>.github.io/<repo>/` läuft.
- Die reine Logik (Streak, Joker, Progression, Hantelrechner, Phasen, XP) gehört in **eigene Module ohne DOM-Zugriff**. Teste sie mit `node --test` (siehe Abschnitt 21).
- Alle Texte in der App auf **Deutsch**, Anrede **„du“**, locker und motivierend, nie belehrend.
- Wenn etwas in diesem Prompt technisch nicht funktioniert, sag es mir und schlag eine Alternative vor, statt es stillschweigend zu ändern.

---

## 1. Über mich (Nutzerprofil)

- 20 Jahre, 187 cm, 69 kg, also eher schlank. **Ziel: Muskelaufbau** und fit bleiben.
- Aktuell kein regelmäßiger Sport, aber nicht unsportlich: etwa **25 saubere Liegestütze** (mit Anstrengung), etwa **2 Minuten Plank**.
- Übungen mit dem eigenen Körpergewicht fallen mir leicht. **Beine:** gute Ausdauer, aber wenig Kraft, schwere Gewichte werden schnell anstrengend.
- Keine Beschwerden oder Verletzungen.
- Ausrüstung: **2 Kurzhantelstangen**, **4× 2,5-kg-Scheiben**, **4× 1,2-kg-Scheiben**. Dazu Stühle, Bett(kante), Wand, Wasserflaschen, Rucksack und Bücher. **Keine** Klimmzugstange, keine Türreckstange, kein Tisch zum Rudern.
- Ich will **keine Kalorien zählen** und mein Leben nicht nach Sport ausrichten. Ich brauche **tägliche Motivation**, dranzubleiben.
- Geräte: **iPhone** (als App auf dem Home-Bildschirm) und **MacBook** (als WebApp im Dock). Offline-Fähigkeit ist **nicht** nötig.

---

## 2. Technik und Rahmenbedingungen

| Thema | Vorgabe |
|---|---|
| Hosting | GitHub Pages, öffentliches Repo, Deploy vom Branch `main` (Ordner `/`) |
| Frontend | Vanilla HTML/CSS/JS, ES-Module, Hash-Routing (`#/heute`, `#/plan`, …), damit GitHub Pages keine 404-Seiten liefert |
| Auth | Firebase Authentication, **nur Google-Login** |
| Datenbank | Cloud Firestore (Spark-Tarif, kostenlos) |
| Push | Firebase Cloud Messaging (Web Push, VAPID) + **GitHub Actions** als Zeitplan-Server (Abschnitt 18) |
| PWA | `manifest.webmanifest` + Service Worker (nur für Push, **kein** Offline-Cache nötig) |
| Charts | Eigene, leichte **SVG-Diagramme** ohne Bibliothek |
| Animationen | Eigene **SVG-Strichfiguren-Animationen** (Abschnitt 15), keine Videos und keine fremden Bilder |
| Sound | Web Audio API (selbst erzeugte Pieptöne), **keine Sprachansage** |
| Schriften | Google Fonts erlaubt (Vorschlag: „Inter“ für Text, „Space Grotesk“ für Zahlen und Überschriften) |

**Firebase-Konfiguration:** Lege `firebase-config.js` als **klassisches Skript** an, das `self.FIREBASE_CONFIG = {...}` und `self.FIREBASE_VAPID_KEY = "..."` setzt. So kann dieselbe Datei per `<script>` auf der Seite **und** per `importScripts()` im Service Worker geladen werden. Liefere sie mit Platzhaltern aus und erkläre im README, was einzutragen ist.

---

## 3. Dateistruktur (Vorschlag)

```
/index.html
/manifest.webmanifest
/firebase-messaging-sw.js      ← Service Worker (Push), liegt im App-Root
/firebase-config.js            ← Platzhalter-Konfiguration (öffentlich, ok)
/firestore.rules
/README.md                     ← Einrichtungsanleitung (Abschnitt 20)
/.gitignore                    ← node_modules, *service-account*.json, .env
/css/styles.css
/icons/                        ← icon.svg + PNG 180/192/512 + maskable 512
/js/app.js                     ← Start, Router, Layout
/js/firebase.js                ← Init, Auth, Firestore-Helfer
/js/db.js                      ← Lesen/Schreiben (Profil, Sessions, Gewicht, Tokens)
/js/push.js                    ← Berechtigung, Token, Speichern
/js/player.js                  ← Workout-Player / Timer
/js/audio.js                   ← Pieptöne
/js/ui/*.js                    ← Screens: today, plan, progress, profile, library, onboarding
/js/charts.js                  ← SVG-Diagramme + Kalender-Heatmap
/js/anim/figure.js             ← Strichfigur-Engine
/js/anim/poses.js              ← Keyframes je Übung
/js/logic/plates.js            ← Hantelrechner (rein)
/js/logic/program.js           ← Woche/Phase/Zyklus, Workout des Tages (rein)
/js/logic/progression.js       ← Stufen hoch/runter (rein)
/js/logic/streak.js            ← Streak + Joker (rein)
/js/logic/xp.js                ← XP, Level, Badges (rein)
/js/logic/dates.js             ← lokale Datums-IDs, ISO-Wochen (rein)
/js/data/exercises.js          ← Übungskatalog (Abschnitt 9)
/js/data/workouts.js           ← Workouts (Abschnitt 8)
/js/data/tips.js               ← Tipps (Abschnitt 14)
/js/data/badges.js             ← Abzeichen (Abschnitt 12)
/scripts/package.json          ← nur für die GitHub Action (firebase-admin)
/scripts/send-reminders.mjs
/.github/workflows/reminders.yml
/tests/*.test.mjs
```

---

## 4. Design

- **Hell, modern, „cool“**: Hintergrund leicht grau-weiß (z. B. `#F5F6FA`), Karten in Weiß mit weichem Schatten, große Radien (20–24 px), viel Weißraum.
- **Akzente:** kräftiger Verlauf als Hauptfarbe (z. B. Indigo `#4F46E5` → Violett `#7C3AED`) für Buttons, Timer-Ring und aktive Elemente. Streak-Flamme in Orange (`#FF6B2C`). Erledigt = Grün (`#22C55E`), Joker = Hellblau (`#38BDF8`). Ein knalliges „Volt“-Gelbgrün (`#C8F031`) sparsam für Erfolgsmomente einsetzen (nur hinter dunklem Text).
- Text fast schwarz (`#111827`). Alle Zahlen (Timer, Wiederholungen, Gewichte) in tabellarischen Ziffern (`font-variant-numeric: tabular-nums`).
- **Mobile first** (iPhone): untere Tab-Leiste „Heute · Plan · Fortschritt · Profil“ mit Safe-Area-Abständen (`viewport-fit=cover`, `env(safe-area-inset-*)`). Ab ~900 px Breite (Mac): Seitenleiste links, Inhalt zentriert, maximal etwa 1100 px breit.
- Feine Animationen: Karten blenden ein, Buttons reagieren mit leichtem Scale beim Tippen, der Fortschrittsring läuft flüssig, Konfetti am Workout-Ende, Level-up-Animation. `prefers-reduced-motion` respektieren.
- Nur ein **helles Design** (kein Dark Mode nötig).
- App-Icon: selbst gestaltetes SVG, z. B. ein stilisierter Pfeil oder eine Flamme im Indigo-Violett-Verlauf. Erzeuge daraus PNGs (180, 192, 512, maskable 512) mit einem lokalen Skript (z. B. macOS `qlmanage`/`sips` oder Python). Diese Hilfsskripte gehören nicht in die App.
- Sicherheitshinweise kurz und unaufdringlich: „Stuhl gegen die Wand stellen“, „Bei Schmerzen abbrechen“.

---

## 5. Screens und Funktionen

### 5.1 Login und Onboarding
1. Startseite ohne Login: App-Name, kurzer Slogan („Jeden Tag ein bisschen stärker.“), Button **„Mit Google anmelden“**.
2. Onboarding beim ersten Login, 4 kurze Schritte:
   - **Willkommen:** Ziel und Prinzip erklären (täglich kurz, Sonntag länger, Joker, Stufen steigen automatisch).
   - **Hanteln:** Gewicht einer leeren Stange (Standard **5,6 kg**), Scheibenbestand (Standard: 4× 2,5 kg, 4× 1,2 kg), maximale Scheiben pro Seite (Standard **4**). Darunter eine Live-Vorschau der möglichen Gewichte.
   - **Startstufen:** Liste der Startstufen aus Abschnitt 9 (vorausgefüllt), jede per „leichter/schwerer“ änderbar.
   - **Erinnerungen:** Uhrzeit 1 (Standard **18:00**) und Uhrzeit 2 (Standard **21:00**). Button „Benachrichtigungen aktivieren“, aber nur, wenn die App installiert läuft (Abschnitt 18). Sonst eine Anleitung zum Installieren anzeigen, mit der Option „Später“.
3. `programStart` = Montag der aktuellen Woche (lokales Datum). Er bestimmt Woche, Phase und Zyklus.

### 5.2 „Heute“ (Startseite)
- Begrüßung je nach Tageszeit und Vorname.
- **Streak-Karte:** große Flamme mit Zahl („12 Tage in Folge“). Die Flamme wird mit längerer Serie größer und intensiver (Stufen 3/7/14/30/100). Darunter der Joker-Status dieser Woche: „🛡 Wochen-Joker verfügbar“ oder „Joker diese Woche schon verbraucht“.
- **Wochenleiste Mo–So:** Kreise mit Status (✓ grün = erledigt, 🛡 blau = Joker, heute umrandet, Zukunft grau, verpasst rot).
- **Workout-Karte des Tages:** Name, Fokus (Muskelgruppen als Chips), geschätzte Dauer, Phase und Woche („Woche 3 · Fundament“), Hinweis bei leichter Woche. Großer Button **„Start“**. Darunter „Vorschau“ (alle Blöcke und Übungen mit Stufe und Gewicht).
- Wenn heute schon erledigt: Erfolgszustand („Erledigt 💪 Bis morgen!“) mit den Kennzahlen von heute und der Option „Noch ein Bonus-Workout“ (zählt nicht doppelt für die Serie, gibt aber XP).
- **„Wenig Zeit?“**-Link: das **Rettungsring-Workout** (8 Minuten, zählt voll für die Serie, halbe XP).
- **„Workout tauschen“:** wählt ein anderes Workout der Woche für heute (z. B. Mobility statt Beine).
- **Tipp des Tages** (Abschnitt 14, deterministisch nach Datum rotierend).
- XP-Balken mit Level und Titel.
- Sonntags dezent: „Magst du dein Gewicht eintragen?“ (optional, wegklickbar).

### 5.3 „Plan“
- Aktuelle Woche, Phase, Zyklus („Zyklus 1 · Woche 6 von 12 · Aufbau“) mit einer Zeitleiste der 12 Wochen.
- Alle 7 Workouts der Woche als Karten (Vorschau, Dauer, Fokus).
- Kurze Erklärung der Phasen und der leichten Wochen.

### 5.4 „Fortschritt“
- **Kalender-Heatmap** im GitHub-Stil (die letzten 6 Monate, scrollbar bis zum Start): grün = erledigt (Intensität nach Dauer), blau = Joker, hellgrau = nichts, Sonntage leicht hervorgehoben.
- Kennzahlen: Workouts gesamt, Minuten gesamt, längste Serie, Liegestütze gesamt, bewegte kg gesamt.
- **Diagramme** (eigene SVGs, mit Antippen für Werte):
  - Trainingsminuten pro Woche (Balken)
  - Übungs-Fortschritt: Übung auswählen, Linie für das Gesamtvolumen pro Einheit (Wiederholungen bzw. Wiederholungen × kg), Stufenwechsel als Punkte markiert
  - Körpergewicht (Linie, nur wenn Einträge existieren) mit Eingabefeld
- **Stufen-Übersicht:** jede Übung mit aktueller Stufe als „Leiter“ (z. B. 3/8).

### 5.5 „Profil“
- Avatar, Name, Level mit Titel, XP.
- **Abzeichen-Galerie** (erhalten farbig, gesperrte grau mit Hinweis, wie man sie bekommt).
- **Übungsbibliothek:** alle Übungen mit Animation, Kurzanleitung, typischen Fehlern und Stufenleiter. Aktuelle Stufe manuell änderbar.
- **Einstellungen:** Hantel-Setup, Erinnerungszeiten, Erinnerungen an/aus, „Benachrichtigungen aktivieren“, Ton an/aus, Tempo-Klicks an/aus (Abschnitt 6), **„Leise Wohnung“** (ersetzt Sprungübungen: Hampelmänner → Step-Jacks, Bergsteiger → langsame Bergsteiger), Abmelden.
- App-Version anzeigen.

---

## 6. Workout-Player (Timer)

**Ablauf:** Vorschau → **Start** → Schritt für Schritt durch Aufwärmen, Blöcke und Cool-down → Abschluss.

Gemeinsam für alle Schritte:
- Oben: Blockname („Block A · Runde 2/3“), Fortschrittsbalken für das ganze Workout, Restzeit grob geschätzt.
- Mitte: **Animation der Übung** (Abschnitt 15), Name, Stufen-Bezeichnung, Gewicht mit Scheiben pro Seite. Ein Info-Button öffnet die Kurzanleitung.
- Unten: „Als Nächstes: …“, dazu Buttons **Pause**, **Zurück** und **Überspringen**.
- Großer **kreisförmiger Fortschrittsring** mit Zahl in der Mitte.

**Zeitbasierte Übungen** (z. B. „40 s“): Countdown im Ring, danach automatisch weiter. Bei Übungen pro Seite: Doppelpiep zur Halbzeit mit „Seitenwechsel“.

**Wiederholungsbasierte Übungen** (z. B. „8–15 Wdh.“):
- Anzeige: Zielbereich, **„Letztes Mal: 13 · 12 · 11“**, bei Tempo-Stufen der Hinweis „3 s absenken“.
- Ein dezent hochzählender Timer läuft nur zur Info.
- Button **„Fertig“** öffnet eine große Zahleneingabe: vorausgefüllt mit dem Wert vom letzten Mal (oder der Obergrenze des Zielbereichs), dazu große −/+ Buttons und „OK“.
- **Nach „OK“ springt der Player automatisch weiter**: zur Pause (Countdown) oder direkt zur nächsten Übung.
- Bei Übungen pro Seite gilt die Eingabe **pro Seite** (eine Zahl).
- Bei „bis kurz vor Muskelversagen“-Sätzen den Hinweis „1–2 Wdh. im Tank lassen“ anzeigen.

**Pausen:** Countdown mit Vorschau der nächsten Übung, Buttons „+15 s“ und „Überspringen“.

**Hantel-Setup-Schritt:** Wenn sich vor einem Block das benötigte Hantelgewicht ändert, kommt automatisch ein Setup-Schritt (zählt als Pause, 45 s, überspringbar), zum Beispiel:
„Beide Hanteln: 10,6 kg — pro Seite 2,5 kg“ oder „Eine Hantel: 15,6 kg — pro Seite 2,5 + 2,5 kg“. Innerhalb eines Blocks wird nie umgebaut (der Plan ist so gebaut, Abschnitt 8).

**Töne** (Web Audio, kurz und angenehm, nicht schrill):
- 3-2-1: kurze Pieptöne in den letzten 3 Sekunden jedes Countdowns, am Ende ein längerer Ton
- Seitenwechsel: Doppelpiep
- Workout fertig: kleine aufsteigende Tonfolge
- Optional **Tempo-Klicks** (Standard aus): leises Ticken pro Sekunde bei Tempo-Stufen
- `AudioContext` beim Tippen auf „Start“ entsperren (iOS) und nach Rückkehr aus dem Hintergrund `resume()` aufrufen. Wenn verfügbar, `navigator.audioSession.type` so setzen, dass **meine Musik (z. B. Spotify) weiterläuft** und die Pieptöne darüber liegen. Bitte auf dem iPhone testen.
- Vibration nur, wo `navigator.vibrate` existiert (auf dem iPhone nicht, das ist okay).

**Robustheit:**
- Timer **zeitstempelbasiert** (`Date.now()`/`performance.now()`), nicht durch Mitzählen von Intervallen. Nach Bildschirmsperre oder App-Wechsel stimmt die Zeit trotzdem.
- **Screen Wake Lock** (`navigator.wakeLock`) während des Workouts, bei `visibilitychange` erneut anfordern. Falls nicht verfügbar, einen Hinweis zeigen.
- Den Zustand des laufenden Workouts in `localStorage` speichern. Nach einem Neuladen bietet die App an: „Workout fortsetzen?“.
- **Wann ein Workout zählt:** wenn alle Blöcke abgeschlossen sind **oder** bei vorzeitigem „Beenden“ mindestens 75 % der geplanten Arbeitsschritte erledigt wurden. Sonst wird es als abgebrochen gespeichert (zählt nicht für die Serie).

**Abschluss-Screen:**
- Konfetti, Dauer, erledigte Sätze, Gesamt-Wiederholungen, bewegte kg, verdiente XP (hochzählend), neue Serie (Flamme animiert).
- **Stufen-Aufstiege** groß feiern („Liegestütze: Stufe 3 freigeschaltet — Füße erhöht!“).
- **Feedback zu zeitbasierten Übungen und Zirkeln:** je Übung drei Buttons „Zu leicht“, „Passt“, „Zu schwer“ (Abschnitt 10).
- Neue Abzeichen als Modal.
- Session in Firestore speichern, danach Statistiken aktualisieren.

---

## 7. Hanteln und Gewichtsrechner

Allgemeiner Algorithmus in `logic/plates.js`, **nichts hart codieren**, alles aus den Einstellungen:
- Eingaben: `barWeight` (kg pro leerer Stange), Scheibenbestand `{2.5: 4, 1.2: 4}`, `maxPlatesPerSide`.
- **Paar-Gewichte** (zwei Hanteln gleichzeitig, identisch beladen): alle Gewichte, bei denen beide Hanteln gleich beladen sind und jede Hantel auf beiden Seiten gleich viel trägt, ohne den Bestand zu überschreiten.
- **Einzel-Gewichte** (eine Hantel, z. B. Goblet-Kniebeuge, einarmiges Rudern): eine Hantel mit dem gesamten Bestand, beide Seiten gleich beladen.
- Werte, die weniger als 0,3 kg auseinanderliegen, zu einem zusammenfassen (exakt symmetrische Beladung bevorzugen).
- Für jede Stufe die **Scheiben pro Seite** zurückgeben (z. B. `[2.5, 1.2]`).
- Anzeige im deutschen Format: „10,6 kg“.

**Erwartete Ergebnisse mit den Standardwerten** (Stange 5,6 kg, 4× 2,5, 4× 1,2, max. 4 pro Seite), gleichzeitig Testfälle:
- Paar-Stufen **G0–G3**: 5,6 · 8,0 · 10,6 · 13,0 kg (pro Seite: — · 1,2 · 2,5 · 2,5+1,2)
- Einzel-Stufen **E0–E6**: 5,6 · 8,0 · 10,6 · 13,0 · 15,6 · 18,0 · 20,4 kg (pro Seite: — · 1,2 · 2,5 · 2,5+1,2 · 2,5+2,5 · 2,5+2,5+1,2 · 2,5+2,5+1,2+1,2)

Übungsstufen verweisen auf **Stufen-Indizes** (G0…, E0…), nicht auf feste kg. Ändere ich die Einstellungen, passen sich die Gewichte an. Fallen Stufen weg (z. B. bei weniger Scheiben pro Seite), wird auf die höchste verfügbare Stufe begrenzt.

**Haushaltsgewichte** sind eigene Lastarten ohne Hantel: „Wasserflaschen 0,5 l“, „Wasserflaschen 1,5 l“, „Rucksack (mit Büchern/Wasserflaschen gefüllt)“.

**Zirkel-Gewicht:** Im Samstags-Zirkel nutzen alle Hantelübungen **ein gemeinsames Paar-Gewicht** mit eigener Stufe (`zirkel_gewicht`, Start G1), damit nicht umgebaut werden muss.

---

## 8. Trainingsprogramm

### 8.1 Wochenstruktur (Woche beginnt Montag)

| Tag | Workout | Fokus | Dauer ca. |
|---|---|---|---|
| Mo | **Push** | Brust, Schultern, Trizeps | 19 Min |
| Di | **Beine & Po** | Oberschenkel, Po, Waden | 19 Min |
| Mi | **Mobility & Core** (Erholung) | Beweglichkeit, Rumpf | 14 Min |
| Do | **Pull & Arme** | Rücken, hintere Schulter, Bizeps | 19 Min |
| Fr | **Beine & Rumpf** | Beine einbeinig, Rumpf | 20 Min |
| Sa | **Oberkörper-Pump** (Zirkel) | ganzer Oberkörper | 19 Min |
| So | **Sonntags-Session** (lang) | Ganzkörper | 40–45 Min |

Jeder Tag zählt für die Serie, auch der Mobility-Tag.

### 8.2 Phasen (12-Wochen-Zyklus, danach neuer Zyklus mit gleichen Phasen; die Stufen bleiben erhalten)

| Wochen | Phase | Regeln (automatisch auf die Basis-Workouts angewendet) |
|---|---|---|
| 1–4 | **Fundament** | Basis wie unten. **Woche 1 (nur Zyklus 1) = Einstiegswoche:** alle Pausen +15 s, Hinweis „Technik vor Tempo“, keine Sätze bis kurz vor Muskelversagen. |
| 5–8 | **Aufbau** | Block A von Mo/Di/Do/Fr/So **+1 Runde**. Der **letzte Satz von Block A** ist „bis kurz vor Muskelversagen (1–2 Wdh. Reserve)“. |
| 9–12 | **Intensität** | Wie Aufbau, zusätzlich alle Pausen **−15 s** (mindestens 30 s) und Hinweis „3 s absenken“ bei allen Wiederholungsübungen ohne Tempo-Stufe. |
| 4, 8, 12 | **Leichte Woche** (überschreibt) | Jeder Block **−1 Runde** (mindestens 1, Block A mindestens 2), keine Sätze bis zum Muskelversagen. Hinweis: „Erholung = Wachstum. Diese Woche etwas lockerer.“ |

Woche und Zyklus aus `programStart` berechnen: `weekIndex = floor((heute − programStart) / 7) + 1`, `weekInCycle = ((weekIndex − 1) % 12) + 1`.

### 8.3 Notation
- **Supersatz ×3** = 3 Runden, in jeder Runde A1 → kurze Pause → A2 → Rundenpause.
- **Zirkel ×2** = alle Übungen nacheinander, dann Rundenpause.
- „30 s / 60 s“ = Pause zwischen den Übungen / Pause nach der Runde.
- Zeitangaben ohne Pause beim Aufwärmen: 10 s Übergang mit Vorschau.
- `(Stufe)` = Ziel, Variante und Gewicht kommen aus der aktuellen Stufe der Übung (Abschnitt 9).

### 8.4 Workouts

**Mo – Push**
- Aufwärmen: Armkreisen 30 s · Hampelmänner 45 s · Inchworm 45 s · Katze-Kuh 30 s
- **A** Supersatz ×3: `liegestuetze` (Stufe) ↔ `schulterdruecken` (Stufe) · 30 s / 60 s
- **B** Supersatz ×2: `bodendruecken` (Stufe) ↔ `stuhl_dips` (Stufe) · 30 s / 60 s
- **C** Gerade Sätze ×2: `seitheben` (Stufe) · Pause 45 s
- Cool-down: Brustdehnung an der Wand 30 s/Seite

**Di – Beine & Po**
- Aufwärmen: Hampelmänner 45 s · Kniebeugen ohne Gewicht 45 s · Hüftkreisen 30 s · Ausfallschritte im Wechsel 45 s
- **A** Gerade Sätze ×3: `goblet_squat` (Stufe) · Pause 60 s
- **B** Supersatz ×3: `rdl` (Stufe) ↔ `hip_thrust` (Stufe) · 30 s / 60 s
- **C** Zirkel ×2: `wadenheben` (Stufe) · `wandsitzen` (Stufe) · `dead_bug` (Stufe) · 15 s / 45 s
- Cool-down: Hüftbeuger-Dehnung kniend 30 s/Seite

**Mi – Mobility & Core** (alles zeitbasiert, keine Eingaben, keine Progression, 10 s Übergänge)
- Katze-Kuh 45 s · Weltbeste Dehnung 45 s/Seite · 90/90-Hüftwechsel 60 s · Hüftbeuger-Dehnung kniend 45 s/Seite · Open Book 45 s/Seite · Tiefe Hocke halten 45 s · Beinrückseiten-Dehnung 45 s/Seite · Bird Dog 45 s · `dead_bug` 40 s · `seitstuetz` (aktuelle Stufe) pro Seite · Kindhaltung 60 s
- Ruhige Gestaltung (z. B. sanftere Farben im Player, Hinweis „Ruhig atmen“).

**Do – Pull & Arme**
- Aufwärmen: Armkreisen 30 s · Hampelmänner 45 s · Katze-Kuh 30 s · Superman-Halten 30 s
- **A** Gerade Sätze ×3: `rudern_einarmig` (Stufe, pro Seite) · Pause 45 s
- **B** Supersatz ×3: `pullover` (Stufe) ↔ `ytw` (Stufe) · 30 s / 45 s
- **C** Supersatz ×2: `bizeps_curls` (Stufe) ↔ `hollow` (Stufe) · 30 s / 45 s
- Cool-down: Kindhaltung 45 s · Brustdehnung an der Wand 30 s/Seite

**Fr – Beine & Rumpf**
- Aufwärmen: wie Dienstag
- **A** Gerade Sätze ×3: `bulgarian` (Stufe, pro Seite) · Pause 45 s
- **B** Supersatz ×2: `sumo_squat` (Stufe) ↔ `einbein_kreuzheben` (Stufe, pro Seite) · 30 s / 60 s
- **C** Zirkel ×2: `hollow` (Stufe) · `plank_tippen` (Stufe) · `reverse_crunch` (Stufe) · `seitstuetz` (Stufe, pro Seite) · 15 s / 45 s
- Cool-down: Hüftbeuger-Dehnung kniend 30 s/Seite

**Sa – Oberkörper-Pump** (Zirkel, Hantelübungen mit **Zirkel-Gewicht**)
- Aufwärmen: Armkreisen 30 s · Hampelmänner 45 s · Inchworm 45 s
- **Zirkel ×3**, je **40 s Arbeit / 20 s Pause**, 60 s nach jeder Runde:
  `enge_liegestuetze` (Stufe) · `rudern_vorgebeugt` (Zirkel-Gewicht) · `pike_liegestuetze` (Stufe) · `bizeps_curls` (Zirkel-Gewicht) · `trizeps_ueberkopf` (eine Hantel des Paares, beidhändig)
- Keine Eingaben im Zirkel, am Ende Feedback (zu leicht/passt/zu schwer) je Übung und für das Zirkel-Gewicht.
- Cool-down: Brustdehnung an der Wand 30 s/Seite

**So – Sonntags-Session** (Ganzkörper, ca. 40–45 Min)
- Aufwärmen (~4 Min): Hampelmänner 60 s · Inchworm 45 s · Weltbeste Dehnung 30 s/Seite · Kniebeugen ohne Gewicht 45 s · Armkreisen 30 s
- **A** Supersatz ×3: `goblet_squat` ↔ `liegestuetze` · 30 s / 60 s
- **B** Supersatz ×2: `rudern_einarmig` (pro Seite) ↔ `rueckwaerts_ausfall` (pro Seite) · 30 s / 60 s
- **C** Supersatz ×3: `schulterdruecken` ↔ `hip_thrust` · 30 s / 60 s
- **D** Supersatz ×2: `bizeps_curls` ↔ `stuhl_dips` · 30 s / 45 s
- **E** Zirkel ×2: `mountain_climbers` 30 s · `hollow` (Stufe) · `seitstuetz` (Stufe, pro Seite) · 15 s / 45 s
- Cool-down (~3 Min): Kindhaltung 60 s · Hüftbeuger-Dehnung kniend 30 s/Seite · Brustdehnung an der Wand 30 s/Seite
- Besonderer Look (z. B. „Sonntags-Session“-Badge auf der Karte) und doppelte XP.

**Rettungsring-Workout (8 Min, jederzeit wählbar)**
- Zirkel ×2, 40 s / 20 s: Kniebeugen ohne Gewicht · Liegestütze (Standard) · Rückwärts-Ausfallschritte (Körpergewicht) · Plank mit Schulter-Tippen
- Feste Varianten, keine Progression. Zählt voll für die Serie, gibt halbe XP.

**Hinweis zum Hantel-Setup:** Der Plan ist so gebaut, dass **innerhalb eines Blocks** höchstens eine Hantelübung vorkommt bzw. alle Hantelübungen dasselbe Gewicht nutzen. Umgebaut wird nur zwischen Blöcken (Setup-Schritt, Abschnitt 6).

**Dauerschätzung** (automatisch berechnen und anzeigen): Wiederholungssatz ≈ Wdh. × 3 s + 5 s (Tempo-Stufe: × 5 s), pro Seite × 2, plus Pausen, Übergänge und Setup-Schritte.

---

## 9. Übungskatalog

Jede Übung in `data/exercises.js` mit: `id`, `name`, `kategorie`, `typ` (`reps` | `time`), `proSeite` (bool), `ausfuehrung` (3–4 kurze Stichpunkte), `fehler` (1–2 Stichpunkte), `ausruestung`, `animation` (Abschnitt 15), `stufen` (Leiter), `startStufe`.
Jede Stufe hat: `label`, `last` (`kg` | `G<n>` | `E<n>` | `flaschen05` | `flaschen15` | `rucksack`), optional `tempo` (z. B. „3 s absenken“, „2 s halten oben“), `ziel` (`[min, max]` Wdh. oder Sekunden).
**★ = Startstufe.** Bei Hantelstufen gilt: Erreicht die Leiter das höchste verfügbare Gewicht, folgen die angehängten Technik-Stufen.

### Aufwärmen und Mobility (zeitbasiert, ohne Stufen)
| id | Name | Ausführung (kurz) | Animation |
|---|---|---|---|
| `armkreisen` | Armkreisen | Große Kreise, Halbzeit Richtung wechseln | Front: Arme kreisen |
| `hampelmann` | Hampelmänner | Locker springen; **leise Variante:** Step-Jack (ein Bein seitlich tippen, Arme hoch) | Front |
| `inchworm` | Inchworm | Vorbeugen, Hände bis zur Plank nach vorn laufen, zurück, aufrichten | Seite |
| `katze_kuh` | Katze-Kuh | Vierfüßler, Rücken rund ↔ Hohlkreuz mit der Atmung | Seite |
| `kniebeuge_kg` | Kniebeugen ohne Gewicht | Hüftbreit, Hüfte nach hinten, Brust hoch | Seite |
| `hueftkreisen` | Hüftkreisen | Hände in die Hüften, große Kreise | Front |
| `ausfall_wechsel` | Ausfallschritte im Wechsel | Großer Schritt nach vorn, hinteres Knie Richtung Boden | Seite |
| `superman` | Superman-Halten | Bauchlage, Arme und Beine leicht anheben, halten | Seite |
| `weltbeste_dehnung` | Weltbeste Dehnung | Ausfallschritt, Hand innen auf den Boden, anderen Arm zur Decke drehen (pro Seite) | Seite |
| `huefte_9090` | 90/90-Hüftwechsel | Sitzend, beide Knie 90°, Knie von Seite zu Seite kippen | Front |
| `hueftbeuger` | Hüftbeuger-Dehnung kniend | Knie auf Kissen, Hüfte nach vorn schieben, Po anspannen (pro Seite) | Seite |
| `open_book` | Open Book | Seitlage, Knie 90°, oberen Arm wie ein Buch aufklappen (pro Seite) | Draufsicht/Seite |
| `tiefe_hocke` | Tiefe Hocke halten | Tief hocken, Fersen unten, ggf. an der Bettkante festhalten | Seite |
| `beinrueckseite` | Beinrückseiten-Dehnung | Ferse auf Stuhl/Bettkante, Rücken gerade nach vorn neigen (pro Seite) | Seite |
| `brust_wand` | Brustdehnung an der Wand | Unterarm an die Wand, Körper wegdrehen (pro Seite) | Draufsicht/Seite |
| `bird_dog` | Bird Dog | Vierfüßler, gegengleich Arm und Bein strecken, im Wechsel | Seite |
| `kindhaltung` | Kindhaltung | Po auf die Fersen, Arme lang nach vorn, atmen | Seite |

### Push
**`liegestuetze` – Liegestütze** (reps) · Seite: oben gestreckte Arme ↔ unten Brust knapp über dem Boden
- Ausführung: Hände etwas breiter als die Schultern · Körper eine Linie (Po und Bauch fest) · Ellbogen etwa 45° zum Körper · Brust bis knapp über den Boden
- Fehler: durchhängende Hüfte · Ellbogen 90° seitlich abgespreizt
- Stufen: 1 Standard (10–20) · **2★ Tempo, 3 s absenken (8–15)** · 3 Füße erhöht auf Stuhl/Bettkante (8–15) · 4 Füße erhöht + Tempo (8–12) · 5 Archer-Liegestütze, im Wechsel (6–10/Seite) · 6 Archer + Tempo (6–10/Seite)

**`enge_liegestuetze` – Enge Liegestütze** (reps; im Zirkel zeitbasiert)
- Ausführung: Hände schulterbreit oder enger · Ellbogen eng am Körper nach hinten · Körperspannung
- Fehler: Ellbogen gehen nach außen
- Stufen: **1★ Eng (8–15)** · 2 Diamant, Daumen und Zeigefinger bilden eine Raute (8–15) · 3 Diamant + Tempo (8–12) · 4 Diamant, Füße erhöht (8–12)

**`stuhl_dips` – Stuhl-Dips** (reps) · Seite: Hände auf der Stuhlkante hinter dem Körper
- Ausführung: **Stuhl gegen die Wand stellen** (oder Bettkante) · Schultern weg von den Ohren · absenken, bis die Oberarme etwa waagerecht sind · hochdrücken
- Fehler: zu tief (Schulterstress) · Schultern hochgezogen
- Stufen: 1 Knie gebeugt (10–20) · **2★ Beine gestreckt (10–15)** · 3 Füße erhöht auf zweitem Stuhl/Bett (10–15) · 4 Füße erhöht + Tempo (8–12) · 5 Füße erhöht + Rucksack auf den Oberschenkeln (8–12)

**`pike_liegestuetze` – Pike-Liegestütze** (reps; im Zirkel zeitbasiert) · Seite: umgekehrtes V, Kopf Richtung Boden vor den Händen
- Ausführung: Po hoch, Körper wie ein umgekehrtes V · Kopf zwischen den Händen Richtung Boden · Ellbogen nach hinten
- Fehler: Rücken rund, Hüfte zu tief
- Stufen: **1★ Pike (6–12)** · 2 Pike + Tempo (6–12) · 3 Füße auf Bettkante (6–12) · 4 Füße erhöht + Tempo (6–10)

**`schulterdruecken` – Kurzhantel-Schulterdrücken** (reps, Paar) · Front: sitzend auf Stuhl, Hanteln von Schulterhöhe nach oben
- Ausführung: aufrecht sitzen, Bauch fest · Hanteln auf Schulterhöhe, Handflächen nach vorn · gerade nach oben drücken, kontrolliert absenken
- Fehler: Hohlkreuz · Ellbogen weit hinter dem Körper
- Stufen: **G0★** · G1 · G2 · G3 (je 8–12) · dann G3 + Tempo 3 s · G3 + 1 s Pause unten

**`bodendruecken` – Kurzhantel-Bodendrücken (Floor Press)** (reps, Paar) · Seite: Rückenlage, Knie gebeugt
- Ausführung: Rückenlage, Füße aufgestellt · Oberarme 45° zum Körper · Ellbogen leicht auf den Boden, hochdrücken
- Fehler: Ellbogen knallen auf den Boden · Handgelenke abgeknickt
- Stufen: G0 · G1 · **G2★** · G3 (je 8–12) · dann G3 + 2 s Pause unten · G3 + Tempo 4 s

**`seitheben` – Seitheben** (reps, Paar) · Front: Arme seitlich bis Schulterhöhe
- Ausführung: leicht gebeugte Ellbogen · bis Schulterhöhe anheben · langsam absenken
- Fehler: Schwung aus dem Oberkörper · Schultern zu den Ohren
- Stufen: 0 Wasserflaschen 1,5 l (12–20) · **1★ G0 (8–15)** · 2 G0 + Tempo 3 s (10–15) · 3 G1 (8–12) · 4 G1 + Tempo (8–12)

**`trizeps_ueberkopf` – Überkopf-Trizepsstrecken** (reps, Einzel; im Zirkel eine Hantel des Paares)
- Ausführung: sitzend, eine Hantel beidhändig über dem Kopf · Oberarme nah am Kopf · nur Unterarme hinter den Kopf absenken und strecken
- Fehler: Ellbogen gehen weit auseinander · Hohlkreuz
- Stufen: E0 · **E1★** · E2 · E3 · E4 (je 10–15) · dann E4 + Tempo

### Pull
**`rudern_einarmig` – Einarmiges Kurzhantelrudern** (reps, Einzel, pro Seite) · Seite: Hand und Knie auf der Bettkante
- Ausführung: Hand und gleichseitiges Knie auf Bettkante oder Stuhl · Rücken gerade · Hantel Richtung Hüfte ziehen, Ellbogen nah am Körper · unten lang werden lassen
- Fehler: Oberkörper dreht auf · Ziehen nur aus dem Arm
- Stufen: E0 · E1 · **E2★** · E3 · E4 · E5 · E6 (je 8–12) · dann E6 + 2 s oben halten · E6 + Tempo 3 s

**`rudern_vorgebeugt` – Vorgebeugtes Rudern beidarmig** (nur im Zirkel, Zirkel-Gewicht)
- Ausführung: Hüftbreit stehen, Oberkörper etwa 45° nach vorn, Rücken gerade · beide Hanteln zum Bauch ziehen, Schulterblätter zusammen
- Fehler: runder Rücken · Aufrichten beim Ziehen

**`pullover` – Kurzhantel-Pullover** (reps, Einzel) · Seite: Rückenlage, Hantel beidhändig über der Brust → hinter den Kopf
- Ausführung: Rückenlage, Knie gebeugt · Hantel beidhändig mit leicht gebeugten Armen · in einem Bogen hinter den Kopf, zurück über die Brust
- Fehler: Arme beugen und strecken (wird zur Trizepsübung) · Hohlkreuz
- Stufen: E0 · **E1★** · E2 · E3 · E4 (je 10–15) · dann E4 + Tempo

**`ytw` – Bauchlage Y-T-W** (time 40 s; alle ~13 s Buchstabe wechseln, mit leisem Piep)
- Ausführung: Bauchlage, Stirn auf einem Handtuch · Arme als Y, T und W anheben · Schulterblätter nach hinten-unten
- Fehler: Kopf in den Nacken · Schwung
- Stufen: **1★ ohne Gewicht** · 2 mit 2 s Halten oben · 3 mit 0,5-l-Flaschen · 4 mit 1,5-l-Flaschen

**`bizeps_curls` – Bizeps-Curls** (reps, Paar; im Zirkel Zirkel-Gewicht)
- Ausführung: stehend, Ellbogen fest am Körper · hochrollen, oben kurz anspannen · langsam ablassen
- Fehler: Schwung aus dem Rücken · Ellbogen wandern nach vorn
- Stufen: G0 · **G1★** · G2 · G3 (je 8–12) · dann G3 + Tempo 3 s · G3 + 2 s oben halten

**`zirkel_gewicht` – Zirkel-Gewicht** (keine Übung, nur Gewichtsstufe für Samstag): G0 · **G1★** · G2 · G3

### Beine
**`goblet_squat` – Goblet-Kniebeuge** (reps, Einzel) · Seite: Hantel senkrecht vor der Brust
- Ausführung: Hantel senkrecht an der Brust halten · Füße etwas breiter als die Hüfte · tief runter, Knie in Richtung der Zehen · Brust aufrecht
- Fehler: Fersen heben ab · Knie fallen nach innen
- Stufen: 0 ohne Gewicht + Tempo 3 s (15–25) · **1★ E0 + Tempo 3 s (12–20)** · 2 E1 + Tempo (12–20) · 3 E2 + Tempo (12–20) · 4 E3 (10–15) · 5 E4 (10–15) · 6 E5 (10–15) · 7 E6 (10–15) · 8 E6 + 2 s Pause unten (10–15)
- *Hinweis an mich:* langsames Absenken statt schwerem Gewicht, das passt zu meinen Beinen.

**`bulgarian` – Bulgarische Kniebeuge** (reps, pro Seite) · Seite: hinterer Fuß auf der Bettkante
- Ausführung: hinterer Fußrücken auf Bettkante oder Stuhl · vorderer Fuß weit genug vorn · gerade nach unten sinken, bis das vordere Knie etwa 90° hat · über die vordere Ferse hochdrücken
- Fehler: vorderes Knie knickt nach innen · zu kurzer Stand
- Stufen: 1 Split Squat, beide Füße am Boden (10–15) · **2★ Bulgarian ohne Gewicht (8–15)** · 3 Bulgarian + Tempo 3 s (8–12) · 4 G0 Hanteln seitlich (8–12) · 5 G1 · 6 G2 · 7 G3 · 8 G3 + Tempo

**`rdl` – Rumänisches Kreuzheben** (reps, Paar) · Seite: Hüfte nach hinten, Hanteln vor den Beinen
- Ausführung: Knie leicht gebeugt · Hüfte weit nach hinten schieben, Rücken gerade · Hanteln nah an den Beinen bis unter die Knie · Po anspannen, aufrichten
- Fehler: runder Rücken · Kniebeuge statt Hüftbeuge
- Stufen: G0 · **G1★** · G2 · G3 (je 10–15) · dann G3 + Tempo 3 s · G3 + 2 s Pause unten

**`hip_thrust` – Hip Thrust** (reps) · Seite: Schultern auf der Bettkante
- Ausführung: Schulterblätter an der Bettkante oder am Sofa, Füße aufgestellt · Hüfte hochdrücken, bis der Körper eine Linie bildet · oben Po fest anspannen
- Fehler: Hohlkreuz statt Hüftstreckung · Füße zu weit weg
- Stufen: 1 Glute Bridge am Boden (15–25) · **2★ Hip Thrust (12–20)** · 3 + 2 s oben halten (12–20) · 4 einbeinig (8–15/Seite) · 5 einbeinig + 2 s halten (8–15/Seite) · 6 einbeinig + Rucksack auf der Hüfte (8–12/Seite)

**`wadenheben` – Wadenheben** (reps) · Seite: Fußballen auf einer Stufe oder einem dicken Buch
- Ausführung: Fußballen auf Stufe oder Buch, Hand an der Wand · Ferse tief absenken · ganz hoch auf die Zehen
- Fehler: Wippen statt voller Bewegung
- Stufen: 1 beidbeinig (15–25) · **2★ einbeinig (12–20/Seite)** · 3 einbeinig + 2 s oben halten · 4 einbeinig + Rucksack

**`wandsitzen` – Wandsitzen** (time) · Seite: Rücken an der Wand, Oberschenkel waagerecht
- Stufen: 1 30 s · **2★ 45 s** · 3 60 s · 4 75 s · 5 60 s + Rucksack auf den Oberschenkeln

**`rueckwaerts_ausfall` – Rückwärts-Ausfallschritte** (reps, pro Seite)
- Ausführung: großer Schritt nach hinten · hinteres Knie Richtung Boden · über das vordere Bein zurück
- Fehler: Oberkörper kippt nach vorn
- Stufen: **1★ ohne Gewicht (10–15)** · 2 + Tempo 3 s (10–15) · 3 mit Rucksack (10–15) · 4 Defizit, vorderer Fuß auf einem Buch, + Rucksack (8–12)

**`sumo_squat` – Sumo-Kniebeuge** (reps, Einzel) · Front: Hantel hängt zwischen den Beinen
- Ausführung: weiter Stand, Zehen nach außen · Hantel hängt mit gestreckten Armen · tief runter, Knie nach außen drücken
- Fehler: Knie fallen nach innen · runder Rücken
- Stufen: E0 · **E1★** · E2 · E3 · E4 · E5 · E6 (je 12–20) · dann E6 + Tempo

**`einbein_kreuzheben` – Einbeiniges Kreuzheben** (reps, pro Seite)
- Ausführung: auf einem Bein, Knie leicht gebeugt · Oberkörper nach vorn, freies Bein nach hinten (eine Linie) · Hüfte bleibt gerade
- Fehler: Hüfte dreht auf · runder Rücken
- Stufen: 1 Hand an der Wand (8–12) · **2★ frei (8–12)** · 3 frei + Tempo 3 s (8–12) · 4 mit gefülltem Rucksack in der gegenüberliegenden Hand (8–12)

### Core
**`plank_tippen` – Plank mit Schulter-Tippen** (time) · Stufen: **1★ Füße breit 40 s** · 2 Füße eng 40 s · 3 Füße eng, langsam 45 s · 4 Plank Reach (Arm weit nach vorn strecken) 45 s
**`seitstuetz` – Seitstütz** (time, pro Seite) · Stufen: 1 auf den Knien 30 s · **2★ Standard 30 s** · 3 Standard 45 s · 4 mit Hüftheben 30 s · 5 oberes Bein angehoben 30 s
**`hollow` – Hollow Body Hold** (time) · Rückenlage, unterer Rücken auf dem Boden · Stufen: 1 Knie angezogen 30 s · **2★ Beine gestreckt, schräg hoch 30 s** · 3 voll (Arme über Kopf, Beine tief) 30 s · 4 voll 40 s · 5 Hollow Rocks 30 s
**`reverse_crunch` – Reverse Crunch** (reps) · Stufen: **1★ Reverse Crunch (10–15)** · 2 + Tempo (10–15) · 3 Beinheben gestreckt (10–15) · 4 Beinheben + Hüfte oben abheben (8–12)
**`dead_bug` – Dead Bug** (time) · Stufen: **1★ Standard 40 s** · 2 langsam (3 s pro Seite) 40 s · 3 mit 1,5-l-Flasche in den Händen 40 s
**`mountain_climbers` – Bergsteiger** (time, 30 s) · **leise Variante:** langsam, ohne Springen

Alle Core-Übungen bekommen ebenfalls Ausführung, Fehler und Animation.

---

## 10. Progression (automatische Steigerung)

**Wiederholungsübungen (Doppelprogression):**
- Erreiche ich in einer Einheit in **allen** Sätzen einer Übung die **Obergrenze** des Zielbereichs, steigt die Übung **ab der nächsten Einheit eine Stufe auf**. Das wird auf dem Abschluss-Screen gefeiert.
- Liegt der **erste Satz** in **zwei Einheiten hintereinander** unter der Untergrenze, schlägt die App vor: „Eine Stufe zurück?“ (Ja/Nein, nicht automatisch).
- Es zählen die Einheiten **dieser Übung**, egal an welchem Tag.

**Zeitbasierte Übungen und Zirkel:** Feedback am Ende:
- „Zu leicht“ → nächste Stufe
- „Passt“ → bleibt
- „Zu schwer“ zweimal hintereinander → Vorschlag „Eine Stufe zurück?“

**Manuell:** Jede Stufe ist in der Bibliothek und in der Workout-Vorschau änderbar.

Keine Progression im Mobility-Workout und im Rettungsring. Pro Übung wird ein kleiner Verlauf gespeichert (letzte Ergebnisse für „Letztes Mal“ und für die Regel „zwei Einheiten hintereinander“).

---

## 11. Serie (Streak) und Wochen-Joker

Reine Logik in `logic/streak.js`, berechnet aus den abgeschlossenen Sessions (lokale Datums-IDs `YYYY-MM-DD`, Zeitzone aus den Einstellungen, Standard `Europe/Berlin`):
- Ein Tag ist **erledigt**, wenn mindestens eine Session mit `completed: true` an diesem Datum existiert (auch Mobility oder Rettungsring).
- **Pro ISO-Woche (Mo–So) gibt es genau 1 Joker.** Wird ein Tag verpasst und der Joker dieser Woche ist noch frei, wird er **automatisch** eingesetzt: Der Tag gilt als „Joker-Tag“ und die Serie läuft weiter (der Joker-Tag selbst zählt nicht als Trainingstag, unterbricht aber nichts).
- Ist der Joker der Woche schon verbraucht, **reißt die Serie**.
- **Heute** ist bis Mitternacht „offen“ und bricht die Serie nicht.
- Tage vor dem ersten Workout zählen nicht.
- `currentStreak` = Trainingstage der laufenden Serie. `longestStreak` merken.
- Nach jedem Workout und beim App-Start werden `stats.currentStreak`, `stats.longestStreak`, `stats.lastWorkoutDate` und `stats.jokerUsedThisWeek` (bool) im Profil aktualisiert. Die GitHub Action liest diese Werte für die Erinnerungstexte.

**Tests (Pflicht):** u. a. ein verpasster Tag mit freiem Joker → Serie läuft · zwei verpasste Tage in derselben Woche → Serie reißt · verpasster Sonntag und verpasster Montag (verschiedene Wochen) → beide durch Joker gedeckt · heute noch offen → Serie intakt · Zeitumstellung (März/Oktober).

---

## 12. Spiel-Gefühl (XP, Level, Abzeichen)

**XP:**
- Normales Workout: 100 · Mobility: 60 · Sonntag: 200 · Rettungsring: 50 · Bonus-Workout am selben Tag: 50
- Serien-Bonus: + 5 × min(Serie, 20)
- Stufen-Aufstieg: +25 pro Übung
- Abzeichen: +50

**Level:** Für Level n → n+1 braucht man `200 + 50 × (n − 1)` XP. Titel: 1–4 „Einsteiger“ · 5–9 „Durchstarter“ · 10–14 „Athlet“ · 15–19 „Maschine“ · 20–29 „Biest“ · 30+ „Legende“. Level-up mit Animation feiern.

**Abzeichen** (`data/badges.js`, jeweils Icon/Emoji, Name, Beschreibung, Bedingung):
Erster Schritt (1. Workout) · Dreierpack (3 Tage Serie) · Wochenheld (7) · Zwei Wochen stark (14) · Monatsmaschine (30) · 50er-Club · 100 Tage · Jahresheld (365) · Perfekte Woche (7/7 ohne Joker) · Sonntagskind (5 Sonntags-Sessions) · Aufsteiger (erste Stufe hoch) · Leiterkletterer (10 Stufen-Aufstiege) · 1000 Liegestütze (alle Varianten zusammen) · 10 Tonnen (10.000 kg bewegt, Gewicht × Wdh.) · Frühaufsteher (Workout vor 8 Uhr beendet) · Nachteule (nach 22 Uhr) · Comeback (nach gerissener Serie wieder 7 Tage) · Rettungsring (Rettungsring-Workout genutzt) · Zyklus geschafft (12 Wochen seit Start)

**Motivationstexte:** kurze, wechselnde Sprüche für Start, Pausen und Abschluss, z. B. „Kurz und knackig — los geht's.“ · „Halbzeit. Du ziehst das durch.“ · „Erledigt. Dein zukünftiges Ich sagt danke.“ · „Die Serie lebt! 🔥“. Mindestens 30 verschiedene, nie kitschig.

---

## 13. Statistiken und Grafiken

Siehe 5.4. Zusätzlich:
- Alle Diagramme als eigene, responsive SVGs mit sanfter Einblend-Animation, Tooltips beim Antippen und Achsenbeschriftung auf Deutsch.
- Kalender-Heatmap: Wochen als Spalten (Mo oben), Monatslabels.
- Keine Kalorien, keine Kalorien-Schätzungen, nirgends.

---

## 14. Tipps

`data/tips.js` mit mindestens **40 kurzen Tipps** (1–2 Sätze, Kategorie-Icon), deterministisch nach Datum rotierend:
- **Essen zum Zunehmen, ohne Zählen** (~40 %): z. B. „Eiweiß in jede Mahlzeit: Quark, Eier, Joghurt, Hähnchen, Linsen.“ · „Schnelle Extras: Erdnussbutter aufs Brot, Nüsse als Snack.“ · „Ein Shake aus Milch, Banane, Haferflocken und Erdnussbutter ist ein einfacher Bonus.“ · „Lieber 3 Mahlzeiten + 2 Snacks als zu wenig.“ · „Nach dem Training etwas essen, das hilft der Regeneration.“
- **Training** (~30 %): Technik vor Gewicht, Progression, langsames Absenken wirkt, Muskelkater ist kein Muss.
- **Erholung** (~20 %): Schlaf 7–9 Stunden, trinken, leichte Tage.
- **Motivation** (~10 %): kleine Schritte, 8 Minuten zählen auch, Gewohnheiten an feste Uhrzeiten koppeln.
- Keine Nahrungsergänzungs- oder Diät-Empfehlungen, keine medizinischen Aussagen.

---

## 15. Animationen der Übungen (SVG-Strichfigur)

Baue eine kleine Engine `anim/figure.js`:
- **Figur:** 2D-Strichfigur mit runden Linienenden (`stroke-linecap: round`, Strichstärke ~8 bei `viewBox="0 0 200 200"`), Kopf als Kreis. Gelenke: Hals, Schultern, Ellbogen, Hände, Hüfte, Knie, Füße.
- **Ansichten:** `side` (Seitenansicht: nahes Bein und naher Arm in voller Farbe, ferne Gliedmaßen heller) und `front` (symmetrisch).
- **Posen über Gelenkwinkel** (Vorwärtskinematik, Wurzel = Hüfte mit Position), damit die Gliedmaßen immer gleich lang bleiben.
- **Keyframes je Übung** in `anim/poses.js` (meist 2–3 Posen) mit Dauer pro Abschnitt. Weiche Interpolation (ease-in-out), Endlosschleife. Bei Tempo-Stufen läuft die Abwärtsphase entsprechend langsamer.
- **Requisiten:** Bodenlinie, Stuhl, Bettkante (Rechteck mit Rundung), Wand, Kurzhantel (Griff + Scheiben in Akzentfarbe), Wasserflasche, Rucksack. Requisiten können an Gelenken hängen (Hantel in der Hand).
- Farben: Figur dunkel (`#111827`), Hanteln im Akzentverlauf, Boden hellgrau. Dezent, sauber, „cool“, nicht verspielt.
- Für jede Übung aus Abschnitt 9 eine passende Animation (Ansicht und Bewegung wie dort angegeben). Pro-Seite-Übungen zeigen eine Seite.
- **Kontrollseite:** Unter `#/dev/animationen` alle Animationen in einem Raster anzeigen, damit ich und du sie prüfen können. Prüfe jede Animation selbst mit Screenshots im Browser und korrigiere unnatürliche Posen (Knie knickt falsch, Arme durch den Boden usw.).

---

## 16. Datenmodell (Firestore)

```
users/{uid}                                  ← Profil (ein Dokument)
  displayName: string
  createdAt: timestamp
  updatedAt: timestamp
  programStart: "YYYY-MM-DD"
  onboardingDone: bool
  settings: {
    barWeight: number, plates: { "2.5": 4, "1.2": 4 }, maxPlatesPerSide: number,
    reminderFirst: "HH:MM", reminderSecond: "HH:MM", remindersEnabled: bool,
    timezone: "Europe/Berlin", sound: bool, tempoClicks: bool, quietMode: bool
  }
  stats: {
    xp: number, level: number, currentStreak: number, longestStreak: number,
    lastWorkoutDate: "YYYY-MM-DD", jokerUsedThisWeek: bool,
    totalWorkouts: number, totalMinutes: number, totalPushups: number, totalKg: number,
    levelUpsTotal: number, sundaySessions: number
  }
  levels: { <exerciseId>: number }           ← aktuelle Stufe je Übung
  exerciseHistory: { <exerciseId>: [ {date, level, reps:[..] | feedback} ] }  ← max. 5 Einträge je Übung
  badges: { <badgeId>: timestamp }

users/{uid}/sessions/{autoId}
  date: "YYYY-MM-DD", workoutId: string, kind: "normal"|"mobility"|"sunday"|"rescue"|"bonus",
  startedAt: timestamp, finishedAt: timestamp, durationSec: number, completed: bool,
  sets: [ { exerciseId, block, round, side?, level, load?, weightKg?, target, reps?, seconds? } ],
  feedback: { <exerciseId>: "easy"|"ok"|"hard" },
  xpEarned: number, levelUps: [exerciseId]

users/{uid}/bodyweight/{YYYY-MM-DD}
  date: "YYYY-MM-DD", kg: number, createdAt: timestamp

users/{uid}/fcmTokens/{sha256(token)}
  token: string, platform: string, userAgent: string, createdAt: timestamp, lastSeen: timestamp

notifyState/{uid}                            ← NUR Server (Admin SDK), Clients haben keinen Zugriff
  lastFirst: "YYYY-MM-DD", lastSecond: "YYYY-MM-DD"
```

Hinweise: Das Profil per `setDoc(..., { merge: true })` oder `updateDoc` aktualisieren. Sessions für Streak und Diagramme per Datumsbereich abfragen (`where("date", ">=", …)`). Nur so viel laden wie nötig.

---

## 17. Firestore-Sicherheitsregeln (`firestore.rules`)

Jeder eingeloggte Nutzer darf nur **seine eigenen** Daten lesen und schreiben. `notifyState` ist nur für den Server. Übernimm diese Regeln und passe sie an, falls sich Feldnamen ändern (die Feldlisten müssen genau zum Code passen):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() {
      return request.auth != null;
    }
    function isOwner(uid) {
      return signedIn() && request.auth.uid == uid;
    }
    function isDateId(s) {
      return s is string && s.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$');
    }
    function optMap(data, key) {
      return !(key in data) || data[key] is map;
    }

    // ---------- Profil ----------
    match /users/{uid} {
      allow get: if isOwner(uid);
      allow list: if false;
      allow delete: if isOwner(uid);
      allow create, update: if isOwner(uid)
        && request.resource.data.keys().hasOnly([
             'displayName', 'createdAt', 'updatedAt', 'programStart', 'onboardingDone',
             'settings', 'stats', 'levels', 'exerciseHistory', 'badges'
           ])
        && optMap(request.resource.data, 'settings')
        && optMap(request.resource.data, 'stats')
        && optMap(request.resource.data, 'levels')
        && optMap(request.resource.data, 'exerciseHistory')
        && optMap(request.resource.data, 'badges')
        && (!('programStart' in request.resource.data) || isDateId(request.resource.data.programStart))
        && (!('displayName' in request.resource.data)
            || (request.resource.data.displayName is string && request.resource.data.displayName.size() <= 100));

      // ---------- Workouts ----------
      match /sessions/{sessionId} {
        allow read: if isOwner(uid);
        allow delete: if isOwner(uid);
        allow create, update: if isOwner(uid)
          && request.resource.data.keys().hasOnly([
               'date', 'workoutId', 'kind', 'startedAt', 'finishedAt', 'durationSec',
               'completed', 'sets', 'feedback', 'xpEarned', 'levelUps'
             ])
          && isDateId(request.resource.data.date)
          && request.resource.data.workoutId is string
          && request.resource.data.workoutId.size() <= 50
          && request.resource.data.completed is bool
          && request.resource.data.durationSec is number
          && request.resource.data.durationSec >= 0
          && request.resource.data.durationSec <= 14400
          && request.resource.data.sets is list
          && request.resource.data.sets.size() <= 300
          && (!('xpEarned' in request.resource.data)
              || (request.resource.data.xpEarned is number && request.resource.data.xpEarned <= 2000));
      }

      // ---------- Körpergewicht ----------
      match /bodyweight/{dateId} {
        allow read, delete: if isOwner(uid);
        allow create, update: if isOwner(uid)
          && isDateId(dateId)
          && request.resource.data.keys().hasOnly(['date', 'kg', 'createdAt'])
          && request.resource.data.date == dateId
          && request.resource.data.kg is number
          && request.resource.data.kg >= 30
          && request.resource.data.kg <= 250;
      }

      // ---------- Push-Tokens ----------
      match /fcmTokens/{tokenId} {
        allow read, delete: if isOwner(uid);
        allow create, update: if isOwner(uid)
          && request.resource.data.keys().hasOnly(['token', 'platform', 'userAgent', 'createdAt', 'lastSeen'])
          && request.resource.data.token is string
          && request.resource.data.token.size() <= 4096;
      }
    }

    // notifyState/{uid} und alles andere: kein Client-Zugriff.
    // (Die GitHub Action nutzt das Admin SDK und umgeht die Regeln.)
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Teste die Regeln, wenn möglich, mit dem Firebase-Emulator (`firebase emulators:start --only firestore` + `@firebase/rules-unit-testing`) als optionalen Entwickler-Test. Das ist kein Muss für den Betrieb.

---

## 18. Push-Benachrichtigungen (iPhone-WebApp + Mac)

### 18.1 Client
- Funktioniert auf dem iPhone **nur**, wenn die App über Safari → Teilen → **„Zum Home-Bildschirm“** installiert ist (iOS 16.4+). Erkennung über `window.matchMedia('(display-mode: standalone)').matches || navigator.standalone`. Läuft die App nicht installiert, zeigt sie eine bebilderte Kurzanleitung statt des Buttons.
- Die Berechtigung **nur nach Tippen** auf „Benachrichtigungen aktivieren“ anfragen (iOS verlangt eine Nutzeraktion).
- Service Worker `firebase-messaging-sw.js` relativ registrieren: `navigator.serviceWorker.register('./firebase-messaging-sw.js', { scope: './' })`. Die Registrierung an `getToken(messaging, { vapidKey, serviceWorkerRegistration })` übergeben (wichtig für GitHub-Pages-Unterpfade).
- Den Token unter `users/{uid}/fcmTokens/{sha256(token)}` speichern. Bei jedem App-Start `lastSeen` aktualisieren und den Token erneuern, falls er sich geändert hat.
- Im Service Worker: `importScripts` der **compat**-Versionen von `firebase-app` und `firebase-messaging` (gleiche gepinnte Version) sowie `./firebase-config.js`. `onBackgroundMessage` nur nutzen, falls nötig (Nachrichten mit `notification`-Payload zeigt der Browser selbst an). `notificationclick` → App fokussieren bzw. öffnen (`clients.openWindow(<App-URL>)`).
- Erinnerungs-Einstellungen (Zeiten, an/aus) liegen in `users/{uid}.settings`.
- Mac: funktioniert in Safari („Ablage → Zum Dock hinzufügen“, macOS 14+) und in Chrome (Installieren-Symbol).

### 18.2 Server: GitHub Action (kostenlos, ohne Kreditkarte)
`.github/workflows/reminders.yml`:
- Trigger: `schedule` mit `cron: '7,22,37,52 * * * *'` (alle 15 Min, bewusst nicht zur vollen Stunde) + `workflow_dispatch` mit Eingabe `test` (bool), die sofort eine Test-Benachrichtigung an alle meine Tokens schickt.
- Node 22, `npm ci` in `/scripts` (mit Cache), dann `node scripts/send-reminders.mjs`.
- Secret: `FIREBASE_SERVICE_ACCOUNT` (kompletter JSON-Inhalt des Dienstkonto-Schlüssels).
- App-URL automatisch aus `GITHUB_REPOSITORY` ableiten: `https://<owner-lowercase>.github.io/<repo>/`. Optional per Repo-Variable `APP_URL` überschreibbar.
- **Keepalive:** GitHub deaktiviert geplante Workflows in öffentlichen Repos nach 60 Tagen ohne Aktivität. Ein Schritt prüft das Datum des letzten Commits. Ist er älter als 50 Tage, macht er einen leeren Commit „chore: keepalive“ (`permissions: contents: write`).

`scripts/send-reminders.mjs` (firebase-admin, aktuelle Version):
1. Alle `users` mit `settings.remindersEnabled == true` laden.
2. Für jeden Nutzer die lokale Zeit und das lokale Datum in `settings.timezone` berechnen (`Intl.DateTimeFormat`, damit die Sommerzeit stimmt).
3. Prüfen, ob heute schon ein Workout erledigt ist (`sessions` mit `date == heute` und `completed == true`, `limit(1)`). Wenn ja, keine Erinnerung.
4. **Erinnerung 1:** Wenn die lokale Zeit ≥ `reminderFirst` ist, `notifyState.lastFirst != heute` gilt und die Zeit weniger als 3 Stunden danach liegt, senden und `lastFirst` setzen. Das ist robust gegen Verspätungen von GitHub Actions.
5. **Erinnerung 2:** analog mit `reminderSecond`/`lastSecond`, nur wenn heute weiterhin nichts erledigt ist.
6. Texte abwechslungsreich (Liste mit mindestens 10 je Typ), mit Serie und Joker-Status, z. B.
   - Erinnerung 1: „Zeit für dein Workout 💪“ / „Heute: Beine & Po · 19 Min. Deine Serie: 12 Tage.“
   - Erinnerung 2 (Joker frei): „Deine Serie wartet 🔥“ / „Noch nicht trainiert. 8 Minuten Rettungsring reichen!“
   - Erinnerung 2 (Joker verbraucht): „Serie in Gefahr! 🔥“ / „Dein Joker ist diese Woche schon weg. Rette deine 12 Tage, auch 8 Minuten zählen.“
   - Das Workout des Tages aus derselben Logik bestimmen wie in der App (dafür `logic/program.js` und `data/workouts.js` so schreiben, dass Node sie importieren kann, also keine Browser-Abhängigkeiten).
7. Versand per `messaging().sendEachForMulticast({ tokens, notification: {title, body}, webpush: { notification: { icon: <App-URL>icons/icon-192.png }, fcmOptions: { link: <App-URL> } } })`.
8. Ungültige Tokens (`messaging/registration-token-not-registered`, `invalid-argument`) löschen.
9. Kurze Log-Ausgabe ohne persönliche Daten (keine E-Mails, keine Tokens im Log).

---

## 19. PWA und Installation

- `manifest.webmanifest`: `name` „Momentum“, `short_name` „Momentum“, `start_url: "./"`, `scope: "./"`, `display: "standalone"`, `background_color` und `theme_color` passend, Icons 192/512 + maskable.
- `index.html`: `<link rel="apple-touch-icon" href="icons/icon-180.png">`, `<meta name="apple-mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-status-bar-style" content="default">`, `viewport-fit=cover`, `theme-color`.
- Cache-Busting: Versionsparameter an CSS/JS-Imports (`?v=1.0.0`) oder eine zentrale `APP_VERSION`, damit Updates auf dem iPhone ankommen.

**Google-Login in der iPhone-WebApp:** Nutze `signInWithPopup` (Redirect-Login ist auf GitHub Pages wegen Safaris Speicher-Partitionierung unzuverlässig). Persistenz: `browserLocalPersistence`. Wichtig für das README: Die installierte WebApp hat **eigenen Speicher**, man muss sich darin einmal neu anmelden. Fehler sauber abfangen (Popup blockiert, abgebrochen) und verständlich anzeigen. Falls der Popup-Login in der installierten iPhone-App trotzdem nicht funktioniert, beschreibe mir die Ursache und die Alternativen, statt still auf etwas anderes umzustellen.

---

## 20. README: Einrichtungsanleitung (Schritt für Schritt, für Anfänger, auf Deutsch)

Schreibe ein ausführliches `README.md` mit nummerierten Schritten und genauen Klickpfaden:

**A. Firebase-Projekt**
1. https://console.firebase.google.com → „Projekt hinzufügen“ → Name z. B. `momentum-fitness` → Google Analytics **aus** → erstellen.
2. Projektübersicht → Web-App hinzufügen (`</>`) → Name „Momentum“ → *kein* Firebase Hosting → registrieren → die angezeigten `firebaseConfig`-Werte in `firebase-config.js` eintragen.
3. **Authentication** → „Jetzt starten“ → Anmeldemethode **Google** aktivieren → Support-E-Mail wählen → speichern.
4. Authentication → Einstellungen → **Autorisierte Domains** → `<github-user>.github.io` hinzufügen (`localhost` ist schon drin).
5. **Firestore Database** → „Datenbank erstellen“ → Produktionsmodus → Standort `europe-west3 (Frankfurt)` → erstellen.
6. Firestore → Tab **Regeln** → Inhalt von `firestore.rules` einfügen → **Veröffentlichen**.
7. Projekteinstellungen (Zahnrad) → **Cloud Messaging** → prüfen, dass die „Firebase Cloud Messaging API (V1)“ aktiviert ist → unten **Web-Push-Zertifikate** → „Schlüsselpaar generieren“ → den Schlüssel als `FIREBASE_VAPID_KEY` in `firebase-config.js` eintragen.
8. Projekteinstellungen → **Dienstkonten** → „Neuen privaten Schlüssel generieren“ → JSON-Datei herunterladen. ⚠️ **Diese Datei niemals ins Repo hochladen!** (steht in `.gitignore`). Nach Schritt B.4 kann sie gelöscht werden.
9. (Optional, empfohlen) Google Cloud Console → APIs & Dienste → Anmeldedaten → den Browser-API-Schlüssel auf HTTP-Referrer `https://<github-user>.github.io/*` und `http://localhost:*/*` beschränken.

**B. GitHub**
1. Neues **öffentliches** Repository anlegen (z. B. `momentum`) und alle Dateien hochladen (Upload im Browser oder `git push`).
2. Settings → **Pages** → Source „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → Save. Nach 1–2 Minuten läuft die App unter `https://<github-user>.github.io/<repo>/`.
3. Settings → **Actions** → General → Workflow permissions → „Read and write permissions“ (für den Keepalive-Commit).
4. Settings → **Secrets and variables → Actions** → „New repository secret“ → Name `FIREBASE_SERVICE_ACCOUNT`, Wert = **kompletter Inhalt** der JSON-Datei aus A.8.
5. Tab **Actions** → Workflow „Trainings-Erinnerungen“ → ggf. aktivieren → „Run workflow“ mit `test = true`, um die Test-Benachrichtigung zu prüfen (erst nach Schritt C).

**C. iPhone**
1. Safari → App-URL öffnen → Teilen-Symbol → **„Zum Home-Bildschirm“**.
2. App vom Home-Bildschirm öffnen → mit Google anmelden → Onboarding.
3. Profil → „Benachrichtigungen aktivieren“ → **Erlauben**.
4. In GitHub den Test aus B.5 starten → die Benachrichtigung sollte innerhalb einer Minute ankommen.
5. Fokus-Modi / „Nicht stören“ können Benachrichtigungen unterdrücken, ggf. die App dort erlauben.

**D. MacBook**
1. Safari → App-URL → Menü **Ablage → Zum Dock hinzufügen** (oder Chrome → Installieren-Symbol in der Adressleiste).
2. Anmelden, optional Benachrichtigungen aktivieren.

**E. Lokal testen**
- `python3 -m http.server 8080` im Projektordner → `http://localhost:8080`. Google-Login funktioniert auf `localhost`. Push lässt sich lokal nur eingeschränkt testen.

**F. Kosten:** Firebase Spark-Tarif + öffentliches GitHub-Repo = **0 €**, keine Kreditkarte nötig.

**G. Fehlerbehebung:** Login-Popup schließt sich ohne Login (autorisierte Domain prüfen) · keine Push-Nachricht (App installiert? Berechtigung? Token in Firestore? Secret richtig? Actions-Log ansehen) · App zeigt alte Version (App schließen und neu öffnen, ggf. vom Home-Bildschirm löschen und neu hinzufügen).

---

## 21. Tests und Abnahmekriterien

**Automatische Tests** (`node --test tests/`):
- `plates`: die erwarteten Gewichtsstufen aus Abschnitt 7. Zusätzlich: Stange 2,8 kg; max. 2 Scheiben pro Seite.
- `streak`: die Fälle aus Abschnitt 11.
- `program`: Woche, Phase und Zyklus aus `programStart`; leichte Wochen; Phasenregeln (Runden und Pausen); Workout des Tages je Wochentag.
- `progression`: Aufstieg nur, wenn alle Sätze die Obergrenze erreichen; Abstiegs-Vorschlag nach 2 schwachen Einheiten; Feedback-Logik.
- `xp`: XP-Berechnung und Levelgrenzen.

**Manuelle Abnahme** (bitte selbst im Browser prüfen, mit Screenshots in iPhone-Größe 390×844 und Desktop-Größe):
- [ ] Login → Onboarding → Startseite zeigt das richtige Workout des Tages
- [ ] Workout komplett durchspielen: Timer, Pieptöne, Zahleneingabe springt automatisch weiter, Pausen, Setup-Schritte, Seitenwechsel, Abschluss mit Konfetti und XP
- [ ] Neu laden mitten im Workout → „Fortsetzen?“ funktioniert
- [ ] Session landet in Firestore, Serie und Kalender aktualisieren sich
- [ ] Alle Animationen auf `#/dev/animationen` sehen natürlich aus
- [ ] Diagramme mit Testdaten (Dev-Schalter „Demo-Daten anzeigen“, schreibt **nicht** in Firestore)
- [ ] Layout auf iPhone (Safe Areas, Tab-Leiste) und Mac (Seitenleiste)
- [ ] Keine Konsolenfehler

---

## 22. Reihenfolge der Umsetzung

1. **Grundgerüst:** Dateistruktur, Design-System (CSS-Variablen, Komponenten), Router, Tab-Leiste, leere Screens.
2. **Daten und Logik:** `exercises.js`, `workouts.js`, `plates.js`, `program.js`, `progression.js`, `streak.js`, `xp.js` + Tests.
3. **Animationen:** Figur-Engine + alle Posen + Kontrollseite.
4. **Workout-Player:** komplett, zunächst mit lokalem Speicher.
5. **Firebase:** Login, Onboarding, Profil, Sessions, Körpergewicht, Regeln.
6. **Startseite, Plan, Fortschritt, Profil:** Streak, Joker, Wochenleiste, Heatmap, Diagramme, Abzeichen, Tipps.
7. **PWA und Push:** Manifest, Icons, Service Worker, Token-Speicherung, GitHub Action + Skript.
8. **README** und Abschluss-Check (Abschnitt 21).

Fasse am Ende kurz zusammen, was fertig ist, was ich noch tun muss (Firebase-Schritte, Secrets) und welche Punkte du nicht selbst testen konntest (z. B. Push auf dem echten iPhone).
