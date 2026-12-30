/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the city sounds like: water, a few birds, and the star, which hums louder the nearer you are and the more you feed it. Made on the spot, and only once you ask.
import { output } from './sound/page.js';
import { STAR } from './place.js';
import { U } from './stone.js';
import { clamp, mix } from './kit/shape.js';
export function hum(w) {
  const { signal } = w;
  const sources = new Set();
  // Loops and the tails of one-shot sounds can outlive a lost canvas.
  const voice = (source) => {
    sources.add(source);
    source.onended = () => sources.delete(source);
    return source;
  };
  const A = output(),
    out = A.createGain();
  out.gain.value = 0;
  const lim = A.createDynamicsCompressor();
  out.connect(lim).connect(A.destination);
  const G = (v, to = out) => {
      const g = A.createGain();
      g.gain.value = v;
      g.connect(to);
      return g;
    },
    F = (type, f, q, to) => {
      const b = A.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      b.connect(to);
      return b;
    };
  const buf = A.createBuffer(1, A.sampleRate * 3, A.sampleRate),
    d = buf.getChannelData(0);
  for (let i = 0, l = 0; i < d.length; i++) {
    l = l * 0.985 + (Math.random() * 2 - 1) * 0.1;
    d[i] = l;
  }
  const noise = (to) => {
    const s = voice(A.createBufferSource());
    s.buffer = buf;
    s.loop = true;
    s.connect(to);
    s.start();
    return s;
  };
  // a stone space to be in
  const room = A.createConvolver(),
    small = w.soft || w.look.low,
    ir = A.createBuffer(small ? 1 : 2, A.sampleRate * (small ? 1.3 : 2.6), A.sampleRate);
  for (let c = 0; c < ir.numberOfChannels; c++) {
    const q = ir.getChannelData(c);
    for (let i = 0; i < q.length; i++) {
      const decay = 1 - i / q.length;
      q[i] = (Math.random() * 2 - 1) * decay * decay * decay;
    }
  }
  room.buffer = ir;
  room.connect(G(0.35));
  const wet = G(1);
  wet.connect(room);
  const water = G(0.22),
    wf = F('bandpass', 700, 0.6, water);
  noise(wf);
  const star = G(0, wet),
    osc = [55, 82.6, 110.5, 165.2, 220.9].map((f, i) => {
      const o = voice(A.createOscillator());
      o.type = i < 2 ? 'sawtooth' : 'sine';
      o.frequency.value = f;
      o.connect(F('lowpass', 240 + i * 160, 0.5, G([0.3, 0.16, 0.22, 0.12, 0.07][i], star)));
      o.start();
      return [o, f];
    }),
    fire = G(0, wet);
  noise(F('lowpass', 160, 1, fire));
  const chirp = () => {
    const t = A.currentTime,
      o = voice(A.createOscillator()),
      g = G(0, wet),
      f = 2100 + Math.random() * 1700,
      n = 2 + Math.floor(Math.random() * 4);
    o.connect(g);
    for (let i = 0; i < n; i++) {
      const s = t + i * 0.13;
      o.frequency.setValueAtTime(f, s);
      o.frequency.exponentialRampToValueAtTime(f * (Math.random() < 0.5 ? 1.35 : 0.74), s + 0.08);
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.022, s + 0.015);
      g.gain.linearRampToValueAtTime(0, s + 0.1);
    }
    o.start(t);
    o.stop(t + n * 0.13 + 0.1);
  };
  const boom = (f, len, v) => {
    const t = A.currentTime,
      o = voice(A.createOscillator()),
      g = G(0, wet),
      n = voice(A.createBufferSource()),
      ng = G(0, wet);
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.3, t + len);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g);
    o.start(t);
    o.stop(t + len);
    n.buffer = buf;
    ng.gain.setValueAtTime(v * 2.4, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + len * 0.7);
    n.connect(F('lowpass', 900, 0.5, ng));
    n.start(t);
    n.stop(t + len);
  };
  let echo = 0,
    hush = 0,
    next = 2,
    on = false;
  w.every((dt) => {
    if (!on) return;
    const near = clamp(1 - Math.hypot(w.P.x - STAR[0], w.P.z - STAR[2]) / 280),
      k = U.uWake.value,
      f = U.uFeed.value,
      t = A.currentTime;
    star.gain.setTargetAtTime((0.1 + 0.5 * near * near) * (0.35 + 0.5 * k + 1.1 * f), t, 0.15);
    fire.gain.setTargetAtTime(near * (0.5 + k + 2 * f) * 0.5, t, 0.2);
    for (const [o, q] of osc) o.frequency.setTargetAtTime(q * mix(1 + f * 0.5, 1.335, k), t, 0.25);
    wf.frequency.setTargetAtTime(600 + 260 * Math.sin(w.t * 0.31) + 200 * Math.sin(w.t * 0.83), t, 0.4);
    if ((next -= dt) < 0) {
      next = 2 + Math.random() * 6;
      if (w.u < 4.4) chirp();
    }
  });
  w.star2.ears.push((a) => {
    if (on && a) {
      boom(90, 4.5, 0.9);
      clearTimeout(echo);
      echo = setTimeout(() => on && !document.hidden && boom(60, 5, 0.5), 180);
    }
  });
  w.boomed = () => {
    if (on) boom(120, 1.6, 0.7);
  };
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) A.suspend();
      else if (on) A.resume();
    },
    { signal },
  );
  signal.addEventListener(
    'abort',
    () => {
      on = false;
      clearTimeout(echo);
      clearTimeout(hush);
      for (const source of sources) {
        source.onended = null;
        source.stop();
        source.disconnect();
      }
      sources.clear();
      room.disconnect();
      lim.disconnect();
      out.disconnect();
    },
    { once: true },
  );
  return (v) => {
    clearTimeout(echo);
    clearTimeout(hush);
    if (signal.aborted) return;
    on = v;
    if (v) A.resume();
    out.gain.setTargetAtTime(v ? 0.55 : 0, A.currentTime, 0.3);
    if (!v)
      hush = setTimeout(() => {
        if (!on) A.suspend();
      }, 1500);
  };
}
