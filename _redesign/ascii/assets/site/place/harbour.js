/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The harbour: a mole of stones, a lighthouse with a beam of words, a jetty, and a boat for every talk.
import * as T from '../kit/three.min.js';
import { mix } from '../kit/shape.js';
import { INK } from '../inks.js';
import { KIND as K, PAGE } from '../letters/kinds.js';
import { JETTY } from './ground.js';
import { M, Mould, V, box, can, cone, lump } from './mould.js';

export const LAMP = V(80, 25.6, -120);

export function quay({ mould, r }, page) {
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const size = [2.6 + r(), 1.5, 2.4 + r()];
    mould.put(
      lump(1, 0),
      M(mix(36, 82, t), -0.2 + r() * 0.5, mix(-104, -120, t) + r() * 2, r() * 6, r() * 3, 0, size),
      { tone: 0.75, kind: K.dots },
    );
  }
  const at = (up) => M(LAMP.x, up, LAMP.z);
  mould.put(can(6.5, 8, 2.6, 14), at(1), { tone: 0.7, page, flat: 0 });
  for (let i = 0; i < 6; i++)
    mould.put(
      new T.CylinderGeometry(3.5 - (i + 1) * 0.32, 3.5 - i * 0.32, 3.6, 18, 1, true),
      at(4 + i * 3.6),
      {
        ink: i % 2 ? INK.red : INK.main,
        tone: i % 2 ? 0.5 : 1,
        page: page + 1 + (i % 2),
        flat: 0,
        id: 31 + i,
      },
    );
  mould.put(can(2.5, 2.5, 0.6, 16), at(24), { tone: 0.5, page });
  mould.put(can(1.3, 1.3, 2.6, 12), at(25.6), { ink: INK.gold, kind: K.rune, rune: 10, flat: 0, id: 44 });
  mould.put(cone(2.2, 2, 14), at(28), { ink: INK.red, tone: 0.4, page });
  for (let i = 0; i < 16; i++) mould.put(box(3, 0.3, 1.3), M(27 + i * 1.6, 1.4, JETTY), { tone: 0.8, page });
  for (let i = 0; i < 9; i++)
    for (const s of [-1.3, 1.3])
      mould.put(can(0.18, 0.18, 4, 5), M(27 + i * 3, 0, JETTY + s), { tone: 0.4, kind: K.solid });
}

export function beam(scene, material) {
  const g = new T.CylinderGeometry(0.6, 13, 150, 12, 1, true);
  g.translate(0, -75, 0);
  g.rotateZ(Math.PI / 2);
  const m = new Mould();
  m.put(g, null, { ink: INK.gold, kind: K.beam, tone: 1, page: PAGE.light, flat: 0, id: 250 });
  const o = m.mesh(material);
  o.position.copy(LAMP);
  o.layers.set(1);
  scene.add(o);
  return o;
}

const HULL = [
  [-4.6, 1.6],
  [6.4, 1.6],
  [4.9, -0.6],
  [-3.6, -0.6],
];
// where they ride, the nearest ones first
const MOORINGS = [
  [66, -154],
  [84, -147],
  [66, -138.5],
  [104, -158],
  [104, -135],
  [126, -147],
  [132, -166],
  [132, -128],
];
// a boat for each talk, with what it was about on the sail
export function fleet(scene, material, pages, talks) {
  return talks.slice(0, MOORINGS.length).map((talk, i) => {
    const g = new T.Group();
    const m = new Mould();
    const sail = [V(-0.4, 11.6, 0.12), V(6.4, 11.6, 0.12), V(6.4, 2.6, 0.12), V(-0.4, 2.6, 0.12)];
    const page = pages.add(`${talk}  ${talk}`, sail, g);
    const hull = new T.Shape(HULL.map((p) => new T.Vector2(...p)));
    m.put(new T.ExtrudeGeometry(hull, { depth: 2.4, bevelEnabled: false }), M(0, 0.3, -1.2), {
      ink: INK.red,
      tone: 0.45,
      page,
    });
    m.put(can(0.13, 0.16, 12.4, 6), M(-0.7, 7, 0), { tone: 0.3, kind: K.solid });
    m.quad([-0.3, 2.6, 0.1], [6.2, 2.9, 0.1], [5.2, 11.2, 0.1], [-0.3, 11.9, 0.1], { tone: 1.02, page });
    m.quad([-1, 11.4, 0], [-4.4, 2.4, 0], [-1, 2.6, 0], [-1, 11.4, 0], { tone: 0.9, page });
    m.put(lump(0.42, 1), M(-3.9, 3.1, 0), { ink: INK.gold, kind: K.rune, rune: 10, flat: 0 });
    const o = m.mesh(material);
    o.userData.hot = ['boat', g];
    g.add(o);
    const [x, z] = MOORINGS[i];
    g.userData = { x, z, ph: i * 2.1, find: 0 };
    g.scale.setScalar(1.25);
    scene.add(g);
    return g;
  });
}
