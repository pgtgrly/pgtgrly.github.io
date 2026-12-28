/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things on the table that are more than posts and rubber: the bomb, the ramps with their cities, the lantern, the hole and the plate that whirls.
import { hue } from './figures.js';

import { rounded } from './mesh.js';
import { BOMB, LANTERN, RAMP, SAUCER, SPINNER, ramps, wires } from './table.js';

const { PI, cos, hypot, sin } = Math;
const QUARTER = PI / 2;

export function bomb(m, S, PART) {
  const { x, z } = BOMB;
  m.as(S.steel).at(x, 0, z);
  m.turn(
    [
      [0.92, 0],
      [0.92, 0.06],
      [0.62, 0.12],
      [0.5, 0.3],
      [0.5, 0.42],
    ],
    36,
  );
  // its part turns about the middle of the ball, so it can lean and shake
  const part = PART.bomb;
  m.as(S.bomb, { part }).at();
  m.blob([0, 0, 0], [BOMB.r, BOMB.r, BOMB.r], { seg: 56 });
  m.turn(
    [
      [0.46, 1.16],
      [0.46, 1.5],
      [0.46, 1.5],
      [0.4, 1.56],
      [0.4, 1.56],
      [0.13, 1.56],
    ],
    32,
  );
  m.as(S.white, { part });
  const fuse = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    return [0.62 * t * t, 1.5 + 0.62 * sin(t * 1.9), -0.12 * t];
  });
  m.wire(fuse, 0.07, { sides: 8 });
  // the spark: six arms
  m.as(S.spark, { part }).at();
  const [sx, sy, sz] = fuse.at(-1);
  const star = Array.from({ length: 24 }, (_, i) => {
    const r = i % 4 < 2 ? 0.52 : 0.17;
    const a = ((Math.floor(i / 2) * 2 + (i % 2 ? 0.62 : -0.62) * (i % 4 < 2 ? 0.45 : 1) + 0.5) * PI) / 12;
    return [sx + cos(a) * r, sz + sin(a) * r];
  });
  m.sheet(star, sy, sy + 0.14, 0.03);

  // Its interchangeable target. A turned brass rim, eight lamps and
  // a translucent insert that uses the very same print as the lantern.
  const plate = { part: PART.medallion };
  m.as(S.brass, plate).at();
  m.turn(
    [
      [0, -0.23],
      [1.22, -0.23],
      [1.31, -0.18],
      [1.35, -0.11],
      [1.35, 0.09],
      [1.31, 0.16],
      [1.2, 0.22],
      [1.1, 0.22],
      [1.07, 0.16],
    ],
    48,
  );
  m.as(S.medallion, plate);
  m.turn(
    [
      [1.09, 0.16],
      [0.99, 0.19],
      [0.7, 0.21],
      [0.32, 0.22],
      [0, 0.22],
    ],
    48,
  );
  m.as(S.bulb, plate);
  for (let j = 0; j < 8; j++) {
    const t = (PI * j) / 4;
    m.blob([1.21 * cos(t), 0.216, 1.21 * sin(t)], [0.053, 0.046, 0.053], { seg: 8 });
  }
}

export function talks(m, S) {
  const { wide, near, top, back, high } = RAMP;
  const long = hypot(near - top, high);
  const lean = Math.atan2(high, near - top);
  ramps.forEach(({ x }, i) => {
    // the slope, and the flat piece at its top
    m.as(S.card, { extra: 3 + i }).at(x, 0, near, 0, 1, lean);
    m.block(-wide / 2 + 0.05, wide / 2 - 0.05, -0.05, 0.03, -long, 0, 0.012);
    m.at();
    m.block(x - wide / 2 - 0.05, x + wide / 2 + 0.05, high - 0.06, high + 0.02, back, top + 0.02, 0.012);
    // the city: a printed sheet that stands behind it
    m.as(S.card, { extra: i }).at(x, high + 0.42, back + 0.2, 0, 1, QUARTER - 0.12);
    m.sheet(rounded(wide - 0.08, 2.15, 0.5), 0, 0.07, 0.012);
  });
  // the sides between them
  const side = [
    [near + 0.12, 0],
    [near + 0.12, 0.42],
    [top, high + 0.42],
    [back, high + 0.42],
    [back, 0],
  ].map(([z, y]) => [-z, -y]);
  [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => {
    m.as(S.toy, hue(['red', 'mustard', 'teal', 'navy'][i])).at(
      ramps[1].x + k * 1.6 - 0.04,
      0,
      0,
      QUARTER,
      1,
      QUARTER,
    );
    m.sheet(side, 0, 0.08, 0.02);
  });
  // steel flaps where a ball goes up
  for (const { x } of ramps) {
    m.as(S.steel).at(x, 0.0, near + 0.32, 0, 1, 0.09);
    m.block(-wide / 2 + 0.08, wide / 2 - 0.08, 0, 0.02, -0.4, 0, 0.004);
  }
}

// two wires with hoops under them
export function rail(m, S) {
  const way = wires.map((p, i) => {
    const [a, b] = [wires[Math.max(0, i - 1)], wires[Math.min(wires.length - 1, i + 1)]];
    const l = hypot(b[0] - a[0], b[2] - a[2]);
    return [(b[2] - a[2]) / l, -(b[0] - a[0]) / l];
  });
  m.as(S.chrome).at();
  for (const s of [-1, 1])
    m.wire(
      wires.map(([x, y, z], i) => [x + way[i][0] * 0.4 * s, y - 0.36, z + way[i][1] * 0.4 * s]),
      0.055,
      { sides: 8 },
    );
  for (const i of [2, 4, 5, 7, 9]) {
    const [x, y, z] = wires[i];
    const [wx, wz] = way[i];
    const hoop = Array.from({ length: 13 }, (_, k) => {
      const a = (k / 12) * PI;
      return [x + wx * cos(a) * 0.46, y - 0.36 - sin(a) * 0.36, z + wz * cos(a) * 0.46];
    });
    m.wire(hoop, 0.045, { sides: 8 });
  }
  for (const i of [4, 6]) {
    const [x, y, z] = wires[i];
    m.wire(
      [
        [x, 0, z],
        [x, y - 0.72, z],
      ],
      0.05,
      { sides: 8 },
    );
  }
}

// a sheet that is narrower at the top
const taper = (low, high, tall) => [
  [low / 2, 0],
  [-low / 2, 0],
  [-high / 2, -tall],
  [high / 2, -tall],
];
// n sides, at least three; the sheet on each side is lit from inside
export function lantern(m, S, PART, n) {
  const { x, z } = LANTERN;
  m.as(S.steel).at(x, 0, z);
  m.turn(
    [
      [0.34, 0],
      [0.34, 0.05],
      [0.14, 0.12],
      [0.12, 1.3],
    ],
    20,
  );
  const part = PART.lantern;
  const r = 0.86 / Math.tan(PI / n);
  const [lean, tall] = [0.24, 1.62]; // its sides look up a little, so the top is narrower
  const up = tall * cos(lean);
  const less = tall * sin(lean);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2;
    m.as(S.card, { part, extra: 8 + i }).at(sin(a) * r, 0.02, cos(a) * r, a, 1, QUARTER - lean);
    m.sheet(taper(1.62, 1.62 - 2 * less * Math.tan(PI / n), tall), 0, 0.05, 0.01);
  }
  const lid = (r, grow) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.5) / n) * PI * 2;
      const l = (r + grow) / cos(PI / n);
      return [sin(a) * l, cos(a) * l];
    });
  m.as(S.toy, { part, ...hue('red') }).at();
  m.sheet(lid(r, 0.14), -0.1, 0.03, 0.03);
  m.sheet(lid(r - less, 0.1), up, up + 0.12, 0.04);
  m.as(S.chrome, { part });
  m.turn(
    [
      [0.2, up + 0.12],
      [0.2, up + 0.2],
      [0.12, up + 0.26],
      [0, up + 0.29],
    ],
    20,
  );
}

export function saucer(m, S) {
  m.as(S.steel).at(SAUCER.x, 0, SAUCER.z);
  m.turn(
    [
      [SAUCER.r + 0.16, 0],
      [SAUCER.r + 0.14, 0.035],
      [SAUCER.r + 0.02, 0.03],
      [SAUCER.r - 0.04, 0.004],
    ],
    40,
  );
}

export function spinner(m, S, PART) {
  const { x, z, wide } = SPINNER;
  m.as(S.chrome).at();
  for (const s of [-1, 1])
    m.wire(
      [
        [x + (s * wide) / 2, 0, z],
        [x + (s * wide) / 2, 1.05, z],
      ],
      0.045,
      { sides: 8 },
    );
  m.wire(
    [
      [x - wide / 2, 1.05, z],
      [x + wide / 2, 1.05, z],
    ],
    0.03,
    { sides: 6 },
  );
  m.as(S.toy, { part: PART.spinner, ...hue('red') }).at();
  m.block(-wide / 2 + 0.1, wide / 2 - 0.1, -0.42, 0.42, -0.025, 0.025, 0.012);
}
