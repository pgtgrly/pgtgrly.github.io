/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { output } from '../sound/page.js';
// Everything you hear is made here: filtered noise for fat, gas and cloth, a few bent sines for metal and wood.
export function sounds() {
  let c,
    out,
    on = false,
    noise,
    fat,
    gas,
    air,
    simmer,
    spit = 0;
  const loop = (t, f0, q) => {
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = t;
    f.frequency.value = f0;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(out);
    s.start(0, Math.random());
    return { f, g };
  };
  const puff = (at, len, f0, q, v, type = 'bandpass') => {
    if (!on) return;
    const t = c.currentTime + at,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = noise;
    f.type = type;
    f.frequency.value = f0;
    f.Q.value = q;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random());
    s.stop(t + len + 0.02);
  };
  const tone = (at, len, f0, f1, v, type = 'sine') => {
    if (!on) return;
    const t = c.currentTime + at,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0006, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  };
  const set = (l, v, k = 0.15) => l.g.gain.setTargetAtTime(v, c.currentTime, k);
  return {
    get on() {
      return on;
    },
    toggle() {
      on = !on;
      if (on && !c) {
        c = output();
        out = c.createGain();
        out.gain.value = 0;
        out.connect(c.destination);
        noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        fat = loop('highpass', 3600, 0.4);
        gas = loop('lowpass', 420, 0.5);
        air = loop('bandpass', 900, 0.6);
        simmer = loop('lowpass', 240, 2);
      }
      if (c) {
        if (on && !document.hidden) c.resume();
        out.gain.setTargetAtTime(on ? 0.55 : 0, c.currentTime, 0.08);
      }
      return on;
    },
    // wet: how much water is leaving the pan this moment; fire: the flame; near: how close the pan is
    room({ wet, fire, near, soup }, dt) {
      if (!on) return;
      set(fat, near * Math.min(0.34, wet * 1.5 + fire * 0.012));
      set(gas, near * fire * 0.1);
      set(simmer, soup * 0.05);
      spit += dt * near * wet * 60;
      while (spit > 1) {
        spit -= Math.random() * 1.6 + 0.2;
        puff(
          Math.random() * 0.1,
          0.012 + Math.random() * 0.03,
          2600 + Math.random() * 5200,
          5,
          0.1 + 0.34 * Math.random() ** 3,
        );
      }
    },
    wipe(v) {
      if (on) set(air, Math.min(0.22, v * 0.1), 0.05);
    },
    gas() {
      for (let i = 0; i < 3; i++) puff(i * 0.09, 0.012, 3800, 3, 0.5);
      puff(0.28, 0.35, 260, 0.7, 0.5, 'lowpass');
    },
    tap() {
      puff(0, 0.015, 2400, 3, 0.4);
    },
    pour() {
      tone(0, 0.1, 210 + Math.random() * 120, 330 + Math.random() * 160, 0.05);
    },
    slap() {
      puff(0, 0.12, 700, 0.8, 0.7);
      puff(0.02, 0.5, 5200, 0.6, 0.24, 'highpass');
    },
    whoosh() {
      puff(0, 0.24, 1100, 0.8, 0.16);
    },
    chop() {
      tone(0, 0.06, 210, 90, 0.5);
      puff(0, 0.035, 1900, 1.2, 0.55);
      puff(-0, 0.05, 5200, 2, 0.12);
    },
    drop(k = 1) {
      puff(0, 0.03, 1500 + Math.random() * 1500, 2, 0.1 * k);
    },
    plop() {
      tone(0, 0.09, 420, 190, 0.12);
    },
    bell() {
      for (const [f, v, l] of [
        [2093, 0.3, 2.6],
        [4186 * 1.01, 0.12, 1.5],
        [5620, 0.07, 0.9],
        [1046, 0.05, 1.4],
      ])
        tone(0, l, f, f * 0.999, v);
    },
    tick() {
      puff(0, 0.01, 4200, 6, 0.22);
    },
    ring() {
      for (let i = 0; i < 26; i++) tone(i * 0.055, 0.07, 2700, 2650, 0.13, 'triangle');
    },
    fuse() {
      puff(0, 2.5, 5200, 0.8, 0.13);
    },
    pop() {
      tone(0, 0.035, 700 + Math.random() * 500, 200, 0.16);
      puff(0, 0.02, 2400, 1, 0.2);
    },
    bang() {
      tone(0, 0.4, 150, 38, 0.9);
      puff(0, 0.5, 300, 0.6, 1.1, 'lowpass');
      tone(0.02, 1.1, 640, 610, 0.12, 'triangle');
    },
    lid() {
      for (let i = 0; i < 6; i++) tone(i * 0.06 * (1 - i * 0.06), 0.16, 900 + i * 40, 880, 0.1, 'triangle');
    },
    print() {
      for (let i = 0; i < 20; i++) puff(i * 0.065, 0.03, 2900, 2, 0.1);
    },
    bite() {
      for (let i = 0; i < 4; i++) puff(i * 0.05, 0.04, 1400 + Math.random() * 1200, 1.4, 0.24);
    },
    shake() {
      for (let i = 0; i < 9; i++) puff(i * 0.03 + Math.random() * 0.02, 0.02, 6200, 3, 0.1);
    },
    off() {
      puff(0, 0.02, 1700, 3, 0.6);
      tone(0, 0.03, 900, 400, 0.2);
    },
  };
}
