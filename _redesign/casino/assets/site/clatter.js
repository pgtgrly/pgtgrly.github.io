/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the table sounds like: clay on clay, a card on felt, the ball in its track. Everything is struck on the spot, and only once you ask.
import { clamp } from './kit/shape.js';
export function clatter(w) {
  const A = new (window.AudioContext || window.webkitAudioContext)(),
    out = A.createGain(),
    lim = A.createDynamicsCompressor();
  out.gain.value = 0;
  out.connect(lim).connect(A.destination);
  const R = Math.random,
    buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate),
    d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
  // a small carpeted room
  const room = A.createConvolver(),
    ir = A.createBuffer(2, A.sampleRate * 0.5, A.sampleRate);
  for (let c = 0; c < 2; c++) {
    const x = ir.getChannelData(c);
    for (let i = 0, l = 0; i < x.length; i++) {
      l = l * 0.72 + (R() * 2 - 1) * 0.28;
      x[i] = l * Math.exp((-i / A.sampleRate) * 13);
    }
  }
  room.buffer = ir;
  const wet = A.createGain();
  wet.gain.value = 0.35;
  room.connect(wet).connect(out);
  const bus = (pan) => {
    const p = A.createStereoPanner();
    p.pan.value = clamp(pan, -0.8, 0.8);
    p.connect(out);
    p.connect(room);
    return p;
  };
  const env = (to, v, len, t = A.currentTime, up = 0.0008) => {
    const g = A.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + up);
    g.gain.exponentialRampToValueAtTime(0.0001, t + up + len);
    g.connect(to);
    return g;
  };
  const ring = (to, f, v, len, t = A.currentTime, end) => {
    const o = A.createOscillator();
    o.frequency.setValueAtTime(f, t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + len);
    o.connect(env(to, v, len, t));
    o.start(t);
    o.stop(t + len + 0.03);
  };
  const hiss = (to, f, q, v, len, t = A.currentTime, type = 'bandpass', up, end) => {
    const s = A.createBufferSource(),
      b = A.createBiquadFilter();
    s.buffer = buf;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    if (end) b.frequency.exponentialRampToValueAtTime(end, t + len);
    s.connect(b).connect(env(to, v, len, t, up));
    s.start(t, R() * 1.5);
    s.stop(t + len + (up || 0) + 0.03);
  };
  const hit = {
    clay(v, to, t) {
      const k = 0.88 + R() * 0.26;
      ring(to, 2350 * k, 0.1 * v, 0.03, t);
      ring(to, 3720 * k, 0.07 * v, 0.02, t);
      ring(to, 5480 * k, 0.035 * v, 0.012, t);
      hiss(to, 4200 * k, 1.2, 0.16 * v, 0.014, t);
    },
    felt(v, to, t) {
      ring(to, 170 + R() * 60, 0.16 * v, 0.055, t, 90);
      hiss(to, 900, 0.7, 0.1 * v, 0.03, t);
    },
    card(v, to, t) {
      hiss(to, 2100 + R() * 900, 0.8, 0.15 * v, 0.035, t);
      ring(to, 240, 0.05 * v, 0.03, t);
    },
    slide(v, to, t) {
      hiss(to, 1500, 0.7, 0.09, 0.34, t, 'bandpass', 0.05, 4200);
    },
    die(v, to, t) {
      const k = 0.9 + R() * 0.2;
      ring(to, 1180 * k, 0.12 * v, 0.035, t);
      ring(to, 2630 * k, 0.08 * v, 0.022, t);
      ring(to, 210, 0.13 * v, 0.05, t);
    },
    fret(v, to, t) {
      const k = 0.9 + R() * 0.25;
      ring(to, 1900 * k, 0.12 * v, 0.06, t);
      ring(to, 3120 * k, 0.1 * v, 0.09, t);
      hiss(to, 3000, 1, 0.1 * v, 0.012, t);
    },
    drop(v, to, t) {
      hit.fret(1, to, t);
      hit.felt(0.7, to, t);
    },
    stop(v, to, t) {
      ring(to, 320, 0.13, 0.05, t);
      ring(to, 1450, 0.07, 0.04, t);
      hiss(to, 2400, 2, 0.1, 0.02, t);
    },
    tile(v, to, t) {
      ring(to, 2900 + R() * 500, 0.09, 0.03, t);
      ring(to, 1500, 0.05, 0.03, t);
    },
    lever(v, to, t) {
      for (let i = 0; i < 7; i++) hit.stop(0.6, to, t + i * 0.035);
    },
    rake(v, to, t) {
      for (const s of [0, 0.13]) {
        ring(to, 420, 0.16, 0.07, t + s);
        ring(to, 980, 0.06, 0.04, t + s);
        hit.felt(0.8, to, t + s);
      }
    },
    throw(v, to, t) {
      for (let i = 0; i < 6; i++) hit.die(0.3 + R() * 0.3, to, t + i * 0.045 + R() * 0.02);
    },
    house(v, to, t) {
      for (let i = 0; i < 26; i++) hit.card(0.3 + R() * 0.5, to, t + R() * R() * 1.1);
    },
    boom(v, to, t) {
      ring(to, 120, 0.85, 0.9, t, 26);
      hiss(to, 1400, 0.4, 0.55, 0.75, t, 'lowpass', 0.002, 90);
      for (let i = 0; i < 40; i++) hit.clay(0.25 + R() * 0.5, to, t + 1.1 + R() * 1.5);
    },
  };
  // the ball going round, and the fuse
  const loop = (type, f, q) => {
      const s = A.createBufferSource(),
        b = A.createBiquadFilter(),
        g = A.createGain(),
        p = A.createStereoPanner();
      s.buffer = buf;
      s.loop = true;
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      g.gain.value = 0;
      s.connect(b).connect(g).connect(p);
      p.connect(out);
      p.connect(room);
      s.start();
      return { b, g, p };
    },
    roll = loop('bandpass', 420, 2.4),
    fuse = loop('highpass', 5200, 0.4),
    spin = loop('bandpass', 160, 1.4);
  let budget = 0,
    last = 0,
    on = false;
  const f = (name, v = 0.7, pan = 0) => {
    if (!on || !hit[name] || A.state !== 'running') return;
    const now = A.currentTime;
    budget = Math.max(0, budget - (now - last) * 55);
    last = now;
    if (budget > 9 && name !== 'boom') return;
    budget++;
    if (v < 0.03) return;
    hit[name](clamp(v, 0.12, 1), bus(pan), now + R() * 0.006);
  };
  w.every(() => {
    if (!on) return;
    const s = w.studio,
      near = clamp(1.6 - Math.abs(w.u - 1) * 2.2),
      t = A.currentTime,
      b = s?.ball,
      go = b?.on ? clamp(Math.abs(b.va) / 5) : 0,
      set = (p, v) => p.setTargetAtTime(v, t, 0.06);
    set(roll.g.gain, near * go * (b?.r > 5 ? 0.2 : 0.05));
    set(roll.b.frequency, 240 + go * 520);
    if (b) set(roll.p.pan, Math.cos(b.a) * 0.6 - 0.2);
    set(spin.g.gain, near * 0.035);
    set(fuse.g.gain, near * (s?.fuse >= 0 ? 0.1 + Math.random() * 0.08 : 0.012));
  });
  return (v) => {
    on = v;
    if (v) {
      A.resume();
      w.click = f;
    }
    out.gain.setTargetAtTime(v ? 0.8 : 0, A.currentTime, 0.08);
    if (!v)
      setTimeout(() => {
        if (!on) A.suspend();
      }, 500);
  };
}
