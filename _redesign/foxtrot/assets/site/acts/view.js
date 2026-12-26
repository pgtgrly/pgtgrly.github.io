/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A painted cloth with a town on it. Which town is only a name: the skyline is made up from its letters, so that every place has
// one of its own and always the same one.
import { PAINT, oval } from '../draw/ink.js';
import { rng } from '../kit/shape.js';

const SKIES = [
    ['#e9b173', '#d98a5c'],
    ['#a9cbb4', '#6fa99a'],
    ['#efcf8d', '#e2a35c'],
    ['#c9d4b6', '#8fb7a2'],
  ],
  WALLS = ['#b4501f', '#1d5a58', '#9c3423', '#6e4029', '#2f8a82', '#c9774a'];

const KINDS = {
  tower(pen, x, w, h, paint) {
    pen.shape(
      [
        [x, 0],
        [x, -h],
        [x + w, -h],
        [x + w, 0],
      ],
      { fill: paint, line: 0.6, soft: false },
    );
    pen.shape(
      [
        [x + w * 0.24, -h],
        [x + w * 0.24, -h - w * 0.4],
        [x + w * 0.76, -h - w * 0.4],
        [x + w * 0.76, -h],
      ],
      { fill: paint, line: 0.6, soft: false },
    );
    pen.stroke(
      [
        [x + w / 2, -h - w * 0.4],
        [x + w / 2, -h - w * 1.1],
      ],
      { line: 0.7, ends: [0.9, 0.2], soft: false },
    );
  },
  roof(pen, x, w, h, paint) {
    pen.shape(
      [
        [x, 0],
        [x, -h * 0.72],
        [x + w / 2, -h],
        [x + w, -h * 0.72],
        [x + w, 0],
      ],
      { fill: paint, line: 0.6, soft: false },
    );
  },
  dome(pen, x, w, h, paint) {
    const r = w * 0.42;
    pen.shape(
      [
        [x, 0],
        [x, -h * 0.55],
        [x + w, -h * 0.55],
        [x + w, 0],
      ],
      { fill: paint, line: 0.6, soft: false },
    );
    pen.shape(
      Array.from({ length: 9 }, (_, i) => [
        x + w / 2 - r * Math.cos((i / 8) * Math.PI),
        -h * 0.55 - r * Math.sin((i / 8) * Math.PI),
      ]),
      { fill: PAINT.ochre, line: 0.6, soft: false },
    );
    pen.stroke(
      [
        [x + w / 2, -h * 0.55 - r],
        [x + w / 2, -h * 0.55 - r * 1.5],
      ],
      { line: 0.7, ends: [0.9, 0.2] },
    );
  },
  spire(pen, x, w, h, paint) {
    pen.shape(
      [
        [x, 0],
        [x + w * 0.1, -h * 0.6],
        [x + w / 2, -h * 1.12],
        [x + w * 0.9, -h * 0.6],
        [x + w, 0],
      ],
      { fill: paint, line: 0.6, soft: false },
    );
  },
  step(pen, x, w, h, paint) {
    pen.shape(
      [
        [x, 0],
        [x, -h * 0.5],
        [x + w * 0.2, -h * 0.5],
        [x + w * 0.2, -h * 0.8],
        [x + w * 0.38, -h * 0.8],
        [x + w * 0.38, -h],
        [x + w * 0.62, -h],
        [x + w * 0.62, -h * 0.8],
        [x + w * 0.8, -h * 0.8],
        [x + w * 0.8, -h * 0.5],
        [x + w, -h * 0.5],
        [x + w, 0],
      ],
      { fill: paint, line: 0.6, soft: false },
    );
  },
};

// the town, standing on y = 0, from -w / 2 to w / 2. tall: how high the cloth is
export function town(pen, name, w, tall) {
  const seed = [...name].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 100003, 7),
    r = rng(seed),
    [light, dark] = SKIES[seed % SKIES.length],
    names = Object.keys(KINDS),
    mine = [names[Math.floor(r() * names.length)], names[Math.floor(r() * names.length)], 'roof'];
  // the sky in three flat washes, and a sun
  pen.shape(
    [
      [-w / 2, 0],
      [-w / 2, -tall],
      [w / 2, -tall],
      [w / 2, 0],
    ],
    { fill: dark, line: 0, soft: false },
  );
  pen.shape(
    [
      [-w / 2, 0],
      [-w / 2, -tall * 0.66],
      [-w * 0.2, -tall * 0.72],
      [w * 0.2, -tall * 0.64],
      [w / 2, -tall * 0.7],
      [w / 2, 0],
    ],
    { fill: light, line: 0, soft: false },
  );
  const sx = (r() < 0.5 ? -1 : 1) * w * (0.24 + 0.14 * r());
  pen.shape(oval(sx, -tall * 0.56, tall * 0.12), { fill: PAINT.cream, line: 0.5 });
  for (let row = 0; row < 2; row++) {
    let x = -w / 2 - r() * 18;
    while (x < w / 2) {
      const ww = 16 + r() * 22,
        h = tall * (row ? 0.16 + 0.2 * r() : 0.26 + 0.28 * r() * (1.2 - Math.abs(x) / w)),
        paint = row ? WALLS[Math.floor(r() * WALLS.length)] : dark;
      KINDS[mine[Math.floor(r() * 3)]](pen, x, ww, h, paint);
      if (row)
        for (let q = 0; q < 4; q++) {
          const u = x + ww * (0.22 + 0.5 * r()),
            v = -h * (0.16 + 0.44 * r());
          pen.shape(
            [
              [u, v],
              [u + 3.4, v],
              [u + 3.4, v - 5],
              [u, v - 5],
            ],
            { fill: PAINT.cream, line: 0, soft: false },
          );
        }
      x += ww + (row ? r() * 7 : 2);
    }
  }
}
