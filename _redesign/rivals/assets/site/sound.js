/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brush drum, a plucked bass, and one noise for everything that happens. Nothing sounds until the button is pressed.
import { output } from './sound/page.js';
let A = null,
  out,
  noise,
  on = false,
  next = 0,
  beat = 0,
  timer = 0,
  note = 0;
const start = () => {
  A = output();
  const lim = A.createDynamicsCompressor();
  lim.threshold.value = -14;
  lim.ratio.value = 8;
  out = A.createGain();
  out.gain.value = 0;
  out.connect(lim).connect(A.destination);
  noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
};
const env = (t, a, peak, d) => {
  const g = A.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  g.connect(out);
  return g;
};
const tone = (t, type, f0, f1, d, peak, a = 0.004, bend = d) => {
  const o = A.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + bend);
  o.connect(env(t, a, peak, d));
  o.start(t);
  o.stop(t + a + d + 0.05);
  return o;
};
const hiss = (t, type, f0, f1, q, d, peak, a = 0.003) => {
  const s = A.createBufferSource(),
    f = A.createBiquadFilter();
  s.buffer = noise;
  s.loop = true;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + d);
  s.connect(f).connect(env(t, a, peak, d));
  s.start(t, Math.random());
  s.stop(t + a + d + 0.05);
};
const wob = (t, f, dep, rate, d, peak) => {
  const o = A.createOscillator(),
    l = A.createOscillator(),
    g = A.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 2.4, t + d);
  l.frequency.value = rate;
  g.gain.value = dep;
  l.connect(g).connect(o.frequency);
  o.connect(env(t, 0.005, peak, d));
  o.start(t);
  l.start(t);
  o.stop(t + d + 0.1);
  l.stop(t + d + 0.1);
};
const bass = (t, f, v = 0.34) => {
  tone(t, 'triangle', f * 1.02, f, 0.42, v, 0.006, 0.05);
  tone(t, 'sine', f * 2, f * 2, 0.12, v * 0.3);
  hiss(t, 'lowpass', 900, 200, 1, 0.03, v * 0.25);
};
const N = {
  throw: (t) => tone(t, 'sine', 420, 1150, 0.22, 0.1, 0.03),
  catch: (t) => {
    hiss(t, 'bandpass', 900, 500, 1.4, 0.06, 0.35);
    tone(t, 'sine', 210, 120, 0.09, 0.3);
  },
  pop: (t) => tone(t, 'sine', 300, 900, 0.07, 0.3),
  land: (t) => {
    tone(t, 'sine', 130, 55, 0.16, 0.45);
    hiss(t, 'lowpass', 700, 200, 1, 0.08, 0.3);
  },
  block: (t) => {
    hiss(t, 'bandpass', 620, 420, 5, 0.09, 0.7);
    tone(t, 'sine', 180, 80, 0.12, 0.4);
  },
  thump: (t) => {
    tone(t, 'sine', 110, 38, 0.4, 0.7);
    hiss(t, 'lowpass', 400, 90, 1, 0.2, 0.4);
  },
  slash: (t) => hiss(t, 'highpass', 2500, 7000, 1, 0.12, 0.35, 0.02),
  slap: (t) => hiss(t, 'bandpass', 1500, 900, 1, 0.06, 0.7),
  snap: (t) => {
    hiss(t, 'highpass', 3000, 1500, 1, 0.04, 0.6);
    tone(t, 'sine', 900, 200, 0.08, 0.2);
  },
  tick: (t) => {
    tone(t, 'square', 1900, 1900, 0.02, 0.07);
    tone(t + 0.28, 'square', 1500, 1500, 0.02, 0.07);
  },
  yelp: (t) => tone(t, 'triangle', 520, 1250, 0.13, 0.2, 0.01, 0.06),
  twang: (t) => {
    for (const [k, v] of [
      [1, 0.4],
      [2.01, 0.16],
      [3.02, 0.1],
    ])
      tone(t, 'triangle', 98 * k * 1.05, 98 * k, 0.9 / k, v, 0.003, 0.08);
  },
  boing: (t) => {
    wob(t, 150, 40, 24, 0.55, 0.28);
  },
  creak: (t) => {
    for (let i = 0; i < 6; i++) hiss(t + i * 0.022, 'bandpass', 540 + i * 50, 600 + i * 50, 18, 0.018, 0.8);
  },
  squeak: (t) => tone(t, 'sine', 900, 1500, 0.06, 0.07),
  clang: (t) => {
    for (const f of [523, 1267, 1891, 2710]) tone(t, 'sine', f, f * 0.995, 0.7, 0.1);
    hiss(t, 'highpass', 3000, 2000, 1, 0.03, 0.3);
  },
  anvil: (t) => {
    N.clang(t);
    tone(t, 'sine', 95, 34, 0.45, 0.8);
    hiss(t, 'lowpass', 900, 100, 1, 0.25, 0.5);
  },
  bang: (t) => {
    hiss(t, 'lowpass', 5200, 90, 0.8, 1.3, 1.0);
    tone(t, 'sine', 120, 26, 0.9, 1.0);
    hiss(t, 'highpass', 1800, 900, 1, 0.1, 0.8);
  },
  door: (t) => {
    for (let i = 0; i < 9; i++) hiss(t + i * 0.02, 'bandpass', 420 + 28 * i, 440 + 28 * i, 16, 0.02, 0.5);
  },
  shut: (t) => {
    tone(t, 'sine', 150, 70, 0.12, 0.5);
    hiss(t, 'bandpass', 700, 400, 2, 0.06, 0.5);
  },
  drawer: (t) => {
    hiss(t, 'bandpass', 300, 900, 2, 0.12, 0.3, 0.03);
    tone(t + 0.11, 'sine', 190, 90, 0.08, 0.3);
  },
  match: (t) => {
    hiss(t, 'highpass', 1500, 6500, 1, 0.3, 0.4, 0.05);
  },
  fizzle: (t) => {
    hiss(t, 'highpass', 6000, 700, 1, 0.7, 0.25, 0.02);
    tone(t + 0.1, 'sine', 700, 130, 0.6, 0.12, 0.02);
  },
  shake: (t) => {
    for (let i = 0; i < 6; i++) hiss(t + i * 0.06, 'bandpass', 2400, 1800, 2, 0.04, 0.3);
  },
  chord: (t) => {
    [220, 277.2, 329.6, 415.3, 493.9].forEach((f, i) =>
      tone(t + i * 0.09, 'triangle', f, f, 1.8, 0.12, 0.01),
    );
  },
};
// walking bass over brushes: root, then steps that lean towards the next root
const ROOT = [55, 55, 73.42, 55, 82.41, 73.42, 55, 82.41],
  STEP = [1, 1.189, 1.335, 1.498, 1.782, 2];
function band() {
  clearTimeout(timer);
  if (!on || document.hidden) return;
  while (next < A.currentTime + 0.3) {
    const b = beat % 4,
      bar = Math.floor(beat / 4) % ROOT.length,
      r = ROOT[bar],
      t = next;
    let f = r;
    if (b) {
      note = Math.max(0, Math.min(5, note + (Math.random() < 0.6 ? 1 : -1)));
      f = b === 3 ? ROOT[(bar + 1) % ROOT.length] * (Math.random() < 0.5 ? 1.0595 : 0.9439) : r * STEP[note];
    } else note = 0;
    bass(t, f, 0.2);
    hiss(t, 'bandpass', 2600, 5200, 0.6, 0.34, 0.05, 0.12);
    if (b % 2) {
      hiss(t, 'highpass', 5000, 6000, 1, 0.07, 0.12);
      hiss(t + 0.3, 'highpass', 6000, 6500, 1, 0.05, 0.06);
    }
    beat++;
    next += 0.46;
  }
  timer = setTimeout(band, 120);
}
export function play(name) {
  if (on && A && N[name]) N[name](A.currentTime + 0.005);
}
export function toggle() {
  if (!A) start();
  on = !on;
  if (on) {
    A.resume();
    out.gain.setTargetAtTime(0.75, A.currentTime, 0.05);
    next = A.currentTime + 0.15;
    band();
    play('twang');
  } else {
    clearTimeout(timer);
    out.gain.setTargetAtTime(0, A.currentTime, 0.05);
    setTimeout(() => on || A.suspend(), 400);
  }
  return on;
}
document.addEventListener('visibilitychange', () => {
  if (A && on) {
    if (document.hidden) {
      clearTimeout(timer);
      A.suspend();
    } else {
      A.resume();
      next = A.currentTime + 0.15;
      band();
    }
  }
});
