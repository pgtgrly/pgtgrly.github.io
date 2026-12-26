/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, who want no part of this. They take sides like everyone here: Botch is the black one, Fetch the white one, and a bang swaps them.
// Each stands on (cx, cy); s is the size of one unit. Fetch sits 60 units high, Botch stands 74.
// look: where the eyes go; arms: how far up they are; shut: for a moment, nothing to see; swap: each in the other one's colour.
import { dab, feather, limb, shape, stroke, wet } from './ink.js';
const WHITE = '#fff',
  BLACK = '#000';
const box = (x, y0, y1, c) =>
  shape([
    [-x + c, y0],
    [x - c, y0],
    [x, y0 + c],
    [x, y1 - c],
    [x - c, y1],
    [-x + c, y1],
    [-x, y1 - c],
    [-x, y0 + c],
  ]);
const oval = (...a) => dab(new Path2D(), ...a);
const line = (pts, w, n = 10) => limb(new Path2D(), pts, () => w, n);

// [path, tone] from the back to the front: 1 is his own colour, 0 the other one. First a white edge round all of it, so that he shows on either
// half of the page. A black one then has his parts kept apart by white lines, a white one by black lines
function ink(x, parts, dark, edge = true) {
  const own = dark ? BLACK : WHITE,
    other = dark ? WHITE : BLACK;
  x.lineJoin = 'round';
  if (edge) {
    x.strokeStyle = WHITE;
    x.lineWidth = 6.4;
    for (const [p] of parts) x.stroke(p);
  }
  if (!dark) {
    x.strokeStyle = BLACK;
    x.lineWidth = 2.6;
    for (const [p] of parts) x.stroke(p);
  }
  x.strokeStyle = other;
  x.lineWidth = dark ? 2.2 : 2.6;
  for (const [p, tone] of parts) {
    x.stroke(p);
    x.fillStyle = tone ? own : other;
    x.fill(p);
  }
}
const fill = (x, p, c) => {
  x.fillStyle = c;
  x.fill(p);
};
// two eyes on a screen
function eyes(x, X, Y, w, h, [lx, ly], shut, c) {
  for (const d of [-1, 1]) {
    const a = d * X + lx * w * 1.4,
      b = Y + ly * h * 0.4;
    if (!shut) fill(x, oval(a, b, w, h), c);
    else {
      const p = new Path2D(),
        W = w * 1.3;
      stroke(
        p,
        [
          [a - W, b + 1],
          [a, b - 1.4],
          [a + W, b + 1],
        ],
        1.8,
        { tip: 0.6 },
      );
      fill(x, p, c);
    }
  }
}
const draw = (x, cx, cy, s, { hop = 0, up = 1 }, f) => {
  x.save();
  x.translate(cx, cy - hop * s);
  x.scale(s, s * up);
  const a = wet.amp;
  wet.amp = 0.22;
  f();
  wet.amp = a;
  x.restore();
};

export const fetch = (x, cx, cy, s, o = {}) =>
  draw(x, cx, cy, s, o, () => {
    const { look = [0, 0], t = 0, arms = 0, shut = 0, swap = false } = o,
      own = swap ? BLACK : WHITE,
      other = swap ? WHITE : BLACK,
      b = Math.sin(t * 2.2) * 0.5,
      wag = Math.sin(t * 9) * 3,
      [lx] = look,
      ear = (d) =>
        shape([
          [d * 14.5, -53 - b],
          [d * (21 + arms * 5), -51 - b - arms * 6],
          [d * (23.5 + arms * 7), -40 - b - arms * 22],
          [d * (19.5 + arms * 6), -31 - b - arms * 30],
          [d * 15.5, -38 - b - arms * 6],
        ]);
    ink(
      x,
      [
        [
          line(
            [
              [12, -7],
              [22, -9],
              [25 + wag, -19],
              [21 + wag * 1.6, -27],
            ],
            3.2,
          ),
          0,
        ],
        [
          shape([
            [0, -25],
            [13, -21],
            [18, -9],
            [14, -1],
            [-14, -1],
            [-18, -9],
            [-13, -21],
          ]),
          1,
        ],
        [
          shape([
            [0, -31],
            [9, -27],
            [11, -11],
            [9, -1],
            [-9, -1],
            [-11, -11],
            [-9, -27],
          ]),
          1,
        ],
        [oval(-5.6, -2.6, 5.4, 3.2), 0],
        [oval(5.6, -2.6, 5.4, 3.2), 0],
        [box(10, -31, -26, 1.6), 0],
        [oval(0, -23.6, 2.3), 1],
        [ear(-1), 0],
        [ear(1), 0],
        [
          line(
            [
              [2, -57 - b],
              [3, -61 - b],
              [4, -65 - b],
            ],
            0.8,
            4,
          ),
          1,
        ],
        [oval(4.2, -66 - b, 2.6), 0],
        [box(17.5, -59 - b, -30 - b, 5), 1],
      ],
      swap,
    );
    fill(
      x,
      line(
        [
          [0, -13],
          [0, -8],
          [0, -3],
        ],
        0.9,
        4,
      ),
      other,
    );
    fill(x, box(14, -55.5 - b, -39.5 - b, 4), other);
    eyes(x, 5.6, -48 - b, 2, 4, look, shut, own);
    ink(x, [[oval(lx * 3, -37 - b, 7, 4.8), 1]], swap, false);
    fill(x, oval(lx * 3.8, -39.6 - b, 3.2, 2.2), other);
    fill(
      x,
      line(
        [
          [lx * 3.6, -38 - b],
          [lx * 3.4, -36 - b],
          [lx * 3.2, -34.2 - b],
        ],
        0.7,
        4,
      ),
      other,
    );
    // the light on his ears, and the shade down one side of him
    const tick = new Path2D(),
      hatch = new Path2D(),
      up = arms * 12;
    for (const d of [-1, 1])
      stroke(
        tick,
        [
          [d * 18.6 - 1.4, -47 - b - up * 0.6],
          [d * 20 - 1, -41 - b - up * 1.4],
          [d * 19 - 0.6, -36 - b - up * 2],
        ],
        1.5,
      );
    feather(hatch, [12, -19], [16, -6], 6, 5.5, [-1, 0.25], 1.3, 4);
    fill(x, tick, own);
    fill(x, hatch, other);
  });

export const botch = (x, cx, cy, s, o = {}) =>
  draw(x, cx, cy, s, o, () => {
    const { look = [0, 0], t = 0, arms = 0, shut = 0, swap = false } = o,
      own = swap ? WHITE : BLACK,
      other = swap ? BLACK : WHITE,
      b = Math.sin(t * 1.9 + 1) * 0.6,
      // one arm goes up when he waves, the other stays by his side
      arm = (d, k) => {
        const h = [d * (25 + k * 5), -17 - k * 27];
        return [
          [line([[d * 13, -31 - b], [d * (21 + k * 5), -28 - b - k * 2], h], 3), 1],
          [oval(h[0], h[1], 4.2), 1],
        ];
      };
    ink(
      x,
      [
        [
          line(
            [
              [-6.5, -17],
              [-7, -10],
              [-7, -4],
            ],
            2.6,
            6,
          ),
          1,
        ],
        [
          line(
            [
              [6.5, -17],
              [7, -10],
              [7, -4],
            ],
            2.6,
            6,
          ),
          1,
        ],
        [
          shape([
            [-1.5, 0],
            [-2, -4],
            [-8, -7],
            [-14.5, -4],
            [-14.5, 0],
          ]),
          1,
        ],
        [
          shape([
            [1.5, 0],
            [2, -4],
            [8, -7],
            [14.5, -4],
            [14.5, 0],
          ]),
          1,
        ],
        ...arm(-1, 0),
        ...arm(1, arms),
        [box(14.5, -37 - b, -13, 5), 1],
        [oval(-24, -52 - b, 3.6, 7), 1],
        [oval(24, -52 - b, 3.6, 7), 1],
        [
          line(
            [
              [2, -67 - b],
              [3, -73 - b],
              [8, -77 - b],
            ],
            0.9,
            6,
          ),
          1,
        ],
        [oval(9.5, -78 - b, 3), 1],
        [box(23, -69 - b, -35 - b, 7), 1],
      ],
      !swap,
    );
    fill(x, oval(0, -25, 7.6, 7), other);
    fill(x, box(18.5, -64.5 - b, -39.5 - b, 5.5), other);
    eyes(x, 7.4, -53.5 - b, 2.7, 5.6, look, shut, own);
    fill(
      x,
      line(
        [
          [-3 + look[0] * 4, -44 - b],
          [look[0] * 4, -43.2 - b],
          [3 + look[0] * 4, -44 - b],
        ],
        0.8,
        5,
      ),
      own,
    );
    // a crack in the lamp on his chest, and the light down one side of him
    const crack = new Path2D(),
      shine = new Path2D();
    stroke(
      crack,
      [
        [1.6, -31, 1],
        [-1.8, -25.6, 1],
        [1.4, -24.4, 1],
        [-1.4, -19, 1],
      ],
      1.7,
      { tip: 0.4 },
    );
    stroke(
      shine,
      [
        [-20.4, -45 - b],
        [-20.8, -54 - b],
        [-19, -62 - b],
      ],
      1.9,
    );
    feather(shine, [13, -31], [13, -17], 6, 6, [-1, 0.3], 1.2, 7);
    fill(x, crack, own);
    fill(x, shine, other);
  });
