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
export function openSheet(innerHtml, opts = {}) {
  const back = h(`<div class="modal-backdrop" role="dialog" aria-modal="true"><div class="sheet"><div class="grab"></div>${innerHtml}</div></div>`);
  const sheet = back.querySelector('.sheet');
  const close = (val) => {
    back.remove();
    if (opts.onClose) opts.onClose(val);
  };
  back.addEventListener('click', (e) => {
    if (e.target === back && opts.dismissable !== false) close(null);
  });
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
  const colors = ['#4F46E5', '#7C3AED', '#C8F031', '#FF6B2C', '#22C55E', '#38BDF8'];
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
