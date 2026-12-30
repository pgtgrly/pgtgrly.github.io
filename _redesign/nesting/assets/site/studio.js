/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps in the belly of the second doll, as wooden toys. The toys bring rules and numbers (toys/toy.js). Here the letters are
// dolls, the crowd runs through painted gates, the ball is a bead in an open shell, and the sand is sawdust in four colours.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { apps } from './apps.js';
import { sin, cos, PI, max, min, random } from './paintbox.js';
import { sheet, SKIN, ball, skittle, facing } from './lathe.js';
import { at, turn, on, wide } from './place.js';
import { LAYERS } from './skins.js';
import { cell, WHITE } from './atlas.js';
import { letterDoll, person, glyph } from './ten.js';
import { moulding } from './niche.js';
import { oval } from './flowers.js';

const DUST = [[232, 84, 46], [246, 186, 66], [38, 140, 140], [250, 226, 186]], // prettier-ignore
  FINE = 2, // dots for one grain, each way
  SAND = 15; // the cell where the sawdust is
const START = 3; // so many set out before the first gate

const label = (c, text, good) => {
  c.fillStyle = good ? '#0f6a58' : '#7d1430';
  c.fillRect(0, 0, 1, 1);
  oval(c, 0.5, 0.5, 0.62, 0.45, good ? '#17806a' : '#9c1f3c');
  glyph(c, text, 0.5, 0.5, 0.6, good ? '#063a30' : '#4a0718');
};

export function studio(b, crew, full) {
  const { parts } = crew;
  const n = full ? 20 : 12,
    body = b.shape(person(n)),
    face = b.shape(sheet(SKIN, false, 1)),
    gem = b.shape(ball(3, 6)),
    funnel = b.shape(skittle([[0, 1], [0.5, 1], [0.46, 0.86], [0.16, 0.4], [0.11, 0], [0, 0]], n, 0.08)), // prettier-ignore
    chip = b.shape(moulding([[-0.5, 0.1, 0], [-0.2, -0.12, 0.1], [0.16, -0.06, -0.08], [0.45, 0.16, 0]], 0.11, 0, 5, false)); // prettier-ignore
  let arc = null,
    road = null,
    toy = null,
    old = null,
    fine = null,
    box = { x: 0, y: 0, w: 1, h: 1, z: 0 },
    seat = null; // where the hollow was last, to find a tap again
  // every letter and every sign that any of the apps needs has its own cell
  const texts = [];
  const cellOf = (kind, text) => texts.findIndex((q) => q.kind === kind && q.text === text);
  for (const app of apps.list) {
    const t = toyFor(app, { room: [1.4, 1], start: START });
    for (const text of t.letters ?? []) if (cellOf('doll', text) < 0) texts.push({ kind: 'doll', text });
    for (const g of t.gates ?? []) if (cellOf('sign', g.text) < 0) texts.push({ kind: 'sign', text: g.text, good: g.good }); // prettier-ignore
  }
  const shades = random(5),
    speck = Uint8Array.from({ length: 997 }, () => shades() * 70);

  const X = (x) => box.x + (x - 0.5) * box.w,
    Y = (y) => box.y + (1 - y) * box.h;

  function sawdust() {
    const { field, cols, rows } = toy,
      w = cols * FINE,
      h = rows * FINE;
    if (fine?.length !== w * h * 4) fine = new Uint8Array(w * h * 4);
    for (let y = 0, k = 0; y < h; y++)
      for (let x = 0; x < w; x++, k += 4) {
        const g = field[(y >> 1) * cols + (x >> 1)],
          ink = DUST[(g - 1) & 3];
        if (!g) {
          fine[k + 3] = 0;
          continue;
        }
        const s = 0.72 + speck[(x * 31 + y * 57 + g * 7) % 997] / 175;
        for (let j = 0; j < 3; j++) fine[k + j] = min(255, ink[j] * s);
        fine[k + 3] = 255;
      }
    const at = (b.side * 3) / 4;
    b.dots(LAYERS.toys, at, at, w, h, fine);
    return [0.75, 0.75, w / b.side, h / b.side];
  }

  function one(put, d, i, kind, who, was) {
    const h = d[i + 3] * box.h,
      is = Math.round(d[i + 4]),
      life = d[i + 5];
    if (h <= 0) return;
    const x = X(d[i]),
      y = Y(d[i + 1]),
      a = -d[i + 2],
      far = was ? 1 + (1 - life) : 0;
    if (kind === 'fall') {
      if (is === HAND) {
        put.light(at(x, y, box.z + h, h * 2.6), 1, 0.5 * life);
        put.light(at(x, y, box.z + h, h * (1.5 + 0.2 * sin(toy.age * 6))), 4, 0.8 * life);
      } else if (is === GUEST) guest(put, turn(x, y - h * 0.5, box.z - h * 0.2, h, 0, a));
      else {
        const s = h / 1.3,
          text = (was ? old : toy)?.letters?.[is];
        const k = cellOf('doll', text);
        if (k < 0) put(parts.ball, at(x, y, box.z, h), [0.96, 0.69, 0.2], { far });
        else put(body, on(turn(x, y, box.z, s, 0, a), at(0, -0.205, 0)), [1 + 0.5 * life, 1 + 0.4 * life, 1 + 0.2 * life], { layer: LAYERS.toys, cell: cell(k), far, soft: 0.1 }); // prettier-ignore
      }
    } else if (kind === 'crowd') {
      const deep = box.z - (1 - min(1, d[i + 1])) * box.h * 0.4;
      if (is === RUNNER)
        put(body, on(turn(x, y + sin(toy.age * 14 + who) * h * 0.06, deep, h, (who % 7) * 0.1 - 0.3, a), at(0, -0.1, 0)), [1, 1, 1], { cell: cell(who % 4), far }); // prettier-ignore
      else if (is === COIN)
        put(parts.ball, wide(turn(x, y, deep, h, a), 1, 1, 0.22), [1, 0.76, 0.2], { shine: 1.5, far });
      else if (!was) {
        const g = toy.gates.find((q) => q.who === who);
        if (!g) return;
        const w = g.wide * box.w,
          ink = g.good ? [0.1, 0.5, 0.42] : [0.62, 0.14, 0.26];
        for (const s of [-1, 1]) put(parts.peg, wide(at(x + s * w * 0.46, y - h * 0.5, deep), h * 0.09, h * 0.9, h * 0.09), [0.96, 0.7, 0.24]); // prettier-ignore
        put(
          parts.peg,
          wide(turn(x - w * 0.52, y + h * 0.22, deep, 1, 0, -PI / 2), h * 0.56, w * 1.04, h * 0.1),
          ink,
        );
        put(face, wide(at(x, y + h * 0.22, deep + h * 0.07), min(w * 0.94, h * 0.9), h * 0.54, 1), [1 + life, 1 + life, 1 + life], { layer: LAYERS.toys, cell: cell(max(0, cellOf('sign', g.text)), 0.02) }); // prettier-ignore
      }
    } else if (kind === 'rim') {
      if (is === BALL) put(parts.ball, at(x, y, box.z, h * 1.3), [0.9, 0.12, 0.12], { shine: 1.6 });
      else if (is === TRAIL) put.light(at(x, y, box.z - h * 0.3, h * 1.8), 1, life * 0.35);
      else if (is === CRYSTAL)
        put(gem, turn(x, y, box.z, h * 1.15, who + toy.age * 0.3, a), life > 0.7 ? [0.2, 0.68, 0.68] : [0.98, 0.72, 0.3], { shine: 1.5 }); // prettier-ignore
      else if (is !== PADDLE)
        put(chip, turn(x, y, box.z, h * 1.8, a * 3, a), [1, 0.82, 0.55], { shine: 0.4, far: 2 - life });
    } else
      put(
        parts.ball,
        at(x, y, box.z, h * 1.6),
        DUST[(is + 3) % 4].map((q) => q / 255),
        { shine: 0.2, far },
      );
  }
  // a turned penguin, who drops the letters in
  function guest(put, m) {
    const ink = [0.1, 0.14, 0.22],
      p = (s, q, dye, more) => put(s, on(m, q), dye, more);
    p(parts.head, at(0, 0, 0, 1), ink);
    p(parts.ball, wide(at(0, 0.4, 0.22), 0.66, 0.74, 0.62), [1, 0.96, 0.88]);
    p(parts.snout, wide(turn(0, 0.66, 0.44, 1, 0, 0, PI / 2), 0.2, 0.22, 0.14), [1, 0.62, 0.16]);
    for (const s of [-1, 1]) {
      p(parts.ball, at(s * 0.14, 0.76, 0.42, 0.1), [0.06, 0.04, 0.08], { shine: 1.6 });
      p(parts.ball, wide(turn(s * 0.5, 0.45, 0, 1, 0, s * 0.5), 0.14, 0.6, 0.34), ink);
      p(parts.ball, wide(at(s * 0.2, 0.02, 0.24), 0.3, 0.12, 0.36), [1, 0.62, 0.16]);
    }
  }

  return {
    cells: texts.length ? 15 : 0,
    paint(c, i) {
      const q = texts[i];
      if (q?.kind === 'doll') letterDoll(c, i * 3 + 1, q.text);
      else if (q) label(c, q.text, q.good);
    },
    get kind() {
      return toy?.name ?? '';
    },
    // the space in the hollow, in the doll's own px
    fit(niche, seam) {
      const w = niche.wide * 2 * 0.94,
        h = niche.high * 0.9;
      box = {
        x: 0,
        y: niche.foot - seam,
        w,
        h,
        z: niche.back + (niche.front - niche.back) * 0.52,
        back: niche.back,
      };
      toy?.fit([w, h]);
      this.furnish();
    },
    furnish() {
      if (toy?.name === 'rim') {
        const { half } = toy.paddle,
          r = toy.ring.r * box.h;
        const path = Array.from({ length: 13 }, (_, i) => {
          const a = (i / 6 - 1) * half;
          return [cos(a) * r, sin(a) * r, 0];
        });
        arc = b.shape(moulding(path, box.h * 0.026, 0, 8, false), arc);
      }
      if (toy?.name === 'crowd') {
        const corners = [],
          faces = [];
        for (let i = 0; i <= 10; i++) {
          const f = (i / 10) ** 1.6;
          for (const s of [-1, 1]) {
            const [x, y] = toy.at(s * 1.15, f);
            corners.push(
              X(x),
              Y(y) - 4,
              box.z - (1 - min(1, y)) * box.h * 0.4 - 6,
              0,
              0.8,
              0.6,
              s * 0.2 + 0.5,
              f * 1.4,
              SKIN,
            );
          }
          if (i) faces.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
        }
        road = b.shape(facing({ corners, faces }), road);
      }
    },
    change(app) {
      old = toy;
      toy = app ? toyFor(app, { room: [box.w, box.h], level: full ? 'full' : 'light', seed: 11, after: toy, start: START }) : null; // prettier-ignore
      this.furnish();
    },
    settle() {
      toy?.settle(toy.name === 'crowd' && !full ? 306 : undefined);
    },
    step(dt, progress, speed, said) {
      if (!toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) said(e.what, e.power, toy.name);
    },
    // a tap in the window. Gives false when it was somewhere else
    tap(v, sx, sy) {
      if (!seat || !toy) return false;
      const z = seat.m[10] * box.z + seat.m[11],
        p = v.meets(sx, sy, z),
        x = (p[0] - seat.m[3]) / seat.m[0],
        y = (p[1] - seat.m[7]) / seat.m[5];
      const fx = (x - box.x) / box.w + 0.5,
        fy = 1 - (y - box.y) / box.h;
      if (fx < -0.04 || fx > 1.04 || fy < -0.1 || fy > 1.06) return false;
      toy.tap(max(0, min(1, fx)), max(0, min(1, fy)));
      return true;
    },
    draw(m, look, flat) {
      seat = { m };
      if (!toy) return;
      const base = { layer: LAYERS.crew, cell: WHITE, shine: 1, ...look };
      const put = (shape, q, dye, more) => b.put(shape, on(m, q), { ...base, dye, ...more });
      put.light = (q, kind, much) => b.thin(flat, on(m, q), { dye: [1, 0.8, 0.42], much, kind, add: 1 });
      const { w, h, z } = box;
      if (toy.name === 'rim') {
        const r = toy.ring.r * h;
        // an open shell seen from above, and the piece of its rim that catches the bead
        put(parts.ring, wide(turn(0, Y(0.5), z - h * 0.05, 1, 0, 0, PI / 2), r * 2.1, r * 1.1, r * 2.1), [0.93, 0.7, 0.42], { layer: LAYERS.wood, cell: [0, 0, 1, 1], shine: 0.5 }); // prettier-ignore
        put(
          arc,
          turn(0, Y(0.5), z + h * 0.02, 1, 0, -toy.paddle.angle),
          [1, 0.66 + 0.3 * toy.flash, 0.16 + 0.6 * toy.flash],
          { shine: 1.5 },
        );
      }
      if (toy.name === 'crowd')
        put(road, at(0, 0, 0), [0.98, 0.7, 0.44], { layer: LAYERS.wood, cell: [0, 0, 1, 1], shine: 0.4 });
      if (toy.name === 'grains') {
        const c = sawdust(),
          lean = -toy.lean * 0.12;
        b.put(face, on(m, on(turn(0, box.y, z - h * 0.02, 1, 0, lean), wide(at(0, h * 0.5, 0), w, h, 1))), {
          ...base,
          layer: LAYERS.toys,
          cell: c,
          shine: 0.15,
        });
        put(funnel, wide(at(0, Y(0.13), z), h * 0.3, h * 0.2, h * 0.3), [0.96, 0.7, 0.24], { shine: 1.4 });
      }
      const l = toy.left;
      for (let i = 0; i < l.length; i += NUMBERS) one(put, l, i, toy.leftKind, i, true);
      const d = toy.bodies;
      for (let i = 0; i < d.length; i += NUMBERS) one(put, d, i, toy.name, toy.who[i / NUMBERS], false);
    },
  };
}
