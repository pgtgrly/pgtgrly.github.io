/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall behind the boxes: as wide as a street and as high as the page is long. One storey is built once and drawn again and
// again, one below the other. Nearer things and farther things have storeys of different heights, so they never line up.
import { clay } from './clay.js';
import { max, random } from './paintbox.js';

export const STEEL = ['#565a66', { metal: 0.75, rough: 0.5, dirt: 0.8 }],
  DARK = ['#34363f', { metal: 0.6, rough: 0.65, dirt: 0.9 }],
  RUST = ['#7a4632', { metal: 0.3, rough: 0.8, dirt: 0.9 }],
  PAINT = ['#4f8f8c', { metal: 0.15, rough: 0.45, dirt: 0.75 }],
  BRICK = ['#7c4a3a', { metal: 0, rough: 0.95, dirt: 0.8 }];

// a girder from a to b (left and right), h high, with its zigzag
function girder(c, x0, x1, y, z, h, thick, many) {
  c.at([(x0 + x1) / 2, y + h / 2, z], () => c.box(x1 - x0, thick, thick * 1.5));
  c.at([(x0 + x1) / 2, y - h / 2, z], () => c.box(x1 - x0, thick, thick * 1.5));
  const step = (x1 - x0) / many;
  for (let i = 0; i < many; i++) {
    const a = i % 2 ? 1 : -1,
      long = Math.hypot(step, h);
    c.at([x0 + step * (i + 0.5), y, z], { turn: [0, 0, 0] }, () =>
      c.at([0, 0, 0], { turn: [0, 0, a * Math.atan2(h, step)] }, () =>
        c.box(long, thick * 0.55, thick * 0.6),
      ),
    );
  }
}
function column(c, x, z, w, h, e, nails) {
  c.at([x, 0, z], () => {
    c.box(w * 0.34, h, w * 0.9);
    c.at([-w * 0.42, 0, 0], () => c.box(w * 0.2, h, w * 1.1, e * 2));
    c.at([w * 0.42, 0, 0], () => c.box(w * 0.2, h, w * 1.1, e * 2));
    if (!nails) return;
    for (let i = 0; i < nails; i++)
      for (const s of [-1, 1])
        c.at([s * w * 0.42, h * ((i + 0.5) / nails - 0.5), w * 0.55], () => c.ball(w * 0.05, w * 0.05, w * 0.04, 5)); // prettier-ignore
    for (const y of [-0.3, 0, 0.3]) c.at([0, h * y, w * 0.3], () => c.box(w * 0.7, h * 0.012, w * 0.5));
  });
}

export function* hall(solid, { W, e }) {
  const roll = random(9),
    near = clay(),
    far = clay(),
    back = clay();
  const P = 940 * e,
    half = max(W * 0.62, 235 * e);
  // the first row of columns, a gallery on the left, pipes on the right
  near.paint(...RUST);
  for (const s of [-1, 1]) column(near, s * half, -430 * e, 62 * e, P, e, 22);
  near.paint(...STEEL);
  girder(near, -half, half, P * 0.32, -430 * e, 74 * e, 11 * e, max(8, Math.round(half / (52 * e))) & ~1);
  near.paint(...DARK);
  near.at([-half + 10 * e, -P * 0.12, -520 * e], () => near.box(170 * e, 9 * e, 260 * e));
  near.paint(...PAINT);
  for (let i = 0; i < 6; i++)
    near.at([-half + 90 * e, -P * 0.12 + 32 * e, (-640 + i * 48) * e], () => near.box(4 * e, 60 * e, 4 * e));
  for (const y of [34, 62]) near.at([-half + 90 * e, -P * 0.12 + y * e, -520 * e], () => near.box(4 * e, 4 * e, 250 * e)); // prettier-ignore
  for (const [x, r] of [
    [64, 13],
    [98, 8],
    [122, 8],
  ]) {
    // prettier-ignore
    near.paint(...(r > 9 ? PAINT : RUST));
    near.at([half - x * e, 0, -470 * e], () => near.rod(r * e, P, 9));
    for (const y of [-0.42, 0.1])
      near.at([half - x * e, P * y, -470 * e], () => near.rod(r * 1.45 * e, 12 * e, 9));
  }
  yield;
  // further back: three more rows, and cross beams
  const Q = 1180 * e;
  for (const [i, z] of [-900, -1420, -2050].entries()) {
    far.paint(...(i % 2 ? RUST : DARK));
    const wide = half * (1.18 + i * 0.42);
    for (const s of [-1, 1]) column(far, s * wide, z * e, (70 + i * 14) * e, Q, e, 0);
    if (i === 2) for (const s of [-0.34, 0.34]) column(far, s * wide, z * e, 64 * e, Q, e, 0);
    far.paint(...(i % 2 ? STEEL : RUST));
    girder(far, -wide, wide, Q * (0.12 + i * 0.13), z * e, (90 + i * 12) * e, 13 * e, 12 + i * 4);
    far.at([0, Q * (0.12 + i * 0.13) + 60 * e, (z - 200) * e], () => far.box(wide * 2, 14 * e, 40 * e));
  }
  // a stair that goes up on the right, all the way
  far.paint(...STEEL);
  for (let i = 0; i < 26; i++) {
    const t = i / 26,
      up = t < 0.5 ? t * 2 : 2 - t * 2;
    far.at([half * (0.62 + 0.62 * up), Q * (t - 0.5), -1080 * e], () => far.box(34 * e, 5 * e, 90 * e));
  }
  yield;
  // the end of the hall: windows, with the night behind them
  const R = 1500 * e;
  back.paint(...BRICK);
  for (const x of [-1.5, -0.5, 0.5, 1.5])
    back.at([x * 900 * e, 0, -3000 * e], () => back.box(240 * e, R, 90 * e));
  for (const x of [-1, 0, 1]) {
    back.paint('#5f86b8', { shine: 0.012, dirt: 0.2 });
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 7; j++) {
        if (roll() < 0.16) continue; // a broken pane
        back.paint('#5f86b8', { shine: 0.006 + roll() * 0.011, dirt: 0 });
        back.at([(x * 900 + (i - 1.5) * 150) * e, R * ((j + 0.5) / 9 - 0.4), -3080 * e], () => back.box(134 * e, R * 0.098, 8 * e)); // prettier-ignore
      }
    back.paint(...DARK);
    back.at([x * 900 * e, R * 0.42, -3000 * e], () => back.box(680 * e, R * 0.13, 90 * e));
  }
  yield;
  return [
    { ...solid.lump(near), high: P, from: -640 * e, to: -400 * e, tag: 'near' },
    { ...solid.lump(far), high: Q, from: -2100 * e, to: -860 * e, tag: 'far' },
    { ...solid.lump(back), high: R, from: -3090 * e, to: -2950 * e, tag: 'back' },
  ];
}

// which storeys are in the window: the same lump, moved down
export function storeys(lumps, { x, y, far, H }) {
  const out = [];
  for (const q of lumps) {
    const tall = ((far - q.from) / far) * H * 0.5;
    for (let i = Math.ceil((y - tall) / q.high - 0.5); i <= Math.floor((y + tall) / q.high + 0.5); i++)
      out.push({ ...q, shift: [x, i * q.high, 0] });
  }
  return out;
}

// a chain, link by link, from above to below
export function chain(c, x, y0, y1, z, r, thick, e) {
  const step = r * 2.5,
    n = Math.max(1, Math.round((y0 - y1) / step));
  for (let i = 0; i < n; i++)
    c.at(
      [x, y0 - (i + 0.5) * ((y0 - y1) / n), z],
      { turn: [0, i % 2 ? 1.35 : 0.2, 0], big: [1, 1.55, 1] },
      () => c.ring(r, thick, 10, 5),
    );
}
