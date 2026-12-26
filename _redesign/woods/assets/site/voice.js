/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What it sounds like: a drone that follows the light, birds, puffs.
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { $ } from './woods.js';
import { S } from './mood.js';
import { wake } from './scene.js';

/* sound, all of it made here: wind, water, one bird, and a chord they slowly agree on */

export const say = $('[data-sound]');
const CHORD = [146.83, 220, 293.66, 369.99, 440, 554.37];
export const voice = (dt, O) => {
  if (!state.au?.on) return;
  const t = state.au.c.currentTime,
    tune = clamp((O.col + O.swell) * 0.5, 0, 1);
  state.au.out.gain.setTargetAtTime(0.55, t, 0.8);
  state.au.wind.frequency.setTargetAtTime(
    420 + 260 * Math.sin(S.T * 0.21) + 200 * Math.sin(S.T * 0.057),
    t,
    0.6,
  );
  state.au.windG.gain.setTargetAtTime((0.1 + 0.06 * Math.sin(S.T * 0.17)) * (1 - 0.45 * tune), t, 0.6);
  state.au.waterG.gain.setTargetAtTime(S.main?.brook ? 0.16 : 0.035, t, 0.8);
  state.au.comb.forEach((g, i) =>
    g.gain.setTargetAtTime(tune * (0.55 + 0.45 * Math.sin(S.T * 0.95 + i)) * 0.9, t, 0.7),
  );
  if ((state.au.next -= dt) < 0) {
    state.au.next = 4 + 7 * Math.random();
    bird(tune);
  }
};
const bird = (tune) => {
  const { c } = state.au,
    t0 = c.currentTime + 0.05,
    n = 3 + Math.floor(Math.random() * 4),
    base = tune > 0.4 ? CHORD[3 + Math.floor(Math.random() * 3)] * 4 : 2100 + Math.random() * 900,
    pan = c.createStereoPanner?.(),
    o = c.createOscillator(),
    g = c.createGain();
  o.type = 'sine';
  g.gain.value = 0;
  for (let i = 0; i < n; i++) {
    const s = t0 + i * 0.21 + Math.random() * 0.03,
      f =
        tune > 0.4
          ? (CHORD[Math.floor(Math.random() * 6)] * (base > 1600 ? 8 : 6)) / 1.5
          : base * (1 + 0.22 * Math.sin(i * 2.3));
    o.frequency.setValueAtTime(f * 1.12, s);
    o.frequency.exponentialRampToValueAtTime(f, s + 0.09);
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(0.035, s + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, s + 0.17);
  }
  o.connect(g);
  if (pan) {
    pan.pan.value = Math.random() * 1.6 - 0.8;
    g.connect(pan).connect(state.au.out);
  } else g.connect(state.au.out);
  g.connect(state.au.verb);
  o.start(t0);
  o.stop(t0 + n * 0.24 + 0.3);
};
export const puffSound = () => {
    if (!state.au?.on) return;
    const { c } = state.au,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime;
    s.buffer = state.au.buf;
    s.loop = true;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(90, t + 1.1);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    s.connect(f).connect(g).connect(state.au.out);
    g.connect(state.au.verb);
    s.start(t);
    s.stop(t + 1.8);
  },
  touchSound = () => {
    if (!state.au?.on) return;
    const { c } = state.au,
      t = c.currentTime;
    [0, 2, 4].forEach((k, i) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'triangle';
      o.frequency.value = CHORD[k];
      g.gain.setValueAtTime(0, t + i * 0.28);
      g.gain.linearRampToValueAtTime(0.05, t + i * 0.28 + 0.2);
      g.gain.exponentialRampToValueAtTime(0.0006, t + i * 0.28 + 3);
      o.connect(g).connect(state.au.verb);
      o.start(t + i * 0.28);
      o.stop(t + i * 0.28 + 3.1);
    });
  };
export const loud = () => {
  const on = say.getAttribute('aria-pressed') !== 'true';
  if (on && !state.au) {
    const c = new (window.AudioContext || window.webkitAudioContext)(),
      out = c.createGain(),
      n = c.sampleRate * 4,
      buf = c.createBuffer(1, n, c.sampleRate),
      d = buf.getChannelData(0);
    let b0 = 0;
    for (let i = 0; i < n; i++) {
      b0 = 0.985 * b0 + 0.12 * (Math.random() * 2 - 1);
      d[i] = b0;
    }
    for (let i = 0; i < 4000; i++) d[i] = mix(d[n - 4000 + i], d[i], i / 4000);
    out.gain.value = 0;
    out.connect(c.destination);
    const src = () => {
        const s = c.createBufferSource();
        s.buffer = buf;
        s.loop = true;
        s.loopEnd = 3.9;
        s.start(0, Math.random() * 3);
        return s;
      },
      wind = c.createBiquadFilter(),
      windG = c.createGain(),
      wat = c.createBiquadFilter(),
      waterG = c.createGain(),
      ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate),
      verb = c.createConvolver(),
      vg = c.createGain();
    for (let k = 0; k < 2; k++) {
      const q = ir.getChannelData(k);
      for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.2;
    }
    verb.buffer = ir;
    vg.gain.value = 0.5;
    verb.connect(vg).connect(out);
    wind.type = 'bandpass';
    wind.Q.value = 0.5;
    windG.gain.value = 0;
    src().connect(wind).connect(windG).connect(out);
    wat.type = 'bandpass';
    wat.frequency.value = 1500;
    wat.Q.value = 0.8;
    waterG.gain.value = 0;
    src().connect(wat).connect(waterG).connect(out);
    const cs = src(),
      comb = CHORD.map((f) => {
        const a = c.createBiquadFilter(),
          g = c.createGain();
        a.type = 'bandpass';
        a.frequency.value = f;
        a.Q.value = 70;
        g.gain.value = 0;
        cs.connect(a).connect(g);
        g.connect(out);
        g.connect(verb);
        return g;
      });
    state.au = { c, out, buf, wind, windG, waterG, verb, comb, next: 2 };
  }
  if (state.au) {
    state.au.on = on;
    on
      ? state.au.c.resume()
      : (state.au.out.gain.setTargetAtTime(0, state.au.c.currentTime, 0.2),
        setTimeout(() => state.au.on || state.au.c.suspend(), 900));
  }
  say.setAttribute('aria-pressed', on);
  say.textContent = on ? 'Sound off' : 'Sound on';
  wake();
};
