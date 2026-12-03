// Leichte SVG-Diagramme ohne Bibliothek: Balken, Linie, Kalender-Heatmap.

import { esc } from './util.js';
import { addDays, mondayOf, parseDateId, MONTHS_SHORT, weekday, formatShort } from './logic/dates.js';

let gid = 0;
const fmt = (n, d = 0) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: d });

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return m * p;
}

function attachTips(box) {
  const svg = box.querySelector('svg');
  let tip = null;
  const show = (target) => {
    if (!tip) { tip = document.createElement('div'); tip.className = 'chart-tip'; box.appendChild(tip); }
    tip.textContent = target.dataset.tip;
    const r = box.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    tip.style.left = `${Math.min(r.width - 40, Math.max(40, t.left - r.left + t.width / 2))}px`;
    tip.style.top = `${t.top - r.top}px`;
    box.querySelectorAll('.bar').forEach((b) => b.classList.toggle('dim', b !== target && target.classList.contains('bar')));
  };
  svg.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tip]');
    if (t) show(t);
    else if (tip) { tip.remove(); tip = null; box.querySelectorAll('.bar').forEach((b) => b.classList.remove('dim')); }
  });
  svg.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest('[data-tip]');
    if (t) show(t);
  });
}

/** Balkendiagramm. data: [{label, value, tip}] */
export function barChart(container, data, { unit = '', height = 190 } = {}) {
  if (!data.some((d) => d.value > 0)) { container.innerHTML = '<p class="empty">Noch keine Daten – dein erstes Workout füllt das hier.</p>'; return; }
  const W = 340;
  const H = height;
  const pad = { l: 30, r: 6, t: 12, b: 24 };
  const max = niceMax(Math.max(4, ...data.map((d) => d.value)));
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const bw = iw / Math.max(1, data.length);
  const id = `bg${++gid}`;
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + ih - (ih * i) / 4;
    g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}"/><text x="${pad.l - 5}" y="${y + 3.5}" text-anchor="end">${fmt((max * i) / 4)}</text>`;
  }
  const bars = data.map((d, i) => {
    const h = (d.value / max) * ih;
    const x = pad.l + i * bw + bw * 0.18;
    const y = pad.t + ih - h;
    const label = i % Math.ceil(data.length / 6) === 0 || i === data.length - 1 ? `<text x="${x + bw * 0.32}" y="${H - 7}" text-anchor="middle">${esc(d.label)}</text>` : '';
    return `<rect class="bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="4" fill="url(#${id})" style="animation-delay:${i * 25}ms" data-tip="${esc(d.tip || `${fmt(d.value)} ${unit}`)}"/>${label}`;
  }).join('');
  container.innerHTML = `<div class="chart-box"><svg class="chart chart-anim" viewBox="0 0 ${W} ${H}" role="img" aria-label="Balkendiagramm">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FB923C"/><stop offset="1" stop-color="#EA580C"/></linearGradient></defs>
    <g class="grid">${g}</g>${bars}</svg></div>`;
  attachTips(container.querySelector('.chart-box'));
}

/** Liniendiagramm. points: [{label, value, tip, marker}] */
export function lineChart(container, points, { unit = '', height = 190, decimals = 0, color = '#EA580C', minZero = false } = {}) {
  if (!points.length) { container.innerHTML = '<p class="empty">Noch keine Daten.</p>'; return; }
  const W = 340;
  const H = height;
  const pad = { l: 34, r: 10, t: 14, b: 24 };
  const vals = points.map((p) => p.value);
  let lo = minZero ? 0 : Math.min(...vals);
  let hi = Math.max(...vals);
  if (hi === lo) { hi += 1; lo = Math.max(minZero ? 0 : lo - 1, 0); }
  const span = hi - lo;
  lo = minZero ? 0 : lo - span * 0.12;
  hi += span * 0.12;
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const X = (i) => pad.l + (points.length === 1 ? iw / 2 : (iw * i) / (points.length - 1));
  const Y = (v) => pad.t + ih - ((v - lo) / (hi - lo)) * ih;
  let g = '';
  for (let i = 0; i <= 3; i++) {
    const v = lo + ((hi - lo) * i) / 3;
    const y = Y(v);
    g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}"/><text x="${pad.l - 5}" y="${y + 3.5}" text-anchor="end">${fmt(v, decimals)}</text>`;
  }
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.value).toFixed(1)}`).join(' ');
  let len = 0;
  for (let i = 1; i < points.length; i++) len += Math.hypot(X(i) - X(i - 1), Y(points[i].value) - Y(points[i - 1].value));
  const step = Math.max(1, Math.ceil(points.length / 6));
  const labels = points.map((p, i) => (i % step === 0 || i === points.length - 1 ? `<text x="${X(i)}" y="${H - 7}" text-anchor="middle">${esc(p.label)}</text>` : '')).join('');
  const dots = points.map((p, i) => {
    const big = p.marker;
    return `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.value).toFixed(1)}" r="${big ? 6 : 3.5}" fill="${big ? '#111827' : '#fff'}" stroke="${big ? '#fff' : color}" stroke-width="${big ? 2 : 2}" data-tip="${esc(p.tip || `${fmt(p.value, decimals)} ${unit}`)}"/>
      <circle cx="${X(i).toFixed(1)}" cy="${Y(p.value).toFixed(1)}" r="14" fill="transparent" data-tip="${esc(p.tip || `${fmt(p.value, decimals)} ${unit}`)}"/>`;
  }).join('');
  container.innerHTML = `<div class="chart-box"><svg class="chart chart-anim" viewBox="0 0 ${W} ${H}" role="img" aria-label="Liniendiagramm">
    <g class="grid">${g}</g>
    <path class="line" d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" style="--len:${Math.ceil(len) + 1}"/>
    ${labels}${dots}</svg></div>`;
  attachTips(container.querySelector('.chart-box'));
}

/**
 * Kalender-Heatmap im GitHub-Stil. Wochen als Spalten (Mo oben).
 * statusOf(id) → { kind: 'done'|'joker'|'none'|'future', minutes }
 */
export function heatmap(container, { from, to, statusOf, isMarked = (id) => weekday(id) === 6 }) {
  const cell = 13;
  const gap = 3;
  const start = mondayOf(from);
  const end = addDays(mondayOf(to), 6);
  const weeks = [];
  for (let w = start; w <= end; w = addDays(w, 7)) weeks.push(w);
  const W = 22 + weeks.length * (cell + gap);
  const H = 20 + 7 * (cell + gap);
  let out = '';
  const dayLabels = ['Mo', '', 'Mi', '', 'Fr', '', 'So'];
  dayLabels.forEach((l, i) => { if (l) out += `<text x="0" y="${20 + i * (cell + gap) + 10}" font-size="9" fill="#9CA3AF">${l}</text>`; });
  let lastMonth = -1;
  weeks.forEach((wk, wi) => {
    const x = 22 + wi * (cell + gap);
    const { m } = parseDateId(addDays(wk, 6));
    if (m !== lastMonth) {
      out += `<text x="${x}" y="11" font-size="10" fill="#6B7280" font-weight="600">${MONTHS_SHORT[m - 1]}</text>`;
      lastMonth = m;
    }
    for (let d = 0; d < 7; d++) {
      const id = addDays(wk, d);
      const y = 20 + d * (cell + gap);
      if (id > to) continue;
      const st = statusOf(id);
      let fill = '#ECEEF3';
      let tip = `${formatShort(id)}: nichts`;
      if (st.kind === 'done') {
        const m2 = st.minutes || 15;
        // Orange-Abstufung passend zum Akzent: je länger, desto kräftiger
        fill = m2 >= 35 ? '#C2410C' : m2 >= 18 ? '#FB923C' : m2 >= 10 ? '#FDBA74' : '#FED7AA';
        tip = `${formatShort(id)}: ${Math.round(m2)} Min`;
      } else if (st.kind === 'joker') {
        fill = '#38BDF8';
        tip = `${formatShort(id)}: Joker 🛡`;
      } else if (st.kind === 'before') {
        fill = '#F5F6FA';
      }
      const marked = isMarked(id) && st.kind !== 'done' && st.kind !== 'joker';
      out += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${fill}" ${marked ? 'stroke="#FDBA74" stroke-width="1.5"' : ''} data-tip="${esc(tip)}"/>`;
    }
  });
  container.innerHTML = `<div class="chart-box"><div class="heatmap-wrap"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trainingskalender">${out}</svg></div></div>`;
  const wrap = container.querySelector('.heatmap-wrap');
  wrap.scrollLeft = wrap.scrollWidth;
  attachTips(container.querySelector('.chart-box'));
}
