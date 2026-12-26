/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb. The two of them use it as a pressure lamp: a tank, a pump, a tin lid for a roof, and a flame made of wire and lacquer.
import * as T from '../kit/three.min.js';
import { ellip, disc, rod, smin, smax, lump, roll, G, put, clay, stuff } from './model.js';

export function bombLamp(R = 0.42) {
  const all = G(null, 0, 0, 0, 0, 0, 0, 'lamp'),
    m = {
      iron: clay('#1b1a20', { gloss: 0.45, rough: 0.44, soft: 0.12, tone2: '#34323c', marble: 0.5 }),
      brass: clay('#b9822e', { tone2: '#7d4a17', rough: 0.44, gloss: 0.25 }),
      ivory: clay('#efe1bb', { tone2: '#c9ac74', print: 0.6 }),
      red: clay('#b3261d', { tone2: '#7c130f' }),
      wire: stuff('metal', '#a08c70', { rough: 0.3, metal: 1 }),
      tin: stuff('metal', '#b9b4aa', { rough: 0.3, metal: 1 }),
      glow: stuff('glow', '#fff', { glow: [15, 9.2, 4.2], marble: 1 }),
      film: stuff('film', '#fff', { glow: [2.6, 0.95, 0.14], gloss: 0.3, both: true, print: 1.6 }),
      glass: stuff('film', '#fff', { gloss: 0.02, both: true, print: 0.35 }),
    };
  put(
    all,
    lump((x, y, z) => ellip(x, y, z, R, R * 0.97, R), [R, R, R], 0.0165, {
      seed: 81,
      thumbs: 13,
      deep: 0.02,
      wide: 0.15,
      lump: 0.013,
    }),
    m.iron,
    0,
    R * 0.97,
    0,
  );
  // the crack: a flat strip cut with a knife and pushed in
  const Z = [
    [-0.09, 0.26],
    [0.05, 0.13],
    [-0.05, 0.075],
    [0.09, -0.06],
    [-0.02, -0.11],
    [0.05, -0.25],
  ];
  put(
    all,
    lump(
      (x, y, z) => {
        let d = 1;
        for (let i = 1; i < Z.length; i++) {
          const a = Z[i - 1],
            b = Z[i],
            dx = b[0] - a[0],
            dy = b[1] - a[1],
            t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))),
            k = (i - 1 + t) / (Z.length - 1);
          d = Math.min(
            d,
            Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) - 0.034 * (1 - 0.75 * Math.abs(k * 2 - 1)),
          );
        }
        return smax(d, Math.abs(ellip(x, y, z, R, R * 0.97, R)) - 0.014, 0.014);
      },
      [0.14, 0.31, 0.09],
      0.0085,
      { seed: 82, thumbs: 4, deep: 0.004, wide: 0.05, lump: 0.004, slow: 7 },
      [0, 0, 0.36],
    ),
    m.ivory,
    0,
    R * 0.97,
    0,
    -0.02,
    0.2,
    0,
  );
  const top = G(all, 0, R * 1.94, 0, 0, 0, 0, 'top');
  put(
    top,
    lump(
      (x, y, z) => smin(disc(x, y, z, 0.17, 0.04, 0.035), disc(x, y - 0.06, z, 0.115, 0.045, 0.035), 0.03),
      [0.2, 0.13, 0.2],
      0.012,
      { seed: 83, thumbs: 6, deep: 0.01, wide: 0.08 },
      [0, 0.03, 0],
    ),
    m.brass,
    0,
    0.0,
    0,
  );
  // the pump, on its shoulder
  const pump = G(all, -0.17, R * 1.66, 0.26, 0.75, 0.1, 0.45, 'pump');
  put(
    pump,
    roll(
      [
        [0, -0.05, 0],
        [0, 0.12, 0],
      ],
      0.02,
      { sides: 12, ends: false, bumps: 0.01 },
    ),
    m.wire,
  );
  put(
    pump,
    lump((x, y, z) => ellip(x, y, z, 0.062, 0.05, 0.062), [0.07, 0.06, 0.07], 0.009, {
      seed: 85,
      thumbs: 3,
      deep: 0.007,
      wide: 0.05,
      lump: 0.004,
    }),
    m.red,
    0,
    0.145,
    0,
  );
  // three wires up, a tin lid, a ring to carry it by
  const lid = 0.62;
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.55,
      c = Math.cos(a),
      s = Math.sin(a);
    put(
      top,
      roll(
        [
          [c * 0.13, 0.03, s * 0.13],
          [c * 0.205, 0.2, s * 0.205],
          [c * 0.205, 0.42, s * 0.205],
          [c * 0.13, lid, s * 0.13],
        ],
        0.0115,
        { sides: 9, bumps: 0.02, ends: false },
      ),
      m.wire,
    );
  }
  const n = 21; // a bottle top, with its teeth
  const crown = new T.LatheGeometry(
    [
      [0, 0.055],
      [0.12, 0.052],
      [0.165, 0.035],
      [0.185, 0],
      [0.2, -0.045],
      [0.192, -0.045],
      [0.175, 0],
      [0.155, 0.028],
      [0, 0.04],
    ].map(([x, y]) => new T.Vector2(x, y)),
    n * 8,
  );
  const A = crown.attributes.position;
  for (let i = 0; i < A.count; i++) {
    const x = A.getX(i),
      y = A.getY(i),
      z = A.getZ(i),
      r = Math.hypot(x, z),
      k = 1 + 0.06 * Math.cos(Math.atan2(z, x) * n) * Math.max(0, Math.min(1, (0.04 - y) / 0.08));
    A.setXYZ(i, r ? x * k : x, y, r ? z * k : z);
  }
  crown.computeVertexNormals();
  put(top, crown, m.tin, 0, lid, 0, 0.05, 0, 0.06, { name: 'lid', ghost: true });
  put(top, new T.TorusGeometry(0.085, 0.011, 10, 40), m.wire, 0, lid + 0.13, 0, 0, 0.5, 0);
  // the flame: a star of six points, pulled from lacquer, on the end of the fuse
  const heart = G(top, 0, 0.32, 0, 0, 0, 0, 'heart');
  put(
    top,
    roll(
      [
        [0, 0.06, 0],
        [0.035, 0.13, 0.01],
        [-0.02, 0.2, 0],
        [0, 0.29, 0],
      ],
      0.017,
      { sides: 10, bumps: 0.1, ends: false },
    ),
    m.ivory,
  );
  // a drop of lacquer, pulled to a point while it was soft
  put(
    heart,
    lump(
      (x, y, z) => {
        const t = Math.max(0, y + 0.02),
          X = x - 0.05 * Math.sin(t * 9) * t * 4,
          Z = z - 0.02 * Math.sin(t * 13);
        return smin(
          ellip(X, y, Z, 0.05, 0.062, 0.05),
          rod(X, y, Z, [0, 0, 0], [0, 0.17, 0], 0.044, 0.004),
          0.03,
        );
      },
      [0.09, 0.14, 0.08],
      0.0075,
      null,
      [0.02, 0.06, 0],
    ),
    m.glow,
    0,
    -0.03,
    0,
  );
  // round it, leaves of amber film on a bent wire, the way a flame is made for a film
  for (let i = 0; i < 3; i++) {
    const leaf = new T.PlaneGeometry(2, 1, 14, 22),
      A = leaf.attributes.position;
    for (let k = 0; k < A.count; k++) {
      const u = A.getX(k),
        t = A.getY(k) + 0.5,
        w = 0.125 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.8) * (1 - 0.35 * t),
        c = u * 1.15;
      A.setXYZ(
        k,
        Math.sin(c) * w + 0.03 * Math.sin(t * 5 + i * 2) * t,
        -0.13 + t * (0.37 + i * 0.03),
        Math.cos(c) * w * 0.9,
      );
    }
    leaf.computeVertexNormals();
    put(heart, leaf, m.film, 0, 0, 0, 0, i * 2.1 + 0.4, 0);
  }
  // and a jam jar with no bottom, to keep the wind off
  const jar = new T.LatheGeometry(
    [
      [0.135, 0.05],
      [0.17, 0.08],
      [0.178, 0.14],
      [0.178, 0.5],
      [0.165, 0.55],
      [0.14, 0.58],
    ].map(([x, y]) => new T.Vector2(x, y)),
    64,
  );
  put(top, jar, m.glass);
  // the flame stands inside all this, so what is thin and close to it throws no shadow
  all.traverse(
    (o) =>
      o.isMesh && (o.userData.spec === m.wire || o.userData.spec === m.ivory) && (o.userData.ghost = true),
  );
  return all;
}
