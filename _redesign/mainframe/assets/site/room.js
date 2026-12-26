/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the city really is: inside an old monitor on a desk at home. The visit begins there at two in the morning, and ends there when the sun comes up through the blinds.
// Fetch has gone to sleep beside the keyboard, Botch sits on the monitor, and the ways to get in touch are on sticky notes round the screen.
import { rng, smooth } from './kit/shape.js';
import { lights } from './solid.js';
import { GLOW, PAINT, bench, mug, sag } from './build.js';
import { Botch, Fetch, towards } from './crew.js';
import { place, reach } from './joints.js';
import { touches } from './pin.js';
import { frame } from './ride.js';

// everything here is measured in tenths of a metre; the top of the desk is at 0
const GLASS = { at: [0, 2.95, 0], half: [2, 1.5] };
export const SHAPE = GLASS.half[0] / GLASS.half[1]; // of the picture on the monitor
const WINDOW = { at: [8.6, 7.4], half: [3.6, 4.4] };
const BACK = -5.6; // where the wall is
const NOTE = { most: 0.76, room: 5.2 }; // half a sticky note, and how much height there is for a row of them
const NOTES = [
  [1, 0.78, 0.2],
  [1, 0.42, 0.5],
  [0.52, 0.86, 0.42],
  [0.36, 0.76, 0.95],
];
const SLATS = 9;

const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// the two of them are made of light in the city; at home they are what they are, two small painted toys
const solid = (parts) =>
  parts.map((p) =>
    p.kind === 'lit'
      ? { ...p, kind: 'paint', coat: p.coat.map((c) => c * 0.62 + 0.02), glow: 0, rough: 0.28 }
      : p,
  );

export class Room {
  constructor({ model, play, two }) {
    Object.assign(this, { play, two });
    this.items = [...document.querySelectorAll('[data-note]')];
    this.t = 0;
    this.out = 0; // 0 in the city, 1 back at the desk
    this.dawn = 0;
    this.notes = [];
    const parts = this.build();
    this.set = parts;
    this.light = lights(this.lamps(0), this.shades());
    this.group = model(parts.length + 130, this.light);
    this.botch = new Botch(0.78);
    this.botch.at = [0.9, 5.16, -0.35];
    this.botch.face = 0.15;
    this.botch.does = 'sit';
    this.dog = new Fetch(1.15, [0, 0, 0, 0]);
    this.dog.at = [5.0, 0, 1.5];
    this.dog.face = -0.75;
    this.dog.does = 'lie';
    this.dog.look = [0, 0];
    this.quads = [];
  }
  lamps(dawn) {
    return [
      { at: [0, 2.95, 0.12], u: [2, 0, 0], v: [0, 1.5, 0], hue: [1.9, 0.85, 1.5] },
      {
        at: [WINDOW.at[0], WINDOW.at[1], BACK + 0.5],
        u: [WINDOW.half[0], 0, 0],
        v: [0, WINDOW.half[1], 0],
        hue: blend([0.02, 0.03, 0.09], [1.5, 0.8, 0.42], dawn),
      },
      {
        at: [15, 13.5, -17],
        u: [0.4, 0, 0],
        v: [0, 0.4, 0],
        hue: blend([0, 0, 0], [17000, 7800, 2900], dawn),
        both: true,
      },
      {
        at: [-2, 15, 5],
        u: [11, 0, 0],
        v: [0, 0, 7],
        hue: blend([0.07, 0.06, 0.17], [1.25, 0.84, 0.66], dawn),
      },
    ];
  }
  shades() {
    const [x, y] = WINDOW.at;
    const [w, h] = WINDOW.half;
    return [
      { at: [0, -0.25, 0.4], half: [11, 0.25, 5.2] },
      { at: [0, 2.9, -2.4], half: [2.5, 2.3, 2] },
      { at: [-5.4, 2.0, -1.4], half: [1.7, 1.5, 1.5], turn: 0.4 },
      { at: [0, 0.16, 4.1], half: [2.9, 0.16, 1] },
      { at: [(x - w - 24) / 2, 6, BACK - 0.2], half: [(x - w + 24) / 2, 14, 0.2] },
      { at: [x, (y - h) / 2 - 4, BACK - 0.2], half: [w, (y - h) / 2 + 4, 0.2] },
      { at: [x, y + h + 6, BACK - 0.2], half: [w, 6, 0.2] },
      { at: [x + w + 10, 6, BACK - 0.2], half: [10, 14, 0.2] },
      ...Array.from({ length: SLATS }, (_, i) => ({
        at: [x, y - h + ((i + 0.5) / SLATS) * 2 * h, BACK + 0.2],
        half: [w, 0.2, 0.24],
      })),
    ];
  }
  build() {
    const b = bench();
    const wall = [0.23, 0.17, 0.27];
    const wood = [0.42, 0.21, 0.1];
    b.box([0, -0.25, 0.4], [11, 0.25, 5.2], wood, { rough: 0.32, round: 0.08 });
    for (const s of this.shades().slice(4, 8)) b.box(s.at, s.half, wall, { rough: 0.85, round: 0 });
    // the window, its frame and its blind
    const [x, y] = WINDOW.at;
    const [w, h] = WINDOW.half;
    this.sky = b.box([x, y, BACK - 1.2], [w + 1.5, h + 1.5, 0.1], [1, 0.6, 0.3], {
      kind: 'light',
      glow: 0.03,
      round: 0,
    });
    for (const [dx, dy, a, c] of [
      [0, h, w + 0.2, 0.16],
      [0, -h, w + 0.4, 0.2],
      [-w, 0, 0.16, h],
      [w, 0, 0.16, h],
    ])
      b.box([x + dx, y + dy, BACK + 0.1], [a, c, 0.3], PAINT.ivory, { round: 0.05 });
    for (let i = 0; i < SLATS; i++)
      b.box([x, y - h + ((i + 0.5) / SLATS) * 2 * h, BACK + 0.2], [w - 0.1, 0.03, 0.3], [0.7, 0.62, 0.5], {
        round: 0.02,
        turn: [0.62, 0, 0],
      });
    for (const dx of [-2.2, 2.2])
      b.box([x + dx, y, BACK + 0.45], [0.02, h, 0.02], PAINT.ivory, { round: 0.01 });
    // the monitor
    const shell = PAINT.beige;
    b.box([0, 2.9, -2.2], [2.45, 2.2, 1.9], shell, { round: 0.3, rough: 0.55 });
    b.box([0, 2.8, -4.4], [1.6, 1.5, 0.9], shell, { round: 0.25, rough: 0.6 });
    for (const [dx, dy, a, c] of [
      [0, 1.92, 2.6, 0.36],
      [0, -1.98, 2.6, 0.42],
      [-2.32, 0, 0.29, 2.28],
      [2.32, 0, 0.29, 2.28],
    ])
      b.box([dx, 2.95 + dy, 0], [a, c, 0.34], shell, { round: 0.12, rough: 0.5 });
    b.box([0, 0.28, -1.6], [1.5, 0.28, 1.4], shell, { round: 0.12, rough: 0.6 });
    b.box([1.95, 0.98, 0.35], [0.13, 0.06, 0.04], GLOW.green, { kind: 'light', glow: 1.6, round: 0.03 });
    for (let i = 0; i < 3; i++)
      b.can([0.7 + i * 0.36, 0.98, 0.34], [0.1, 0.06, 0.1], PAINT.steel, {
        turn: [Math.PI / 2, 0, 0],
        round: 0.03,
      });
    this.glass = b.box([0, 2.95, 0.08], [2.04, 1.54, 0.06], [1, 1, 1], {
      kind: 'screen',
      glow: 1,
      round: 0.03,
    });
    // an older one beside it, off, with the good stickers on it
    const o = bench([-5.4, 0, -1.4], 0.4);
    o.box([0, 2.0, 0], [1.7, 1.5, 1.5], [0.3, 0.3, 0.32], { round: 0.2, rough: 0.5 });
    o.box([0, 2.05, 1.46], [1.35, 1.12, 0.1], [0.01, 0.014, 0.016], { round: 0.09, rough: 0.08 });
    o.box([0, 0.25, 0], [1.2, 0.25, 1.1], [0.3, 0.3, 0.32], { round: 0.1 });
    for (const [dx, dy, c, r] of [
      [-1.35, 3.2, GLOW.orange, 0.3],
      [-0.5, 3.36, GLOW.green, -0.2],
      [1.1, 0.72, GLOW.cyan, 0.1],
    ])
      o.box(
        [dx, dy, 1.5],
        [0.24, 0.17, 0.02],
        c.map((v) => v * 0.7),
        { round: 0.02, turn: [0, 0, r] },
      );
    // the keyboard
    b.box([0, 0.15, 4.1], [2.9, 0.14, 1.02], shell, { round: 0.08, turn: [0.05, 0, 0] });
    const dice = rng(12);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 15; i++)
        b.box(
          [-2.62 + i * 0.374, 0.36 - row * 0.012, 3.42 + row * 0.38],
          [0.155, 0.08, 0.155],
          dice() < 0.14 ? [0.36, 0.33, 0.3] : [0.72, 0.68, 0.58],
          { round: 0.04 },
        );
    b.box([-0.2, 0.31, 4.94], [1.3, 0.08, 0.14], [0.72, 0.68, 0.58], { round: 0.04 });
    b.box([4.0, 0.17, 4.2], [0.38, 0.17, 0.58], shell, { round: 0.14, turn: [0, -0.2, 0] });
    b.line(sag([4.0, 0.2, 3.7], [2.4, 0.1, 0.8], 0.02, 6), 0.04, PAINT.beige, { kind: 'paint', glow: 0 });
    // diskettes, with his mug on top of them
    const covers = [GLOW.orange, GLOW.cyan, PAINT.steel, GLOW.red, PAINT.violet];
    covers.forEach((c, i) =>
      b.box(
        [-4.1 + 0.08 * Math.sin(i * 3), 0.07 + i * 0.13, 3.0],
        [0.62, 0.055, 0.62],
        c.map((v) => v * 0.6),
        { round: 0.02, turn: [0, 0.3 * Math.sin(i * 2.4), 0] },
      ),
    );
    const cup = bench([-4.1, 0.66, 3.0], 2.4);
    mug(cup, [0, 0, 0], 0.62);
    // a telephone one can look into
    const p = bench([-7.6, 0, 2.4], 0.5);
    p.box([0, 0.35, 0], [1.05, 0.32, 0.85], GLOW.cyan, { kind: 'clear', glow: 0.5, round: 0.1 });
    p.box([0, 0.25, 0], [0.7, 0.1, 0.5], [0.05, 0.3, 0.12], { round: 0.03 });
    for (const dx of [-0.4, 0.3]) p.can([dx, 0.42, 0.1], [0.14, 0.12, 0.14], GLOW.orange, {});
    p.box([0, 0.86, -0.3], [1.2, 0.13, 0.18], GLOW.red, { kind: 'clear', glow: 0.6, round: 0.1 });
    for (const dx of [-1, 1]) p.can([dx, 0.76, -0.3], [0.27, 0.16, 0.27], [0.6, 0.06, 0.12], { round: 0.06 });
    // something on the wall
    b.box([-6.4, 8.6, BACK + 0.04], [2.3, 1.6, 0.03], [0.55, 0.13, 0.06], {
      round: 0.01,
      rough: 0.7,
      turn: [0, 0, 0.015],
    });
    b.box([-6.4, 8.6, BACK + 0.08], [1.9, 0.16, 0.02], [0.8, 0.62, 0.3], {
      round: 0.01,
      rough: 0.7,
      turn: [0, 0, 0.6],
    });
    b.box([-1.9, 9.3, BACK + 0.04], [1.2, 1.6, 0.03], [0.05, 0.22, 0.24], {
      round: 0.01,
      rough: 0.7,
      turn: [0, 0, -0.02],
    });
    // the notes: down both sides of the screen, as many as there are
    const rows = Math.max(1, Math.ceil(this.items.length / 2));
    this.half = Math.min(NOTE.most, NOTE.room / rows / 2.1);
    const { half } = this;
    const step = half * 2.12;
    this.items.forEach((el, i) => {
      const side = i % 2 ? 1 : -1;
      const at = [
        side * (2.36 + half + 0.1 * Math.sin(i * 2.1)),
        5.21 - half - Math.floor(i / 2) * step + 0.07 * Math.sin(i * 4.3),
        0.42 + i * 0.012,
      ];
      const turn = [0, 0, 0.07 * Math.sin(i * 2.7 + 1)];
      b.box(at, [half, half, 0.012], NOTES[i % NOTES.length], { round: 0.01, rough: 0.85, turn });
      this.notes.push({ el, m: place(at, turn), paper: b.parts.at(-1) });
    });
    return [...b.parts, ...o.parts, ...cup.parts, ...p.parts];
  }
  // where the camera is: with its nose at the glass, so that the picture fills the window, or back at the desk
  view(w, h) {
    const a = w / h;
    const tall = this.two();
    const f = tall ? 2.3 : 1.55;
    const close = a > SHAPE ? f * GLASS.half[0] : f * a * GLASS.half[1];
    const far = tall ? 14.5 : 12.6;
    const k = this.out;
    const d = close * (far / close) ** k;
    const back = (d - close) / (far - close);
    const [x, y] = tall ? [1.2, 1.4] : [1.5, 1.5];
    const pose = {
      eye: [x * back, GLASS.at[1] + y * back, 0.14 + d],
      yaw: tall ? -0.02 * back : 0.03 * back,
      pitch: -0.05 * back,
      f,
      sx: 0,
      sy: tall ? 0.36 * back : 0.12 * back,
      focus: d,
      iris: 0.05,
      glow: 1,
      dawn: 0,
      read: 0,
    };
    return { ...frame(pose, w, h), uFlip: 1, uIndoors: 1 };
  }
  // Fetch wakes up for whoever touches them, and Botch waves
  touch(x, y, on) {
    const { botch, dog } = this;
    if (touches(on, x, y, [dog.at[0], 0.8, dog.at[2]], 1.3)) {
      dog.does = 'sit';
      dog.joy = 2;
      this.up = 4;
      this.play('bark', { gain: 0.8 });
    } else if (touches(on, x, y, [botch.at[0], botch.at[1] + 1, botch.at[2]], 1.1)) {
      botch.does = 'wave';
      botch.joy = 1.8;
      this.up = 3;
      this.play('hello');
    }
    return true;
  }
  tick(dt) {
    this.t += dt;
    if (!this.out) return;
    const { botch, dog, dawn, half } = this;
    this.up = Math.max(0, (this.up ?? 0) - dt);
    if (!this.up) [dog.does, botch.does] = ['lie', 'sit'];
    botch.look = this.up ? towards(botch, dog.at) : [0.15 * Math.sin(this.t * 0.6), 0];
    botch.tick(dt);
    dog.tick(dt);
    this.sky.coat = blend([0.05, 0.07, 0.2], [1, 0.52, 0.2], dawn);
    this.sky.glow = 0.12 + 3.2 * dawn;
    for (const n of this.notes) n.paper.glow = 0.34 * dawn; // thin paper in the morning sun
    this.lamps(dawn).forEach((l, i) => this.light.uLampHue.set(l.hue, i * 3));
    this.group.set([...this.set, ...solid(botch.parts()), ...solid(dog.parts())]);
    this.quads = this.notes.map(({ el, m }) => ({
      el,
      corners: [
        [-half, half],
        [half, half],
        [half, -half],
        [-half, -half],
      ].map(([x, y]) => reach(m, [x, y, 0.02])),
      wide: 150,
      high: 150,
    }));
  }
  // the light in the room follows how far we have come out: at the start of the visit it is night, at the end it is morning
  stand(out, morning) {
    this.out = out;
    this.dawn = morning ? smooth(0.3, 1, out) : 0;
  }
}
