/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The court by ear: stone on stone, birds, rain, water, and the night. Nothing plays until the button is pressed.
import { signal } from './page.js';
import { output } from './sound/page.js';
export function noises(button) {
  let ac,
    out,
    room,
    on = false,
    buf,
    bed = {},
    next = 0,
    tooth = 0;
  const N = () => {
    const s = ac.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    return s;
  };
  const start = () => {
    ac = output();
    out = ac.createGain();
    out.gain.value = 0.55;
    const c = ac.createDynamicsCompressor();
    out.connect(c).connect(ac.destination);
    buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const b = buf.getChannelData(0);
    for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 1.5, ac.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
    }
    room = ac.createConvolver();
    room.buffer = ir;
    const w = ac.createGain();
    w.gain.value = 0.22;
    room.connect(w).connect(out);
    for (const [k, type, f, q] of [
      ['grind', 'lowpass', 150, 0.8],
      ['scrape', 'bandpass', 620, 1.2],
      ['rain', 'highpass', 2600, 0.4],
      ['drip', 'lowpass', 900, 0.3],
      ['water', 'bandpass', 1100, 0.5],
      ['leaves', 'bandpass', 480, 0.4],
    ]) {
      const s = N(),
        a = ac.createBiquadFilter(),
        g = ac.createGain();
      a.type = type;
      a.frequency.value = f;
      a.Q.value = q;
      g.gain.value = 0;
      s.connect(a).connect(g);
      g.connect(out);
      s.start(0, Math.random() * 2);
      bed[k] = g.gain;
    }
  };
  button?.addEventListener(
    'click',
    () => {
      on = !on;
      button.setAttribute('aria-pressed', on);
      button.textContent = on ? 'Sound off' : 'Sound on';
      if (on && !ac) start();
      on ? ac.resume() : ac?.suspend();
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    on = false;
    ac?.suspend();
  });
  const tone = (f0, f1, len, g, type = 'sine', d = 0) => {
    const o = ac.createOscillator(),
      a = ac.createGain(),
      t = ac.currentTime + d;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len);
    a.gain.setValueAtTime(0.0005, t);
    a.gain.linearRampToValueAtTime(g, t + Math.min(0.02, len * 0.2));
    a.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(a);
    a.connect(out);
    a.connect(room);
    o.start(t);
    o.stop(t + len + 0.02);
  };
  const hit = (f, q, len, g, type = 'bandpass', d = 0) => {
    const s = N(),
      b = ac.createBiquadFilter(),
      a = ac.createGain(),
      t = ac.currentTime + d;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    a.gain.setValueAtTime(g, t);
    a.gain.exponentialRampToValueAtTime(0.0005, t + len);
    s.connect(b).connect(a);
    a.connect(out);
    a.connect(room);
    s.start(t, Math.random() * 2);
    s.stop(t + len + 0.02);
  };
  const knock = (g = 0.5, k = 1) => {
    hit(210 * k, 5, 0.16, g);
    hit(1500 * k, 2, 0.035, g * 0.35);
    tone(96 * k, 58 * k, 0.16, g * 0.5);
  };
  return {
    step(speed, day, { rain, night, pour }) {
      if (!on) return;
      const t = ac.currentTime,
        v = Math.min(1, Math.abs(speed) / 60),
        set = (k, x) => bed[k].setTargetAtTime(x, t, 0.25);
      set('grind', Math.min(0.8, Math.abs(speed) * 0.05) * (0.5 + 0.5 * v));
      set('scrape', 0.1 * v);
      set('rain', 0.055 * rain);
      set('drip', 0.16 * rain);
      set('water', 0.13 * pour);
      set('leaves', 0.012 * (1 - night));
      const k = Math.floor(day);
      if (k !== tooth) {
        if (Math.abs(speed) < 14) knock(0.34, 0.9 + Math.random() * 0.2);
        else if (Math.random() < 0.3) knock(0.2, 0.8 + Math.random() * 0.5);
        tooth = k;
      }
      if (t > next) {
        next = t + 0.5 + Math.random() * (night > 0.5 ? 0.5 : 2.6);
        if (rain > 0.5) hit(1800 + Math.random() * 1500, 9, 0.05, 0.1);
        else if (night > 0.5) {
          const f = 3900 + Math.random() * 500;
          for (let i = 0; i < 4; i++) tone(f, f * 0.99, 0.035, 0.022, 'sine', i * 0.055);
          if (Math.random() < 0.1) for (let i = 0; i < 5; i++) tone(520, 300, 0.13, 0.03, 'sine', i * 0.22);
        } else if (Math.random() < 0.5) {
          const f = 1700 + Math.random() * 1500;
          for (let i = 0; i < 2 + Math.random() * 4; i++)
            tone(
              f * (1 + Math.random() * 0.2),
              f * (0.75 + Math.random() * 0.4),
              0.1 + Math.random() * 0.1,
              0.035,
              'sine',
              i * 0.16,
            );
        } else if (Math.random() < 0.35)
          for (let i = 0; i < 4; i++) {
            tone(640, 520, 0.1, 0.035, 'sawtooth', i * 0.3);
            hit(1100, 6, 0.08, 0.05, 'bandpass', i * 0.3);
          }
      }
    },
    stone() {
      if (on) knock(0.6, 0.72);
    },
    fuse() {
      if (!on) return;
      for (let i = 0; i < 12; i++) hit(4200 + i * 260, 1.4, 0.13, 0.07 + 0.006 * i, 'bandpass', i * 0.095);
    },
    bang() {
      if (!on) return;
      hit(340, 0.5, 1.5, 0.9, 'lowpass');
      tone(120, 32, 1.1, 0.7);
      hit(2400, 0.8, 0.25, 0.25);
      for (let i = 0; i < 9; i++)
        hit(700 + Math.random() * 1600, 5, 0.06, 0.14, 'bandpass', 0.35 + Math.random() * 1.2);
    },
    thud(i = 0) {
      if (!on) return;
      knock(0.7, 0.75 + i * 0.1);
    },
    splash() {
      if (!on) return;
      hit(900, 0.7, 0.5, 0.3, 'lowpass');
      hit(2600, 1, 0.22, 0.12);
    },
    cheer() {
      if (!on) return;
      [523, 659, 784].forEach((f, i) => tone(f, f, 0.22, 0.09, 'triangle', i * 0.11));
    },
  };
}
