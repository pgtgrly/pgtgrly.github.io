/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch in plaster, with the bomb he has found held by the middle of its fuse. The soft part of him is figures/fetch.js.
import * as T from '../kit/three.min.js';
import { V, at, ball, box, can, join, paint, pipe } from '../kit/geo.js';
import { HEAD } from '../figures/fetch.js';
import { bomb } from '../kit/studio.js';
import { TAU } from '../kit/shape.js';
import { PLASTER, dress, fixed, plate } from '../parts.js';
import { eyes } from './eyes.js';

const TEAL = '#12705c',
  PAW = '#fffaf0',
  ORANGE = '#ff6a24',
  TIP = '#c9f2b4',
  SCREEN = '#14131c',
  STEEL = '#8b8a86',
  INK = '#121118';
const FACE = HEAD[2] + 0.001,
  MOUTH = [0, -0.17, 0.36], // in his head's own frame
  BOMB = 0.155; // how big it is

export function fetch(figure, ph) {
  const on = (list) => fixed(list, figure.head);
  const look = eyes({ apart: 0.082, tall: 0.07, thick: 0.026, y: 0.055 });
  for (const g of Object.values(look)) g.translate(0, 0, FACE + 0.024);
  return {
    body: [
      dress(figure, [
        [PLASTER, 0.55],
        [TEAL, 0.5],
        [PAW, 0.6],
      ]),
      ...on([
        paint(at(plate(0.41, 0.225, 0.07, 0.04), 0, 0.055, FACE - 0.02), SCREEN, 0.16),
        paint(at(box(0.12, 0.075, 0.07, 0.03, 3), 0, -0.055, 0.405), INK, 0.35),
        paint(at(can(0.016, 0.016, 0.13, 10), 0.08, HEAD[1] + 0.05, 0), STEEL, 0.5),
        paint(
          at(box(0.095, 0.095, 0.095, 0.024, 3), 0.08, HEAD[1] + 0.14, 0, 0, 0.3, 0.15),
          ORANGE,
          0.35,
          0,
          0.15,
        ),
      ]),
      collar(figure),
      ...tail(figure.back, ph),
      ...pad(figure.hip),
      ...find(figure.head, ph),
    ],
    eyes: Object.fromEntries(Object.entries(look).map(([name, g]) => [name, on([g])[0]])),
  };
}

function collar({ neck, head }) {
  const p = V(...neck),
    way = V(...head.at)
      .sub(p)
      .normalize(),
    g = new T.TorusGeometry(0.138, 0.034, 12, 32);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), way));
  p.addScaledVector(way, 0.075);
  return paint(g.translate(p.x, p.y, p.z), ORANGE, 0.4);
}

// a bent wire with a pale tip
function tail([x, y, z], ph) {
  const w = 0.13 * Math.sin(TAU * ph * 2),
    end = V(x - 0.3, y + 0.33, z + w);
  return [
    paint(
      pipe(
        [V(x + 0.05, y - 0.04, z), V(x - 0.1, y + 0.02, z), V(x - 0.21, y + 0.14, z + w * 0.4), end],
        0.026,
        8,
        16,
      ),
      TEAL,
      0.5,
    ),
    paint(at(ball(0.05, 16, 12), end.x, end.y + 0.02, end.z), TIP, 0.4, 0, 0.15),
  ];
}

const pad = ([x, y]) =>
  [1, -1].flatMap((s) => [
    paint(at(box(0.15, 0.05, 0.03, 0.012), x, y, s * 0.2), TIP, 0.45),
    paint(at(box(0.05, 0.15, 0.03, 0.012), x, y, s * 0.2), TIP, 0.45),
  ]);

// the fuse goes through his mouth: the bomb swings below it, and the other end burns
function find(head, ph) {
  const to = (x, y, z) =>
      V(...head.at)
        .addScaledVector(V(...head.side), x)
        .addScaledVector(V(...head.up), y)
        .addScaledVector(V(...head.face), z),
    mouth = to(...MOUTH),
    left = to(-0.16, -0.18, 0.37),
    right = to(0.17, -0.16, 0.36),
    lag = 0.11 * Math.sin(TAU * ph - 0.9),
    hang = V(right.x + 0.05 - lag, Math.max(0.34, right.y - 0.37), right.z + 0.03),
    tip = V(left.x + 0.02, left.y - 0.15, left.z + 0.07),
    b = bomb({ fine: 0.55 }),
    set = (g) => at(g, hang.x, hang.y, hang.z, 0, 0, 0.45 - lag * 2, BOMB),
    neck = V(hang.x + BOMB * 0.42, hang.y + BOMB * 1.3, hang.z);
  b.fuse.dispose();
  b.star.dispose();
  const spark = join(
    [0, 1, 2].map((i) =>
      at(new T.CapsuleGeometry(0.02, 0.12, 3, 8), 0, 0, 0, 0, 0, (i * Math.PI) / 3 + ph * 7),
    ),
  );
  return [
    paint(set(b.body), INK, 0.2),
    paint(set(b.cap), INK, 0.3),
    paint(set(b.crack), PLASTER, 0.6),
    paint(
      pipe([neck, V(right.x + 0.05, right.y - 0.05, right.z + 0.02), right, mouth, left, tip], 0.017, 7, 26),
      '#7a6347',
      0.8,
    ),
    paint(
      at(spark, tip.x, tip.y, tip.z, 0, 0.6, 0, 1 + 0.35 * (Math.round(ph * 8) % 2)),
      '#ffc93c',
      0.5,
      0,
      1.7,
    ),
  ];
}
