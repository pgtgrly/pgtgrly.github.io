/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the film is cut. Hundreds of metres of it hang from pegs, and a wall of milk glass shines through every frame. The posts
// stand on the widest strip. Botch has the scissors, and Fetch has got into the film.
import { shapes } from './mesh.js';
import { board } from './board.js';
import { BLACK, BRASS, CANVAS, DARKWOOD, STEEL } from './stuff.js';
import { FRAMES } from './layers.js';
import { TAU, chain, clamp, luck, mix, move, scale, turn } from './sums.js';

const COLOURS = [[1, 0.7, 0.24], [0.3, 0.68, 1], [1, 0.32, 0.16], [0.3, 0.95, 0.7], [1, 0.42, 0.62], [1, 0.86, 0.5], [0.6, 0.46, 1]]; // prettier-ignore
const LOW = 0.95; // how high the table is

export function bench(w) {
  const { S, s, fine, crew, noise } = w,
    upright = s.phone,
    A = upright ? 2.7 : 6.2;
  const own = {},
    parts = {};
  const strips = [];
  let time = 0,
    cut = null,
    snap = 0,
    blown = 0;
  own.build = function* () {
    const make = (draw, most) => {
      const b = shapes();
      draw(b);
      return most ? S.many(b, most) : S.still(b);
    };
    const N = fine ? 26 : 13;
    // one metre of film hanging down from 0, a little curled. 0.5 wide
    parts.film = make((b) => {
      const at = (q, t) => [
        (q - 0.5) * 0.5,
        -t,
        0.035 * Math.cos((q - 0.5) * 2.6) + 0.02 * Math.sin(t * TAU),
      ];
      b.skin(3, N >> 1, at, { c: [1, 1, 1], tile: FRAMES, cut: 1, gloss: 0.6, glow: 0.2 }, { us: 1, vs: 1 });
    }, 260);
    parts.room = make((b) => {
      // the wall of light: panes in a frame of dark wood
      const cols = upright ? 4 : 8,
        w1 = (A * 2 + 3) / cols;
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < 4; j++) {
          const x = -A - 1.5 + (i + 0.5) * w1,
            y = 0.4 + j * 1.75;
          b.skin(4, 4, (q, t) => [x + (q - 0.5) * w1 * 0.92, y + (t - 0.5) * 1.62, -7.6], (q, t) => ({ c: [1, mix(0.78, 0.94, t), mix(0.56, 0.84, t)], glow: 0.05 + 0.09 * Math.sin(q * Math.PI) * Math.sin(t * Math.PI), gloss: 0.8 })); // prettier-ignore
          b.box(x, y - 0.87, -7.55, w1, 0.12, 0.14, DARKWOOD, 0.02);
          b.box(x - w1 / 2, y, -7.55, 0.12, 1.75, 0.14, DARKWOOD, 0.02);
        }
      b.box(0, -1.2, -4, A * 2 + 6, 0.1, 9, { ...DARKWOOD, c: [0.5, 0.2, 0.12], gloss: 0.02, bump: 0 }, 0);
      // baskets on wheels, with film falling over the edge
      for (let i = 0; i < (upright ? 3 : 7); i++) {
        const x = (i - (upright ? 1 : 3)) * 1.9 + 0.3,
          z = -1.9 - 0.7 * (i % 2);
        b.at(chain(move(x, -1.15, z), turn('y', 0.3 * (luck(i) - 0.5))), () => {
          b.box(0, 0.75, 0, 1.45, 1.3, 1.0, { ...CANVAS, c: [0.82, 0.66, 0.44] }, 0.06);
          for (const q of [-1, 1])
            b.box(q * 0.74, 0.76, 0, 0.07, 1.42, 1.06, { ...DARKWOOD, c: [0.62, 0.3, 0.16] }, 0.015);
          b.box(0, 1.42, 0.5, 1.5, 0.08, 0.08, { ...DARKWOOD, c: [0.62, 0.3, 0.16] }, 0.015);
          for (let k = 0; k < 7; k++) {
            const u = (luck(i * 9 + k) - 0.5) * 1.2,
              l = 0.4 + 0.6 * luck(k + i * 3),
              c = COLOURS[(k + i * 2) % COLOURS.length];
            b.at(chain(move(u, 1.46, 0.1), turn('y', (luck(k) - 0.5) * 0.8)), () => b.skin(2, 7, (q, t) => { const a = Math.min(1, t * 2) * Math.PI * 0.62, down = Math.max(0, t - 0.5) * 2 * l; return [(q - 0.5) * 0.3, Math.sin(a) * 0.26 - down, 0.2 - Math.cos(a) * 0.36]; }, { c, tile: FRAMES, cut: 1, gloss: 0.7, glow: 0.12 }, { flip: true, vs: 1.6 })); // prettier-ignore
          }
        });
      }
      // rails with pegs that everything hangs from
      for (const z of [-0.9, -2.2, -3.5, -4.8, -6.1]) {
        b.rod([-A - 2, 5.7, z], [A + 2, 5.7, z], 0.05, BRASS, { seg: 7 });
        for (let i = 0; i < 9; i++) b.rod([-A - 1 + i * ((A * 2 + 2) / 8), 5.7, z], [-A - 1 + i * ((A * 2 + 2) / 8), 5.62, z + 0.12], 0.025, STEEL, { seg: 5 }); // prettier-ignore
      }
      // the front of the table: drawers, and baskets that the film falls into
      b.box(0, -0.2, 0.86, A * 2 + 1.4, 2.0, 0.08, { ...DARKWOOD, c: [0.5, 0.2, 0.14] }, 0.01);
      for (let i = 0; i < (upright ? 5 : 11); i++)
        for (let j = 0; j < 2; j++) {
          const x = (i - ((upright ? 5 : 11) - 1) / 2) * 1.2,
            y = 0.42 - j * 0.66;
          b.box(x, y, 0.91, 1.06, 0.54, 0.05, { ...DARKWOOD, c: [0.64, 0.28, 0.17] }, 0.02);
          b.box(x, y, 0.945, 0.86, 0.36, 0.03, { ...DARKWOOD, c: [0.5, 0.2, 0.14] }, 0.02);
          b.ball(x, y, 0.99, 0.05, BRASS, { seg: 10, rows: 8 });
          b.box(x, y + 0.13, 0.965, 0.24, 0.09, 0.02, { c: [0.96, 0.86, 0.66], gloss: 0.3 }, 0.005);
        }
      // the table: lit from below, with cans and reels on it
      b.box(
        0,
        LOW - 0.1,
        0.1,
        A * 2 + 1.4,
        0.14,
        1.5,
        { ...DARKWOOD, c: [0.56, 0.26, 0.13], gloss: 0.12, bump: 0.02 },
        0.03,
      );
      b.box(0, LOW - 0.02, 0.8, A * 2 + 1.4, 0.05, 0.05, BRASS, 0.012);
      b.box(0, LOW - 0.02, 0.1, A * 1.2, 0.03, 0.9, { c: [1, 0.86, 0.64], glow: 0.13, gloss: 0.9 }, 0.0);
      // what is being cut: pieces laid out on the light, and a reel
      for (let i = 0; i < 5; i++) b.at(chain(move((i - 2) * A * 0.24, LOW + 0.012, 0.12 + 0.24 * (luck(i + 4) - 0.5)), turn('y', 1.57 + 0.5 * (luck(i) - 0.5)), turn('x', -Math.PI / 2)), () => b.card([[-0.15, -0.5, 0], [0.15, -0.5, 0], [0.15, 0.5, 0], [-0.15, 0.5, 0]], { c: COLOURS[i], tile: FRAMES, cut: 1, glow: 0.16, gloss: 0.8 }, [0, 0, 1, 1.6])); // prettier-ignore
      for (let i = 0; i < (upright ? 5 : 11); i++) {
        const x = (luck(i * 7) - 0.5) * A * 2.1,
          z = -0.25 + 0.6 * luck(i + 3),
          high = 1 + Math.floor(luck(i + 9) * 4);
        if (Math.abs(x) < A * 0.28) continue;
        for (let k = 0; k < high; k++) b.at([x + 0.03 * luck(k + i), LOW + k * 0.085, z], () => b.lathe([[0.2, 0], [0.21, 0.01], [0.21, 0.07], [0.2, 0.08], [0.17, 0.076], [0.16, 0.066], [0, 0.066]], fine ? 24 : 14, k % 2 ? STEEL : { ...STEEL, c: [0.62, 0.5, 0.4] })); // prettier-ignore
      }
      // red lamps on wires
      for (const [x, y, z] of [
        [-A * 0.72, 4.6, -1.5],
        [A * 0.8, 4.2, -2.9],
      ]) {
        // prettier-ignore
        b.rod([x, y + 0.2, z], [x, 9, z], 0.012, BLACK, { seg: 4, caps: false });
        b.at([x, y, z], () => {
          b.lathe([[0.06, 0.3], [0.09, 0.22], [0.34, 0.0], [0.36, -0.02], [0.33, 0.0]], fine ? 22 : 14, { ...BLACK, c: [0.3, 0.05, 0.05], gloss: 0.7 }); // prettier-ignore
          b.ball(0, -0.02, 0, 0.13, { c: [1, 0.16, 0.06], glow: 0.95 }, { seg: 12, rows: 8 });
        });
      }
    });
    yield;
    parts.scissors = make((b) => {
      for (const q of [-1, 1]) {
        b.at(turn('z', q * 0.32), () => {
          b.box(0, 0.24, q * 0.008, 0.045, 0.46, 0.012, { ...STEEL, gloss: 0.9 }, 0.005);
          b.tube(Array.from({ length: 13 }, (_, i) => [q * -0.06 + Math.cos((i / 12) * TAU) * 0.075, -0.13 + Math.sin((i / 12) * TAU) * 0.1, 0]), 0.018, BRASS, { seg: 6 }); // prettier-ignore
        });
      }
    }, 2);
    // the film that hangs here, back to front
    const many = upright ? 8 : 16;
    [-5.5, -4.2, -2.9, -1.6].forEach((z, row) => {
      for (let i = 0; i < many; i++) {
        const x = ((i + 0.5 + 0.5 * (luck(i * 5 + row) - 0.5)) / many - 0.5) * 2 * (A + 1.2),
          middle = Math.abs(x) < (upright ? 0.5 : 1.1);
        if (row > 1 && middle) continue;
        strips.push({ x, z, long: 2.4 + 2.6 * luck(i * 3 + row * 7), wide: 0.8 + 0.5 * luck(i + row), dye: COLOURS[Math.floor(luck(i * 11 + row * 5) * COLOURS.length)], turn: (luck(i + row * 13) - 0.5) * 0.9, seed: luck(i * 17 + row) * 9 }); // prettier-ignore
      }
    });
    yield;
  };
  own.tick = (dt) => {
    time += dt;
    blown += (clamp(Math.abs(s.speed) * 0.4) - blown) * Math.min(1, dt * 3);
    snap *= Math.exp(-dt * 3.4);
    if (cut) {
      cut.t += dt;
      if (cut.t > 3.2) cut = null;
    }
  };
  own.view = (v) => {
    const { W, H } = s,
      f = upright ? Math.min(W * 1.9, H * 0.95) : Math.min(W * 0.8, H * 1.2),
      t = time * 0.3;
    return {
      at: [0.14 * Math.sin(t) - 0.5 * v, 2.5 + 1.1 * v, 3.4 - 1.3 * Math.min(0.6, v)],
      to: [0.1 * Math.sin(t * 0.7) + 0.3 * v, 2.6 + 1.5 * v, -4],
      f,
      lift: H * (upright ? 0.15 : 0.02),
      aside: 0.6 * w.aside(2),
    };
  };
  own.values = (cam, base) => ({
    ...base,
    rows: cam.rows,
    eye: cam.eye,
    film: w.film.soft,
    lampC: [0, 2.6, -7.5],
    lampU: [A + 1.4, 0, 0],
    lampV: [0, 3.2, 0],
    lampN: [0, 0, 1],
    lampK: [6.5, 0, 0, 0.35],
    spot: [-A * 0.72, 4.4, -1.2, 7],
    spotK: [1, 0.16, 0.06, 5],
    above: [0.16, 0.05, 0.05],
    below: [0.3, 0.19, 0.11],
    haze: [0.02, 0.4, 0.4, 0],
    throwA: [0, 0, 0, 0],
    hole: [0, 0, 0, 0],
  });
  own.draw = (cam) => {
    parts.film.n = parts.scissors.n = 0;
    S.draw(parts.room);
    for (const q of strips) {
      const sway =
          0.05 * Math.sin(time * 0.9 + q.seed) + blown * 0.22 * Math.sin(time * 5 + q.seed * 2 + q.z),
        top = chain(
          move(q.x, 5.62, q.z),
          turn('y', q.turn + 0.2 * Math.sin(time * 0.5 + q.seed)),
          turn('z', sway * 0.4),
        );
      let m = top;
      for (let k = 0; k < Math.ceil(q.long); k++) {
        parts.film.add(times_(m, scale(q.wide, 1, 1)), [...q.dye, 0.9 + 0.12 * Math.sin(time * 3 + q.seed)]);
        m = chain(
          m,
          move(0, -1, 0),
          turn('x', 0.05 * Math.sin(time * 1.3 + k + q.seed) + blown * 0.12 * Math.sin(time * 6 + k)),
          turn('z', sway * 0.5),
        );
      }
    }
    const [x, y, W, H] = w.play(2);
    if (y < s.H * 1.2 && y + H > -s.H * 0.4) {
      const deep = 3,
        k = deep / cam.f,
        size = H * k * (upright ? 0.4 : 0.44);
      const on = (px, py) => {
        const p = cam.put(px, py, deep),
          { x: X, y: Y, z: Z } = cam;
        return [X[0], Y[0], Z[0], p[0], X[1], Y[1], Z[1], p[1], X[2], Y[2], Z[2], p[2]];
      };
      const snip = snap > 0.02 ? snap : 0;
      const by = on(x + W * (upright ? 0.17 : 0.2), y + H * 0.98);
      crew.botch({ matrix: chain(by, turn('y', 0.55), scale(size)), arms: [[-0.1, -0.12, 0.2], [0.14, 0.2 + 0.1 * snip, 0.14]], look: [0.3, 0.12 + 0.2 * snip], blink: blink(time) }); // prettier-ignore
      parts.scissors.add(
        chain(
          by,
          scale(size),
          move(0.42, 0.78 + 0.1 * snip, 0.2),
          turn('z', -0.5),
          turn('y', 0.4),
          scale(1 - 0.5 * snip, 1, 1),
        ),
      );
      // Fetch, wound up in it
      const at = chain(on(x + W * (upright ? 0.82 : 0.8), y + H * 0.98), turn('y', -0.6), scale(size));
      const head = crew.fetch({ matrix: at, sit: 1, look: [0.2 * Math.sin(time * 0.9), 0.12, 0.16 * Math.sin(time * 1.3)], wag: Math.sin(time * 8) * 0.4, blink: blink(time + 2) }); // prettier-ignore
      for (let i = 0; i < 9; i++) {
        const a = i * 0.9 + 0.1 * Math.sin(time * 1.4);
        parts.film.add(chain(at, move(0, 0.2 + 0.055 * i, 0.02), turn('y', a), move(0, 0, 0.23 + 0.03 * Math.sin(i)), turn('z', 1.57 + 0.24 * Math.sin(i * 2)), scale(0.34, 0.46, 1), move(0, 0.5, 0)), [...COLOURS[i % 3], 0.9]); // prettier-ignore
      }
      parts.film.add(
        chain(head, move(-0.02, 0.34, 0.12), turn('z', 1.3), turn('x', 0.4), scale(0.3, 0.6, 1)),
        [...COLOURS[0], 0.9],
      );
    }
    S.draw(parts.film);
    S.draw(parts.scissors);
  };
  const times_ = (a, b) => chain(a, b);
  const blink = (t) => (t % 4.1 < 0.13 ? 1 : 0);
  // the strip with the words: black, with light in its holes
  const words = board(S, (b, W, H, px) => {
    const hole = 13 / px,
      P = { c: [0.055, 0.03, 0.035], gloss: 0.82 };
    b.box(0, 0, -0.004, W, H, 0.004, P, 0);
    const n = Math.round(H / (hole * 2.1));
    for (let i = 0; i < n; i++)
      for (const q of [-1, 1]) {
        const x = q * (W / 2 - hole * 0.95),
          y = ((i + 0.5) / n - 0.5) * H;
        b.box(x, y, 0.0, hole * 0.95, hole * 1.1, 0.001, { c: [1, 0.76, 0.42], glow: 0.55 }, 0);
      }
  });
  own.board = (cam, box) => {
    words.put(cam, box, 1.3, cam.f, {
      above: [0.5, 0.4, 0.34],
      below: [0.4, 0.3, 0.26],
      haze: [0, 0, 0, 0],
      lampK: [0, 0, 0, 1],
      spotK: [1, 0.3, 0.1, 0],
    });
  };
  own.tap = (px, py) => {
    snap = 1;
    cut = { x: px, y: py, t: 0 };
    noise('snip');
    for (const q of strips) if (luck(q.seed + time) > 0.5) q.seed += 1.7;
    blown = 1;
  };
  return own;
}
