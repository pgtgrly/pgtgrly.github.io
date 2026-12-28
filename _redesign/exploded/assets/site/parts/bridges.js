/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What holds the works together at the back, and the winding on top of it.
import { printed } from '../kit/press.js';
import { smin, smax } from '../kit/shape.js';
import { pipe, at } from '../kit/geo.js';
import { plate, round, trace, disc, rod, teeth, screw } from '../metal.js';
import { M, finish } from '../finish.js';
import { font } from '../faces.js';
import { gem, setting } from './jewels.js';
import { C, THIRD, ESC, BAR, PAL, BAL, CROWNW, BOMB, plateSquare, turnover } from './where.js';
import words from '../words.js';
export function bridges(add, S) {
  /* bridges */
  const cutin = printed(S, S, (c, w) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, w);
    const k = w / 40;
    c.translate(w / 2, w / 2);
    c.scale(-1, 1);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const line = (s, r, a0, size, sp = 0.1) => {
      c.font = font(size * k, 600);
      const Ws = [...s].map((q) => c.measureText(q).width + sp * k),
        tot = Ws.reduce((a, b) => a + b, 0) / (r * k);
      let a = a0 - tot / 2;
      [...s].forEach((q, i) => {
        const h = Ws[i] / 2 / (r * k);
        a += h;
        c.save();
        c.rotate(a);
        c.translate(0, -r * k);
        c.fillStyle = '#3a2a16';
        c.fillText(q, -0.035 * k, -0.045 * k);
        c.fillStyle = '#ffffff';
        c.fillText(q, 0.04 * k, 0.05 * k);
        c.fillStyle = '#e7a13c';
        c.fillText(q, 0, 0);
        c.restore();
        a += h;
      });
    };
    line(words.name, 13.2, 0.02, 1.5, 0.12);
  });
  const edge = (x, y) => disc(x, y, 0, 0, 15.0),
    line = (x, y) => y - (0.55 + 2.0 * Math.sin(x * 0.24 + 0.5) - 0.1 * x),
    open = (x, y) => Math.min(disc(x, y, ...BAL, 5.25), disc(x, y, ...BOMB, 3.1)),
    slab = (f, hs, cell = 0.2) => {
      const q = trace(f, -15.6, -15.6, 15.6, 15.6, cell);
      return plate(q.outer[0], [...q.holes, ...hs], 0, 1.0, 0.22);
    },
    j = (p) => round(0.78, 30, ...p),
    sc = (p) => round(0.95, 30, ...p),
    BS = [
      [-7.6, 11.0],
      [12.6, 5.2],
      [-1.6, 12.6],
    ],
    TS = [
      [-12.2, -2.6],
      [-10.2, 3.2],
      [11.6, -3.6],
    ];
  add(
    'bridge',
    slab(
      (x, y) => smax(smax(edge(x, y), -line(x, y) + 0.16, 0.8), -disc(x, y, 15.4, -0.6, 3.0), 0.5),
      [round(0.5, 20, ...BAR), round(0.4, 20, ...CROWNW), ...BS.map(sc)],
    ),
    M.geneva(cutin),
    [0, 0, -1.95],
    -41,
  );
  add(
    'bridge',
    slab(
      (x, y) =>
        smax(
          smax(smax(edge(x, y), line(x, y) + 0.16, 0.8), -open(x, y), 0.6),
          -disc(x, y, 0.6, -8.2, 4.4),
          0.6,
        ),
      [j(C), j(THIRD), j(ESC), ...TS.map(sc)],
    ),
    M.geneva(),
    [0, 0, -1.95],
    -38,
  );
  {
    const a = Math.atan2(BAL[1], BAL[0]),
      far = [Math.cos(a - 0.16) * 13.2, Math.sin(a - 0.16) * 13.2],
      q = trace(
        (x, y) =>
          smax(smin(disc(x, y, ...BAL, 1.55), rod(x, y, ...BAL, ...far, 1.0, 3.0), 0.9), edge(x, y), 0.4),
        -15.6,
        -15.6,
        6,
        0,
        0.14,
      );
    add(
      'cock',
      plate(q.outer[0], [round(0.86, 30, ...BAL), round(1.0, 30, ...far)], 0, 1.0, 0.16),
      M.geneva(),
      [0, 0, -2.75],
      -46,
    );
    setting(add, BAL, -2.2, -49.5, 0.55);
    add(
      'cap2',
      [
        plate(round(0.8, 30), [round(0.55, 24)], 0, 0.1, 0.03),
        at(
          plate(
            [
              [-0.75, -0.07],
              [0.75, -0.07],
              [0.75, 0.07],
              [-0.75, 0.07],
            ],
            [],
            0,
            0.1,
            0.02,
          ),
          0,
          0,
          0,
          0,
          0,
          0.8,
        ),
      ],
      M.gold(),
      [...BAL, -2.84],
      -51.5,
    );
    add('screw', turnover(screw(0.92, 0.5, 0.46, 1.9)), M.blue(), [...far, -2.5], -55);
    const w = 1.18,
      r = trace(
        (x, y) => smin(Math.abs(disc(x, y, 0, 0, w)) - 0.22, rod(x, y, 0, w, 0.5, 3.9, 0.26, 0.1), 0.3),
        -2,
        -2,
        2.4,
        4.6,
        0.06,
      );
    const rg = plate(r.outer[0], r.holes, 0, 0.16, 0.04);
    rg.rotateZ(-0.9);
    add('regulator', rg, M.steel(), [...BAL, -2.94], -53.4);
  }
  {
    const a = Math.atan2(PAL[1] - BAL[1], PAL[0] - BAL[0]) + Math.PI / 2,
      o = [Math.cos(a) * 2.0, Math.sin(a) * 2.0],
      q = trace(
        (x, y) => smin(rod(x, y, -o[0], -o[1], ...o, 0.72), disc(x, y, 0, 0, 0.85), 0.4),
        -4,
        -4,
        4,
        4,
        0.08,
      );
    add(
      'bridge',
      plate(q.outer[0], [round(0.55, 24), round(0.4, 20, ...o), round(0.4, 20, -o[0], -o[1])], 0, 0.5, 0.1),
      M.straight(),
      [...PAL, -1.5],
      -35.5,
    );
    gem(add, PAL, -1.3, -37.4, 0.53);
    for (const s of [1, -1])
      add(
        'screw',
        turnover(screw(0.5, 0.32, 0.3, 1.1)),
        M.blue(),
        [PAL[0] + o[0] * s, PAL[1] + o[1] * s, -1.5],
        -39.6,
      );
  }
  for (const p of [C, THIRD, ESC]) setting(add, p, -1.55, -44);
  for (const p of BS) add('screw', turnover(screw()), M.blue(), [...p, -1.7], -52);
  for (const p of TS) add('screw', turnover(screw()), M.blue(), [...p, -1.7], -49);
}
export function winding(add) {
  /* winding, on the far side */
  add(
    'ratchet',
    plate(teeth(44, 0.15), [plateSquare(0.42)], 0, 0.34, 0.06),
    finish('ratchet', { color: [0.86, 0.865, 0.88], rough: 0.12, fin: 1 }),
    [...BAR, -2.36],
    -47,
    { turn: 'barrel' },
  );
  add('screw', turnover(screw(0.95, 0.42, 0.3, 1.0)), M.blue(), [...BAR, -2.4], -56);
  add(
    'crownwheel',
    plate(teeth(30, 0.15), [round(0.8, 30)], 0, 0.34, 0.06),
    M.sun(),
    [...CROWNW, -2.36],
    -46,
  );
  add('screw', turnover(screw(1.05, 0.4, 0.4, 1.1)), M.blue(), [...CROWNW, -2.4], -55);
  {
    const q = trace(
      (x, y) => smin(rod(x, y, 0, 0, 1.55, 0.35, 0.62, 0.16), disc(x, y, 0, 0, 0.75), 0.2),
      -1.4,
      -1.4,
      2.4,
      1.8,
      0.06,
    );
    add(
      'click',
      plate(q.outer[0], [round(0.28, 18)], 0, 0.3, 0.06),
      M.steel(),
      [BAR[0] - 4.95, BAR[1] - 0.3, -2.36],
      -48.4,
    );
    add('screw', turnover(screw(0.5, 0.3, 0.26, 0.9)), M.blue(), [BAR[0] - 4.95, BAR[1] - 0.3, -2.4], -54);
    add(
      'clickspring',
      pipe(
        [
          [-0.6, -0.1, 0],
          [-1.2, 1.4, 0],
          [-0.6, 3.2, 0],
          [1.2, 4.0, 0],
          [2.6, 3.4, 0],
        ],
        0.09,
        8,
        40,
      ),
      M.steel(),
      [BAR[0] - 4.95, BAR[1] - 0.3, -2.2],
      -50,
    );
  }
}
