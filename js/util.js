// Kleine DOM- und UI-Helfer.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function fmtInt(n) {
  return Math.round(n || 0).toLocaleString('de-DE');
}

export function fmtMinutes(sec) {
  const m = Math.round((sec || 0) / 60);
  return `${m} Min`;
}

export function fmtClock(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** Entfernt undefined-Werte rekursiv (Firestore mag kein undefined). */
export function clean(obj) {
  if (Array.isArray(obj)) return obj.map(clean);
  if (obj && typeof obj === 'object' && !(obj instanceof Date)) {
    const o = {};
    for (const [k, v] of Object.entries(obj)) if (v !== undefined) o[k] = clean(v);
    return o;
  }
  return obj;
}

export function deepMerge(target, src) {
  const out = { ...(target || {}) };
  for (const [k, v] of Object.entries(src || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) out[k] = deepMerge(out[k], v);
    else out[k] = v;
  }
  return out;
}

export const storage = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* voll oder gesperrt */ }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* egal */ }
  },
};

// ---------- Toast ----------
export function toast(msg, opts = {}) {
  let root = document.getElementById('toast-root');
  if (!root) {
    root = h('<div id="toast-root" class="toast-root"></div>');
    document.body.appendChild(root);
  }
  const t = h(`<div class="toast ${opts.error ? 'error' : ''}">${esc(msg)}</div>`);
  root.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; }, opts.duration || 2600);
  setTimeout(() => t.remove(), (opts.duration || 2600) + 400);
}

// ---------- Modal / Sheet ----------
const CLOSE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

/**
 * Sheet (unten auf dem Handy, mittig am Desktop). Schließen über das Kreuz oben rechts,
 * Tippen auf den Hintergrund, Esc oder (Handy) nach unten Wischen. opts.dismissable === false schaltet das ab.
 */
export function openSheet(innerHtml, opts = {}) {
  const canDismiss = opts.dismissable !== false;
  const back = h(`<div class="modal-backdrop" role="dialog" aria-modal="true"><div class="sheet"><div class="grab" aria-hidden="true"></div>${canDismiss ? `<div class="sheet-top"><button class="sheet-x" type="button" aria-label="Schließen">${CLOSE_SVG}</button></div>` : ''}${innerHtml}</div></div>`);
  const sheet = back.querySelector('.sheet');
  let closed = false;
  const onKey = (e) => {
    if (!back.isConnected) { document.removeEventListener('keydown', onKey); return; }
    // nur das oberste Sheet reagiert
    const open = document.querySelectorAll('.modal-backdrop:not(.closing)');
    if (e.key === 'Escape' && open[open.length - 1] === back) close(null);
  };
  const close = (val) => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    // Inline-Werte vom Wischen entfernen, damit die Schließ-Animation von der aktuellen Position startet
    sheet.style.transition = '';
    sheet.style.transform = '';
    back.classList.add('closing');
    setTimeout(() => back.remove(), reducedMotion() ? 0 : 240);
    if (opts.onClose) opts.onClose(val);
  };
  if (canDismiss) {
    back.addEventListener('click', (e) => { if (e.target === back) close(null); });
    sheet.querySelector('.sheet-x').addEventListener('click', () => close(null));
    document.addEventListener('keydown', onKey);

    // Nach unten wischen (nur wenn der Inhalt ganz oben steht)
    let startY = null;
    let dy = 0;
    let t0 = 0;
    sheet.addEventListener('touchstart', (e) => {
      if (sheet.scrollTop > 0 || e.touches.length > 1) { startY = null; return; }
      startY = e.touches[0].clientY;
      dy = 0;
      t0 = performance.now();
    }, { passive: true });
    sheet.addEventListener('touchmove', (e) => {
      if (startY == null) return;
      dy = e.touches[0].clientY - startY;
      if (dy <= 0) { sheet.style.transform = ''; return; }
      e.preventDefault();
      sheet.style.transition = 'none';
      sheet.style.transform = `translateY(${dy}px)`;
    }, { passive: false });
    const end = () => {
      if (startY == null) return;
      startY = null;
      const speed = dy / Math.max(1, performance.now() - t0);
      if (dy > 110 || (dy > 40 && speed > 0.5)) { close(null); return; }
      sheet.style.transition = 'transform .25s cubic-bezier(.2, .8, .2, 1)';
      sheet.style.transform = '';
    };
    sheet.addEventListener('touchend', end);
    sheet.addEventListener('touchcancel', end);
  }
  document.body.appendChild(back);
  return { el: sheet, close, backdrop: back };
}

/** Bestätigungsdialog → Promise<boolean> */
export function confirmSheet({ title, text, ok = 'OK', cancel = 'Abbrechen', danger = false }) {
  return new Promise((resolve) => {
    const s = openSheet(`
      <h2>${esc(title)}</h2>
      ${text ? `<p class="muted mt-8">${esc(text)}</p>` : ''}
      <div class="sheet-actions">
        <button class="btn btn-outline" data-v="0">${esc(cancel)}</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-v="1">${esc(ok)}</button>
      </div>`, { onClose: (v) => resolve(!!v) });
    s.el.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => s.close(b.dataset.v === '1')));
  });
}

// ---------- Konfetti ----------
export function confetti(duration = 2600) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.className = 'confetti';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  const colors = ['#F97316', '#EA580C', '#C8F031', '#FDBA74', '#22C55E', '#38BDF8'];
  const parts = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120,
    y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 13,
    vy: -Math.random() * 13 - 4,
    r: Math.random() * 6 + 4,
    rot: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.3,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  const frame = (now) => {
    const t = now - t0;
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      g.save();
      g.globalAlpha = Math.max(0, 1 - t / duration);
      g.translate(p.x, p.y); g.rotate(p.rot);
      g.fillStyle = p.c;
      g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      g.restore();
    }
    if (t < duration) requestAnimationFrame(frame); else c.remove();
  };
  requestAnimationFrame(frame);
}

/** Zahl hochzählen lassen */
export function countUp(el, to, ms = 900) {
  if (!el) return;
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / ms);
    el.textContent = fmtInt(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Zuletzt gezeigte Werte je Schlüssel: Zahlen und Balken laufen nur, wenn sich etwas geändert hat
// (sonst würde jedes Neuzeichnen der Seite wieder bei 0 anfangen).
const shown = new Map();

/**
 * Zählt alle Elemente mit data-count="Wert" (optional data-count-key, data-count-from,
 * data-count-delay in ms) hoch, sobald sie sichtbar sind.
 */
export function animateNumbers(root) {
  const els = [...root.querySelectorAll('[data-count]')];
  if (!els.length) return;
  const run = (el) => {
    const to = Number(el.dataset.count) || 0;
    const key = el.dataset.countKey;
    const from = el.dataset.countFrom != null ? Number(el.dataset.countFrom) : key && shown.has(key) ? shown.get(key) : 0;
    if (key) shown.set(key, to);
    if (from === to || reducedMotion()) { el.textContent = fmtInt(to); return; }
    el.textContent = fmtInt(from);
    const ms = Math.min(1400, 650 + Math.log10(Math.abs(to - from) + 1) * 180);
    setTimeout(() => {
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        el.textContent = fmtInt(from + (to - from) * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
        else el.classList.add('count-done');
      };
      requestAnimationFrame(step);
    }, Number(el.dataset.countDelay) || 0);
  };
  if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); run(e.target); }
  }, { threshold: 0.3 });
  els.forEach((el) => {
    // Startwert sofort setzen, damit nichts aufblitzt
    const key = el.dataset.countKey;
    const to = Number(el.dataset.count) || 0;
    const from = el.dataset.countFrom != null ? Number(el.dataset.countFrom) : key && shown.has(key) ? shown.get(key) : 0;
    el.textContent = fmtInt(reducedMotion() ? to : from);
    io.observe(el);
  });
}

/**
 * Füllt einen Fortschrittsbalken (Element mit <i>) von seinem letzten Stand auf frac (0–1)
 * und lässt das Ende kurz aufleuchten. Gibt ein Promise zurück, das nach dem Füllen erfüllt ist.
 */
export function fillBar(bar, frac, { key, from, delay = 150 } = {}) {
  const i = bar && bar.querySelector('i');
  if (!i) return Promise.resolve();
  const start = from != null ? from : key && shown.has(key) ? shown.get(key) : 0;
  if (key) shown.set(key, frac);
  if (reducedMotion() || Math.abs(start - frac) < 0.001) { i.style.width = `${(frac * 100).toFixed(1)}%`; return Promise.resolve(); }
  i.style.transition = 'none';
  i.style.width = `${(start * 100).toFixed(1)}%`;
  return new Promise((resolve) => {
    setTimeout(() => {
      i.style.transition = '';
      void i.offsetWidth;
      i.style.width = `${(frac * 100).toFixed(1)}%`;
      setTimeout(() => {
        bar.classList.remove('glow');
        void bar.offsetWidth;
        bar.classList.add('glow');
        resolve();
      }, 1000);
    }, delay);
  });
}

export function greeting(hour) {
  if (hour < 5) return 'Gute Nacht';
  if (hour < 11) return 'Guten Morgen';
  if (hour < 14) return 'Mahlzeit';
  if (hour < 18) return 'Hey';
  return 'Guten Abend';
}

export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
