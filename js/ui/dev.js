// Kontrollseite #/dev/animationen: alle Animationen im Raster (animiert + Keyframes).

import { esc } from '../util.js';
import { animationIds, mountFigure, getAnimation } from '../anim/figure.js';
import { EXERCISE_MAP } from '../data/exercises.js';

export function render(root) {
  const ids = animationIds().filter((id) => id !== 'zirkel_gewicht');
  root.innerHTML = `<div class="inner">
    <div class="page-head"><div><a href="#/profil" class="small">← Profil</a><h1>Animationen</h1><p class="sub">${ids.length} Animationen · oben animiert, unten die Keyframes</p></div>
    <label class="row small"><input type="checkbox" data-tempo> Tempo-Modus</label></div>
    <div class="anim-grid">${ids.map((id) => `<div class="anim-cell"><div data-live="${id}"></div><div class="frames" data-frames="${id}"></div><span>${esc(EXERCISE_MAP[id]?.name || (id.endsWith('_leise') ? `${EXERCISE_MAP[id.replace('_leise', '')]?.leise?.name} (leise)` : id))}</span><br><code class="tiny faint">${id}</code></div>`).join('')}</div>
  </div>`;
  const live = [];
  root.querySelectorAll('[data-live]').forEach((el) => live.push(mountFigure(el, el.dataset.live)));
  root.querySelectorAll('[data-frames]').forEach((el) => {
    const n = getAnimation(el.dataset.frames).frames.length;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.style.flex = '1';
      el.appendChild(d);
      mountFigure(d, el.dataset.frames, { frame: i });
    }
  });
  root.querySelector('[data-tempo]').addEventListener('change', (e) => live.forEach((f) => f.setTempo(e.target.checked)));
}
