/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end of the walk: everybody's hands, close together, where the daylight comes in. Two of them are not quite hands.
import { Sheet, curve, rng } from '../hand/sheet.js';
import { bare, blown, puff, someHand } from '../people/hands.js';
import { pack, picture } from '../stone/paint.js';

const { sin, cos, PI } = Math;
const tile = (x, y, a, b, turn) =>
  curve(
    [
      [-1, -0.6],
      [-1, 0.6],
      [-0.6, 1],
      [0.6, 1],
      [1, 0.6],
      [1, -0.6],
      [0.6, -1],
      [-0.6, -1],
    ].map(([p, q]) => [x + p * a * cos(turn) - q * b * sin(turn), y + p * a * sin(turn) + q * b * cos(turn)]),
    5,
    true,
  );
// the dog's: one square pad and four square toes. The robot's: a square palm and three straight fingers
const PAW = [
  tile(0, -0.1, 0.24, 0.19, 0),
  ...[
    [-0.32, 0.17, 0.35],
    [-0.11, 0.29, 0.1],
    [0.11, 0.29, -0.1],
    [0.32, 0.17, -0.35],
  ].map(([x, y, a]) => tile(x, y, 0.088, 0.105, a)),
];
const GRIP = [
  tile(0, -0.12, 0.25, 0.22, 0),
  tile(0, -0.55, 0.09, 0.24, 0),
  ...[
    [-0.2, 0.27, 0.12],
    [0, 0.31, 0],
    [0.2, 0.27, -0.12],
  ].map(([x, y, a]) => tile(x, y, 0.065, 0.24, a)),
];
export function end({ u, at, tall, fine }) {
  const { pic } = at;
  const box = [pic.x - pic.w * 0.56, pic.y - 0.1, pic.w * 1.12, pic.h + 0.2];
  const mesh = picture(u, null, box, 1);
  mesh.visible = false;
  mesh.own.from.value.set(pic.x, pic.y, 9);
  return {
    meshes: [mesh],
    beasts: [],
    bulges: [],
    paint: [
      () => {
        const r = rng(4242);
        const s = [0, 1, 2, 3].map((i) => new Sheet(Math.round((tall ? 900 : 1150) * fine), box, 300 + i));
        const [red, coal, pale, gold] = s;
        const of = [red, red, red, coal, gold, red, coal, red, gold, pale];
        const taken = [];
        const special = [
          [PAW, 0.2, gold, pic.x + pic.w * 0.13, pic.y + pic.h * 0.3, 0.2],
          [GRIP, 0.2, coal, pic.x - pic.w * 0.15, pic.y + pic.h * 0.38, -0.12],
        ];
        for (const [, size, , x, y] of special) taken.push([x, y, size * 0.95]);
        const all = [];
        for (let i = 0; i < 2600 && all.length < (tall ? 58 : 46); i++) {
          const size = 0.115 + r() * 0.075;
          const [x, y] = [box[0] + 0.1 + r() * (box[2] - 0.2), box[1] + 0.12 + r() * (box[3] - 0.24)];
          // thin out towards the edge, in no order
          if (r() < Math.hypot((x - pic.x) / pic.w, (y - pic.y - pic.h / 2) / pic.h) ** 2 * 1.9) continue;
          if (taken.some(([a, b, d]) => Math.hypot((a - x) * 1.15, b - y) < (d + size) * 0.52)) continue;
          taken.push([x, y, size]);
          all.push(someHand(r, { x, y, size }));
        }
        all.forEach((h, i) => blown(of[i % of.length], h, 0.72 + r() * 0.25));
        for (const [parts, size, sheet, x, y, turn] of special) {
          for (let i = 0; i < 12; i++)
            puff(
              sheet,
              x + cos(i * 2.4) * size * 0.35,
              y + sin(i * 2.4) * size * 0.35,
              size * (0.62 + r() * 0.2),
              0.3,
            );
          for (let i = 0; i < 300; i++) {
            const [a, d] = [r() * 2 * PI, size * (0.55 + r() * r() * 0.6)];
            sheet.dot(x + cos(a) * d, y + sin(a) * d, 0.0008 + r() * 0.0013, 0.3 + r() * 0.4);
          }
          for (const p of parts)
            sheet.clear(
              p.map(([a, b]) => [
                x + (a * cos(turn) - b * sin(turn)) * size,
                y + (a * sin(turn) + b * cos(turn)) * size,
              ]),
              0,
              0.0016,
            );
        }
        // paint of one hand must not fill the hand beside it
        all.forEach((h) => s.forEach((p) => bare(p, h)));
        mesh.own.map.value = pack([red, coal, pale, gold]);
        mesh.visible = true;
      },
    ],
  };
}
