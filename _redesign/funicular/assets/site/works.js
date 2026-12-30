/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that was built on the mountain and stays where it is: the track that splits in two and joins again, its stairs
// and lamps, the viaduct over the gorge, the huts, the water tower, and the wheel over which the rope goes.
import { Build } from './build.js';
import { along, BACK, beside, END, GORGE, LONG, MIDDLE, onTrack, share, SPLITS, TUNNEL } from './rail.js';
import { GRAVEL, PLANKS, SHINGLES, STONE, WINDOWS } from './skins.js';
import { BRASS, CREAM, DEEP, IRON, RED, TEAL } from './cars.js';
import { PI, cos, hypot, sin } from './paintbox.js';

export const LAMPS = [];
const HOLE = [share(TUNNEL.from) - 1.6, share(TUNNEL.to) + 1.6];
for (let d = 6; d < LONG - 4; d += 13.5) if (d < HOLE[0] - 3 || d > HOLE[1] + 1) LAMPS.push(d);
export const WHEEL = { r: 3.3, thick: 0.5 };

// pulls an outline along the track. The outline goes round against the clock when one looks up the line
function sweep(b, from, to, step, side, line, { close = true, fine = 0.25 } = {}) {
  const n = Math.max(1, Math.round((to - from) / step)),
    at = (d) => line.map(([r, u]) => onTrack(d, side, r, u));
  let a = at(from),
    run = 0;
  const long = [0];
  for (let i = 1; i <= line.length; i++)
    long.push(
      long[i - 1] +
        hypot(line[i % line.length][0] - line[i - 1][0], line[i % line.length][1] - line[i - 1][1]),
    );
  for (let k = 1; k <= n; k++) {
    const d = from + ((to - from) * k) / n,
      c = at(d),
      next = run + (to - from) / n;
    for (let i = 0; i < line.length - (close ? 0 : 1); i++) {
      const j = (i + 1) % line.length;
      b.quad(a[j], a[i], c[i], c[j], [long[i + 1] * fine, next * fine, long[i] * fine, run * fine]);
    }
    a = c;
    run = next;
  }
}
const slab = (x0, x1, y0, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
// how something stands on the line: x to the right, y up, z down into the valley
export const level = (d, side, right = 0, up = 0) => {
  const p = along(d),
    flat = hypot(p.f[0], p.f[2]);
  return { o: onTrack(d, side, right, up), x: p.r, y: [0, 1, 0], z: [-p.f[0] / flat, 0, -p.f[2] / flat] };
};

function* track(b, full) {
  const pieces = [
    [-3, SPLITS[0], 0, 1],
    [SPLITS[0], SPLITS[1], 0, 2],
    [SPLITS[0], SPLITS[1], 1, 2],
    [SPLITS[1], LONG + 2, 0, 1],
  ];
  for (const [from, to, side, twin] of pieces) {
    b.ink(0xcfd6d8, { skin: GRAVEL, fine: 0.33 });
    sweep(
      b,
      from,
      to,
      2.4,
      side,
      [
        [-1.9, -0.75],
        [1.9, -0.75],
        [1.35, -0.3],
        [-1.35, -0.3],
      ],
      { fine: 0.33 },
    );
    yield;
    b.ink(0x7a4a30, { skin: PLANKS, fine: 0.3 });
    const step = full ? 0.82 : 1.1;
    for (let d = from + 0.4; d < to; d += step) {
      const p = along(d);
      const f = p.f.map((v) => -v),
        r = p.r;
      b.in(
        {
          o: onTrack(d, side, 0, -0.24),
          x: r,
          y: [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]],
          z: f,
        },
        () => b.box(0, 0, 0, 2.3, 0.16, 0.34, { bottom: false }),
      );
    }
    yield;
    b.ink(0xc2ccd0, { gloss: 1 });
    for (const s of [-0.72, 0.72])
      sweep(
        b,
        from,
        to,
        1.9,
        side,
        [
          [s + 0.06, -0.2],
          [s + 0.06, 0],
          [s - 0.06, 0],
          [s - 0.06, -0.2],
        ],
        { close: false },
      );
    // the rollers that carry the rope
    b.ink(BRASS, { gloss: 0.8 });
    for (let d = Math.max(4, from + 2); d < to; d += full ? 5.2 : 7.8) {
      const f = level(d, side, 0, -0.06);
      b.in(f, () => b.rod([-0.34, 0, 0], [0.34, 0, 0], 0.11, 6));
    }
    yield;
    if (twin === 2 && side) continue;
  }
}
function* stairs(b, full) {
  const edge = (d) => Math.max(beside(d, 1), 0) + 1.95;
  for (const [from, to] of [
    [1, share(GORGE.from) - 1],
    [HOLE[1] + 3, LONG - 3],
  ]) {
    b.ink(0xf1f3f0);
    let k = 0;
    for (let d = from; d < to; d += full ? 0.62 : 0.95) {
      const f = level(d, 1, 0, 0);
      const p = along(d);
      f.o = [p.x + p.r[0] * edge(d), p.y - 0.42, p.z + p.r[2] * edge(d)];
      b.in(f, () => b.box(0.35, 0, 0, 0.95, 0.4, full ? 0.6 : 0.9, { bottom: false }));
      if (++k % 40 === 0) yield;
    }
    // a rail for the hand
    b.ink(DEEP, { gloss: 0.3 });
    let was = null;
    for (let d = from; d < to; d += 3.1) {
      const p = along(d),
        s = edge(d) + 0.95,
        q = [p.x + p.r[0] * s, p.y - 0.3, p.z + p.r[2] * s],
        top = [q[0], q[1] + 1.15, q[2]];
      b.rod(q, top, 0.05, 4);
      if (was) b.rod(was, top, 0.05, 4);
      was = top;
    }
    yield;
  }
}
// lamps stand to the left of the line, and near the middle to the left of PRANAV's track
export const spots = () =>
  LAMPS.flatMap((d) => [...onTrack(d, 0, -1.9, 0.4), 1])
    .concat(new Array(64).fill(0))
    .slice(0, 64);
export const lampAt = (d, up = 0) => onTrack(d, 0, -2.5, up);
function lamps(b) {
  for (const d of LAMPS) {
    const f = level(d, 0, -2.5, -0.6);
    b.in(f, () => {
      b.ink(IRON, { gloss: 0.5 });
      b.rod([0, -0.6, 0], [0, 4.1, 0], 0.09, 6, 0.06);
      b.rod([0, 4.0, 0], [0.62, 4.42, 0], 0.05, 5);
      b.lathe(
        [0.62, 4.34, 0],
        [0, 1, 0],
        [
          [0.4, -0.12],
          [0.36, 0],
          [0.1, 0.22],
          [0, 0.3],
        ],
        10,
      );
      b.ink(0xffe9a6, { glow: 1 }).ball(0.62, 4.16, 0, 0.23, 8);
    });
  }
}
function* viaduct(b, land) {
  const a = GORGE.from - 0.022,
    c = GORGE.to + 0.022;
  // the two ends, by their share of the way back
  const find = (t) => {
    let lo = 0,
      hi = LONG;
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      if (-along(m).z / BACK < t) lo = m;
      else hi = m;
    }
    return along(lo);
  };
  const A = find(a),
    C = find(c),
    long = hypot(C.x - A.x, C.z - A.z),
    x = [(C.x - A.x) / long, 0, (C.z - A.z) / long],
    z = [-x[2], 0, x[0]];
  const frame = { o: [A.x, 0, A.z], x, y: [0, 1, 0], z },
    deck = (s) => A.y + ((C.y - A.y) * s) / long - 0.72;
  const many = 3,
    pier = 1.5,
    pitch = (long - pier) / many,
    r = (pitch - pier) / 2;
  const ground = (s, side = 0) =>
    land.at(A.x + x[0] * s + z[0] * side, A.z + x[2] * s + z[2] * side)[0] - 1.5;
  const foot = (s) =>
    Math.min(ground(s, -2.6), ground(s, 2.6), ground(s + pier, -2.6), ground(s + pier, 2.6));
  const loop = [];
  for (let i = 0; i <= many; i++) {
    const s0 = i * pitch,
      s1 = s0 + pier,
      f = foot(s0);
    if (i) loop.push([s0 - 0.0, f]);
    else loop.push([s0 - 3, f]);
    loop.push([i === many ? s1 + 3 : s1 + 0.0, f]);
    if (i === many) break;
    const top = deck(s1 + r) - 1.5 - r;
    for (let k = 0; k <= 10; k++) {
      const w = PI * (1 - k / 10);
      loop.push([s1 + r + r * cos(w), top + r * sin(w)]);
    }
  }
  loop.push([long + 3, deck(long + 3)], [-3, deck(-3)]);
  b.ink(0xe3d3b4, { skin: STONE, fine: 0.16 });
  b.in(frame, () => b.cut([loop], 0, 0, -1.95, 1.95, 1, 0.06));
  yield;
  b.in(frame, () => {
    for (let i = 0; i <= many; i++) {
      const s = i * pitch + pier / 2,
        f = foot(i * pitch),
        spring = deck(s) - 2.4 - r;
      // buttresses that get wider on their way down
      b.ink(0xcdbc9d, { skin: STONE, fine: 0.16 });
      for (const side of [-1, 1]) {
        const w0 = pier / 2 + 0.05,
          p = (dx, y, dz) => [s + dx, y, side * dz];
        const low = [p(-w0 - 0.5, f, 3.2), p(w0 + 0.5, f, 3.2)],
          high = [p(w0 - 0.35, spring, 2.02), p(-w0 + 0.35, spring, 2.02)];
        const flip = (q) => (side > 0 ? q : [q[1], q[0], q[3], q[2]]);
        b.quad(...flip([...low, ...high]));
        b.quad(...flip([p(w0 + 0.5, f, 3.2), p(w0 + 0.5, f, 1.9), p(w0 - 0.35, spring, 1.9), high[0]]));
        b.quad(...flip([p(-w0 - 0.5, f, 1.9), low[0], high[1], p(-w0 + 0.35, spring, 1.9)]));
      }
    }
    // the ledge under the deck, and a low wall with snow on it
    for (const side of [-1, 1]) {
      const n = 16;
      for (let k = 0; k < n; k++) {
        const s0 = -3 + ((long + 6) * k) / n,
          s1 = -3 + ((long + 6) * (k + 1)) / n;
        const bar = (y0, y1, z0, z1) => {
          const q = (s, y, zz) => [s, deck(s) + y, side * zz];
          const faces = [
            [q(s0, y0, z1), q(s1, y0, z1), q(s1, y1, z1), q(s0, y1, z1)],
            [q(s0, y1, z1), q(s1, y1, z1), q(s1, y1, z0), q(s0, y1, z0)],
            [q(s1, y0, z0), q(s0, y0, z0), q(s0, y1, z0), q(s1, y1, z0)],
            [q(s0, y0, z0), q(s1, y0, z0), q(s1, y0, z1), q(s0, y0, z1)],
          ];
          for (const f of faces) b.quad(...(side > 0 ? f : [f[1], f[0], f[3], f[2]]));
        };
        b.ink(0xf0e2c4);
        bar(-0.55, -0.12, 1.7, 2.22);
        b.ink(0xd9c8a8, { skin: STONE, fine: 0.2 });
        bar(-0.12, 0.62, 1.86, 2.1);
        b.ink(0xffffff);
        bar(0.62, 0.8, 1.8, 2.16);
      }
    }
  });
  yield;
}
// the tunnel: two gates of stone, a lining, and lamps on its walls
function* tunnel(b, full) {
  const { wide, high } = TUNNEL,
    n = full ? 14 : 10,
    spring = high - wide * 0.92,
    line = [[wide, -0.7]];
  for (let i = 0; i <= n; i++)
    line.push([wide * cos((i / n) * PI), spring + wide * 0.92 * sin((i / n) * PI)]);
  line.push([-wide, -0.7]);
  // the outline goes round the other way, because one sees it from inside
  b.ink(0x59656d, { skin: STONE, fine: 0.2 });
  sweep(b, HOLE[0] + 0.3, HOLE[1] - 0.3, 2.4, 0, [...line].reverse(), { fine: 0.2 });
  yield;
  for (const [d, s] of [
    [HOLE[0], 1],
    [HOLE[1], -1],
  ]) {
    const f = level(d, 0),
      frame = { o: f.o, x: f.x.map((v) => v * s), y: f.y, z: f.z.map((v) => v * s) };
    b.in(frame, () => {
      const outside = [
        [-8.4, -6],
        [-wide, -6],
        ...[...line].reverse().slice(1, -1),
        [wide, -6],
        [8.4, -6],
        [8.4, high + 1.4],
        [5.4, high + 3.4],
        [-5.4, high + 3.4],
        [-8.4, high + 1.4],
      ];
      b.ink(0xd8c7a6, { skin: STONE, fine: 0.16 }).cut([outside], 0, 0, -2.4, 0.5, 1, 0.08);
      // wedges round the arch
      const many = 13;
      for (let i = 0; i < many; i++) {
        const w0 = (i / many) * PI + 0.02,
          w1 = ((i + 1) / many) * PI - 0.02,
          at = (w, r) => [r * cos(w), spring + r * 0.95 * sin(w)];
        b.ink(i % 2 ? 0xf3e6c8 : 0xc9b592, { gloss: 0.1 });
        b.cut(
          [[at(w0, wide - 0.05), at(w0, wide + 1.25), at(w1, wide + 1.25), at(w1, wide - 0.05)]],
          0,
          0,
          0.3,
          0.86,
          1,
          0.07,
        );
      }
      b.ink(0xffffff);
      b.cut(
        [
          [
            [-5.8, high + 3.2],
            [5.8, high + 3.2],
            [5.2, high + 4],
            [2, high + 4.5],
            [-1.5, high + 4.2],
            [-5, high + 4],
          ],
        ],
        0,
        0,
        -2.5,
        0.8,
        1,
        0.1,
      );
    });
    yield;
  }
  for (let d = HOLE[0] + 2.4; d < HOLE[1]; d += 4.4)
    for (const s of [-1, 1]) {
      const p = onTrack(d, 0, s * (wide - 0.35), 4.3);
      b.ink(BRASS, { gloss: 0.9 }).ball(p[0], p[1] + 0.34, p[2], 0.24, 8);
      b.ink(0xffe09a, { glow: 1 }).ball(...p, 0.3, 8);
    }
  // a rib of light bricks at each pair of lamps
  for (let d = HOLE[0] + 2.4; d < HOLE[1]; d += 4.4) {
    b.ink(0xffc77e, { skin: STONE, fine: 0.2, glow: 0.42 });
    sweep(
      b,
      d - 0.34,
      d + 0.34,
      0.68,
      0,
      [...line].reverse().map(([x, y]) => [x * 0.97, y - 0.16]),
      { fine: 0.2 },
    );
  }
  yield;
}
// a hut of boards: `w` wide, `d` deep, its roof with snow on it, lit windows to the valley
function hut(b, w, d, h, { chimney = true, windows = 2 } = {}) {
  b.ink(0xcbbd9d, { skin: STONE, fine: 0.3 }).box(0, -1.2, 0, w + 0.3, 3.2, d + 0.3);
  b.ink(0xa05a34, { skin: PLANKS, fine: 0.4 }).box(0, h / 2 + 0.4, 0, w, h, d);
  const top = h + 0.4,
    peak = top + w * 0.3,
    o = 0.55;
  // the gable looks down into the valley
  b.ink(0xa05a34, { skin: PLANKS, fine: 0.4 });
  for (const s of [-1, 1]) {
    const z = (s * d) / 2;
    const g = [
      [(-w / 2) * s, top, z],
      [(w / 2) * s, top, z],
      [0, peak, z],
      [0, peak, z],
    ];
    b.quad(...g);
  }
  for (const s of [-1, 1]) {
    const e = s * (w / 2 + o),
      ey = top - o * 0.6;
    const q = (x, y, z) => [x, y, z];
    const plate = (lift, colour, skin, thick) => {
      b.ink(colour, { skin, fine: 0.35 });
      const z1 = d / 2 + o,
        f = [q(e, ey + lift, z1), q(e, ey + lift, -z1), q(0, peak + lift, -z1), q(0, peak + lift, z1)];
      b.quad(...(s > 0 ? f : [f[1], f[0], f[3], f[2]]));
      const g = [
        q(0, peak + lift - thick, z1),
        q(e, ey + lift - thick, z1),
        q(e, ey + lift, z1),
        q(0, peak + lift, z1),
      ];
      b.quad(...(s > 0 ? g : [g[1], g[0], g[3], g[2]]));
      const k = [
        q(e, ey + lift - thick, z1),
        q(e, ey + lift - thick, -z1),
        q(e, ey + lift, -z1),
        q(e, ey + lift, z1),
      ];
      b.quad(...(s > 0 ? k : [k[1], k[0], k[3], k[2]]));
    };
    plate(0.12, 0x6d3322, SHINGLES, 0.18);
    plate(0.5, 0xffffff, 0, 0.36);
  }
  for (let i = 0; i < windows; i++) {
    const x = ((i + 0.5) / windows - 0.5) * (w - 0.8);
    window1(b, x, 0.4 + h * 0.52, d / 2 + 0.03, Math.min(1.1, (w / windows) * 0.6), 1.15);
  }
  window1(b, 0, top + w * 0.09, d / 2 + 0.03, 0.7, 0.8);
  if (chimney) {
    b.ink(0xb9a88a, { skin: STONE, fine: 0.4 }).box(w * 0.24, peak - 0.1, -d * 0.2, 0.8, 2, 0.8);
    b.ink(0xffffff).box(w * 0.24, peak + 1, -d * 0.2, 0.95, 0.24, 0.95, { cut: 0.08 });
  }
}
function window1(b, x, y, z, w, h) {
  b.ink(0xffffff, { skin: WINDOWS, glow: 0.95 });
  b.quad(
    [x - w / 2, y - h / 2, z],
    [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z],
    [x - w / 2, y + h / 2, z],
    [0, 0, 1, 1],
  );
  b.ink(CREAM);
  for (const s of [-1, 1]) {
    b.box(x + s * (w / 2 + 0.05), y, z + 0.03, 0.1, h + 0.2, 0.08);
    b.box(x, y + s * (h / 2 + 0.05), z + 0.03, w + 0.2, 0.1, 0.1);
  }
  b.ink(RED, { gloss: 0.3 });
  for (const s of [-1, 1]) b.box(x + s * (w / 2 + 0.32), y, z + 0.02, 0.36, h + 0.1, 0.08);
}

// the lower station, to the left of the track, and its platform
function* foot(b, land) {
  const f = level(8, 0, -8.4, 0);
  f.o[1] = Math.max(land.at(f.o[0], f.o[2])[0] + 0.5, f.o[1] - 2);
  b.in(f, () => hut(b, 6.2, 7, 4.2, { windows: 3 }));
  yield;
  b.ink(0xb98a5c, { skin: PLANKS, fine: 0.4 });
  sweep(b, 1, 13, 2, 0, slab(-3.9, -2.05, -0.9, 0.7));
  b.ink(0xffffff);
  sweep(b, 1, 13, 2, 0, slab(-3.94, -3.1, 0.7, 0.86));
  // where the track ends
  b.in(level(0.4, 0, 0, 0), () => {
    b.ink(DEEP, { gloss: 0.5 }).box(0, 0.6, 0, 2.6, 0.5, 0.4, { cut: 0.06 });
    b.ink(CREAM).box(0, 0.6, 0.22, 0.8, 0.5, 0.04);
    b.ink(IRON);
    for (const s of [-1, 1]) b.box(s * 0.9, 0, 0, 0.24, 1.6, 0.3);
  });
  yield;
}

// the upper station stands behind the end of the line: a hall for the wheel, the tower with the water, an inn
export function* head(b) {
  // the hall is open to the valley, or nobody would see the wheel
  b.ink(0xcbbd9d, { skin: STONE, fine: 0.3 }).box(0, -2.4, -4.5, 11, 5.4, 7);
  b.ink(0x8a4b2c, { skin: PLANKS, fine: 0.4 });
  b.box(0, 4, -7.6, 10.4, 8, 0.4);
  for (const s of [-1, 1]) {
    b.box(s * 5, 4, -4.6, 0.5, 8, 6.4);
    b.ink(0x6b3520, { skin: PLANKS, fine: 0.4 }).box(s * 4.7, 4, -1.6, 0.6, 8, 0.6, { cut: 0.08 });
  }
  yield;
  b.ink(0xffcf7a, { glow: 0.5 }).box(0, 4.6, -7.3, 8.6, 5.4, 0.1);
  b.ink(0x6b3520, { skin: PLANKS, fine: 0.4 }).box(0, 7.9, -1.6, 10.6, 0.7, 0.7, { cut: 0.08 });
  for (const s of [-1, 1]) {
    const roof = (lift, colour, skin, thick, more) => {
      b.ink(colour, { skin, fine: 0.35 });
      const e = s * (6.3 + more),
        z1 = -0.7 + more,
        z0 = -8.6;
      const f = [
        [e, 7.4 + lift, z1],
        [e, 7.4 + lift, z0],
        [0, 11.6 + lift, z0],
        [0, 11.6 + lift, z1],
      ];
      const o = (q) => (s > 0 ? q : [q[1], q[0], q[3], q[2]]);
      b.quad(...o(f));
      b.quad(
        ...o([
          [0, 11.6 + lift - thick, z1],
          [e, 7.4 + lift - thick, z1],
          [e, 7.4 + lift, z1],
          [0, 11.6 + lift, z1],
        ]),
      );
      b.quad(
        ...o([
          [e, 7.4 + lift - thick, z1],
          [e, 7.4 + lift - thick, z0],
          [e, 7.4 + lift, z0],
          [e, 7.4 + lift, z1],
        ]),
      );
    };
    roof(0.1, 0x6d3322, SHINGLES, 0.25, 0);
    roof(0.62, 0xffffff, 0, 0.5, 0.08);
  }
  b.ink(0x8a4b2c, { skin: PLANKS, fine: 0.4 });
  b.quad([-5.2, 7.9, -1.4], [5.2, 7.9, -1.4], [0, 11.4, -1.4], [0, 11.4, -1.4]);
  b.ink(BRASS, { gloss: 0.9 }).lathe(
    [0, 9.3, -1.4],
    [0, 0, 1],
    [
      [0, 0.2],
      [0.9, 0.2],
      [1, 0.12],
      [1, 0],
    ],
    20,
  );
  yield;
  // the tower, to the left
  const tx = -8.4,
    tz = -2.6;
  b.ink(0x6b3520, { skin: PLANKS, fine: 0.4 });
  for (const s of [-1, 1])
    for (const q of [-1, 1]) b.rod([tx + s * 2, -4, tz + q * 1.8], [tx + s * 1.5, 8.2, tz + q * 1.4], 0.2, 5);
  for (const [y0, y1] of [
    [0, 4],
    [4, 8],
  ])
    for (const s of [-1, 1]) b.rod([tx - s * 1.9, y0, tz + 1.8], [tx + s * 1.6, y1, tz + 1.5], 0.11, 4);
  b.ink(0x2c7780, { skin: PLANKS, fine: 0.4, gloss: 0.2 }).lathe(
    [tx, 8.2, tz],
    [0, 1, 0],
    [
      [0, 0],
      [2.5, 0],
      [2.6, 4.2],
      [2.5, 4.3],
    ],
    18,
  );
  b.ink(BRASS, { gloss: 0.9 });
  for (const y of [8.7, 10.3, 11.9])
    b.lathe(
      [tx, y, tz],
      [0, 1, 0],
      [
        [2.5, -0.08],
        [2.66, -0.08],
        [2.68, 0.08],
        [2.5, 0.08],
      ],
      18,
    );
  b.ink(0xffffff).lathe(
    [tx, 12.4, tz],
    [0, 1, 0],
    [
      [2.95, -0.1],
      [3, 0.1],
      [2.2, 0.9],
      [0.9, 1.8],
      [0, 2.1],
    ],
    18,
  );
  yield;
  // the pipe that swings over the tank
  b.ink(BRASS, { gloss: 0.9 });
  b.rod([tx + 2, 8.9, tz + 0.8], [tx + 3.2, 8.9, tz + 1.8], 0.26, 8);
  yield;
  // the inn, to the right
  b.in({ o: [9.4, 0.6, -3.6], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, () =>
    hut(b, 6.4, 6, 4.4, { windows: 3 }),
  );
  // and a pole for the flag
  b.ink(CREAM, { gloss: 0.4 }).rod([5.6, 6, -2], [5.6, 15.4, -2], 0.09, 6, 0.05);
  b.ink(BRASS, { gloss: 1 }).ball(5.6, 15.5, -2, 0.2, 8);
  yield;
}
// the wheel by itself, standing on 0 and turning around z
export function wheel(b, full) {
  const n = full ? 40 : 26,
    { r, thick } = WHEEL;
  b.ink(RED, { gloss: 0.8 }).lathe(
    [0, 0, -thick / 2],
    [0, 0, 1],
    [
      [r - 0.42, 0],
      [r, 0],
      [r - 0.14, thick * 0.3],
      [r - 0.14, thick * 0.7],
      [r, thick],
      [r - 0.42, thick],
      [r - 0.42, 0],
    ],
    n,
  );
  b.ink(CREAM, { gloss: 0.5 });
  for (let i = 0; i < 8; i++) {
    const w = (i / 8) * PI * 2;
    b.rod([cos(w) * 0.4, sin(w) * 0.4, 0], [cos(w) * (r - 0.36), sin(w) * (r - 0.36), 0], 0.15, 6, 0.11);
  }
  b.ink(BRASS, { gloss: 1 }).lathe(
    [0, 0, -0.45],
    [0, 0, 1],
    [
      [0, 0],
      [0.62, 0],
      [0.62, 0.7],
      [0.3, 0.95],
      [0, 1],
    ],
    16,
  );
}

export function* works(gl, land, now) {
  const full = now === 'full',
    b = new Build();
  yield* track(b, full);
  yield* stairs(b, full);
  lamps(b);
  yield;
  yield* viaduct(b, land);
  yield* tunnel(b, full);
  yield* foot(b, land);
  const top = new Build(),
    round = new Build();
  yield* head(top);
  wheel(round, full);
  yield;
  const out = { ground: b.done(gl), head: top.done(gl), wheel: round.done(gl) };
  return out;
}
export { END, MIDDLE, TEAL };
