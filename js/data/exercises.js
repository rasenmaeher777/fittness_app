// Übungskatalog. Stufen verweisen auf Lastarten: "kg" (Körpergewicht), "G<n>" (Paar),
// "E<n>" (Einzelhantel), "flaschen05", "flaschen15", "rucksack".
// label: null → Bezeichnung wird aus dem Gewicht erzeugt.

const bw = (label, ziel, extra = {}) => ({ label, last: 'kg', ziel, ...extra });
const G = (n, ziel, extra = {}) => ({ label: null, last: `G${n}`, ziel, ...extra });
const E = (n, ziel, extra = {}) => ({ label: null, last: `E${n}`, ziel, ...extra });
const T = '3 s absenken';

export const CATEGORIES = {
  aufwaermen: 'Aufwärmen & Mobility',
  push: 'Push',
  pull: 'Pull',
  beine: 'Beine',
  core: 'Core',
  yoga: 'Yoga',
};

export const EXERCISES = [
  // ---------------- Aufwärmen und Mobility ----------------
  {
    id: 'armkreisen', name: 'Armkreisen', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Aufrecht stehen, Arme lang', 'Große, ruhige Kreise', 'Zur Halbzeit die Richtung wechseln'],
    fehler: ['Schultern hochziehen'], ausruestung: [],
  },
  {
    id: 'hampelmann', name: 'Hampelmänner', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Locker auf den Fußballen springen', 'Beine auseinander, Arme über den Kopf', 'Zurück in die Ausgangsstellung'],
    fehler: ['Hart auf den Fersen landen'], ausruestung: [],
    leise: {
      name: 'Step-Jacks', animation: 'hampelmann_leise',
      ausfuehrung: ['Ein Bein seitlich antippen, Arme hoch', 'Zurück, dann die andere Seite', 'Zügig, aber ohne Sprung'],
    },
  },
  {
    id: 'inchworm', name: 'Inchworm', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Aus dem Stand nach vorn beugen', 'Hände bis in die Plank nach vorn laufen', 'Zurücklaufen und aufrichten'],
    fehler: ['Hüfte hängt in der Plank durch'], ausruestung: [],
  },
  {
    id: 'katze_kuh', name: 'Katze-Kuh', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Vierfüßlerstand, Hände unter den Schultern', 'Ausatmen: Rücken rund', 'Einatmen: Brust nach vorn, leichtes Hohlkreuz'],
    fehler: ['Zu schnell, ohne Atmung'], ausruestung: [],
  },
  {
    id: 'kniebeuge_kg', name: 'Kniebeugen ohne Gewicht', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Füße hüftbreit', 'Hüfte nach hinten, Brust hoch', 'Tief runter, Fersen bleiben unten'],
    fehler: ['Knie fallen nach innen'], ausruestung: [],
  },
  {
    id: 'hueftkreisen', name: 'Hüftkreisen', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Hände in die Hüften', 'Große Kreise mit dem Becken', 'Halbzeit: Richtung wechseln'],
    fehler: ['Oberkörper wackelt mit'], ausruestung: [],
  },
  {
    id: 'ausfall_wechsel', name: 'Ausfallschritte im Wechsel', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Großer Schritt nach vorn', 'Hinteres Knie Richtung Boden', 'Zurück und Seite wechseln'],
    fehler: ['Vorderes Knie knickt nach innen'], ausruestung: [],
  },
  {
    id: 'superman', name: 'Superman-Halten', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Bauchlage, Arme nach vorn', 'Arme und Beine leicht anheben', 'Halten, ruhig atmen'],
    fehler: ['Kopf weit in den Nacken'], ausruestung: [],
  },
  {
    id: 'weltbeste_dehnung', name: 'Weltbeste Dehnung', kategorie: 'aufwaermen', typ: 'time', proSeite: true,
    ausfuehrung: ['Großer Ausfallschritt', 'Innere Hand auf den Boden', 'Anderen Arm zur Decke aufdrehen'],
    fehler: ['Hinteres Bein zu locker'], ausruestung: [],
  },
  {
    id: 'huefte_9090', name: '90/90-Hüftwechsel', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Sitzend, beide Knie ca. 90° gebeugt', 'Knie gemeinsam von Seite zu Seite kippen', 'Oberkörper aufrecht'],
    fehler: ['Mit Schwung kippen'], ausruestung: [],
  },
  {
    id: 'hueftbeuger', name: 'Hüftbeuger-Dehnung kniend', kategorie: 'aufwaermen', typ: 'time', proSeite: true,
    ausfuehrung: ['Hinteres Knie auf ein Kissen', 'Po anspannen', 'Hüfte sanft nach vorn schieben'],
    fehler: ['Hohlkreuz statt Hüfte nach vorn'], ausruestung: ['Kissen'],
  },
  {
    id: 'open_book', name: 'Open Book', kategorie: 'aufwaermen', typ: 'time', proSeite: true,
    ausfuehrung: ['Seitlage, Knie 90° angewinkelt', 'Arme gestreckt nach vorn', 'Oberen Arm wie ein Buch aufklappen, Blick folgt'],
    fehler: ['Knie rutschen auseinander'], ausruestung: [],
  },
  {
    id: 'tiefe_hocke', name: 'Tiefe Hocke halten', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Tief hocken, Fersen unten', 'Ellbogen drücken die Knie sanft nach außen', 'Bei Bedarf an der Bettkante festhalten'],
    fehler: ['Fersen heben ab'], ausruestung: [],
  },
  {
    id: 'beinrueckseite', name: 'Beinrückseiten-Dehnung', kategorie: 'aufwaermen', typ: 'time', proSeite: true,
    ausfuehrung: ['Ferse auf Stuhl oder Bettkante', 'Bein gestreckt, Rücken gerade', 'Oberkörper langsam nach vorn neigen'],
    fehler: ['Runder Rücken'], ausruestung: ['Stuhl oder Bett'],
  },
  {
    id: 'brust_wand', name: 'Brustdehnung an der Wand', kategorie: 'aufwaermen', typ: 'time', proSeite: true,
    ausfuehrung: ['Unterarm an die Wand, Ellbogen auf Schulterhöhe', 'Körper langsam von der Wand wegdrehen', 'Ruhig atmen'],
    fehler: ['Schulter zieht nach oben'], ausruestung: ['Wand'],
  },
  {
    id: 'bird_dog', name: 'Bird Dog', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Vierfüßlerstand', 'Gegengleich Arm und Bein lang strecken', 'Kurz halten, im Wechsel'],
    fehler: ['Hüfte kippt zur Seite'], ausruestung: [],
  },
  {
    id: 'kindhaltung', name: 'Kindhaltung', kategorie: 'aufwaermen', typ: 'time', proSeite: false,
    ausfuehrung: ['Po auf die Fersen', 'Arme lang nach vorn', 'Tief in den Rücken atmen'],
    fehler: ['Luft anhalten'], ausruestung: [],
  },

  // ---------------- Push ----------------
  {
    id: 'liegestuetze', name: 'Liegestütze', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Hände etwas breiter als die Schultern', 'Körper eine Linie, Po und Bauch fest', 'Ellbogen etwa 45° zum Körper', 'Brust bis knapp über den Boden'],
    fehler: ['Durchhängende Hüfte', 'Ellbogen 90° seitlich abgespreizt'], ausruestung: [],
    stufen: [
      bw('Standard', [10, 20]),
      bw('Tempo', [8, 15], { tempo: T }),
      bw('Füße erhöht (Stuhl/Bettkante)', [8, 15]),
      bw('Füße erhöht + Tempo', [8, 12], { tempo: T }),
      bw('Archer-Liegestütze im Wechsel', [6, 10], { proSeite: true }),
      bw('Archer + Tempo', [6, 10], { proSeite: true, tempo: T }),
    ],
    startStufe: 1,
  },
  {
    id: 'enge_liegestuetze', name: 'Enge Liegestütze', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Hände schulterbreit oder enger', 'Ellbogen eng am Körper nach hinten', 'Körperspannung halten'],
    fehler: ['Ellbogen gehen nach außen'], ausruestung: [],
    stufen: [
      bw('Eng', [8, 15]),
      bw('Diamant (Hände bilden eine Raute)', [8, 15]),
      bw('Diamant + Tempo', [8, 12], { tempo: T }),
      bw('Diamant, Füße erhöht', [8, 12]),
    ],
    startStufe: 0,
  },
  {
    id: 'wand_liegestuetze', name: 'Schräge Liegestütze', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Hände schulterbreit an Wand, Arbeitsplatte oder Bettkante', 'Körper bildet eine gerade Linie', 'Brust kontrolliert zur Kante, Ellbogen etwa 45°', 'Wieder wegdrücken'],
    fehler: ['Hüfte knickt ein', 'Kopf schiebt nach vorn'], ausruestung: ['Wand, Tisch oder Bett'],
    stufen: [
      bw('An der Wand', [10, 15]),
      bw('An der Wand, Füße weiter weg', [10, 15]),
      bw('An Tisch oder Arbeitsplatte', [8, 15]),
      bw('An Bettkante oder Stuhl', [8, 15]),
      bw('Auf den Knien am Boden', [8, 15]),
    ],
    startStufe: 0,
  },
  {
    id: 'stuhl_dips', name: 'Stuhl-Dips', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Stuhl gegen die Wand stellen (oder Bettkante)', 'Schultern weg von den Ohren', 'Absenken, bis die Oberarme etwa waagerecht sind', 'Hochdrücken'],
    fehler: ['Zu tief (Schulterstress)', 'Schultern hochgezogen'], ausruestung: ['Stuhl'],
    sicherheit: 'Stuhl gegen die Wand stellen.',
    stufen: [
      bw('Knie gebeugt', [10, 20]),
      bw('Beine gestreckt', [10, 15]),
      bw('Füße erhöht (zweiter Stuhl/Bett)', [10, 15]),
      bw('Füße erhöht + Tempo', [8, 12], { tempo: T }),
      { label: 'Füße erhöht + Rucksack auf den Oberschenkeln', last: 'rucksack', ziel: [8, 12] },
    ],
    startStufe: 1,
  },
  {
    id: 'pike_liegestuetze', name: 'Pike-Liegestütze', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Po hoch, Körper wie ein umgekehrtes V', 'Kopf zwischen den Händen Richtung Boden', 'Ellbogen nach hinten'],
    fehler: ['Rücken rund, Hüfte zu tief'], ausruestung: [],
    stufen: [
      bw('Pike', [6, 12]),
      bw('Pike + Tempo', [6, 12], { tempo: T }),
      bw('Füße auf der Bettkante', [6, 12]),
      bw('Füße erhöht + Tempo', [6, 10], { tempo: T }),
    ],
    startStufe: 0,
  },
  {
    id: 'schulterdruecken', name: 'Kurzhantel-Schulterdrücken', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Aufrecht auf einem Stuhl sitzen, Bauch fest', 'Hanteln auf Schulterhöhe, Handflächen nach vorn', 'Gerade nach oben drücken, kontrolliert absenken'],
    fehler: ['Hohlkreuz', 'Ellbogen weit hinter dem Körper'], ausruestung: ['2 Kurzhanteln', 'Stuhl'],
    stufen: [G(0, [8, 12]), G(1, [8, 12]), G(2, [8, 12]), G(3, [8, 12]), G(3, [8, 12], { tempo: T }), G(3, [8, 12], { tempo: '1 s Pause unten' })],
    startStufe: 0,
  },
  {
    id: 'bodendruecken', name: 'Kurzhantel-Bodendrücken', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Rückenlage, Füße aufgestellt', 'Oberarme etwa 45° zum Körper', 'Ellbogen leicht auf den Boden, dann hochdrücken'],
    fehler: ['Ellbogen knallen auf den Boden', 'Handgelenke abgeknickt'], ausruestung: ['2 Kurzhanteln'],
    stufen: [G(0, [8, 12]), G(1, [8, 12]), G(2, [8, 12]), G(3, [8, 12]), G(3, [8, 12], { tempo: '2 s Pause unten' }), G(3, [8, 12], { tempo: '4 s absenken' })],
    startStufe: 2,
  },
  {
    id: 'seitheben', name: 'Seitheben', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Ellbogen leicht gebeugt', 'Seitlich bis Schulterhöhe anheben', 'Langsam absenken'],
    fehler: ['Schwung aus dem Oberkörper', 'Schultern zu den Ohren'], ausruestung: ['2 Kurzhanteln oder Wasserflaschen'],
    stufen: [
      { label: 'Wasserflaschen 1,5 l', last: 'flaschen15', ziel: [12, 20] },
      G(0, [8, 15]),
      G(0, [10, 15], { tempo: T }),
      G(1, [8, 12]),
      G(1, [8, 12], { tempo: T }),
    ],
    startStufe: 1,
  },
  {
    id: 'trizeps_ueberkopf', name: 'Überkopf-Trizepsstrecken', kategorie: 'push', typ: 'reps', proSeite: false,
    ausfuehrung: ['Sitzend, eine Hantel beidhändig über dem Kopf', 'Oberarme nah am Kopf', 'Nur die Unterarme hinter den Kopf absenken und strecken'],
    fehler: ['Ellbogen gehen weit auseinander', 'Hohlkreuz'], ausruestung: ['1 Kurzhantel', 'Stuhl'],
    stufen: [E(0, [10, 15]), E(1, [10, 15]), E(2, [10, 15]), E(3, [10, 15]), E(4, [10, 15]), E(4, [10, 15], { tempo: T })],
    startStufe: 1,
  },

  // ---------------- Pull ----------------
  {
    id: 'rudern_einarmig', name: 'Einarmiges Kurzhantelrudern', kategorie: 'pull', typ: 'reps', proSeite: true,
    ausfuehrung: ['Hand und gleichseitiges Knie auf Bettkante oder Stuhl', 'Rücken gerade', 'Hantel Richtung Hüfte ziehen, Ellbogen nah am Körper', 'Unten lang werden lassen'],
    fehler: ['Oberkörper dreht auf', 'Ziehen nur aus dem Arm'], ausruestung: ['1 Kurzhantel', 'Bett oder Stuhl'],
    stufen: [E(0, [8, 12]), E(1, [8, 12]), E(2, [8, 12]), E(3, [8, 12]), E(4, [8, 12]), E(5, [8, 12]), E(6, [8, 12]), E(6, [8, 12], { tempo: '2 s oben halten' }), E(6, [8, 12], { tempo: T })],
    startStufe: 2,
  },
  {
    id: 'rudern_vorgebeugt', name: 'Vorgebeugtes Rudern beidarmig', kategorie: 'pull', typ: 'reps', proSeite: false,
    nurZirkel: true,
    ausfuehrung: ['Hüftbreit stehen, Oberkörper etwa 45° nach vorn', 'Rücken gerade', 'Beide Hanteln zum Bauch ziehen, Schulterblätter zusammen'],
    fehler: ['Runder Rücken', 'Aufrichten beim Ziehen'], ausruestung: ['2 Kurzhanteln'],
  },
  {
    id: 'pullover', name: 'Kurzhantel-Pullover', kategorie: 'pull', typ: 'reps', proSeite: false,
    ausfuehrung: ['Rückenlage, Knie gebeugt', 'Hantel beidhändig, Arme leicht gebeugt', 'Im Bogen hinter den Kopf, zurück über die Brust'],
    fehler: ['Arme beugen und strecken', 'Hohlkreuz'], ausruestung: ['1 Kurzhantel'],
    stufen: [E(0, [10, 15]), E(1, [10, 15]), E(2, [10, 15]), E(3, [10, 15]), E(4, [10, 15]), E(4, [10, 15], { tempo: T })],
    startStufe: 1,
  },
  {
    id: 'ytw', name: 'Bauchlage Y-T-W', kategorie: 'pull', typ: 'time', proSeite: false, ytw: true,
    ausfuehrung: ['Bauchlage, Stirn auf einem Handtuch', 'Arme als Y, T und W anheben', 'Schulterblätter nach hinten-unten'],
    fehler: ['Kopf in den Nacken', 'Schwung'], ausruestung: ['Handtuch'],
    stufen: [
      bw('Ohne Gewicht', [40, 40]),
      bw('Mit 2 s Halten oben', [40, 40]),
      { label: 'Mit 0,5-l-Flaschen', last: 'flaschen05', ziel: [40, 40] },
      { label: 'Mit 1,5-l-Flaschen', last: 'flaschen15', ziel: [40, 40] },
    ],
    startStufe: 0,
  },
  {
    id: 'bizeps_curls', name: 'Bizeps-Curls', kategorie: 'pull', typ: 'reps', proSeite: false,
    ausfuehrung: ['Stehend, Ellbogen fest am Körper', 'Hochrollen, oben kurz anspannen', 'Langsam ablassen'],
    fehler: ['Schwung aus dem Rücken', 'Ellbogen wandern nach vorn'], ausruestung: ['2 Kurzhanteln'],
    stufen: [G(0, [8, 12]), G(1, [8, 12]), G(2, [8, 12]), G(3, [8, 12]), G(3, [8, 12], { tempo: T }), G(3, [8, 12], { tempo: '2 s oben halten' })],
    startStufe: 1,
  },
  {
    id: 'tisch_rudern', name: 'Rudern am Tisch', kategorie: 'pull', typ: 'reps', proSeite: false,
    ausfuehrung: ['Unter einen stabilen Tisch legen, Tischkante schulterbreit greifen', 'Körper gerade, Fersen am Boden', 'Brust zur Tischkante ziehen, Schulterblätter zusammen', 'Langsam ablassen'],
    fehler: ['Hüfte hängt durch', 'Schultern ziehen zu den Ohren'], ausruestung: ['Stabiler Tisch (leichteste Stufe: Türrahmen)'],
    sicherheit: 'Nur an einem Tisch, der dein Gewicht sicher trägt und nicht kippen kann.',
    stufen: [
      bw('Am Türrahmen (stehend, schräg zurücklehnen)', [10, 15]),
      bw('Unter dem Tisch, Knie gebeugt', [8, 12]),
      bw('Beine gestreckt', [8, 12]),
      bw('Beine gestreckt + 2 s oben halten', [8, 12], { tempo: '2 s oben halten' }),
      bw('Beine gestreckt + Tempo', [8, 12], { tempo: T }),
      bw('Füße erhöht (Stuhl)', [6, 10]),
    ],
    startStufe: 1,
  },
  {
    id: 'handtuch_zug', name: 'Handtuch-Latzug', kategorie: 'pull', typ: 'reps', proSeite: false,
    ausfuehrung: ['Bauchlage, Handtuch über dem Kopf mit beiden Händen straff ziehen', 'Arme und Brust leicht anheben', 'Ellbogen zu den Rippen ziehen, das Handtuch bleibt gespannt', 'Wieder lang nach vorn strecken'],
    fehler: ['Handtuch wird locker', 'Kopf in den Nacken'], ausruestung: ['Handtuch'],
    stufen: [
      bw('Standard', [10, 15]),
      bw('2 s unten halten', [10, 15], { tempo: '2 s halten' }),
      bw('Langsam (3 s nach vorn strecken)', [10, 15], { tempo: '3 s strecken' }),
      { label: 'Mit 0,5-l-Flaschen statt Handtuch', last: 'flaschen05', ziel: [10, 15] },
    ],
    startStufe: 0,
  },
  {
    id: 'handtuch_curls', name: 'Handtuch-Curls', kategorie: 'pull', typ: 'reps', proSeite: false,
    ausfuehrung: ['Handtuch unter einen Fuß legen, Enden greifen (stehend oder auf der Stuhlkante)', 'Ellbogen fest am Körper', 'Der Fuß drückt nach unten und gibt Widerstand, du ziehst hoch', 'Unter Spannung langsam ablassen'],
    fehler: ['Schwung aus dem Rücken', 'Fuß gibt keinen Widerstand'], ausruestung: ['Handtuch'],
    stufen: [
      bw('Leichter Widerstand', [10, 15]),
      bw('Kräftiger Widerstand', [8, 12]),
      bw('Kräftig + Tempo', [8, 12], { tempo: T }),
      { label: 'Rucksack-Curls', last: 'rucksack', ziel: [10, 15] },
      { label: 'Rucksack-Curls + Tempo', last: 'rucksack', ziel: [8, 12], tempo: T },
    ],
    startStufe: 1,
  },
  {
    id: 'zirkel_gewicht', name: 'Zirkel-Gewicht', kategorie: 'pull', typ: 'reps', proSeite: false, nurGewicht: true,
    ausfuehrung: ['Gemeinsames Hantelgewicht für den Samstags-Zirkel'], fehler: [], ausruestung: ['2 Kurzhanteln'],
    stufen: [G(0, null), G(1, null), G(2, null), G(3, null)],
    startStufe: 1,
  },

  // ---------------- Beine ----------------
  {
    id: 'goblet_squat', name: 'Goblet-Kniebeuge', kategorie: 'beine', typ: 'reps', proSeite: false,
    ausfuehrung: ['Hantel senkrecht an der Brust halten', 'Füße etwas breiter als die Hüfte', 'Tief runter, Knie Richtung Zehen', 'Brust aufrecht'],
    fehler: ['Fersen heben ab', 'Knie fallen nach innen'], ausruestung: ['1 Kurzhantel'],
    notiz: 'Langsames Absenken statt schwerem Gewicht – das passt zu deinen Beinen.',
    stufen: [
      bw('Ohne Gewicht + Tempo', [15, 25], { tempo: T }),
      E(0, [12, 20], { tempo: T }),
      E(1, [12, 20], { tempo: T }),
      E(2, [12, 20], { tempo: T }),
      E(3, [10, 15]), E(4, [10, 15]), E(5, [10, 15]), E(6, [10, 15]),
      E(6, [10, 15], { tempo: '2 s Pause unten' }),
    ],
    startStufe: 1,
  },
  {
    id: 'bulgarian', name: 'Bulgarische Kniebeuge', kategorie: 'beine', typ: 'reps', proSeite: true,
    ausfuehrung: ['Hinterer Fußrücken auf Bettkante oder Stuhl', 'Vorderer Fuß weit genug vorn', 'Gerade nach unten sinken, bis das vordere Knie ca. 90° hat', 'Über die vordere Ferse hochdrücken'],
    fehler: ['Vorderes Knie knickt nach innen', 'Zu kurzer Stand'], ausruestung: ['Bett oder Stuhl'],
    stufen: [
      bw('Split Squat, beide Füße am Boden', [10, 15]),
      bw('Bulgarian ohne Gewicht', [8, 15]),
      bw('Bulgarian + Tempo', [8, 12], { tempo: T }),
      G(0, [8, 12]), G(1, [8, 12]), G(2, [8, 12]), G(3, [8, 12]),
      G(3, [8, 12], { tempo: T }),
      // Nur ohne Hanteln (hängen hinten an, damit gespeicherte Stufen gleich bleiben)
      bw('Bulgarian + 2 s Pause unten', [8, 12], { tempo: '2 s Pause unten', nurOhneHanteln: true }),
      { label: 'Bulgarian mit Rucksack', last: 'rucksack', ziel: [8, 12], nurOhneHanteln: true },
    ],
    startStufe: 1,
  },
  {
    id: 'kniebeuge', name: 'Kniebeuge', kategorie: 'beine', typ: 'reps', proSeite: false,
    ausfuehrung: ['Füße etwas breiter als die Hüfte', 'Hüfte nach hinten, Brust bleibt oben', 'So tief, wie es sauber geht – Fersen bleiben unten', 'Über die ganzen Füße aufstehen'],
    fehler: ['Knie fallen nach innen', 'Fersen heben ab'], ausruestung: ['Stuhl (leichteste Stufe)'],
    stufen: [
      bw('Zum Stuhl (kurz antippen)', [10, 15]),
      bw('Frei', [15, 25]),
      bw('Frei + Tempo', [12, 20], { tempo: T }),
      bw('2 s Pause unten', [12, 20], { tempo: '2 s Pause unten' }),
      { label: 'Rucksack vor der Brust', last: 'rucksack', ziel: [12, 20] },
      { label: 'Rucksack + Tempo', last: 'rucksack', ziel: [10, 15], tempo: T },
    ],
    startStufe: 1,
  },
  {
    id: 'rdl', name: 'Rumänisches Kreuzheben', kategorie: 'beine', typ: 'reps', proSeite: false,
    ausfuehrung: ['Knie leicht gebeugt', 'Hüfte weit nach hinten schieben, Rücken gerade', 'Hanteln nah an den Beinen bis unter die Knie', 'Po anspannen und aufrichten'],
    fehler: ['Runder Rücken', 'Kniebeuge statt Hüftbeuge'], ausruestung: ['2 Kurzhanteln'],
    stufen: [G(0, [10, 15]), G(1, [10, 15]), G(2, [10, 15]), G(3, [10, 15]), G(3, [10, 15], { tempo: T }), G(3, [10, 15], { tempo: '2 s Pause unten' })],
    startStufe: 1,
  },
  {
    id: 'hip_thrust', name: 'Hip Thrust', kategorie: 'beine', typ: 'reps', proSeite: false,
    ausfuehrung: ['Schulterblätter an Bettkante oder Sofa, Füße aufgestellt', 'Hüfte hochdrücken, bis der Körper eine Linie bildet', 'Oben den Po fest anspannen'],
    fehler: ['Hohlkreuz statt Hüftstreckung', 'Füße zu weit weg'], ausruestung: ['Bett oder Sofa'],
    stufen: [
      bw('Glute Bridge am Boden', [15, 25]),
      bw('Hip Thrust', [12, 20]),
      bw('Hip Thrust + 2 s oben halten', [12, 20], { tempo: '2 s oben halten' }),
      bw('Einbeinig', [8, 15], { proSeite: true }),
      bw('Einbeinig + 2 s halten', [8, 15], { proSeite: true, tempo: '2 s oben halten' }),
      { label: 'Einbeinig + Rucksack auf der Hüfte', last: 'rucksack', ziel: [8, 12], proSeite: true },
    ],
    startStufe: 1,
  },
  {
    id: 'wadenheben', name: 'Wadenheben', kategorie: 'beine', typ: 'reps', proSeite: false,
    ausfuehrung: ['Fußballen auf einer Stufe oder einem dicken Buch', 'Eine Hand an der Wand', 'Ferse tief absenken, dann ganz hoch auf die Zehen'],
    fehler: ['Wippen statt voller Bewegung'], ausruestung: ['Stufe oder dickes Buch'],
    stufen: [
      bw('Beidbeinig', [15, 25]),
      bw('Einbeinig', [12, 20], { proSeite: true }),
      bw('Einbeinig + 2 s oben halten', [12, 20], { proSeite: true, tempo: '2 s oben halten' }),
      { label: 'Einbeinig + Rucksack', last: 'rucksack', ziel: [12, 20], proSeite: true },
    ],
    startStufe: 1,
  },
  {
    id: 'wandsitzen', name: 'Wandsitzen', kategorie: 'beine', typ: 'time', proSeite: false,
    ausfuehrung: ['Rücken an die Wand', 'Runter, bis die Oberschenkel waagerecht sind', 'Knie über den Fersen, halten'],
    fehler: ['Hände auf den Oberschenkeln abstützen'], ausruestung: ['Wand'],
    stufen: [
      bw('30 s', [30, 30]), bw('45 s', [45, 45]), bw('60 s', [60, 60]), bw('75 s', [75, 75]),
      { label: '60 s + Rucksack auf den Oberschenkeln', last: 'rucksack', ziel: [60, 60] },
    ],
    startStufe: 1,
  },
  {
    id: 'rueckwaerts_ausfall', name: 'Rückwärts-Ausfallschritte', kategorie: 'beine', typ: 'reps', proSeite: true,
    ausfuehrung: ['Großer Schritt nach hinten', 'Hinteres Knie Richtung Boden', 'Über das vordere Bein zurück'],
    fehler: ['Oberkörper kippt nach vorn'], ausruestung: [],
    stufen: [
      bw('Ohne Gewicht', [10, 15]),
      bw('Ohne Gewicht + Tempo', [10, 15], { tempo: T }),
      { label: 'Mit Rucksack', last: 'rucksack', ziel: [10, 15] },
      { label: 'Defizit (vorderer Fuß auf einem Buch) + Rucksack', last: 'rucksack', ziel: [8, 12] },
    ],
    startStufe: 0,
  },
  {
    id: 'sumo_squat', name: 'Sumo-Kniebeuge', kategorie: 'beine', typ: 'reps', proSeite: false,
    ausfuehrung: ['Weiter Stand, Zehen nach außen', 'Hantel hängt mit gestreckten Armen', 'Tief runter, Knie nach außen drücken'],
    fehler: ['Knie fallen nach innen', 'Runder Rücken'], ausruestung: ['1 Kurzhantel'],
    stufen: [E(0, [12, 20]), E(1, [12, 20]), E(2, [12, 20]), E(3, [12, 20]), E(4, [12, 20]), E(5, [12, 20]), E(6, [12, 20]), E(6, [12, 20], { tempo: T })],
    startStufe: 1,
  },
  {
    id: 'einbein_kreuzheben', name: 'Einbeiniges Kreuzheben', kategorie: 'beine', typ: 'reps', proSeite: true,
    ausfuehrung: ['Auf einem Bein, Knie leicht gebeugt', 'Oberkörper nach vorn, freies Bein nach hinten – eine Linie', 'Hüfte bleibt gerade'],
    fehler: ['Hüfte dreht auf', 'Runder Rücken'], ausruestung: [],
    stufen: [
      bw('Hand an der Wand', [8, 12]),
      bw('Frei', [8, 12]),
      bw('Frei + Tempo', [8, 12], { tempo: T }),
      { label: 'Gefüllter Rucksack in der Gegenhand', last: 'rucksack', ziel: [8, 12] },
    ],
    startStufe: 1,
  },

  // ---------------- Core ----------------
  {
    id: 'plank_tippen', name: 'Plank mit Schulter-Tippen', kategorie: 'core', typ: 'time', proSeite: false,
    ausfuehrung: ['Hohe Plank, Hände unter den Schultern', 'Im Wechsel die gegenüberliegende Schulter antippen', 'Hüfte bleibt ruhig'],
    fehler: ['Hüfte schaukelt hin und her'], ausruestung: [],
    stufen: [bw('Füße breit', [40, 40]), bw('Füße eng', [40, 40]), bw('Füße eng, langsam', [45, 45]), bw('Plank Reach (Arm weit nach vorn)', [45, 45])],
    startStufe: 0,
  },
  {
    id: 'seitstuetz', name: 'Seitstütz', kategorie: 'core', typ: 'time', proSeite: true,
    ausfuehrung: ['Ellbogen unter der Schulter', 'Körper eine Linie von Kopf bis Fuß', 'Hüfte aktiv hochschieben'],
    fehler: ['Hüfte sackt ab'], ausruestung: [],
    stufen: [bw('Auf den Knien', [30, 30]), bw('Standard', [30, 30]), bw('Standard', [45, 45]), bw('Mit Hüftheben', [30, 30]), bw('Oberes Bein angehoben', [30, 30])],
    startStufe: 1,
  },
  {
    id: 'hollow', name: 'Hollow Body Hold', kategorie: 'core', typ: 'time', proSeite: false,
    ausfuehrung: ['Rückenlage, unterer Rücken fest auf dem Boden', 'Schultern und Beine leicht anheben', 'Ruhig weiteratmen'],
    fehler: ['Unterer Rücken hebt ab'], ausruestung: [],
    stufen: [bw('Knie angezogen', [30, 30]), bw('Beine gestreckt, schräg hoch', [30, 30]), bw('Voll (Arme über Kopf, Beine tief)', [30, 30]), bw('Voll', [40, 40]), bw('Hollow Rocks', [30, 30])],
    startStufe: 1,
  },
  {
    id: 'reverse_crunch', name: 'Reverse Crunch', kategorie: 'core', typ: 'reps', proSeite: false,
    ausfuehrung: ['Rückenlage, Hände neben dem Körper', 'Knie zur Brust ziehen, Becken einrollen', 'Langsam zurück'],
    fehler: ['Schwung aus den Beinen'], ausruestung: [],
    stufen: [bw('Reverse Crunch', [10, 15]), bw('Reverse Crunch + Tempo', [10, 15], { tempo: T }), bw('Beinheben gestreckt', [10, 15]), bw('Beinheben + Hüfte oben abheben', [8, 12])],
    startStufe: 0,
  },
  {
    id: 'dead_bug', name: 'Dead Bug', kategorie: 'core', typ: 'time', proSeite: false,
    ausfuehrung: ['Rückenlage, Arme zur Decke, Knie 90°', 'Gegengleich Arm und Bein lang machen', 'Unterer Rücken bleibt am Boden'],
    fehler: ['Hohlkreuz'], ausruestung: [],
    stufen: [bw('Standard', [40, 40]), bw('Langsam (3 s pro Seite)', [40, 40]), { label: 'Mit 1,5-l-Flasche in den Händen', last: 'flaschen15', ziel: [40, 40] }],
    startStufe: 0,
  },
  {
    id: 'mountain_climbers', name: 'Bergsteiger', kategorie: 'core', typ: 'time', proSeite: false,
    ausfuehrung: ['Hohe Plank', 'Knie im Wechsel zügig zur Brust', 'Hüfte bleibt tief'],
    fehler: ['Po schießt nach oben'], ausruestung: [],
    leise: {
      name: 'Langsame Bergsteiger', animation: 'mountain_climbers_leise',
      ausfuehrung: ['Hohe Plank', 'Knie langsam zur Brust, Fuß absetzen', 'Ohne Springen, Seite wechseln'],
    },
  },

  // ---------------- Yoga (nur im optionalen Yoga-Flow) ----------------
  {
    id: 'herabschauender_hund', name: 'Herabschauender Hund', kategorie: 'yoga', typ: 'time', proSeite: false,
    ausfuehrung: ['Hände schulterbreit, Finger gespreizt', 'Hüfte hoch und nach hinten schieben', 'Fersen Richtung Boden, Knie dürfen leicht gebeugt sein', 'Im Wechsel ein Knie beugen und die Wade dehnen'],
    fehler: ['Runder Rücken statt langer Wirbelsäule', 'Schultern zu den Ohren'], ausruestung: [],
  },
  {
    id: 'stuhlhaltung', name: 'Stuhlhaltung', kategorie: 'yoga', typ: 'time', proSeite: false,
    ausfuehrung: ['Füße hüftbreit, Gewicht auf den Fersen', 'Hüfte nach hinten unten, als ob du dich setzt', 'Arme lang nach oben, Bauch fest', 'Halten und ruhig atmen'],
    fehler: ['Knie schieben weit über die Zehen', 'Hohlkreuz'], ausruestung: [],
  },
  {
    id: 'krieger_2', name: 'Krieger II', kategorie: 'yoga', typ: 'time', proSeite: true,
    ausfuehrung: ['Weiter Schritt, vorderer Fuß zeigt nach vorn', 'Vorderes Knie über den Knöchel beugen', 'Arme auf Schulterhöhe lang ziehen, Blick über die vordere Hand'],
    fehler: ['Knie kippt nach innen', 'Oberkörper lehnt nach vorn'], ausruestung: [],
  },
  {
    id: 'krieger_3', name: 'Krieger III', kategorie: 'yoga', typ: 'time', proSeite: true,
    ausfuehrung: ['Gewicht auf ein Bein', 'Oberkörper nach vorn, hinteres Bein lang nach hinten heben', 'Körper und Bein bilden eine Linie, Hüfte bleibt gerade', 'Arme nach vorn oder seitlich zur Balance'],
    fehler: ['Hüfte dreht zur Seite auf', 'Standbein ganz durchgedrückt'], ausruestung: [],
    notiz: 'Wackelig? Die Fingerspitzen auf einen Stuhl legen.',
  },
  {
    id: 'chaturanga', name: 'Plank → Chaturanga', kategorie: 'yoga', typ: 'time', proSeite: false,
    ausfuehrung: ['Hohe Plank, Hände unter den Schultern', 'Langsam absenken, Ellbogen eng am Körper nach hinten', 'Kurz knapp über dem Boden halten, wieder hochdrücken'],
    fehler: ['Hüfte hängt durch', 'Ellbogen gehen weit nach außen'], ausruestung: [],
    notiz: 'Zu schwer? Die Knie ablegen.',
  },
  {
    id: 'kobra', name: 'Kobra', kategorie: 'yoga', typ: 'time', proSeite: false,
    ausfuehrung: ['Bauchlage, Hände neben der Brust', 'Becken und Fußrücken bleiben am Boden', 'Brust nach vorn oben heben, Ellbogen leicht gebeugt', 'Schultern weg von den Ohren'],
    fehler: ['Nacken weit in den Nacken legen', 'Nur aus den Armen drücken'], ausruestung: [],
  },
  {
    id: 'boot', name: 'Boot', kategorie: 'yoga', typ: 'time', proSeite: false,
    ausfuehrung: ['Sitzen, Knie gebeugt, Füße am Boden', 'Oberkörper lang nach hinten lehnen', 'Füße abheben, Arme nach vorn', 'Stärker: Beine strecken'],
    fehler: ['Runder Rücken', 'Luft anhalten'], ausruestung: [],
  },
  {
    id: 'baum', name: 'Baum', kategorie: 'yoga', typ: 'time', proSeite: true,
    ausfuehrung: ['Auf einem Bein stehen, Blick auf einen festen Punkt', 'Fußsohle an Wade oder Oberschenkel – nicht ans Knie', 'Hände vor der Brust, dann über den Kopf strecken'],
    fehler: ['Fuß drückt gegen das Knie', 'Hüfte schiebt zur Seite'], ausruestung: [],
  },
  {
    id: 'taube', name: 'Taube', kategorie: 'yoga', typ: 'time', proSeite: true,
    ausfuehrung: ['Ein Knie nach vorn hinter die Hand, Unterschenkel quer', 'Hinteres Bein lang nach hinten', 'Erst aufrecht, dann mit dem Oberkörper nach vorn sinken'],
    fehler: ['Becken kippt stark zur Seite'], ausruestung: [],
    sicherheit: 'Bei Knieschmerzen: Rückenlage, Knöchel aufs andere Knie legen (Figur 4).',
  },
  {
    id: 'liegende_drehung', name: 'Liegende Drehung', kategorie: 'yoga', typ: 'time', proSeite: true,
    ausfuehrung: ['Rückenlage, Arme seitlich in T-Form', 'Ein Knie anziehen und über den Körper zur anderen Seite sinken lassen', 'Beide Schultern bleiben am Boden, Blick zur anderen Seite'],
    fehler: ['Schulter hebt ab', 'Mit Schwung in die Drehung'], ausruestung: [],
  },
];

export const EXERCISE_MAP = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id) {
  const ex = EXERCISE_MAP[id];
  if (!ex) throw new Error(`Unbekannte Übung: ${id}`);
  return ex;
}

/** Übungen mit Stufenleiter (für Bibliothek, Onboarding, Fortschritt). */
export const LADDER_EXERCISES = EXERCISES.filter((e) => e.stufen && e.stufen.length);

/**
 * Startstufen. Je nach Intensität des Workout-Profils:
 * sanft = leichteste Stufe, normal = startStufe, fordernd = eine Stufe höher.
 */
export function defaultLevels(intensitaet = 'normal') {
  const out = {};
  for (const e of LADDER_EXERCISES) {
    const base = e.startStufe ?? 0;
    out[e.id] = intensitaet === 'sanft' ? 0 : intensitaet === 'fordernd' ? Math.min(e.stufen.length - 1, base + 1) : base;
  }
  return out;
}

/** Ersatz ohne Hanteln: Hantelübung → Übung mit Körpergewicht/Möbeln. */
export const OHNE_HANTELN = {
  schulterdruecken: 'pike_liegestuetze',
  bodendruecken: 'enge_liegestuetze',
  seitheben: 'ytw',
  trizeps_ueberkopf: 'stuhl_dips',
  rudern_einarmig: 'tisch_rudern',
  rudern_vorgebeugt: 'tisch_rudern',
  pullover: 'handtuch_zug',
  bizeps_curls: 'handtuch_curls',
  goblet_squat: 'kniebeuge',
  sumo_squat: 'kniebeuge',
  rdl: 'einbein_kreuzheben',
};

/** Ist die Übung in dieser Stufe pro Seite? */
export function isPerSide(ex, stage) {
  return stage && typeof stage.proSeite === 'boolean' ? stage.proSeite : !!ex.proSeite;
}

/** Ist die Stufe eine "Tempo-Stufe" mit langsamem Absenken? */
export function isSlowEccentric(stage) {
  return !!(stage && stage.tempo && /absenken/.test(stage.tempo));
}
