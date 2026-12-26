/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five crests nobody ever wore, for the posts. Real ones were every bit as strange: people went into the dark hoping to be recognised.
// Each returns painted pieces, standing on the front of a helmet whose rim is at y = 0.
import * as T from '../kit/three.min.js';
import { at, ball, geo, pipe, sheet, V } from '../kit/geo.js';
import { mix, smooth, TAU } from '../kit/shape.js';
import { gilded, ironed, lacquered, TONE } from './matter.js';

const both = (f) => [-1, 1].flatMap(f);
// a flat gilt piece cut from an outline, a little rounded at the edge
export const cut = (points, thick = 3.4, holes = []) => {
  const s = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  for (const h of holes) s.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y))));
  return new T.ExtrudeGeometry(s, {
    depth: thick,
    bevelEnabled: true,
    bevelThickness: 0.9,
    bevelSize: 0.9,
    bevelSegments: 2,
    curveSegments: 6,
  });
};

// a wave about to break, as tall again as the helmet: ribbons of water one inside the other, with foam along the lip
function wave() {
  const out = [],
    BANDS = 6;
  const along = (t, k) => {
    const a = mix(3.75, -1.9, t ** 0.92),
      r = (mix(196, 62, t ** 0.8) - k * 17 * (1 - t * 0.35)) * 0.9;
    return V(34 + Math.cos(a) * r * 1.06, 190 + Math.sin(a) * r, 74 + 20 * Math.sin(t * 2.6) - k * 3.4);
  };
  for (let k = 0; k < BANDS; k++) {
    const from = 0.02 + k * 0.035,
      line = Array.from({ length: 34 }, (_, i) => along(mix(from, 1 - k * 0.02, i / 33), k));
    const gold = k % 3 === 1;
    out.push(
      (gold ? gilded : lacquered)(
        pipe(
          line,
          (t) => (gold ? 5 : 9.6) * smooth(0, 0.12, t) * (1 - 0.55 * smooth(0.6, 1, t)) + 0.6,
          12,
          84,
        ),
        gold ? TONE.gold : ['#17365f', 0, '#1f4a7c', '#17365f', 0, '#0f2748'][k],
        0.15,
      ),
    );
  }
  // foam: little claws of it, each curling the same way as the wave
  for (let i = 0; i < 15; i++) {
    const t = mix(0.36, 0.98, i / 14),
      p = along(t, -0.5),
      q = along(t + 0.012, -0.5),
      dir = q.sub(p).normalize(),
      up = V(-dir.y, dir.x, 0),
      size = 15 + 9 * Math.sin(i * 2.4);
    const claw = [0, 1, 2, 3].map((n) =>
      p
        .clone()
        .addScaledVector(up, Math.sin(n * 0.8) * size)
        .addScaledVector(dir, (1 - Math.cos(n * 0.8)) * size * 0.9),
    );
    out.push(
      lacquered(
        pipe(claw, (u) => 6.4 * (1 - u) ** 0.7 + 1.8, 9, 14),
        TONE.ivory,
        0.18,
      ),
      lacquered(at(ball(3.4, 10, 8), claw[3].x, claw[3].y, claw[3].z), TONE.ivory, 0.18),
    );
  }
  for (let i = 0; i < 6; i++)
    out.push(gilded(at(ball(4.6 - i * 0.4, 12, 9), 150 + (i % 3) * 21, 356 - i * 22, 96 + (i % 2) * 12)));
  return out;
}

// a scallop, wider than the shoulders under it
function shell() {
  const RIBS = 13;
  const fan = sheet(130, 40, (u, v) => {
    const a = mix(-1.36, 1.36, u),
      rib = Math.abs(Math.sin(u * Math.PI * RIBS)) ** 0.7,
      r = 196 * v * (1 + 0.035 * rib * v) + 10,
      bulge = Math.sin(Math.min(v * 1.25, 1) * Math.PI * 0.62) * 46;
    return [Math.sin(a) * r, Math.cos(a) * r, bulge + rib * 9 * v ** 0.6 + 1.4 * Math.sin(v * 46) * v];
  });
  return [
    lacquered(at(fan, 0, 34, 66, -0.12), TONE.ivory, 0.22),
    ...both((s) =>
      lacquered(at(ball(1, 18, 12), s * 26, 40, 84, 0, 0, s * 0.5, [26, 13, 11]), TONE.ivory, 0.22),
    ),
    gilded(at(ball(1, 18, 12), 0, 36, 100, 0, 0, 0, [15, 13, 9])),
  ];
}

// ears, listening
function ears() {
  return both((s) => {
    const make = (wide, deep) =>
      sheet(26, 44, (u, v) => {
        const a = mix(-1.25, 1.25, u),
          w = wide * Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.1)) ** 0.72,
          lean = 46 * v ** 1.5 + (s > 0 ? 60 * smooth(0.55, 1, v) ** 1.4 : 0);
        return [
          s * (34 + lean) + Math.sin(a) * w,
          84 + 268 * v - (s > 0 ? 66 * smooth(0.6, 1, v) ** 2 : 0),
          34 - 30 * v - Math.cos(a) * w * deep + 30,
        ];
      });
    return [
      lacquered(make(39, 1), TONE.black, 0.22),
      gilded(at(make(30, 0.92), s * 3, 6, 6, 0, 0, 0, [1, 0.95, 1])),
    ];
  });
}

// a snail, going up and over, in no hurry
function snail() {
  const spiral = Array.from({ length: 60 }, (_, i) => {
    const t = i / 59,
      a = t * TAU * 2.7,
      r = 78 * (1 - t) ** 0.85 + 5;
    return V(24 * t ** 1.4 * 1.2, 196 + Math.sin(a - 1.9) * r, -8 + Math.cos(a - 1.9) * r);
  });
  const other = spiral.map((p) => V(-p.x, p.y, p.z));
  const body = pipe(
    [
      V(0, 108, -128),
      V(0, 126, -70),
      V(0, 128, 0),
      V(0, 112, 68),
      V(0, 116, 118),
      V(0, 150, 148),
      V(0, 176, 156),
    ],
    (t) => 9 + 24 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)) ** 0.8,
    18,
    60,
  );
  const horns = both((s) => [
    lacquered(
      pipe([V(s * 8, 184, 158), V(s * 17, 214, 164), V(s * 27, 240, 158)], (t) => 4.4 - t * 1.6, 9, 14),
      TONE.ivory,
      0.2,
    ),
    gilded(at(ball(7, 14, 10), s * 27.6, 244, 157)),
    lacquered(
      pipe([V(s * 7, 166, 172), V(s * 12, 168, 188), V(s * 17, 162, 196)], 2.8, 8, 10),
      TONE.ivory,
      0.2,
    ),
  ]);
  return [
    lacquered(body, TONE.ivory, 0.2),
    lacquered(
      pipe(spiral, (t) => 35 * (1 - t) ** 0.8 + 6, 16, 120),
      '#7a2a12',
      0.16,
    ),
    lacquered(
      pipe(other, (t) => 35 * (1 - t) ** 0.8 + 6, 16, 120),
      '#7a2a12',
      0.16,
    ),
    ...horns,
  ];
}

// a fan of fern leaves, uncurling
function fern() {
  const out = [];
  for (let k = -3; k <= 3; k++) {
    const lean = k * 0.33,
      long = 236 - Math.abs(k) * 24;
    const stem = (t) => {
      const curl = smooth(0.62, 1, t) * 4.4,
        r = long * Math.min(t, 0.66 + 0.34 * t * 0.5);
      const x = Math.sin(lean * (1 + t * 0.5)) * r,
        y = Math.cos(lean * (1 + t * 0.5)) * r;
      const c = smooth(0.62, 1, t) * 26;
      return V(
        x + Math.sin(curl) * c * (k < 0 ? -1 : 1),
        30 + y + (1 - Math.cos(curl)) * c * 0.6,
        96 - Math.abs(k) * 7 + t * 12,
      );
    };
    out.push(
      gilded(
        pipe(
          Array.from({ length: 26 }, (_, i) => stem(i / 25)),
          (t) => 3.6 - t * 1.8,
          8,
          50,
        ),
      ),
    );
    for (let i = 3; i < 21; i++)
      for (const s of [-1, 1]) {
        const t = i / 25,
          p = stem(t),
          q = stem(t + 0.02),
          dir = q.clone().sub(p).normalize(),
          side = V(-dir.y * s, dir.x * s, 0),
          size = 32 * Math.sin(Math.PI * (t * 0.95 + 0.06)) ** 0.8 * (1 - Math.abs(k) * 0.06);
        const leaf = side.clone().multiplyScalar(0.86).addScaledVector(dir, 0.5),
          tip = p
            .clone()
            .addScaledVector(leaf, size)
            .add(V(0, 0, 4)),
          w = dir.clone().multiplyScalar(size * 0.17),
          mid = p.clone().lerp(tip, 0.45);
        const a = mid
            .clone()
            .add(w)
            .add(V(0, 0, 3)),
          b = mid
            .clone()
            .sub(w)
            .add(V(0, 0, 3));
        out.push(
          gilded(
            geo(
              [p, a, b, tip].flatMap((v) => [v.x, v.y, v.z]),
              null,
              [0, 2, 1, 1, 2, 3],
            ),
          ),
        );
      }
  }
  out.push(ironed(at(ball(1, 16, 10), 0, 30, 104, 0, 0, 0, [22, 11, 7])));
  return out;
}

export const CRESTS = [wave, snail, ears, shell, fern];
