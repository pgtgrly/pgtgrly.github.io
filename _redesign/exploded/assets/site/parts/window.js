/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What turns behind the window: a disc with the featured app's word on it, and under it a second one with the letters that come late.
import * as T from '../kit/three.min.js';
import { printed } from '../kit/press.js';
import { TAU, mix, smin } from '../kit/shape.js';

import { write } from '../kit/strokes.js';
import { plate, round, spin, trace, disc, rod, teeth } from '../metal.js';
import { M, finish } from '../finish.js';
import { tiles } from '../speller.js';
import { MOON, rr } from './where.js';
import { ice } from './ice.js';
import { RADIUS, SHIFT, SIZE, bearing, gap } from './letters.js';

export const HANG = { out: [0, -19], more: { hang: true, flips: true } }; // they hang below the dial when the watch is open, and turn over together

/** A letter on a tile. gold: one of the late ones. */
const tile = (ch, gold) => {
  const t = printed(128, 128, (c, w) => {
    c.fillStyle = gold ? '#ffc43d' : '#fffdf5';
    c.fillRect(0, 0, w, w);
    const g = write(ch, { height: 1 }),
      k = (w / 1.36) * 0.62;
    c.lineWidth = w * 0.125;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = '#122a6b';
    for (const s of g.strokes) {
      c.beginPath();
      s.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](w / 2 + a * k, w / 2 - b * k));
      c.stroke();
    }
  });
  const g = plate(rr(0.66, 0.66, 0.32), [], 0, 0.2, 0.05),
    U = g.attributes.uv,
    p = g.attributes.position;
  for (let i = 0; i < U.count; i++) U.setXY(i, p.getX(i) / 1.36 + 0.5, p.getY(i) / 1.36 + 0.5);
  return [g, finish(`tile ${ch} ${gold}`, { color: [1, 1, 1], rough: 0.28, metal: 0, coat: 0.8, map: t })];
};
// a full round, or one with a gap that shows the disc below
const upper = () => {
  if (!gap) return round(4.7, 90);
  const [a1, a0] = gap,
    L = [];
  for (let i = 0; i <= 80; i++) {
    const a = mix(a0, a1 + TAU, i / 80);
    L.push([Math.cos(a) * 4.7, Math.sin(a) * 4.7]);
  }
  for (let i = 0; i <= 14; i++) {
    const a = mix(a1, a0, i / 14);
    L.push([Math.cos(a) * 1.5, Math.sin(a) * 1.5]);
  }
  return L;
};
const iced = (g) => {
  const U = g.attributes.uv,
    p = g.attributes.position;
  for (let i = 0; i < U.count; i++) U.setXY(i, p.getX(i) / 9.6 + 0.5, p.getY(i) / 9.6 + 0.5);
  return g;
};

export function discs(add) {
  const sea = finish('ice', { color: [1, 1, 1], rough: 0.22, metal: 0, coat: 1, map: ice(), shade: 0.5 }),
    first = add(
      'letters',
      iced(plate(upper(), [round(0.3, 20)], 0, 0.14, 0.04)),
      sea,
      [MOON[0], MOON[1], 2.62],
      30,
      { ...HANG, turn: 'word' },
    ),
    second =
      gap &&
      add(
        'more',
        iced(plate(round(4.6, 90), [round(0.3, 20)], 0, 0.1, 0.03)),
        sea,
        [MOON[0], MOON[1], 2.29],
        29.1,
        { ...HANG, turn: 'more' },
      ),
    put = (p, g, material) => {
      const m = new T.Mesh(g, material);
      m.castShadow = m.receiveShadow = true;
      m.userData.part = p;
      p.mesh.add(m);
    };
  for (const [g, mat] of [
    [plate(teeth(59, 0.176), [round(4.42, 90)], -0.2, -0.02, 0.03), M.turned()],
    [
      spin(
        [
          [4.62, -0.02],
          [4.86, -0.02],
          [4.84, 0.16],
          [4.76, 0.24],
          [4.66, 0.2],
          [4.62, -0.02],
        ],
        120,
      ),
      M.gold(),
    ],
    [
      spin(
        [
          [0, 0.14],
          [0.62, 0.14],
          [0.6, 0.3],
          [0.42, 0.38],
          [0, 0.4],
        ],
        40,
      ),
      M.gold(),
    ],
  ])
    put(first, g, mat);
  for (const { letter, i, late } of tiles) {
    const [g, mat] = tile(letter, late),
      a = bearing(i) - (late ? 0 : SHIFT);
    g.scale(SIZE, SIZE, 1);
    g.rotateZ(a - Math.PI / 2);
    g.translate(Math.cos(a) * RADIUS, Math.sin(a) * RADIUS, late ? 0.1 : 0.14);
    put(late ? second : first, g, mat);
  }
  add(
    'jumper',
    (() => {
      const q = trace(
        (x, y) => smin(rod(x, y, -3.6, 1.2, 0, 0, 0.22, 0.45), disc(x, y, 0, 0, 0.55), 0.3),
        -5,
        -2,
        2,
        3,
        0.07,
      );
      return plate(q.outer[0], [round(0.22, 16)], 0, 0.2, 0.04);
    })(),
    M.straight(),
    [6.2, -13.0, 2.5],
    27,
  );
}
