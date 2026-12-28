/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { output, rhythm } from './sound/page.js';
// What it sounds like down there.

export function noises() {
  const a = output(),
    out = a.createGain(),
    n = a.createBuffer(1, a.sampleRate * 3, a.sampleRate),
    d = n.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) {
    b = b * 0.985 + (Math.random() * 2 - 1) * 0.1;
    d[i] = b;
  }
  out.gain.value = 0;
  out.connect(a.destination);
  const hum = a.createBufferSource(),
    lp = a.createBiquadFilter(),
    g = a.createGain();
  hum.buffer = n;
  hum.loop = true;
  lp.type = 'lowpass';
  lp.frequency.value = 170;
  g.gain.value = 0.9;
  hum.connect(lp).connect(g).connect(out);
  hum.start();
  for (const [f, v] of [
    [41, 0.07],
    [61.7, 0.04],
    [82.6, 0.02],
  ]) {
    const o = a.createOscillator(),
      w = a.createGain();
    o.frequency.value = f;
    w.gain.value = v;
    o.connect(w).connect(out);
    o.start();
  }
  const tone = (f0, f1, len, v, type = 'sine') => {
    if (!playing || document.hidden) return;
    const o = a.createOscillator(),
      w = a.createGain(),
      t0 = a.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    w.gain.setValueAtTime(0, t0);
    w.gain.linearRampToValueAtTime(v, t0 + Math.min(0.05, len * 0.3));
    w.gain.exponentialRampToValueAtTime(0.0005, t0 + len);
    o.connect(w).connect(out);
    o.start(t0);
    o.stop(t0 + len + 0.05);
  };
  let playing = false;
  const events = new Set();
  const later = (fn, ms) => {
    const id = window.setTimeout(() => {
      events.delete(id);
      if (playing && !document.hidden) fn();
    }, ms);
    events.add(id);
  };
  const call = rhythm(2600, () => {
    const r = Math.random();
    if (r < 0.3) {
      const f = 120 + Math.random() * 90;
      tone(f, f * (0.6 + Math.random()), 2.6, 0.05);
      later(() => tone(f * 1.2, f * 0.7, 1.8, 0.035), 1500);
    } else if (r < 0.8)
      for (let i = 0; i < 4; i++)
        later(
          () => tone(380 + Math.random() * 500, 900 + Math.random() * 700, 0.09, 0.03),
          i * 90 * Math.random() * 3,
        );
  });
  return {
    boom() {
      if (!playing || document.hidden) return;
      tone(95, 24, 2.6, 0.9);
      const s = a.createBufferSource(),
        f = a.createBiquadFilter(),
        w = a.createGain(),
        t0 = a.currentTime;
      s.buffer = n;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(1400, t0);
      f.frequency.exponentialRampToValueAtTime(60, t0 + 2.4);
      w.gain.setValueAtTime(3.4, t0);
      w.gain.exponentialRampToValueAtTime(0.001, t0 + 2.8);
      s.connect(f).connect(w).connect(out);
      s.start();
      s.stop(t0 + 3);
    },
    click() {
      tone(1400, 700, 0.03, 0.12, 'square');
    },
    tick() {
      tone(720, 540, 0.22, 0.07);
      tone(1440, 1080, 0.12, 0.02);
    },
    low() {
      tone(74, 52, 1.3, 0.55);
      tone(148, 104, 1.0, 0.16);
      tone(222, 158, 0.7, 0.05, 'triangle');
    },
    chime(k) {
      for (let i = 0; i < k; i++)
        later(
          () =>
            tone(
              330 * 2 ** ([0, 4, 7, 11, 14][i] / 12),
              331 * 2 ** ([0, 4, 7, 11, 14][i] / 12),
              0.8,
              0.1,
              'triangle',
            ),
          i * 90,
        );
    },
    start() {
      playing = true;
      call(true);
      if (!document.hidden) a.resume();
      out.gain.setTargetAtTime(0.8, a.currentTime, 0.06);
    },
    stop() {
      playing = false;
      call(false);
      for (const event of events) clearTimeout(event);
      events.clear();
      out.gain.setTargetAtTime(0, a.currentTime, 0.025);
    },
  };
}
