/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Boats, the whale, and the ships of the talks.
import { mix, smooth, TAU } from '../kit/shape.js';
import { hex, heightAt } from './engine.js';
import { V, C, CLOTHES } from './colours.js';

export function sea(life, t, dt, near) {
  const { pen, r } = life,
    S = life.land.spots;
  for (const [i, [x, z, rx, rz, v, ph]] of life.boats.entries()) {
    const a = t * v + ph,
      X = x + Math.cos(a) * rx,
      Z = z + Math.sin(a) * rz;
    if (!near(X, Z) || heightAt(X, Z) > 0) continue;
    boat(life, X, Z, Math.atan2(-Math.sin(a) * rx * v, Math.cos(a) * rz * v), 0.8, CLOTHES[i % 6]);
  }
  for (const [i, [x, z]] of S.ships.entries())
    if (near(x, z) && life.w.age(2) > 0.5)
      ship(life, x, z, i, life.w.lift[i] || 0, smooth(0.5, 1.7, life.w.age(2) - i * 0.2));
  if (near(0, -28, 1)) {
    const k = (t % 13) / 5,
      X = life.w.narrow ? -9 : -2.6,
      Z = life.w.narrow ? -29 : -26.6;
    if (k < 1) {
      const y = Math.sin(k * Math.PI) * 3.1 - 2.1,
        a = 0.8;
      pen
        .at(X + k * 3, y, Z - k * 1.4, 2, 0.8, mix(-0.4, 0.5, k))
        .put('puff', 0, 0, 0, 2.7, 2.1, 5.6, C.whale, 24)
        .put('puff', 0, -0.22, 0.55, 2.6, 1.8, 4.9, hex('#c9d8ee'), 24)
        .put('puff', 0, 0.1, -2.7, 1.1, 0.8, 2.2, C.whale, 24);
      for (const s of [-1, 1])
        pen
          .put('bead', s * 1.12, 0.16, 1.35, 0.22, 0.26, 0.26, C.white, 22)
          .put('bead', s * 1.2, 0.16, 1.4, 0.14, 0.17, 0.15, C.ink, 22)
          .put('puff', s * 0.85, 0.3 + 0.15 * Math.sin(t * 2), -3.8, 1.7, 0.22, 0.95, C.whale, 24, s * -0.5)
          .put('puff', s * 1.5, -0.5, 0.6, 0.9, 0.2, 0.6, C.whale, 24, 0, 0, s * -0.5);
      pen.home();
      if (dt && k > 0.3 && k < 0.6 && r() < 0.6)
        life.puff(X + k * 3 + a, y + 1.4, Z - k * 3 - a, {
          v: V(r() - 0.5, 5 + r() * 2, r() - 0.5),
          s: 0.4,
          c: C.white,
          life: 1,
          g: -8,
        });
    }
  }
}
export function boat(life, x, z, a, s, c) {
  const b = Math.sin(life.t * 1.5 + x) * 0.07;
  life.pen
    .at(x, b, z, a, s, b * 0.6, b)
    .put('box', 0, -0.2, 0, 1.1, 0.7, 2.2, C.wood, 6)
    .put('gable', 0, -0.2, 1.1, 1.1, 0.9, 0.7, C.wood, 6, 0, Math.PI / 2)
    .put('box', 0, 0.46, -0.1, 1.2, 0.1, 2.4, C.cream, 2)
    .put('can', 0, 0.4, 0.2, 0.1, 2.6, 0.1, C.darkwood, 2)
    .put('box', 0.06, 0.9, -0.35, 0.06, 1.9, 1.2, c, 9, 0, 0, 0, 0.03)
    .put('who', 0, 0.3, -0.8, 1.1, 1.1, 1.1, C.navy, 20, 0, 0, 0, 30, 0.4);
  life.pen.home();
}

export function ship(life, x, z, i, lift, on) {
  if (!on) return;
  const t = life.t,
    b = Math.sin(t * 1.1 + i * 2) * 0.09,
    c = [CLOTHES[0], C.blue, C.gold][i % 3],
    p = life.pen;
  p.at(
    x - 0.4 - (1 - on) * 9,
    b - 0.1 + lift * 0.7,
    z,
    Math.PI / 2,
    0.98 * Math.min(1, on * 3),
    -lift * 0.14 + Math.sin(t * 0.8 + i) * 0.02,
    Math.sin(t * 0.9 + i) * 0.035,
  );
  p.put('box', 0, -0.4, 0, 2.2, 1.5, 5, C.wood, 6)
    .put('gable', 0, -0.4, 2.5, 2.2, 1.9, 1.5, C.wood, 6, 0, Math.PI / 2)
    .put('box', 0, 0.72, 0, 2.3, 0.3, 5.1, c, 2)
    .put('box', 0, 1.05, -2, 2.3, 1.2, 1.5, C.wood, 6)
    .put('box', 0, 2.2, -2, 2.5, 0.2, 1.7, C.cream, 2)
    .put('box', 0, 1.35, -2.78, 1.4, 0.5, 0.06, C.sun, 5);
  for (const [mz, h] of [
    [1.1, 5.6],
    [-1, 6.4],
  ]) {
    p.put('can', 0, 1, mz, 0.16, h, 0.16, C.darkwood, 2);
    for (const [y0, H, wd] of [
      [1.75 + h * 0.1, h * 0.36, 3],
      [1.75 + h * 0.5, h * 0.27, 2.3],
    ]) {
      p.put('box', 0, y0 + H, mz + 0.1, wd + 0.3, 0.12, 0.12, C.darkwood, 6);
      for (let k = 0; k < 6; k++) {
        const q = (k - 2.5) / 3,
          z = mz + 0.14 + 0.42 * (1 - q * q);
        p.put('box', (q * wd) / 2, y0, z, wd / 6 + 0.03, H, 0.06, C.cream, 26, q * 1.05);
        if (wd > 2.9) p.put('box', (q * wd) / 2, y0, z + 0.02, wd / 6 + 0.03, H * 0.2, 0.06, c, 26, q * 1.05);
        else
          p.put('box', (q * wd) / 2, y0 + H * 0.7, z + 0.02, wd / 6 + 0.03, H * 0.3, 0.06, c, 26, q * 1.05);
      }
    }
    life.rodIn(p, [0, h + 0.9, mz], [0, 1, mz > 0 ? 3.7 : -2.9]);
    p.put('box', 0, 0.95 + h, mz - 0.5, 0.06, 0.5, 1.1 + lift, c, 9, 0, 0, 0, 0.06);
  }
  device(p, life.land.talks[i]);
  p.put('who', 0.4, 0.87, 0.4, 1, 1, 1, CLOTHES[(i % 3) + 1], 20, 1.2, 0, 0, 20 + ((t * 4) % TAU), 0.3 * i)
    .put('who', -0.4, 2.3, -2, 1, 1, 1, C.navy, 20, 0.4, 0, 0, 50, 0.5)
    .put('can', -0.4, 3.22, -2, 0.4, 0.12, 0.4, C.ink, 2);
  for (const s of [-1, 1])
    for (const q of [-1.4, 0, 1.4]) p.put('box', s * 1.12, 0.2, q, 0.06, 0.32, 0.36, C.ink, 2);
  p.home();
}

/* what is painted on her sail: it goes by the name of the talk */
const DEVICES = [
  // braces, for anything that is written
  [
    /json|quer|lang|code|script|api/i,
    (bar) => {
      for (const s of [-1, 1]) {
        bar(s * 0.3, 0.3, 0.26, 0.13);
        bar(s * 0.3, -0.5, 0.26, 0.13);
        bar(s * 0.42, 0.02, 0.13, 0.32);
        bar(s * 0.42, -0.45, 0.13, 0.32);
        bar(s * 0.53, -0.13, 0.18, 0.15);
      }
    },
  ],
  // a chart, for anything that is counted
  [
    /plot|chart|graph|metric|analy|observ|data/i,
    (bar) => {
      for (let j = 0; j < 4; j++) bar(-0.66 + j * 0.44, -0.5, 0.28, [0.35, 0.75, 0.55, 1.05][j]);
      bar(0, -0.62, 1.9, 0.1);
    },
  ],
  // a wheel that goes round, for all the rest
  [
    /./,
    (bar, wedge) => {
      for (let j = 0; j < 7; j++) {
        const a = j * 0.78 + 0.3;
        bar(Math.cos(a) * 0.5, Math.sin(a) * 0.5 - 0.13, 0.16, 0.42, a);
      }
      wedge(0.56, 0.02, 0.46, 0.34);
    },
  ],
];
function device(p, talk) {
  const Z = 1.72,
    Y = 3.5,
    paint = DEVICES.find(([about]) => about.test(talk || 'x'))[1];
  paint(
    (x, y, w, h, r = 0) => p.put('box', x, Y + y, Z, w, h, 0.06, C.navy, 2, 0, 0, r),
    (x, y, w, h) => p.put('gable', x, Y + y, Z, w, h, 0.06, C.navy, 2, 0, 0, Math.PI),
  );
}
