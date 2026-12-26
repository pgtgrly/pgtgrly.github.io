/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Weather, birds, lanterns, and the clouds that carry the words.
import { clamp, mix, smooth, rng, TAU } from '../kit/shape.js';
import { T, U, VIEW, heightAt, groundAt } from './engine.js';
import { V, C, CLOTHES, mixc } from './colours.js';
import { marks } from './letters.js';

export function birds(life, t, view) {
  const { pen } = life;
  const a = t * 0.06,
    bx = view.x + Math.cos(a) * 20,
    bz = view.z + Math.sin(a * 1.3) * 20,
    h = Math.atan2(-Math.sin(a), 1.3 * Math.cos(a * 1.3));
  for (const b of life.birds) {
    const f = Math.sin(t * 7 + b.ph),
      x = bx - Math.sin(h) * b.i * 0.75 + Math.cos(h) * b.i * b.side * 0.75,
      z = bz - Math.cos(h) * b.i * 0.75 - Math.sin(h) * b.i * b.side * 0.75,
      o = V(x, 11 + 0.3 * Math.sin(t + b.ph), z),
      fw = V(Math.sin(h), 0, Math.cos(h));
    for (const s of [-1, 1]) {
      const out = V(Math.cos(h) * s, f * 0.6, -Math.sin(h) * s).normalize();
      pen.span('gable', o, fw, out, fw.clone().cross(out), 0.26, 0.55, 0.04, C.white, 24);
    }
  }
}
export function flowers(life, t, near) {
  const { pen } = life;
  for (const f of life.flowers)
    if (near(f.x, f.z)) {
      const k = smooth(0, 0.5, t - f.t),
        s = k * f.s;
      pen
        .put('can', f.x, f.y, f.z, 0.06, 0.5 * s, 0.06, C.green, 2)
        .put('bead', f.x, f.y + 0.58 * s, f.z, 0.34 * s, 0.26 * s, 0.34 * s, f.c, 2, 0, 0, 0, 0.02)
        .put('bead', f.x + 0.04, f.y + 0.68 * s, f.z + 0.04, 0.14 * s, 0.12 * s, 0.14 * s, C.gold, 2);
    }
}
export function lanterns(life, dt, t, view, near) {
  const { pen, land, r } = life;
  let n;
  if (U.uNight.value < 0.2) life.full = false;
  else if (U.uNight.value > 0.5 && !life.full) {
    life.full = true;
    for (let i = 0; i < (life.w.phone ? 46 : 74); i++) {
      const a = r() * 2 - 1,
        b = r() * 2 - 1,
        h = 3 + r() * 21,
        X = view.x + a * view.half * 1.1 - b * view.half * 0.9,
        Z = view.z - a * view.half * 1.1 - b * view.half * 0.9;
      life.lanterns.push({ x: X, y: h, z: Z, s: 0.4 + r() * 0.24, k: r() * 9, t: 3 });
    }
  } // the sky is already full of them when you get there
  if (U.uNight.value > 0.5) {
    if (dt && life.lanterns.length < (life.w.phone ? 90 : 170) && r() < dt * 14) {
      const q = land.lamps[(r() * land.lamps.length) | 0];
      if (near(q[0], q[2]))
        life.lanterns.push({ x: q[0], y: q[1], z: q[2], s: 0.34 + r() * 0.2, k: r() * 9, t: 0 });
    }
  }
  n = 0;
  for (const l of life.lanterns) {
    if (dt) {
      l.t += dt;
      l.y += dt * (0.7 + l.s);
      l.x += dt * (0.35 + 0.3 * Math.sin(t * 0.4 + l.k));
      l.z -= dt * 0.2;
    }
    if (l.y < 44 && U.uNight.value > 0.2) {
      life.lanterns[n++] = l;
      const s = l.s * smooth(0, 1, l.t) * 1.3;
      pen
        .put('box', l.x, l.y, l.z, s, s * 1.3, s, C.gold, 8, l.k)
        .put(
          'pyr' in pen.bags ? 'pyr' : 'cone',
          l.x,
          l.y + s * 1.3,
          l.z,
          s * 1.1,
          s * 0.4,
          s * 1.1,
          C.gold,
          8,
          l.k,
        );
    }
  }
  life.lanterns.length = n;
}
export function storm(life, p) {
  const s = { x: p.x, z: p.z, t: life.t, hit: false };
  life.storms.push(s);
  life.say('storm', p.x, p.z);
  if (life.storms.length > 4) life.storms.shift();
  const b = U.uRain.value;
  b[(life.rainN = (life.rainN || 0) + 1) % 4].set(p.x, p.z, 7, life.t + 0.5);
}

export function weather(life, dt, t, near) {
  let n = 0;
  const p = life.pen;
  for (const s of life.storms) {
    const e = t - s.t;
    if (e > 7) continue;
    life.storms[n++] = s;
    const k = smooth(0, 0.7, e) * smooth(6.8, 5.4, e),
      c = mixc([0.42, 0.44, 0.6], [0.72, 0.74, 0.86], smooth(5, 6.4, e));
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        q = i ? 2.6 + (i % 3) * 0.7 : 0,
        z = (3.6 - (i % 3) * 0.5) * k;
      p.put(
        'puff',
        s.x + Math.cos(a) * q,
        13 + (i % 2) * 0.7,
        s.z + Math.sin(a) * q,
        z * 1.3,
        z * 0.85,
        z * 1.3,
        c,
        23,
      );
    }
    if (e > 0.6 && e < 5.4)
      for (let i = 0; i < 70; i++) {
        const a = i * 2.39996,
          q = Math.sqrt(i / 70) * 5,
          y = 12.5 - ((t * 19 + i * 1.37) % 12.5);
        p.put('box', s.x + Math.cos(a) * q, y, s.z + Math.sin(a) * q, 0.05, 0.8, 0.05, C.sky, 22);
      }
    if (e > 2 && !s.hit) {
      s.hit = true;
      life.w.flash = 1;
      const g = heightAt(s.x, s.z);
      s.y = g;
      life.dust(s.x, g, s.z, 8, C.gold);
      life.cheer(s.x, s.z, 9);
    }
    if (e > 2 && e < 2.22) {
      let a = V(s.x, 12.5, s.z);
      const R = rng((s.t * 97) | 0);
      for (let i = 0; i < 6; i++) {
        const y = mix(12.5, s.y, (i + 1) / 6),
          b = V(s.x + (i < 5 ? (R() - 0.5) * 2.4 : 0), y, s.z + (i < 5 ? (R() - 0.5) * 2.4 : 0)),
          Y = b.clone().sub(a),
          L = Y.length();
        Y.normalize();
        const X = V(1, 0, 0).cross(Y).normalize();
        p.span('box', a, X.clone().cross(Y), Y, X, 0.24, L, 0.24, C.lamp, 22);
        a = b;
      }
    }
    if (dt && e > 3 && e < 6 && life.r() < dt * 9 && life.flowers.length < 160) {
      const a = life.r() * TAU,
        q = Math.sqrt(life.r()) * 5.4,
        x = s.x + Math.cos(a) * q,
        z = s.z + Math.sin(a) * q,
        y = groundAt(x, z);
      if (y > 0.4 && heightAt(x, z) < y + 0.2)
        life.flowers.push({
          x,
          y,
          z,
          t,
          s: 0.8 + life.r() * 0.8,
          c: [C.pink, C.white, C.red, CLOTHES[5], C.gold][(life.r() * 5) | 0],
        });
    }
  }
  life.storms.length = n;
}

// how far a thing is from the nearest word made of buildings, as you see it
export function off(life, x, y, z) {
  const s = (x - z) * 0.7071,
    v = y * 0.866 - (x + z) * 0.3536;
  let d = 99;
  for (const m of marks)
    d = Math.min(d, Math.hypot(Math.max(0, m[0] - s, s - m[1]), Math.max(0, m[2] - v, v - m[3])));
  return d;
}

export function clouds(life, dt, t, view, near) {
  const p = life.pen;
  for (const c of life.drift) {
    const x = ((c.x + t * 0.7) % 130) - 62,
      z = c.z - ((t * 0.12) % 30);
    if (!near(x, z, 1.3)) continue;
    const R = c.s * (c.n * 0.55 + 1),
      dim = life.w.calm(x, z, c.y) * smooth(R, R + 3, off(life, x, c.y, z));
    if (dim < 0.05) continue;
    for (let i = 0; i < c.n; i++) {
      const s = c.s * dim * (i === 1 ? 1.5 : 1.05 + 0.3 * Math.sin(c.seed + i));
      p.put(
        'puff',
        x + (i - 1.4) * c.s * 0.85,
        c.y + (i % 2) * 0.4,
        z - (i - 1.4) * c.s * 0.7 + Math.sin(c.seed * i) * 0.8,
        s * 1.2,
        s * 0.8,
        s * 1.2,
        C.cloud,
        23,
      );
    }
  }
  if (view.half > 17 || life.w.end > 0.2)
    for (const c of life.rim) {
      const x = 4 + Math.cos(c.a) * c.q + Math.sin(t * 0.1 + c.s) * 2,
        z = -5 + Math.sin(c.a) * c.q,
        s = c.s;
      if (near(x, z, 1.4)) p.put('puff', x, 2, z, s * 1.3, s * 0.7, s * 1.3, C.cloud, 23);
    }
}

// the clouds that carry the words: they sit in front of everything, right under the text wherever it is on the page
export function carry(life, list, eye, W, H, t) {
  const p = life.sky,
    k = (2 * eye.half) / H,
    ox = (eye.off[0] + 0.5) * W,
    oy = (eye.off[1] + 0.5) * H,
    c = C.cloud;
  p.wipe();
  for (const [i, b] of list.entries()) {
    const w = b.w,
      h = b.h,
      R = clamp(Math.min(w, h) * 0.26, 18, W < H ? 30 : 36),
      nx = Math.max(2, Math.ceil(w / (R * 1.05))),
      ny = Math.max(1, Math.ceil(h / (R * 1.05)));
    for (let y = 0; y <= ny; y++)
      for (let x = 0; x <= nx; x++) {
        const n = x * 7.3 + y * 13.7 + i * 5.1,
          e = x === 0 || x === nx || y === 0 || y === ny,
          sz = R * (e ? 1.06 + 0.42 * Math.sin(n * 2.1) : 1.5) * b.k,
          X = b.x + (w * x) / nx + (e ? Math.sin(n) * R * 0.16 : 0) + Math.sin(t * 0.4 + n) * R * 0.035,
          Y =
            b.y +
            (h * y) / ny +
            (e ? Math.cos(n * 1.7) * R * 0.14 : 0) +
            Math.sin(t * 0.31 + n * 2) * R * 0.035,
          o = (life.o ??= new T.Vector3());
        o.copy(eye.to)
          .addScaledVector(VIEW.r, (X - W + ox) * k - (ox - W / 2) * 0)
          .addScaledVector(VIEW.u, -(Y - H + oy) * k)
          .addScaledVector(VIEW.d, 130 - (e ? sz * k * 0.8 : 0) + Math.sin(n * 3) * 0.2);
        const s = sz * 2 * k;
        p.put('puff', o.x, o.y, o.z, s * 1.12, s * 0.92, s * 1.12, c, e ? 23 : 25);
      }
  }
  p.sent();
}
