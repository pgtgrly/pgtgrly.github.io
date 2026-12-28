/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fifth place: the workshop of the studio, warm, open to the shaft in front and through a round hole at the back.
// The stove has something in it that doesn't belong there. Above it, a string of tiles or glass pendants.
import { tilesFor } from '../words.js';
import { STOVE } from '../things/house.js';
import { KIND } from '../paint.js';
import { FOCUS } from '../place.js';
import { onTheWay, walls } from './shaft.js';

const EMBER = [1, 0.7, 0.4];
const GROUND = { wide: -2.95, tall: -3.7 };
const SILL = 0.5; // how high the edge of the round hole is
const on = (z) => (FOCUS + z) / FOCUS;

export const workshop = {
  plan: ({ v }) => ({ fall: 0, home: v.tall ? [-1.78, GROUND.tall, 0] : [-2.35, GROUND.wide, 0] }),

  build(place, { v, size, apps }) {
    const { tall, w } = v;
    const X = w / 2;
    const ground = tall ? GROUND.tall : GROUND.wide;
    const s = (z, title) => place.sheet(z, title);
    let q;
    q = s(-8.2, 'leaves, still');
    q.put(['creeper', 8, 3], X * 0.98, 5.9, { s: tall ? 0.42 : 0.9, sway: -0.3 });
    q.put(['fern', 3], -X * 1.04, -5.8, { s: tall ? 0.7 : 1.3, sway: 0.4, turn: 0.2 });
    q = s(-5.2, 'the edge of the roof');
    q.put(['overhang', tall ? 44 : 34], 0, tall ? 5.1 : 5.2, { s: tall ? 0.16 : 0.56, head: [0.8, 1.1] });
    q = s(-2.6, 'what stands about in front');
    q.put(['barrier'], tall ? X * 0.9 : X * 0.86, -5.3, { s: tall ? 0.7 : 1.05, turn: 0.06 });
    q.put(['grass', 5, { wide: 5, many: 60, high: 1.1 }], -X * 0.3, -5.5, { s: tall ? 0.6 : 0.9, sway: 1 });

    const wide = tall ? w + 0.6 : w + 0.8;
    const mid = tall ? 0 : -0.5;
    q = s(0, 'the floor');
    q.put(['boards', +wide.toFixed(1)], mid, ground, { foot: [0.8, 1.8] });
    q = s(0.5, 'the letters on a string');
    const [tx, ty] = tall ? [0, v.top - 1.1 - size.about[1] - 0.72] : [X * 0.36, 2.62];
    place.lines = (apps.length ? apps : [{}]).map((app) => {
      const tiles = tilesFor(app);
      const many = tiles.length;
      if (!many) {
        const k = tall ? Math.min(0.75, w / 5.4) : Math.min(1.22, X / 4.4);
        const wire = q.put(['wire', 6, 0.34], tx, ty + 0.86 * k, { s: k * q.on });
        const glass = [-1, 0, 1].map((side) => {
          const scale = k * (side ? 0.68 : 1);
          const x = tx + side * 1.53 * k,
            y = ty + k * (side ? -0.035 : -0.32);
          const it = q.put(['pendant', app.mark || app.slug, app.motion || '', !!side], x, y, {
            s: scale * q.on,
            flip: side < 0,
          });
          const air = q.light(KIND.halo, x * q.on, y * q.on, scale * 2.3, scale * 2.3, EMBER, 0);
          return { it, air, side, x: it.x, y: it.y };
        });
        return { tiles, wire, glass };
      }
      const k = tall ? Math.min(0.62, (w - 0.5) / many / 1.08) : Math.min(1, (X * 0.98) / many / 1.08);
      for (const tile of tiles) {
        const x = tx + (tile.i - (many - 1) / 2) * 1.08 * k;
        const y = ty - 0.24 * (1 - ((2 * (x - tx)) / (many * k)) ** 2);
        const it = q.put(['tile', tile.letter], x, y, { s: k * q.on, tile: tile.i });
        Object.assign(tile, { it, x: it.x, y: it.y });
      }
      const wire = q.put(['wire', 7, 0.35], tx, ty + 0.86 * k, {
        s: Math.max(0.5, (many * 1.08 * k + 1.2) / 7) * q.on,
      });
      return { wire, tiles, glass: [] };
    });

    // the stove, and the thing in it
    const [sx, sk] = tall ? [1.28, 0.66] : [0.55, 1.04];
    q = s(1.2, 'the stove');
    q.put(['stove'], sx, ground + 0.12, { s: sk * q.on });
    const mouth = [sx * q.on, (ground + 0.12 + STOVE.mouth[1] * sk) * q.on];
    place.warm = q.lamp(mouth[0], mouth[1], tall ? 3 : 4.6, 1);
    place.bomb = q.add(['bomb', 1], mouth[0], mouth[1] - 0.08 * sk, { s: 0.86 * sk * q.on });
    place.sign('fire', 0, tall ? sx : sx + 2.15, tall ? ground + 2.55 : ground + 1.02, 1.2);
    if (!tall) s(0.6, 'the bellows').put(['bellows'], sx - 1.75, ground, { s: 0.7 });

    // what the studio is, on a board
    const [bw, bh] = size.about;
    const spot = tall
      ? { x: 0, y: v.top - 1.0 - bh / 2, z: 0.3 }
      : { x: -X + bw / 2 + 0.7, y: Math.min(3.5 - bh / 2, 1.75), z: 0.8 };
    q = s(spot.z, 'the board');
    q.put(['board', +(bw * q.on).toFixed(2), +(bh * q.on).toFixed(2), 0.7], spot.x, spot.y, { page: 1 });
    q.lamp(spot.x * q.on, spot.y * q.on, 4, 0.1);
    place.sign('about', 0, spot.x, spot.y, spot.z);

    /* ---- the back wall, and out ---- */
    q = s(2.6, 'the bench');
    if (!tall) q.put(['bench'], X * 0.86, ground + 0.2, { s: 1.1 });
    q.put(['bell'], tall ? -X * 0.72 : X * 0.95, tall ? ground + 2.3 : 0.3, {
      s: tall ? 0.8 : 1.05,
      bell: 4,
    });
    const z = 4;
    const [rw, rh] = tall ? [8.6, 10.6] : [+((w + 2) * on(z)).toFixed(1), 9.6];
    const way = tall ? [0.05, -1.75, 1.35] : [rw * 0.27, -1.95, 1.75];
    q = s(z, 'the wall at the back');
    q.put(['room', rw, rh, way], tall ? 0 : -0.4, ground + 0.42);
    q = s(3.2, 'lamps under the roof');
    q.put(['garland', 5], tall ? 0 : -X * 0.1, tall ? 4.5 : 4.4, { s: tall ? 0.7 : 1.3 });
    q = s(6.4, 'behind the house');
    q.shaft(X * 0.5, 8, 3, 20, 0.3, EMBER, 0.4).mist(0, -4.6, w * 2, 4, 0.6);
    q = s(9, 'the sides');
    q.put(['cliff', 14], -X * 1.05, -5.6, { s: 1.5, foot: [-3, 3] });
    q.put(['cliff', 29], X * (tall ? 1.3 : 1.06), -5.4, { s: 1.5, flip: true, foot: [-3, 3] });
    place.motes(-5, 4, tall ? 24 : 50, w, 10, EMBER);
    place.motes(6, 20, 40, w, 10, EMBER);
  },

  // out of the hole and down over flat stones to the shops
  leave(place, next, { v }) {
    const { tall } = v;
    const X = v.w / 2;
    const ground = tall ? GROUND.tall : GROUND.wide;
    const { o } = place;
    const door = [tall ? 0.05 : ((v.w + 2) * 0.27 * on(4) - 0.4) * 1, (ground + 0.42) * on(4), 4];
    const home = next.way.home.map((c, i) => c - o[i]);
    const nodes = [
      ['walk', [door[0] - (tall ? 0.48 : 0.7), ground, 0]],
      ['hop', [door[0] - 0.2, ground + SILL, 0]],
      ['walk', [door[0], (ground + SILL) * on(door[2]), door[2] + 0.1]],
    ];
    const many = 9;
    for (let i = 1; i <= many; i++) {
      const t = i / (many + 1);
      const p = [
        door[0] + (home[0] - 1.4 - door[0]) * t + Math.sin(t * Math.PI * 1.4) * (tall ? 0.6 : 1.7),
        door[1] - 0.3 + (home[1] - door[1] + 0.3) * t ** 1.1,
        5.2 + (22.8 - 5.2) * t,
      ];
      place
        .sheet(p[2], `a flat stone, ${i}`)
        .add(['flag', i % 4], p[0], p[1], { s: tall ? 0.72 : 0.95, foot: [0.2, 0.8], way: true });
      if (i % 3 === 2) {
        const side = i % 2 ? 1 : -1;
        const q = place.sheet(p[2] + 0.3, 'a lamp by the steps');
        q.add(['lamppost'], p[0] + side * 1.5, p[1] - 0.4, { s: 0.8, flip: side > 0, foot: [-0.6, 1.2] });
      }
      nodes.push(['hop', [p[0], p[1] + 0.06, p[2] - 0.02]]);
    }
    walls(place, next, v, [12.4, 16, 19.6, 22.6], { seeds: [29, 14], lights: 0.8 });
    const put = onTheWay(place, next);
    let q = place.sheet(13.2, 'a big pipe');
    put(q, ['pipes', 3], -X * 0.5, 2.4, { s: 1.3, foot: [-1.5, 2], head: [5, 2] });
    q = place.sheet(15, 'arches');
    put(q, ['arches', 4], -X * 0.42, -1.4, { s: 1.2, flip: true, foot: [1.4, 3] });
    q = place.sheet(18.6, 'the arcade, from outside');
    put(q, ['cables', 7, 12, 2], 0, 3.4, { s: 1.4, turn: -0.06 });
    put(q, ['house', 52], X * 0.66, -4, { s: 1.3, foot: [-1, 1.6] });
    return [
      ...nodes.map(([how, p]) => [how, [o[0] + p[0], o[1] + p[1], o[2] + p[2]]]),
      ['hop', [next.way.home[0] - 0.5, next.way.home[1], next.way.home[2] + 0.1]],
      ['walk', next.way.home],
    ];
  },
};
