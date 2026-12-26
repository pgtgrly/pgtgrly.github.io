/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last act: everyone comes back for a bow.
import { clamp, mix, smooth as ease } from '../kit/shape.js';
import * as C from '../cast.js';
import { STANDS } from '../cast/botch.js';
import { TALL } from '../cast/fetch.js';
import { guest } from '../words.js';
import { near, rnd, settle, spark } from './common.js';

export const bow = {
  make(w) {
    const D = C.demon({}),
      man = C.person({ kind: 'turban', prop: 'hammer' }),
      lady = C.person({ kind: 'bun', lady: true, cloth: C.DY.green, trim: C.DY.red }),
      M = C.monkey(),
      botch = new C.Botch(),
      fetch = new C.Fetch(),
      F = guest === 'fizz' ? C.penguin() : null,
      E = C.elephant(),
      fl = Array.from({ length: 22 }, (_, i) => {
        const p = C.single('bloom', i % 4, { d: 0.3 + (i % 5) * 0.35 });
        p.y = -9;
        p.grab = false;
        return p;
      });
    return {
      D,
      man,
      lady,
      M,
      botch,
      fetch,
      F,
      E,
      fl,
      all: [E, ...fl, D, M, lady, man, ...(F ? [F] : []), botch, fetch],
      row: [],
    };
  },
  lay(w, m, S) {
    const f = w.floor,
      k = w.phone ? 1 : clamp(S.w / 16, 0.6, 1.12),
      big = clamp((S.top - f - 1.45) / 7, 0.3, 0.5); // on a phone the bomb is over the others, and under the board
    m.k = k;
    m.E.show = m.M.show = !w.phone;
    m.lady.show = m.man.show = !w.phone;
    m.row = w.phone
      ? [
          [m.D, 0, big, 2.32, 1.45],
          [m.botch, m.F ? -1.35 : -0.8, 0.5, STANDS / 100, -0.1],
          [m.fetch, m.F ? 0 : 0.9, 0.44, TALL / 100, -0.1],
          [m.F, 1.62, 0.5, 0.32, 0],
        ]
      : [
          [m.E, -6.1, 0.8, 2.04, 0],
          [m.M, -3.2, 0.74, 2.0, 0],
          [m.D, -0.55, 0.64, 2.32, 0],
          [m.botch, 2.05, 0.76, STANDS / 100, -0.1],
          [m.lady, 3.75, 0.74, 2.0, 0],
          [m.man, 5.15, 0.74, 2.0, 0],
          [m.fetch, -4.5, 0.6, TALL / 100, 0],
          [m.F, 6.75, 0.8, 0.32, 0],
        ];
    m.row = m.row.filter(([P]) => P);
    for (const [P, x, s, h, up] of m.row) {
      P.scale = s * k;
      P.tx = x * k;
      P.ty = f + h * P.scale + up * k;
      if (P.y === 0) {
        P.x = P.tx;
        P.y = P.ty;
      }
    }
    if (!w.phone) {
      // Fetch has the best seat in the house
      m.fetch.tx = m.E.tx - 0.1 * k;
      m.fetch.ty = m.E.ty + 3.0 * m.E.scale + (TALL / 100) * m.fetch.scale;
    }
  },
  play(w, m, dt, t, S) {
    const c = t % 7,
      b = ease(0.6, 1.6, c) * (1 - ease(2.6, 3.6, c));
    m.row.forEach(([P], i) => settle(P, P.tx, P.ty + Math.abs(Math.sin(t * 2.6 + i)) * 0.05 * (1 - b), dt));
    for (const P of [m.man, m.lady, m.M]) {
      P.turnTo = P.tx > S.cx ? Math.PI : 0;
      P.set('torso', b * 0.55, 6)
        .set('head', b * 0.35)
        .set('thighL', -0.05 - b * 0.5)
        .set('thighR', 0.06 - b * 0.5)
        .set('shinL', 0.05)
        .set('shinR', 0.02);
      P.set('upL', -0.5 - b * 0.4)
        .set('foreL', -1.7)
        .set('upR', P === m.M ? 0.8 : 0.45)
        .set('foreR', P === m.M ? 0.7 : -0.7)
        .set('prop', 1.6);
    }
    for (let i = 0; i < 11; i++) m.M.set('tail' + i, i ? Math.sin(t * 2 - i * 0.5) * 0.18 - 0.22 : 2.2);
    m.D.a = b * 0.12 + Math.sin(t * 2.6) * 0.03;
    m.D.set('armL', 1.0 - b * 0.5)
      .set('handL', 0.8)
      .set('armR', -1.0 + b * 0.5)
      .set('handR', -0.8)
      .set('mace', 1.7);
    m.D.by.halo.to = m.D.by.halo.a = w.t * 0.1;
    const st = m.D.point('star');
    if (rnd() < 0.6) spark(w, st[0], st[1], 1, 1, { size: 0.06 });
    m.botch.live(dt, w.t, { beats: w.hits, bow: b });
    m.fetch.live(dt, w.t, { sit: 1 - b, look: -b });
    if (m.F) {
      m.F.a = b * 0.3;
      m.F.turnTo = Math.PI;
      m.F.set('fr', -1.2 - Math.sin(t * 8) * 0.4 * (1 - b)).set('fl', 1.2 + Math.sin(t * 8) * 0.4 * (1 - b));
    }
    m.E.set('head', b * 0.25 - 0.1).set('ear', Math.sin(t * 1.7) * 0.22);
    m.E.curl(
      'trunk',
      9,
      30,
      m.E.x + 3.0 * m.E.scale,
      m.E.y + mix(2.6, -1.4, b) * m.E.scale + Math.sin(t * 2) * 0.2,
      dt,
    );
    for (const [i, p] of m.fl.entries()) {
      p.scale = m.k * 0.8 + 0.2;
      p.y -= dt * (0.9 + (i % 5) * 0.22);
      p.x += Math.sin(t * 1.3 + i) * dt * 0.5;
      p.a += dt * (i % 2 ? 1 : -1);
      if (p.y < -5.4) {
        p.y = 5.6 + ((i * 1.7) % 6);
        p.x = S.x0 + ((((i * 7.31) % 1) + rnd()) % 1) * S.w;
      }
    }
    // blow it out, and light it again
    const P = w.lamp,
      out = P.press > 0.5 && m.t2 > 0.35;
    m.t2 = P.press > 0.5 ? (m.t2 || 0) + dt : 0;
    if (out !== !!m.blown) {
      m.blown = out;
      w.say(out ? 'puff' : 'torch', P.x);
    }
    P.out = near(P.out, out ? 1 : 0, out ? 9 : 3, dt);
    if (P.out > 0.7 && rnd() < 0.45 && w.sparks.length < 110)
      w.sparks.push({
        x: (rnd() - 0.5) * w.hx * 1.9,
        y: rnd() * 6 - 2.6,
        vx: (rnd() - 0.5) * 0.6,
        vy: (rnd() - 0.5) * 0.5,
        l: 1,
        life: 3,
        s: 0.17,
        g: -0.05,
        drag: 0.1,
        c: [0.55, 1.0, 0.18],
      });
  },
  poke(w, m, P) {
    if (P !== m.botch && P !== m.fetch) return;
    P.glee = 1;
    w.say(P === m.botch ? 'hello' : 'bark', P.x);
  },
  leave(w) {
    w.lamp.out = 0;
  },
};
