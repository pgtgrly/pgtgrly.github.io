/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The projection room. The machine is as high as a house, and the film runs through it from the upper reel to the lower one, past
// the light. The talks stand in the gate as a title card, as everything that was said in a silent film did.
import { shapes } from './mesh.js';
import { board } from './board.js';
import { BLACK, BRASS, DARKWOOD, GOLD, STEEL } from './stuff.js';
import { DAMASK, FRAMES, IRON, SIGNS } from './layers.js';
import { TAU, chain, clamp, luck, mix, move, scale, turn } from './sums.js';

const CASE = { c: [0.12, 0.26, 0.3], tile: IRON, bump: 0.5, gloss: 0.7, metal: 0.15 },
  REEL = { c: [0.62, 0.64, 0.72], metal: 0.85, gloss: 0.8 },
  RIM = { c: [1, 0.62, 0.22], metal: 0.9, gloss: 0.8 },
  CELL = { c: [0.12, 0.07, 0.07], gloss: 0.92 };
const FLAT = turn('x', Math.PI / 2); // what was up now looks at the visitor

export function booth(w) {
  const { S, s, fine, crew } = w,
    upright = s.phone;
  const own = {},
    parts = {};
  const R = 1.55, // of a reel
    TOP = [upright ? 0.0 : -0.4, 6.3, 0.0],
    LOW = [upright ? 0.5 : 0.8, -1.7, 0.0];
  let time = 0,
    ran = 0,
    push = 0,
    trip = 0;
  own.build = function* () {
    const make = (draw, most) => {
      const b = shapes();
      draw(b);
      return most ? S.many(b, most) : S.still(b);
    };
    const n = fine ? 56 : 30;
    parts.reel = make((b) => {
      for (const z of [-0.34, 0.34])
        b.at(chain(move(0, 0, z), FLAT), () => {
          b.lathe([[R - 0.2, -0.02], [R, -0.02], [R + 0.05, 0], [R, 0.03], [R - 0.2, 0.03], [R - 0.21, 0], [R - 0.2, -0.02]], n, RIM); // prettier-ignore
          b.lathe(
            [
              [0.16, -0.02],
              [0.5, -0.02],
              [0.5, 0.03],
              [0.16, 0.04],
            ],
            n >> 1,
            REEL,
          );
        });
      for (const z of [-0.34, 0.34])
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          b.at(chain(turn('z', a), move(0.92, 0, z)), () => b.box(0, 0, 0, 0.92, 0.2, 0.04, REEL, 0.01));
        }
      b.at(FLAT, () =>
        b.lathe(
          [
            [0, -0.5],
            [0.17, -0.48],
            [0.17, 0.48],
            [0.1, 0.52],
            [0, 0.52],
          ],
          16,
          BRASS,
        ),
      );
    }, 3);
    // the film on a reel, a tyre of it
    parts.wound = make((b) => {
      b.at(FLAT, () => {
        const rings = fine ? 7 : 4;
        for (let i = 0; i < rings; i++) {
          const q = mix(0.55, 1, i / (rings - 1));
          b.lathe(
            [
              [q - 0.05, 0.29],
              [q, 0.3 + 0.012 * (i % 2)],
            ],
            n,
            { ...CELL, c: i % 2 ? [0.2, 0.11, 0.09] : [0.1, 0.06, 0.07] },
            { sharp: 9 },
          );
        }
        b.lathe(
          [
            [1, -0.3],
            [1, 0.3],
          ],
          n,
          CELL,
        );
      });
    }, 2);
    yield;
    parts.wheel = make((b) => {
      // a sprocket: teeth on both rims
      b.at(FLAT, () => {
        b.lathe([[0, -0.36], [0.24, -0.34], [0.34, -0.33], [0.34, -0.26], [0.25, -0.24], [0.25, 0.24], [0.34, 0.26], [0.34, 0.33], [0.24, 0.34], [0, 0.37]], fine ? 28 : 16, BRASS); // prettier-ignore
      });
      for (let i = 0; i < 14; i++) for (const z of [-0.29, 0.29]) b.at(chain(turn('z', (i / 14) * TAU), move(0.37, 0, z)), () => b.box(0, 0, 0, 0.08, 0.045, 0.045, STEEL, 0.01)); // prettier-ignore
      for (let i = 0; i < 5; i++) b.at(chain(turn('z', (i / 5) * TAU), move(0.14, 0, 0.36)), () => b.ball(0, 0, 0, 0.03, STEEL, { seg: 6, rows: 4 })); // prettier-ignore
    }, 6);
    parts.body = make((b) => {
      const wide = upright ? 3.6 : 6.2;
      // the case behind everything, with an arch on top and rivets round it
      b.box(0.2, 1.9, -1.5, wide, 6.6, 1.6, CASE, 0.12);
      for (let i = 0; i < 9; i++)
        for (const q of [-1, 1])
          b.ball(0.2 + q * (wide / 2 - 0.16), -1 + i * 0.72, -0.68, 0.05, BRASS, { seg: 7, rows: 5 });
      b.box(0.2, 5.22, -1.45, wide + 0.3, 0.16, 1.8, GOLD, 0.05);
      b.box(0.2, -1.4, -1.45, wide + 0.3, 0.16, 1.8, GOLD, 0.05);
      // the arm that holds the upper reel
      b.tube(
        [
          [0.9, 5.2, -1.1],
          [1.0, 5.8, -0.9],
          [TOP[0] + 0.5, 6.25, -0.7],
          [TOP[0], TOP[1], -0.6],
        ],
        0.13,
        { ...CASE, c: [0.14, 0.34, 0.36] },
        { seg: 10 },
      );
      // the house of the lamp at the back, with a chimney and slots where the light gets out
      b.box(upright ? 1.9 : 4.2, 2.1, -2.9, 2.6, 3.2, 1.8, { ...CASE, c: [0.36, 0.13, 0.12] }, 0.14);
      for (let i = 0; i < 6; i++)
        b.box(
          upright ? 1.9 : 4.2,
          1.1 + i * 0.34,
          -1.98,
          1.5,
          0.09,
          0.04,
          { c: [1, 0.68, 0.3], glow: 0.9 },
          0,
        );
      b.at([upright ? 1.9 : 4.2, 3.7, -2.9], () => b.lathe([[0.42, 0], [0.42, 1.6], [0.6, 1.7], [0.62, 1.9], [0.5, 1.92], [0.4, 1.7]], 18, CASE)); // prettier-ignore
      // rails that the film runs in, on both sides of the gate
      // a brass plate, gauges
      for (const [x, y, r1] of upright
        ? [
            [-1.18, 4.62, 0.3],
            [1.62, 4.62, 0.26],
          ]
        : [
            [-2.8, 4.3, 0.42],
            [-2.8, 3.1, 0.3],
          ]) {
        // prettier-ignore
        b.at(chain(move(x, y, -0.66), FLAT), () => {
          b.lathe([[0, 0.05], [r1 * 0.86, 0.05]].reverse(), 22, { c: [1, 0.95, 0.8], gloss: 0.9 }); // prettier-ignore
          b.lathe([[r1 * 0.86, 0.05], [r1 * 0.9, 0.12], [r1, 0.1], [r1 * 1.02, 0]].reverse(), 22, BRASS); // prettier-ignore
        });
        for (let i = 0; i < 7; i++)
          b.at(chain(move(x, y, -0.6), turn('z', -0.9 + i * 0.3), move(0, r1 * 0.66, 0)), () =>
            b.box(0, 0, 0, 0.02, 0.07, 0.01, BLACK, 0),
          );
      }
      // a plate with the maker's letters, a belt to the flywheel, switches
      b.at([upright ? 0.2 : 0.5, 4.52, -0.66], () => b.card([[-0.42, -0.42, 0], [0.42, -0.42, 0], [0.42, 0.42, 0], [-0.42, 0.42, 0]], { c: [1, 1, 1], tile: SIGNS, cut: 1, gloss: 0.8 }, [0, 0.5, 0.5, 1])); // prettier-ignore
      if (!upright) {
        for (const q of [-1, 1])
          b.rod(
            [1.6, 4.7 + q * 0.2, -0.3],
            [3.55 + q * 0.6, 1.15 + q * 0.5, 0.1],
            0.045,
            { ...BLACK, c: [0.3, 0.16, 0.1] },
            { seg: 6 },
          );
        for (let i = 0; i < 5; i++) {
          b.box(2.0 + i * 0.36, 0.1, -0.64, 0.24, 0.5, 0.06, BRASS, 0.02);
          b.rod(
            [2.0 + i * 0.36, 0.1, -0.6],
            [2.0 + i * 0.36, 0.1 + (i % 2 ? 0.2 : -0.2), -0.42],
            0.03,
            BLACK,
            { seg: 6 },
          );
          b.ball(
            2.0 + i * 0.36,
            0.55,
            -0.6,
            0.07,
            { c: i % 2 ? [1, 0.3, 0.12] : [0.4, 1, 0.5], glow: 0.7 },
            { seg: 8, rows: 6 },
          );
        }
        b.tube(
          [
            [-2.7, 4.6, -0.5],
            [-2.7, 2.2, -0.5],
            [-2.5, 1.7, -0.5],
            [-2.5, -1.2, -0.5],
          ],
          0.09,
          BRASS,
          { seg: 8 },
        );
      }
      // the lens looks out to the left
      // a lamp on a wire, over Botch's shoulder
      b.at([upright ? 1.62 : 3.4, 7.55, 1.1], () => {
        b.rod([0, 0.3, 0], [0, 6, 0], 0.014, BLACK, { seg: 4, caps: false });
        b.lathe([[0.05, 0.42], [0.12, 0.3], [0.16, 0.16], [0.5, -0.06], [0.52, -0.1], [0.48, -0.08], [0.14, 0.1]], n, { ...CASE, c: [0.1, 0.34, 0.3], gloss: 0.85 }); // prettier-ignore
        b.ball(0, -0.06, 0, 0.15, { c: [1, 0.86, 0.56], glow: 1 }, { seg: 12, rows: 8 });
      });
      // the wall behind, with shelves and tins
      b.skin(
        1,
        1,
        (q, t) => [(q - 0.5) * 34, -9 + t * 26, -5],
        { c: [0.5, 0.13, 0.13], gloss: 0.1, soft: 0.2, tile: DAMASK },
        { us: 9, vs: 7 },
      );
      for (let j = 0; j < 5; j++) {
        b.box(0, 0.2 + j * 1.9, -4.7, 22, 0.1, 0.6, { ...DARKWOOD, c: [0.46, 0.24, 0.14] }, 0.02);
        for (let i = 0; i < 22; i++) {
          const x = -10 + i * 0.95 + 0.3 * luck(i + j * 9);
          if (luck(i * 3 + j) > 0.8) continue;
          b.at(chain(move(x, 0.72 + j * 1.9, -4.6), FLAT), () =>
            b.lathe(
              [
                [0, 0.07],
                [0.4, 0.07],
                [0.43, 0.05],
                [0.43, -0.07],
              ].reverse(),
              fine ? 24 : 16,
              {
                ...STEEL,
                c: [
                  [0.7, 0.66, 0.6],
                  [0.86, 0.5, 0.24],
                  [0.36, 0.56, 0.6],
                  [0.7, 0.3, 0.24],
                ][Math.floor(luck(i * 7 + j) * 4)],
              },
            ),
          );
          b.box(x, 0.72 + j * 1.9, -4.515, 0.36, 0.2, 0.02, { c: [0.96, 0.86, 0.64], gloss: 0.2 }, 0); // prettier-ignore
        }
      }
    });
    yield;
    parts.metre = make(
      (b) =>
        b.skin(
          1,
          1,
          (q, t) => [(q - 0.5) * 0.66, (t - 0.5) * 0.19, 0],
          { c: [1, 1, 1], tile: FRAMES, cut: 1, gloss: 0.9, glow: 0.12 },
          { us: 1, vs: 0.125 },
        ),
      90,
    );
    parts.gate = make((b) => b.card([[-1.5, 0.4, 0.1], [1.5, 0.4, 0.1], [1.5, 3.4, 0.1], [-1.5, 3.4, 0.1]], { c: [1, 1, 1] }, [-1, -1, 1, 1])); // prettier-ignore
    parts.crank = make((b) => {
      b.box(0, 0.3, 0, 0.09, 0.7, 0.05, STEEL, 0.02);
      b.at(turn('x', Math.PI / 2), () =>
        b.lathe(
          [
            [0, -0.05],
            [0.12, -0.04],
            [0.12, 0.06],
            [0, 0.08],
          ],
          12,
          BRASS,
        ),
      );
      b.rod([0, 0.6, 0], [0, 0.6, 0.3], 0.05, { ...DARKWOOD, c: [0.7, 0.3, 0.14] }, { seg: 8 });
    }, 1);
  };
  own.tick = (dt) => {
    time += dt;
    push += (clamp(Math.abs(s.speed) * 0.7, 0, 2.4) - push) * Math.min(1, dt * 3);
    trip = Math.max(0, trip - dt * 0.9);
    ran += dt * (trip > 0.4 ? 0.05 : 1 + push * 1.6);
  };
  own.tap = () => {
    trip = 1;
    w.noise('stick');
  };
  own.view = (v) => {
    const { W, H } = s,
      f = upright ? Math.min(W * 1.95, H * 0.95) : Math.min(W * 0.78, H * 1.15),
      t = time * 0.27,
      out = clamp(v) ** 1.6;
    return {
      at: [
        (upright ? 0.5 : 0.4) + 0.12 * Math.sin(t) - 0.5 * out,
        (upright ? 3.7 : 3.4) - 1.2 * Math.min(0, v) * 2.4 - 1.5 * out,
        (upright ? 9.4 : 10.4) - 7.6 * out,
      ],
      to: [0.05 - 0.05 * out, (upright ? 3.9 : 3.0) - 1.5 * Math.min(0, v) - 2.1 * out, 0],
      f,
      lift: H * 0.02 * (1 - out),
      aside: w.aside(3) * (1 - out),
    };
  };
  own.values = (cam, base) => {
    const beat = 0.94 + 0.06 * Math.sin(time * 21);
    return {
      ...base,
      rows: cam.rows,
      eye: cam.eye,
      lampC: [0, 1.9, 0.12],
      lampU: [1.5, 0, 0],
      lampV: [0, 1.5, 0],
      lampN: [0, 0, 1],
      lampK: [9 * beat, 0.7, w.film.fuzz, 0.3],
      spot: [upright ? 1.62 : 3.4, 7.2, 1.1, 10],
      spotK: [1, 0.72, 0.4, 6.5],
      above: [0.2, 0.22, 0.3],
      below: [0.34, 0.18, 0.1],
      haze: [0.008, 0.4, 0.2, 0],
      throwA: [0, 0, 0, 0],
      hole: [0, 0, 0, 0],
    };
  };
  // the way of the film: down from the upper reel, over the first sprocket, through the gate, a loop, and up onto the lower reel
  const X = upright ? -1.42 : -2.1,
    way = [[TOP[0] - R * 0.8, TOP[1] + 0.75], [TOP[0] - R * 0.96, TOP[1] - 0.4], [X - 0.16, 5.2], [X + 0.02, 4.42], [X + 0.12, 4.0], [X - 0.36, 3.5], [X, 2.7], [X, 1.9], [X, 1.0], [X - 0.36, 0.7], [X + 0.02, 0.2], [X + 0.16, -0.3], [X - 0.1, -1.0], [LOW[0] - 1.45, LOW[1] - 0.4]], // prettier-ignore
    PITCH = 0.352; // of a picture
  // the same line in equal steps: [x, y, which way]
  const line = [];
  {
    const at = (i) => way[clamp(i, 0, way.length - 1)],
      curve = (t) => {
        const i = Math.min(way.length - 2, Math.floor(t)),
          k = t - i,
          [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * k ** 3)); // prettier-ignore
      };
    let last = curve(0),
      left = 0;
    for (let i = 1; i <= 900; i++) {
      const p = curve((i / 900) * (way.length - 1)),
        d = Math.hypot(p[0] - last[0], p[1] - last[1]);
      left += d;
      if (left >= PITCH / 8) {
        line.push([...p, Math.atan2(last[0] - p[0], -(last[1] - p[1]))]);
        left = 0;
      }
      last = p;
    }
  }
  own.draw = (cam) => {
    for (const it of Object.values(parts)) if (it.many) it.n = 0;
    S.draw(parts.body);
    const turnA = -ran * 1.25,
      turnB = -ran * 0.95;
    const j = trip > 0.4 ? 0.03 * Math.sin(time * 60) : 0;
    const top = chain(move(TOP[0] + j, TOP[1], TOP[2]), turn('z', turnA)),
      low = chain(move(...LOW), turn('z', turnB));
    parts.reel.add(top);
    parts.reel.add(low);
    if (!upright) parts.reel.add(chain(move(3.55, 1.15, 0.1), turn('z', ran * 3.1), scale(0.62, 0.62, 0.7))); // the flywheel
    parts.wound.add(chain(low, scale(0.98, 0.98, 1)));
    for (const [x, y, d] of [[X + 0.36, 4.42, 1], [X + 0.36, 0.2, -1]]) parts.wheel.add(chain(move(x, y, 0), turn('z', d * ran * 4))); // prettier-ignore
    for (let i = 0; i + 4 < line.length; i += 4) {
      const [x, y, a] = line[Math.min(line.length - 1, i + Math.floor(((ran * 2.2) % 1) * 4))];
      parts.metre.add(chain(move(x, y, 0), turn('z', a), turn('y', 0.62)), [
        1,
        0.86,
        0.6,
        1 + 1.6 * (y > 0.8 && y < 3.2),
      ]);
    }
    // Fetch runs in the upper reel, and that is what turns it
    const run = ran * 2.1,
      a = -0.1 + 0.08 * Math.sin(time * 2) + trip * 0.6;
    const at = chain(
      move(TOP[0], TOP[1], 0),
      turn('z', a),
      move(0, -R + 0.24, 0),
      turn('y', -Math.PI / 2 + 0.35),
    );
    const size = 1.35;
    crew.fetch({ matrix: chain(at, scale(size)), step: trip > 0.4 ? null : run, sit: trip > 0.4 ? 1 : 0, look: [0.5, trip > 0.4 ? -0.3 : 0.06, trip * 0.4], wag: Math.sin(time * 14) * 0.5, flap: 0.3 + 0.3 * Math.sin(run * TAU), blink: blink(time + 2) }); // prettier-ignore
    // Botch turns the crank
    const [cx, cy] = upright ? [1.62, 3.85] : [2.5, 5.36],
      c = trip > 0.4 ? 0.8 : -ran * 2.6;
    parts.crank.add(chain(move(cx - 0.42, cy + 0.62, 0.05), turn('z', c)));
    const hand = [cx - 0.42 - Math.sin(c) * 0.6, cy + 0.62 + Math.cos(c) * 0.6];
    const big = upright ? 1.35 : 1.5;
    const from = [(hand[0] - cx) / big, (hand[1] - cy) / big - 0.52];
    crew.botch({ matrix: chain(move(cx, cy - 0.22, 0.1), turn('y', -0.25), scale(big)), arms: [[clamp(from[0] + 0.21, -0.32, 0.2), clamp(from[1], -0.3, 0.42), 0.2], [0.12, trip > 0.4 ? 0.32 : -0.2, 0.08]], look: [trip > 0.4 ? -0.7 : -0.35, trip > 0.4 ? 0.35 : 0], blink: blink(time) }); // prettier-ignore
    for (const it of Object.values(parts)) if (it.many) S.draw(it);
    own.at = cam.eye;
  };
  // what stands in the gate just now, with the light behind it
  own.gate = (sheet, light) =>
    sheet(parts.gate, {
      rows: light.rows,
      eye: light.eye,
      bright: 1,
      film: w.film,
      lens: [0, 0, 1e6],
      cloth: [0, 0, 1, 1],
      look: [1.7, 1.7, 0, 1],
      above: [0, 0, 0],
    });
  const blink = (t) => (t % 3.3 < 0.13 ? 1 : 0);
  // the card itself: black, with a border of straight lines as every film had them
  const card = board(S, (b, W, H, px) => {
    const P = { c: [0.05, 0.035, 0.045], gloss: 0.3 },
      e = 9 / px,
      t = 2.2 / px,
      line = { c: [1, 0.86, 0.6], glow: 0.13, gloss: 0.4 };
    b.box(0, 0, -0.02, W + 0.0, H, 0.02, P, 0.004);
    for (const k of [1, 1.8])
      for (const q of [-1, 1]) {
        b.box(0, q * (H / 2 - e * k), 0, W - e * k * 2 - (k > 1 ? e * 5 : 0), t / k, 0.002, line, 0);
        b.box(q * (W / 2 - e * k), 0, 0, t / k, H - e * k * 2 - (k > 1 ? e * 5 : 0), 0.002, line, 0);
      }
    // stairs in the corners
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (let i = 0; i < 3; i++) b.box(x * (W / 2 - e * (1.8 + 0.65 * i)), y * (H / 2 - e * (4.2 - 0.95 * i)), 0, e * 0.62, e * 0.62, 0.002, line, 0); // prettier-ignore
  });
  own.board = (cam, box) =>
    card.put(cam, box, 1.4, cam.f, {
      above: [0.6, 0.55, 0.5],
      below: [0.5, 0.46, 0.4],
      haze: [0, 0, 0, 0],
      lampK: [0, 0, 0, 1],
      spotK: [0, 0, 0, 0],
    });
  return own;
}
