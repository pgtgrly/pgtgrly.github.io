/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What moves in the air: the sun, birds, falling petals, a gust, rain, and kites. All of it is drawn again for every picture.
import { BODY, BROAD, DAB, DISC, FACES, HUSH, LINE, SWELL, TAPER, pigment } from './brush.js';
import { clamp, dice, mix, smooth } from './chance.js';
import { AWAKE } from './wake.js';

const GOLD = pigment('#efb94c');
const DAWN = pigment('#ef9a66');
const PETAL = pigment('#ee9a8c');
const RAIN = pigment('#55708a');
const always = { at: AWAKE }; // these strokes never sleep

export class Air {
  constructor({ sun, tree, wide: broad }) {
    this.sun = { x: sun[0], y: sun[1], r: sun[2], up: 0, want: 0, age: 0 };
    this.tree = tree;
    this.gust = null;
    this.rain = 0;
    this.wet = 0;
    this.petals = [];
    this.roll = dice(77);
    this.kites = broad
      ? [
          [-6, 58, 60, '#d5644a'],
          [-36, 43, 66, '#2d6fa3'],
        ]
      : [
          [-9, 58, 60, '#d5644a'],
          [-20, 52, 66, '#2d6fa3'],
        ];
  }
  // a ring in the sky: the sun comes out where it was drawn
  shine(at = null) {
    if (at) Object.assign(this.sun, { x: at[0], y: at[1], r: clamp(at[2], 5, 13), up: 0, age: 0 });
    this.sun.want = 1;
  }
  // a gust starts here and rolls outwards
  blow([x, z], strong = 1) {
    this.gust = { x, z, r: 0, strong };
    for (let i = 0; i < 46 * strong; i++) this.shed(true);
  }
  pour(secs = 6) {
    this.rain = secs;
  }
  shed(blown) {
    if (this.petals.length > 110) return;
    const { roll, tree } = this;
    const from = roll.pick(tree.touch).p;
    this.petals.push({
      p: [from[0] + roll.in(-1, 1), from[1] + roll.in(-1, 1), from[2] + roll.in(-1, 2)],
      v: blown
        ? [roll.in(-9, -3), roll.in(-0.5, 4), roll.in(-3, 5)]
        : [roll.in(-1.2, -0.3), 0, roll.in(-0.2, 0.6)],
      age: 0,
      life: roll.in(5, 10),
      turn: roll.in(0, 6),
      size: roll.in(0.16, 0.3),
      seed: roll(),
    });
  }
  // gust as the brush wants it: where it began, how far it has come, how strong it still is
  get wind() {
    const g = this.gust;
    return g ? [g.x, g.z, g.r, 0.75 * g.strong * (1 - smooth(45, 95, g.r))] : [0, 0, 0, 0];
  }
  tick(dt, t, { life, floor }) {
    const { sun } = this;
    sun.up += (sun.want - sun.up) * (1 - Math.exp(-dt * 1.1));
    if (this.gust && (this.gust.r += dt * 26) > 95) this.gust = null;
    this.rain = Math.max(0, this.rain - dt);
    this.wet += (clamp(this.rain) - this.wet) * (1 - Math.exp(-dt * 2));
    if (life > 0.4 && this.roll() < dt * 2.4) this.shed(false);
    for (const p of this.petals) {
      p.age += dt;
      const down = floor(p.p[0], p.p[2]) + 0.1;
      if (p.p[1] > down) {
        p.v[0] += (-0.8 + Math.sin(t * 1.3 + p.turn) * 1.6 - p.v[0]) * dt * 0.7;
        p.v[1] += (-1.15 + Math.sin(t * 2.1 + p.turn * 3) * 0.6 - p.v[1]) * dt * 1.4;
        for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt;
        p.turn += dt * 2;
      } else p.p[1] = down;
    }
    this.petals = this.petals.filter((p) => p.age < p.life);
  }
  // hands: where the strings of the kites are held
  draw(pad, view, t, u, hands) {
    this.drawSun(pad, view);
    if (this.sun.up > 0.5) this.birds(pad, view, t);
    for (const p of this.petals) {
      const s = p.size * (1 - smooth(p.life - 1, p.life, p.age));
      const [c, n] = [Math.cos(p.turn), Math.sin(p.turn * 1.3)];
      pad.put(
        [
          [-s * c, -s * n * 0.6, 0],
          [s * c, s * n * 0.6, 0],
        ],
        {
          pivot: p.p,
          ...always,
          flags: FACES,
          w: s * 0.62,
          kind: DAB,
          dye: PETAL,
          tone: 0.95,
          load: 1.5,
          short: true,
          seed: p.seed,
        },
      );
    }
    if (this.gust) this.drawGust(pad);
    if (this.wet > 0.03) this.drawRain(pad, view, t);
    if (u > 4.3) this.drawKites(pad, t, hands);
  }
  // a ring in one breath, pale gold inside it, far away behind the mountains
  drawSun(pad, view) {
    const { up } = this.sun;
    if (up < 0.02) return;
    const low = view.dawn ?? 0; // at the end it is seen rising again, bigger and redder
    const [x, y, r] = [this.sun.x, this.sun.y - low * 4, this.sun.r * (1 + 0.55 * low)];
    const pivot = [x, y, -222];
    const o = { pivot, ...always, seed: 0.42 };
    const grown = Math.min(1, up * 1.6);
    const glow = smooth(0.35, 1, up);
    pad.put(
      [
        [-r * 0.8, 0.2, 0],
        [r * 0.9, -0.3, 0],
      ],
      {
        ...o,
        w: r * 0.84 * (0.6 + 0.4 * glow),
        kind: DISC,
        flags: BODY | HUSH | FACES,
        dye: GOLD.map((v, i) => mix(v, DAWN[i], low)),
        tone: 0.8 * glow,
        load: 1.4,
        id: 250,
      },
    );
    const ring = Array.from({ length: 8 }, (_, i) => {
      const a = 2.2 - (6 * grown * i) / 7;
      return [Math.cos(a) * r, Math.sin(a) * r, 1, [1.3, 1.1, 0.9, 0.8, 0.8, 0.75, 0.7, 0.5][i]];
    });
    pad.put(ring, { ...o, flags: FACES, w: r * 0.094, kind: BROAD, tone: 1.6, load: 0.9, dip: 0.4 });
  }
  birds(pad, view, t) {
    const roll = dice(31);
    const { x, y } = this.sun;
    for (let i = 0; i < 6; i++) {
      const place = [
        x + 42 + i * 3.2 - ((t * 1.1) % 90) * 0.7,
        y - 6 + Math.sin(i * 1.3) * 2.6 + i * 1.1,
        -212,
      ];
      const s = roll.in(1, 1.7);
      const flap = 0.35 + 0.35 * Math.sin(t * (3.4 + i * 0.3) + i * 2);
      for (const k of [-1, 1])
        pad.put(
          [
            [0, 0, 0],
            [k * s * 0.62, s * flap, 0, 0.8],
            [k * s * 1.5, s * flap * 0.5, 0, 0.3],
          ],
          { pivot: place, ...always, flags: FACES, w: 0.24, kind: TAPER, short: true, seed: roll(), tone: 2 },
        );
    }
  }
  // a gust is drawn as painters draw one: a few long lines that end in a curl
  drawGust(pad) {
    const { x, z, r, strong } = this.gust;
    const roll = dice(5);
    const left = 1 - smooth(40, 90, r);
    for (let i = 0; i < 9 * strong; i++) {
      const a = roll.in(0, 6.28);
      const [cx, cz] = [x + Math.cos(a) * r * roll.in(0.7, 1), z + Math.sin(a) * r * roll.in(0.7, 1)];
      const y = roll.in(2, 9);
      const s = roll.in(2.4, 5);
      const line = Array.from({ length: 8 }, (_, k) => {
        const f = k / 7;
        const c = f < 0.55 ? 0 : (f - 0.55) * 12;
        return f < 0.55
          ? [cx - s * (0.55 - f) * 2.4, y + Math.sin(f * 5) * 0.3, cz]
          : [cx + Math.sin(c) * s * 0.3 * (1.25 - f), y + s * 0.3 * (1.25 - f) * (1 - Math.cos(c)), cz];
      });
      pad.put(line, { ...always, w: 0.11, kind: SWELL, tone: 1.1 * left, load: 0.8, seed: roll() });
    }
  }
  drawRain(pad, view, t) {
    const roll = dice(((t * 12) | 0) + 1);
    for (let i = 0; i < 190 * this.wet; i++) {
      const d = roll.in(8, 60);
      const [a, b] = [roll.in(-0.75, 0.75) * d, roll.in(-0.4, 0.5) * d];
      const p = [0, 1, 2].map((k) => view.at[k] - view.back[k] * d + view.right[k] * a + view.up[k] * b);
      const l = d * roll.in(0.04, 0.09);
      pad.put([p, [p[0] - l * 0.24, p[1] - l, p[2]]], {
        ...always,
        w: d * 0.0009,
        kind: SWELL,
        dye: RAIN,
        tone: 1.3,
        load: 0.95,
        short: true,
        seed: roll(),
      });
    }
  }
  drawKites(pad, t, hands) {
    for (const [i, [x, y, z, hue]] of this.kites.entries()) {
      const s = 3.1;
      const [dx, dy] = [Math.sin(t * 0.7 + i * 2) * 1.6, Math.cos(t * 0.9 + i) * 1];
      const lean = 0.25 * Math.sin(t * 0.8 + i);
      const pivot = [x + dx, y + dy, z];
      const P = (a, b, near = 0, press = 1) => [
        (a * Math.cos(lean) - b * Math.sin(lean)) * s,
        (a * Math.sin(lean) + b * Math.cos(lean)) * s,
        near,
        press,
      ];
      const o = { pivot, ...always, load: 1.2, seed: 0.1 + i * 0.3 };
      const dye = pigment(hue);
      pad.put([P(0, 0.75, 0, 0.35), P(0, 0.1, 0, 1), P(0, -0.8, 0, 0.12)], {
        ...o,
        w: s * 0.6,
        kind: BROAD,
        flags: FACES | BODY | HUSH,
        dye,
        load: 1.5,
        id: 180 + i * 9,
      });
      for (const [a, b, w] of [
        [[0, 1], [0.66, 0.2], 0.07],
        [[0.66, 0.2], [0, -1], 0.08],
        [[0, -1], [-0.66, 0.2], 0.05],
        [[-0.66, 0.2], [0, 1], 0.05],
        [[0, 1], [0, -1], 0.03],
        [[-0.66, 0.2], [0.66, 0.2], 0.03],
      ])
        pad.put([P(...a, 0.3), P(...b, 0.3)], { ...o, w: w * s, flags: FACES, tone: 1.5, short: true });
      const tail = Array.from({ length: 8 }, (_, k) =>
        P(Math.sin(t * 2.4 + k * 0.9 + i) * 0.13 * k * 0.5, -1 - k * 0.3, 0.2, 1),
      );
      pad.put(tail, { ...o, w: 0.06 * s, flags: FACES, kind: LINE, dye, tone: 1.3 });
      const h = hands[i];
      const down = Array.from({ length: 8 }, (_, k) => [
        mix(pivot[0], h[0], k / 7),
        mix(pivot[1], h[1], k / 7) - Math.sin((k / 7) * 3.14) * 3,
        mix(z, h[2], k / 7),
      ]);
      pad.put(down, { ...always, w: 0.035, kind: LINE, tone: 1, load: 0.9 });
    }
  }
}
