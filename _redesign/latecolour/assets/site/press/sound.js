/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { output } from '../sound/page.js';
// Sounds made on the spot: a wooden click when a colour comes home, a soft thud, wings, and one bang.
export function sound() {
  const c = output(),
    out = c.createGain();
  out.gain.value = 0.5;
  out.connect(c.destination);
  const n = c.sampleRate,
    buf = c.createBuffer(1, n, n),
    d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const env = (g, a, l) => {
      const t = c.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t + l);
    },
    tone = (f, f2, a, l, type = 'sine') => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + l);
      env(g, a, l);
      o.connect(g).connect(out);
      o.start();
      o.stop(c.currentTime + l + 0.02);
    },
    hiss = (f, q, a, l, type = 'bandpass') => {
      const s = c.createBufferSource(),
        k = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = buf;
      s.loop = true;
      k.type = type;
      k.frequency.value = f;
      k.Q.value = q;
      env(g, a, l);
      s.connect(k).connect(g).connect(out);
      s.start(c.currentTime, Math.random());
      s.stop(c.currentTime + l + 0.02);
    };
  const tasks = new Set();
  const later = (play, ms) => {
    const h = setTimeout(() => {
      tasks.delete(h);
      if (!document.hidden) play();
    }, ms);
    tasks.add(h);
  };
  const clear = () => {
    for (const h of tasks) clearTimeout(h);
    tasks.clear();
  };
  let lastTap = 0;
  return {
    click: (k) => {
      hiss(2600 - k * 380, 6, 0.5, 0.035);
      tone(900 - k * 120, 300, 0.12, 0.04, 'triangle');
    },
    tap: () => {
      if (c.currentTime - lastTap > 0.07) {
        lastTap = c.currentTime;
        hiss(1900, 5, 0.12, 0.03);
      }
    },
    thud: (f) => {
      tone(150, 55, 0.4 * f, 0.16);
      hiss(420, 1, 0.16 * f, 0.09);
    },
    tick: () => hiss(3400, 4, 0.3, 0.03),
    flap: () => {
      for (let i = 0; i < 5; i++) later(() => hiss(800 + i * 60, 0.8, 0.1, 0.06), i * 75);
    },
    boom: () => {
      tone(110, 26, 0.9, 1.3);
      hiss(500, 0.5, 0.8, 0.9, 'lowpass');
      later(() => hiss(1500, 0.7, 0.2, 0.8), 90);
    },
    start() {
      if (!document.hidden) c.resume();
      out.gain.setTargetAtTime(0.5, c.currentTime, 0.008);
    },
    hide(hidden) {
      if (hidden) {
        clear();
        c.suspend();
      } else c.resume();
    },
    stop() {
      clear();
      out.gain.setTargetAtTime(0, c.currentTime, 0.012);
    },
  };
}
