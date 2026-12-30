/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps, played on the set with what a studio has: blocks of lettered wood, extras with hats, a reel of film as a ring,
// and paper snow. The rules are in toys/. Everything here is measured in metres, from the middle of the floor of the little stage.
import { apps } from '../apps.js';
import { toyFor } from '../toys/toy.js';
import { level } from '../stage/levels.js';
import { shapes } from './mesh.js';
import { LETTERS, letterAt } from './layers.js';
import { BOARDING, BRASS, DARKWOOD, GOLD, RED, STEEL } from './stuff.js';
import { chain, clamp, luck, move, scale, turn } from './sums.js';

const PAINTS = [[0.98, 0.3, 0.16], [1, 0.74, 0.2], [0.12, 0.62, 0.62], [0.96, 0.9, 0.78], [0.94, 0.42, 0.56], [0.2, 0.36, 0.72], [0.42, 0.68, 0.3], [0.98, 0.52, 0.14]]; // prettier-ignore
const WHITE = { c: [1, 1, 1], gloss: 0.4 };

export function toys(w) {
  const { S, s, fine } = w,
    seg = fine ? 20 : 11;
  const make = (draw, most) => {
    const b = shapes();
    draw(b);
    return S.many(b, most);
  };
  const P = {
    cube: make((b) => b.box(0, 0, 0, 1, 1, 1, { ...WHITE, gloss: 0.5 }, 0.09), 90),
    plank: make((b) => b.box(0, 0, 0, 1, 1, 1, { ...BOARDING, c: [1, 0.86, 0.66] }, 0.02), 40),
    ball: make((b) => b.ball(0, 0, 0, 0.5, { ...WHITE, gloss: 0.95 }, { seg, rows: seg - 4 }), 40),
    gem: make((b) => b.ball(0, 0, 0, 0.62, { ...WHITE, gloss: 0.95 }, { seg: 5, rows: 2 }), 110),
    flake: make(
      (b) => b.box(0, 0, 0, 1, 1, 0.12, { ...WHITE, gloss: 0.12, soft: 0.2 }, 0),
      fine ? 1700 : 620,
    ),
    // an extra: a peg with a coat, a face and a hat
    extra: make((b) => {
      b.lathe([[0.0, 0.0], [0.17, 0.0], [0.19, 0.06], [0.15, 0.3], [0.17, 0.5], [0.09, 0.6], [0, 0.62]], fine ? 12 : 7, WHITE); // prettier-ignore
      b.ball(0, 0.73, 0, 0.13, { c: [1, 0.86, 0.7], gloss: 0.4 }, { seg: fine ? 10 : 6, rows: fine ? 8 : 5 });
      b.lathe([[0.2, 0.8], [0.2, 0.815], [0.12, 0.82], [0.115, 0.98], [0, 0.99]], fine ? 12 : 7, { c: [0.16, 0.12, 0.18], gloss: 0.4 }); // prettier-ignore
    }, 240),
    reel: make((b) => {
      b.at(turn('x', Math.PI / 2), () => {
        b.lathe([[0.94, -0.03], [1.0, -0.03], [1.04, 0], [1.0, 0.03], [0.94, 0.03], [0.93, 0], [0.94, -0.03]], fine ? 48 : 26, STEEL); // prettier-ignore
        b.lathe(
          [
            [0, -0.05],
            [0.93, -0.05],
          ],
          fine ? 48 : 26,
          { c: [0.1, 0.13, 0.2], gloss: 0.9 },
          { sharp: 9 },
        );
      });
    }, 1),
    arc: make((b) => b.box(0, 0, 0, 1, 1, 1, { ...BRASS }, 0.16), 14),
  };
  const words = new Map();
  const block = (q) => {
    if (!words.has(q))
      words.set(
        q,
        make((b) => {
          b.box(0, 0, 0, 1, 1, 0.55, { ...WHITE, gloss: 0.45 }, 0.05);
          b.card([[-0.43, -0.43, 0.279], [0.43, -0.43, 0.279], [0.43, 0.43, 0.279], [-0.43, 0.43, 0.279]], { c: [0.2, 0.07, 0.1], tile: LETTERS, cut: 1, gloss: 0.3 }, letterAt(q)); // prettier-ignore
        }, 6),
      );
    return words.get(q);
  };
  let toy = null,
    room = [2, 1.6],
    shake = 0,
    time = 0,
    seed = 3;
  const born = (after) =>
    toyFor(apps.app, { room, level: level.now === 'full' ? 'full' : 'light', seed: seed++, start: 3, gates: ['+10', 'x3'], after }); // prettier-ignore
  const own = {
    get toy() {
      return toy;
    },
    shake: 0,
    pop: 0,
    fit(W, H) {
      if (Math.abs(W - room[0]) + Math.abs(H - room[1]) < 0.01 && toy) return;
      room = [W, H];
      if (toy) toy.fit(room);
      else {
        toy = born();
        if (s.still) toy.settle();
      }
      for (const q of new Set(toy.letters ?? [])) if (q) block(q);
    },
    change() {
      toy = born(toy ?? undefined);
      if (s.still) toy.settle();
      for (const q of [...(toy.letters ?? []), ...(toy.gates ?? []).flatMap((g) => [...said(g.text)])])
        if (q) block(q);
    },
    settle: () => toy?.settle(),
    tap: (x, y) => toy?.tap(clamp(x), clamp(y)),
    tick(dt, progress, speed, tell) {
      if (!toy) return;
      time += dt;
      toy.go(progress, speed);
      toy.step(dt);
      own.pop *= Math.exp(-dt * 3);
      for (const e of toy.events) {
        if (e.what === 'pop' || e.what === 'fling' || e.what === 'slide')
          own.pop = Math.max(own.pop, Math.min(1, 0.3 + e.power * 0.25));
        tell?.(e);
      }
      shake = toy.tremble ? toy.tremble ** 2 * 0.03 : 0;
    },
    // `at`: the middle of the floor of its stage, as a matrix
    draw(at) {
      if (!toy) return;
      for (const it of [...Object.values(P), ...words.values()]) it.n = 0;
      const [W, H] = room,
        X = (x) => (x - 0.5) * W,
        Y = (y) => (1 - y) * H,
        put = (it, m, dye) => it.add(chain(at, m), dye);
      stage[toy.name]?.(put, X, Y, W, H);
      for (let i = 0; i < toy.left.length; i += 8) {
        const [x, y, a, size] = toy.left.subarray(i, i + 8),
          q = Math.min(size, 0.16) * H;
        if (q > 0.004)
          put(P.cube, chain(move(X(x), Y(y), 0.2), turn('z', a), turn('x', a * 0.6), scale(q)), [
            ...PAINTS[(i / 8) % 8],
            1,
          ]);
      }
      for (const it of [...Object.values(P), ...words.values()]) S.draw(it);
    },
  };
  const said = (text) => text.replace('−', '-').replace('×', 'x');
  const stage = {
    fall(put, X, Y, W, H) {
      const { bodies } = toy;
      for (let i = 0; i < bodies.length; i += 8) {
        const [x, y, a, size, kind, life] = bodies.subarray(i, i + 8);
        if (kind > 7) continue;
        const q = size * H,
          j = shake * Math.sin(time * 71 + kind * 2);
        put(block(toy.letters[kind] || '?'), chain(move(X(x) + j, Y(y), 0.12), turn('z', -a), turn('y', a * 0.7), scale(q * 0.97)), [...PAINTS[kind % 8].map((c) => c * (0.86 + 0.5 * life)), 1]); // prettier-ignore
      }
      // the table they stand on, with a rim
      const size = toy.place(0)[2] * H,
        long = toy.letters.length * size * 1.06 + 0.12;
      put(P.plank, chain(move(0, -0.03, 0.12), scale(long, 0.06, 0.62)), [
        ...DARKWOOD.c.map((c) => c * 1.9),
        1,
      ]);
      for (const q of [-1, 1])
        put(P.arc, chain(move(q * (long / 2 + 0.03), size * 0.32, 0.12), scale(0.05, size * 0.8, 0.5)));
    },
    crowd(put, X, Y, W, H) {
      const { bodies, who } = toy;
      for (let i = 0, n = 0; i < bodies.length; i += 8, n++) {
        const [x, y, a, size, kind] = bodies.subarray(i, i + 8),
          q = size * H * 1.18,
          z = 0.5 * (y - 0.6);
        if (kind === 0) {
          const id = who[n],
            run = Math.sin(time * 15 + id * 1.9),
            flies = Math.abs(a) > 0.5;
          put(P.extra, chain(move(X(x), Y(y) + (flies ? 0 : Math.abs(run) * q * 0.1), z), turn('z', -a + (flies ? 0 : run * 0.12)), scale(q)), [...PAINTS[id % 8], 1]); // prettier-ignore
        } else if (kind === 1)
          put(
            P.ball,
            chain(move(X(x), Y(y) + q * 0.3, z), turn('y', a), scale(q * 0.62, q * 0.62, q * 0.12)),
            [1, 0.78, 0.25, 1],
          );
      }
      for (let i = 1; i < 10; i++) {
        const [x0, y0, k] = toy.at(-1.15, (i / 10) ** 2),
          [x1] = toy.at(1.15, (i / 10) ** 2);
        put(P.plank, chain(move(X((x0 + x1) / 2), Y(y0) - 0.012 * k, 0.5 * (y0 - 0.6)), scale((x1 - x0) * W, 0.03 * k, 0.14 * k)), [0.75, 0.6, 0.5, 1]); // prettier-ignore
      }
      for (const g of toy.gates) {
        const [x, y, k] = toy.at(g.side * 0.5, g.far),
          wide = g.wide * W,
          high = 0.2 * H * k,
          z = 0.5 * (y - 0.6),
          dye = g.good ? [1, 0.72, 0.2, 1] : [0.5, 0.56, 0.62, 1];
        for (const q of [-1, 1])
          put(
            P.cube,
            chain(move(X(x) + (q * wide) / 2, Y(y) + high / 2, z), scale(high * 0.1, high, high * 0.16)),
            dye,
          );
        put(
          P.cube,
          chain(move(X(x), Y(y) + high * 1.0, z), scale(wide * 1.08, high * 0.12, high * 0.2)),
          dye,
        );
        const text = [...said(g.text)],
          t = Math.min(high * 0.72, (wide * 0.94) / text.length);
        text.forEach((q, i) => put(block(q), chain(move(X(x) + (i - (text.length - 1) / 2) * t, Y(y) + high * 0.56, z), scale(t * 0.98, t * 0.98, t * 0.4)), g.good ? [0.96 + g.lit, 0.32 + g.lit * 0.4, 0.14, 1] : [0.36, 0.42, 0.5, 1])); // prettier-ignore
      }
      if (toy.force?.what === 'magnet') {
        const { x, y, power } = toy.force,
          q = H * 0.1;
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI * (i / 8);
          put(
            P.cube,
            chain(
              move(X(x) + Math.cos(a) * q, Y(y) + q * 0.6 + Math.sin(a) * q, 0.55),
              turn('z', a),
              scale(q * 0.62, q * 0.5, q * 0.6),
            ),
            [...RED.c, 1],
          );
        }
        for (const e of [-1, 1])
          for (const [dy, dye] of [[0.3, RED.c], [-0.1, [0.9, 0.92, 0.96]]]) put(P.cube, chain(move(X(x) + e * q, Y(y) + q * (dy + 0.02 * Math.sin(time * 40) * power), 0.55), scale(q * 0.62, q * 0.5, q * 0.6)), [...dye, 1]); // prettier-ignore
      }
    },
    rim(put, X, Y, W, H) {
      const { ring, paddle, bodies } = toy,
        r = ring.r * H,
        [x, y] = [X(ring.x), Y(ring.y)];
      put(P.reel, chain(move(x, y, 0), scale(r)));
      const bits = 7;
      for (let i = 0; i < bits; i++) {
        const a = -(paddle.angle + ((i - (bits - 1) / 2) / (bits - 1)) * 2 * paddle.half);
        put(
          P.arc,
          chain(
            move(x + Math.cos(a) * r * 1.03, y + Math.sin(a) * r * 1.03, 0.07),
            turn('z', a),
            scale(0.085, (2.3 * paddle.half * r) / (bits - 1), 0.15),
          ),
        );
      }
      for (let i = 0; i < bodies.length; i += 8) {
        const [bx, by, a, size, kind, life] = bodies.subarray(i, i + 8),
          q = size * H;
        if (kind === 0) put(P.ball, chain(move(X(bx), Y(by), 0.09), scale(q * 1.6)), [1, 0.62, 0.2, 1]);
        else if (kind === 1)
          put(
            P.ball,
            chain(move(X(bx), Y(by), 0.04), scale(q * life * 1.3, q * life * 1.3, 0.02)),
            [1, 0.5, 0.16, 1],
          );
        else if (kind > 2) {
          const whole = kind === 3 && life > 0.7;
          put(P.gem, chain(move(X(bx), Y(by), 0.1), turn('z', a + i), turn('x', 0.4 + (kind === 4 ? a * 2 : time * 0.6 + i)), scale(q * 1.15 * (kind === 4 ? life : 1))), whole ? [0.2, 0.86, 0.86, 1] : [0.96, 0.5, 0.62, 1]); // prettier-ignore
        }
      }
    },
    grains(put, X, Y, W, H) {
      const { cols, rows, field, bodies, lean } = toy,
        step = fine ? 2 : 3,
        c = W / cols,
        tints = [PAINTS[3], PAINTS[0], PAINTS[2], PAINTS[1]],
        tilt = turn('z', -lean);
      put(P.plank, chain(tilt, move(0, -0.03, 0.1), scale(W * 1.03, 0.06, 0.5)), [0.62, 0.36, 0.26, 1]);
      for (const q of [-1, 1])
        put(
          P.plank,
          chain(tilt, move((q * W * 1.02) / 2, H * 0.2, 0.1), scale(0.05, H * 0.42, 0.5)),
          [0.62, 0.36, 0.26, 1],
        );
      for (let row = rows - step; row >= 0; row -= step)
        for (let col = 0; col < cols; col += step) {
          const cell = field[Math.min(rows - 1, row + 1) * cols + Math.min(cols - 1, col + 1)];
          if (!cell || cell > 200) continue;
          const id = row * 31 + col * 17;
          put(P.flake, chain(tilt, move((col + step / 2 - cols / 2) * c, (rows - row - step / 2) * (H / rows), 0.06 + 0.24 * luck(id)), turn('z', id), turn('x', (luck(id + 2) - 0.5) * 1.6), scale(c * step * 1.3)), [...tints[(cell - 1) % 4].map((q) => q * (0.8 + 0.3 * luck(id))), 1]); // prettier-ignore
        }
      const every = Math.ceil(bodies.length / 8 / 90) || 1;
      for (let i = 0, n = 0; i < bodies.length; i += 8 * every, n++) {
        const [x, y, , , kind] = bodies.subarray(i, i + 8);
        put(
          P.flake,
          chain(
            tilt,
            move(X(x), Y(y), 0.18 + 0.2 * (luck(n) - 0.5)),
            turn('z', y * 12 + n),
            turn('x', y * 19 + n),
            scale(c * step * 1.3),
          ),
          [...tints[(kind - 1) % 4], 1],
        );
      }
      // where it comes from: a drum with holes, which somebody turns
      put(P.arc, chain(move(X(toy.mouth), H * 1.01, 0.2), turn('x', time * 2), scale(W * 0.3, 0.13, 0.13)), [
        ...GOLD.c,
        1,
      ]);
    },
  };
  return own;
}
