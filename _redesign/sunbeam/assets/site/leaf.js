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
  glow,
  line,
  mix,
  oval,
  ring,
  shaded,
  slab,
  step,
  thin,
} from './draw.js';
import { LEAF as K } from './colours.js';
import {
  battery,
  belt,
  bubbles,
  dish,
  hexagon,
  skin,
  sleeper,
  stack,
  wash,
  wheel,
  worker,
  air,
} from './plant.js';
import { game } from './speller.js';
import { draw as mark, outline } from './marks.js';
import { font } from './faces.js';
import { botch, hat } from './botch.js';
import { fetch } from './fetch.js';
import { light } from './light.js';
import { LIT } from './moods.js';

const FUSE = 1.5, // seconds from the match to the bang
  AFTER = 6.5, // seconds until all is as it was
  BUILD = 0.53; // seconds to put a new picture together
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
  since = Infinity; // seconds since somebody lit the fuse
  built = 0; // seconds since the last picture was begun
  match = [0, 0]; // where the fuse burns
  run = 0; // how far the belt has gone
  turn = 0;

  constructor(app, tiles) {
    this.recipes = new Map();
    this.tiles = tiles;
    this.out = new Float32Array(tiles.length);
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
    this.other = !!app && app !== game;
    this.flavour = {
      attract: ['#fff4db', '#ffaf64', '#fd594e', '#b52c45'],
      orbit: ['#fffadc', '#ffe26b', '#ff9b27', '#c74e24'],
      pour: ['#f2fffc', '#6bf7ee', '#41adf5', '#1869c5'],
    }[app?.motion] || ['#fff6fb', '#ffb4da', '#ff6fb8', '#c04f97'];
    this.since = Infinity;
    this.built = 0;
    this.speed = 0;
    this.hot = false;
    this.tiles.forEach(({ late }, i) => (this.out[i] = late ? 0 : 1));
  }
  // On a phone, let the words slide over the belt while the sugar
  // press stays in sight. The lever and the app arrows still work here.
  get rise() {
    return Math.min(this.lift, Math.max(0, this.place.board[1] - this.place.r * 1.2));
  }
  tap(x, y) {
    y += this.rise - this.lift;
    if (!this.other) return;
    const {
      board: [cx, cy],
      r,
    } = this.place;
    if (Math.hypot(x - cx, y - cy) < r * 1.25) this.bang();
  }
  bang() {
    if (this.other) {
      this.hot = !this.hot;
      this.speed = 1;
      this.built = 0;
      return;
    }
    if (this.since > AFTER) this.since = 0;
  }
  get lit() {
    return this.since < FUSE;
  }
  get boom() {
    return this.since > FUSE && this.since < AFTER ? this.since - FUSE : -1;
  }

  size(s) {
    const f = this.free,
      z = s.phone ? Math.min(f.w / 600, f.h / 700) : Math.min(f.w / 930, s.H / 900),
      left = f.x + (f.w - (s.phone ? 600 : 930) * z) / 2,
      at = (x, y) => [left + x * z, f.y + y * z];
    this.z = z;
    this.place = s.phone
      ? {
          board: at(300, 238),
          r: 140 * z,
          walk: f.y + 438 * z,
          belt: f.y + 578 * z,
          stacks: [
            [42, 5, 92],
            [556, 6, 104],
          ],
          wheel: at(488, 300),
          wr: 46 * z,
          sleeper: at(104, 438),
          sz: 0.62,
          botch: at(512, 690),
          bh: 205 * z,
          dog: at(66, 580),
          dh: 104 * z,
          bomb: at(170, 552),
          crates: at(338, 578),
          wide: 200 * z,
          lamp: at(150, 120),
        }
      : {
          board: at(430, 326),
          r: 172 * z,
          walk: f.y + 590 * z,
          belt: f.y + 742 * z,
          stacks: [
            [150, 7, 130],
            [770, 4, 110],
            [890, 8, 140],
          ],
          wheel: at(790, 262),
          wr: 66 * z,
          sleeper: at(120, 590),
          sz: 0.86,
          botch: at(790, 876),
          bh: 285 * z,
          dog: at(90, 744),
          dh: 165 * z,
          bomb: at(236, 700),
          crates: at(456, 742),
          wide: 350 * z,
          lamp: at(236, 150),
        };
    this.at = at;
    this.spark ??= [...this.place.lamp];
    this.roof = (x) => f.y + (s.phone ? 40 : 62) * z + Math.sin(x * 0.006 + 1) * 14 * z;
  }

  tick(s, dt) {
    this.since += dt;
    this.built = s.still ? BUILD : this.built + dt;
    this.speed = Math.max(0, this.speed - dt * 0.4);
    const wild = this.boom >= 0 ? 1 + 7 * Math.exp(-this.boom * 0.7) : 1 + 3 * this.speed;
    this.run -= dt * 95 * this.z * wild;
    this.turn += dt * 1.7 * wild;
    if (!this.other) {
      const k = 1 - Math.exp(-dt * 7);
      for (let i = 0; i < this.out.length; i++)
        this.out[i] += ((this.boom >= 0.25 || !this.tiles[i].late ? 1 : 0) - this.out[i]) * k;
    }
    // the light goes where it is pointed, or round the roof
    const p = this.place,
      wish =
        s.pointer && s.pointer[1] + this.rise - this.lift < p.belt
          ? [s.pointer[0], s.pointer[1] + this.rise - this.lift]
          : [
              p.board[0] + Math.sin(s.time * 0.5) * p.r * 2.1,
              this.roof(p.board[0]) + 95 * this.z + Math.sin(s.time * 1.1) * 26 * this.z,
            ];
    this.spark[0] += (wish[0] - this.spark[0]) * (1 - Math.exp(-dt * 3));
    this.spark[1] += (wish[1] - this.spark[1]) * (1 - Math.exp(-dt * 3));
  }

  // how awake a stack is: by how near the light is to it
  near(x, y) {
    return (
      clamp(1 - Math.hypot(this.spark[0] - x, this.spark[1] - y) / (330 * this.z)) +
      (this.boom >= 0 ? Math.exp(-this.boom * 0.6) : 0)
    );
  }

  draw(c, s) {
    const { z } = this,
      t = s.time,
      shake = this.boom >= 0 ? Math.exp(-this.boom * 3.2) * 16 * z : 0;
    const { near, fire } = s,
      sheets = new Set([c, near, fire]),
      p = this.place,
      up = this.rise;
    c.fillStyle = wash(c, 0, s.H);
    c.fillRect(0, 0, s.W, s.H);
    for (const q of sheets) {
      q.save();
      q.translate(Math.sin(t * 70) * shake, Math.cos(t * 83) * shake - up);
    }
    this.backdrop(c, s);
    this.stacks(near, t);
    this.walkway(near, s);
    this.pipes(near, t);
    this.board(near, t);
    this.floor(near, s);
    this.top(near, s);
    if (this.boom >= 0) this.burst(near, fire);
    disc(fire, ...p.board, p.r * 0.98, '#6b4560');
    disc(fire, ...this.spark, 20 * z, '#ffd27a');
    if (this.lit) disc(fire, ...this.match, 13 * z, '#ffc06a');
    for (const q of sheets) q.restore();
    // the light, what is on the board, and once in a while everything at once
    s.mood = LIT.works;
    s.lamp = [this.spark[0], this.spark[1] - up, 1.25, 34 * z];
    s.hearth = [p.board[0], p.board[1] - up, 0.34, p.r * 1.2];
    if (this.lit) s.flash = [this.match[0], this.match[1] - up, 0.8 + 0.3 * Math.sin(t * 40), 50 * z];
    else if (this.boom >= 0 && this.boom < 2.4)
      s.flash = [p.bomb[0], p.bomb[1] - up, 3.4 * Math.exp(-this.boom * 2.2), 60 * z];
  }

  backdrop(c, s) {
    const { z } = this,
      t = s.time,
      [bx, by] = this.place.board;
    // rooms behind rooms
    for (let i = 0; i < 9; i++) {
      const x = between(i * 3, -0.05, 1.05) * s.W,
        y = between(i * 5, 0.2, 1) * this.tall,
        r = between(i * 7, 90, 230) * z;
      oval(
        c,
        x,
        y + Math.sin(t * 0.3 + i) * 8 * z,
        r * 1.2,
        r,
        i % 2 ? '#08414b' : '#07394a',
        between(i, -0.4, 0.4),
      );
    }
    glow(c, bx, by, this.place.r * 1.1, '#19c39a', { steps: 4, strength: 0.055, far: 2.5 });
    for (let i = 0; i < 11; i++)
      stack(
        c,
        ((i + 0.5) / 11) * s.W + between(i, -20, 20) * z,
        this.tall * between(i * 9, 0.52, 0.9),
        between(i * 4, 60, 100) * z,
        4 + Math.floor(dice(i * 6) * 6),
        z * 0.8,
        0,
        1,
      );
    // light comes through the roof
    for (let i = 0; i < 5; i++) {
      const x = ((i + 0.4) / 5) * s.W + Math.sin(t * 0.25 + i) * 24 * z,
        w = between(i * 13, 40, 90) * z;
      c.fillStyle = down(c, 0, this.tall * 0.75, 'rgba(255,240,140,.20)', 'rgba(255,240,140,0)');
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + w, 0);
      c.lineTo(x + w * 2.3 - 150 * z, this.tall * 0.75);
      c.lineTo(x - w * 0.8 - 150 * z, this.tall * 0.75);
      c.fill();
    }
    this.bubbles(c, s);
    skin(c, -20, s.W + 20, this.roof, z, t);
  }
  bubbles(c, s) {
    bubbles(c, 0, s.W, this.roof(0) + 40 * this.z, this.tall, this.z, s.time, s.phone ? 16 : 34);
  }

  stacks(c, t) {
    const { z, place: p } = this;
    for (const [x, count, wide] of p.stacks) {
      const [px] = this.at(x, 0),
        up = p.walk - count * 21 * z,
        awake = this.near(px, up);
      const top = stack(c, px, p.walk, wide * z, count, z, awake),
        turn = clamp(Math.atan2(this.spark[0] - px, top - this.spark[1] || 1), -1.1, 1.1);
      dish(c, px, top, z * 1.15, turn, awake);
    }
  }

  walkway(c, s) {
    this.walk(c, s);
    const { z, place: p } = this;
    sleeper(c, p.sleeper[0], p.sleeper[1], z * p.sz, s.time);
    this.folk(s, (x, i, how) => worker(c, x, p.walk, z, i, s.time, how));
  }
  walk(c, s) {
    const { z, place: p } = this;
    slab(c, -20, p.walk, s.W + 40, 13 * z, 4 * z, '#17305f');
    slab(c, -20, p.walk, s.W + 40, 4.5 * z, 2 * z, '#4562ad');
    for (let x = 10 * z; x < s.W; x += 62 * z) {
      line(
        c,
        [
          [x, p.walk + 13 * z],
          [x + 31 * z, p.walk + 34 * z],
          [x + 62 * z, p.walk + 13 * z],
        ],
        3 * z,
        '#17305f',
      );
    }
    slab(c, -20, p.walk + 32 * z, s.W + 40, 5 * z, 2 * z, '#17305f');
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

  pipes(c, t) {
    const { z, place: p } = this;
    this.pipe(c);
    this.batteries(t, (x, y, turn) => battery(c, x, y, z * 0.95, 1, turn));
    wheel(c, ...p.wheel, p.wr, this.turn, z);
  }
  // from the wheel to the board
  pipe(c) {
    const { z, place: p } = this,
      [bx, by] = p.board,
      [wx, wy] = p.wheel;
    for (const [w, colour] of [
      [20, '#17305f'],
      [9, '#2b4a94'],
    ])
      bend(c, [wx, wy], [wx - 20 * z, by - p.r * 1.35], [bx + p.r * 0.7, by - p.r * 0.8], w * z, colour);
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

  // the window where the sugars come together
  board(c, t) {
    const { z, place: p } = this,
      [x, y] = p.board,
      r = p.r,
      k = clamp(this.built / BUILD),
      size = r * 1.36;
    disc(c, x, y + 8 * z, r * 1.17, '#0a2148');
    disc(c, x, y, r * 1.16, K.steel[1]);
    disc(c, x, y, r * 1.1, K.steel[0]);
    disc(c, x, y, r, '#0a1b3d');
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.clip();
    disc(c, x, y, r * 0.8, '#0e2550');
    disc(c, x, y, r * 0.56, '#13306a');
    // Leave a clean impression in the blue steel as soon as the
    // programme changes. The machine presses fresh pieces into it.
    const colour = this.flavour;
    c.fillStyle = colour[3];
    mark(c, this.app, x, y, size);
    c.fillStyle = thin(colour[1], 0.4);
    mark(c, this.app, x, y - 4 * z, size);
    const count = this.sugar.length,
      come = (i) => clamp((k - 0.16 - (i / count) * 0.62) / 0.2);
    c.save();
    if (k < 1) {
      c.beginPath();
      this.sugar.forEach(([a, b], i) => {
        if (come(i) < 1) return;
        const [hx, hy, hr] = [x + (a / 100) * size, y + (b / 100) * size, (CELL / 100) * size * 0.64];
        for (let v = 0; v < 6; v++)
          c[v ? 'lineTo' : 'moveTo'](
            hx + Math.cos((v / 6) * TAU + TAU / 12) * hr,
            hy + Math.sin((v / 6) * TAU + TAU / 12) * hr,
          );
        c.closePath();
      });
      c.clip();
    }
    c.translate(0, 5 * z);
    c.fillStyle = colour[3];
    mark(c, this.app, x, y, size);
    c.translate(0, -5 * z);
    c.fillStyle = down(c, 0, 100, colour[0], colour[1], colour[2]); // in the mark's own measure
    mark(c, this.app, x, y, size);
    // the seams between the sugars
    c.translate(x - size / 2, y - size / 2);
    c.scale(size / 100, size / 100);
    c.clip(this.shape, 'evenodd');
    c.strokeStyle = thin(colour[3], 0.52);
    c.lineWidth = 0.48;
    c.stroke(this.seams);
    c.restore();
    let busy = [x, y - r * 0.2];
    if (k < 1)
      this.sugar.forEach(([a, b], i) => {
        const f = come(i);
        if (f <= 0 || f >= 1) return;
        const from = i % 2 ? 1 : -1,
          hx = mix(x + from * r * 1.1, x + (a / 100) * size, ease(f)),
          hy = mix(y - r * 0.6, y + (b / 100) * size, ease(f)) - Math.sin(f * Math.PI) * 30 * z;
        busy = [x + (a / 100) * size, y + (b / 100) * size];
        hexagon(c, hx, hy, (CELL / 100) * size * 0.7, K.sugar, f * 4);
      });
    c.restore();
    ring(c, x, y, r * 1.02, 5 * z, thin('#8fb0ee', 0.5));
    c.strokeStyle = thin('#ffffff', 0.5);
    c.lineWidth = 9 * z;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y, r * 0.88, Math.PI * 1.08, Math.PI * 1.34);
    c.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        on = (Math.floor(t * 5) + i) % 4 === 0;
      disc(c, x + Math.cos(a) * r * 1.095, y + Math.sin(a) * r * 1.095, 4.4 * z, on ? '#ffe45c' : '#7181b5');
    }
    // two arms that put them there, and dust it when there is nothing to do
    for (const side of [-1, 1]) {
      const rest = [
          x + side * r * (0.98 + 0.06 * Math.sin(t * 1.3 + side)),
          y + r * (0.62 + 0.1 * Math.sin(t * 1.7 + side)),
        ],
        to = k > 0.1 && k < 1 ? [mix(busy[0], x + side * r * 0.5, 0.35), busy[1]] : rest,
        root = [x + side * r * 1.36, y + r * 0.95],
        elbow = [x + side * r * 1.52, y + r * 0.1];
      line(c, [root, elbow], 19 * z, '#5a2ba8');
      line(c, [elbow, to], 15 * z, '#7a3fd0');
      disc(c, ...elbow, 14 * z, '#ffc23d');
      disc(c, ...elbow, 6 * z, '#c97a1e');
      disc(c, ...to, 11 * z, '#ffc23d');
      for (const k2 of [-1, 1]) line(c, [to, [to[0] - side * 13 * z, to[1] + k2 * 10 * z]], 5 * z, '#fff0a6');
      slab(c, root[0] - 22 * z, root[1] - 10 * z, 44 * z, p.walk - root[1] + 10 * z, 10 * z, '#3b1c78');
    }
  }

  floor(c, s) {
    const { z, place: p } = this,
      t = s.time;
    belt(c, -10, s.W + 10, p.belt, z, this.run);
    // what comes off the line
    const gap = 128 * z,
      from = ((this.run % gap) + gap) % gap,
      [cx] = p.crates;
    for (let x = -gap + from, i = Math.floor(-this.run / gap); x < s.W + gap; x += gap, i++) {
      const near =
        Math.abs(x - cx) < p.wide * 0.62 ||
        Math.abs(x - p.dog[0]) < p.dh * 0.8 ||
        Math.abs(x - p.bomb[0]) < 60 * z;
      if (!near)
        hexagon(
          c,
          x,
          p.belt - 17 * z,
          19 * z,
          ((i % 3) + 3) % 3 === 0 ? ['#ffffff', '#ffe08a', '#e79a2f'] : K.sugar,
          0,
        );
    }
    if (this.other) this.candy(c, t);
    else {
      this.crates(c, t);
      this.bomb(c, t);
    }
    const d = p.dog,
      sway = Math.sin(t * 0.8) * 26 * z;
    fetch(c, { x: d[0] + sway, y: p.belt, size: p.dh, pose: 'run', time: t, glad: true });
  }

  candy(c, t) {
    const { z, place: p, flavour: a } = this;
    const role = this.app.motion;
    const x0 = p.bomb[0] - 12 * z,
      x1 = p.crates[0] + p.wide * 0.48;
    const w = Math.min((x1 - x0) / 3.7, 88 * z);
    for (let i = 0; i < 4; i++) {
      const k = this.run / (w * 4.1) + i * 0.25,
        u = k - Math.floor(k);
      const v = TAU * u;
      const x = mix(x0, x1, u);
      const hop =
        role === 'pour'
          ? Math.abs(Math.sin(v * 2)) * 0.34
          : role === 'orbit'
            ? 0.26 * (1 + Math.sin(v))
            : 0.08;
      c.save();
      c.translate(x, p.belt - w * (0.5 + hop));
      c.rotate(role === 'attract' ? 0.24 * Math.cos(v * 3) : role === 'orbit' ? v : 0.12 * Math.sin(v * 2));
      const skin = this.hot ? [a[1], a[2], a[3]] : a;
      hexagon(c, 0, w * 0.065, w * 0.56, skin, 0);
      c.fillStyle = this.hot ? a[0] : '#231349';
      mark(c, this.app, 0, 0, w * 0.74);
      c.restore();
    }
  }
  crates(c, t) {
    const { z, place: p } = this,
      many = this.out.reduce((a, b) => a + b, 0);
    if (!many || !this.tiles.length) return;
    const size = Math.min(76 * z, p.wide / (many * 1.1)),
      [cx, y] = p.crates;
    let x = cx - (many * size * 1.1) / 2;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    this.tiles.forEach(({ letter, i, late }) => {
      const o = this.out[i],
        w = size * o,
        hop =
          this.boom >= 0
            ? Math.abs(Math.sin(this.boom * 5 - i * 0.5)) * size * 0.55 * Math.exp(-this.boom * 0.9)
            : Math.abs(Math.sin(t * 3.2 + i * 0.9)) * 3 * z;
      if (w > 2) {
        c.save();
        c.translate(x + w / 2, y - w / 2 - hop);
        c.rotate(Math.sin(t * 3.2 + i * 0.9) * 0.03);
        slab(c, -w / 2, -w / 2 + w * 0.07, w, w, w * 0.2, late ? '#c97a1e' : '#c04f97');
        slab(c, -w / 2, -w / 2, w, w * 0.96, w * 0.2, late ? '#ffc23d' : '#ff8cc4');
        slab(c, -w * 0.39, -w * 0.4, w * 0.78, w * 0.74, w * 0.14, late ? '#fff0a6' : '#fff2f9');
        c.fillStyle = '#2a0f4a';
        c.font = font(w * 0.62, 800);
        c.fillText(letter, 0, -w * 0.02);
        c.restore();
      }
      x += w * 1.1;
    });
  }

  bomb(c, t) {
    const { z, place: p } = this,
      [x, y] = p.bomb;
    if (this.boom >= 0) {
      const back = step(4, 5, this.boom);
      if (back > 0) this.ball(c, x, y - (1 - back) * 300 * z, z, 0);
      return;
    }
    this.ball(c, x, y, z * (this.lit ? 1 + 0.07 * Math.sin(t * 34) : 1), this.lit ? this.since / FUSE : 0);
  }
  ball(c, x, y, z, burnt) {
    const r = 40 * z;
    bend(
      c,
      [x + r * 0.5, y - r * 0.85],
      [x + r * 0.9, y - r * 1.75],
      [x + r * mix(1.7, 0.7, burnt), y - r * mix(1.55, 1.1, burnt)],
      5 * z,
      '#e8d3a0',
    );
    if (burnt) {
      const [fx, fy] = (this.match = [x + r * mix(1.7, 0.7, burnt), y - r * mix(1.55, 1.1, burnt)]);
      glow(c, fx, fy, 9 * z, '#ffd24a', { strength: 0.25 });
      disc(c, fx, fy, 8 * z, '#fffbe0');
    }
    shaded(c, x, y, r, '#2b2560', '#17123d', thin('#ffffff', 0.55));
    c.save();
    c.translate(x + r * 0.55, y - r * 0.8);
    c.rotate(0.6);
    slab(c, -r * 0.3, -r * 0.16, r * 0.6, r * 0.32, r * 0.1, '#3d3585');
    c.restore();
  }

  top(c, s) {
    const { z, place: p } = this,
      t = s.time,
      up = this.other ? Number(this.hot) : this.lit ? 1 : this.boom >= 0 && this.boom < 3 ? 0.4 : 0;
    // the lever, and who may touch it
    const [x, y] = p.botch,
      h = p.bh,
      a = mix(-0.5, 0.55, up),
      bx = x - h * 0.55,
      by = y - h * 0.02;
    slab(c, bx - h * 0.16, by - h * 0.1, h * 0.32, h * 0.14, h * 0.04, '#2b3f7a');
    line(
      c,
      [
        [bx, by - h * 0.06],
        [bx + Math.sin(a) * h * 0.42, by - h * 0.06 - Math.cos(a) * h * 0.42],
      ],
      h * 0.045,
      K.steel[2],
    );
    const knob = [bx + Math.sin(a) * h * 0.44, by - h * 0.06 - Math.cos(a) * h * 0.44];
    disc(c, ...knob, h * 0.062, '#ff5c66');
    disc(c, knob[0] - h * 0.018, knob[1] - h * 0.02, h * 0.018, '#ffd0c8');
    const see = [clamp((this.spark[0] - x) / 200, -1, 1), clamp((this.spark[1] - y + h) / 200, -1, 1)];
    botch(c, {
      x,
      y,
      size: h,
      time: t,
      wears: hat,
      look: see,
      mood: this.lit ? 'wow' : this.boom >= 0 && this.boom < 4 ? 'glad' : 'calm',
      hands: [
        [(knob[0] - x) / h, (knob[1] - y) / h],
        this.boom >= 0 && this.boom < 3 ? [0.36, -0.62] : [0.29, -0.16],
      ],
    });
    light(c, ...this.spark, 15 * z, t);
  }

  burst(c, fire) {
    const { z, place: p } = this,
      k = this.boom,
      [x, y] = p.bomb,
      go = 1 - Math.exp(-k * 3);
    if (k < 0.5) for (const q of [c, fire]) disc(q, x, y, 420 * z * go, thin('#fffbe0', 1 - k * 2));
    if (k < 1.6)
      for (const [i, colour] of ['#fff27a', '#ff9d3c', '#ff5c93'].entries()) {
        const r = go * (900 - i * 170) * z,
          w = Math.max(0, (1 - k / 1.6) * (110 - i * 20)) * z;
        if (r > w / 2) for (const q of [c, fire]) ring(q, x, y, r, w, thin(colour, 0.75 * (1 - k / 1.6)));
      }
    for (let i = 0; i < 170; i++) {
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
