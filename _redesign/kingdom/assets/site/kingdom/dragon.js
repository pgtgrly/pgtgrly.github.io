/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dragon, and what he sets fire to.
import { smooth, TAU } from '../kit/shape.js';
import { U, hex, heightAt } from './engine.js';
import { V, C } from './colours.js';
import { marks } from './letters.js';
import { rebuild } from './mine.js';

export function strike(life, p) {
  const d = life.dragon;
  d.mode = 'strike';
  d.aim = V(p.x, Math.max(p.y, 0.5), p.z);
  d.fire = 0;
  d.since = life.t;
  life.say('dragon', p.x, p.z);
}

export function burn(life, x, z, r = 3) {
  life.say('fire', x, z);
  U.uBurn.value[(life.burnN = (life.burnN || 0) + 1) % 6].set(x, z, r, life.t);
  life.burns.push({ x, z, r, t: life.t });
  if (life.burns.length > 6) life.burns.shift();
  const hit = life.mine.filter((b) => Math.hypot(b.x - x, b.z - z) < r * 0.8 && b.n > 0);
  if (hit.length) {
    for (const b of hit) {
      b.n = b.land ? 0 : Math.max(1, b.n - 1);
      b.t = life.t + 0.6;
    }
    rebuild(life);
  }
}

export function fly(life, dt, t, view) {
  const d = life.dragon,
    w = life.w;
  if (dt) {
    const P = w.pointer,
      to = V(0, 0, 0);
    if (d.mode === 'strike') {
      const a = d.aim;
      to.set(a.x - 5, a.y + 7, a.z - 1);
      const far = d.p.distanceTo(to);
      if (far < 9 && !d.fire) {
        d.fire = t;
        burn(life, a.x, a.z, 3.4);
        life.cheer(a.x, a.z, 3);
      }
      if (d.fire && t - d.fire > 1.8) {
        d.mode = 'heel';
        d.fire = 0;
      }
    }
    if (d.mode === 'heel') {
      const a = t * 0.8;
      to.set(P ? P.x : view.x, 0, P ? P.z : view.z);
      to.x += Math.cos(a) * 6 - 4;
      to.z += Math.sin(a) * 6 - 4;
      to.y = 10 + Math.sin(t * 0.7) * 1.5;
      if (w.tool !== 'dragon') d.mode = 'roam';
    } else if (d.mode === 'roam') {
      const a = t * 0.16 + 2.4;
      to.set(
        view.x + Math.cos(a) * view.wide * 0.55 - 5,
        12 + 2 * Math.sin(t * 0.4),
        view.z + Math.sin(a * 1.31) * view.wide * 0.5 - 5,
      );
      {
        const s = (to.x - to.z) * 0.7071,
          v = to.y * 0.866 - (to.x + to.z) * 0.3536;
        let up = 0;
        for (const m of marks)
          if (s > m[0] - 5 && s < m[1] + 5 && v > m[2] - 3 && v < m[3] + 4) up = Math.max(up, m[3] + 4 - v);
        to.x -= up * 1.414;
        to.z -= up * 1.414;
      }
      if (w.tool === 'dragon') d.mode = 'heel';
    }
    const go = d.mode === 'roam' ? 9 : d.mode === 'heel' ? 15 : 24,
      want = to.sub(d.p),
      L = want.length();
    want.multiplyScalar((go * Math.min(1, L / 3 + 0.5)) / (L || 1));
    d.v.lerp(want, 1 - Math.exp(-dt * (d.mode === 'roam' ? 0.9 : 2.4)));
    if (d.v.length() < 4) d.v.setLength(4);
    d.p.addScaledVector(d.v, dt);
    if (d.p.distanceTo(view.p) > 160) d.p.copy(view.p).add(V(-view.wide * 0.7, 16, -view.wide * 0.7));
    d.wing += dt * (d.mode === 'roam' ? 4.4 : 7);
    const T0 = d.trail;
    if (d.p.distanceTo(T0[0]) > 12)
      for (let i = 0; i < T0.length; i++) T0[i].copy(d.p).addScaledVector(d.v, (-i * 0.3) / d.v.length());
    while (d.p.distanceTo(T0[0]) > 0.3) {
      const q = T0.pop();
      q.copy(T0[0]).add(d.p.clone().sub(T0[0]).setLength(0.3));
      T0.unshift(q);
    }
  }
  const p = life.pen,
    N = 30,
    G = w.narrow ? 0.46 : 0.6,
    B = (i) => d.trail[Math.min(88, Math.round(i * 2.4 * G))];
  for (let i = 0; i < N; i++) {
    const q = B(i),
      k = i / N,
      s =
        i < 2
          ? 0.85
          : (0.75 + 0.75 * Math.sin(Math.min(1, k * 2.1) * Math.PI * 0.62)) *
            (1 - smooth(0.35, 1.06, k) * 0.92) *
            1.5 *
            G,
      y = q.y + 0.35 * Math.sin(t * 3 - i * 0.4) * k;
    p.put('puff', q.x, y, q.z, s, s, s, i % 2 ? C.red : hex('#ee4a45'), 24);
    if (i > 1 && i < N - 3 && i % 1 === 0)
      p.put('cone', q.x, y + s * 0.36, q.z, s * 0.3, s * 0.62, s * 0.3, C.gold, 24);
  }
  {
    const q = B(N),
      a = B(N - 2),
      f = a.clone().sub(q).setY(0).normalize(),
      o = V(f.z, 0, -f.x);
    p.span('gable', q, o, f.clone().multiplyScalar(-1), V(0, 1, 0), 1.5 * G, 1.7 * G, 0.12, C.gold, 24);
  }
  const f = d.v.clone().normalize(),
    side = V(f.z, 0, -f.x).normalize(),
    up = side.clone().cross(f).multiplyScalar(-1);
  if (up.y < 0) up.multiplyScalar(-1);
  const h = d.p.clone(),
    put = (sh, a, b, c, sx, sy, sz, col, kind = 24, Y = up, Z = f) =>
      p.span(
        sh,
        h
          .clone()
          .addScaledVector(side, a * G)
          .addScaledVector(up, b * G)
          .addScaledVector(f, c * G),
        Y === up ? side : Y.clone().cross(Z).normalize(),
        Y,
        Z,
        sx * G,
        sy * G,
        sz * G,
        col,
        kind,
      );
  put('puff', 0, 0.1, 0.5, 1.3, 1.15, 1.5, C.red);
  put('puff', 0, 0, 1.4, 0.85, 0.62, 1.4, hex('#ee4a45'));
  put('puff', 0, -0.38, 1.2, 0.7, 0.3, 1.2, C.deep);
  for (const s of [-1, 1]) {
    put('puff', s * 0.42, 0.42, 0.95, 0.36, 0.42, 0.36, C.sun, 22);
    put('puff', s * 0.48, 0.44, 1.08, 0.16, 0.3, 0.16, C.ink, 22);
    put('puff', s * 0.24, 0.2, 2, 0.16, 0.14, 0.16, C.deep);
    put(
      'cone',
      s * 0.4,
      0.5,
      0.1,
      0.34,
      1.5,
      0.34,
      C.gold,
      24,
      up.clone().addScaledVector(f, -1.4).normalize(),
      side,
    );
  }
  {
    const o = B(5),
      g = B(3).clone().sub(B(8)).normalize(),
      S2 = V(g.z, 0, -g.x).normalize(),
      fl = Math.sin(d.wing);
    for (const s of [-1, 1]) {
      const a = fl * 0.75 + 0.12,
        out = S2.clone()
          .multiplyScalar(s * Math.cos(a))
          .add(V(0, Math.sin(a), 0))
          .addScaledVector(g, -0.18)
          .normalize(),
        n1 = g.clone().cross(out).normalize();
      const gx = out.clone().cross(n1).normalize(),
        root = o.clone().addScaledVector(S2, s * 0.4 * G);
      p.span('gable', root, gx, out, n1, 3.6 * G, 5.4 * G, 0.1, C.deep, 24);
      const tip = root.clone().addScaledVector(out, 2.7 * G),
        a2 = a - 0.5 * Math.cos(d.wing) - 0.25,
        o2 = S2.clone()
          .multiplyScalar(s * Math.cos(a2))
          .add(V(0, Math.sin(a2), 0))
          .addScaledVector(g, -0.75)
          .normalize(),
        n2 = g.clone().cross(o2).normalize();
      p.span(
        'gable',
        tip.addScaledVector(g, 0.35 * G),
        o2.clone().cross(n2).normalize(),
        o2,
        n2,
        2.5 * G,
        4.4 * G,
        0.08,
        C.red,
        24,
      );
      p.span('can', root.clone().addScaledVector(g, G), gx, out, n1, 0.24 * G, 4.4 * G, 0.24 * G, C.gold, 24);
    }
  }
  if (dt && d.fire && t - d.fire < 1.6)
    for (let i = 0; i < 7; i++) {
      const m = d.p.clone().addScaledVector(f, 2),
        a = d.aim.clone().sub(m),
        L = a.length();
      a.multiplyScalar(17 / L).add(V((life.r() - 0.5) * 4, (life.r() - 0.5) * 3, (life.r() - 0.5) * 4));
      life.puff(m.x, m.y, m.z, {
        v: a,
        s: 0.5 + life.r() * 0.5,
        c: i % 2 ? C.gold : C.orange,
        life: (L / 17) * (0.8 + life.r() * 0.5),
        grow: 2.6,
        kind: 22,
        g: -0.01,
      });
    }
  if (dt)
    for (const b of life.burns) {
      const e = t - b.t;
      if (e > 0.5 && e < 7 && life.r() < dt * 16) {
        const a = life.r() * TAU,
          q = Math.sqrt(life.r()) * b.r * 0.8,
          X = b.x + Math.cos(a) * q,
          Z = b.z + Math.sin(a) * q;
        life.puff(X, Math.max(0.2, heightAt(X, Z)), Z, {
          v: V(0.4, 2.4, -0.2),
          s: 0.5,
          c: life.r() < 0.6 ? C.orange : C.soot,
          life: 1.1,
          kind: life.r() < 0.6 ? 22 : 21,
        });
      }
    }
}
