// Inline-SVG-Icons (Linien-Stil, currentColor).

const s = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const ICONS = {
  home: s('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>'),
  plan: s('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h3M8 17h6"/>'),
  progress: s('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  profile: s('<circle cx="12" cy="8.5" r="4"/><path d="M4 20.5c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  play: s('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>'),
  pause: s('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),
  back: s('<path d="M11 6 5 12l6 6"/><path d="M19 6l-6 6 6 6"/>'),
  skip: s('<path d="M5 6l6 6-6 6"/><path d="M13 6l6 6-6 6"/>'),
  close: s('<path d="M6 6l12 12M18 6 6 18"/>'),
  info: s('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  minus: s('<path d="M5 12h14"/>'),
  check: s('<path d="M5 12.5 10 17l9-10"/>'),
  chevron: s('<path d="M9 6l6 6-6 6"/>'),
  left: s('<path d="M15 6l-6 6 6 6"/>'),
  bell: s('<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  swap: s('<path d="M7 7h12l-3-3M17 17H5l3 3"/>'),
  clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  share: s('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v9h14v-9h-1"/>'),
  book: s('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>'),
  lifebuoy: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>'),
  settings: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  logout: s('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>'),
  google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>',
  timer: s('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 1.5M10 3h4M12 3v3M18 7l1.5-1.5"/>'),
  bulb: s('<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.7 10.7c.8.7 1.2 1.4 1.2 2.3v.5h5V16c0-.9.4-1.6 1.2-2.3A6 6 0 0 0 12 3z"/>'),
  shield: s('<path d="M12 3 5 6v5.5c0 4.3 2.9 8 7 9.5 4.1-1.5 7-5.2 7-9.5V6z"/>'),
  bowl: s('<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 21h6"/><path d="M9.5 8c0-1.6 1-2 1-3.5M13.5 8c0-1.6 1-2 1-3.5"/>'),
  flame: s('<path d="M12 3c.6 3.2 5 5.2 5 10.5a5 5 0 0 1-10 0c0-2.3 1.1-3.9 2.2-4.8 0 1.9.8 3 1.9 3.4C10.8 9 11.4 6 12 3z"/>'),
  dumbbell: s('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
  moon: s('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
  zap: s('<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>'),
  flag: s('<path d="M5 21V4M5 4h12l-2.5 4.5L17 13H5"/>'),
  scale: s('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 9.5a5 5 0 0 1 7 0l-2 2.5h-3z"/>'),
  yoga: s('<circle cx="12" cy="4.5" r="2"/><path d="M12 8v6"/><path d="M12 9.5c-1.5.8-3 2.3-4.5 4.5M12 9.5c1.5.8 3 2.3 4.5 4.5"/><path d="M4 19c2.5-2.3 5.2-3.5 8-3.5s5.5 1.2 8 3.5"/><path d="M7.5 19.5h9"/>'),
  resume: s('<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/>'),
};

/** Icon je Kategorie des Tipps des Tages. */
export const TIP_ICONS = { essen: 'bowl', training: 'dumbbell', erholung: 'moon', motivation: 'zap' };

/** Icon ohne Größenangabe als Inline-Element in Fließtext/Chips. */
export function ic(name, cls = 'ic-i') {
  return (ICONS[name] || '').replace('<svg', `<svg class="${cls}"`);
}

/** Flamme im Verlauf. tier 0–5 steuert Größe/Intensität über CSS-Klassen. */
export function flameSVG(tier = 0, id = 'fl') {
  const hot = tier >= 3;
  return `<svg class="flame t${tier}" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="${id}a" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF6B2C"/><stop offset="1" stop-color="${hot ? '#FFB020' : '#FF8A4C'}"/></linearGradient>
      <linearGradient id="${id}b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFD166"/><stop offset="1" stop-color="#FFF3C4"/></linearGradient>
    </defs>
    <g class="flicker">
      <path d="M32 4c3 9 13 14 13 28a13 13 0 0 1-26 0c0-6 3-10 6-13 0 5 2 8 5 9-1-9 1-17 2-24z" fill="url(#${id}a)"/>
      <path d="M32 30c2 4 6 6 6 12a6 6 0 0 1-12 0c0-4 2-6 4-8 0 2 1 3 2 3 0-3 0-5 0-7z" fill="url(#${id}b)" opacity="${tier === 0 ? 0.6 : 0.95}"/>
    </g>
  </svg>`;
}
