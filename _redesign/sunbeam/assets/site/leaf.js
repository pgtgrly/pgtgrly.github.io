/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Inside a leaf: a sugar works that runs on sunlight. Botch is in charge of it. What it makes is whatever the studio is showing.
import {
  TAU,
  bend,
  between,
  clamp,
  dice,
  disc,
  down,
  ease,
  eyes,
  figure,
  line,
  mix,
  oval,
  ring,
  slab,
  thin,
} from './draw.js';
import { LEAF as K } from './colours.js';
import { bar, linear, mist, plate, radial, tube } from './finish.js';
import {
  air,
  STEEL,
  battery,
  bed,
  bubbles,
  dish,
  hexagon,
  housing,
  rotor,
  skin,
  sleeper,
  stack,
  treads,
  wash,
  worker,
} from './plant.js';
import { draw as mark, outline } from './marks.js';
import { botch, hat } from './botch.js';
import { fetch } from './fetch.js';
import { light } from './light.js';
import { model } from './model.js';
import { LIT } from './moods.js';

const AFTER = 5, // seconds until all is as it was before a bang
  BUILD = 1.9; // seconds to put a new picture together
const LOADS = [(c, x, y, r) => hexagon(c, x, y, r * 0.75), (c, x, y, r) => air(c, x, y, r * 0.8), null]; // what they carry
const CELL = 5.4; // how far apart the sugars in a picture are, where the picture is 100 wide

// the places in a picture where a sugar goes, from the bottom up
function sugars(app) {
  const N = 200,
    sheet = Object.assign(document.createElement('canvas'), { width: N, height: N }),
    c = sheet.getContext('2d', { willReadFrequently: true }),
    out = [];
  mark(c, app, N / 2, N / 2, N);
  const px = c.getImageData(0, 0, N, N).data,
    ink = (x, y) =>
      x >= 0 && y >= 0 && x < 100 && y < 100 && px[(Math.floor(y * 2) * N + Math.floor(x * 2)) * 4 + 3] > 100;
  for (let row = 0; row * CELL * 0.87 < 104; row++)
    for (let i = -1; i * CELL < 104; i++) {
      const x = i * CELL + (row % 2 ? CELL / 2 : 0),
        y = row * CELL * 0.87;
      let on = false;
      for (let a = 0; a < 7 && !on; a++)
        on = ink(x + Math.cos(a) * CELL * 0.45 * (a ? 1 : 0), y + Math.sin(a) * CELL * 0.45 * (a ? 1 : 0));
      if (on) out.push([x - 50, y - 50, dice(row * 31 + i * 7)]);
    }
  sheet.width = sheet.height = 1;
  return out.sort((a, b) => b[1] - a[1] + (b[2] - a[2]) * 14);
}

export class Leaf {
  bang = Infinity; // seconds since something went off here, and where
  from = [0, 0];
  built = 0; // seconds since the last picture was begun
  run = 0; // how far the belt has gone
  turn = 0;
  speed = 0; // somebody pulled the lever: everything goes faster for a while
  up = 0; // where the lever is, 0 to 1

  constructor(app) {
    this.recipes = new Map();
    this.show(app);
    this.built = BUILD;
  }
  show(app) {
    if (!this.recipes.has(app)) {
      if (this.recipes.size === 4) this.recipes.delete(this.recipes.keys().next().value);
      const sugar = sugars(app),
        seams = new Path2D();
      for (const [x, y] of sugar)
        for (let k = 0; k < 4; k++) {
          const a = (k * TAU) / 6 + TAU / 12;
          seams[k ? 'lineTo' : 'moveTo'](
            x + 50 + Math.cos(a) * CELL * 0.577,
            y + 50 + Math.sin(a) * CELL * 0.577,
          );
        }
      const shape = new Path2D(outline(app));
      this.recipes.set(app, { sugar, seams, shape });
    }
    Object.assign(this, this.recipes.get(app));
    this.app = app;
    this.flavour = {
      attract: ['#fff4db', '#ffaf64', '#fd594e', '#b52c45'],
      orbit: ['#fffadc', '#ffe26b', '#ff9b27', '#c74e24'],
      pour: ['#f2fffc', '#6bf7ee', '#41adf5', '#1869c5'],
    }[app?.motion] || ['#fff6fb', '#ffb4da', '#ff6fb8', '#c04f97'];
    this.model = model(app, { after: this.model?.leavings, light: this.light });
    if (this.place) this.model.fit(this.place);
    this.rested = false;
    this.bang = Infinity;
    this.built = 0;
    this.speed = 0;
  }
  // On a phone, let the words slide over the belt while the sugar
  // press stays in sight. The lever and the app arrows still work here.
  get rise() {
    return Math.min(this.lift, Math.max(0, this.place.board[1] - this.place.r * 1.2));
  }
  tap(x, y) {
    this.model.tap(x, y + this.rise - this.lift);
  }
  pull() {
    this.speed = 1;
    this.up = 1;
    this.model.pull();
  }
  get boom() {
    return this.bang < AFTER ? this.bang : -1;
  }

  size(s) {
    const f = this.free,
      z = s.phone ? Math.min(f.w / 600, f.h / 770) : Math.min(f.w / 930, s.H / 900),
      left = f.x + (f.w - (s.phone ? 600 : 930) * z) / 2,
      at = (x, y) => [left + x * z, f.y + y * z];
    this.z = z;
    this.place = s.phone
      ? {
          z,
          board: at(300, 292),
          r: 188 * z,
          walk: f.y + 540 * z,
          belt: f.y + 690 * z,
          stacks: [
            [38, 6, 92],
            [560, 7, 104],
          ],
          wheel: at(520, 326),
          wr: 44 * z,
          sleeper: at(104, 540),
          sz: 0.62,
          botch: at(524, 790),
          bh: 215 * z,
          dog: at(66, 690),
          dh: 112 * z,
          spell: [left + 118 * z, left + 456 * z],
          lamp: at(150, 160),
        }
      : {
          z,
          board: at(430, 326),
          r: 196 * z,
          walk: f.y + 590 * z,
          belt: f.y + 752 * z,
          stacks: [
            [130, 7, 130],
            [776, 4, 110],
            [890, 8, 140],
          ],
          wheel: at(800, 262),
          wr: 66 * z,
          sleeper: at(112, 590),
          sz: 0.86,
          botch: at(790, 880),
          bh: 285 * z,
          dog: at(84, 752),
          dh: 165 * z,
          spell: [left + 200 * z, left + 640 * z],
          lamp: at(236, 150),
        };
    this.at = at;
    this.spark ??= [...this.place.lamp];
    this.roof = (x) => f.y + (s.phone ? 40 : 62) * z + Math.sin(x * 0.006 + 1) * 14 * z;
    if (!!s.light !== !!this.light) {
      this.light = s.light;
      this.show(this.app);
      this.built = BUILD;
    }
    this.model.fit(this.place);
  }

  tick(s, dt) {
    const m = this.model;
    if (s.still && !this.rested) m.toy.settle();
    else m.step(dt, this.progress ?? 0.5, s.speed ?? 0);
    this.rested = true;
    for (const { what, power, x, y } of m.toy.events) {
      if (power >= 3.9 && what === 'pop') {
        this.bang = 0;
        const { h, w, ...room } = m.room;
        this.from = [room.x + x * w, room.y + y * h];
      }
      const say =
        what === 'pop'
          ? power > 3
            ? 'thump'
            : 'pop'
          : { gate: 'pop', shatter: 'ping', fling: 'thump', pull: 'ping' }[what];
      if (say) document.dispatchEvent(new CustomEvent('noise', { detail: say }));
    }
    this.bang += dt;
    this.built = s.still ? BUILD : this.built + dt;
    this.speed = Math.max(0, this.speed - dt * 0.4);
    this.up = Math.max(0, this.up - dt * 1.3);
    const wild = this.boom >= 0 ? 1 + 7 * Math.exp(-this.boom * 0.7) : 1 + 3 * this.speed;
    this.run -= dt * 95 * this.z * wild;
    this.turn += dt * 1.7 * wild;
    // the light goes where it is pointed, or where the work is, or round the roof
    const p = this.place,
      work = m.wish(),
      wish = (!work?.exact && s.pointer && s.pointer[1] + this.rise - this.lift < p.belt
        ? [s.pointer[0], s.pointer[1] + this.rise - this.lift]
        : work?.at) ||
        m.rest(s.time) || [
          p.board[0] + Math.sin(s.time * 0.5) * p.r * 1.7,
          this.roof(p.board[0]) + 95 * this.z + Math.sin(s.time * 1.1) * 26 * this.z,
        ],
      gap = Math.hypot(wish[0] - this.spark[0], wish[1] - this.spark[1]);
    this.held = work?.exact && (gap < p.r * 0.12 || (this.held && gap < p.r * 0.5));
    const k = this.held ? 1 : 1 - Math.exp(-dt * (work ? 7 : 3));
    this.spark[0] += (wish[0] - this.spark[0]) * k;
    this.spark[1] += (wish[1] - this.spark[1]) * k;
  }

  // how awake a stack is: by how near the light is to it
  near(x, y) {
    return (
      clamp(1 - Math.hypot(this.spark[0] - x, this.spark[1] - y) / (330 * this.z)) +
      (this.boom >= 0 ? Math.exp(-this.boom * 0.6) : 0)
    );
  }

  // A picture has four layers: what never moves, far away and near, and what does. The light level paints the first two once.
  draw(c, s) {
    const { near, fire } = s,
      all = new Set([c, near, fire]),
      up = this.rise;
    c.fillStyle = wash(c, 0, s.H);
    c.fillRect(0, 0, s.W, s.H);
    this.shake(s.time, (x, y) => {
      for (const q of all) {
        q.save();
        q.translate(x, y - up);
      }
    });
    this.far(c, s, s.time);
    bubbles(c, 0, s.W, this.roof(0) + 40 * this.z, this.tall, this.z, s.time, s.phone ? 16 : 34);
    this.still(near, s);
    this.moving(near, s);
    if (this.boom >= 0) this.burst(fire, false);
    disc(fire, ...this.spark, 20 * this.z, '#ffd27a');
    for (const q of all) q.restore();
    this.lights(s);
  }
  shake(t, move) {
    const k =
      this.boom >= 0
        ? Math.exp(-this.boom * 3.2) * 16 * this.z
        : this.model.toy.tremble
          ? this.model.toy.tremble ** 2 * 2.4 * this.z
          : 0;
    move(Math.sin(t * 70) * k, Math.cos(t * 83) * k);
  }
  // your light, and once in a while everything at once
  lights(s) {
    const { z } = this,
      up = this.rise;
    s.mood = LIT.works;
    s.lamp = [this.spark[0], this.spark[1] - up, 1.5, 34 * z];
    if (this.boom >= 0 && this.boom < 2.4)
      s.flash = [this.from[0], this.from[1] - up, 3 * Math.exp(-this.boom * 2.2), 60 * z];
  }

  far(c, s, t = 0) {
    const { z } = this;
    if (s.light) this.deep(c, s);
    else
      c.drawImage(
        plate('leaf', s.W, this.tall, s.sharp, (q) => this.deep(q, s)),
        0,
        0,
        s.W,
        this.tall,
      );
    // light comes through the roof
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.4) / 6) * s.W * 1.15 + Math.sin(t * 0.25 + i) * 24 * z,
        w = between(i * 13, 40, 110) * z,
        on = 0.75 + 0.25 * Math.sin(t * 0.6 + i * 2);
      c.fillStyle = linear(
        c,
        0,
        0,
        0,
        this.tall * 0.8,
        [0, '#fff6a0', 0.42 * on],
        [0.4, '#e8ff9a', 0.2 * on],
        [1, '#e8ff9a', 0],
      );
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + w, 0);
      c.lineTo(x + w * 2.3 - 190 * z, this.tall * 0.8);
      c.lineTo(x - w * 0.8 - 190 * z, this.tall * 0.8);
      c.fill();
    }
    this.behind(c);
  }
  behind(c) {
    const { z } = this,
      [bx, by] = this.place.board,
      { r } = this.place;
    // behind the round window
    disc(
      c,
      bx,
      by,
      r * 1.02,
      radial(
        c,
        bx,
        by - r * 0.1,
        0,
        r * 1.05,
        [0, '#2f6ad8'],
        [0.55, '#1c3f9e'],
        [0.86, '#122768'],
        [1, '#0a1744'],
      ),
    );
    for (let i = 0; i < 40; i++) {
      const a = dice(i * 3) * TAU,
        k = Math.sqrt(dice(i * 7)) * r * 0.95;
      disc(
        c,
        bx + Math.cos(a) * k,
        by + Math.sin(a) * k,
        between(i, 1, 3.2) * z,
        thin('#a8d0ff', between(i * 5, 0.15, 0.5)),
      );
    }
  }
  // rooms behind rooms, each with more air in front of it than the one before
  deep(c, s) {
    const { z } = this,
      [bx, by] = this.place.board,
      { r } = this.place,
      tall = this.tall;
    c.fillStyle = wash(c, 0, tall);
    c.fillRect(0, 0, s.W, tall);
    mist(c, s.W * 0.5, 0, s.W * 0.8, tall * 0.5, '#f4ff9a', 0.6);
    mist(c, bx, by, r * 2.6, r * 2.2, '#5ff0c0', 0.42);
    for (const [n, haze, big, low] of [
      [13, 0.74, 0.62, 0.62],
      [10, 0.5, 0.82, 0.78],
      [8, 0.26, 1.05, 0.98],
    ]) {
      for (let i = 0; i < n; i++)
        stack(
          c,
          ((i + 0.5) / n) * s.W + between(i + n, -30, 30) * z,
          tall * low + between(i * 9 + n, -40, 50) * z,
          between(i * 4 + n, 80, 130) * z * big,
          4 + Math.floor(dice(i * 6 + n) * 7),
          z * big,
          0,
          haze,
        );
      // air between one row and the next
      c.fillStyle = linear(c, 0, tall * (low - 0.4), 0, tall * low, [0, '#4fd6a0', 0], [1, '#2fb8a0', 0.3]);
      c.fillRect(0, tall * (low - 0.4), s.W, tall);
    }
    // round rooms full of water, with a lit edge
    for (let i = 0; i < 7; i++) {
      const [x, y, big] = [
        between(i * 3, 0, 1) * s.W,
        between(i * 5, 0.24, 0.9) * tall,
        between(i * 7, 40, 110) * z,
      ];
      disc(
        c,
        x,
        y,
        big,
        radial(
          c,
          x - big * 0.3,
          y - big * 0.4,
          0,
          big * 1.3,
          [0, '#b8ffe0', 0.05],
          [0.7, '#8ff5e0', 0.16],
          [1, '#d8fff0', 0.5],
        ),
      );
      oval(c, x - big * 0.45, y - big * 0.5, big * 0.2, big * 0.1, thin('#ffffff', 0.55), -0.7);
    }
    c.fillStyle = linear(c, 0, tall * 0.7, 0, tall, [0, '#0a3f78', 0], [1, '#0a2f6a', 0.72]);
    c.fillRect(0, tall * 0.7, s.W, tall * 0.3);
    skin(c, -20, s.W + 20, this.roof, z, 0);
  }

  still(c, s) {
    const { z, place: p } = this,
      [x, y] = p.board,
      { r } = p;
    this.tops = p.stacks.map(([at, count, wide]) => {
      const [px] = this.at(at, 0);
      return [
        px,
        stack(c, px, p.walk, wide * z, count, z, c === s.near ? this.near(px, p.walk - count * 21 * z) : 0),
      ];
    });
    this.walk(c, s);
    this.pipe(c);
    housing(c, ...p.wheel, p.wr, z);
    // the round window
    ring(c, x + 5 * z, y + 14 * z, r * 1.09, r * 0.19, thin('#04263c', 0.45));
    tube(c, x, y, r * 1.115, r * 0.1, STEEL);
    tube(c, x, y, r * 1.035, r * 0.07, ['#2b3f9a', '#121c5a', '#7f9fff']);
    for (const side of [-1, 1])
      bar(
        c,
        x + side * r * 1.36 - 22 * z,
        y + r * 0.95 - 10 * z,
        44 * z,
        p.walk - y - r * 0.95 + 10 * z,
        10 * z,
        ['#6a35c8', '#35187c', '#c49cff'],
        true,
      );
    bed(c, -10, s.W + 10, p.belt, z);
    const [bx, by, h] = [p.botch[0] - p.bh * 0.55, p.botch[1] - p.bh * 0.02, p.bh];
    bar(c, bx - h * 0.16, by - h * 0.1, h * 0.32, h * 0.14, h * 0.04, STEEL);
  }

  // everything that moves. With a pen this is all there is to do for a picture
  moving(c, s) {
    const { z, place: p } = this,
      t = s.time;
    c.how?.({ lit: 1, solid: 1, front: 24 * z });
    for (const [px, top] of this.tops ?? []) {
      const turn = clamp(Math.atan2(this.spark[0] - px, top - this.spark[1] || 1), -1.1, 1.1);
      dish(c, px, top, z * 1.15, turn, this.near(px, top));
    }
    sleeper(c, p.sleeper[0], p.sleeper[1], z * p.sz, t);
    this.folk(s, (x, i, how) => worker(c, x, p.walk, z, i, t, how));
    this.batteries(t, (x, y, turn) => battery(c, x, y, z * 0.95, 1, turn));
    rotor(c, ...p.wheel, p.wr, this.turn);
    eyes(c, ...p.wheel, p.wr * 0.05, p.wr * 0.09, K.ink, this.turn * 0.5);
    this.board(c, t);
    this.floor(c, s);
    this.top(c, s);
    if (this.boom >= 0) this.burst(c, true);
  }

  walk(c, s) {
    const { z, place: p } = this;
    slab(c, -20, p.walk + 10 * z, s.W + 40, 12 * z, 4 * z, thin('#04263c', 0.4));
    for (let x = 10 * z; x < s.W; x += 62 * z) {
      line(
        c,
        [
          [x, p.walk + 13 * z],
          [x + 31 * z, p.walk + 34 * z],
          [x + 62 * z, p.walk + 13 * z],
        ],
        3.4 * z,
        '#2a4aa8',
      );
      disc(c, x + 31 * z, p.walk + 34 * z, 3.4 * z, '#8fb0ee');
    }
    bar(c, -20, p.walk, s.W + 40, 14 * z, 5 * z, STEEL);
    bar(c, -20, p.walk + 32 * z, s.W + 40, 6 * z, 3 * z, STEEL);
  }
  // who is on the walkway, and where
  folk(s, put) {
    const { z } = this,
      t = s.time,
      glad = this.boom >= 0 ? Math.exp(-this.boom * 0.5) : 0,
      n = s.phone ? 5 : 11;
    for (let i = 0; i < n; i++) {
      const dir = i % 2 ? 1 : -1,
        pace = between(i * 3, 26, 44) * z * (glad ? 1.6 : 1),
        long = s.W + 200 * z,
        x = ((((dice(i * 9) * long + dir * t * pace) % long) + long) % long) - 100 * z;
      put(x, i, { flip: dir < 0, glad, holds: LOADS[i % 3] });
    }
  }

  // from the wheel to the board
  pipe(c) {
    const { z, place: p } = this,
      [bx, by] = p.board,
      [wx, wy] = p.wheel;
    for (const [w, colour] of [
      [22, '#1c2c78'],
      [16, '#3f62c8'],
      [5, '#a8c6ff'],
    ])
      bend(
        c,
        [wx, wy - (w < 9 ? 5 * z : 0)],
        [wx - 20 * z, by - p.r * 1.35 - (w < 9 ? 5 * z : 0)],
        [bx + p.r * 0.7, by - p.r * 0.8 - (w < 9 ? 4 * z : 0)],
        w * z,
        colour,
      );
  }
  batteries(t, put) {
    const { z, place: p } = this,
      [bx, by] = p.board,
      [wx, wy] = p.wheel;
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.32 + i / 5) % 1,
        [mx, my] = [wx - 20 * z, by - p.r * 1.35],
        [ex, ey] = [bx + p.r * 0.7, by - p.r * 0.8],
        x = (1 - k) ** 2 * wx + 2 * k * (1 - k) * mx + k * k * ex,
        y = (1 - k) ** 2 * wy + 2 * k * (1 - k) * my + k * k * ey;
      put(x, y, Math.sin(k * 9) * 0.3);
    }
  }

  // the window where the sugars come together, or where the app plays
  board(c, t) {
    const { z, place: p, model: m } = this,
      [x, y] = p.board,
      r = p.r,
      k = m.inside ? 1 : clamp(this.built / BUILD);
    let busy = [x, y - r * 0.2];
    if (c.stamp) c.clip(x, y, r);
    else {
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.clip();
    }
    c.how?.({ lit: 1 });
    if (m.inside) m.draw(c, t);
    else busy = this.press(c, x, y, r * 1.36, k) ?? busy;
    if (c.stamp) c.clip();
    else c.restore();
    c.how?.({ lit: 1, solid: 1, front: 24 * z });
    // a gleam on the glass, and lamps around it
    ring(c, x, y, r * 1.02, 5 * z, thin('#8fb0ee', 0.5));
    const on = (a) => [x + Math.cos(a * Math.PI) * r * 0.88, y + Math.sin(a * Math.PI) * r * 0.88];
    bend(
      c,
      on(1.08),
      [x + Math.cos(1.21 * Math.PI) * r * 0.96, y + Math.sin(1.21 * Math.PI) * r * 0.96],
      on(1.34),
      9 * z,
      thin('#ffffff', 0.4),
    );
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        on = (Math.floor(t * 5) + i) % 4 === 0;
      disc(c, x + Math.cos(a) * r * 1.095, y + Math.sin(a) * r * 1.095, 4.4 * z, on ? '#ffe45c' : '#7181b5');
    }
    // two arms that put them there, and dust it when there is nothing to do
    for (const side of [-1, 1]) {
      const rest = [
          x + side * r * (1.02 + 0.05 * Math.sin(t * 1.3 + side)),
          y + r * (0.62 + 0.1 * Math.sin(t * 1.7 + side)),
        ],
        to = k > 0.1 && k < 1 ? [mix(busy[0], x + side * r * 0.5, 0.35), busy[1]] : rest,
        root = [x + side * r * 1.36, y + r * 0.95],
        elbow = [x + side * r * 1.48, y + r * 0.1];
      line(c, [root, elbow], 20 * z, '#4d22a4');
      line(c, [root, elbow], 11 * z, '#8748e0');
      line(c, [elbow, to], 16 * z, '#5a2bb8');
      line(c, [elbow, to], 9 * z, '#a368f5');
      disc(c, ...elbow, 14 * z, '#ffc23d');
      disc(c, ...elbow, 6 * z, '#c97a1e');
      disc(c, ...to, 11 * z, '#ffc23d');
      for (const k2 of [-1, 1]) line(c, [to, [to[0] - side * 13 * z, to[1] + k2 * 10 * z]], 5 * z, '#fff0a6');
    }
  }
  // the app's picture, whole and as a print, and its sweets: so that a pen has them in time
  sweets(c) {
    const { r } = this.place;
    if (!this.model.inside) for (const k of [0, 1]) this.press(c, 0, 0, r * 1.36, k);
  }
  // The app's picture out of sugar. `k` of it is there. Gives back where the last one was put
  press(c, x, y, size, k) {
    const { app, sugar, flavour: colour } = this,
      name = app?.slug ?? '',
      count = sugar.length,
      come = (i) => clamp((k - 0.16 - (i / count) * 0.62) / 0.2);
    if (k >= 1) {
      figure(c, 'sugar ' + name, [1.06, 1.12, 0, 0.01], (q) => this.sweet(q), x, y, size);
      return null;
    }
    // Leave a clean impression in the blue steel as soon as the
    // programme changes. The machine presses fresh pieces into it.
    figure(
      c,
      'print ' + name,
      [1.06, 1.12],
      (q) => {
        q.fillStyle = colour[3];
        mark(q, app, 0, 0, 1);
        q.fillStyle = thin(colour[1], 0.4);
        mark(q, app, 0, -0.012, 1);
      },
      x,
      y,
      size,
    );
    let busy = null;
    sugar.forEach(([a, b], i) => {
      const f = come(i);
      if (f <= 0) return;
      const to = [x + (a / 100) * size, y + (b / 100) * size];
      if (f >= 1) return hexagon(c, ...to, (CELL / 100) * size * 0.66, colour, 0);
      const from = i % 2 ? 1 : -1;
      busy = to;
      hexagon(
        c,
        mix(x + from * size * 0.8, to[0], ease(f)),
        mix(y - size * 0.44, to[1], ease(f)) - Math.sin(f * Math.PI) * 30 * this.z,
        (CELL / 100) * size * 0.7,
        K.sugar,
        f * 4,
      );
    });
    return busy;
  }
  // all of it, one unit big around 0, 0
  sweet(c) {
    const colour = this.flavour;
    c.save();
    c.translate(0, 0.028);
    c.fillStyle = colour[3];
    mark(c, this.app, 0, 0, 1);
    c.translate(0, -0.028);
    c.fillStyle = down(c, 0, 100, colour[0], colour[1], colour[2]); // in the mark's own measure
    mark(c, this.app, 0, 0, 1);
    // the seams between the sugars
    c.translate(-0.5, -0.5);
    c.scale(0.01, 0.01);
    c.clip(this.shape, 'evenodd');
    c.strokeStyle = thin(colour[3], 0.52);
    c.lineWidth = 0.48;
    c.stroke(this.seams);
    c.restore();
  }

  floor(c, s) {
    const { z, place: p, model: m } = this,
      t = s.time;
    treads(c, -10, s.W + 10, p.belt, z, this.run);
    // what comes off the line, and what of it the magnet takes
    const magnet = m.magnet,
      put = (x, y, i) => {
        const k = magnet
            ? magnet.k * clamp(1.5 - Math.hypot(x - magnet.at[0], y - magnet.at[1]) / (p.r * 3))
            : 0,
          a = i * 2.4;
        return [
          mix(x, magnet?.at[0] + Math.cos(a) * p.r * 0.4, k) || x,
          mix(y, magnet?.at[1] + Math.sin(a) * p.r * 0.4, k) || y,
          k * a,
        ];
      };
    if (m.inside) this.candy(c, s, put);
    else {
      const gap = 128 * z,
        from = ((this.run % gap) + gap) % gap;
      for (let x = -gap + from, i = Math.floor(-this.run / gap); x < s.W + gap; x += gap, i++)
        if ((x < p.spell[0] - 14 * z || x > p.spell[1] + 14 * z) && Math.abs(x - p.dog[0]) > p.dh * 0.8)
          hexagon(
            c,
            x,
            p.belt - 17 * z,
            19 * z,
            ((i % 3) + 3) % 3 === 0 ? ['#ffffff', '#ffe08a', '#e79a2f'] : K.sugar,
            0,
          );
      m.draw(c, t);
    }
    if (m.name === 'grains') return; // he is behind the glass
    const sway = Math.sin(t * 0.8) * 20 * z,
      hop = this.boom >= 0 ? Math.abs(Math.sin(this.boom * 5)) * p.dh * 0.5 * Math.exp(-this.boom * 0.9) : 0;
    fetch(c, {
      x: p.dog[0] + sway,
      y: p.belt - hop,
      size: p.dh,
      pose: hop > 4 ? 'leap' : 'run',
      time: t,
      glad: true,
    });
  }

  // sweets with the app's own mark on them
  candy(c, s, put) {
    const { z, place: p, flavour: a, app } = this,
      w = 84 * z,
      gap = 150 * z,
      from = ((this.run % gap) + gap) % gap,
      jump = this.boom >= 0 ? Math.exp(-this.boom * 0.9) : 0;
    for (let x = -gap + from, i = Math.floor(-this.run / gap); x < s.W + gap; x += gap, i++) {
      const hop = jump * Math.abs(Math.sin(this.boom * 5 - i)) * w * 0.7,
        [px, py, turn] = put(x, p.belt - w * 0.5 - hop, i);
      figure(
        c,
        'candy ' + (app?.slug ?? ''),
        [1.28, 1.32, 0, 0.04],
        (q) => {
          hexagon(q, 0, 0.04, 0.54, a, 0);
          q.fillStyle = '#231349';
          mark(q, app, 0, 0, 0.66);
        },
        px,
        py,
        w,
        { turn: turn + 0.06 * Math.sin(s.time * 3 + i), keep: 150 },
      );
    }
  }

  top(c, s) {
    const { z, place: p, model: m } = this,
      t = s.time,
      [x, y] = p.botch,
      h = p.bh,
      a = mix(-0.5, 0.55, ease(this.up)),
      bx = x - h * 0.55,
      by = y - h * 0.02,
      knob = [bx + Math.sin(a) * h * 0.44, by - h * 0.06 - Math.cos(a) * h * 0.44];
    // the lever, and who may touch it
    line(
      c,
      [
        [bx, by - h * 0.06],
        [bx + Math.sin(a) * h * 0.42, by - h * 0.06 - Math.cos(a) * h * 0.42],
      ],
      h * 0.045,
      K.steel[2],
    );
    disc(c, ...knob, h * 0.062, '#ff5c66');
    disc(c, knob[0] - h * 0.018, knob[1] - h * 0.02, h * 0.018, '#ffd0c8');
    const wow = (m.toy.tremble ?? 0) > 0.55,
      glad = this.boom >= 0 && this.boom < 4,
      pose = this.up > 0.5 ? 'pull' : glad ? 'cheer' : '';
    botch(c, {
      x,
      y: y - (glad ? Math.abs(Math.sin(this.boom * 6)) * h * 0.06 * Math.exp(-this.boom) : 0),
      size: h,
      time: t,
      wears: hat,
      look: [clamp((this.spark[0] - x) / 200, -1, 1), clamp((this.spark[1] - y + h) / 200, -1, 1)],
      mood: wow ? 'wow' : glad ? 'glad' : 'calm',
      hands: [[(knob[0] - x) / h, (knob[1] - y) / h], glad ? [0.36, -0.62] : [0.29, -0.16]],
      pose,
    });
    c.how?.({ lit: 0 });
    light(c, ...this.spark, 15 * z, t);
  }

  burst(c, sugar) {
    const { z } = this,
      k = this.boom,
      [x, y] = this.from,
      go = 1 - Math.exp(-k * 3);
    if (k < 0.5) disc(c, x, y, 420 * z * go, thin('#fffbe0', 1 - k * 2));
    if (k < 1.6)
      for (const [i, colour] of ['#fff27a', '#ff9d3c', '#ff5c93'].entries()) {
        const r = go * (900 - i * 170) * z,
          w = Math.max(0, (1 - k / 1.6) * (110 - i * 20)) * z;
        if (r > w / 2) ring(c, x, y, r, w, thin(colour, 0.75 * (1 - k / 1.6)));
      }
    if (!sugar) return;
    const many = this.light ? 80 : 170;
    c.how?.({ lit: 1 });
    for (let i = 0; i < many; i++) {
      const a = between(i, -Math.PI * 0.98, -0.02),
        v = between(i * 3, 420, 1500) * z,
        px = x + Math.cos(a) * v * k * 0.8,
        py = y + Math.sin(a) * v * k + 620 * z * k * k;
      if (py < this.tall + 40)
        hexagon(
          c,
          px,
          py,
          between(i * 5, 5, 17) * z,
          i % 4 === 0 ? ['#ffffff', '#ffe08a', '#e79a2f'] : K.sugar,
          k * between(i, -6, 6),
        );
    }
  }
}
