/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { output } from './sound/page.js';
// What a board sounds like if you put your ear to it. Worked out here; nothing is played back.
export function make() {
  const A = output(),
    out = A.createGain(),
    R = A.sampleRate;
  out.gain.value = 0;
  out.connect(A.destination);
  const nb = A.createBuffer(1, R, R),
    nd = nb.getChannelData(0);
  for (let i = 0; i < R; i++) nd[i] = Math.random() * 2 - 1;
  let busy = 0,
    hum = null;
  const env = (g, v, a, d) => {
      const t = A.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(1e-4, t + a + d);
    },
    tone = (f, v, d, type = 'sine', to = f, a = 0.003) => {
      const o = A.createOscillator(),
        g = A.createGain();
      o.type = type;
      o.frequency.value = f;
      if (to !== f) o.frequency.exponentialRampToValueAtTime(to, A.currentTime + a + d);
      env(g, v, a, d);
      o.connect(g).connect(out);
      o.start();
      o.stop(A.currentTime + a + d + 0.1);
    },
    hiss = (f, q, v, d, type = 'bandpass', a = 0.003) => {
      const s = A.createBufferSource(),
        k = A.createBiquadFilter(),
        g = A.createGain();
      s.buffer = nb;
      s.loop = true;
      k.type = type;
      k.frequency.value = f;
      k.Q.value = q;
      env(g, v, a, d);
      s.connect(k).connect(g).connect(out);
      s.start(0, Math.random());
      s.stop(A.currentTime + a + d + 0.1);
    };
  return {
    on(q) {
      if (q && !document.hidden) A.resume();
      out.gain.setTargetAtTime(q ? 0.5 : 0, A.currentTime, 0.08);
      if (q && !hum) {
        hum = A.createGain();
        hum.gain.value = 0.012;
        for (const [f, v] of [
          [100, 1],
          [200, 0.5],
          [300, 0.22],
          [600, 0.06],
        ]) {
          const o = A.createOscillator(),
            g = A.createGain();
          o.frequency.value = f;
          g.gain.value = v;
          o.connect(g).connect(hum);
          o.start();
        }
        hum.connect(out);
      }
    },
    click() {
      hiss(3200, 4, 0.25, 0.025);
      tone(1900, 0.06, 0.03, 'square');
    },
    lift() {
      hiss(2400, 3, 0.12, 0.05);
      tone(420, 0.06, 0.09, 'triangle', 760);
    },
    land(w, v) {
      const n = performance.now();
      if (n - busy < 25) return;
      busy = n;
      const k = Math.min(1, v);
      tone(900 / (w * 0.3 + 0.6), 0.13 * k, 0.06, 'triangle', 300 / (w * 0.3 + 0.6));
      hiss(2600 / (w * 0.2 + 0.6), 3, 0.2 * k, 0.03);
    },
    snip() {
      hiss(5200, 2, 0.3, 0.06);
      tone(2600, 0.08, 0.05, 'sawtooth', 200);
    },
    solder() {
      hiss(4200, 0.7, 0.1, 0.5, 'highpass', 0.05);
      tone(660, 0.05, 0.3, 'sine', 880);
    },
    squeak() {
      tone(700, 0.12, 0.16, 'sine', 1500);
    },
    charge(s) {
      tone(90, 0.2, 0.1, 'sawtooth', 1400, s);
      hiss(5000, 1, 0.14, 0.1, 'bandpass', s);
    },
    boom() {
      tone(120, 0.9, 1.1, 'sine', 28);
      hiss(420, 0.6, 0.9, 0.9, 'lowpass');
      hiss(3000, 0.8, 0.4, 0.3);
    },
  };
}
