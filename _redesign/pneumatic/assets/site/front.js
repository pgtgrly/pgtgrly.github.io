/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The front of the house: the sign, and under it the ledge where Botch works the bellows.
import { BRASS, COPPER, collar, on } from './fittings.js';
import { cut } from './prints.js';
import { abs, clip, ease, max, min, mix, sin, PI, TAU } from './paintbox.js';

const STROKE = 1.7; // seconds from one jump to the next
const TIN = '#0e4854';

export function front(k) {
  const { c, e, marks, bone, set, W, H, R, pipe, post, crew } = k;
  c.in(0).on(0);

  /* ---- the sign ---- */
  const [l, r, over, under] = [
    min(...marks.map((m) => m.x - m.w / 2)),
    max(...marks.map((m) => m.x + m.w / 2)),
    min(...marks.map((m) => m.y - m.h / 2)),
    max(...marks.map((m) => m.y + m.h / 2)),
  ];
  const [w, h] = [r - l + 24 * e, under - over + 26 * e];
  c.at([(l + r) / 2, -(over + under) / 2, 0], () => {
    c.paint(TIN, { rough: 0.3, gloss: 1 }).at([0, 0, 7.5 * e], () => c.box(w, h, 8 * e, 2 * e));
    c.paint('#e2503a', { rough: 0.35, gloss: 0.8 }).at([0, 0, 6 * e], () =>
      c.box(w + 5 * e, h + 5 * e, 8 * e, 3 * e),
    );
    c.paint('#fff1d0', { rough: 0.35, gloss: 0.8 }).at([0, 0, 4 * e], () =>
      c.box(w + 14 * e, h + 14 * e, 9 * e, 5 * e),
    );
    // little lamps all around it
    c.paint('#fff0b8', { rough: 0.4, glow: 0.5, gloss: 1 });
    const [a, d] = [w / 2 + 4 * e, h / 2 + 4 * e];
    const [nx, ny] = [Math.round((a * 2) / (21 * e)), Math.round((d * 2) / (21 * e))];
    const lamp = (x, y) => c.at([x, y, 10 * e], () => c.ball(2.7 * e, 2.7 * e, 2.7 * e, 8));
    for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) lamp(-a + (2 * a * i) / nx, s * d);
    for (let i = 1; i < ny; i++) for (const s of [-1, 1]) lamp(s * a, -d + (2 * d * i) / ny);
  });
  marks.forEach((m, i) => {
    c.paint('#ffffff', { rough: 0.5, gloss: 0.5 });
    const s = m.size * (64 / 62);
    c.at([m.x - m.dx, -(m.line - m.size * 22 / 62), 11.9 * e], () => c.sheet(s, s, cut('mark', i))); // prettier-ignore
  });

  /* ---- the ledge ---- */
  const L = k.frames[0].end + H - 34 * e; // how far down its top is
  c.paint('#fff1d6', { rough: 0.4, gloss: 0.6 });
  c.at([W / 2, -L - 9 * e, 70 * e], () => c.box(W * 2, 18 * e, 140 * e, 4 * e));
  c.paint('#e2553a', { rough: 0.4, gloss: 0.7 });
  c.at([W / 2, -L - 25 * e, 60 * e], () => c.box(W * 2, 14 * e, 120 * e, 3 * e));
  c.paint('#f3dcae', { rough: 0.6 });
  for (let x = -W * 0.4; x < W * 1.5; x += 62 * e)
    c.at([x, -L - 52 * e, 34 * e], () => c.box(15 * e, 40 * e, 68 * e, 6 * e));

  /* ---- the bellows and its hose ---- */
  // in a wide window all of it is larger. On a short screen he is smaller, and stands beside the words
  const { y, h: long } = k.frames[0].words,
    // up to the sign, or up to the first line. The line under that is short
    free = k.wide ? L - under - 32 * e : L - y - long + 54,
    short = !k.wide && free - 54 < 215 * e,
    v = max(0.5, k.wide ? min(1.7, H / 530, free / 201 / e) : min(1, free / 262 / e)),
    up = max(6 * e * v, min(46 * e * v, free - (k.wide ? 195 : 234) * e * v)),
    X = W * (k.wide || short ? 0.6 : 0.4),
    Z = 74 * e * v,
    wide = 50 * e * v,
    tall = 74 * e * v,
    folds = 5;
  const [bag, lid] = [bone(), bone()];
  c.at([X, -L + 5 * e, Z], () => c.paint('#6b3a22', { rough: 0.5, gloss: 0.6 }).lathe([[0, 5 * e], [wide * 1.12, 5 * e], [wide * 1.12, 5 * e], [wide * 1.12, -5 * e]], 28)); // prettier-ignore
  const line = [];
  for (let i = 0; i <= folds * 8; i++) {
    const t = i / (folds * 8);
    line.push([wide * (0.9 + 0.13 * Math.cos(t * folds * TAU + PI)), t]);
  }
  // it is one high and pulled as high as it is
  c.on(bag).paint('#d9402b', { rough: 0.42, gloss: 0.55 });
  const slope = line.map(([w], i) => (line[min(line.length - 1, i + 1)][0] - line[max(0, i - 1)][0]) / tall);
  c.lathe(line, 34, {
    airs: line.map((_, i) => 0.35 + 0.65 * clip(0.5 - Math.cos((i / 8) * TAU) * 0.6)),
    slopes: slope,
  });
  c.on(lid);
  c.paint('#7a4427', { rough: 0.45, gloss: 0.7 }).lathe([[0, 0], [wide, 0], [wide, 0], [wide * 1.02, 8 * e], [wide * 1.02, 8 * e], [0, 8 * e]], 30); // prettier-ignore
  c.paint(...BRASS).lathe(
    [
      [wide * 1.03, 1 * e],
      [wide * 1.06, 4 * e],
      [wide * 1.03, 7 * e],
    ],
    30,
  );
  c.on(0);
  // the hose goes into the pipe a little above the ledge
  const enter = pipe.nearestTo([k.at, -L + 66 * e, 42 * e]),
    place = pipe.at(enter);
  c.paint(...COPPER);
  c.tube(
    curve([[X + wide, -L + 14 * e, Z], [X + wide + 30 * e * v, -L + 14 * e, Z], [place.p[0] - 42 * e, place.p[1] - 14 * e, place.p[2]], [place.p[0] - 14 * e, place.p[1], place.p[2]]], 16), // prettier-ignore
    9.5 * e,
    12,
  );
  c.put(on(place), () => collar(c, R * 1.02, { bolts: 5, long: 15 * e }));

  let t = 0,
    high = 1,
    jump = 0,
    landed = true,
    rest = 0,
    away = 0;
  return {
    jump: () => (away = post.lead > 0 ? 1 : 0),
    top: -700,
    // he is just about to come down
    land: () => ((t = STROKE * 0.43), (landed = false)),
    low: L + 90 * e,
    // true when somebody works here
    step(dt, s) {
      const here = s.y < k.frames[0].end + H * 0.95;
      if (!here) return false;
      const works = k.awake > 0 || rest > 0.05;
      rest += ((k.awake > 0 ? 1 : 0) - rest) * min(1, dt * 3);
      if (k.awake > 0 || t % STROKE > 0.02) t += dt;
      const p = (t % STROKE) / STROKE;
      // up in the air for the first half, then down with the lid, then slowly up with it
      const air = p < 0.42 ? sin((p / 0.42) * PI) : 0;
      jump = air * up;
      const down =
        p < 0.42 ? ease(p / 0.42) : p < 0.5 ? 1 - ease((p - 0.42) / 0.08) : ease((p - 0.5) / 0.4) * 0.999;
      high = mix(0.42, 1, p < 0.42 ? 1 : down);
      if (p >= 0.44 && !landed) {
        landed = true;
        post.kick(1.15, enter, true);
        post.kick(1.15, enter, false);
        k.tell('hiss', 0.6);
      }
      if (p < 0.4) landed = false;
      const y = -L + 10 * e + tall * high;
      const swell = 1 + (1 - high) * 0.13;
      set(bag, [swell, 0, 0, X, 0, tall * high, 0, -L + 10 * e, 0, 0, swell, Z]);
      set(lid, [1, 0, 0, X, 0, 1, 0, y, 0, 0, 1, Z]);
      const crouch =
        p > 0.42 && p < 0.62 ? sin(((p - 0.42) / 0.2) * PI) : p > 0.88 ? ease((p - 0.88) / 0.12) * 0.7 : 0;
      crew.botch({
        at: [X, y + 8 * e + jump, Z + 4 * e],
        big: v,
        turn: 0.35,
        crouch,
        lean: air * 0.1,
        arms: [0.4 + air * 2.3, 0.4 + air * 2.3],
        out: [0.35 + air * 0.4, 0.35 + air * 0.4],
        bend: [0.6 - air * 0.4, 0.6 - air * 0.4],
        look: [0.3, 0.55 - crouch * 0.6],
        blink: s.t % 3.7 < 0.13 ? 1 : 0,
        wag: abs(air) * sin(t * 20) * 0.5,
        feet: [air * 5, air * 2],
      });
      // when the first letter is gone he goes after it
      const off = post.lead > 0 ? 1 : 0,
        still = away === off;
      away = off ? min(1, away + dt / 1.1) : max(0, away - dt / 1.4);
      const x = mix(X - 94 * e * v, W + 110 * e * v, away ** (off ? 1.6 : 1));
      crew.fetch({
        at: [x, -L + (away > 0.55 ? sin(((away - 0.55) / 0.45) * PI) * 40 * e : 0), Z + 76 * e],
        big: v,
        sit: 1 - min(1, away * 7),
        howl: (0.35 + 0.1 * sin(s.t * 2)) * (1 - min(1, away * 7)),
        turn: off || still ? 0 : PI,
        pace: still ? 0 : 1,
        run: x / 70 / e / v,
        wag: s.t * 13 * min(1, k.awake),
        flap: crouch * 0.6,
        blink: (s.t + 1) % 4.3 < 0.13 ? 1 : 0,
        hide: away === 1,
      });
      return works || !still;
    },
  };
}

// a soft line through a few places
export function curve(p, n) {
  const out = [];
  const at = (i) => p[max(0, min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const t = j / n,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); // prettier-ignore
    }
  return [...out, p.at(-1)];
}
