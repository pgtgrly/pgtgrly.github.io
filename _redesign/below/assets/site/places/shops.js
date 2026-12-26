/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sixth place: a street of shops under an arcade that has lost its glass. A shop for each app, one behind another,
// and the eye goes from one to the next the way a camera does: what was sharp gets soft, what was soft gets sharp.
import { FOCUS } from '../place.js';
import { WINDOW } from '../things/shops.js';
import { onTheWay, walls } from './shaft.js';

const SEA = [0.72, 0.95, 0.9];
const GROUND = { wide: -2.95, tall: -3.65 };
// where each shop stands on the screen: across (in halves of the width), how high its step is, how deep, how large
const PLOTS = {
  wide: [
    [0.13, -2.75, 0.9, 0.98],
    [0.68, -2.35, 3.6, 1.12],
    [0.4, 0.32, 7.4, 1.2],
    [0.84, 0.75, 10.6, 1.3],
    [0.12, 1.0, 13.6, 1.35],
    [0.62, 2.1, 16.8, 1.5],
  ],
  tall: [
    [-0.4, -2.5, 0.9, 0.58],
    [0.56, -2.3, 3.4, 0.66],
    [-0.2, -0.75, 6.6, 0.72],
    [0.66, -0.5, 9.4, 0.8],
    [0.12, 0.0, 12.4, 0.86],
    [-0.55, 0.2, 15, 0.92],
  ],
};
const on = (z) => (FOCUS + z) / FOCUS;

export const shops = {
  plan: ({ v }) => ({ fall: 0, home: v.tall ? [-0.9, GROUND.tall, 0] : [-v.w * 0.24, GROUND.wide, 0] }),

  build(place, { v, size, apps }) {
    const { tall, w } = v;
    const X = w / 2;
    const ground = tall ? GROUND.tall : GROUND.wide;
    const s = (z, title) => place.sheet(z, title);
    let q;
    q = s(-7.8, 'the arcade, over our heads');
    q.put(['arcade', 15], 0, tall ? 5.0 : 4.9, { s: tall ? 0.16 : 0.42 });
    q.put(['fern', 17, { many: 6 }], X * 1.02, -5.7, { s: tall ? 0.8 : 1.4, sway: 0.5, turn: -0.2 });
    q = s(-4.4, 'a rail');
    if (!tall) q.put(['railing'], -X * 0.8, -5, { s: 1.2 });
    q.put(['grass', 5, { wide: 5, many: 60, high: 1.1 }], X * 0.4, -5.5, { s: tall ? 0.5 : 0.9, sway: 1 });

    const long = tall ? w + 1 : w + 1.6;
    q = s(0, 'the street');
    q.put(['street', 5, +long.toFixed(1), 3, tall ? 2 : 5], tall ? 0 : -0.2, ground, { foot: [1.2, 1.8] });
    q.put(['moss', 7, { wide: 1.6 }], -X * 0.86, ground, { s: 0.7, hue: 1, moss: true });
    if (!tall) q.put(['lamppost'], X * 0.94, ground, { flip: true, s: 0.98 });

    if (tall)
      s(1, 'and one a few steps up').put(['street', 9, 5.6, 3, 2], 0, PLOTS.tall[0][1] + 0.04, {
        foot: [1, 1.6],
      });

    // the shops, the featured one first and nearest. More than six stand where there is room
    const plots = PLOTS[tall ? 'tall' : 'wide'];
    place.windows = apps.slice(0, plots.length).map((app, i) => {
      const [x, y, z, k] = plots[i];
      q = s(z, `the shop of ${app.slug}`);
      const word = i ? '' : app.word;
      q.put(['shop', i, app.mark, word, app.guest], x * X, y, {
        s: k,
        foot: i ? [-0.3, 0.8] : null,
        most: 0.4,
        shop: i,
      });
      const at = [x * X * on(z), y * on(z) + WINDOW.y * k];
      const light = q.lamp(at[0], at[1], 4.2 * k, 0.5);
      return { x: place.o[0] + at[0], y: place.o[1] + at[1], z: place.o[2] + z, light, k };
    });

    const [bw, bh] = size.app;
    const spot = tall
      ? { x: 0, y: v.top - 0.95 - bh / 2, z: 0.4 }
      : { x: -X + bw / 2 + 0.75, y: 1.75, z: 0.5 };
    q = s(spot.z, 'the board');
    q.put(['board', +(bw * q.on).toFixed(2), +(bh * q.on).toFixed(2), 0.9], spot.x, spot.y, { page: 2 });
    q.lamp(spot.x * q.on, spot.y * q.on, 3.6, 0.1);
    place.sign('app', 0, spot.x, spot.y, spot.z);

    q = s(2.4, 'a bell');
    q.put(['bell'], tall ? X * 0.76 : -X * 0.3, tall ? ground + 2.5 : 0.95, {
      s: tall ? 0.7 : 0.95,
      bell: 5,
    });
    if (!tall) q.put(['switchboard'], -X * 0.62, ground + 0.12, { s: 0.94 });
    q = s(5.6, 'light through the roof');
    q.shaft(-X * 0.35, 9, 2.8, 20, 0.32, SEA, 0.5).mist(0, -4.6, w * 2.2, 4, 0.6);
    q.put(['garland', 5], tall ? 0 : -X * 0.3, tall ? 1.9 : 3.5, { s: 1.2, turn: 0.04 });
    q = s(8.8, 'the sides');
    q.put(['house', 21], -X * (tall ? 1.2 : 0.7), ground + 0.7, { s: 1.35, foot: [-0.6, 1.4] });
    q.put(['cliff', 5], -X * (tall ? 1.5 : 1.08), -5.6, { s: 1.5, foot: [-3, 3] });
    q.put(['cliff', 14], X * (tall ? 1.4 : 1.16), -5.4, { s: 1.5, flip: true, foot: [-3, 3] });
    q = s(12, 'the arcade goes on');
    q.put(['arcade', 15], 0, 3.4, { s: 1.6 });
    q = s(18, 'and on');
    q.put(['arcade', 15], 0, 3.0, { s: 1.9 });
    q.shaft(X * 0.2, 12, 4.4, 30, 0.3, SEA, 0.4).mist(0, -8, w * 3.4, 7, 0.6);
    place.motes(-5, 22, tall ? 45 : 90, w, 10, SEA);
  },

  // a few steps down to where the water begins, and across it in the lid of a piano
  leave(place, next, { v }) {
    const { tall } = v;
    const X = v.w / 2;
    const ground = tall ? GROUND.tall : GROUND.wide;
    const { o } = place;
    const lake = next.way.lake - o[1];
    const home = next.way.home.map((c, i) => c - o[i]);
    const start = [tall ? 0.7 : X * 0.36, ground, 0.1];
    const nodes = [['walk', start]];
    const many = 6;
    const pier = [tall ? 0.35 : 4.6, lake + 0.5, 9.6];
    for (let i = 1; i <= many; i++) {
      const t = i / many;
      const p = [
        start[0] + (pier[0] - start[0]) * t + Math.sin(t * Math.PI) * (tall ? 0.25 : 0.9),
        ground - 0.5 + (pier[1] - ground + 0.5) * t ** 1.6,
        1.3 + (pier[2] - 1.3) * t,
      ];
      place
        .sheet(p[2], `a step down to the water, ${i}`)
        .add(['flag', i % 4], p[0], p[1], { s: tall ? 0.72 : 0.95, foot: [0.3, 0.7], way: true });
      nodes.push(['hop', [p[0], p[1] + 0.06, p[2] - 0.02]]);
    }
    const k = tall ? 0.8 : 1;
    const [a, b] = [
      [pier[0] + 0.1, lake + 0.1, pier[2] + 1.4],
      [home[0] + (tall ? 1.5 : 2.7), lake + 0.1, home[2] + 0.35],
    ];
    const world = ([x, y, z]) => [o[0] + x, o[1] + y, o[2] + z];
    place.cars.push({
      name: 'boat',
      back: ['boat'],
      front: ['boatFront'],
      from: world(a),
      to: world(b),
      line: (t) => {
        const e = t;
        return world([
          a[0] + (b[0] - a[0]) * e + Math.sin(t * Math.PI) * (tall ? -0.7 : -2.2),
          lake + 0.1,
          a[2] + (b[2] - a[2]) * e,
        ]);
      },
      seats: [-0.45 * k, 0.4 * k],
      s: k,
      rocks: 0.02,
      lantern: [0.55, 1.9],
    });
    walls(place, next, v, [13, 17.4, 21.4], { seeds: [5, 29], lights: 0.8, open: 0.95 });
    const put = onTheWay(place, next);
    let q = place.sheet(14.4, 'reeds');
    q.add(['reeds', 4], a[0] + 3.4, lake, { s: 1.2, sway: 0.5 });
    q.add(['floater'], a[0] - 3.2, lake, { s: 1 });
    q = place.sheet(16, 'arches');
    put(q, ['arches', 4], -X * 0.5, 3.4, { s: 1.2, foot: [2.4, 3] });
    q = place.sheet(19, 'more reeds');
    q.add(['reeds', 9], a[0] - 5, lake, { s: 1.4, sway: 0.5 });
    q.add(['floater'], a[0] + 2.2, lake, { s: 1 });
    q.add(['rockIn', 3], a[0] + 5, lake, { s: 1.3 });
    return [
      ...nodes.map(([how, p]) => [how, world(p)]),
      ['hop', world([a[0] - 0.2, a[1] + 0.12, a[2]])],
      ['ride', world([b[0] - 0.2, b[1] + 0.12, b[2]]), { car: 'boat', cost: 11 }],
      ['hop', world([home[0] + (tall ? 0.6 : 0.9), home[1], home[2] + 0.1])],
      ['walk', next.way.home],
    ];
  },
};
