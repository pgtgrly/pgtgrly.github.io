/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, played with what is caught in the jar. The toys (toys/) bring rules and numbers. Here a crowd is a line
// of lights, a gate two bent blades of grass, a ball one light in a ring of dew, and sand is pollen that glows when it moves.
import { toyFor } from './toys/toy.js';
import { HAND, GUEST } from './toys/fall.js';
import { RUNNER, COIN } from './toys/crowd.js';
import { BALL, TRAIL, PADDLE, CRYSTAL } from './toys/rim.js';
import { NUMBERS } from './toys/play.js';
import { loaded } from './faces.js';
import { sin, cos, max, min, mix, clip } from './paintbox.js';
import * as J from './paint/jar.js';
import { BODY, GOLD } from './moods.js';

const HIGH = 46, // of a letter, as it is painted
  POLLEN = [[255, 214, 92], [255, 138, 74], [214, 255, 110], [255, 158, 190]]; // prettier-ignore

export function toys({ S, T, said, level }) {
  const q = {};
  let toy = null,
    old = null,
    letters = [],
    gates = [],
    field = null, // the pollen: numbers, and how lately each cell has moved
    heat = null,
    before = null,
    sheet = null,
    paper = null,
    lamp = 0; // how brightly the jar goes off

  const write = () =>
    loaded.then(() => {
      if (!field) return;
      toy?.letters?.forEach((l, i) => letters[i] && S.redo(letters[i], (c) => J.letter(c, l, HIGH)));
      toy?.gates?.forEach((g, i) => gates[i] && S.redo(gates[i], (c) => J.arch(c, g.text)));
      S.finish();
    });
  const o = {
    *paint() {
      q.dew = S.paint(192, 192, J.dew);
      q.hoop = S.paint(30, 84, J.hoop, { ax: 0.7 });
      q.bead = S.paint(26, 26, J.bead);
      q.guest = S.paint(44, 68, J.guest);
      // room for what changes with the app: eight letters, four gates, one heap of pollen
      for (let i = 0; i < 8; i++) letters.push(S.paint(54, 54, () => {}));
      for (let i = 0; i < 4; i++) gates.push(S.paint(96, 96, () => {}));
      yield;
      sheet = document.createElement('canvas');
      sheet.width = sheet.height = 96;
      paper = sheet.getContext('2d', { willReadFrequently: true });
      field = S.paint(96, 96, () => {}, { fine: 1, ax: 0, ay: 0 });
      write();
    },
    get kind() {
      return toy?.name;
    },
    get lamp() {
      return lamp;
    },
    get pull() {
      return toy?.force?.what === 'magnet' ? toy.force.power : 0;
    },
    change(app) {
      const after = toy;
      old = toy;
      toy = app
        ? toyFor(app, {
            room: [J.ROOM.w, J.ROOM.h],
            level: level() === 'full' ? 'full' : 'light',
            seed: 11,
            after,
          })
        : null;
      heat = null;
      write();
    },
    settle() {
      toy?.settle(toy.name === 'crowd' && level() !== 'full' ? 306 : undefined);
    },
    // x and y from 0 to 1 in the room of the toys
    tap: (x, y) => toy?.tap(clip(x), clip(y)),
    step(dt, progress, speed) {
      lamp = max(0, lamp - dt * 1.4);
      if (!toy) return;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) said(e, toy.name);
    },
    flashed(power) {
      lamp = max(lamp, power);
    },
    // `p` is the jar: { x, y, z, m }. `to`: where the magnet is
    draw(p, t, to, how) {
      const { w, h, y: mid } = J.ROOM,
        X = (x) => p.x + (x - 0.5) * w * p.m,
        Y = (y) => p.y + (mid + (y - 0.5) * h) * p.m,
        z = p.z,
        px = h * p.m; // one height of the room, in metres
      const put = (name, x, y, high, up, more) => T.put(name, x, y, z + up, high, { ...how, ...more });
      if (!toy) return;
      const name = toy.name;
      if (name === 'rim') {
        const r = toy.ring.r * px;
        put(q.dew, X(toy.ring.x), Y(toy.ring.y), r / 90, 0.01, {
          turn: t * 0.02,
          alpha: 0.95,
          glow: 0.12 + 0.5 * toy.flash,
        });
      }
      if (name === 'grains') pollen(p);
      const draw = (b, kind, was) => {
        for (let i = 0; i < b.length; i += NUMBERS) {
          const x = X(b[i]),
            y = Y(b[i + 1]),
            a = b[i + 2],
            high = b[i + 3] * px,
            is = Math.round(b[i + 4]),
            life = b[i + 5];
          if (high <= 0) continue;
          if (kind === 'fall') {
            if (is === HAND) T.light(x, y, z + 0.04, high * 0.9, GOLD, life * 0.55, { warm: true });
            else if (is === GUEST) put(q.guest, x, y, high / 60, 0.03, { turn: a, glow: 0.3 });
            else {
              const on = was ? life * 0.4 : 0.72 + 0.28 * life;
              put(letters[is], x, y, high / HIGH / 0.82, 0.02, { turn: a, glow: on, alpha: was ? life : 1 });
              T.light(x, y, z + 0.015, high * 1.15, BODY, 0.1 + 0.34 * life, {
                throws: high * 1.1,
                power: 0.5,
              });
            }
          } else if (kind === 'crowd') {
            if (is === RUNNER) {
              // where the magnet is they come out of the jar and settle on him
              const k = was
                  ? 0
                  : o.pull *
                    clip(1 - Math.hypot(b[i] - (toy.force?.x ?? 0), b[i + 1] - (toy.force?.y ?? 0)) * 3.2),
                s = i * 0.61 + t * 3,
                r = 0.16 + 0.1 * sin(i);
              const gx = to ? mix(x, to.x + cos(s) * r, k) : x,
                gy = to ? mix(y, to.y + sin(s * 1.1) * r, k) : y;
              const seen = clip((1.03 - b[i + 1]) * 9);
              T.light(
                gx,
                gy,
                z + 0.02 + k * 0.1,
                max(high * 0.72, 0.035),
                (i / NUMBERS) % 4 ? BODY : GOLD,
                0.95 * seen,
                { throws: (i / NUMBERS) % 5 ? 0 : 0.7, power: 0.35, least: 2.4 },
              );
            } else if (is === COIN) T.light(x, y, z + 0.02, high * 1.1, GOLD, 0.7 * life, { least: 2 });
            else if (!was) {
              const at = toy.gates.findIndex((g) => g.who === toy.who[i / NUMBERS]),
                g = toy.gates[at];
              if (g)
                put(gates[at], x, y, (g.wide * w * p.m) / 74, 0.01, {
                  glow: 0.5 + 0.45 * life,
                  tint: g.good ? undefined : [0.62, 0.66, 0.95],
                  tall: 1,
                });
            }
          } else if (kind === 'rim') {
            if (is === BALL) T.light(x, y, z + 0.03, high * 2.6, BODY, 1, { throws: 0.9, power: 0.8 });
            else if (is === TRAIL) T.light(x, y, z + 0.02, high * 1.8, BODY, life * 0.4, {});
            else if (is === CRYSTAL) put(q.bead, x, y, high / 19, 0.015, { glow: life < 0.8 ? 0.75 : 0.3 });
            else if (is === PADDLE)
              !was && put(q.hoop, x, y, (toy.ring.r * px) / 90, 0.02, { turn: a, glow: 0.2 });
            else T.light(x, y, z + 0.03, high * 2.2, [0.7, 0.95, 1], life * 0.8, { least: 2 });
          } else {
            const [r, g, l] = POLLEN[(is + 3) % 4];
            T.light(
              x,
              y,
              z + 0.03,
              max(high * 1.6, 0.03),
              [r / 255, g / 255, l / 255],
              was ? life * 0.5 : 0.7,
              { least: 2.2 },
            );
          }
        }
      };
      if (old) draw(toy.left, toy.leftKind, true);
      draw(toy.bodies, name, false);
      if (lamp > 0)
        T.light(p.x, Y(0.8), z + 0.05, 1.1 + 1.6 * lamp, BODY, min(1, lamp), {
          throws: 13,
          power: 1.2 * lamp,
        });
    },
  };

  // The heap, a dot for each cell. What lies still is dark, what has just moved is bright
  function pollen(p) {
    const { cols, rows, field: cells } = toy,
      n = cols * rows;
    if (!heat || heat.length !== n) {
      heat = new Float32Array(n);
      before = Uint8Array.from(cells);
      sheet.image = paper.createImageData(cols, rows);
    }
    const { image } = sheet,
      d = image.data;
    let sum = 0;
    for (let k = 0; k < n; k++) {
      const v = cells[k];
      heat[k] = v !== before[k] ? 1 : heat[k] * 0.94;
      before[k] = v;
      const seen = v > 0 && v < 200,
        c = POLLEN[(v + 3) % 4],
        b = 0.3 + 0.12 * ((k * 7919) % 13 > 6 ? 1 : 0) + 0.6 * heat[k];
      d[k * 4] = seen ? c[0] * b : 0;
      d[k * 4 + 1] = seen ? c[1] * b : 0;
      d[k * 4 + 2] = seen ? c[2] * b * 0.9 : 0;
      d[k * 4 + 3] = seen ? 255 : 0;
      if (seen) sum += heat[k];
    }
    const { w, h, y } = J.ROOM;
    S.redo(field, (c) => c.putImageData(image, 0, 0), true);
    // the sheet is 96 by 96, the heap is only a corner of it
    T.put(
      { ...field, w: cols, h: rows, uw: (field.uw * cols) / 96, vh: (field.vh * rows) / 96 },
      p.x - (w / 2) * p.m,
      p.y + (y - h / 2) * p.m,
      p.z + 0.01,
      (w * p.m) / cols,
      { haze: 0, glow: 0.9, close: 1, tall: h / rows / (w / cols) },
    );
    T.light(p.x, p.y - 44 * p.m, p.z + 0.02, 0.9, GOLD, clip(sum / 160) * 0.3, {
      throws: 2.2,
      power: 0.9,
      warm: true,
    });
  }
  return o;
}
