/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lead letters that nobody has set yet: some fall past, some lie in a heap, and a knock makes them hop.
//
//   rain(b, { W, H, e, time, went, wall, home })     all through the way to the third stop
//   const h = heap(letters, many, seed);             a heap that keeps its order. h.fit(x, floor, w, high), h.knock(x, y, power),
//   h.tick(dt); h.put(b, down, e)                    `down` is where its page begins in the window
import { random } from '../paintbox.js';
import { TAU, mix } from './ease.js';
import { PAINT } from './colours.js';
import { sign } from './solids.js';

const COMMON = 'ETAOINSHRDLUCMFWYPVBGKQJXZ&!?';

// lead is dull and dark, and every piece a little different. Some still have old ink on them
export function lead(r, more) {
  const k = 0.86 + r() * 0.3,
    warm = (r() - 0.5) * 0.05;
  return {
    tint: [(PAINT.lead[0] + warm) * k, PAINT.lead[1] * k, (PAINT.lead[2] - warm) * k],
    metal: 0.72,
    gloss: 0.42,
    wear: 0,
    r: 2.2,
    simple: true,
    ...more,
  };
}
// one letter: its face towards you, a foot with a groove, and the nick that tells a setter which way is up
export function sort(b, w, h, d, o) {
  b.block(0, 0, 0, w, h, d, o);
}

export function rain(b, { W, H, e, time, went, many, letters = COMMON, ink, wall }) {
  const r = random(913);
  for (let i = 0; i < many; i++) {
    const [px, pz, py, pace, a0, b0, c0, va, vb, vc, letter, size] = Array.from({ length: 12 }, r);
    // most of them are far off, and a few come right past your nose
    const z =
        pz < 0.16 ? mix(-520, -120, pz / 0.16) : mix(-40, Math.min(1500, wall - 60), (pz - 0.16) / 0.84),
      near = (900 + z) / 900,
      tall = H * near * 1.5,
      fall = (py + (time * 0.16 + went * 2.1) * (0.75 + pace * 0.6)) % 1,
      [w, h, d] = [(24 + size * 26) * e, (44 + size * 14) * e, 78 * e];
    const o = lead(r, { letter: sign(letters[Math.floor(letter * letters.length)]) });
    if (ink && size > 0.62) Object.assign(o, { ink, wet: 0.7 });
    b.save();
    b.move(W / 2 + (px - 0.5) * W * near * 1.15, H / 2 + (fall - 0.5) * tall, z);
    // they tumble, but their faces stay turned to you more or less
    b.turn('z', (a0 - 0.5) * 2.2 + (time * 0.5 + went * 5) * (va - 0.5) * 2);
    b.turn('x', Math.sin(b0 * TAU + (time * 1.1 + went * 8) * (0.4 + vb)) * 0.85);
    b.turn('y', Math.sin(c0 * TAU + (time * 0.8 + went * 6) * (0.4 + vc)) * 0.95);
    sort(b, w, h, d, o);
    b.restore();
  }
}

export function heap(many, seed = 5, letters = COMMON) {
  const r = random(seed);
  const all = Array.from({ length: many }, () => ({
    letter: sign(letters[Math.floor(r() * letters.length)]),
    of: lead(r),
    u: [r(), r(), r(), r(), r(), r()],
    wide: 21 + r() * 19,
    t: 9,
    v: 0,
    vx: 0,
    spin: 0,
    way: 0,
  }));
  return {
    all,
    // the heap is highest a bit off its middle, and thin towards its ends
    fit(x, floor, w, high, e) {
      all.forEach((a, i) => {
        const [p, q, s1, s2, s3, s4] = a.u,
          at = i / many,
          layer = (1 - at) ** 1.3; // the last ones lie on top
        const side = (p + q - 1) * mix(0.5, 0.96, layer);
        a.x = x + w * (0.52 + side * 0.5);
        const top = high * Math.max(0.08, 1 - Math.abs(side) ** 1.25 * 1.15);
        a.y = floor - 12 * e - top * (1 - layer) * (0.75 + 0.25 * s1);
        a.z = -30 * e - s2 * 36 * e - (1 - layer) * 10 * e;
        a.turned = [(s3 - 0.5) * 1.9 + (s3 > 0.5 ? 0.3 : -0.3), (s4 - 0.5) * 1.1, (s1 - 0.5) * 1.3];
        a.e = e;
      });
    },
    knock(x, y, power, reach = 190) {
      for (const a of all) {
        const d = Math.hypot(a.x - x, (a.y - y) * 0.8),
          k = power * Math.max(0, 1 - d / (reach * a.e));
        if (k < 0.04) continue;
        a.t = -d / 2600; // it takes a moment to get there
        a.v = 620 * Math.sqrt(k) * (0.7 + a.u[0] * 0.6) * a.e;
        a.vx = (a.x - x) * 0.9 * k + (a.u[1] - 0.5) * 130 * k;
        a.spin = (a.u[2] - 0.5) * 9 * Math.sqrt(k);
      }
    },
    tick(dt) {
      for (const a of all) a.t += dt;
    },
    // something has come down on this one
    nudge(i) {
      const a = all[i];
      if (a.e) Object.assign(a, { t: 0, v: 190 * a.e, vx: 0, spin: a.u[2] > 0.5 ? 1.4 : -1.4 });
    },
    // one like number i on its way from a place in the air to where number i lies. `t` from 0 to 1, `wide` how far they are thrown apart
    fly(b, i, t, [x, y, z], wide, down) {
      const a = all[i],
        k = t * t * (3 - 2 * t) * 0.4 + t * 0.6,
        out = Math.sin(Math.min(1, t * 1.4) * Math.PI) * wide * 26 * a.e,
        size = Math.min(1, 0.25 + t * 3);
      b.save();
      b.move(
        mix(x, a.x, k) + (a.u[4] - 0.5) * out,
        mix(y, a.y, t * t) - Math.sin(t * Math.PI) * 58 * a.e + down,
        mix(z, a.z, k) - Math.sin(t * Math.PI) * 130 * a.e,
      );
      b.turn('z', a.turned[0] + (1 - t) * (a.u[2] - 0.5) * 9);
      b.turn('y', a.turned[1] + (1 - t) * (a.u[3] - 0.5) * 6);
      b.turn('x', a.turned[2] + (1 - t) * 3);
      b.zoom(size);
      sort(b, a.wide * a.e, 46 * a.e, 40 * a.e, { ...a.of, letter: a.letter });
      b.restore();
    },
    // `poured`: seconds since they were tipped out over this place, one after another
    put(b, down, poured = 9) {
      for (const a of all) {
        const falls = Math.max(0, 0.42 + 0.75 * a.u[0] - poured);
        if (falls > 0.75) continue;
        const g = 2300 * a.e,
          up = (2 * a.v) / g,
          t = Math.max(0, a.t);
        let [dy, dx, turn] = [0, 0, 0];
        if (a.v && t < up) {
          dy = -a.v * t + (g * t * t) / 2;
          dx = a.vx * t * (1 - t / up);
          turn = a.spin * Math.sin((t / up) * Math.PI);
        } else if (a.v && t < up * 1.45) {
          const q = (t - up) / (up * 0.45);
          dy = -a.v * up * 0.05 * 4 * q * (1 - q);
          turn = a.spin * 0.08 * Math.sin(q * Math.PI * 2);
        }
        b.save();
        b.move(a.x + dx, a.y + down + dy - falls * 1500 * a.e, a.z + dy * 0.22 - falls * 160 * a.e);
        b.turn('z', a.turned[0] + turn + falls * (a.u[3] - 0.5) * 14);
        b.turn('y', a.turned[1] + turn * 0.6);
        b.turn('x', a.turned[2] + turn * 0.8);
        sort(b, a.wide * a.e, 46 * a.e, 40 * a.e, { ...a.of, letter: a.letter });
        b.restore();
      }
    },
  };
}
