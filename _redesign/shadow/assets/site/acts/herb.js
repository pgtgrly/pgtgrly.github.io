/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third act: sent for one herb, he brings the mountain.
import * as C from '../cast.js';
import { TALL } from '../cast/fetch.js';
import { near, rnd, settle, spark, drift, scenery, fly } from './common.js';

export const herb = {
  make(w) {
    const M = C.monkey(),
      mount = C.single('mount', undefined, { d: 0.24, tilt: 0.001 }),
      man = C.person({ kind: 'bun', lady: true, cloth: C.DY.green, trim: C.DY.red }),
      leaf = C.single('herb', undefined, { d: 0.14 }),
      fetch = new C.Fetch(),
      birds = [0, 1, 2].map(() => C.bird());
    birds.forEach((b, i) => {
      b.ph = i * 2;
      b.grab = false;
    });
    mount.rod('a', [0, 20], 700, 0.02);
    return { M, mount, man, leaf, birds, fetch, back: [], all: [...birds, fetch, mount, M, man, leaf] };
  },
  lay(w, m, S) {
    const k = w.phone ? Math.min(S.k, (S.top - w.floor) / 6.8) : S.k;
    m.M.scale = k * 0.84;
    m.mount.scale = k * 0.8;
    m.leaf.scale = k * 0.8;
    m.fetch.scale = k * 0.62;
    m.man.scale = k * (w.phone ? 0.95 : 0.62);
    m.birds.forEach((b) => (b.scale = k * 0.7));
    m.x = S.cx - S.w * (w.phone ? 0.16 : 0.1);
    m.y = w.phone ? w.floor + 1.75 * k : -0.95;
    m.mx = S.x1 - (w.phone ? 2.7 : 3.1) * k;
    m.my = w.floor + 2.0 * m.man.scale;
    const W = C.thing('wave'),
      c = (i) => C.thing('cloud', i);
    m.back = [
      [c(1), -0.6, 2.7, 1.9, 1.3, -0.62],
      [c(0), 0.5, 0.9, 2.6, 1.5, -0.38],
      [c(0), 1.3, 3.3, 1.4, 1.1, -0.8],
    ].map(([p, x, y, d, s, v]) => ({ p, x: x * w.hx, y, d, s: s * k, v, bob: 0.8, o: 0.85 }));
    for (let r = 0; r < 2; r++) {
      const s = (r ? 0.72 : 0.95) * Math.max(0.7, k),
        n = Math.ceil((w.hx * 2) / (8.4 * s)) + 1;
      for (let i = 0; i < n; i++)
        m.back.push({
          p: W,
          x: -w.hx + i * 8.4 * s,
          y: w.floor - 0.15 + r * 0.28,
          d: 0.5 + r * 1.1,
          s,
          sea: 8.4 * s,
          n,
          sp: r ? 0.7 : 1.25,
          i,
          o: 0.95,
        });
    }
    if (!m.set) {
      m.set = 1;
      m.M.x = m.x - k;
      m.M.y = m.y + 0.2;
      m.man.x = m.mx;
      m.man.y = m.my;
    }
  },
  scene: scenery,
  play(w, m, dt, t, S) {
    const M = m.M,
      s = M.scale;
    for (const q of m.back)
      if (q.sea) {
        const span = q.n * q.sea;
        q.x = ((((q.i * q.sea - w.t * q.sp) % span) + span) % span) - w.hx - q.sea * 0.5;
        q.y = w.floor - 0.15 + (q.d > 1 ? 0.28 : 0) + Math.sin(w.t * 0.9 + (q.d > 1 ? 1 : 0)) * 0.05;
      }
    settle(M, m.x + Math.sin(t * 0.6) * S.w * 0.05, m.y + Math.sin(t * 1.15) * 0.3, dt, 2.2);
    M.a = 0.8 + Math.sin(t * 1.15 + 0.6) * 0.06;
    M.set('head', -0.62)
      .set('thighR', 0.12 + Math.sin(t * 1.4) * 0.08)
      .set('shinR', 0.32)
      .set('thighL', -1.0 + Math.sin(t * 1.4) * 0.08)
      .set('shinL', 1.55);
    M.set('upR', 0.9 + Math.sin(t * 1.3) * 0.1)
      .set('foreR', 0.5)
      .set('prop', 2.5);
    const P = m.mount,
      hx = M.x + 0.3 * s,
      hy = M.y + 2.6 * s;
    M.reach('upL', 'foreL', 80, 92, hx, hy, -1, 12);
    const hand = M.point('foreL', 0, 96);
    if (P.held) {
      m.loose = 1;
      m.v = 0;
    } else if (m.loose) {
      m.v = (m.v || 0) - 7 * dt;
      P.y += m.v * dt;
      if (P.y < w.floor + 0.3 && m.v < 0) {
        m.v = -m.v * 0.35;
        P.y = w.floor + 0.3;
        w.quake = Math.max(w.quake, 0.95);
        w.say('thud', P.x);
        m.fetch.glee = 1;
        if (m.v < 0.8) m.loose = 0;
      }
    } else {
      P.x = near(P.x, hand[0] - 0.35 * s, 9, dt);
      P.y = near(P.y, hand[1] + 0.4 * P.scale, 9, dt);
    }
    P.a = near(P.a, Math.sin(t * 1.15) * 0.05, 4, dt);
    for (let i = 0; i < 11; i++)
      M.set(
        'tail' + i,
        i ? Math.sin(t * 2.2 - i * 0.5) * 0.2 - 0.2 + i * 0.012 : 1.5 + Math.sin(t * 1.2) * 0.1,
      );
    // the one thing that was asked for
    settle(m.man, m.mx, m.my, dt);
    m.man.turnTo = Math.PI;
    const q = m.man.scale;
    m.man
      .reach('upR', 'foreR', 80, 92, m.man.x - 1.0 * q, m.man.y + (1.75 + Math.sin(t * 2.4) * 0.16) * q, 1)
      .set('head', -0.2)
      .set('thighL', -0.1)
      .set('shinL', 0.1);
    m.man.reach('upL', 'foreL', 80, 92, m.man.x + 0.4 * q, m.man.y + 0.3 * q, -1);
    if (!m.leaf.held) {
      const a = P.point('a', -118, -214);
      m.leaf.x = a[0];
      m.leaf.y = a[1];
      m.leaf.a = P.a + Math.sin(t * 2) * 0.06;
      if (rnd() < 0.3)
        spark(w, a[0], a[1] + 0.6 * m.leaf.scale, 1, 0.35, {
          g: -0.4,
          life: 1.1,
          size: 0.06,
          c: [2.4, 2, 0.9],
        });
    }
    // and somebody was sitting on it
    const F = m.fetch,
      [fx, fy] = P.point('a', 40, -250);
    if (!F.held) {
      F.x = near(F.x, fx, 14, dt);
      F.y = near(F.y, fy + (TALL / 100) * F.scale, 14, dt);
      F.turnTo = Math.sin(t * 0.37) > 0 ? 0 : Math.PI;
    }
    F.seen = F.x;
    F.live(dt, w.t, { sit: 1, look: 0.4 + 0.4 * Math.sin(t * 0.8) });
    m.birds.forEach((b, i) => fly(w, b, t * 0.4 + b.ph, 3.1 - i * 0.4, w.hx * 0.9));
    drift(w, m, dt);
  },
  poke(w, m, P) {
    if (P !== m.fetch) return;
    P.glee = 1;
    w.say('bark', P.x);
  },
};
