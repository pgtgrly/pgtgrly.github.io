/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { output, rhythm } from './sound/page.js';
// Everything you can hear, made on the spot. Nothing plays until you ask for it.
export function band() {
  let ac,
    out,
    pipe,
    on = false,
    next = 0,
    here = 0;
  const now = () => ac.currentTime,
    env = (g, t, a, v, d) => {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(0.0004, t + a + d);
    };
  const osc = (type, f, t, d, v, to = out, f2) => {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    env(g, t, 0.008, v, d);
    o.connect(g).connect(to);
    o.start(t);
    o.stop(t + d + 0.1);
    return o;
  };
  const noise = (t, d, v, f, q = 1, type = 'bandpass', f2) => {
    const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate),
      c = b.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(),
      g = ac.createGain(),
      l = ac.createBiquadFilter();
    s.buffer = b;
    l.type = type;
    l.frequency.setValueAtTime(f, t);
    if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d);
    l.Q.value = q;
    env(g, t, 0.004, v, d);
    s.connect(l).connect(g).connect(out);
    s.start(t);
  };
  // a small set of pipes: two drones and a chanter that makes up its own tune
  const SC = [294, 330, 370, 392, 440, 494, 523, 587];
  let deg = 4;
  const tune = () => {
    if (!on) return;
    const t = now();
    while (next < t + 0.4) {
      const long = Math.random() < 0.28 ? 0.56 : 0.28;
      deg = Math.max(0, Math.min(7, deg + [-2, -1, -1, 1, 1, 2, 3, -3][(Math.random() * 8) | 0]));
      for (const [ty, m, v] of [
        ['sawtooth', 1, 0.1],
        ['square', 1.002, 0.035],
      ]) {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = ty;
        o.frequency.setValueAtTime(SC[Math.min(7, deg + 1)] * m, next);
        o.frequency.setValueAtTime(SC[deg] * m, next + 0.035);
        g.gain.setValueAtTime(0, next);
        g.gain.linearRampToValueAtTime(v, next + 0.01);
        g.gain.setValueAtTime(v, next + long - 0.03);
        g.gain.linearRampToValueAtTime(0, next + long);
        o.connect(g).connect(pipe.in);
        o.start(next);
        o.stop(next + long + 0.02);
      }
      next += long;
    }
  };
  const music = rhythm(120, tune);
  const make = () => {
    ac = output();
    const c = ac.createDynamicsCompressor();
    out = ac.createGain();
    out.gain.value = 0;
    out.connect(c).connect(ac.destination);
    const l = ac.createBiquadFilter(),
      g = ac.createGain();
    l.type = 'bandpass';
    l.frequency.value = 1150;
    l.Q.value = 0.5;
    g.gain.value = 0.0;
    l.connect(g).connect(out);
    pipe = { in: l, g };
    for (const [f, v] of [
      [146.8, 0.05],
      [147.3, 0.04],
      [73.4, 0.07],
    ]) {
      const o = ac.createOscillator(),
        q = ac.createGain();
      o.type = 'sawtooth';
      o.frequency.value = f;
      q.gain.value = v;
      o.connect(q).connect(l);
      o.start();
    }
  };
  const S = {
    fuse: (t) => noise(t, 2.3, 0.16, 5200, 0.8),
    bang: (t) => {
      noise(t, 1.1, 0.9, 900, 0.4, 'lowpass', 90);
      osc('sine', 120, t, 0.7, 0.8, out, 34);
      for (let i = 0; i < 24; i++)
        osc('sine', 1800 + Math.random() * 2600, t + 0.25 + Math.random() * 2, 0.22, 0.02);
    },
    tick: (t) => osc('sine', 2200 + Math.random() * 1400, t, 0.14, 0.03),
    goose: (t) => {
      for (const d of [0, 0.22]) {
        osc('sawtooth', 330, t + d, 0.17, 0.22, pipe2(), 270);
        osc('square', 660, t + d, 0.15, 0.05, pipe2(), 520);
      }
    },
    gosling: (t) => {
      osc('sine', 1900, t, 0.08, 0.1, out, 2600);
      osc('sine', 2100, t + 0.1, 0.08, 0.1, out, 2800);
    },
    mouse: (t) => osc('sine', 2600, t, 0.1, 0.1, out, 3600),
    cat: (t) => osc('sawtooth', 440, t, 0.5, 0.12, pipe2(), 600),
    mog: (t) => osc('sawtooth', 520, t, 0.35, 0.1, pipe2(), 380),
    jay: (t) => {
      for (let i = 0; i < 4; i++) osc('sine', 3000 + 400 * (i % 2), t + i * 0.07, 0.06, 0.07, out, 3900);
    },
    hop: (t) => osc('triangle', 210, t, 0.16, 0.22, out, 480),
  };
  let p2;
  const pipe2 = () => {
    if (!p2) {
      p2 = ac.createBiquadFilter();
      p2.type = 'bandpass';
      p2.frequency.value = 900;
      p2.Q.value = 1.2;
      p2.connect(out);
    }
    return p2;
  };
  return {
    play(n) {
      if (!on) return;
      (S[n] || S.hop)(now() + 0.01);
    },
    at(u, hush) {
      if (!on) return;
      const v =
        Math.max(
          0.22 * Math.max(0, 1 - Math.abs(u) * 2.2),
          0.16 * Math.max(0, 1 - Math.abs(u - 2.1 - 0.2) * 3),
          0.55 * Math.max(0, 1 - Math.abs(u - 3) * 1.8),
        ) * (hush ? 0.1 : 1);
      if (Math.abs(v - here) > 0.004) {
        here = v;
        pipe.g.gain.setTargetAtTime(v, now(), 0.25);
      }
    },
    toggle() {
      on = !on;
      if (!ac) make();
      music(on);
      if (on && !document.hidden) ac.resume();
      out.gain.setTargetAtTime(on ? 0.5 : 0, now(), 0.08);
      if (on) {
        next = now() + 0.1;
        here = -1;
        tune();
      }
      return on;
    },
  };
}
