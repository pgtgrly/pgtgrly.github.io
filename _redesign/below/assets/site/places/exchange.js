/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second place: the exchange. Cupboards as high as houses with thousands of small windows, all of them lit but one,
// which can't make up its mind until somebody comes by with a lamp. A tram waits at the end of the gantry.
import { onTheWay, walls } from './shaft.js';

const GREEN = [0.86, 0.95, 0.66];
const GROUND = { wide: -2.7, tall: -3.35 };
const LANTERN = [1, 0.66, 0.3];

export const exchange = {
  plan: ({ v }) => ({ fall: 0, home: v.tall ? [-1.25, GROUND.tall, 0] : [-3.1, GROUND.wide, 0] }),

  build(place, { v, size }) {
    const { tall, w } = v;
    const X = w / 2;
    const s = (z, title) => place.sheet(z, title);
    const ground = tall ? GROUND.tall : GROUND.wide;
    let q;
    q = s(-7.6, 'cables, very near');
    q.put(['fern', 8, { many: 9 }], -X * 1.04, -5.6, { s: tall ? 0.6 : 1.1, sway: 0.5, turn: 0.2 });
    q = s(-5.4, 'the end of a cupboard');
    if (!tall) q.put(['rack', 2, 8, 34], X * 1.24, -7.4, { s: 1.5 });
    q.put(['grass', 5, { wide: 5, many: 60, high: 1.1 }], X * 0.3, -5.5, { s: tall ? 0.5 : 0.9, sway: 1 });
    if (!tall) s(-3.6, 'cables, very near').put(['cables', 7, 12, 2], X * 0.62, 5.7, { s: 0.8, turn: 0.16 });
    q = s(-1.6, 'a rail');
    if (!tall) q.put(['railing'], X * 0.72, -4.9, { s: 1.15 });

    /* ---- the gantry ---- */
    const long = tall ? 4 : 8.2;
    const mid = tall ? -X + long / 2 - 0.4 : -X + long / 2 - 0.6;
    q = s(0, 'the gantry');
    q.put(['gantry', long, { deep: 3.4, at: tall ? 0 : 0.6 }], mid, ground, { foot: [0.6, 2.8] });
    q.put(['moss', 7, { wide: 1.6 }], mid - long / 2 + 1.5, ground - 0.02, { s: 0.7, hue: 1, moss: true });
    if (!tall) q.put(['switchboard'], -X + 1.75, ground + 0.02, { s: 0.98 });
    q = s(0.7, 'the window that flickers');
    const [fx, fy] = tall ? [X - 0.62, -1.45] : [-X + 3.95, ground + 1.35];
    q.put(['oneWindow'], fx, fy, { s: tall ? 0.72 : 0.92, flicker: true });
    const glow = q.halo(fx * q.on, (fy + 0.45) * q.on, 1.6, LANTERN, 0.5);
    glow.flicker = true;
    place.pane = [place.o[0] + fx * q.on, place.o[1] + fy * q.on];

    // what he does
    const [bw, bh] = size.job;
    const spot = tall
      ? { x: 0, y: v.top - 0.75 - bh / 2, z: 0.6 }
      : { x: Math.max(-X * 0.42, -X + bw / 2 + 0.8), y: 2.55, z: 1.2 };
    q = s(spot.z, 'the board');
    q.put(['board', +(bw * q.on).toFixed(2), +(bh * q.on).toFixed(2), 1.5], spot.x, spot.y, { page: 1 });
    q.lamp(spot.x * q.on, (spot.y + 0.2) * q.on, 3.6, 0.12);
    place.sign('job', 0, spot.x, spot.y, spot.z);

    /* ---- and in ---- */
    const racks = tall
      ? [
          [2.4, -1.05, -5.6, 1, 0.85],
          [3.4, 1.12, -5.4, 2, 0.85],
          [6.4, -0.98, -4.6, 3, 1],
          [8.4, 1.02, -4.8, 1, 1.05],
          [12, -0.9, -4.2, 2, 1.2],
          [15.4, 0.95, -4.4, 3, 1.3],
          [19, -0.72, -4, 1, 1.4],
        ]
      : [
          [2.2, -0.86, -4.9, 1, 1],
          [3, 0.9, -5.1, 2, 1.1],
          [5.4, -0.5, -4.7, 3, 1],
          [6.6, 0.62, -5, 1, 1.05],
          [9, -0.92, -4.2, 2, 1.25],
          [10.4, 0.93, -4.4, 3, 1.3],
          [13, -0.42, -4, 1, 1.15],
          [15, 0.6, -4.1, 2, 1.4],
          [18, -0.68, -3.8, 3, 1.6],
          [20.4, 0.42, -3.9, 1, 1.5],
        ];
    for (const [z, x, y, seed, k] of racks)
      s(z, 'a cupboard full of windows').put(['rack', seed, 20, seed === 2 ? 34 : 44], x * X, y, {
        s: k,
        foot: [-2, 2.2],
        flip: x > 0,
      });
    q = s(4.2, 'a ladder');
    if (!tall) q.put(['ladder', 6], -X * 0.66, ground - 0.4, { s: 0.95, turn: 0.05 });
    q.put(['bell'], tall ? -X * 0.62 : X * 0.36, tall ? 0.9 : 1.55, { s: 1.15, bell: 1 });
    q = s(7.4, 'light from above');
    q.shaft(-X * 0.1, 9.5, 2.8, 22, 0.3, GREEN, 0.46).mist(0, -4.8, w * 2.4, 4, 0.6);
    q.put(['cables', 7, 12, 2], X * 0.1, 3.4, { s: 1.4, turn: 0.04 });
    q = s(11.6, 'cables');
    q.put(['cables', 4, 12, 2], -X * 0.1, 2.9, { s: 1.8, turn: -0.05 });
    q.mist(0, -7, w * 3, 6, 0.6);
    q = s(16.6, 'light further in');
    q.shaft(X * 0.3, 12, 4.4, 34, 0.34, GREEN, 0.34).mist(0, -8.5, w * 3.4, 8, 0.6);
    place.motes(-5, 22, tall ? 45 : 90, w, 10, GREEN);
  },

  // the tram takes them, on the step along its side
  leave(place, next, { v }) {
    const { tall } = v;
    const X = v.w / 2;
    walls(place, next, v, [12, 16.6, 21], { seeds: [14, 29], lights: 0.6 });
    const put = onTheWay(place, next);
    let q = place.sheet(9.6, 'cables one passes');
    put(q, ['cables', 4, 12, 2], 0, 3.4, { s: 1.4, turn: 0.1 });
    q = place.sheet(14, 'arches under the exchange');
    put(q, ['arches', 4], X * 0.5, -3.6, { s: 1.2, foot: [1.6, 3] });
    if (!tall) put(q, ['pipes', 3], -X * 0.55, 1, { s: 1.2, foot: [-1.5, 2], head: [5, 2] });
    q = place.sheet(17.6, 'lamps on a string');
    put(q, ['garland', 5], 0, 2.2, { s: 1.4, turn: 0.06 });
    q = place.sheet(20, 'a bridge');
    put(q, ['span', 7], -X * 0.3, -2, { s: 1.4 });
    const big = tall ? 0.6 : 1;
    const o = place.o;
    const ground = tall ? GROUND.tall : GROUND.wide;
    const wait = [o[0] + (tall ? 0.95 : 3.55), o[1] + ground - 0.35 * big, o[2] + 1.6];
    const halt = next.halt; // where it stops to let them off, and where it hangs afterwards
    place.cars.push({
      name: 'tram',
      back: ['tram'],
      from: wait,
      to: halt.door,
      after: halt.rest,
      line: (t) => {
        const sag = Math.sin(t * Math.PI) * 1.2;
        return [
          wait[0] + (halt.door[0] - wait[0]) * t,
          wait[1] + (halt.door[1] - wait[1]) * t - sag,
          wait[2] + (halt.door[2] - wait[2]) * t,
        ];
      },
      seats: [-0.5 * big, 0.5 * big],
      floor: 0.18 * big,
      ahead: 0.05,
      s: big,
      turn: 0.045,
      lamps: true,
      foot: [0.9, 1.6],
    });
    // on a phone they get on in the middle, so that there is some floor to walk on, as far as the window
    const [walk, on] = tall ? [-0.4, 0.3] : [-2.4, -0.9];
    return [
      ['walk', [wait[0] + walk * big, o[1] + ground, o[2] + 0.2], tall ? { edge: 0 } : {}],
      ['hop', [wait[0] + on * big, wait[1] + 0.18 * big, wait[2] - 0.05]],
      [
        'ride',
        [halt.door[0] - 0.9 * big, halt.door[1] + 0.18 * big, halt.door[2] - 0.05],
        { car: 'tram', cost: 11 },
      ],
      ['hop', halt.step],
      ['walk', next.way.home],
    ];
  },
};
