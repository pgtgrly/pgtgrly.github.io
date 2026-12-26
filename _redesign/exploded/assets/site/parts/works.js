/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The works: the plate, the spring, the wheels, the tick and the balance.
import * as T from '../kit/three.min.js';
import { TAU, smin, smax } from '../kit/shape.js';
import { at } from '../kit/geo.js';
import { plate, round, spin, trace, disc, rod, teeth, wheel, pinion, coil } from '../metal.js';
import { M } from '../finish.js';
import { gem } from './jewels.js';
import { P2, m1, m2, m3, mb, C, THIRD, ESC, BAR, PAL, BAL, CROWNW, BOMB, sector, inside } from './where.js';
// what a wheel turns on
const staff = (z0, z1, r = 0.17) =>
  spin(
    [
      [0, z0],
      [r * 0.5, z0],
      [r * 0.5, z0 + 0.3],
      [r, z0 + 0.34],
      [r, z1 - 0.34],
      [r * 0.5, z1 - 0.3],
      [r * 0.5, z1],
      [0, z1],
    ],
    18,
  );
export function under(add) {
  /* behind the dial */
  add(
    'hourwheel',
    [
      wheel(40, 0.1, 0, 0.18, { spokes: 4, hub: 0.85, rim: 0.3, w: 0.4, hole: 0.56 }),
      spin(
        [
          [0.56, 0],
          [0.82, 0],
          [0.82, 0.95],
          [0.56, 0.95],
        ],
        30,
      ),
    ],
    M.gilt(),
    [0, 0, 2.62],
    24.5,
    { turn: 'hourwheel' },
  );
  add(
    'minutewheel',
    [wheel(36, 0.1, 0, 0.16, { spokes: 4, hub: 0.7, rim: 0.25, w: 0.35 }), pinion(10, 0.1, 0.16, 0.5)],
    M.gilt(),
    [...P2(((12 + 36) / 2) * 0.1, 20), 2.36],
    21,
    { turn: 'minutewheel' },
  );
  add(
    'cannon',
    [
      plate(teeth(12, 0.1, 1.2), [round(0.3, 20)], 0, 0.5, 0.04),
      spin(
        [
          [0.32, 0.5],
          [0.5, 0.5],
          [0.5, 1.7],
          [0.42, 1.75],
          [0.42, 2.0],
          [0.32, 2.0],
        ],
        24,
      ),
    ],
    M.steel(),
    [0, 0, 2.38],
    17.5,
    { turn: 'minute' },
  );
}
export function mainplate(add) {
  /* the mainplate */
  const RP = 15.4,
    pocket = (x, y) =>
      Math.min(
        disc(x, y, ...BAR, 5.75),
        disc(x, y, 0, 0, 4.55),
        disc(x, y, ...THIRD, 4.35),
        disc(x, y, ...ESC, 2.5),
        disc(x, y, ...PAL, 2.2),
        disc(x, y, ...BAL, 5.0),
        disc(x, y, ...BOMB, 3.0),
        Math.max(Math.abs(y) - 1.0, 5 - x),
        disc(x, y, ...CROWNW, 2.9),
      ),
    pp = trace((x, y) => smax(disc(x, y, 0, 0, RP), -pocket(x, y), 0.25), -16, -16, 16, 16, 0.22),
    holes = [THIRD, ESC, PAL, BAL].map((p) => round(0.62, 26, ...p)),
    dh = [40, 220].map((a) => round(0.4, 18, ...P2(13.6, a)));
  add(
    'plate',
    [
      plate(
        round(RP, 160),
        [
          round(0.8, 30),
          ...holes,
          ...dh,
          ...[
            [-9, 6],
            [-11.4, -2],
            [11, -3.2],
            [5, -12.4],
            [-8.2, 10.2],
          ].map((p) => round(0.45, 18, ...p)),
        ],
        0.9,
        1.9,
        0.12,
      ),
      ...pp.outer
        .filter((L) => L.area > 0.6)
        .map((L) =>
          plate(
            L,
            pp.holes.filter((h) => inside(h[0], L)),
            -0.75,
            0.9,
            0.07,
          ),
        ),
    ],
    M.perlage(),
    [0, 0, 0],
    9,
  );
  for (const p of [THIRD, ESC, PAL, BAL, C]) gem(add, p, 1.75, 13);
  add(
    'cap2',
    [
      plate(round(0.75, 30), [round(0.5, 24)], 0, 0.1, 0.03),
      at(
        plate(
          [
            [-0.7, -0.07],
            [0.7, -0.07],
            [0.7, 0.07],
            [-0.7, 0.07],
          ],
          [],
          0,
          0.1,
          0.02,
        ),
      ),
    ],
    M.gold(),
    [...BAL, 1.95],
    15.5,
  );
}
export function power(add) {
  /* power */
  const Bz = -0.55;
  add('lid', plate(round(4.75, 90), [round(0.7, 24)], 0, 0.18, 0.06), M.turned(), [...BAR, Bz + 1.28], 4.5, {
    turn: 'barrel',
  });
  add('mainspring', coil(0.95, 4.45, 9, 0.075, 1.0), M.steel(), [...BAR, Bz + 0.72], 0.5, { turn: 'barrel' });
  add(
    'arbor',
    [
      spin(
        [
          [0, -1.1],
          [0.34, -1.1],
          [0.34, -0.3],
          [0.92, -0.3],
          [0.92, 0.9],
          [0.4, 0.9],
          [0.4, 1.5],
          [0, 1.5],
        ],
        30,
      ),
    ],
    M.steel(),
    [...BAR, Bz],
    -3,
  );
  add(
    'barrel',
    [
      plate(teeth(78, mb), [round(0.6, 24)], 0, 0.26, 0.04),
      spin(
        [
          [4.55, 0.2],
          [4.8, 0.2],
          [4.8, 1.22],
          [4.55, 1.22],
          [4.55, 0.2],
        ],
        96,
      ),
    ],
    M.gilt(),
    [...BAR, Bz],
    -7,
    { turn: 'barrel' },
  );
}
export function train(add) {
  /* the train */
  add(
    'center',
    wheel(80, m1, 0, 0.2, { hub: 1.05, rim: 0.5, w: 0.42, hole: 0.3 }),
    M.gilt(),
    [0, 0, 0.42],
    2.2,
    { turn: 'center' },
  );
  add('pinion', pinion(12, mb, 0, 0.62), M.steel(), [0, 0, -0.3], -1.4, { turn: 'center' });
  add('third', wheel(75, m2, 0, 0.18, { hub: 0.85, rim: 0.5, w: 0.38 }), M.gilt(), [...THIRD, 0.02], -5, {
    turn: 'third',
  });
  add('pinion', pinion(10, m1, 0, 0.75), M.steel(), [...THIRD, 0.3], -2, { turn: 'third' });
  add('staff', staff(-1.3, 1.8), M.steel(), [...THIRD, 0], -8, { turn: 'third' });
  add(
    'fourth',
    wheel(80, m3, 0, 0.16, { hub: 0.8, rim: 0.45, w: 0.34, hole: 0.16 }),
    M.gilt(),
    [0, 0, -0.38],
    -11,
    { turn: 'second' },
  );
  add('pinion', pinion(10, m2, 0, 0.5), M.steel(), [0, 0, -0.2], -8.6, { turn: 'second' });
  add('staff', staff(-1.35, 4.3, 0.15), M.steel(), [0, 0, 0], -14.5, { turn: 'second' });
  {
    const L = [],
      n = 15,
      r0 = 1.42,
      r1 = 2.05;
    for (let i = 0; i < n; i++)
      for (const [r, a] of [
        [r0, 0],
        [r0 + 0.05, 0.4],
        [r1 * 0.9, 0.64],
        [r1 * 0.98, 0.7],
        [r1, 0.8],
        [r1 * 0.955, 0.845],
        [r0 + 0.22, 0.9],
      ]) {
        const t = ((i + a) / n) * TAU;
        L.push([Math.cos(t) * r, Math.sin(t) * r]);
      }
    const holesE = [];
    for (let k = 0; k < 4; k++)
      holesE.push(sector(0.5, 1.18, (k * TAU) / 4 + 0.2, ((k + 1) * TAU) / 4 - 0.2, 10));
    add('escape', plate(L, [...holesE, round(0.15, 14)], 0, 0.16, 0.03), M.steel(), [...ESC, -0.38], -17.5, {
      turn: 'escape',
    });
    add('pinion', pinion(8, m3, 0, 0.55), M.steel(), [...ESC, -0.25], -15, { turn: 'escape' });
    add('staff', staff(-1.3, 1.6, 0.13), M.steel(), [...ESC, 0], -20, { turn: 'escape' });
  }
  {
    const dE = Math.atan2(ESC[1] - PAL[1], ESC[0] - PAL[0]),
      dB = Math.atan2(BAL[1] - PAL[1], BAL[0] - PAL[0]),
      e = (a, r) => [Math.cos(a) * r, Math.sin(a) * r],
      A = e(dE + 1.02, 1.72),
      B2 = e(dE - 1.02, 1.72),
      F = e(dB, 2.35),
      f1 = [F[0] + Math.cos(dB + 0.6) * 0.45, F[1] + Math.sin(dB + 0.6) * 0.45],
      f2 = [F[0] + Math.cos(dB - 0.6) * 0.45, F[1] + Math.sin(dB - 0.6) * 0.45],
      q = trace(
        (x, y) =>
          smin(
            smin(
              Math.min(rod(x, y, 0, 0, ...A, 0.24, 0.26), rod(x, y, 0, 0, ...B2, 0.24, 0.26)),
              rod(x, y, 0, 0, ...F, 0.24, 0.15),
              0.3,
            ),
            Math.min(rod(x, y, ...F, ...f1, 0.14, 0.1), rod(x, y, ...F, ...f2, 0.14, 0.1)),
            0.08,
          ),
        -4,
        -4,
        4,
        4,
        0.055,
      );
    add('fork', plate(q.outer[0], [round(0.13, 12)], 0, 0.18, 0.045), M.steel(), [...PAL, -0.42], -23, {
      turn: 'fork',
    });
    for (const s of [A, B2]) {
      const a = Math.atan2(s[1], s[0]) + (s === A ? -1.0 : 1.0),
        g = plate(
          [
            [-0.14, -0.32],
            [0.14, -0.32],
            [0.14, 0.32],
            [-0.14, 0.32],
          ],
          [],
          0,
          0.24,
          0.02,
        );
      g.rotateZ(a + Math.PI / 2);
      add('stone', g, M.ruby(), [PAL[0] + s[0], PAL[1] + s[1], -0.45], -25.4, { more: { about: PAL } });
    }
    add('staff', staff(-1.0, 1.4, 0.12), M.steel(), [...PAL, -0.1], -21.6);
  }
}
export function balance(add) {
  /* the balance */
  const Bh = -0.95;
  add(
    'balance',
    plate(
      round(4.05, 120),
      [
        sector(0.55, 3.45, 0.16, Math.PI - 0.16, 40),
        sector(0.55, 3.45, Math.PI + 0.16, TAU - 0.16, 40),
        round(0.2, 14),
      ],
      -0.16,
      0.16,
      0.05,
    ),
    M.gold(),
    [...BAL, Bh],
    -29,
    { turn: 'balance' },
  );
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * TAU,
      g = spin(
        [
          [0, 0],
          [0.13, 0],
          [0.13, 0.16],
          [0.27, 0.16],
          [0.27, 0.44],
          [0.2, 0.5],
          [0, 0.5],
        ],
        16,
      );
    g.rotateY(Math.PI / 2);
    g.rotateZ(a);
    g.translate(Math.cos(a) * 3.95, Math.sin(a) * 3.95, 0);
    add('timing', g, M.gold(), [...BAL, Bh], -29, {
      turn: 'balance',
      more: { away: [Math.cos(a), Math.sin(a)] },
    });
  }
  add('staff', staff(-1.0, 2.6, 0.16), M.steel(), [...BAL, Bh], -26, { turn: 'balance' });
  add(
    'roller',
    [plate(round(0.62, 30), [round(0.17, 12)], 0, 0.16, 0.04)],
    M.steel(),
    [...BAL, Bh + 0.5],
    -24.4,
    { turn: 'balance' },
  );
  add(
    'impulse',
    at(new T.CylinderGeometry(0.09, 0.09, 0.4, 12), 0.45, 0, 0, Math.PI / 2),
    M.ruby(),
    [...BAL, Bh + 0.75],
    -22.8,
    { turn: 'balance' },
  );
  add('hairspring', coil(0.55, 2.75, 11.5, 0.035, 0.2, 60), M.spring(), [...BAL, Bh - 0.42], -34.5);
  add(
    'stud',
    [
      plate(
        [
          [-0.2, -0.16],
          [0.2, -0.16],
          [0.2, 0.16],
          [-0.2, 0.16],
        ],
        [],
        -0.25,
        0.3,
        0.03,
      ),
    ],
    M.steel(),
    [BAL[0] + 2.8, BAL[1], Bh - 0.5],
    -36.6,
  );
}
