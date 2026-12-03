// Reine Datumslogik: lokale Datums-IDs (YYYY-MM-DD), Wochentage, Wochen.
// Rechnet intern mit UTC-Tagesnummern, damit Zeitumstellungen keine Rolle spielen.

const DAY_MS = 86400000;

export const WEEKDAYS_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const WEEKDAYS_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

export const pad2 = (n) => String(n).padStart(2, '0');

export function dateIdFromParts(y, m, d) {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

export function isDateId(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function parseDateId(id) {
  const [y, m, d] = id.split('-').map(Number);
  return { y, m, d };
}

/** Tage seit 1970-01-01 (als Kalenderdatum, ohne Zeitzone). */
export function dayNumber(id) {
  const { y, m, d } = parseDateId(id);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function fromDayNumber(n) {
  const dt = new Date(n * DAY_MS);
  return dateIdFromParts(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function addDays(id, n) {
  return fromDayNumber(dayNumber(id) + n);
}

/** a − b in Tagen. */
export function diffDays(a, b) {
  return dayNumber(a) - dayNumber(b);
}

/** 0 = Montag … 6 = Sonntag. */
export function weekday(id) {
  // 1970-01-01 war ein Donnerstag (Index 3)
  return (((dayNumber(id) + 3) % 7) + 7) % 7;
}

/** Montag der (ISO-)Woche, in der das Datum liegt. Dient als Wochen-Schlüssel. */
export function mondayOf(id) {
  return addDays(id, -weekday(id));
}

/**
 * Erster Tag der 7-Tage-Woche, die an `anchor` ausgerichtet ist (z. B. Programmstart).
 * Ohne Anker: Montag der Kalenderwoche.
 */
export function weekStartOf(id, anchor) {
  if (!anchor) return mondayOf(id);
  return addDays(id, -((((diffDays(id, anchor)) % 7) + 7) % 7));
}

/** ISO-Kalenderwoche als "YYYY-Www". */
export function isoWeekKey(id) {
  const thursday = addDays(id, 3 - weekday(id));
  const { y } = parseDateId(thursday);
  const firstThursdayWeekMonday = mondayOf(dateIdFromParts(y, 1, 4));
  const week = Math.floor(diffDays(mondayOf(thursday), firstThursdayWeekMonday) / 7) + 1;
  return `${y}-W${pad2(week)}`;
}

/** Datum und Uhrzeit eines Zeitpunkts in einer bestimmten Zeitzone. */
export function zonedParts(date, timeZone = 'Europe/Berlin') {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const p = {};
  for (const part of fmt.formatToParts(date)) p[part.type] = part.value;
  const hour = Number(p.hour) % 24;
  const minute = Number(p.minute);
  return {
    dateId: `${p.year}-${p.month}-${p.day}`,
    hour,
    minute,
    minutes: hour * 60 + minute,
    time: `${pad2(hour)}:${pad2(minute)}`,
  };
}

export function todayId(timeZone = 'Europe/Berlin', now = new Date()) {
  return zonedParts(now, timeZone).dateId;
}

/** "HH:MM" → Minuten seit Mitternacht. */
export function timeToMinutes(hhmm) {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** "3. Dez." */
export function formatDayMonth(id) {
  const { m, d } = parseDateId(id);
  return `${d}. ${MONTHS_SHORT[m - 1]}.`;
}

/** "Do, 3. Dez." */
export function formatShort(id) {
  return `${WEEKDAYS_SHORT[weekday(id)]}, ${formatDayMonth(id)}`;
}

export function rangeIds(fromId, toId) {
  const out = [];
  for (let n = dayNumber(fromId), end = dayNumber(toId); n <= end; n++) out.push(fromDayNumber(n));
  return out;
}
