/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole suit, sitting on the chest it is kept in: the lacing, the mask and one of the helmets, put together at last.
// The head hangs until somebody comes, and then it lifts.
import * as T from '../kit/three.min.js';
import { whole } from '../kit/detail.js';
import { at, ball, box, can, geo, pipe, ring, V } from '../kit/geo.js';
import { mix, rng } from '../kit/shape.js';
import { CRESTS } from './crests.js';
import { helmet } from './helmet.js';
import { FINISH } from './gallery.js';
import { mask } from './mask.js';
import { fade, INDIGO } from './name.js';
import { SCALE, Scales } from './scales.js';
import { Cords } from './silk.js';
import { lace } from './lace.js';
import { clothed, cord, gilded, ironed, lacquered, matter, TONE } from './matter.js';

export const GROUND = -520;
const SEAT = -70; // the top of the chest
const SLEEVE = '#24305c';
const { row: ROW } = SCALE;

// indigo above, and the colours of the name below
const dyed = (rows, plain) => (c, r) =>
  r < plain ? INDIGO : fade((r - plain) / Math.max(1, rows - 1 - plain));

function laced(flame) {
  const scales = new Scales(flame, { seed: 41 }),
    cords = new Cords(flame, { detail: [3, 5], seed: 42 }),
    any = rng(9);
  const panel = (o) =>
    lace({ loose: () => 0.35 * any(), pick: () => ({ scales, cords }), last: 'none', any, ...o });
  // the cuirass, round the front and the sides
  const RX = 188,
    RZ = 146,
    TOP = 262;
  panel({
    cols: 92,
    rows: 8,
    dye: dyed(8, 3),
    sheet(x, y) {
      const a = x / 168,
        d = -y / (8 * ROW),
        k = 1 - 0.13 * Math.sin(d * 2.4) + 0.05 * d;
      return {
        at: V(Math.sin(a) * RX * k, TOP + y, Math.cos(a) * RZ * k + 8 * Math.cos(a)),
        side: V(Math.cos(a), 0, -Math.sin(a)),
        out: V(Math.sin(a), 0.02, Math.cos(a)).normalize(),
      };
    },
  });
  // the skirts: five leaves hanging from the waist
  for (let i = -2; i <= 2; i++) {
    const mid = i * 0.74;
    panel({
      cols: 18,
      rows: 5,
      dye: dyed(5, 1),
      sheet(x, y) {
        const d = -y / (5 * ROW),
          r = 172 + 58 * d + (i % 2 ? 0 : 8),
          a = mid + (x / 172) * (1 - 0.1 * d);
        return {
          grow: 1 + 0.22 * d,
          at: V(Math.sin(a) * r * 1.12, 22 + y * 0.96, Math.cos(a) * r * 0.96),
          side: V(Math.cos(a), 0, -Math.sin(a)),
          out: V(Math.sin(a), 0.34, Math.cos(a)).normalize(),
        };
      },
    });
  }
  // the shoulder guards, big and flat, turned a little to the front
  for (const s of [-1, 1])
    panel({
      cols: 34,
      rows: 9,
      dye: dyed(9, 3),
      sheet(x, y) {
        const d = -y / (9 * ROW),
          turnBy = 0.62,
          out = V(s * Math.cos(turnBy), 0.16, Math.sin(turnBy)).normalize(),
          side = V(s * Math.sin(turnBy), 0, -Math.cos(turnBy)).multiplyScalar(s),
          bow = 16 * Math.cos((x / 105) * 1.3);
        return {
          at: V(s * (268 + 30 * d), 276 + y, 34 + 10 * d)
            .addScaledVector(side, x)
            .addScaledVector(out, bow),
          side,
          out,
        };
      },
    });
  return [scales.mesh(), cords.mesh()];
}
// three rows under the chin, hanging from the mask
function throat(flame) {
  const scales = new Scales(flame, { seed: 43 }),
    cords = new Cords(flame, { detail: [3, 5], seed: 44 }),
    any = rng(10);
  lace({
    cols: 34,
    rows: 3,
    dye: (c, r) => fade(0.4 + r * 0.3),
    sheet(x, y) {
      const a = x / 74,
        d = -y / (3 * ROW),
        r = 78 + 34 * d;
      return {
        grow: 1 + 0.4 * d,
        at: V(Math.sin(a) * r, -128 + y * 0.9 + 26 * (1 - Math.cos(a)), Math.cos(a) * r - 66),
        side: V(Math.cos(a), 0, -Math.sin(a)),
        out: V(Math.sin(a), 0.35, Math.cos(a)).normalize(),
      };
    },
    loose: () => 0.3 * any(),
    pick: () => ({ scales, cords }),
    last: 'none',
    any,
  });
  return [scales.mesh(), cords.mesh()];
}

// everything that is not laced
function solid() {
  const list = [];
  // the chest plate, faced with stencilled leather, and the straps over the shoulders
  const front = (wide, high, bow) => {
    const P = [],
      I = [],
      nx = 22,
      ny = 6;
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const a = mix(-1, 1, i / nx) * 0.86,
          t = j / ny,
          top = 36 * Math.cos(a * 1.9);
        P.push(Math.sin(a) * wide, 264 + t * (high - top), Math.cos(a) * bow - 26 * t);
        if (i < nx && j < ny)
          I.push(
            j * (nx + 1) + i,
            j * (nx + 1) + i + 1,
            (j + 1) * (nx + 1) + i,
            j * (nx + 1) + i + 1,
            (j + 1) * (nx + 1) + i + 1,
            (j + 1) * (nx + 1) + i,
          );
      }
    return geo(P, null, I);
  };
  list.push(
    lacquered(front(176, 74, 166), TONE.black, 0.2),
    gilded(
      pipe(
        Array.from({ length: 20 }, (_, i) => {
          const a = mix(-1, 1, i / 19) * 0.86;
          return V(Math.sin(a) * 177, 264 + 74 - 36 * Math.cos(a * 1.9), Math.cos(a) * 167 - 26);
        }),
        3.6,
        8,
        60,
      ),
    ),
  );
  for (const s of [-1, 1]) {
    list.push(
      lacquered(at(box(58, 12, 220, 5, 3), s * 104, 342, 14, 0.06), TONE.red, 0.2),
      gilded(at(ball(1, 16, 10), s * 104, 336, 118, 0, 0, 0, [9, 9, 5])),
    );
    // sleeves of brocade with iron on them, down to gloves that rest on the knees
    const arm = [
      V(s * 150, 306, -22),
      V(s * 214, 236, -24),
      V(s * 250, 96, 6),
      V(s * 216, -4, 110),
      V(s * 150, -40, 232),
    ];
    list.push(
      clothed(
        pipe(arm, (t) => 47 - 13 * t, 20, 46),
        SLEEVE,
      ),
    );
    // mail over the sleeve: rings in rows, gone brown
    for (let i = 0; i < 9; i++)
      list.push(
        ironed(
          at(
            ring(41 - i * 0.6, 2.4, 26, 6),
            s * (237 + 9 * Math.sin(i * 0.4)),
            190 - i * 17,
            -14 + i * 2.2,
            Math.PI / 2 - 0.1,
            s * -0.2,
            0,
          ),
        ),
      );
    // splints along the forearm
    for (let i = -2; i <= 2; i++)
      list.push(
        lacquered(
          at(
            box(13, 116, 7, 3, 2),
            s * (190 + i * 15),
            10 - Math.abs(i) * 7,
            152 + i * 9,
            -1.22,
            s * -i * 0.16,
            s * 0.3,
          ),
          TONE.black,
          0.14,
        ),
      );
    list.push(
      lacquered(at(ball(1, 26, 18), s * 140, -34, 254, 0.3, 0, 0, [42, 19, 46]), TONE.black, 0.14),
      gilded(at(ball(1, 16, 10), s * 140, -16, 262, 0.3, 0, 0, [12, 5, 12])),
    );
    for (let i = 0; i < 4; i++)
      list.push(
        clothed(
          pipe(
            [
              V(s * (112 + i * 18), -38, 286),
              V(s * (112 + i * 18), -48, 312),
              V(s * (112 + i * 18), -66, 322),
            ],
            8.5,
            10,
            14,
          ),
          SLEEVE,
        ),
      );
    // thighs, knees, shins
    list.push(
      clothed(
        pipe([V(s * 96, -62, 60), V(s * 126, -74, 180), V(s * 140, -96, 246)], (t) => 78 - 16 * t, 22, 24),
        '#2a1713',
      ),
    );
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++)
        list.push(
          lacquered(
            at(
              box(28, 21, 5, 2, 2),
              s * (84 + i * 31),
              -4 - Math.abs(i - 2) * 7 - j * 3,
              132 + j * 25,
              -1.35,
              0,
              (2 - i) * 0.2,
            ),
            TONE.black,
            0.16,
          ),
        );
    list.push(
      clothed(
        pipe(
          [V(s * 140, -110, 236), V(s * 144, -300, 226), V(s * 146, GROUND + 26, 214)],
          (t) => 52 - 14 * t,
          20,
          26,
        ),
        '#2a1713',
      ),
    );
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.36,
        r = 54;
      list.push(
        lacquered(
          at(box(17, 268, 7, 3, 3), s * 143 + Math.sin(a) * r, -302, 222 + Math.cos(a) * (r - 8), 0, a, 0),
          TONE.black,
          0.15,
        ),
      );
    }
    list.push(
      lacquered(at(ball(1, 26, 18), s * 141, -122, 262, 0, 0, 0, [58, 54, 34]), TONE.red, 0.16),
      gilded(at(ball(1, 16, 10), s * 141, -122, 293, 0, 0, 0, [13, 13, 6])),
    );
    for (const y of [-226, -386])
      list.push(
        cord(
          [
            V(s * 143 - 62, y, 214),
            V(s * 143 - 34, y, 276),
            V(s * 143 + 34, y, 276),
            V(s * 143 + 62, y, 214),
          ],
          3.6,
          '#a8431c',
        ),
      );
    list.push(
      clothed(at(box(92, 44, 190, 21, 5), s * 146, GROUND + 22, 262), '#d9ceb4'),
      lacquered(at(box(100, 9, 206, 4, 2), s * 146, GROUND + 5, 262), '#3a2415', 0.5),
    );
  }
  // the sash, tied in front
  list.push(
    clothed(
      pipe(
        Array.from({ length: 24 }, (_, i) => {
          const a = mix(-1.9, 1.9, i / 23);
          return V(Math.sin(a) * 184, 50 - 6 * Math.cos(a), Math.cos(a) * 158);
        }),
        13,
        12,
        70,
      ),
      '#d9ceb4',
    ),
    clothed(at(ball(1, 18, 12), 0, 46, 172, 0, 0, 0, [27, 19, 16]), '#d9ceb4'),
    clothed(
      pipe([V(-6, 42, 184), V(-26, -4, 214), V(-34, -72, 240)], (t) => 8 + 5 * t, 10, 20),
      '#d9ceb4',
    ),
    clothed(
      pipe([V(8, 42, 184), V(24, 0, 212), V(22, -56, 236)], (t) => 8 + 5 * t, 10, 20),
      '#d9ceb4',
    ),
  );
  list.push(clothed(at(can(62, 92, 120, 28), 0, 344, -14), '#2a1713'));
  // the chest it all lives in
  const H = SEAT - GROUND;
  list.push(
    lacquered(at(box(560, H - 70, 400, 7, 3), 0, GROUND + (H - 70) / 2 + 8, -90), TONE.black, 0.11),
    lacquered(at(box(584, 62, 424, 9, 3), 0, SEAT - 32, -90), TONE.black, 0.11),
  );
  for (const s of [-1, 1])
    for (const y of [GROUND + 24, SEAT - 84]) list.push(gilded(at(box(64, 34, 3, 1, 1), s * 249, y, 111)));
  return list;
}

export async function suit(flame, x) {
  const group = new T.Group(),
    head = new T.Group(),
    stuff = matter(flame);
  group.position.x = x;
  const face = await mask(flame, 'fury', FINISH.fury),
    hat = helmet(flame, {
      tone: TONE.black,
      ear: TONE.red,
      dye: (d) => (d < 0.4 ? INDIGO : fade((d - 0.4) / 0.6)),
      crest: CRESTS[0](),
    });
  hat.position.set(0, 58, -52);
  hat.rotation.x = -0.05;
  face.group.scale.setScalar(0.94);
  // nobody is in there: only the dark
  const dark = new T.Mesh(
    at(ball(1, 24, 18), 0, -30, -66, 0, 0, 0, [70, 104, 62]),
    new T.MeshBasicMaterial({ color: 0x000000 }),
  );
  head.add(face.group, hat, dark, ...throat(flame));
  // it turns about the neck, not about its nose
  const neck = new T.Group();
  neck.position.set(0, 372, -10);
  head.position.set(0, 158, 66);
  neck.add(head);
  group.add(...laced(flame), new T.Mesh(whole(solid()), stuff), neck);
  return { group, neck, open: face.open };
}
