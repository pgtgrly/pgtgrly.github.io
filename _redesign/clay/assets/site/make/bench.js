/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands round a set when the camera backs off: the table it is built on, lamps on stands, tape on the floor, a card of mouths.
import * as T from '../kit/three.min.js';
import { box } from '../kit/geo.js';
import { rbox, disc, rod, smin, lump, rng, Pile, G, put, clay, stuff } from './model.js';
import { MOUTHS, mouth } from './crew.js';

// a lolly stick: flat, with round ends
export const stick = (l, w = 0.13, h = 0.028) => {
  const s = new T.Shape(),
    a = l / 2 - w / 2,
    r = w / 2;
  s.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2);
  s.absarc(-a, 0, r, Math.PI / 2, Math.PI * 1.5);
  const g = new T.ExtrudeGeometry(s, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 1,
    curveSegments: 7,
  });
  g.rotateX(-Math.PI / 2);
  return g;
};

// a big old table top. y: how high it lies
export function table(scene, y = 0, { wide = 17, deep = 14, z = 1.5 } = {}) {
  const p = new Pile(),
    r = rng(31),
    n = Math.round(deep / 1.15);
  for (let i = 0; i < n; i++)
    p.add(
      box(wide, 0.16, 1.13, 0.02, 1),
      (r() - 0.5) * 0.08,
      y - 0.08 + (r() - 0.5) * 0.006,
      z - deep / 2 + (i + 0.5) * 1.15,
      0,
      (r() - 0.5) * 0.002,
      0,
    );
  p.into(scene, stuff('wood', '#b07a48', { tone2: '#6e4425', rough: 0.5, print: 0.9 }));
  // where the camera stood, and where it is to stand next
  const tape = new Pile(),
    mark = (x, k, turn, l = 0.62) => tape.add(box(l, 0.012, 0.13, 0.004, 1), x, y + 0.006, k, 0, turn, 0);
  for (const [x, k, t] of [
    [-0.6, 6.0, 0.1],
    [0.9, 7.1, -0.14],
    [-1.9, 7.4, 0.3],
  ]) {
    mark(x, k, t);
    mark(x, k + 0.004, t + 1.5);
  }
  tape.into(scene, stuff('paper', '#e8dcb4', { rough: 0.7 }));
}
// a film lamp on a stand: at, what it looks at, how big
export function stand(scene, at, to, R) {
  const iron = stuff('metal', '#4a4a4e', { rough: 0.45 }),
    tin = clay('#2c4a4e', { rough: 0.5, gloss: 0.2, print: 0.8 }),
    head = G(scene, ...at);
  head.lookAt(...to);
  put(
    head,
    lump(
      (x, y, z) =>
        Math.max(
          rbox(x, y, z + 0.1, R * 1.02, R * 0.86, R * 0.62, R * 0.32),
          -rbox(x, y, z - 0.2, R * 0.88, R * 0.72, R * 0.6, R * 0.25),
        ),
      [R * 1.06, R * 0.9, R * 0.8],
      0.036,
      { seed: 301, thumbs: 9 },
      [0, 0, -0.1],
    ),
    tin,
    0,
    0,
    0,
    0,
    0,
    0,
    { ghost: true },
  );
  put(
    head,
    new T.SphereGeometry(R * 0.32, 20, 14),
    stuff('glow', '#fff', { glow: [14, 10.5, 6.5] }),
    0,
    0,
    -R * 0.1,
  );
  for (const s of [-1, 1])
    put(
      head,
      new T.PlaneGeometry(R * 1.1, R * 1.5),
      stuff('metal', '#26262a', { rough: 0.6, both: true }),
      s * R * 1.3,
      0,
      R * 0.62,
      0,
      s * -1.0,
      0,
      { ghost: true },
    );
  const [x, y, z] = at,
    pole = new Pile();
  pole.add(new T.CylinderGeometry(0.045, 0.045, y - 0.5, 12), x, (y - 0.5) / 2 + 0.05, z);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.4;
    pole.add(
      new T.CylinderGeometry(0.03, 0.03, 1.5, 8).rotateX(Math.PI / 2 - 0.62).rotateY(a),
      x + Math.sin(a) * 0.6,
      0.38,
      z + Math.cos(a) * 0.6,
    );
  }
  pole.into(scene, iron, { ghost: true });
  put(
    scene,
    lump(
      (a, b, c) => smin(disc(a, b, c, 0.1, 0.07, 0.03), rod(a, b, c, [0, 0, 0], [0.2, 0, 0], 0.03), 0.03),
      [0.24, 0.09, 0.12],
      0.02,
      { seed: 302, thumbs: 3 },
    ),
    clay('#b3261d'),
    x,
    y * 0.55,
    z,
    0,
    0.6,
    0,
    { ghost: true },
  );
}
// the box of faces, laid out on a card, each with a pin mark under it
export function card(scene, x, y, z, turn) {
  const g = G(scene, x, y, z, 0, turn, 0, 'card');
  put(g, box(1.75, 0.02, 0.98, 0.006, 1), stuff('paper', '#24333a', { rough: 0.8 }), 0, 0.01, 0);
  MOUTHS.forEach((name, i) => {
    const a = ((i % 4) - 1.5) * 0.41,
      b = (Math.floor(i / 4) - 0.5) * 0.44,
      one = G(g, a, 0.045, b, -Math.PI / 2, 0, 0, `pick-${name}`);
    put(one, mouth(name), clay('pale', { print: 0.7, marble: 0.1 }));
  });
  return g;
}
