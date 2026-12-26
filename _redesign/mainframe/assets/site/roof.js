/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The roof, above the smoke, a little before sunrise: an aerial and one dish for every talk. The dish of the talk you point at turns up to the sky and sends. Fetch watches the light come.
import { smooth } from './kit/shape.js';
import { ROOF, block } from './city.js';
import { lights } from './solid.js';
import { GLOW, PAINT, bench, sag } from './build.js';
import { Fetch } from './crew.js';
import { place, reach, times } from './joints.js';

const STOP = 2;
const [X, Z] = block(ROOF.side, ROOF.i, ROOF.j);
const TOP = ROOF.high;
const DISHES = [
  { at: [1.4, 0, 0.5], size: 5.2, high: 5.2, rest: [0.95, -0.75], hue: GLOW.orange },
  { at: [10.6, 0, -6.5], size: 4.3, high: 7.4, rest: [0.75, -0.2], hue: GLOW.cyan },
  { at: [17.4, 0, 2.5], size: 3.6, high: 4.6, rest: [0.85, 0.7], hue: GLOW.green },
];
const EACH = 20; // how many moving parts a dish has, with its beam
const HOUSE = { low: 9.2, high: 30, at: -0.21, step: 0.05 }; // the little house: its height in metres, where its edge is in the window when it is low, and how much one metre more is

export class Roof {
  constructor({ model, play, at, count }) {
    this.play = play;
    this.talks = at.filter((p) => p.of.kind === 'talk');
    this.items = [...document.querySelectorAll('[data-dish]')];
    this.t = 0;
    this.on = -1;
    this.dishes = Array.from({ length: count }, (_, i) => {
      const d = standing(i);
      return { ...d, aim: [...d.rest], up: 0 };
    });
    this.fixed = this.build();
    this.light = lights(this.lamps(), this.shades());
    this.words = this.items[0]?.closest('.words');
    this.measure(true);
    this.group = model(this.fixed.length + this.house.length + count * EACH, this.light);
    this.dog = new Fetch(2.5, [0, 0, 0, 0]);
    this.dog.at = [X + 16, TOP, Z + 13];
    this.dog.face = Math.PI * 0.8;
    this.pack = model(70, lights(this.lamps(), []));
    this.items.forEach((li, i) => {
      li.addEventListener('pointerenter', () => this.tune(i));
      li.addEventListener('focusin', () => this.tune(i));
      li.addEventListener('pointerleave', () => this.tune(-1));
      li.addEventListener('focusout', () => this.tune(-1));
    });
  }
  tune(i) {
    if (i === this.on) return;
    this.on = i;
    if (i >= 0) this.play('dish', { pitch: [1, 1.26, 1.5][i % 3], pan: (i - 1) * 0.5 });
  }
  // the talks are read against the wall of the house with the stairs, so it is as high as the list is long
  measure(two) {
    const list = two || !this.words ? -1 : 1 - (2 * this.words.offsetTop) / innerHeight;
    const high = Math.min(HOUSE.high, HOUSE.low + Math.max(0, (list + 0.07 - HOUSE.at) / HOUSE.step));
    const b = bench([X, TOP, Z], 0);
    b.box([-10.6, high / 2, 17.4], [11, high / 2, 3.4], [0.02, 0.014, 0.034], { round: 0.12, rough: 0.8 });
    b.box([-10.6, high + 0.15, 17.4], [11.4, 0.2, 3.8], PAINT.night, { round: 0.08 });
    for (const [x, h] of [
      [-19, 1.5],
      [-16.6, 0.9],
    ])
      b.can([x, high + 0.3 + h, 16.6], [0.5, h, 0.5], PAINT.night, { rough: 0.6 });
    this.house = b.parts;
    this.light.uBoxC[1] = TOP + high / 2;
    this.light.uBoxH[1] = high / 2;
  }
  lamps() {
    return [
      // the sky where the sun will be, and the violet night behind us
      { at: [X + 60, TOP + 16, Z - 120], u: [90, 0, 0], v: [0, 17, 0], hue: [2.7, 0.95, 0.5] },
      { at: [X - 40, TOP + 60, Z + 80], u: [60, 0, 0], v: [0, 20, 30], hue: [0.1, 0.07, 0.34], both: true },
      {
        at: [X + 0.7, TOP + 3.2, Z + 17.6],
        u: [0, 0, 1.1],
        v: [0, 1.6, 0],
        hue: [2.6, 1.35, 0.5],
        both: true,
      },
    ];
  }
  shades() {
    return [
      { at: [X - 10.6, TOP + 4.6, Z + 17.4], half: [11, 4.6, 3.4] }, // the house; measure() sets its height
      { at: [X, TOP - 0.7, Z], half: [22, 0.7, 22] },
      ...[
        [0, 21.6, 22, 0.4],
        [0, -21.6, 22, 0.4],
        [21.6, 0, 0.4, 22],
        [-21.6, 0, 0.4, 22],
      ].map(([x, z, w, d]) => ({ at: [X + x, TOP + 0.8, Z + z], half: [w, 0.9, d] })),
      { at: [X + 3.5, TOP + 1, Z + 11], half: [2, 1, 1.4] },
      ...DISHES.map((d) => ({ at: [X + d.at[0], TOP + 0.4, Z + d.at[2]], half: [1.3, 0.4, 1.3] })),
    ];
  }
  build() {
    const b = bench([X, TOP, Z], 0);
    b.box([0, -0.7, 0], [22, 0.7, 22], [0.05, 0.043, 0.075], { rough: 0.28, round: 0.1 });
    b.box([0, -TOP / 2 - 0.8, 0], [21, TOP / 2 - 0.6, 21], PAINT.night, { rough: 0.3, round: 0.1 });
    for (const [x, z, w, d] of [
      [0, 21.6, 22, 0.4],
      [0, -21.6, 22, 0.4],
      [21.6, 0, 0.4, 22],
      [-21.6, 0, 0.4, 22],
    ]) {
      b.box([x, 0.8, z], [w, 0.9, d], PAINT.night, { round: 0.1 });
      b.box([x, 1.72, z], [w, 0.05, Math.max(0.12, d - 0.3)], GLOW.violet, { kind: 'light', glow: 0.35 });
    }
    // seams in the roofing felt, and planks to walk on
    for (let i = -4; i < 5; i++)
      b.box([i * 4.8, 0.02, 0], [0.06, 0.03, 21], PAINT.black, { round: 0.01, rough: 0.7 });
    for (let i = 0; i < 9; i++)
      b.box([-9 + i * 1.5, 0.1, 13.6 - i * 0.7], [0.62, 0.07, 1.7], [0.16, 0.11, 0.09], {
        rough: 0.7,
        round: 0.04,
        turn: [0, 0.44, 0],
      });
    // the door of the little house with the stairs, and the lamp inside
    b.box([0.44, 2.2, 17.6], [0.06, 1.95, 1.15], GLOW.amber, { kind: 'light', glow: 1.1 });
    b.box([1.4, 2.2, 16.2], [1.1, 1.95, 0.08], PAINT.teal, { round: 0.04, turn: [0, 0.5, 0] });
    // machines that hum
    b.box([3.5, 1, 11], [2, 1, 1.4], PAINT.steel, { rough: 0.5, round: 0.12, kind: 'metal' });
    for (let i = 0; i < 6; i++)
      b.box([2.1 + i * 0.56, 1, 12.42], [0.17, 0.74, 0.05], PAINT.black, { round: 0.02 });
    b.can([-3.6, 1.3, 4.5], [0.9, 1.3, 0.9], PAINT.steel, { kind: 'metal', rough: 0.4 });
    b.can([-3.6, 2.75, 4.5], [1.25, 0.16, 1.25], PAINT.steel, { kind: 'metal', rough: 0.4 });
    // the aerial: three legs, rungs, and arms like a comb
    const mast = [-8.5, -9];
    const leg = (k, y) => [
      mast[0] + Math.cos(k * 2.094) * (1.5 - y * 0.045),
      y,
      mast[1] + Math.sin(k * 2.094) * (1.5 - y * 0.045),
    ];
    const steel = { kind: 'metal', glow: 0, rough: 0.35 };
    for (let k = 0; k < 3; k++) {
      b.line([leg(k, 0), leg(k, 27)], 0.13, PAINT.steel, steel);
      for (let i = 0; i < 9; i++) b.line([leg(k, i * 3), leg(k + 1, i * 3 + 3)], 0.07, PAINT.steel, steel);
    }
    b.line(
      [
        [mast[0], 26, mast[1]],
        [mast[0], 34, mast[1]],
      ],
      0.1,
      PAINT.steel,
      steel,
    );
    for (let i = 0; i < 7; i++)
      b.line(
        [
          [mast[0] - 3.4 + i * 0.3, 22 + i * 1.5, mast[1]],
          [mast[0] + 3.4 - i * 0.3, 22 + i * 1.5, mast[1]],
        ],
        0.07,
        PAINT.steel,
        steel,
      );
    this.lamp = b.box([mast[0], 34.3, mast[1]], 0.34, GLOW.red, { kind: 'light', glow: 3, round: 0.3 });
    for (const [x, z] of [
      [-20, -20],
      [6, -20],
      [-20, 4],
    ])
      b.line(sag([mast[0], 21, mast[1]], [x, 1.7, z], 0.5, 4), 0.04, PAINT.steel, steel);
    // feet of the dishes, their wires, and a small screen on each that says what it is tuned to
    this.dishes.forEach((d, i) => {
      const [x, , z] = d.at;
      b.box([x, 0.4, z], [1.3, 0.4, 1.3], PAINT.steel, { round: 0.1, rough: 0.5 });
      b.can([x, d.high * 0.5, z], [0.42, d.high * 0.5, 0.42], PAINT.steel, { kind: 'metal', rough: 0.3 });
      b.line(sag([x, 0.5, z], [-6, 0.15, 13.6 - i * 0.5], -0.02, 6), 0.09, PAINT.black, {
        kind: 'paint',
        glow: 0,
      });
      const s = bench(b.world([x, 1.7, z + 1.5]), 0.05);
      s.box([0, -0.1, -0.36], [1.95, 0.98, 0.34], PAINT.night, { round: 0.12, turn: [-0.28, 0, 0] });
      const say = this.talks[i];
      this.dishes[i].screen = s.box([0, 0.02, 0.04], [1.72, 0.78, 0.05], d.hue, {
        kind: 'tube',
        glow: 1.5,
        seed: 0,
        round: 0.05,
        turn: [-0.28, 0, 0],
        extra: 1,
        say: say ? [say.column * 48, say.row, say.rows, 6] : undefined,
      });
      b.parts.push(...s.parts);
    });
    return b.parts;
  }
  tick(dt, clock, ride) {
    this.t += dt;
    this.models = [];
    if (Math.abs(ride.u - STOP) > 0.75) return;
    const { t } = this;
    this.lamp.glow = 0.8 + 3.2 * smooth(0.2, 1, 0.5 + 0.5 * Math.sin(t * 1.5));
    const moving = [];
    this.dishes.forEach((d, i) => {
      const on = this.on === i;
      const want = on
        ? [0.32, d.rest[1] * 0.4 - 0.1]
        : [d.rest[0] + 0.05 * Math.sin(t * 0.3 + i * 2), d.rest[1] + 0.1 * Math.sin(t * 0.21 + i)];
      d.aim = d.aim.map((a, k) => a + (want[k] - a) * (1 - Math.exp(-dt * 3.2)));
      d.up += ((on ? 1 : 0) - d.up) * (1 - Math.exp(-dt * (on ? 2.4 : 5)));
      const head = place([X + d.at[0], TOP + d.high, Z + d.at[2]], [d.aim[0], d.aim[1], 0]);
      const b = { at: (p, turn) => times(head, place(p, turn)) };
      const s = d.size;
      moving.push({
        shape: 'bowl',
        m: b.at([0, 0.35, 0]),
        half: [s, s * 0.34, s],
        round: -1,
        coat: [0.62, 0.6, 0.64],
        kind: 'paint',
        rough: 0.35,
        glow: 0,
      });
      moving.push({
        m: b.at([0, 0.1, 0]),
        half: [0.7, 0.5, 0.7],
        round: 0.3,
        coat: PAINT.steel,
        kind: 'metal',
        rough: 0.3,
      });
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + 0.5;
        const [p, q] = [
          reach(head, [Math.cos(a) * s * 0.86, s * 0.6, Math.sin(a) * s * 0.86]),
          reach(head, [0, s * 1.02, 0]),
        ];
        moving.push(...bench().line([p, q], 0.06, PAINT.steel, { kind: 'metal', glow: 0, rough: 0.3 }));
      }
      moving.push({
        m: b.at([0, s * 1.02, 0]),
        half: [0.36, 0.42, 0.36],
        round: 0.2,
        coat: d.hue,
        kind: 'light',
        glow: 1.2 + 4 * d.up,
      });
      if (d.screen) d.screen.glow = 1.1 + 1.6 * d.up;
      // the beam, and rings of light that climb it
      if (d.up > 0.02) {
        moving.push({
          shape: 'stick',
          m: b.at([0, s * 1.1 + 60, 0]),
          half: [0.13 * d.up, 60, 0.13 * d.up],
          round: 0,
          coat: d.hue,
          kind: 'light',
          glow: 1.5 * d.up,
          rough: -1,
        });
        for (let k = 0; k < 7; k++) {
          const u = (t * 0.45 + k / 7) % 1;
          moving.push({
            shape: 'can',
            m: b.at([0, s * 1.2 + u * 46, 0]),
            half: [0.5 + u * 1.7, 0.05, 0.5 + u * 1.7],
            round: 0.04,
            coat: d.hue,
            kind: 'light',
            glow: 0.5 * d.up * (1 - u),
            rough: -1,
          });
        }
      }
    });
    this.group.set([...this.fixed, ...this.house, ...moving]);
    this.dog.does = 'sit';
    this.dog.look = [0.25 * Math.sin(t * 0.5), 0.15];
    this.dog.tick(dt);
    this.pack.set(this.dog.parts());
    this.models = [
      { group: this.group, at: [X, TOP, Z], wide: 14 },
      { group: this.pack, at: this.dog.at, wide: 0 },
    ];
  }
}
// more talks than places: the next ones stand in a second row, a little smaller
function standing(i) {
  const d = DISHES[i % DISHES.length];
  const row = Math.floor(i / DISHES.length);
  return { ...d, at: [d.at[0] - row * 5, 0, d.at[2] - row * 7], size: d.size * 0.8 ** row };
}
