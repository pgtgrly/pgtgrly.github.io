/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fizz, the penguin of one of the games, drawn and painted like the other two. He belongs to that game and only turns up with it.
import { INK, curve, oval, fill, line, paint } from './ink.js';

const C = {
  coat: '#31566b',
  shade: '#1f3a4d',
  lit: '#6f9aa6',
  shirt: '#fbf1d8',
  shirtShade: '#d8c8a8',
  beak: '#f0913a',
  beakShade: '#c4622c',
  eye: '#1c1a22',
  cheek: '#f3a98a',
};
const RATE = 1 / 12;

/** pose: { flaps: [near, far] in radians, hop, look, blink, seed } */
export const drawFizz = (g, p) => {
  const w = 0.026;
  const s = p.seed;
  g.save();
  g.translate(0, p.hop);
  for (const x of [-0.09, 0.1])
    paint(
      g,
      curve([
        [x - 0.09, 0],
        [x + 0.1, -0.005],
        [x + 0.08, 0.05],
        [x - 0.05, 0.06],
      ]),
      { base: C.beak, shade: [C.beakShade, 0, 0.02], w, seed: s + x },
    );
  const wing = (x, turn, far) => {
    const [c, q] = [Math.cos(turn), Math.sin(turn)];
    const at = ([u, v]) => [x + (u * c - v * q) * (far ? 1 : -1), 0.46 + u * q + v * c];
    paint(
      g,
      curve(
        [
          [-0.02, 0.05],
          [0.07, 0.03],
          [0.1, -0.12],
          [0.06, -0.26],
          [0.0, -0.2],
          [-0.04, -0.06],
        ].map(at),
      ),
      { base: far ? C.shade : C.coat, lit: far ? null : [C.lit, 0.012, -0.02], w, seed: s + 3 },
    );
  };
  wing(0.2, p.flaps[1], true);
  const body = curve([
    [-0.2, 0.05],
    [0, 0.02],
    [0.21, 0.05],
    [0.27, 0.28],
    [0.22, 0.55],
    [0.17, 0.76],
    [0, 0.86],
    [-0.17, 0.77],
    [-0.23, 0.55],
    [-0.27, 0.28],
  ]);
  paint(g, body, {
    base: C.coat,
    shade: [C.shade, 0.05, 0.03],
    lit: [C.lit, 0.03, -0.035],
    w: w * 1.05,
    seed: s + 5,
    more: () => {
      const x = 0.05 + p.look * 0.03;
      const shirt = curve([
        [x - 0.17, 0.02],
        [x + 0.17, 0.02],
        [x + 0.21, 0.28],
        [x + 0.15, 0.5],
        [x + 0.16, 0.66],
        [x + 0.08, 0.74],
        [x, 0.68],
        [x - 0.09, 0.74],
        [x - 0.15, 0.65],
        [x - 0.15, 0.5],
        [x - 0.2, 0.28],
      ]);
      fill(g, shirt, C.shirtShade);
      fill(
        g,
        shirt.map(([a, b]) => [a + 0.018, b + 0.015]),
        C.shirt,
      );
      fill(g, oval(x + 0.15, 0.55, 0.04, 0.026), C.cheek);
      fill(g, oval(x - 0.12, 0.55, 0.035, 0.024), C.cheek);
    },
  });
  const x = 0.06 + p.look * 0.045;
  for (const k of [-1, 1]) {
    if (p.blink)
      line(
        g,
        [
          [x + k * 0.075 - 0.025, 0.63],
          [x + k * 0.075 + 0.025, 0.63],
        ],
        0.02,
        { colour: INK },
      );
    else {
      fill(g, oval(x + k * 0.075, 0.63, 0.026, 0.038), C.eye);
      fill(g, oval(x + k * 0.075 + 0.008, 0.645, 0.009, 0.012), '#fff');
    }
  }
  paint(
    g,
    curve([
      [x - 0.06, 0.57],
      [x, 0.6],
      [x + 0.07, 0.575],
      [x + 0.03, 0.5],
      [x - 0.01, 0.485],
    ]),
    { base: C.beak, shade: [C.beakShade, 0, 0.03], w: w * 0.8, seed: s + 8 },
  );
  wing(-0.19, p.flaps[0], false);
  g.restore();
};

export class FizzActor {
  constructor() {
    this.b = { x: 0, y: 0, face: -1 };
    this.age = 0;
    this.clock = 1;
    this.joy = 0; // seconds left of jumping about
    this.pose = null;
    this.seed = 0;
  }

  step(dt) {
    this.age += dt;
    this.joy = Math.max(0, this.joy - dt);
    this.clock += dt;
    if (this.pose && this.clock < RATE / (this.joy ? 2 : 1)) return;
    this.clock = 0;
    this.seed = (this.seed + 1) % 3;
    const beat = this.age * (this.joy ? 13 : 2.1);
    const up = this.joy ? 1.9 + 0.5 * Math.sin(beat) : 0.12 + 0.08 * Math.sin(beat);
    this.pose = {
      flaps: [up, up * 0.9 + 0.1],
      hop: this.joy ? Math.abs(Math.sin(beat / 2)) * 0.16 : 0.004 * Math.sin(beat),
      look: Math.sin(this.age * 0.6) > 0.3 ? 1 : 0.2,
      blink: this.age % 3.4 < 0.12,
      seed: this.seed,
    };
  }
}
