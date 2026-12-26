/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A helmet: a bowl of narrow iron plates riveted edge to edge, each with its flange standing up as a ridge; a visor, two turned-back
// ears, and a neck guard laced like the rest of the armour. The crest goes on a pin above the visor.
import * as T from '../kit/three.min.js';
import { whole } from '../kit/detail.js';
import { at, ball, geo, join, turn, V } from '../kit/geo.js';
import { mix, rng, smooth, TAU } from '../kit/shape.js';
import { Cords } from './silk.js';
import { SCALE, Scales } from './scales.js';
import { lace } from './lace.js';
import { cord, gilded, ironed, lacquered, matter, TONE } from './matter.js';

const PLATES = 32;
const RX = 104,
  RZ = 122,
  HIGH = 118; // the bowl: half its width, half its length, its height
const STEEP = 6; // points across one plate

// a point of the bowl: u goes round (0 at the front), v from the rim to the crown
function bowl(u, v) {
  const a = u * TAU,
    e = v * 1.32,
    r = Math.cos(e) ** 0.78,
    back = 1 - 0.06 * Math.cos(a);
  return V(Math.sin(a) * RX * r, Math.sin(e) ** 0.94 * HIGH, Math.cos(a) * RZ * r * back - 4);
}
function skull(tone) {
  const nu = PLATES * STEEP,
    nv = 18,
    P = [],
    U = [],
    I = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv,
        k = (i % STEEP) / STEEP,
        p = bowl(u, v),
        out = V(p.x / RX, (p.y / HIGH) * 0.8, p.z / RZ).normalize();
      const flange = i % STEEP === 0 ? 4.2 : i % STEEP === 1 ? 0.4 : 0.9 * Math.sin(Math.PI * k);
      p.addScaledVector(out, flange * smooth(1, 0.86, v) * smooth(0, 0.05, v));
      P.push(p.x, p.y, p.z);
      U.push(u, v);
      if (i < nu && j < nv) {
        const a = j * (nu + 1) + i,
          b = a + nu + 1;
        I.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  return lacquered(geo(P, null, I, U), tone, 0.3);
}
// rivets up every other plate
function rivets() {
  const list = [];
  for (let i = 0; i < PLATES; i += 2)
    for (let j = 0; j < 5; j++) {
      const p = bowl((i + 0.5) / PLATES, 0.08 + j * 0.16);
      list.push(gilded(at(ball(2.1, 7, 5), p.x * 1.014, p.y * 1.01, p.z * 1.014)));
    }
  return list;
}
// a thin curved plate from a list of rows of points, with a front and a back a little apart
function plate(nx, ny, f, thick = 2) {
  const P = [],
    I = [],
    both = [];
  for (const s of [0, 1])
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const p = f(i / nx, j / ny);
        both.push(p);
        P.push(p.x, p.y - s * thick, p.z);
      }
  const w = nx + 1,
    n = w * (ny + 1);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * w + i,
        b = a + w;
      I.push(a, b, a + 1, a + 1, b, b + 1, a + n, a + 1 + n, b + n, a + 1 + n, b + 1 + n, b + n);
    }
  for (let i = 0; i < nx; i++)
    I.push(ny * w + i, ny * w + i + n, ny * w + i + 1, ny * w + i + 1, ny * w + i + n, ny * w + i + 1 + n);
  return geo(P, null, I);
}
const visor = () =>
  plate(28, 6, (s, t) => {
    const a = mix(-1.25, 1.25, s),
      p = bowl(a / TAU, 0),
      wide = 46 * Math.cos(a * 0.92) ** 0.6 * t;
    return V(
      p.x + Math.sin(a) * wide * 0.75,
      1 - 16 * t ** 1.5 - 4 * Math.sin(a) ** 2 * t,
      p.z + Math.cos(a) * wide,
    );
  });

const GUARD = 4; // rows in the neck guard
const OPEN = 1.02; // how far round towards the face it comes, from the middle of the front
// the neck guard flares like a skirt
function guard(flame, dye) {
  const scales = new Scales(flame, { seed: 21 }),
    cords = new Cords(flame, { detail: [3, 5], seed: 22 }),
    any = rng(5),
    radius = 128,
    turnBy = TAU - OPEN * 2,
    cols = Math.floor((turnBy * radius) / SCALE.pitch);
  lace({
    cols,
    rows: GUARD,
    sheet(x, y) {
      const a = x / radius + Math.PI,
        out = radius + 10 - y * 0.62,
        rise = 14 * Math.cos(a) ** 2 * (Math.cos(a) > 0 ? 1 : 0);
      const s = V(Math.sin(a) * out * 0.92, y * 0.8 + 6 + rise, Math.cos(a) * out);
      return {
        at: s,
        grow: (out / radius) * 0.99,
        side: V(Math.cos(a), 0, -Math.sin(a)),
        out: V(Math.sin(a), 0.5, Math.cos(a)).normalize(),
      };
    },
    dye: (c, r, part) => dye(r / (GUARD - 1), c / cols, part),
    loose: () => 0.3 * any(),
    pick: () => ({ scales, cords }),
    last: 'none',
    any,
  });
  return [scales.mesh(), cords.mesh()];
}
// the ears: the ends of the top rows, turned back and faced with patterned leather
const ears = (tone) =>
  [-1, 1].map((s) =>
    lacquered(
      plate(
        20,
        6,
        (u, t) => {
          // forward along the guard, round, and back again on the outside
          const r = 139 + t * 31,
            turned = Math.min(u / 0.45, 1) * Math.PI,
            on = Math.sin(turned) * 15 - Math.max(u - 0.45, 0) * 92 * (1 - t * 0.25),
            off = 15 * (1 - Math.cos(turned)) + 5;
          const sin = Math.sin(OPEN),
            cos = Math.cos(OPEN);
          return V(
            s * (sin * r * 0.92 - cos * on + sin * off),
            12 - 46 * t + 4 * u,
            cos * r + sin * on + cos * off,
          );
        },
        2.4,
      ),
      tone,
      0.26,
    ),
  );

// helmet(flame, { tone, ear, dye(down, along, part), crest: [painted pieces], ties }) -> a Group. Its rim is at y = 0, facing +z
export function helmet(
  flame,
  { tone = TONE.black, ear = TONE.red, dye, crest = [], ties = '#a8431c', bare = false },
) {
  const g = new T.Group();
  const crown = gilded(
    at(
      turn(
        [
          [0, 13],
          [4, 13],
          [5, 9],
          [10, 8],
          [12, 4],
          [18, 3],
          [21, 0],
          [21, -3],
          [0, -3],
        ],
        24,
      ),
      0,
      HIGH * 0.985,
      -4,
    ),
  );
  const rim = ironed(
    at(
      plate(
        60,
        1,
        (s, t) =>
          bowl(s, 0)
            .multiplyScalar(1.02)
            .add(V(0, 4 - 9 * t, 0)),
        2,
      ),
    ),
  );
  const pin = [gilded(at(ball(6, 14, 10), 0, 14, RZ * 0.99, 0, 0, 0, [1.6, 1, 0.5]))];
  const knots = [];
  for (const s of [-1, 1])
    knots.push(
      cord(
        [V(96 * s, -4, 34), V(92 * s, -52, 40), V(66 * s, -100, 52), V(20 * s, -132, 60), V(0, -136, 62)],
        4.4,
        ties,
      ),
    );
  knots.push(
    cord([V(0, -136, 62), V(-16, -160, 66), V(-20, -196, 60)], 4.2, ties),
    cord([V(0, -136, 62), V(14, -156, 68), V(24, -206, 60)], 4.2, ties),
  );
  g.add(
    new T.Mesh(
      whole([
        skull(tone),
        ...rivets(),
        crown,
        rim,
        lacquered(visor(), tone, 0.16),
        ...ears(ear),
        ...pin,
        ...(bare ? [] : knots),
        ...crest,
      ]),
      matter(flame),
    ),
    ...guard(flame, dye),
  );
  return g;
}

// what a helmet rests on: a foot, a turned post, and a pad
export function stand(high) {
  return join([
    lacquered(
      at(
        turn(
          [
            [0, 0],
            [86, 0],
            [88, 5],
            [84, 12],
            [40, 17],
            [19, 30],
            [15, 60],
            [15, high * 0.55],
            [20, high * 0.6],
            [15, high * 0.65],
            [15, high - 20],
            [44, high - 8],
            [58, high + 24],
            [40, high + 46],
            [0, high + 54],
          ],
          40,
        ),
        0,
        0,
        0,
      ),
      TONE.black,
      0.18,
    ),
    gilded(
      at(
        turn(
          [
            [88.4, 4],
            [89.4, 5.5],
            [88.4, 7],
          ],
          60,
        ),
        0,
        0,
        0,
      ),
    ),
  ]);
}
