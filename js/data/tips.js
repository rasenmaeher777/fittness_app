// Tipps des Tages. Deterministisch nach Datum rotierend.
import { dayNumber } from '../logic/dates.js';

export const TIP_CATEGORIES = {
  essen: { icon: '🥣', label: 'Essen' },
  training: { icon: '🏋️', label: 'Training' },
  erholung: { icon: '😴', label: 'Erholung' },
  motivation: { icon: '🚀', label: 'Motivation' },
};

// Bunt gemischt sortiert, damit sich die Kategorien abwechseln.
export const TIPS = [
  { cat: 'essen', text: 'Eiweiß in jede Mahlzeit: Quark, Eier, Joghurt, Hähnchen, Linsen.' },
  { cat: 'training', text: 'Technik vor Gewicht. Saubere Wiederholungen bauen mehr Muskeln als wackelige.' },
  { cat: 'essen', text: 'Schnelle Extras: Erdnussbutter aufs Brot, Nüsse als Snack.' },
  { cat: 'erholung', text: 'Muskeln wachsen im Schlaf. 7–9 Stunden sind dein bester Trainingspartner.' },
  { cat: 'essen', text: 'Ein Shake aus Milch, Banane, Haferflocken und Erdnussbutter ist ein einfacher Bonus.' },
  { cat: 'training', text: 'Langsames Absenken wirkt: 3 Sekunden runter machen leichte Übungen richtig fordernd.' },
  { cat: 'motivation', text: '8 Minuten zählen auch. Lieber kurz als gar nicht.' },
  { cat: 'essen', text: 'Lieber 3 Mahlzeiten und 2 Snacks als zu wenig. Zum Zunehmen brauchst du einfach mehr.' },
  { cat: 'training', text: 'Muskelkater ist kein Muss. Fortschritt misst du an Wiederholungen und Stufen.' },
  { cat: 'erholung', text: 'Trink über den Tag verteilt. Eine Flasche Wasser neben dem Bett ist ein guter Start.' },
  { cat: 'essen', text: 'Nach dem Training etwas essen – das hilft der Regeneration.' },
  { cat: 'training', text: 'Wenn du alle Sätze am oberen Ende schaffst, steigt die Stufe automatisch. Darauf kannst du dich verlassen.' },
  { cat: 'essen', text: 'Haferflocken mit Vollmilch, Nüssen und Obst: ein Frühstück, das richtig was bringt.' },
  { cat: 'motivation', text: 'Koppel dein Workout an eine feste Uhrzeit, zum Beispiel direkt nach dem Heimkommen.' },
  { cat: 'erholung', text: 'Mobility-Tage sind kein Pausentag zweiter Klasse. Bewegliche Gelenke trainieren besser.' },
  { cat: 'essen', text: 'Mach Portionen einfach etwas größer: eine Kelle Reis oder Nudeln mehr fällt kaum auf.' },
  { cat: 'training', text: 'Atmen nicht vergessen: beim Absenken ein, beim Drücken oder Ziehen aus.' },
  { cat: 'essen', text: 'Griechischer Joghurt oder Skyr mit Honig und Nüssen ist ein schneller Eiweiß-Snack.' },
  { cat: 'erholung', text: 'Bildschirm eine halbe Stunde vor dem Schlafen weglegen hilft, schneller einzuschlafen.' },
  { cat: 'training', text: 'Die letzte Wiederholung zählt am meisten – solange sie sauber ist.' },
  { cat: 'essen', text: 'Käse, Eier oder Hummus aufs Brot statt nur Marmelade – mehr Eiweiß ohne Aufwand.' },
  { cat: 'motivation', text: 'Du musst heute nicht motiviert sein. Du musst nur auf Start drücken.' },
  { cat: 'essen', text: 'Trinken mit Kalorien zählt auch: ein Glas Milch oder Kakao zum Essen ist ein leichter Bonus.' },
  { cat: 'training', text: 'Füße fest am Boden, Bauch fest: Spannung im ganzen Körper macht jede Übung stabiler.' },
  { cat: 'erholung', text: 'Leichte Wochen sind geplant. Weniger Runden lassen deinen Körper aufholen und stärker zurückkommen.' },
  { cat: 'essen', text: 'Linsen, Kichererbsen und Bohnen sind günstige Eiweißquellen – super in Suppen und Currys.' },
  { cat: 'training', text: 'Bei Hanteln gilt: kontrolliert runter, zügig hoch. Kein Schwung.' },
  { cat: 'essen', text: 'Ein Snack vor dem Schlafen, etwa Quark mit Obst, ist ein einfacher Extra-Baustein.' },
  { cat: 'motivation', text: 'Schau mal auf deinen Kalender im Fortschritt-Tab. Jedes grüne Kästchen hast du dir verdient.' },
  { cat: 'erholung', text: 'Ein kurzer Spaziergang an der frischen Luft ist perfekte aktive Erholung.' },
  { cat: 'essen', text: 'Koch einfach mal doppelt und nimm den Rest morgen mit. Spart Zeit und sorgt für genug Essen.' },
  { cat: 'training', text: 'Wenn eine Übung zieht oder schmerzt: abbrechen, Stufe runter, Technik prüfen.' },
  { cat: 'essen', text: 'Trockenobst und Nüsse in der Tasche sind der einfachste Snack für unterwegs.' },
  { cat: 'erholung', text: 'Feste Schlafenszeiten helfen mehr als ausschlafen am Wochenende.' },
  { cat: 'training', text: 'Pro Seite heißt: beide Seiten gleich viele Wiederholungen. Starte mit der schwächeren.' },
  { cat: 'essen', text: 'Eier sind schnell gemacht: Rührei mit Brot und Käse ist ein starkes Abendessen.' },
  { cat: 'motivation', text: 'Fortschritt ist leise. In 12 Wochen wirst du dich über heute freuen.' },
  { cat: 'essen', text: 'Olivenöl über Salat oder Nudeln bringt extra Energie ohne mehr Volumen.' },
  { cat: 'erholung', text: 'Nach einem harten Tag hilft ruhiges Dehnen beim Runterkommen.' },
  { cat: 'training', text: 'Der Joker ist für echte Ausnahmen da. Der Rettungsring ist fast immer die bessere Wahl.' },
  { cat: 'essen', text: 'Ein Bananenbrot mit Erdnussbutter vor dem Training gibt Energie für die Sonntags-Session.' },
  { cat: 'training', text: 'Sonntags hast du mehr Zeit: Nimm dir die Pausen, die im Plan stehen, und gib in den Sätzen alles.' },
  { cat: 'essen', text: 'Wer zunehmen will, darf öfter essen. Hunger musst du nicht abwarten.' },
  { cat: 'motivation', text: 'Ein schlechtes Workout ist besser als kein Workout. Die Serie dankt es dir.' },
];

export function tipForDate(dateId) {
  const n = dayNumber(dateId);
  const tip = TIPS[((n % TIPS.length) + TIPS.length) % TIPS.length];
  return { ...tip, ...TIP_CATEGORIES[tip.cat] };
}
