/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, thrown on the rock by a lamp. The toys bring rules and numbers. Here they get their stuff: letters are
// stencils before the lamp, a crowd is spots of light, a ball is a spot in the lamp's own ring, and sand is melted salt.
import { toyFor } from './toys/toy.js';
import { HAND as WAITS, GUEST } from './toys/fall.js';
import { RUNNER, COIN as MONEY } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { font, loaded } from './faces.js';
import { sin, cos, PI } from './paintbox.js';
import {
  SPOT,
  STENCIL,
  HAND,
  GATE,
  PRISM,
  SPLINTER,
  RING,
  BOARD,
  SALT,
  COIN,
  FIGURE,
  CELLS,
} from './wall.js';

const GOLD = [1, 0.8, 0.42],
  AMBER = [1, 0.62, 0.24],
  BLUE = [0.45, 0.72, 1],
  SALTS = [[1, 0.74, 0.16], [1, 0.36, 0.1], [0.2, 0.86, 0.74], [0.86, 0.2, 0.5]]; // prettier-ignore
const CELL = 48, // dots
  GATES = 8, // cells of the sheet: the letters come first, then these
  PUPPET = 12,
  OLD = 16;

// A penguin of sheet steel. The light comes through his belly, his eyes and his beak
function puppet(c, x, y) {
  c.save();
  c.translate(x + CELL / 2, y + CELL / 2);
  c.scale(CELL / 100, CELL / 100);
  const oval = (a, b, w, h, turn = 0) => {
    c.beginPath();
    c.ellipse(a, b, w, h, turn, 0, 7);
    c.fill();
  };
  c.fillStyle = '#0f0';
  oval(0, 4, 29, 41);
  oval(-30, 8, 8, 24, 0.4);
  oval(30, 8, 8, 24, -0.4);
  oval(-13, 44, 12, 5);
  oval(13, 44, 12, 5);
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = '#f00';
  oval(0, 17, 17, 21);
  oval(-9, -18, 5, 6);
  oval(9, -18, 5, 6);
  c.beginPath();
  c.moveTo(-6, -9);
  c.lineTo(6, -9);
  c.lineTo(0, -1);
  c.fill();
  c.restore();
}

export function studio(wall, { level, said }) {
  const sheet = document.createElement('canvas');
  sheet.width = CELL * CELLS;
  sheet.height = CELL * 4;
  const c = sheet.getContext('2d');
  let toy = null,
    old = null,
    box = { x: 0, y: 0, w: 1, h: 1 },
    lift = 0; // metres: how far the light has gone up the rock with the cradle

  function letter(k, text, size = 1) {
    if (!text) return;
    const x = (k % CELLS) * CELL,
      y = Math.floor(k / CELLS) * CELL;
    c.save();
    c.beginPath();
    c.rect(x + 1, y + 1, CELL - 2, CELL - 2);
    c.clip();
    c.fillStyle = '#f00';
    c.font = font(CELL * 0.92 * size);
    c.textAlign = 'center';
    const m = c.measureText(text),
      wide = Math.max(1, m.width / (CELL * 0.92));
    c.translate(
      x + CELL / 2,
      y + CELL / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 / wide,
    );
    c.scale(1 / wide, 1 / wide);
    c.fillText(text, 0, 0);
    c.restore();
  }
  function write() {
    if (!toy) return;
    c.clearRect(0, 0, sheet.width, sheet.height);
    toy.letters?.forEach((l, i) => letter(i, l));
    old?.letters?.forEach((l, i) => letter(OLD + i, l));
    toy.gates?.forEach((g, i) => letter(GATES + i, g.text, 0.92));
    puppet(c, (PUPPET % CELLS) * CELL, Math.floor(PUPPET / CELLS) * CELL);
    wall.write(sheet);
  }
  loaded.then(write);

  const X = (x) => box.x + (x - 0.5) * box.w,
    Y = (y) => box.y + lift + (0.5 - y) * box.h;

  function body(b, i, kind, letters, who, was) {
    const x = X(b[i]),
      y = Y(b[i + 1]),
      turn = -b[i + 2],
      h = (b[i + 3] * box.h) / 2,
      is = Math.round(b[i + 4]),
      life = b[i + 5];
    if (h <= 0) return;
    if (kind === 'fall') {
      if (is === WAITS) wall.put(x, y, h * 1.5, h * 1.5, 0, HAND, 0, GOLD, life);
      else if (is === GUEST) wall.put(x, y, h * 1.15, h * 1.15, turn, FIGURE, PUPPET, GOLD, 1);
      else wall.put(x, y, h * 0.98, h * 0.98, turn, STENCIL, letters + is, GOLD, was ? life * 0.4 : life);
    } else if (kind === 'crowd') {
      if (is === RUNNER) {
        // where the road is over they go out
        const seen = Math.min(1, (1.03 - b[i + 1]) * 9);
        if (seen > 0) wall.put(x, y, h * 0.88, h * 0.88, 0, SPOT, 0.9 * seen, who % 3 ? GOLD : AMBER, seen);
      } else if (is === MONEY) wall.put(x, y, h, h, 0, COIN, cos(b[i + 2]), [1, 0.9, 0.5], life);
      else if (!was) {
        const at = toy.gates.findIndex((g) => g.who === who),
          g = toy.gates[at];
        if (g) wall.put(x, y, (g.wide * box.w) / 2, h, 0, GATE, GATES + at, g.good ? GOLD : BLUE, life);
      }
    } else if (kind === 'rim') {
      if (is === BALL) wall.put(x, y, h * 1.5, h * 1.5, 0, SPOT, 0, GOLD, 1.1);
      else if (is === TRAIL) wall.put(x, y, h * 1.2, h * 1.2, 0, SPOT, 0, AMBER, life * 0.4);
      else if (is === CRYSTAL) wall.put(x, y, h * 1.7, h * 1.7, turn + who, PRISM, life, GOLD, 1);
      else if (is !== PADDLE) wall.put(x, y, h * 2.4, h * 2.4, turn, SPLINTER, (who * 0.37) % 1, GOLD, life);
    } else wall.put(x, y, h * 1.3, h * 1.3, 0, COIN, 1, SALTS[(is + 3) % 4], was ? life : 1.1);
  }

  return {
    get kind() {
      return toy?.name ?? '';
    },
    get box() {
      return box;
    },
    change(app, how = level) {
      const after = toy;
      old = toy;
      toy = app
        ? toyFor(app, { room: [box.w, box.h], level: how === 'full' ? 'full' : 'light', seed: 11, after })
        : null;
      write();
    },
    fit(to) {
      box = to;
      toy?.fit([box.w, box.h]);
    },
    settle() {
      // a crowd of ninety sets out in smaller groups, and tells its story a little later
      toy?.settle(toy.name === 'crowd' && level !== 'full' ? 306 : undefined);
    },
    // where the magnet pulls, or null
    get pull() {
      const f = toy?.force;
      return f?.what === 'magnet' ? { x: X(f.x), y: Y(f.y), power: f.power } : null;
    },
    inside: (x, y) => Math.abs(x - box.x) < box.w / 2 && Math.abs(y - box.y - lift) < box.h / 2,
    tap(x, y) {
      toy?.tap((x - box.x) / box.w + 0.5, 0.5 - (y - box.y - lift) / box.h);
    },
    step(dt, progress, speed) {
      if (!toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) said(e.what, X(e.x), Y(e.y), e.power, toy.name);
    },
    draw(time, seen = 1, up = 0) {
      lift = up;
      if (!toy) {
        // no app: the lamp shows the sun's own ring, going round
        const r = Math.min(box.w, box.h) * 0.45;
        wall.tell(wall.put(box.x, box.y + up, r, r, 0, RING, 0.1, GOLD, seen), time * 0.5, 0.5);
        return;
      }
      const { x, w, h } = box,
        y = box.y + up;
      const name = toy.name;
      if (name === 'fall') wall.put(x, y, w / 2, h / 2, 0, BOARD, 0, [0.62, 0.38, 0.15], seen);
      if (name === 'crowd') wall.put(x, y - h * 0.05, w / 2, h * 0.47, 0, BOARD, 0, [0.16, 0.09, 0.05], seen);
      if (name === 'grains') {
        wall.put(x, y, w / 2, h / 2, 0, BOARD, 0.5, [0.16, 0.09, 0.05], seen);
        wall.pour(toy.field, toy.cols, toy.rows);
        wall.put(x, y, w / 2 / 1.0, h / 2, 0, SALT, 0, [0.9, 0.45, 0.2], 0.9);
      }
      if (name === 'rim') {
        const r = (toy.ring.r * h) / 0.93;
        wall.tell(wall.put(x, y, r, r, 0, RING, toy.flash, GOLD, seen), -toy.paddle.angle, toy.paddle.half);
      }
      const b = toy.left;
      for (let i = 0; i < b.length; i += NUMBERS) body(b, i, toy.leftKind, OLD, i, true);
      const d = toy.bodies;
      for (let i = 0; i < d.length; i += NUMBERS) body(d, i, name, 0, toy.who[i / NUMBERS], false);
    },
    // where the big mirrors' own spots stand while an app plays: round it, as its frame
    frame() {
      const { x, y, w, h } = box,
        a = w / 2 + 0.55,
        b = h / 2 + 0.55;
      const name = toy?.name;
      if (name === 'rim' || !name) {
        const r = ((toy?.ring.r ?? 0.45) * h) / 0.93 + 0.75;
        return [
          Array.from({ length: 73 }, (_, i) => [x + r * cos((i * PI) / 36), y + r * sin((i * PI) / 36)]),
        ];
      }
      if (name === 'grains') return [[[x - a, y + b], [x - a, y - b], [x + a, y - b], [x + a, y + b]]]; // prettier-ignore
      if (name === 'crowd') {
        const road = (side) =>
          Array.from({ length: 9 }, (_, i) => toy.at(side * 1.12, (i / 8) ** 2)).map(([p, q]) => [
            X(p),
            Y(q),
          ]);
        return [road(-1), road(1)];
      }
      return [[[x - a, y + b * 0.2], [x - a, y - b], [x + a, y - b], [x + a, y + b * 0.2]]]; // prettier-ignore
    },
  };
}
