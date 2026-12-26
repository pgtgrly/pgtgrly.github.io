/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bag for work: a laptop with everything in it, a soft bag with pockets, and a magnifying glass for every pocket.
import { curve, mix, round, rounded, TAU } from '../forge.js';
import { steps } from './cases.js';
import { spell } from './letters.js';

const { sin, cos, PI, max, min, hypot } = Math;

// a fan: a flat drum with curved blades
function fan(f, r) {
  f.plate('tin', round(r * 1.12, 36), -0.1, -0.08, [round(r * 0.3, 16)]);
  f.put({ rx: PI / 2 }, () =>
    f
      .pipe('plastic', r * 1.14, r * 1.09, -0.1, 0.1, 40)
      .pipe('magnet', r * 0.32, r * 0.2, -0.06, 0.06, 24)
      .rod('steel', r * 0.05, -0.1, 0.1, 10),
  );
  for (let i = 0; i < 31; i++) {
    const a = (i / 31) * TAU,
      at = (q, d) => [r * q * cos(a + d), r * q * sin(a + d), 0];
    f.sweep('plastic', [at(0.34, 0), at(0.6, 0.1), at(0.82, 0.24), at(1.0, 0.42)], rounded(0.022, 0.13));
  }
}
const chip = (f, x, y, w, h = w, legs = 6) => {
  f.box('stone', x, y, 0.02, w, h, 0.07, 0.02).box('steel', x, y, 0.02, w * 0.5, h * 0.5, 0.03);
  for (let i = 0; i < legs; i++)
    for (const k of [-1, 1]) {
      f.box('tin', x + ((i + 0.5) / legs - 0.5) * w * 0.9, y + k * h * 0.56, 0, (w / legs) * 0.4, 0.06, 0.03);
      f.box('tin', x + k * w * 0.56, y + ((i + 0.5) / legs - 0.5) * h * 0.9, 0, 0.06, (h / legs) * 0.4, 0.03);
    }
};
const tack = (f, x, y, z = 0) =>
  f.put({ x, y, z, rx: PI / 2 }, () =>
    f.lathe(
      'steel',
      [
        [0.03, -0.14],
        [0.03, 0.02],
        [0.065, 0.03],
        [0.065, 0.06],
      ],
      10,
    ),
  );

// a laptop, shut, seen from above. The hinge is at the top. 9.6 by 6.7
export function laptop(f) {
  const W = 9.6,
    H = 6.7;
  f.box('tin', 0, 0, -0.26, W, H, 0.014, 0.42).box('tin', 0, 0, 0.3, W, H, 0.012, 0.42);
  f.plate('tin', rounded(W, H, 0.42), -0.24, 0.14, [rounded(W - 0.14, H - 0.14, 0.36)]);
  f.box('glass', 0, 0.05, 0.24, W - 0.4, H - 0.6, 0.01, 0.1).plate(
    'rubber',
    rounded(W - 0.22, H - 0.22, 0.3),
    0.2,
    0.26,
    [rounded(W - 0.36, H - 0.36, 0.24)],
  );
  f.put({ y: H / 2 - 0.09, rz: PI / 2 }, () =>
    f
      .pipe('steel', 0.09, 0.05, 1.7, 3.5, 12)
      .pipe('steel', 0.09, 0.05, -3.5, -1.7, 12)
      .rod('steel', 0.04, -3.6, 3.6, 8),
  );
  f.box('board', 0, H / 2 - 0.24, 0.25, 0.5, 0.12, 0.03).put({ y: H / 2 - 0.24, z: 0.25, rx: PI / 2 }, () =>
    f.pipe('steel', 0.05, 0.03, -0.03, 0.03, 12),
  ); // the eye over the screen
  // the keys, each on a little scissor
  const rows = [
    [14, 0.36],
    [14, 0.52],
    [14, 0.52],
    [13, 0.52],
    [12, 0.52],
    [8, 0.52],
  ];
  let y = H / 2 - 0.62;
  rows.forEach(([n, h], r) => {
    const all = W - 1.3,
      ends = [1, 1.5, 1.7, 2.1, 2.5, 1][r],
      one = all / (n - 2 + 2 * ends);
    let x = -all / 2;
    for (let i = 0; i < n; i++) {
      const w =
        r === 5
          ? [1, 1, 1.25, 5.6, 1.25, 1, 1, 1][i] * (all / 13.1)
          : one * (i === 0 || i === n - 1 ? ends : 1);
      f.box('plastic', x + w / 2, y - h / 2, 0.1, w - 0.09, h - 0.09, 0.06, 0.06);
      if (r) {
        const [cx, cy] = [x + w / 2, y - h / 2];
        for (const k of [-1, 1])
          f.wire(
            'tin',
            [
              [cx - 0.13, cy - k * 0.1, 0.06],
              [cx + 0.13, cy + k * 0.1, 0.06],
            ],
            0.013,
            4,
          );
        f.put({ x: cx, y: cy, z: 0.04, rx: PI / 2 }, () =>
          f.lathe(
            'rubber',
            [
              [0.05, -0.03],
              [0.02, 0.03],
            ],
            8,
          ),
        );
      }
      x += w;
    }
    y -= h;
  });
  // the pad, the cells under it, the speakers
  f.box('glass', 0, -H / 2 + 0.98, 0.1, 3.5, 1.7, 0.04, 0.12).plate(
    'steel',
    rounded(3.56, 1.76, 0.14),
    0.05,
    0.08,
    [rounded(3.46, 1.66, 0.1)],
  );
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.16;
    f.box('cell', x, -H / 2 + 0.98, -0.1, 1.04, 1.62, 0.17, 0.07);
    // copper and foil, folded back and forth
    for (let k = 0; k < 7; k++) f.box('copper', x + (k - 3) * 0.13, -H / 2 + 0.98, -0.1, 0.016, 1.46, 0.1);
    f.box('copper', x + 0.2, -H / 2 + 1.84, -0.08, 0.12, 0.22, 0.02).box(
      'tin',
      x - 0.2,
      -H / 2 + 1.84,
      -0.08,
      0.12,
      0.22,
      0.02,
    );
  }
  for (const k of [-1, 1])
    f.put({ x: k * 4.18, y: -H / 2 + 0.95 }, () => {
      f.plate('magnet', rounded(0.34, 0.9, 0.1), -0.16, 0.0, [rounded(0.2, 0.74, 0.08)]);
      for (let i = 0; i < 36; i++)
        f.put(
          { x: ((i % 4) - 1.5) * 0.12, y: (Math.floor(i / 4) - 4) * 0.13 + 0.05, z: 0.13, rx: PI / 2 },
          () => f.pipe('steel', 0.03, 0.018, -0.02, 0.02, 7),
        );
    });
  // the board: two fans, a copper pipe between them, chips and small parts
  for (const k of [-1, 1]) f.put({ x: k * 3.55, y: 1.42, z: -0.12 }, () => fan(f, 0.86));
  f.plate(
    'board',
    [
      [-2.55, 0.35],
      [2.55, 0.35],
      [2.55, 2.6],
      [1.2, 2.6],
      [1.0, 2.9],
      [-1.0, 2.9],
      [-1.2, 2.6],
      [-2.55, 2.6],
    ],
    -0.14,
    -0.1,
    [round(0.09, 10, 0.09, -2.3, 0.6), round(0.09, 10, 0.09, 2.3, 0.6)],
  );
  f.put({ z: -0.06 }, () => {
    chip(f, -0.55, 1.6, 0.92, 0.92, 10);
    chip(f, 1.0, 1.7, 0.66, 0.66, 8);
    for (let i = 0; i < 4; i++) chip(f, -1.75 + i * 0.52, 0.72, 0.4, 0.56, 4);
    chip(f, 1.9, 0.85, 0.5, 0.5, 6);
    for (let i = 0; i < 64; i++) {
      const x = -2.4 + ((i * 0.618) % 1) * 4.8,
        yy = 0.45 + ((i * 0.381 + 0.13) % 1) * 2.1;
      if (hypot(x + 0.55, yy - 1.6) < 0.85 || hypot(x - 1, yy - 1.7) < 0.65 || (yy < 1.1 && x < 0.2))
        continue;
      f.box(i % 3 ? 'tin' : 'steel', x, yy, 0.02, i % 2 ? 0.05 : 0.11, i % 2 ? 0.11 : 0.05, 0.05);
    }
    for (let i = 0; i < 15; i++) {
      const a = 0.42 + i * 0.03; // the lines between the chips
      f.wire(
        'copper',
        [
          [-0.1, 1.24 + i * 0.05, -0.03],
          [0.24 + a * 0.2, 1.24 + i * 0.05, -0.03],
          [0.4 + a * 0.2, 1.4 + i * 0.045, -0.03],
          [0.68, 1.4 + i * 0.045, -0.03],
        ],
        0.009,
        3,
      );
    }
  });
  f.sweep(
    'copper',
    curve(
      [
        [-3.5, 2.36, 0],
        [-2.4, 2.3, 0],
        [-1.2, 1.75, 0],
        [-0.5, 1.68, 0],
        [0.4, 1.82, 0],
        [1.2, 1.8, 0],
        [2.4, 2.3, 0],
        [3.5, 2.36, 0],
      ],
      8,
    ),
    rounded(0.24, 0.05, 0.02, 2),
  );
  for (const k of [-1, 1])
    for (let i = 0; i < 30; i++)
      f.box('copper', k * 3.55 + (i - 14.5) * 0.055, 2.72, -0.1, 0.014, 0.34, 0.24);
  for (const [x, yy] of [
    [-4.6, 3.1],
    [4.6, 3.1],
    [-4.6, -3.15],
    [4.6, -3.15],
    [-4.6, 0],
    [4.6, 0],
    [0, 3.1],
    [-1.6, -3.15],
    [1.6, -3.15],
  ])
    tack(f, x, yy);
  for (const [x, yy, w] of [
    [-4.68, 2.3, 0.5],
    [-4.68, 1.5, 0.3],
    [4.68, 2.3, 0.5],
    [4.68, 1.6, 0.3],
  ])
    f.plate(
      'steel',
      rounded(0.44, w, 0.05).map(([a, b]) => [a + x * 0.965, b + yy]),
      -0.17,
      0.0,
      [rounded(0.34, w - 0.09, 0.03).map(([a, b]) => [a + x * 0.965, b + yy])],
    );
}

// a magnifying glass: a ground lens in a steel ring, a wooden handle on a screw. The middle of the glass is at (0, 0)
export function magnifier(f, r = 1.3) {
  const s = r / 1.3;
  f.put({ s }, () => {
    f.put({ rx: PI / 2 }, () => {
      f.lathe(
        'glass',
        [
          [0, -0.07],
          [0.7, -0.05],
          [1.22, -0.02],
          [1.22, 0.02],
          [0.7, 0.05],
          [0, 0.07],
        ],
        44,
      );
      f.lathe(
        'brass',
        [
          [1.2, -0.1],
          [1.36, -0.1],
          [1.4, 0],
          [1.36, 0.1],
          [1.2, 0.1],
          [1.2, 0.04],
          [1.25, 0.04],
          [1.25, -0.04],
          [1.2, -0.04],
        ],
        64,
        { loop: true },
      );
    });
    f.put({ rz: -PI * 0.75, y: 0 }, () => {
      f.lathe(
        'brass',
        [
          [0.12, 1.36],
          [0.14, 1.44],
          [0.08, 1.52],
          [0.08, 1.72],
          [0.16, 1.78],
          [0.19, 1.98],
          [0.17, 1.98],
          [0.14, 1.82],
          [0.05, 1.76],
        ],
        20,
      );
      f.lathe(
        'wood',
        [
          [0.15, 1.8],
          [0.2, 2.0],
          [0.17, 2.3],
          [0.23, 3.1],
          [0.27, 3.7],
          [0.2, 4.0],
          [0.06, 4.08],
        ],
        26,
      );
      f.wire(
        'steel',
        [
          [0, 1.7, 0],
          [0, 2.7, 0],
        ],
        0.045,
        8,
      );
      f.spring('steel', 0.055, 0.012, 2.0, 2.68, 13);
    });
  });
}
// a loupe that folds into its own cover
export function loupe(f, r = 0.55) {
  const s = r / 0.55;
  f.put({ s }, () => {
    f.put({ rx: PI / 2 }, () =>
      f
        .lathe(
          'glass',
          [
            [0, -0.12],
            [0.42, -0.05],
            [0.42, 0.05],
            [0, 0.12],
          ],
          30,
        )
        .pipe('steel', 0.5, 0.42, -0.1, 0.1, 34)
        .pipe('brass', 0.44, 0.4, 0.03, 0.09, 30),
    );
    const leaf = [
      [-0.3, -0.5],
      [0.3, -0.5],
      [0.56, 0],
      [0.5, 0.9],
      [0.24, 1.2],
      [-0.24, 1.2],
      [-0.5, 0.9],
      [-0.56, 0],
    ];
    f.put({ y: 1.0, rz: 0.5 }, () =>
      f.put({ y: 0.95, rz: PI }, () => {
        for (const z of [-0.13, 0.13])
          f.plate(
            'steel',
            curve(
              leaf.map(([x, y]) => [x, y, 0]),
              4,
              true,
            ).map(([x, y]) => [x, y]),
            z - 0.005,
            z + 0.005,
          );
      }),
    );
    f.put({ y: 0.85, rx: PI / 2 }, () => f.rod('brass', 0.07, -0.17, 0.17, 12));
    f.plate(
      'steel',
      rounded(0.2, 0.5, 0.05).map(([x, y]) => [x, y + 0.66]),
      -0.04,
      0.04,
    );
  });
}
// the kind that a watchmaker holds with an eyebrow
export function eyeglass(f, r = 0.6) {
  const s = r / 0.6;
  f.put({ s }, () => {
    f.lathe(
      'horn',
      [
        [0.34, -0.6],
        [0.38, -0.6],
        [0.4, -0.2],
        [0.62, 0.55],
        [0.66, 0.55],
        [0.66, 0.62],
        [0.56, 0.62],
        [0.36, -0.18],
      ],
      34,
      { loop: true },
    );
    f.put({ y: -0.48 }, () =>
      f.lathe(
        'glass',
        [
          [0, -0.1],
          [0.34, -0.03],
          [0.34, 0.03],
          [0, 0.1],
        ],
        28,
      ),
    );
    f.wire(
      'steel',
      curve(
        [
          [0.6, 0.5, 0],
          [0.9, 0.9, 0.1],
          [0.5, 1.4, 0.15],
          [-0.5, 1.4, 0.15],
          [-0.9, 0.9, 0.1],
          [-0.6, 0.5, 0],
        ],
        8,
      ),
      0.02,
      6,
    );
  });
}

// a stick with somebody's files on it
export function stick(f, s = 1) {
  f.put({ s }, () => {
    f.box('plastic', 0, 0, 0, 0.46, 1.1, 0.2, 0.08).box('board', 0, 0, 0, 0.36, 0.96, 0.03);
    f.box('stone', 0, 0.12, 0.04, 0.28, 0.34, 0.06)
      .box('steel', 0, 0.12, 0.04, 0.16, 0.2, 0.02)
      .box('stone', 0, -0.26, 0.04, 0.18, 0.18, 0.05);
    f.plate('steel', rounded(0.36, 0.44), -0.07, 0.07, []).put({ y: 0.76 }, () =>
      f.plate('steel', rounded(0.36, 0.42), -0.075, 0.075, [
        round(0.05, 4, 0.05, -0.08, 0.06),
        round(0.05, 4, 0.05, 0.08, 0.06),
      ]),
    );
    f.hoop('steel', 0, -0.6, 0, 0.1, 0.02, { n: 20 });
  });
}
// an apple: stalk, core, five pips
export function apple(f, r = 0.8) {
  const s = r / 0.8;
  f.put({ s }, () => {
    const side = [
      [0.02, -0.62],
      [0.2, -0.72],
      [0.5, -0.6],
      [0.76, -0.1],
      [0.8, 0.22],
      [0.62, 0.6],
      [0.3, 0.66],
      [0.1, 0.5],
      [0.02, 0.44],
    ];
    f.lathe(
      'fruit',
      curve(
        side.map(([a, b]) => [a, b, 0]),
        5,
      ).map(([a, b]) => [max(0, a), b]),
      30,
      { ripple: (a) => 1 + 0.025 * cos(a * 5) },
    );
    for (let i = 0; i < 5; i++)
      f.put({ ry: (i / 5) * TAU }, () =>
        f.put({ x: 0.13, y: -0.04 }, () =>
          f
            .lump('horn', 0, 0, 0, 0.1, 0.24, 0.13, 1, { n: 10 })
            .lump('fruit', 0.02, 0, 0, 0.24, 0.52, 0.3, 1, { hollow: true, n: 12 }),
        ),
      );
    f.wire(
      'wood',
      curve(
        [
          [0, 0.4, 0],
          [0.02, 0.7, 0],
          [0.12, 0.98, 0],
        ],
        5,
      ),
      0.03,
      7,
    );
    f.sheet(
      'cloth',
      (u, v) => [0.08 + u * 0.5, 0.82 + u * 0.2 + (v - 0.5) * 0.28 * sin(u * PI), 0.05 * sin(u * 3)],
      8,
      4,
      0.03,
    );
  });
}
// a moth. Every machine has had one
export function moth(f, s = 1) {
  f.put({ s }, () => {
    f.lathe(
      'leather',
      [
        [0.02, -0.34],
        [0.07, -0.2],
        [0.08, 0.05],
        [0.1, 0.16],
        [0.07, 0.28],
        [0.02, 0.32],
      ],
      12,
      { ripple: (a, y) => 1 + 0.12 * cos(y * 60) },
    );
    for (const k of [-1, 1]) {
      f.wire(
        'nylon',
        curve(
          [
            [k * 0.03, 0.3, 0],
            [k * 0.1, 0.46, 0],
            [k * 0.26, 0.56, 0],
          ],
          5,
        ),
        0.014,
        5,
      );
      for (let i = 0; i < 6; i++)
        f.wire(
          'nylon',
          [
            [k * (0.08 + i * 0.03), 0.42 + i * 0.024, 0],
            [k * (0.05 + i * 0.03), 0.5 + i * 0.024, 0],
          ],
          0.008,
          4,
        );
      const wing = (pts, z) => {
        const o = curve(
          pts.map(([x, y]) => [k * x, y, 0]),
          5,
          true,
        ).map(([x, y]) => [x, y]);
        f.plate('horn', o, z, z + 0.09);
        f.put({ z }, () =>
          f.wire(
            'nylon',
            o.map(([x, y]) => [x, y, 0]),
            0.016,
            4,
            { closed: true },
          ),
        );
        for (const p of pts.slice(1, -1))
          f.wire(
            'nylon',
            [
              [k * 0.06, 0.1, z],
              [k * p[0], p[1], z],
            ],
            0.01,
            4,
          );
      };
      wing(
        [
          [0.05, 0.16],
          [0.4, 0.42],
          [0.78, 0.46],
          [0.74, 0.12],
          [0.42, -0.04],
        ],
        0.02,
      );
      wing(
        [
          [0.05, 0.08],
          [0.4, 0.04],
          [0.62, -0.18],
          [0.44, -0.44],
          [0.16, -0.3],
        ],
        -0.03,
      );
      f.put({ x: k * 0.52, y: 0.24, z: 0.05, rx: PI / 2 }, () =>
        f.pipe('horn', 0.09, 0.045, -0.02, 0.02, 14),
      );
      f.put({ x: k * 0.38, y: -0.18, z: 0.0, rx: PI / 2 }, () => f.pipe('horn', 0.07, 0.03, -0.02, 0.02, 14));
    }
  });
}

// the bag itself: soft, with a flap, two pockets, a zip and a strap. 13 by 9.4
export function satchel(f, w = 13, h = 9.4, d = 1.9) {
  const out = (k) => rounded(w - k, h - k, 0.8, 7),
    sag = (z, k) => out(k).map(([x, y]) => [x * (1 + 0.012 * sin(y * 1.7)), y + 0.05 * sin(x * 1.1), z]);
  f.loft('cloth', [sag(-d / 2, 0.5), sag(-d / 2 + 0.1, 0), sag(d / 2 - 0.1, 0), sag(d / 2, 0.5)]).loft(
    'cloth',
    [sag(-d / 2 + 0.12, 0.66), sag(-d / 2 + 0.2, 0.24), sag(d / 2 - 0.2, 0.24), sag(d / 2 - 0.12, 0.66)],
    { hollow: true },
  );
  for (const z of [-d / 2 + 0.06, d / 2 - 0.06])
    f.wire(
      'nylon',
      out(0.02).map(([x, y]) => [x * (1 + 0.012 * sin(y * 1.7)), y + 0.05 * sin(x * 1.1), z]),
      0.07,
      6,
      { closed: true },
    );
  // the zip along the top, with its two sliders
  const top = Array.from({ length: Math.round((w - 1.6) / 0.09) }, (_, i) => -w / 2 + 0.8 + i * 0.09);
  top.forEach((x, i) =>
    f.box('brass', x, h / 2 + 0.05 * sin(x * 1.1), i % 2 ? 0.03 : -0.03, 0.045, 0.06, 0.08),
  );
  for (const x of [1.0, 1.5])
    f.box('brass', x, h / 2 + 0.05, 0, 0.3, 0.12, 0.22, 0.04).plate(
      'leather',
      rounded(0.16, 0.8, 0.06).map(([a, b]) => [a + x, b + h / 2 + 0.5]),
      -0.03,
      0.05,
    );
  // two pockets on the front with their seams
  for (const k of [-1, 1]) {
    const line = rounded(w * 0.44, h * 0.56, 0.4, 6).map(([x, y]) => [
      x + k * w * 0.235,
      y - h * 0.16,
      d / 2 + 0.05,
    ]);
    f.sweep('nylon', line, rounded(0.16, 0.05), { closed: true });
    steps(line, 0.16).forEach(([x, y, a]) =>
      f.put({ x, y, z: d / 2 + 0.1, rz: a }, () => f.box('cloth', 0, 0.02, 0, 0.09, 0.03, 0.03)),
    );
    for (let i = 0; i < 40; i++)
      f.box(
        'brass',
        k * w * 0.235 + (i - 19.5) * 0.115,
        h * 0.09,
        d / 2 + 0.1 + (i % 2) * 0.03,
        0.05,
        0.07,
        0.05,
      );
    f.plate(
      'brass',
      rounded(0.14, 0.42, 0.05).map(([a, b]) => [a + k * w * 0.235 + 2.0, b + h * 0.09 - 0.26]),
      d / 2 + 0.08,
      d / 2 + 0.13,
      [round(0.035, 8, 0.05, k * w * 0.235 + 2.0, h * 0.09 - 0.4)],
    );
  }
  // rings, clasps, and the strap that never lies flat
  for (const k of [-1, 1])
    f.put({ x: (k * w) / 2, y: h * 0.36 }, () => {
      f.wire(
        'steel',
        [
          [0, -0.3, 0],
          [k * 0.34, -0.3, 0],
          [k * 0.44, -0.15, 0],
          [k * 0.44, 0.15, 0],
          [k * 0.34, 0.3, 0],
          [0, 0.3, 0],
        ],
        0.05,
        8,
        { closed: true },
      );
      f.box('nylon', -k * 0.3, 0, 0, 0.8, 0.5, 0.12);
    });
  const strap = curve(
    [
      [-w / 2 - 0.4, h * 0.36, 0],
      [-w / 2 + 0.6, h / 2 + 1.0, 0.3],
      [-w * 0.22, h / 2 + 1.55, 0.4],
      [w * 0.06, h / 2 + 1.1, 0.5],
      [w * 0.3, h / 2 + 1.5, 0.4],
      [w / 2 - 0.3, h / 2 + 0.9, 0.3],
      [w / 2 + 0.4, h * 0.36, 0],
    ],
    12,
  );
  f.sweep('nylon', strap, rounded(0.07, 0.62, 0.02, 2), { up: [0.2, 0.5, 1] });
  const b = strap[52];
  f.put({ x: b[0], y: b[1], z: b[2], rz: 0.3 }, () =>
    f.plate('steel', rounded(0.7, 0.5, 0.06), -0.05, 0.05, [
      rounded(0.18, 0.36).map(([x, y]) => [x - 0.17, y]),
      rounded(0.18, 0.36).map(([x, y]) => [x + 0.17, y]),
    ]),
  );
}

// a badge on a clip, for getting in. No face on it, only a smile
export function badge(f, s = 1) {
  f.put({ s }, () => {
    f.box('plastic', 0, 0, 0, 1.5, 2.1, 0.05, 0.14).plate('plastic', rounded(1.62, 2.22, 0.18), -0.05, 0.05, [
      rounded(1.46, 2.06, 0.12),
    ]);
    f.wire(
      'copper',
      rounded(1.2, 1.76, 0.1, 3).map(([x, y]) => [x, y, 0.03]),
      0.012,
      4,
      { closed: true },
    );
    f.wire(
      'copper',
      rounded(1.12, 1.68, 0.1, 3).map(([x, y]) => [x, y, 0.03]),
      0.012,
      4,
      { closed: true },
    );
    f.box('stone', 0.36, -0.62, 0.02, 0.26, 0.26, 0.04).box('steel', 0.36, -0.62, 0.02, 0.12, 0.12, 0.02);
    f.put({ y: 0.18 }, () => {
      f.hoop('tin', 0, 0, 0.03, 0.42, 0.035, { n: 34 });
      for (const k of [-1, 1]) f.box('tin', k * 0.14, 0.1, 0.03, 0.07, 0.16, 0.04, 0.03);
      f.wire(
        'tin',
        Array.from({ length: 13 }, (_, i) => [
          0.24 * cos(mix(PI * 1.12, PI * 1.88, i / 12)),
          0.24 * sin(mix(PI * 1.12, PI * 1.88, i / 12)),
          0.03,
        ]),
        0.03,
        6,
      );
    });
    f.box('steel', 0, 1.2, 0, 0.3, 0.36, 0.08, 0.05).hoop('steel', 0, 1.42, 0, 0.12, 0.025, { n: 18 });
  });
}
export const nameplate = (f, text, size, most) =>
  spell(f, 'brass', text, size, -0.02, 0.03, { most: min(most, 9) });
