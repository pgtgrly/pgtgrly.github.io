/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What they work with: a table with a typewriter, a ladder, a fishing rod, and the letter Fetch has in his mouth.
import * as T from '../kit/three.min.js';
import { INK } from '../inks.js';
import { KIND as K } from '../letters/kinds.js';
import { letters, solid } from '../place/solid.js';
import { M, Mould, V, box, can, lump } from '../place/mould.js';

const ink = (name, tone = 0.8) => ({ ink: INK[name], tone, kind: K.figure });
const WOOD = ink('main');

const group = (material, mould) => {
  const g = new T.Group();
  g.add(mould.mesh(material));
  return g;
};

// the carriage goes along as he types, with the sheet in it
export function typewriter(material, pages, text) {
  const m = new Mould();
  m.put(box(3.4, 0.2, 2.2), M(0, 1.5, 0), { ...WOOD, tone: 0.8 });
  for (const x of [-1.5, 1.5]) for (const z of [-0.9, 0.9]) m.put(box(0.2, 1.5, 0.2), M(x, 0.75, z), WOOD);
  m.put(box(1.9, 0.62, 1.3), M(0, 1.92, 0), ink('red'));
  m.put(box(1.7, 0.3, 0.7), M(0, 1.75, 0.85, 0, 0.35), ink('dark'));
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 6; i++)
      m.put(box(0.17, 0.1, 0.14), M(-0.65 + i * 0.26, 1.98 - row * 0.08, 0.68 + row * 0.2), ink('ivory'));
  const g = group(material, m);
  const n = new Mould();
  const carriage = new T.Group();
  n.put(can(0.2, 0.2, 2.5, 12), M(0, 2.42, -0.2, 0, 0, Math.PI / 2), ink('dark'));
  for (const s of [-1, 1])
    n.put(can(0.27, 0.27, 0.16, 12), M(s * 1.32, 2.42, -0.2, 0, 0, Math.PI / 2), ink('pale'));
  const sheet = [V(-0.8, 4.1, -0.45), V(0.8, 4.1, -0.45), V(0.8, 2.5, -0.25), V(-0.8, 2.5, -0.25)];
  const page = pages.add(text, sheet, carriage);
  n.quad(...[3, 2, 1, 0].map((i) => sheet[i].toArray()), { tone: 1.15, page, id: 199 });
  carriage.add(n.mesh(material));
  g.add(carriage);
  g.carriage = carriage;
  return g;
}

export function ladder(material, high) {
  const m = new Mould();
  for (const s of [-0.75, 0.75]) m.put(box(0.16, high, 0.16), M(s, high / 2, 0), ink('main', 0.5));
  for (let y = 0.7; y < high; y += 0.95) m.put(box(1.4, 0.12, 0.12), M(0, y, 0), ink('main', 0.5));
  return group(material, m);
}

export function brush(material) {
  const m = new Mould();
  m.put(can(0.03, 0.03, 0.5, 6), M(0, -0.5, 0.05), ink('main', 0.4));
  m.put(box(0.26, 0.16, 0.12), M(0, -0.8, 0.05), ink('sea'));
  return group(material, m);
}

// a rod, a line and a float, in his own measure. `catches` hang from the line, one at a time
export const TIP = V(0.3, 2.3, 3.9);
export function rod(material, word) {
  const m = new Mould();
  const curve = new T.CatmullRomCurve3([V(0.3, 0.75, 0.35), V(0.3, 1.5, 1.5), V(0.3, 2.1, 2.9), TIP]);
  m.put(new T.TubeGeometry(curve, 16, 0.045, 5), null, { ...ink('main', 0.4), flat: 0 });
  const g = group(material, m);
  const n = new Mould();
  n.put(can(0.03, 0.03, 1, 4), M(0, -0.5, 0), { ...ink('pale'), flat: 0 });
  g.line = n.mesh(material);
  g.line.position.copy(TIP);
  const f = new Mould();
  f.put(lump(0.16, 1), null, { ...ink('red'), flat: 0 });
  g.float = f.mesh(material);
  g.catches = [...word].flatMap((letter) => {
    const [shape] = letters(letter, 1.1, 0.32);
    if (!shape) return [];
    const c = new Mould();
    solid(c, shape, 0.3, ink('gold', 1), ink('main', 0.3));
    const o = c.mesh(material);
    o.visible = false;
    g.add(o);
    return [o];
  });
  g.add(g.line, g.float);
  return g;
}

// a letter to carry: gold, with the sign cut out of it
export function token(material, letter) {
  const m = new Mould();
  const [shape] = letters(letter, 0.32, 0.08);
  m.put(box(0.46, 0.46, 0.1), M(0, -0.42, 0.6), ink('gold'));
  if (shape) solid(m, shape, 0.04, ink('dark'), ink('dark'), M(0, -0.42, 0.67));
  return group(material, m);
}

// a rowing boat for two, its bow the way it goes (+z)
export function rowboat(material) {
  const m = new Mould();
  const plan = new T.Shape();
  plan.moveTo(-1.5, -3).quadraticCurveTo(-2.1, 1, 0, 4.4).quadraticCurveTo(2.1, 1, 1.5, -3).closePath();
  const hull = new T.ExtrudeGeometry(plan, { depth: 1.1, bevelEnabled: false, curveSegments: 8 });
  m.put(hull, M(0, -0.35, 0, 0, Math.PI / 2, 0, [1, 1, -1]), ink('red'));
  m.put(new T.ShapeGeometry(plan, 8), M(0, 0.78, 0, 0, Math.PI / 2, 0, [0.86, 0.9, -1]), ink('main', 0.5));
  for (const s of [-1, 1])
    m.put(can(0.07, 0.07, 5.2, 5), M(s * 2.6, 0.9, -0.3, 0, 0, s * 1.25), ink('ivory'));
  return group(material, m);
}
