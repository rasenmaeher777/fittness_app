// Kurze, wechselnde Motivationssprüche für Start, Pausen und Abschluss.

export const QUOTES = {
  start: [
    'Kurz und knackig — los geht\'s.',
    'Ein Workout, ein Schritt weiter.',
    'Handy weg, Musik an, los.',
    'Heute wirst du ein bisschen stärker.',
    'Die ersten Sekunden sind die schwersten.',
    'Fokus auf saubere Wiederholungen.',
    'Du hast schon angefangen. Das ist der halbe Sieg.',
    'Zeit für dich. 20 Minuten, die sich lohnen.',
    'Locker bleiben, sauber arbeiten.',
    'Auf geht\'s, die Serie wartet.',
  ],
  pause: [
    'Halbzeit. Du ziehst das durch.',
    'Kurz durchatmen.',
    'Gut gemacht. Weiter so.',
    'Schultern locker, tief atmen.',
    'Wasser trinken, gleich geht\'s weiter.',
    'Stark. Nächster Satz.',
    'Das war sauber.',
    'Du bist drin im Flow.',
    'Noch ein bisschen. Du schaffst das.',
    'Pause genießen, dann wieder Gas.',
    'Jede Wiederholung zählt.',
  ],
  finish: [
    'Erledigt. Dein zukünftiges Ich sagt danke.',
    'Die Serie lebt! 🔥',
    'Stark gemacht. Bis morgen!',
    'Wieder ein grünes Kästchen.',
    'Das war richtig gut.',
    'Haken dran. Du bist dran geblieben.',
    'Mission erfüllt 💪',
    'Genau so wächst man.',
    'Heute gewonnen.',
    'Kleine Schritte, großer Effekt.',
    'Ein Tag mehr. Weiter so.',
  ],
};

export function pickQuote(kind, seed = Date.now()) {
  const list = QUOTES[kind] || QUOTES.start;
  return list[Math.abs(Math.floor(seed)) % list.length];
}
