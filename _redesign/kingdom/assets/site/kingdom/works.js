/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb that is the studio's mark, and the word it hits.
import { clamp, smooth, TAU } from '../kit/shape.js';
import { U, VIEW, hex, groundAt } from './engine.js';
import { V, C, mixc } from './colours.js';

// the middle of a tile. The late ones wait on their cart until the bang
export function home(life, c, long) {
  const w = life.word,
    wait = c.k >= w.first && !long;
  return [w.x + (c.k + 0.5) * w.pitch + (wait ? w.gap : 0), w.y + w.size / 2 + (wait ? 0.38 : 0), w.z - 0.36];
}

export function reset(life) {
  const w = life.word;
  w.state = 'short';
  w.next = 'long';
  w.t = 0;
  for (const c of w.cells) {
    c.p.set(...home(life, c, false));
    c.v.set(0, 0, 0);
    c.a = [0, 0, 0];
    c.w = [0, 0, 0];
  }
  life.bomb.size = 1;
  life.bomb.high = 0;
}

export function light(life) {
  if (life.bomb.away) return; // another app has the plinth
  life.w.rung = true;
  if (life.bomb.lit || life.word.state === 'fly' || life.bomb.high > 0.5) return;
  if (life.crest.still) {
    // Settle the word directly. A single picture needn't simulate the
    // entire factory, all four islands and six seconds of flight.
    const word = life.word;
    const long = word.state !== 'long';
    reset(life);
    if (long) {
      word.state = 'long';
      word.next = 'short';
      for (const c of word.cells) c.p.set(...home(life, c, true));
    }
    life.say('bang', life.crest.x, life.crest.z);
    life.duo.notice();
    return;
  }
  life.bomb.lit = true;
  life.bomb.t = 0;
  life.say('fuse', life.land.spots.bomb[0], life.land.spots.bomb[2]);
}

export function bang(life) {
  const [x, y, z] = life.land.spots.bomb,
    w = life.word;
  life.bomb.lit = false;
  life.bomb.size = 0;
  life.bomb.gone = life.t;
  w.next = w.state === 'long' ? 'short' : 'long';
  w.state = 'fly';
  w.t = 0;
  life.w.shake = 1;
  life.duo.shaken();
  life.say('bang', x, z);
  U.uRing.value.set(x, z, life.t, 13);
  life.cheer(x, z, 26);
  for (let i = 0; i < 60; i++) {
    const a = life.r() * TAU,
      q = life.r();
    life.puff(x + Math.cos(a) * 3 * q, y + 1 + life.r() * 3.5, z + Math.sin(a) * 3 * q, {
      v: V(Math.cos(a) * (3 + 9 * q), 2 + life.r() * 9, Math.sin(a) * (3 + 9 * q)),
      s: 1 + life.r() * 1.7,
      c: i % 3 ? [C.orange, C.gold, C.red][i % 3] : C.ivory,
      life: 0.7 + life.r() * 0.7,
      g: -4,
      kind: i % 3 ? 22 : 21,
    });
    if (i < 34)
      life.puff(x + Math.cos(a) * 3, y + life.r() * 2, z + Math.sin(a) * 3, {
        v: V(Math.cos(a) * (4 + 6 * life.r()), 1 + life.r() * 6, Math.sin(a) * (4 + 6 * life.r())),
        s: 1 + life.r() * 1.5,
        c: i % 2 ? C.soot : C.smoke,
        life: 2 + life.r() * 1.6,
      });
  }
  for (let i = 0; i < 40; i++) {
    const a = life.r() * TAU;
    life.puff(x, y + 2, z, {
      v: V(Math.cos(a) * (2 + life.r() * 8), 10 + life.r() * 10, Math.sin(a) * (2 + life.r() * 8)),
      s: 0.34,
      c: [C.orange, C.ivory, hex('#c0f79e'), C.ink][i % 4],
      life: 2.6,
      g: -14,
      grow: 0,
      kind: 2,
    });
  }
  for (const c of w.cells) {
    const dx = c.p.x - x,
      dz = c.p.z - z,
      d = Math.hypot(dx, dz);
    c.v.set((dx / d) * (1.5 + life.r() * 3), 13 + life.r() * 7, (dz / d) * (0.5 + life.r() * 2.5));
    c.w = [(life.r() - 0.5) * 9, (life.r() - 0.5) * 7, (life.r() - 0.5) * 9];
  }
}

export function works(life, dt, t) {
  const p = life.pen,
    b = life.bomb,
    w = life.word,
    [x, y, z] = life.land.spots.bomb,
    age = life.w.age(1),
    k = 2.45,
    up = smooth(1.1, 1.45, age);
  if (!up || (b.away && b.sunk >= 1 && life.word.away >= 1)) return;
  if (dt) {
    if (!b.size && !b.away && t - b.gone > 1.5) {
      b.size = 1;
      b.high = 26;
      b.fall = 0;
    }
    if (b.high > 0 || b.fall < 0) {
      b.fall += 34 * dt;
      b.high -= b.fall * dt;
      if (b.high <= 0) {
        b.high = 0;
        if (b.fall > 7) {
          b.fall *= -0.3;
          b.high = 0.01;
          life.dust(x, y, z, 12);
          life.w.shake = Math.max(life.w.shake, 0.25);
        } else b.fall = 0;
      }
    }
    if (b.lit) {
      b.t += dt;
      if (b.t > 3) bang(life);
    }
  }
  if (b.size > 0.01) {
    const e = up * (1 + (b.lit ? 0.03 * Math.sin(b.t * 30) * smooth(1.4, 3, b.t) : 0)),
      R = k * e,
      c = V(x, y + R * 0.96 + b.high - 6.4 * b.sunk * b.sunk, z),
      on = (a, h, out = 1.0) =>
        c
          .clone()
          .addScaledVector(VIEW.r, a * R)
          .addScaledVector(VIEW.u, h * R)
          .addScaledVector(VIEW.d, Math.sqrt(Math.max(0, 1 - a * a - h * h)) * R * out);
    p.put('ball', c.x, c.y, c.z, R * 2, R * 2, R * 2, mixc(C.ink, [0.2, 0.2, 0.27], 0.5), 24);
    const zig = [
        [-0.36, 0.56],
        [-0.6, 0.16],
        [-0.24, 0.12],
        [-0.44, -0.22],
        [-0.08, -0.24],
        [-0.26, -0.56],
      ],
      W = [0.2, 0.26, 0.27, 0.24, 0.16];
    for (let i = 1; i < zig.length; i++) {
      const A = on(...zig[i - 1], 1.01),
        B = on(...zig[i], 1.01),
        Y = B.clone().sub(A),
        L = Y.length();
      Y.normalize();
      const Z = VIEW.d.clone().addScaledVector(Y, -VIEW.d.dot(Y)).normalize(),
        X = Y.clone().cross(Z);
      p.span('box', A.addScaledVector(Y, -0.06), X, Y, Z, W[i - 1] * e, L + 0.12, 0.16, C.ivory, 22);
    }
    const n = VIEW.r.clone().multiplyScalar(0.55).addScaledVector(VIEW.u, 0.83).normalize(),
      nz = VIEW.d.clone().addScaledVector(n, -VIEW.d.dot(n)).normalize();
    p.span(
      'can',
      c.clone().addScaledVector(n, R * 0.9),
      n.clone().cross(nz),
      n,
      nz,
      1.5 * e,
      0.85 * e,
      1.5 * e,
      hex('#3b3e47'),
      2,
    );
    const f = b.lit ? 1 - smooth(0, 3, b.t) : 1,
      F = (q) =>
        c
          .clone()
          .addScaledVector(n, R * 1.2 + q * 0.85 * e)
          .addScaledVector(VIEW.r, q * q * 1.15 * e);
    for (let i = 0; i <= 8 * f; i++) {
      const q = F(i / 8);
      p.put('bead', q.x, q.y, q.z, 0.4 * e, 0.4 * e, 0.4 * e, i % 2 ? C.ivory : hex('#d9cdb4'), 2);
    }
    const tip = F(Math.max(0.05, f)),
      a = t * (b.lit ? 5 : 0.4) + 0.5;
    for (const back of [1, 0])
      for (let i = 0; i < 3; i++) {
        const q = a + (i * Math.PI) / 3,
          Y = VIEW.r.clone().multiplyScalar(Math.cos(q)).addScaledVector(VIEW.u, Math.sin(q)),
          X = Y.clone().cross(VIEW.d),
          s = (1.9 + back * 0.34) * e * (1 + (b.lit ? 0.2 * Math.sin(t * 23) : 0.04 * Math.sin(t * 2)));
        p.span(
          'box',
          tip
            .clone()
            .addScaledVector(Y, -s / 2)
            .addScaledVector(VIEW.d, 0.6 - back * 0.25),
          X,
          Y,
          VIEW.d.clone(),
          (0.36 + back * 0.34) * e,
          s,
          0.2,
          back ? C.ink : b.lit ? C.gold : C.ivory,
          22,
        );
      }
    p.put('bead', tip.x + 0.5, tip.y + 0.5, tip.z + 0.5, 0.42 * e, 0.42 * e, 0.42 * e, C.orange, 22);
    if (b.lit && dt)
      for (let i = 0; i < 2; i++)
        life.puff(tip.x, tip.y, tip.z, {
          v: V((life.r() - 0.5) * 6, life.r() * 5, (life.r() - 0.5) * 6),
          s: 0.24,
          c: C.gold,
          life: 0.5,
          g: -9,
          grow: 0,
          kind: 22,
        });
  }
  w.t += dt;
  for (const c of w.cells) {
    const extra = c.k >= w.first,
      T = w.size;
    if (dt) {
      const h = home(life, c, w.state === 'fly' ? w.next === 'long' : w.state === 'long'),
        d = 1.15 + c.k * 0.22;
      if (w.state === 'fly' && w.t < d) {
        c.v.y -= 26 * dt;
        c.p.addScaledVector(c.v, dt);
        for (let i = 0; i < 3; i++) c.a[i] += c.w[i] * dt;
        const g = groundAt(c.p.x, c.p.z) + T * 0.5;
        if (c.p.y < g) {
          c.p.y = g;
          c.v.y = Math.abs(c.v.y) * 0.4;
          c.v.x *= 0.6;
          c.v.z *= 0.6;
          c.w = c.w.map((v) => v * 0.4);
        }
        if (w.t + dt >= d) c.a = c.a.map((v) => Math.atan2(Math.sin(v), Math.cos(v)));
      } else {
        const e = 1 - Math.exp(-dt * 9);
        c.p.x += (h[0] - c.p.x) * e;
        c.p.y += (h[1] - c.p.y) * e;
        c.p.z += (h[2] - c.p.z) * e;
        for (let i = 0; i < 3; i++) c.a[i] *= 1 - e;
      }
    }
    const q =
      smooth(0.5 + c.k * 0.12, 0.8 + c.k * 0.12, age) * (1 - smooth(c.k * 0.06, 0.45 + c.k * 0.06, w.away)); // they go flat while another app is on show
    if (!q) continue;
    p.at(c.p.x, c.p.y - (T / 2) * (1 - q), c.p.z, c.a[1], q, c.a[0], c.a[2])
      .put('box', 0, -T / 2, 0, T, T, 0.72, extra ? C.gold : C.tile, 11)
      .put(
        'box',
        0,
        -T / 2 + 0.09,
        0.02,
        T - 0.18,
        T - 0.18,
        0.72,
        extra ? hex('#ffd466') : hex('#fff9ea'),
        26,
      );
    const u = T * 0.072,
      W = Math.max(...w.letters[c.k].map((b) => b.x + b.w));
    for (const b of w.letters[c.k])
      p.put('box', (b.x + b.w / 2 - W / 2) * u, (b.y - 5) * u, 0.38, b.w * u, b.h * u, 0.1, C.letter, 26);
    p.home();
  }
  if (w.state === 'fly' && w.t > 2.9) {
    w.state = w.next;
    w.t = 0;
    life.w.onword?.();
  }
  if (w.fizz) {
    const g = smooth(1.3, 1.5, age) * (1 - smooth(0, 0.35, w.away)),
      h = w.state === 'fly' ? clamp(w.t / 2.7) : 1,
      X = w.x + (w.first ? w.first - 0.5 : 1.5) * w.pitch,
      Y =
        w.y +
        (w.first ? w.size : 0) +
        4 * 8 * h * (1 - h) +
        (h === 1 ? Math.abs(Math.sin(t * 3.2)) * 0.22 : 0),
      Z = w.z - 0.36,
      S = 1.12 * g;
    if (g) {
      p.at(X, Y, Z, Math.PI / 4 + 0.25 * Math.sin(t) + (h < 1 ? w.t * 9 : 0), S)
        .put('puff', 0, 0.75, 0, 1.15, 1.5, 1.05, C.blue, 24)
        .put('puff', 0, 0.68, 0.2, 0.84, 1.1, 0.8, C.white, 24)
        .put('bead', -0.2, 1.13, 0.46, 0.24, 0.28, 0.16, C.white, 22)
        .put('bead', 0.2, 1.13, 0.46, 0.24, 0.28, 0.16, C.white, 22)
        .put('bead', -0.18, 1.13, 0.54, 0.11, 0.15, 0.08, C.ink, 22)
        .put('bead', 0.18, 1.13, 0.54, 0.11, 0.15, 0.08, C.ink, 22)
        .put('cone', 0, 0.9, 0.5, 0.26, 0.36, 0.26, C.gold, 24, 0, 1.5)
        .put('bead', -0.25, 0.03, 0.2, 0.34, 0.14, 0.5, C.gold, 24)
        .put('bead', 0.25, 0.03, 0.2, 0.34, 0.14, 0.5, C.gold, 24);
      for (const s of [-1, 1])
        p.put(
          'puff',
          s * 0.6,
          0.72,
          0,
          0.2,
          0.8,
          0.46,
          C.blue,
          24,
          0,
          0,
          s * (0.4 + 0.5 * Math.abs(Math.sin(t * (h < 1 ? 22 : 6.4)))),
        );
      p.home();
    }
  }
}
