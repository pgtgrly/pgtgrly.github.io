/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The people: those on the roads, those with something to do, the king, and the sheep.
import { clamp, smooth, TAU } from '../kit/shape.js';
import { U, VIEW, hex, heightAt, groundAt } from './engine.js';
import { V, C, CLOTHES, mixc } from './colours.js';

export function walkers(life, dt, t, near) {
  const { pen } = life;
  for (const q of life.people) {
    const p = q.p;
    if (dt) {
      let run = 1;
      for (const b of life.burns)
        if (t - b.t < 5 && q.X != null && Math.hypot(q.X - b.x, q.Z - b.z) < 9) run = 3.2;
      q.s += q.v * dt * run;
      if (p.skate) q.s = (q.s + p.len) % p.len;
      else {
        if (q.s < 0) {
          q.s = 0;
          q.v *= -1;
        }
        if (q.s > p.len) {
          q.s = p.len;
          q.v *= -1;
        }
      }
      q.hop = Math.max(0, q.hop - dt * 0.9);
      q.go = run;
    }
    const [X, Z, a] = life.along(p, q.s, q.off * Math.sign(q.v));
    q.X = X;
    q.Z = Z;
    if (!near(X, Z)) continue;
    const on = clamp((life.w.born(X, Z) - q.on) / 0.2);
    if (!on) continue;
    const g = p.y ?? groundAt(X, Z);
    if (g < 0.2) continue;
    q.y += (g - q.y) * (dt ? Math.min(1, dt * 9) : 1);
    if (Math.abs(q.y - g) > 3) q.y = g;
    const ph = t * 8 * Math.abs(q.v) * q.go + q.k * 7,
      y =
        q.y +
        (q.hop > 0
          ? Math.abs(Math.sin(q.hop * 9)) * 0.55 * Math.min(1, q.hop)
          : p.skate
            ? 0
            : Math.abs(Math.sin(ph)) * 0.05),
      s = q.big * 1.12 * on,
      ry = a + (q.v < 0 ? Math.PI : 0),
      up = q.load === 0 || q.load === 1;
    pen.put(
      'who',
      X,
      y,
      Z,
      s,
      s,
      s,
      q.c,
      20,
      ry,
      p.skate ? 0.16 : 0,
      0,
      q.hop > 0 || up ? 20 + (ph % TAU) : p.skate ? 50 : (ph % TAU) + 0.001,
      q.skin,
    );
    if (q.hat >= 0) hat(life, X, y, Z, s, q.hat, q.c);
    if (p.guard)
      pen
        .put('can', X + 0.24, y, Z + 0.16, 0.05, 1.5, 0.05, C.gold, 2)
        .put('cone', X, y + 0.86 * s, Z, 0.32, 0.3, 0.32, C.gold, 2);
    else if (q.load === 0) pen.put('box', X, y + 0.98 * s, Z, 0.56, 0.34, 0.46, C.wood, 6, ry);
    else if (q.load === 1) {
      pen.put('can', X, y + 0.98 * s, Z, 0.56, 0.16, 0.56, C.wood, 6);
      for (let i = 0; i < 4; i++)
        pen.put(
          'bead',
          X + Math.cos(i * 1.6) * 0.13,
          y + 1.17 * s,
          Z + Math.sin(i * 1.6) * 0.13,
          0.2,
          0.2,
          0.2,
          i % 2 ? C.red : C.gold,
          2,
        );
    } else if (q.load === 2) {
      pen.put('can', X + 0.24, y + 0.3, Z, 0.045, 1.3, 0.045, C.darkwood, 2);
      pen.put('box', X + 0.5, y + 1.24, Z, 0.5, 0.32, 0.05, q.c, 9, 0, 0, 0, 0.05);
    }
  }
}
export function hat(life, x, y, z, s, k, c) {
  const p = life.pen;
  if (k === 0)
    p.put('can', x, y + 0.83 * s, z, 0.5 * s, 0.05, 0.5 * s, hex('#f0cf7a'), 2).put(
      'can',
      x,
      y + 0.86 * s,
      z,
      0.27 * s,
      0.14,
      0.27 * s,
      hex('#f0cf7a'),
      2,
    );
  else if (k === 1) p.put('cone', x, y + 0.82 * s, z, 0.36 * s, 0.34, 0.36 * s, mixc(c, C.ink, 0.25), 2);
  else p.put('can', x, y + 0.84 * s, z, 0.34 * s, 0.13, 0.34 * s, C.cream, 2);
}

// asleep
export function zed(life, x, y, z, t) {
  const p = life.pen,
    c = U.uNight.value > 0.5 ? C.lamp : C.navy,
    D = VIEW.d;
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.28 + i / 3) % 1,
      s = (0.18 + 0.3 * k) * smooth(0, 0.15, k) * smooth(1, 0.8, k),
      o = V(x, y, z)
        .addScaledVector(VIEW.u, 0.3 + k * 1.7)
        .addScaledVector(VIEW.r, 0.2 + 0.5 * k + 0.1 * Math.sin(k * 9)),
      a = VIEW.r,
      b = VIEW.u,
      w = 0.07 + 0.05 * k,
      at = (u, v) =>
        o
          .clone()
          .addScaledVector(a, u * s)
          .addScaledVector(b, v * s),
      bar = (A, B) => {
        const Y = B.clone().sub(A),
          L = Y.length();
        Y.normalize();
        p.span('box', A, Y.clone().cross(D), Y, D, w, L, 0.04, c, 22);
      };
    if (s < 0.03) continue;
    bar(at(-0.5, 0.5), at(0.5, 0.5));
    bar(at(0.45, 0.5), at(-0.45, -0.5));
    bar(at(-0.5, -0.5), at(0.5, -0.5));
  }
}

// people who have something to do
export function folk(life, dt, t, near) {
  const p = life.pen,
    w = life.w;
  for (const a of life.land.acts) {
    if (!near(a.x, a.z)) continue;
    const on = clamp((w.age(a.id) - a.t) / 0.2);
    if (!on) continue;
    a.skin ??= (a.ph * 7.31) % 1;
    const s = 1.12 * on,
      f = t * (a.k === 'work' ? 7 : 3) + a.ph,
      c = CLOTHES[a.c % 8],
      ph = ((f % TAU) + TAU) % TAU,
      sn = Math.sin(a.ry),
      cs = Math.cos(a.ry),
      at = (r, h, q) => [a.x + r * cs + q * sn, a.y + h, a.z - r * sn + q * cs];
    if (a.k === 'sleep') {
      const b = 1 + 0.05 * Math.sin(t * 1.7 + a.ph);
      p.at(a.x, a.y + 0.17, a.z, a.ry, s, -Math.PI / 2 + 0.08).put(
        'who',
        0,
        -0.4,
        0,
        1,
        1,
        b,
        c,
        20,
        0,
        0,
        0,
        50,
        a.skin,
      );
      p.home();
      const h = at(0, 0.3, -0.4);
      if (a.book)
        p.put('gable', a.x - sn * 0.3 * s, a.y + 0.42, a.z - cs * 0.3 * s, 0.3, 0.12, 0.4, C.red, 2, a.ry);
      zed(life, h[0], h[1] + 0.2, h[2], t + a.ph);
      continue;
    }
    const sit = a.k === 'sit' || a.k === 'fish' || a.k === 'read',
      bob =
        a.k === 'wave'
          ? Math.abs(Math.sin(f * 1.4)) * 0.12
          : a.k === 'stand'
            ? Math.abs(Math.sin(f * 0.5)) * 0.03
            : 0,
      pose = a.k === 'work' ? 10 + ph : a.k === 'wave' ? 20 + ph : sit ? 30 : a.k === 'stand' ? 50 : 40,
      lean = a.k === 'push' ? 0.3 + 0.05 * Math.sin(f) : a.k === 'work' ? 0.08 + 0.06 * Math.sin(f) : 0;
    p.put(
      'who',
      a.x,
      a.y + bob - (sit ? 0.2 : 0),
      a.z,
      s,
      s,
      s,
      c,
      20,
      a.ry + (a.k === 'stand' ? 0.25 * Math.sin(f * 0.3) : 0),
      lean,
      0,
      pose,
      a.skin,
    );
    if (a.c % 3 === 0 || a.k === 'work')
      hat(
        life,
        a.x + lean * 0.8 * sn,
        a.y + bob - (sit ? 0.2 : 0),
        a.z + lean * 0.8 * cs,
        s,
        a.k === 'work' ? 2 : a.c % 2,
        c,
      );
    if (a.k === 'work') {
      const g = -1.7 - Math.sin(ph),
        h = at(0.21 * s, (0.57 - 0.3 * Math.cos(g)) * s, -0.3 * Math.sin(g) * s);
      p.put('box', h[0], h[1] - 0.06, h[2], 0.1, 0.4, 0.1, C.darkwood, 6, a.ry, g + Math.PI / 2 + 0.3).put(
        'bead',
        h[0] + sn * 0.2,
        h[1] + 0.28 * Math.sin(-g - 0.4),
        h[2] + cs * 0.2,
        0.22,
        0.18,
        0.22,
        C.grey,
        2,
      );
      if (dt && Math.sin(ph) < -0.96 && life.r() < 0.3)
        life.puff(h[0] + sn * 0.4, h[1], h[2] + cs * 0.4, {
          v: V(sn, 0.8, cs),
          s: 0.2,
          c: C.wool,
          life: 0.5,
        });
    } else if (a.k === 'carry') {
      const h = at(0, 0.5 * s, 0.36);
      p.put('box', ...h, 0.46, 0.36, 0.4, C.wood, 6, a.ry);
    } else if (a.k === 'read') {
      const h = at(0, 0.42, 0.34);
      for (const q of [-1, 1])
        p.put(
          'box',
          h[0] + q * 0.1 * cs,
          h[1],
          h[2] - q * 0.1 * sn,
          0.22,
          0.04,
          0.3,
          C.cream,
          2,
          a.ry,
          0.5,
          q * 0.25,
        );
    } else if (a.k === 'fish') {
      const h = at(0.1, 0.5, 0.3),
        e = at(0.1, 1.3, 1.6),
        b = [e[0], Math.max(0.05, 0.06 + 0.05 * Math.sin(t * 2 + a.ph)), e[2]];
      life.rod(h, e, 0.04, C.darkwood);
      life.rod(e, b, 0.015, C.cream);
      p.put('bead', ...b, 0.14, 0.14, 0.14, C.red, 2);
    }
  }
}
export function king(life, t, near) {
  const { pen } = life,
    S = life.land.spots;
  if (S.king && near(S.king[0], S.king[2])) {
    const [x, y, z] = S.king,
      on = clamp((life.w.born(x, z) - 1.5) / 0.25),
      h = Math.abs(Math.sin(t * 3)) * 0.06 + (life.kingT > t ? Math.abs(Math.sin(t * 9)) * 0.4 : 0),
      s = 1.3 * on;
    if (on) {
      pen
        .put('who', x, y + h, z, s * 1.15, s, s * 1.1, C.red, 20, 0.5, 0, 0, 20 + ((t * 5) % TAU), 0.1)
        .put('can', x, y + 0.9 * s + h, z, 0.34, 0.2, 0.34, C.gold, 2)
        .put('box', x - 0.1, y + 0.1 + h, z - 0.24, 0.6, 0.9 * s, 0.06, C.deep, 9, 0.5);
      for (let i = 0; i < 4; i++)
        pen.put(
          'cone',
          x + Math.cos(i * 1.57) * 0.13,
          y + 0.9 * s + h + 0.18,
          z + Math.sin(i * 1.57) * 0.13,
          0.1,
          0.16,
          0.1,
          C.gold,
          2,
        );
    }
  }
}
export function sheep(life, dt, t, near) {
  const { pen, r } = life;
  for (const s of life.sheep) {
    if (dt) {
      s.wait -= dt;
      s.hop = Math.max(0, s.hop - dt * 1.4);
      if (s.wait < 0) {
        const a = r() * TAU,
          x = s.x + Math.cos(a) * 2.4,
          z = s.z + Math.sin(a) * 2.4;
        s.wait = 2 + r() * 6;
        if (groundAt(x, z) === 1 && heightAt(x, z) < 1.1) {
          s.X = x;
          s.Z = z;
          s.a = Math.atan2(x - s.x, z - s.z);
        }
      }
      const d = Math.hypot(s.X - s.x, s.Z - s.z);
      if (d > 0.05) {
        s.x += ((s.X - s.x) / d) * dt * 0.8;
        s.z += ((s.Z - s.z) / d) * dt * 0.8;
        s.go = 1;
      } else s.go = 0;
    }
    if (!near(s.x, s.z) || life.w.born(s.x, s.z) < 1.6) continue;
    pen
      .at(
        s.x,
        1 + Math.abs(Math.sin(s.hop * 6)) * 0.8 * s.hop + (s.go ? Math.abs(Math.sin(t * 9 + s.x)) * 0.06 : 0),
        s.z,
        s.a,
        0.95,
      )
      .put('puff', 0, 0.5, 0, 0.72, 0.62, 0.95, C.wool, 7)
      .put('bead', 0, 0.62, 0.52, 0.34, 0.36, 0.4, C.face, 20);
    for (const [a, b] of [
      [-0.2, 0.28],
      [0.2, 0.28],
      [-0.2, -0.28],
      [0.2, -0.28],
    ])
      pen.put('can', a, 0, b, 0.1, 0.3, 0.1, C.face, 20);
    pen.home();
  }
}
