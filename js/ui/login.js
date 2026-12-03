// Startseite ohne Login.

import { esc, toast } from '../util.js';
import { ICONS } from './icons.js';
import { mountFigure } from '../anim/figure.js';
import { isConfigured, signInWithGoogle, authErrorText } from '../firebase.js';

export function render(root, { onLocal }) {
  const configured = isConfigured();
  root.innerHTML = `<div class="login">
    <img class="logo" src="icons/icon-192.png" alt="">
    <h1>Leibes&shy;ertüchtigung</h1>
    <p class="slogan">Jeden Tag ein bisschen stärker.</p>
    <div class="login-figure" data-fig></div>
    ${configured ? `<button class="btn google-btn" data-login>${ICONS.google} Mit Google anmelden</button>` : `<div class="notice" style="max-width:360px;text-align:left">⚙️ Firebase ist noch nicht eingerichtet. Trag deine Werte in <b>firebase-config.js</b> ein (siehe README).</div>`}
    <button class="btn btn-ghost mt-16" data-local>Ohne Konto ausprobieren (nur auf diesem Gerät)</button>
    <p class="small faint mt-16" data-err></p>
  </div>`;
  mountFigure(root.querySelector('[data-fig]'), 'liegestuetze');
  root.querySelector('[data-local]').addEventListener('click', onLocal);
  const btn = root.querySelector('[data-login]');
  if (btn) {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      root.querySelector('[data-err]').textContent = '';
      try {
        await signInWithGoogle();
      } catch (e) {
        console.warn(e);
        const msg = authErrorText(e);
        root.querySelector('[data-err]').innerHTML = esc(msg);
        toast(msg, { error: true, duration: 4500 });
      } finally {
        btn.disabled = false;
      }
    });
  }
}
