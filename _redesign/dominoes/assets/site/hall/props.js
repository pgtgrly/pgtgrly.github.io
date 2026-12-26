/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things that stand about in a sports hall, and the few that came with the dominoes.
const ring = (x, y, z, r, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + Math.cos((i / n) * 6.2832) * r,
    y,
    z + Math.sin((i / n) * 6.2832) * r,
  ]);
/* the basket, on its arm from the end wall */
function basket(pen) {
  const [bx, bz] = [0.4, -17.6];
  pen.box(bx, 2.9, bz, 1.8, 1.05, 0.04, '#f2efe6', { shine: 0.6 });
  for (const [x, y, w, h] of [
    [0, 2.9, 1.8, 0.05],
    [0, 3.9, 1.8, 0.05],
    [-0.875, 2.9, 0.05, 1.05],
    [0.875, 2.9, 0.05, 1.05],
  ])
    pen.box(bx + x, y, bz + 0.025, w, h, 0.012, '#1b1c20');
  for (const [x, y, w, h] of [
    [0, 3.05, 0.6, 0.05],
    [0, 3.45, 0.6, 0.05],
    [-0.28, 3.05, 0.05, 0.45],
    [0.28, 3.05, 0.05, 0.45],
  ])
    pen.box(bx + x, y, bz + 0.025, w, h, 0.012, '#c22a1c');
  pen.tube(ring(bx, 3.05, bz + 0.4, 0.225), 0.01, '#e0561c');
  for (let i = 0; i < 12; i++) {
    const [a, b] = [(i / 12) * 6.2832, ((i + 1.5) / 12) * 6.2832];
    pen.tube(
      [
        [bx + Math.cos(a) * 0.225, 3.04, bz + 0.4 + Math.sin(a) * 0.225],
        [bx + Math.cos(b) * 0.13, 2.62, bz + 0.4 + Math.sin(b) * 0.13],
      ],
      0.004,
      '#f4f1ea',
      { sides: 4 },
    );
    pen.tube(
      [
        [bx + Math.cos(b) * 0.225, 3.04, bz + 0.4 + Math.sin(b) * 0.225],
        [bx + Math.cos(a) * 0.13, 2.62, bz + 0.4 + Math.sin(a) * 0.13],
      ],
      0.004,
      '#f4f1ea',
      { sides: 4 },
    );
  }
  for (const s of [-1, 1]) {
    pen.tube(
      [
        [bx + s * 0.4, 3.3, bz],
        [bx + s * 0.9, 3.4, -20],
      ],
      0.03,
      '#3c4650',
    );
    pen.tube(
      [
        [bx + s * 0.4, 3.75, bz],
        [bx + s * 0.9, 4.7, -20],
      ],
      0.022,
      '#3c4650',
    );
  }
}
/* a long low bench */
function seat(pen, x, z, turn, l = 3.4) {
  pen.box(x, 0.3, z, l, 0.045, 0.27, '#c88f52', { turn, shine: 0.6 });
  for (const s of [-1, 0, 1])
    pen.box(
      x + Math.cos(turn) * s * l * 0.42,
      0,
      z - Math.sin(turn) * s * l * 0.42,
      0.06,
      0.3,
      0.24,
      '#a8713c',
      { turn },
    );
  pen.box(x, 0.09, z, l * 0.9, 0.09, 0.03, '#b27a42', { turn, foot: false });
}
/* what every hall has standing against its walls */
function gear(pen) {
  for (let i = 0; i < 5; i++)
    pen.box(-7.4, i * 0.2, -17.4, 1.62 - i * 0.05, 0.185, 0.62 - i * 0.06, i === 4 ? '#8a5a34' : '#c9935a', {
      turn: 0.12,
      shine: 0.4,
    });
  pen.box(-7.4, 1.0, -17.4, 1.42, 0.16, 0.42, '#7a4526', { turn: 0.12, shine: 0.5 });
  seat(pen, 3.6, -18.9, 0);
  seat(pen, 7.1, -18.9, 0);
  seat(pen, 11.9, -7, Math.PI / 2);
  seat(pen, 11.9, -11, Math.PI / 2);
  // mats
  for (let i = 0; i < 9; i++)
    pen.box(
      10.2 + 0.04 * Math.sin(i * 2.3),
      i * 0.09,
      -16.2 + 0.05 * Math.sin(i * 1.7),
      2,
      0.082,
      1.25,
      i % 4 === 2 ? '#a8452f' : '#3a5f86',
      { turn: 0.06 * Math.sin(i * 3), shine: 0.3 },
    );
  pen.box(10.4, 0, -13.7, 1.9, 0.4, 2.8, '#3b608a', { turn: 0.05 });
  // poles for the net, put aside
  for (const x of [8.4, 8.62]) {
    pen.tube(
      [
        [x, 0.03, -18.6],
        [x + 0.1, 2.5, -19.8],
      ],
      0.035,
      '#d9d7d0',
    );
    pen.box(x, 0, -18.6, 0.3, 0.03, 0.3, '#3c4650');
  }
}
/* the bench the line runs over, and the steps up to it at both ends */
function bridge(pen, bench, stairs) {
  seat(pen, bench.x, (bench.z0 + bench.z1) / 2, Math.PI / 2, bench.z1 - bench.z0);
  const [rise, deep] = [bench.high / stairs, 0.09];
  for (let i = 0; i < stairs; i++)
    for (const [end, way] of [
      [bench.z0, -1],
      [bench.z1, 1],
    ])
      pen.box(
        bench.x,
        0,
        end + way * (i + 0.5) * deep,
        0.13,
        bench.high - i * rise,
        deep - 0.001,
        i % 2 ? '#e3c08a' : '#d9b27a',
        { shine: 0.25 },
      );
}
/* what the builders brought: a crate of dominoes */
function crate(pen, x, z, turn, ink, y = 0, fill = 0.7) {
  const [w, h, d] = [0.42, 0.23, 0.3];
  const put = (a, b, c, e, f, g) =>
    pen.box(
      x + a * Math.cos(turn) + c * Math.sin(turn),
      y + b,
      z + c * Math.cos(turn) - a * Math.sin(turn),
      e,
      f,
      g,
      ink,
      { turn, shine: 0.45, foot: false },
    );
  put(0, 0, 0, w, 0.01, d);
  for (const s of [-1, 1]) {
    put(0, 0, s * (d / 2), w, h, 0.008);
    put(s * (w / 2), 0, 0, 0.008, h, d);
    put(0, h - 0.02, s * (d / 2 + 0.006), w + 0.03, 0.022, 0.014);
    put(s * (w / 2 + 0.006), h - 0.02, 0, 0.014, 0.022, d + 0.03);
  }
  if (!y) pen.feet.push([x, z, w, d, turn]);
  const lot = ['#d42a20', '#f6bf26', '#1c5cb0', '#f1e7d0', '#1c8a55'];
  for (let i = 0; i < 170 * fill; i++) {
    const [a, b, e] = [0, 1, 2].map((k) => ((i + 1) * [0.7549, 0.5698, 0.3819][k]) % 1);
    const [p, q] = [(a - 0.5) * (w - 0.05), (b - 0.5) * (d - 0.05)];
    pen.box(
      x + p * Math.cos(turn) + q * Math.sin(turn),
      y + h * fill * (0.55 + 0.4 * e),
      z + q * Math.cos(turn) - p * Math.sin(turn),
      0.048,
      0.0075,
      0.024,
      lot[Math.floor(a * 97) % 5],
      { turn: b * 40, tilt: (e - 0.5) * 1.3, foot: false, shine: 0.5 },
    );
  }
}

export function furnish(pen, narrow, bench, stairs) {
  basket(pen);
  gear(pen);
  bridge(pen, bench, stairs);
  if (narrow) return;
  crate(pen, 5.3, -2.75, 0.3, '#2b5fa6');
  crate(pen, 5.88, -2.55, -0.25, '#c8322a', 0, 0.85);
  crate(pen, 5.63, -3.35, 0.1, '#e8e4da', 0, 0.8);
  crate(pen, 5.64, -3.36, 0.32, '#2b5fa6', 0.245, 0.6);
}
