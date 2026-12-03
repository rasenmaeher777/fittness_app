// Pieptöne über die Web Audio API (keine Sprachansage).

let ctx = null;
let enabled = true;

function setAmbientSession() {
  // Safari (iOS 17+/macOS 14+): "ambient" mischt sich mit anderer Musik (z. B. Spotify),
  // statt sie zu pausieren.
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'ambient') navigator.audioSession.type = 'ambient';
  } catch { /* nicht unterstützt */ }
}
setAmbientSession();

export function setSoundEnabled(v) {
  enabled = !!v;
}

/** Muss bei einer Nutzeraktion (Tippen auf "Start") aufgerufen werden – wichtig für iOS. */
export function unlockAudio() {
  setAmbientSession();
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state !== 'running') ctx.resume();
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch { /* egal */ }
}

export function resumeAudio() {
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, dur = 0.12, vol = 0.18, delay = 0, type = 'sine') {
  if (!enabled || !ctx) return;
  try {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch { /* egal */ }
}

function vibrate(p) {
  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(p); } catch { /* egal */ }
}

export const sounds = {
  count() { tone(880, 0.11, 0.16); vibrate(30); },
  end() { tone(1175, 0.5, 0.2); vibrate(120); },
  sideSwitch() { tone(988, 0.1, 0.18); tone(988, 0.1, 0.18, 0.17); vibrate([60, 60, 60]); },
  soft() { tone(740, 0.09, 0.1); },
  tick() { tone(1500, 0.03, 0.045, 0, 'triangle'); },
  done() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 0.18, i * 0.13)); vibrate([80, 40, 160]); },
};
