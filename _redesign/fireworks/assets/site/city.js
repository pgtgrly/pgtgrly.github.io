/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything solid in the picture, built by code in metres: two banks of a river, a city on each, the bridge, the barges and the people watching.
// x runs along the river, y is up, z goes from the near bank (0) to the far one (560). A mesh is drawn many times; every copy has its own place, size and stuff.
import { rng, smooth } from './kit/shape.js';
import { gather } from './crowd.js';
import { LAND } from './land.js';
import { meshes } from './meshes.js';
import { hands } from './bits.js';
import { ground } from './ground.js';
import { streets } from './streets.js';
import { sights } from './sights.js';
import { barges } from './barges.js';
import { quay } from './quay.js';
import { boats } from './boats.js';
import { lots, reach } from './lots.js';
import { thin } from './thin.js';
export { S, row };

export const RIVER = 560,
  bend = (x) => {
    const a = Math.abs(x);
    return (-Math.sign(x) * 2.6e-4 * a * a) / (1 + a / 900);
  };
// The plan of the city. u runs along the river, v away from it; streets lie every 62 and 84 m on the plan, and the plan itself is bent
export const TOWN = { square: [-62, 236, 40], park: [218, 326, 156, 154], pond: [262, 390, 34] };
export const plan = (u, v, far) => {
  const k = smooth(20, 130, v),
    x = u + 30 * Math.sin(v / 150 + 0.6) * k,
    d = v + 24 * Math.sin(u / 170 + 1.1) * k;
  return [x, far ? RIVER + bend(x) + d : bend(x) - d];
};
export const STUFF = {
  stone: 0,
  house: 1,
  flood: 2,
  leaf: 3,
  person: 4,
  deck: 5,
  tube: 6,
  screen: 7,
  clock: 8,
  steel: 9,
  glow: 10,
  land: 11,
  train: 12,
  tile: 13,
  body: 14,
  arm: 15,
};
const S = STUFF;
// where things are, for the camera and for the firing plan
export const PLACE = {
  barge: [-20, 300, 46, 8],
  deck: 2.05,
  name: [0, 112],
  sign: [196, 176],
  more: [
    [-190, 352, 30, 6],
    [128, 372, 30, 6],
  ],
  bridge: { a: [352, -90], b: [6, 660] },
};

class Shapes {
  constructor() {
    this.v = [];
    this.i = [];
    this.list = {};
  }
  add(name, pos, nor, idx, part) {
    const base = this.v.length / 7;
    for (let k = 0; k < pos.length; k += 3)
      this.v.push(
        pos[k],
        pos[k + 1],
        pos[k + 2],
        nor[k],
        nor[k + 1],
        nor[k + 2],
        part ? part(pos[k], pos[k + 1], pos[k + 2], k / 3) : 0,
      );
    this.list[name] = { first: this.i.length, count: idx.length, far: reach(pos), copies: [] };
    for (const k of idx) this.i.push(k + base);
  }
  // a grid of points wrapped round something: f(u, v) gives position and normal
  skin(name, parts) {
    const P = [],
      N = [],
      I = [];
    for (const [nu, nv, f] of parts) {
      const b = P.length / 3;
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
          const [p, n] = f(i / nu, j / nv),
            l = Math.hypot(...n) || 1;
          P.push(...p);
          N.push(n[0] / l, n[1] / l, n[2] / l);
        }
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = b + j * (nu + 1) + i;
          for (const t of [
            [a, a + 1, a + nu + 1],
            [a + 1, a + nu + 2, a + nu + 1],
          ])
            if (
              t.every((p, i) =>
                [0, 1, 2].some((c) => Math.abs(P[p * 3 + c] - P[t[(i + 1) % 3] * 3 + c]) > 1e-9),
              )
            )
              I.push(...t);
        }
    }
    this.add(name, P, N, I);
  }
}
// one copy: a place, a size, a turn about the upright, what it is made of
const row = (x, y, z, sx, sy, sz, yaw, m) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [c * sx, 0, s * sz, x, 0, sy, 0, y, -s * sx, 0, c * sz, z, ...m];
};

export function world({ rich = true } = {}) {
  const g = new Shapes(),
    r = rng(1207),
    lamps = [],
    crowd = [],
    face = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
  const { wheel, POSE, person, kid } = meshes({ g, face });
  // every body twice: as it is close by, and with fewer sides for the rows further on
  const body = (k, [m, p]) => {
    const s = thin(m, p, 300);
    g.add(k, m.pos, m.nor, m.idx, p);
    g.add(`${k}1`, s.pos, s.nor, s.idx, (x, y, z, i) => s.part[i]);
  };
  for (const k in POSE) body(k, person(k, rich ? 0.064 : 0.074));
  body('kid', kid(rich ? 0.056 : 0.064));
  const { put, lamp, WARM, BULB, COLD, RED, bar } = hands({ g, r, lamps });
  ground({ g, put });
  const { B, onBridge } = streets({ r, wheel, put, lamp, WARM, RED, bar });
  sights({ r, wheel, put, lamp, WARM, BULB, RED, bar, B });
  barges({ r, put, lamp, RED, bar });
  quay({ r, crowd, put, lamp, BULB, COLD, bar, onBridge });
  boats({ g, put, lamp, BULB, bar, B });
  const sets = [],
    one = (name, copies, end) => {
      if (!copies.length) return;
      const people = !!POSE[name] || name === 'kid',
        { data, list } = lots(copies, people ? 'crowd' : name, g.list[name].far);
      sets.push({
        name,
        people,
        end,
        data,
        lots: list,
        levels: [0, 1, 2].map((i) => g.list[name + (i || '')]),
      });
    };
  for (const k in g.list) one(k, g.list[k].copies);
  // the people round us at the end stand on the flat, further along, behind a low rail. Until their own shapes arrive they borrow the plain ones
  {
    const kin = {};
    for (const [p, x, z, s, yaw, id, up] of gather().plain) {
      (kin[p] ||= []).push(...row(x, LAND, z, s, s, s, yaw, [S.person, id, 0.4, 0]));
      (kin.drum ||= []).push(...row(x, LAND, z, 0.3 * s, 0.8 * s, 0.24 * s, yaw, [S.person, id, 0.4, 0]));
      if (up)
        (kin.kid ||= []).push(
          ...row(x, LAND + 1.52 * s, z - 0.09, 0.92, 0.92, 0.92, yaw, [S.person, id, 2.4, 0]),
        );
    }
    for (const k in kin) one(k, kin[k], 'plain');
  }
  return {
    stride: 28,
    v: new Float32Array(g.v),
    i: new Uint32Array(g.i),
    sets,
    lamps: new Float32Array(lamps),
    crowd,
    shapes: g.list,
  };
}
