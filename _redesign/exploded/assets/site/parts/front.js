/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is seen first: the glass and its ring, the hands, the name in blue steel, the hour markers.
import { nameRows } from '../words.js';
import * as T from '../kit/three.min.js';
import { TAU, mix, clamp, smax } from '../kit/shape.js';
import { at } from '../kit/geo.js';
import { write, distance } from '../kit/strokes.js';
import { plate, round, spin, trace, rod } from '../metal.js';
import { M, glass } from '../finish.js';
export function front(add) {
  /* glass, bezel, hands */
  const dome = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    dome.push([17.45 * Math.cos((u * Math.PI) / 2), 5.3 + 1.25 * Math.sin((u * Math.PI) / 2) ** 1.0 * 1]);
  }
  const cg = spin([[17.45, 4.2], ...dome.map(([r, z]) => [r, z])], 96, 2);
  add('crystal', cg, glass(), [0, 0, 0], 106, { shadow: false, more: { glass: true } });
  add('gasket', at(new T.TorusGeometry(17.62, 0.16, 10, 120)), M.rubber(), [0, 0, 4.5], 96);
  add(
    'bezel',
    spin(
      [
        [17.6, 4.0],
        [20.25, 4.0],
        [20.42, 4.14],
        [20.42, 4.42],
        [20.2, 4.6],
        [20.05, 4.62],
        [19.98, 4.72],
        [19.35, 5.42],
        [18.9, 5.74],
        [18.45, 5.84],
        [18.1, 5.76],
        [17.78, 5.44],
        [17.6, 5.2],
        [17.6, 4.0],
      ],
      220,
      0.34,
    ),
    M.steel(),
    [0, 0, 0],
    86,
  );
  // hands: a thin leaf with its middle cut out
  const leaf = (len, w, tail, cut) => {
    const L = [],
      R = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26,
        y = mix(-tail, len, u),
        k =
          y < 0
            ? 0.3 + (0.1 * Math.abs(y)) / tail
            : mix(0.3, 0, u) + Math.sin(Math.pow(clamp(y / len), 0.72) * Math.PI) ** 1.3 * (w - 0.1);
      L.push([-Math.max(0.035, k), y]);
      R.push([Math.max(0.035, k), y]);
    }
    const H = [];
    if (cut) {
      const a = [],
        b = [];
      for (let i = 0; i <= 18; i++) {
        const u = mix(0.17, 0.8, i / 18),
          k = Math.max(
            0.02,
            mix(0.3, 0, (u * len + tail) / (len + tail)) +
              Math.sin(Math.pow(u, 0.72) * Math.PI) ** 1.3 * (w - 0.1) -
              0.2,
          );
        a.push([-k, u * len]);
        b.push([k, u * len]);
      }
      H.push([...b, ...a.reverse()]);
    }
    return [[...R, ...L.reverse()], H];
  };
  const hand = (len, w, tail, z, th, hole = 0.28) => {
    const [o, h] = leaf(len, w, tail, true);
    return [plate(o, h, 0, th, 0.045), plate(round(0.95, 40), [round(hole, 24)], -0.02, th + 0.05, 0.06)];
  };
  add('hour', hand(8.9, 0.9, 1.5, 0, 0.2, 0.5), M.handgold(), [0, 0, 3.62], 53, { turn: 'hour' });
  add('minute', hand(14.4, 0.74, 1.8, 0, 0.18, 0.4), M.handgold(), [0, 0, 3.98], 58, { turn: 'minute' });
  {
    const s = [
      plate(
        [
          [-0.06, -0.2],
          [0.06, -0.2],
          [0.045, 15.9],
          [-0.045, 15.9],
        ],
        [],
        0,
        0.12,
        0.02,
      ),
      plate(
        [
          [-0.11, -3.4],
          [0.11, -3.4],
          [0.07, 0],
          [-0.07, 0],
        ],
        [],
        0,
        0.12,
        0.025,
      ),
      plate(round(0.62, 40), [], -0.02, 0.16, 0.05),
      at(
        plate(
          (() => {
            const q = trace(
              (x, y) =>
                Math.min(
                  ...[0, 1, 2].map((i) =>
                    rod(
                      x,
                      y,
                      -Math.cos((i * Math.PI) / 3 + 0.52) * 0.78,
                      -Math.sin((i * Math.PI) / 3 + 0.52) * 0.78,
                      Math.cos((i * Math.PI) / 3 + 0.52) * 0.78,
                      Math.sin((i * Math.PI) / 3 + 0.52) * 0.78,
                      0.17,
                    ),
                  ),
                ),
              -1.1,
              -1.1,
              1.1,
              1.1,
              0.035,
            );
            return q.outer[0];
          })(),
          [],
          0,
          0.12,
          0.03,
        ),
        0,
        -4.05,
        0,
      ),
    ];
    add('second', s, M.handgold(), [0, 0, 4.3], 63, { turn: 'second' });
    add(
      'cap',
      spin(
        [
          [0, 0],
          [0.34, 0],
          [0.34, 0.1],
          [0.24, 0.2],
          [0, 0.22],
        ],
        30,
      ),
      M.gold(),
      [0, 0, 4.46],
      66,
    );
  }
  /* the name, cut from blue steel */
  for (const [word, y] of [
    [nameRows[0], 6.0],
    [nameRows[1], -4.55],
  ]) {
    const h = Math.min(4.05, 28 / write(word, { gap: 0.3 }).box.w),
      W = (h * 0.6) / 4.05,
      t = write(word, { height: h, gap: 0.3 });
    t.letters.forEach((l, i) => {
      const S = t.strokes.filter((_, k) => t.of[k] === i).map((s) => s.map(([a, b]) => [a - l.x, b - l.y])),
        D = distance(S),
        cut = 'GCS'.includes(l.c),
        f = (a, b) => smax(D(a, b) - W / 2, cut ? -9 : Math.abs(b) - h / 2, 0.02),
        left = Math.max(h * 0.62, l.w * 0.5 + W * 0.75),
        q = trace(f, -left, -h * 0.66, left, h * 0.66, (0.05 * h) / 4.05);
      for (const outer of q.outer) {
        const g = plate(outer, q.holes, 0, 0.34, Math.min(0.085, W * 0.22), 0.8);
        add('letter', g, M.letter(), [l.x, y + l.y, 4.96], 74, { more: { c: l.c, swap: true } });
      }
    });
  }
  /* hour markers and the small ones between */
  for (let i = 0; i < 12; i++) {
    if (i === 6) continue;
    const a = Math.PI / 2 - (i / 12) * TAU,
      n = i === 0 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const o = n === 2 ? (k ? 0.42 : -0.42) : 0,
        g = plate(
          [
            [-1.2, -0.27],
            [1.2, -0.21],
            [1.2, 0.21],
            [-1.2, 0.27],
          ],
          [],
          0,
          0.5,
          0.13,
        );
      g.rotateZ(a);
      add(
        'marker',
        g,
        M.steel(),
        [Math.cos(a) * 15.0 - Math.sin(a) * o, Math.sin(a) * 15.0 + Math.cos(a) * o, 3.42],
        44.5,
      );
    }
  }
  const pip = spin(
    [
      [0, 0],
      [0.17, 0],
      [0.17, 0.1],
      [0.09, 0.2],
      [0, 0.23],
    ],
    18,
  );
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0) continue;
    const a = Math.PI / 2 - (i / 60) * TAU;
    add('pip', pip, M.gold(), [Math.cos(a) * 15.95, Math.sin(a) * 15.95, 3.42], 44.5);
  }
}
