/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What people built here: the mill with its wheel, the bridge, and what other buildings are made of.
import { dice, mix } from './chance.js';
import { BODY, BROAD, GROWS, HUSH, LINE, SWELL, TAPER, pigment } from './brush.js';

const THATCH = pigment('#a3763c');
const WOOD = pigment('#5d4636');
const WATER = pigment('#2f6592');
const PLANK = pigment('#c99a62');

export const ROOF = 4;
export const WALL = 5;
export const DOOR = 6;
export const PAPER = 7;
export const SLATE = 8;

// places measured from the middle of a floor: x along its front, y up, z out of its front
export const from = (at, turn) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return (x, y, z, press = 1) => [at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c, press];
};

// one flat piece, as a solid the wash can fill: four corners, a kind and a number of its own
export function panel(s, [a, b, c, d], kind, id, shade, foot) {
  const first = s.out.length / 11;
  for (const [p, t, u] of [
    [a, 0, 0],
    [b, 0, 1],
    [c, 1, 1],
    [d, 1, 0],
  ])
    s.out.push(...p, t, shade + u * 0.15, u, id, kind, 9, foot[0], foot[2]);
  s.index.push(first, first + 1, first + 2, first, first + 2, first + 3);
}

// a thatched mill. at: the middle of its floor. w along the ridge, d across it, h up to the eaves; turn: which way the ridge points
export function mill(pad, solid, { at, w, d, h, turn, seed }) {
  const roll = dice(seed);
  const P = from(at, turn);
  const o = { at: [at[0], at[2]], asleep: 0.75 };
  const line = (list, more) =>
    pad.put(list, {
      ...o,
      w: h * 0.022,
      tone: 1.2,
      load: 1,
      kind: LINE,
      seed: roll(),
      turn: roll.in(0.1, 0.6),
      ...more,
    });
  const [W, D, over, up] = [w / 2, d / 2, 0.42 * h, h * 1.75];
  const p3 = (...a) => P(...a).slice(0, 3);
  // walls that face us, then the roof with its thick edge
  panel(solid, [p3(-W, h, D), p3(W, h, D), p3(W, 0, D), p3(-W, 0, D)], WALL, 0.61, 0.2, at);
  panel(solid, [p3(W, h, D), p3(W, h, -D), p3(W, 0, -D), p3(W, 0, D)], WALL, 0.63, 0.8, at);
  panel(solid, [p3(-W, h, -D), p3(-W, h, D), p3(-W, 0, D), p3(-W, 0, -D)], WALL, 0.63, 0.1, at);
  const eave = (x, z) => p3(x * (W + over), h * 0.86, z * (D + over));
  const ridge = (x) => p3(x * W * 0.72, up, 0);
  panel(solid, [ridge(-1), ridge(1), eave(1, 1), eave(-1, 1)], ROOF, 0.71, 0.2, at);
  panel(solid, [ridge(1), ridge(1), eave(1, -1), eave(1, 1)], ROOF, 0.74, 0.8, at);
  panel(solid, [ridge(-1), ridge(-1), eave(-1, 1), eave(-1, -1)], ROOF, 0.77, 0.0, at);
  panel(solid, [ridge(1), ridge(-1), eave(-1, -1), eave(1, -1)], ROOF, 0.79, 0.5, at);
  panel(
    solid,
    [
      p3(-W * 0.5, h * 0.72, D * 1.01),
      p3(-W * 0.05, h * 0.72, D * 1.01),
      p3(-W * 0.05, 0, D * 1.01),
      p3(-W * 0.5, 0, D * 1.01),
    ],
    DOOR,
    0.67,
    0.5,
    at,
  );

  // straw: the side of a dry brush pulled down from the ridge, over and over, and hair by hair at the edge
  const slope = (u, v, z) => {
    const x = mix(-0.72 * W, 0.72 * W, u) * mix(1, (W + over) / (0.72 * W), v);
    return P(x, mix(up, h * 0.86, v) - Math.sin(v * 3.14) * h * 0.1, z * (D + over) * v);
  };
  const side = (u, v, x) =>
    P(
      x * mix(0.72 * W, W + over, v),
      mix(up, h * 0.86, v) - Math.sin(v * 3.14) * h * 0.1,
      mix(-1, 1, u) * (D + over) * v,
    );
  const pull = (f, n, more) => {
    for (let i = 0; i < n; i++) {
      const u = (i + roll.in(0.1, 0.9)) / n;
      const v0 = roll.in(0.02, 0.35);
      const v1 = roll.in(0.75, 1.03);
      line(
        [0, 0.33, 0.66, 1].map((t) => f(u + roll.in(-0.01, 0.01), mix(v0, v1, t))),
        {
          w: h * roll.in(0.03, 0.085),
          kind: BROAD,
          tone: roll.in(0.35, 0.8),
          load: roll.in(0.45, 0.72),
          dye: roll() < 0.6 ? THATCH : undefined,
          asleep: roll() < 0.45 ? 0.5 : 0,
          ...more,
        },
      );
      line([f(u, roll.in(0.3, 0.7)), f(u + 0.01, 1.05)], {
        w: h * 0.012,
        kind: TAPER,
        asleep: roll() < 0.4 ? 0.5 : 0,
      });
    }
  };
  pull((u, v) => slope(u, v, 1), 22);
  pull((u, v) => side(u, v, 1), 12, { tone: 0.8 });
  for (let i = 0; i < 60; i++) {
    const u = roll();
    const f = i % 3 ? (v) => slope(u, v, 1) : (v) => side(u, v, 1);
    const [a, b] = [f(0.96), f(1.02)];
    line([a, [b[0] + roll.in(-0.05, 0.05), b[1] - h * roll.in(0.06, 0.16), b[2], 1]], {
      w: h * 0.014,
      kind: TAPER,
      short: true,
      asleep: roll() < 0.5 ? 0.7 : 0,
      dye: i % 2 ? THATCH : undefined,
    });
  }
  line([slope(-0.03, 0, 1), slope(0.5, -0.01, 1), slope(1.03, 0, 1)], {
    w: h * 0.085,
    kind: BROAD,
    tone: 1.35,
    load: 0.95,
    dip: 0.3,
  });
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const [a, b] = [slope(u, -0.05, 1), slope(u + 0.02, 0.12, 1)];
    line([[a[0], a[1] + h * 0.08, a[2], 1], b], { w: h * 0.03, kind: LINE, tone: 1.3 });
  }
  line([slope(0, 0, 1), slope(0, 0.5, 1), slope(0, 1.02, 1)], { w: h * 0.034, tone: 1.3 });
  line([slope(1, 0, 1), slope(1, 0.5, 1), slope(1, 1.02, 1)], { w: h * 0.04, tone: 1.3 });
  line([slope(0, 1, 1), slope(0.5, 1.03, 1), slope(1, 1, 1)], { w: h * 0.04, tone: 1.3, load: 1.1 });
  line([side(0, 1, 1), side(0.5, 1.03, 1), side(1, 1, 1)], { w: h * 0.036, tone: 1.3 });
  line([side(0, 0, 1), side(0, 0.5, 1), side(0, 1.02, 1)], { w: h * 0.03, tone: 1.2 });
  // posts and boards
  for (const [x, z] of [
    [-W, D],
    [-W * 0.5, D],
    [-W * 0.05, D],
    [W * 0.5, D],
    [W, D],
    [W, 0],
    [W, -D],
  ])
    line([P(x, h * 0.95, z), P(x, h * 0.5, z), P(x, -0.1, z)], { w: h * 0.026, tone: 1.3 });
  for (const y of [0.02, 0.45, 0.8]) {
    line([P(-W, h * y, D), P(0, h * y, D), P(W, h * y, D)], { w: h * 0.014, load: 0.85 });
    line([P(W, h * y, D), P(W, h * y, -D)], { w: h * 0.014, load: 0.85 });
  }
  for (let i = 1; i < 6; i++)
    line([P(mix(W * 0.55, W * 0.95, i / 6), h * 0.78, D), P(mix(W * 0.55, W * 0.95, i / 6), h * 0.48, D)], {
      w: h * 0.009,
      short: true,
      asleep: 0.3,
    });
}

// the mill's wheel, on the side where the water is. angle: how far it has turned; runs: how fast it goes, 0 to 1
export function wheel(pad, { at, w, h, turn }, angle, runs) {
  const roll = dice(9);
  const P = from(at, turn);
  const [x0, y0] = [w / 2 + 0.26 * h, h * 0.42];
  const R = h * 0.78;
  const deep = 0.3 * h;
  const spin = (r, a, x, press) => P(x0 + x, y0 + Math.sin(a) * r, Math.cos(a) * r, press);
  const line = (places, more) =>
    pad.put(places, { at: [at[0], at[2]], tone: 1.35, load: 1.05, asleep: 0.8, seed: roll(), ...more });
  for (const x of [0, deep])
    for (const r of [R, R * 0.8])
      for (const start of [0.2, 3.3])
        line(
          Array.from({ length: 8 }, (_, i) => spin(r, angle + start + i * 0.47, x, roll.in(0.75, 1.2))),
          { w: h * (x ? 0.032 : 0.022) },
        );
  for (let i = 0; i < 12; i++) {
    const a = angle + (i / 12) * 6.2832;
    line([spin(R * 1.08, a, -0.02 * h), spin(R * 1.08, a, deep * 1.1)], {
      w: h * 0.042,
      short: true,
      dye: WOOD,
    });
    line([spin(R * 0.8, a, deep), spin(R * 1.1, a, deep)], { w: h * 0.022, short: true });
    if (i % 3 === 0) line([spin(0, a, deep), spin(R, a, deep)], { w: h * 0.03, short: true });
  }
  if (runs < 0.05) return;
  // water leaps off the paddles as they come up
  for (let i = 0; i < 16; i++) {
    const k = (angle * 1.4 + i * 0.377) % 1;
    const a = -0.5 - roll.in(0, 0.9);
    const out = 0.25 + k * 1.1 * runs;
    const p = spin(R * 1.05, a, roll.in(0, deep));
    const q = [
      p[0] + roll.in(-0.6, 0.6) * out,
      p[1] + (1.7 * k - 2.6 * k * k) * runs * 1.3,
      p[2] + out * roll.in(0.3, 1),
    ];
    pad.put([p, [(p[0] + q[0]) / 2, Math.max(p[1], q[1]) + 0.25, (p[2] + q[2]) / 2, 1], [...q, 0.7]], {
      at: [at[0], at[2]],
      w: h * 0.022,
      kind: SWELL,
      dye: WATER,
      flags: GROWS,
      tone: 1.1 * (1 - k * 0.5),
      load: 0.95,
      short: true,
      seed: roll(),
    });
  }
}

// the board that shuts the ditch, between two posts. open: how far it is up, 0 to 1
export function gate(pad, at, open) {
  const line = (places, more) =>
    pad.put(
      places.map(([x, y, z]) => [at[0] + x, at[1] + y, at[2] + z]),
      { at: [at[0], at[2]], w: 0.09, tone: 1.5, load: 1.1, asleep: 0.9, short: true, seed: 0.3, ...more },
    );
  for (const s of [-1, 1])
    line(
      [
        [s * 0.95, 2.5, 0],
        [s * 0.98, -0.4, 0],
      ],
      { w: 0.13, kind: BROAD, dye: WOOD, seed: 0.5 + s * 0.2 },
    );
  line(
    [
      [-1.3, 2.35, 0],
      [1.3, 2.4, 0],
    ],
    { w: 0.12, kind: BROAD, dye: WOOD },
  );
  const y = 0.3 + open * 1.1;
  line(
    [
      [0, y + 0.45, 0.05],
      [0, y - 0.45, 0.05],
    ],
    { w: 0.75, flags: BODY | HUSH, dye: PLANK, load: 1.6, id: 33 },
  );
  for (const k of [-0.45, 0, 0.42])
    line(
      [
        [-0.76, y + k, 0.1],
        [0.78, y + k + 0.03, 0.1],
      ],
      { w: 0.06, seed: 0.4 + k },
    );
  line(
    [
      [0, y + 0.4, 0.1],
      [0, 2.4, 0.1],
    ],
    { w: 0.05 },
  );
}

// a low arch of planks from bank to bank
export function bridge(pad, solid, { from, to, wide = 1.3, arch = 1.1, seed = 3 }) {
  const roll = dice(seed);
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const l = Math.hypot(dx, dz);
  const [nx, nz] = [-dz / l, dx / l];
  const at = [(from[0] + to[0]) / 2, (from[2] + to[2]) / 2];
  const P = (t, off, up = 0) => [
    mix(from[0], to[0], t) + nx * off,
    mix(from[1], to[1], t) + Math.sin(Math.PI * t) * arch + up,
    mix(from[2], to[2], t) + nz * off,
    1,
  ];
  const o = { at, asleep: 0.7 };
  const run = (off, up, more) =>
    pad.put(
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const p = P(-0.03 + (i / 7) * 1.06, off, up);
        p[3] = roll.in(0.7, 1.2);
        return p;
      }),
      { ...o, w: 0.07, tone: 1.3, load: 1.05, seed: roll(), turn: 0.3, ...more },
    );
  const n = 15;
  for (let i = 0; i < n; i++) {
    const p = (t, off, up) => P(t, off, up).slice(0, 3);
    panel(
      solid,
      [p(i / n, -wide), p((i + 1) / n, -wide), p((i + 1) / n, wide), p(i / n, wide)],
      ROOF,
      0.52 + (i % 2) * 0.02,
      0.2,
      [at[0], 0, at[1]],
    );
    pad.put([P(i / n, -wide), P(i / n, wide)], {
      ...o,
      w: 0.03,
      load: 0.9,
      short: true,
      seed: roll(),
      turn: 0.2 + (0.6 * i) / n,
      asleep: i % 3 ? 0.2 : 0.6,
    });
  }
  for (const s of [-1, 1]) {
    run(s * wide, 0, { w: 0.11 });
    run(s * wide, -0.22, { w: 0.05 });
    run(s * wide, 0.95, { w: 0.075 });
    for (const t of [0.02, 0.26, 0.5, 0.74, 0.98])
      pad.put([P(t, s * wide, 1.12), P(t, s * wide, -0.25)], {
        ...o,
        w: 0.085,
        tone: 1.35,
        load: 1.1,
        short: true,
        seed: roll(),
        turn: 0.4,
      });
  }
}
