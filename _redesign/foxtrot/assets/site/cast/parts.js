/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everybody in the film is made of: hands, shoes, pie-cut eyes, mouths. All sizes in the units of whoever wears them.
import { PAINT, oval } from '../draw/ink.js';

const TAU = Math.PI * 2;

// a pupil with a slice cut out of it, towards where the light is
const pie = (x, y, rx, ry, at, wide = 0.52) => [
  [x + Math.cos(at) * rx * 0.05, y + Math.sin(at) * ry * 0.05],
  ...Array.from({ length: 19 }, (_, i) => {
    const a = at + wide + ((TAU - wide * 2) * i) / 18;
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  }),
];

// two tall eyes that touch. look: where to, -1 to 1 each way. open: 0 shut, 1 wide
export function eyes(pen, x, y, s, { look = [0, 0], open = 1, happy = 0, turn = 0 } = {}) {
  pen.push(x, y, turn);
  const [lx, ly] = look;
  for (const side of lx > 0 ? [1, -1] : [-1, 1]) {
    const near = 1 - 0.16 * Math.max(0, side * lx), // the eye on the far side of the face is narrower
      ex = side * s * 0.45 * near + lx * s * 0.1,
      rx = s * 0.46 * near,
      ry = s * 0.8;
    if (happy > 0.5) {
      pen.stroke(
        [
          [ex - rx * 0.8, ry * 0.25],
          [ex, -ry * 0.45],
          [ex + rx * 0.8, ry * 0.25],
        ],
        { line: 1.5, ends: [0.5, 0.5] },
      );
      continue;
    }
    if (open < 0.2) {
      pen.stroke(
        [
          [ex - rx * 0.95, ry * 0.12],
          [ex, ry * 0.42],
          [ex + rx * 0.95, ry * 0.12],
        ],
        { line: 1.35, ends: [0.4, 0.4] },
      );
      continue;
    }
    pen.shape(oval(ex, ry * (1 - open) * 0.5, rx, ry * open, side * 0.05), { fill: PAINT.cream, line: 0.95 });
    const px = ex + lx * rx * 0.42,
      py = ry * (1 - open) * 0.5 + ly * ry * open * 0.42,
      pr = rx * 0.6,
      ph = Math.min(ry * 0.6, ry * open * 0.86);
    pen.shape(pie(px, py, pr, ph, -0.75), { fill: PAINT.ink, line: 0, soft: false });
  }
  pen.pop();
}

export function mouth(pen, x, y, w, kind = 'smile', { turn = 0, open = 1 } = {}) {
  pen.push(x, y, turn);
  if (kind === 'sing') {
    const h = w * (0.35 + 0.75 * open);
    pen.shape(
      [
        [-w, -w * 0.12],
        [-w * 0.5, 0.02 * w],
        [0, 0.05 * w],
        [w * 0.5, 0.02 * w],
        [w, -w * 0.12],
        [w * 0.72, h * 0.62],
        [0, h],
        [-w * 0.72, h * 0.62],
      ],
      { fill: '#5b1d16', line: 0.9 },
    );
    pen.shape(
      [
        [-w * 0.5, h * 0.72],
        [-w * 0.2, h * 0.52],
        [w * 0.05, h * 0.62],
        [w * 0.3, h * 0.5],
        [w * 0.52, h * 0.7],
        [w * 0.2, h * 0.9],
        [-w * 0.2, h * 0.9],
      ],
      { fill: PAINT.salmon, line: 0 },
    );
    for (const s of [-1, 1])
      pen.stroke(
        [
          [s * w * 0.9, -w * 0.3],
          [s * w * 1.12, -w * 0.12],
          [s * w * 1.05, w * 0.1],
        ],
        { line: 0.75 },
      );
  } else if (kind === 'oh')
    pen.shape(oval(0, w * 0.2, w * 0.36, w * 0.36 * (0.7 + 0.6 * open)), { fill: '#5b1d16', line: 0.9 });
  else if (kind === 'worry')
    pen.stroke(
      [
        [-w * 0.8, w * 0.2],
        [-w * 0.4, -w * 0.1],
        [0, w * 0.18],
        [w * 0.4, -w * 0.1],
        [w * 0.8, w * 0.16],
      ],
      { line: 1.05, ends: [0.4, 0.4] },
    );
  else {
    pen.stroke(
      [
        [-w, -w * 0.1],
        [-w * 0.5, w * 0.3],
        [0, w * 0.42],
        [w * 0.5, w * 0.3],
        [w, -w * 0.1],
      ],
      { line: 1.15, ends: [0.5, 0.5] },
    );
    for (const s of [-1, 1])
      pen.stroke(
        [
          [s * w * 0.84, -w * 0.26],
          [s * w * 1.05, -w * 0.12],
          [s * w * 1.12, w * 0.12],
        ],
        { line: 0.8 },
      );
  }
  pen.pop();
}

// a mitt with three fingers and a thumb. The wrist is at 0, 0 and the fingers point to +x. side: on which side the thumb is
const HANDS = {
  open: {
    f: [
      [
        [7, -4],
        [15, -11],
        [20, -15],
      ],
      [
        [9, 0],
        [18, -1.5],
        [24.5, -2],
      ],
      [
        [8, 4],
        [16, 7.5],
        [21, 11],
      ],
    ],
    t: [
      [4, -5],
      [6, -13],
      [9, -18],
    ],
  },
  flat: {
    f: [
      [
        [7, -4],
        [15, -5.5],
        [22, -6],
      ],
      [
        [9, 0],
        [17, 0.3],
        [24.5, 0.6],
      ],
      [
        [8, 4],
        [15, 6],
        [21, 7],
      ],
    ],
    t: [
      [4, -5],
      [9, -12],
      [14, -14],
    ],
  },
  fist: {
    f: [
      [
        [8, -5],
        [13.5, -5],
        [12, -2],
      ],
      [
        [9, 0],
        [15, 0.4],
        [13, 2],
      ],
      [
        [8, 4.5],
        [13, 5.5],
        [11, 6],
      ],
    ],
    t: [
      [4, -6],
      [9, -10],
      [14, -8.5],
    ],
  },
  point: {
    f: [
      [
        [7, -4],
        [17, -5],
        [27, -5.6],
      ],
      [
        [9, 1],
        [14.5, 1.6],
        [12, 3.4],
      ],
      [
        [8, 5],
        [13, 6.4],
        [10.5, 7],
      ],
    ],
    t: [
      [4, -5],
      [6, -12],
      [10, -15.5],
    ],
  },
  limp: {
    f: [
      [
        [7, -3],
        [14, 1],
        [17, 8],
      ],
      [
        [8, 1],
        [13, 6],
        [14.5, 13],
      ],
      [
        [6, 4],
        [9, 10],
        [9, 16],
      ],
    ],
    t: [
      [4, -4],
      [10, -8],
      [15, -7],
    ],
  },
};
export function hand(
  pen,
  x,
  y,
  turn,
  { kind = 'open', side = 1, size = 1, paint = PAINT.cream, cuff = null } = {},
) {
  const h = HANDS[kind];
  pen.push(x, y, turn, size, size * side);
  if (cuff)
    pen.tubes(
      [
        {
          p: [
            [-4.5, -5.6],
            [-5.2, 0],
            [-4.5, 5.6],
          ],
          r: 3.1,
        },
      ],
      { fill: cuff },
    );
  pen.tubes(
    [
      { p: h.t, r: 3.7 },
      ...h.f.map((p) => ({ p, r: 4 })),
      {
        p: [
          [4.4, -2.2],
          [6.8, 0],
          [4.8, 2.4],
        ],
        r: 7.4,
      },
    ],
    { fill: paint },
  );
  for (const k of [0, 1]) {
    const a = h.f[k][0],
      b = h.f[k + 1][0];
    pen.stroke(
      [
        [(a[0] + b[0]) / 2 + 3.5, (a[1] + b[1]) / 2],
        [(a[0] + b[0]) / 2 - 1.5, (a[1] + b[1]) / 2 + 0.4],
      ],
      { line: 0.62, ends: [0.9, 0.1], reach: 0.6 },
    );
  }
  pen.pop();
}

// a big round shoe. 0, 0 is the ground under the ankle; dir says which way the toe points
export function shoe(
  pen,
  x,
  y,
  turn,
  dir,
  { size = 1, paint = PAINT.brown, shine = PAINT.cream, sole = PAINT.ink } = {},
) {
  pen.push(x, y, turn * dir, size * dir, size);
  pen.shape(
    [
      [-9.5, -0.5],
      [-10.5, -8],
      [-6.5, -14.5],
      [1, -13.5],
      [8, -15.5],
      [17, -15.5],
      [23.5, -10],
      [24, -2.5],
      [21, 0],
      [5, -0.4],
    ],
    { fill: paint },
  );
  pen.shape(
    [
      [-10.5, -2.6],
      [5, -2.4],
      [23.8, -3.6],
      [24.2, 0.2],
      [5, 1],
      [-10.2, 0.8],
    ],
    { fill: sole, line: 0.3 },
  );
  pen.shape(oval(16.5, -11, 3.7, 1.9, 0.25), { fill: shine, line: 0 });
  pen.pop();
}

// a rubber boot: a tall shaft with a rolled lip. 0, 0 is the ground under the heel; the hose goes in at the top
export const BOOT = 25;
export function boot(pen, x, y, turn, dir, { paint = PAINT.deep, lip = PAINT.cream } = {}) {
  pen.push(x, y, turn * dir, dir, 1);
  pen.shape(
    [
      [-9, -0.4],
      [-10, -7],
      [-8.4, -14],
      [-9.8, -23],
      [0, -25],
      [9.4, -23],
      [8.6, -14.5],
      [15, -15.5],
      [24, -13.5],
      [27, -6],
      [25, -0.4],
      [8, -0.6],
    ],
    { fill: paint },
  );
  pen.shape(
    [
      [-10, -2.8],
      [6, -2.6],
      [26.8, -3.8],
      [27, 0.3],
      [6, 1],
      [-9.6, 0.8],
    ],
    { fill: PAINT.ink, line: 0.3 },
  );
  pen.tubes(
    [
      {
        p: [
          [-8.6, -23.6],
          [0, -22.4],
          [8.4, -23.6],
        ],
        r: 3,
      },
    ],
    { fill: lip },
  );
  pen.shape(oval(19.5, -10.6, 3.8, 1.9, 0.3), { fill: PAINT.cream, line: 0 });
  pen.stroke(
    [
      [-5.6, -18],
      [-5.2, -12],
      [-5.8, -7],
    ],
    { line: 0.8, ink: PAINT.teal },
  );
  pen.pop();
}
export { pie };
