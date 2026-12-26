/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What fills each kind of opening. Every picture is handed the cartoon it draws on and the opening it has to fill.
import { rng, mix, TAU } from '../kit/shape.js';
import { step, span, GL } from './letters.js';
import { EDGE } from './plan.js';
import { emblem } from './emblems.js';
import { scene } from './scene.js';

/* a strip of beads round an opening */
function beads(car, o, wide, colours) {
  const P = o.pts,
    n = P.length,
    turn = Math.sign(P.reduce((sum, p, i) => sum + p[0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * p[1], 0)),
    normal = (a, b) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(-(b[1] - a[1]) / d) * turn, ((b[0] - a[0]) / d) * turn];
    },
    inner = P.map((p, i) => {
      const a = normal(P[(i + n - 1) % n], p),
        b = normal(p, P[(i + 1) % n]),
        m = [a[0] + b[0], a[1] + b[1]],
        l = m[0] ** 2 + m[1] ** 2 || 1;
      return [p[0] + (m[0] * wide * 2) / l, p[1] + (m[1] * wide * 2) / l];
    }),
    between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)],
    long = wide * 2.6;
  let run = 0,
    k = 0;
  for (let i = 0; i < n; i++) {
    const p = P[i],
      q = P[(i + 1) % n],
      u = inner[i],
      v = inner[(i + 1) % n],
      L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L > 0.3) {
      const m = Math.max(2, Math.round(L / long));
      for (let j = 0; j < m; j++) {
        const corners = [
          between(p, q, j / m),
          between(p, q, (j + 1) / m),
          between(u, v, (j + 1) / m),
          between(u, v, j / m),
        ];
        car.glass(car.poly(corners), colours[k++ % colours.length], 'edge');
        car.line(...corners[0], ...corners[3], 0.012);
      }
      run = 0;
      continue;
    }
    // round a curve a bead takes several short steps
    car.glass(car.poly([p, q, v, u]), colours[k % colours.length], 'edge');
    run += L;
    if (run > long) {
      run = 0;
      k++;
      car.line(...q, ...v, 0.012);
    }
  }
  car.lead(car.poly(inner), 0.013);
  car.lead(car.poly(P), 0.03);
}

/* the sun behind the name: rays and rings, laid like bricks, right across the stone bars */
function burst(car) {
  const { sun, tall, far } = car.plan,
    [sx, sy] = sun,
    cell = tall ? 0.27 : 0.36,
    r = rng(5);
  for (let R = tall ? 0.3 : 0.42, j = 0; R < (far ?? (tall ? 5.2 : 6.6)); j++) {
    const R2 = R + cell * (0.75 + r() * 0.55),
      n = Math.max(12, Math.round((TAU * R) / (cell * 1.05) / 4) * 4);
    car.lead(car.circle(sx, sy, R), 0.011);
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) * 0.5 + (r() - 0.5) * 0.16) / n) * TAU,
        b = a + (r() - 0.5) * 0.02;
      car.line(
        sx + Math.cos(a) * R,
        sy + Math.sin(a) * R,
        sx + Math.cos(b) * R2,
        sy + Math.sin(b) * R2,
        0.011,
      );
    }
    R = R2;
  }
}
// one tall letter that fills its light
function letter(car, o) {
  const [x, y, w, h] = o.at,
    half = 1.5,
    wide = GL[o.word][0];
  car.glass(o.path, 'burst', 'sky');
  burst(car);
  const s = Math.min(0.113, (w - 0.36) / (wide + half * 2)),
    high = Math.max(s * 10, h - 0.36 - s * half * 2),
    foot = o.head ? 0.16 + s * half : (h - high) / 2;
  car.glyph(o.word, x + w / 2 - (wide * s) / 2, y + foot, s * 10, half, { tall: high / (s * 10) });
  beads(car, o, 0.07, ['ruby', 'ivory', 'cobalt', 'ivory']);
}
// a whole word in one light
function name(car, o) {
  const [x, y, w, h] = o.at,
    half = car.plan.tall ? 1.32 : 1.5,
    T = span(o.word, half) + half * 2,
    s = Math.min((w - 0.32) / T, (h - (car.plan.far ? 0.48 : 0.26)) / 10);
  car.glass(o.path, 'burst', 'sky');
  burst(car);
  let X = x + (w - T * s) / 2 + half * s;
  [...o.word].forEach((ch, i) => {
    car.glyph(ch, X, y + (h - s * 10) / 2, s * 10, half, { lead: 0.018 });
    X += (GL[ch][0] + step(o.word, i, half)) * s;
  });
  beads(car, o, 0.07, ['ruby', 'straw', 'cobalt', 'straw']);
}

/* a rosette of petals */
const PETALS = [
  ['cobalt', 'rose', 'gold', 'ruby'],
  ['ruby', 'ice', 'cobalt', 'gold'],
  ['violet', 'gold', 'teal', 'rose'],
  ['navy', 'straw', 'ruby', 'sky'],
];
function eye(car, o) {
  car.eyes = (car.eyes ?? 0) + 1;
  const { x, y, r } = o.e,
    big = r > 0.4,
    n = big ? 12 : r > 0.24 ? 8 : 6,
    [back, petal, heart, bead] = PETALS[car.eyes % 4],
    a0 = (rng(car.eyes * 31 + 7)() * TAU) / n,
    at = (t, u) => [x + Math.cos(t) * u * r, y + Math.sin(t) * u * r],
    disc = (u, colour) => car.glass(car.circle(x, y, r * u), colour, 'eye');
  disc(1, bead);
  disc(0.84, back);
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * TAU,
      b = a + TAU / n,
      m = (a + b) / 2,
      p = new Path2D();
    p.moveTo(...at(m, 0.26));
    p.bezierCurveTo(...at(a, 0.42), ...at(a + 0.06, 0.66), ...at(m, 0.8));
    p.bezierCurveTo(...at(b - 0.06, 0.66), ...at(b, 0.42), ...at(m, 0.26));
    car.glass(p, big && i % 2 ? heart : petal, 'eye');
    car.lead(p, 0.011);
    car.line(...at(m, 0.8), ...at(m, 0.84), 0.011);
    car.line(...at(a, 0.84), ...at(a, 1), 0.011);
    car.line(...at(m, 0.24), ...at(m, 0.3), 0.011);
  }
  car.lead(car.circle(x, y, r * 0.84), 0.012);
  disc(0.25, heart);
  car.lead(car.circle(x, y, r * 0.25), 0.013);
  car.lead(car.circle(x, y, r), 0.03);
}

/* two roundels that keep the hours: touch one and it is noon, touch the other and it is midnight */
function orb(car, o, day) {
  const [x, y, w, h] = o.at,
    q = {
      cx: x + w / 2,
      cy: y + h / 2,
      R: w * 0.43,
      at: (a, u) => [q.cx + Math.cos(a) * u * q.R, q.cy + Math.sin(a) * u * q.R],
      put: (p, colour, lead = 0.013) => car.put(p, colour, 'orb', lead),
    };
  car.glass(o.path, day ? 'cobalt' : 'navy', 'orb');
  for (const [a, b] of o.pts) {
    car.line(a, b, q.cx, q.cy, 0.011);
    q.put(car.circle(mix(a, q.cx, 0.26), mix(b, q.cy, 0.26), 0.085), day ? 'gold' : 'ice');
  }
  q.put(car.circle(q.cx, q.cy, q.R), day ? 'ruby' : 'cobalt', 0.014);
  (day ? sunFace : moonFace)(car, q);
  beads(car, o, 0.07, day ? ['orange', 'ivory', 'ruby', 'ivory'] : ['sky', 'ivory', 'navy', 'ivory']);
}
function sunFace(car, { cx, cy, R, at, put }) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU,
      l = i % 2 ? 0.8 : 0.97;
    car.line(...at(a + TAU / 32, 0.4), ...at(a + TAU / 32, 1), 0.01);
    put(car.poly([at(a - 0.17, 0.5), at(a, l), at(a + 0.17, 0.5)]), i % 2 ? 'orange' : 'gold', 0.01);
  }
  put(car.circle(cx, cy, R * 0.52), 'straw');
  for (const s of [-1, 1]) {
    car.ink(car.circle(cx + s * R * 0.18, cy + R * 0.1, R * 0.045));
    car.ink(car.circle(cx + s * R * 0.18, cy + R * 0.12, R * 0.11, 0.4, 2.7), 0.9, 0.012);
    car.ink(car.circle(cx + s * R * 0.3, cy - R * 0.08, R * 0.075), 0.3);
  }
  car.ink(car.circle(cx, cy - R * 0.04, R * 0.24, 3.6, 5.85), 0.95, 0.015);
  const nose = [
    [cx, cy + R * 0.08],
    [cx - R * 0.05, cy - R * 0.08],
    [cx + R * 0.03, cy - R * 0.09],
  ];
  car.ink(car.poly(nose, false), 0.9, 0.01);
}
function moonFace(car, { cx, cy, R, at, put }) {
  for (let i = 0; i < 9; i++) car.line(...at((i / 9) * TAU + 0.2, 0.3), ...at((i / 9) * TAU + 0.2, 1), 0.01);
  const m = new Path2D();
  m.arc(cx - R * 0.04, cy, R * 0.66, 0.95, TAU - 0.95);
  m.arc(cx + R * 0.3, cy, R * 0.54, TAU - 1.52, 1.52, true);
  m.closePath();
  put(m, 'milk');
  car.line(...at(2.4, 0.3), ...at(2.6, 0.72), 0.01);
  car.line(...at(3.8, 0.3), ...at(3.7, 0.72), 0.01);
  for (const [a, u, s] of [
    [0.15, 0.42, 0.17],
    [1.05, 0.7, 0.1],
    [5.4, 0.66, 0.12],
    [0.62, 0.82, 0.07],
  ]) {
    const [p, q] = at(a, u);
    const star = Array.from({ length: 10 }, (_, i) => {
      const t = (i / 10) * TAU + 0.31,
        l = (i % 2 ? 0.42 : 1) * s * R * 1.25;
      return [p + Math.cos(t) * l, q + Math.sin(t) * l];
    });
    put(car.poly(star), 'straw', 0.009);
  }
  car.ink(car.circle(cx - R * 0.42, cy + R * 0.14, R * 0.1, 3.4, 6), 0.9, 0.012);
  car.ink(car.circle(cx - R * 0.28, cy - R * 0.2, R * 0.1, 3.5, 5.2), 0.9, 0.012);
}

/* a slab of pale glass to write on, with its title across the top */
const ROUND = {
  studio: ['orange', 'black', 'ivory', 'black', 'sky', 'ivory', 'cobalt', 'black'],
  about: ['green', 'ivory', 'lime', 'ivory'],
  work: ['cobalt', 'ivory', 'sky', 'ivory'],
  posts: ['violet', 'ivory', 'rose', 'ivory'],
  links: ['ruby', 'ivory', 'gold', 'ivory'],
};
function slab(car, o) {
  const { plan } = car,
    s = plan.slabs.find((q) => q.k === o.k),
    title = plan.title,
    gap = 0.05,
    [X, Y, W, H] = [s.x + EDGE, s.y + EDGE, s.w - EDGE * 2, s.h - EDGE * 2],
    q = plan.scene.at;
  car.glass(o.path, 'cream', 'slab');
  beads(car, o, EDGE, ROUND[o.k]);
  // where the words go: all of it, or what the studio's picture leaves
  if (o.k !== 'studio') s.field = [X + gap / 2, Y + gap / 2, W - gap, H - title - gap];
  else if (plan.tall) s.field = [X + gap / 2, Y + gap / 2, W - gap, q[1] - Y - gap];
  else s.field = [q[0] + q[2] + gap / 2, Y + gap / 2, X + W - q[0] - q[2] - gap, H - title - gap];
  s.title = [X, Y + H - title, W, title];
  const top = new Path2D();
  top.rect(X, Y + H - title, W, title);
  car.glass(top, 'straw', 'slab');
  car.line(X, Y + H - title, X + W, Y + H - title, 0.013);
  emblem(car, o.k, s.field);
  const [fx, fy, fw, fh] = s.field;
  for (const x of [fx - 0.02, fx + fw + 0.02])
    for (const y of [fy - 0.02, fy + fh + 0.02])
      for (let t = 0; t < 3; t++) car.ink(car.circle(x, y, 0.05 + t * 0.022), 0.6, 0.006);
}

export const PICTURES = {
  letter,
  name,
  eye,
  slab,
  scene,
  sun: (car, o) => orb(car, o, true),
  moon: (car, o) => orb(car, o, false),
};
