/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who else lives here: sheep in the meadow, gulls, and something large in the bay.
import * as T from '../kit/three.min.js';
import { INK } from '../inks.js';
import { KIND as K } from '../letters/kinds.js';
import { M, Mould, can, cone, lump } from './mould.js';

const DARK = { tone: 0.06, kind: K.solid, id: 150 };
const WOOL = { tone: 1.18, kind: K.leaf, id: 160 };
const FACE = { tone: 0.1, kind: K.solid, id: 161 };
const FLOCK = [
  [17, 21],
  [23, 27],
  [15, 31],
  [-12, 24],
  [28, 14],
  [24, 36],
  [-22, 32],
];
const LEGS = [
  [-0.55, 0.85],
  [0.55, 0.85],
  [-0.55, -0.85],
  [0.55, -0.85],
];

function sheep(material, [x, z], i) {
  const g = new T.Group();
  const m = new Mould();
  m.ball([1.15, 1.05, 1.6], 0, 1.75, 0, WOOL);
  m.ball([0.42, 0.5, 0.6], 0, 1.95, 1.75, FACE);
  for (const s of [-1, 1]) m.ball([0.32, 0.12, 0.16], s * 0.5, 2.2, 1.55, FACE);
  const body = m.mesh(material);
  body.userData.hot = ['sheep', g];
  g.add(body);
  g.legs = LEGS.map(([lx, lz]) => {
    const n = new Mould();
    n.put(can(0.14, 0.112, 0.95, 6), M(0, -0.475, 0), { flat: 0, ...FACE });
    const leg = n.mesh(material);
    leg.position.set(lx, 0.95, lz);
    g.add(leg);
    return leg;
  });
  g.userData = { x, z, a: i * 2.4, hop: 9, ph: i * 1.7 };
  return g;
}

function gull(material, i) {
  const g = new T.Group();
  g.wings = [-1, 1].map((s) => {
    const m = new Mould();
    m.quad([0, 0, 0.5], [s * 2.1, 0, 0.1], [s * 2.1, 0, -0.25], [0, 0, -0.6], { ...DARK, tone: 0, id: 155 });
    const wing = m.mesh(material);
    g.add(wing);
    return wing;
  });
  g.userData = { ph: i * 1.3, r: 20 + ((i * 7) % 17), h: (i * 5) % 9 };
  return g;
}

function whale(material, page) {
  const g = new T.Group();
  const m = new Mould();
  const skin = { ink: INK.sea, tone: 0.35, page, id: 165 };
  m.ball([3.4, 3, 8.5], 0, 0, 0, skin);
  m.ball([3.0, 1.4, 6.4], 0, -1.5, 1.2, { ...skin, tone: 1, id: 166 });
  m.put(cone(1.5, 7, 8), M(0, 0.6, -9.5, 0, -Math.PI / 2 + 0.25), { ...skin, flat: 0 });
  for (const s of [-1, 1]) {
    m.quad([0, 1.6, -12], [s * 4.4, 2.6, -14.4], [s * 3.8, 2.4, -15.4], [0, 1.6, -13.6], skin);
    m.quad([s * 2.8, -0.6, 3], [s * 7, -2.4, 0.2], [s * 6.4, -2.4, -1.2], [s * 2.6, -0.8, 0.6], skin);
    m.ball([0.25, 0.25, 0.25], s * 2.9, 0.2, 5.4, { ...DARK, id: 167 });
  }
  const body = m.mesh(material);
  body.userData.hot = ['whale', g];
  const spray = { ink: INK.sea, tone: 0.55, kind: K.leaf, flat: 0, sway: 0.3, id: 168 };
  const n = new Mould();
  n.put(new T.CylinderGeometry(2.6, 0.3, 7, 9, 4, true), M(0, 6.6, 4), spray);
  n.put(lump(2.2, 1), M(0, 10.4, 4, 0, 0, 0, [1.5, 0.7, 1.5]), spray);
  g.spout = n.mesh(material);
  g.add(body, g.spout);
  return g;
}

export function animals(scene, material, page) {
  const flock = FLOCK.map((at, i) => sheep(material, at, i));
  const gulls = Array.from({ length: 16 }, (_, i) => gull(material, i));
  const big = whale(material, page);
  scene.add(...flock, ...gulls, big);
  return { sheep: flock, birds: gulls, whale: big };
}
