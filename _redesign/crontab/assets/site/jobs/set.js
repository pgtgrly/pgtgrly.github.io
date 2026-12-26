/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's stage: a floor (on a phone a trestle above it as well), rails, the bomb on its cart, and a windlass on wheels.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { V, at, ball, box, can, join, ring, mesh } from '../kit/geo.js';
import { bomb, BRAND } from '../kit/studio.js';
import { rooms } from '../clock/rooms.js';
import { gold, W0 } from '../clock/stuffs.js';
import { r, tall } from '../clock/page.js';
import { scene } from '../clock/workshop.js';
import { TIN, tin, metal } from '../crew/tin.js';
import { pt, prop, puff, spark } from './props.js';

export const R = rooms[1];
// fizz, rack: where the penguin and his letters stand; k, fs: their size; ty: how high the rails are; bomb, S: where it stops, how big it is;
// from: where the train comes from; botch, fetch: where those two stand; winch: where the windlass stops; sign: x, y and size of an app's picture
export const AT = tall
  ? {
      fizz: -1.12,
      rack: 0.42,
      k: 1.14,
      fs: 1,
      ty: 1.62,
      bomb: 0.02,
      S: 0.35,
      from: 2.6,
      botch: 0.86,
      fetch: -1.02,
      fetchZ: -0.7,
      winch: 0.35,
      sign: [0, 0.86, 1.26],
    }
  : {
      fizz: -2.17,
      rack: -0.74,
      k: 1.18,
      fs: 1,
      ty: 0,
      bomb: 1.4,
      S: 0.38,
      from: 3.4,
      botch: 0.86,
      fetch: 0.64,
      fetchZ: -0.42,
      winch: 1.12,
      sign: [-0.75, 1.06, 1.5],
    };
export const Z = -0.78; // the middle of the rails
export const floor = R.y - R.h / 2;

const x0 = tall ? -R.w / 2 : AT.bomb - 0.62;
const x1 = R.w / 2;
const mid = (x0 + x1) / 2;
const long = x1 - x0;
const ties = Math.round(long / 0.27);
prop(
  R,
  join([
    ...[-0.2, 0.2].map((z) =>
      pt(at(box(long, 0.05, 0.06, 0.015), mid, AT.ty + 0.12, Z + z), '#d8a548', 0.3, 1),
    ),
    ...Array.from({ length: ties }, (_, i) =>
      pt(at(box(0.1, 0.05, 0.62, 0.015), x0 + ((i + 0.5) * long) / ties, AT.ty + 0.07, Z), '#5d3617'),
    ),
    ...(tall
      ? [
          pt(at(box(long, 0.12, 0.74, 0.02), mid, AT.ty - 0.02, Z), '#7a4a22'),
          pt(at(box(long, 0.05, 0.05, 0.01), mid, AT.ty + 0.02, Z + 0.38), '#a3231a', 0.4),
          ...[-1, 1].flatMap((s) => [
            pt(at(box(0.12, AT.ty, 0.12, 0.02), s * 1.54, AT.ty / 2, Z - 0.3), '#5d3617'),
            pt(at(box(0.09, 0.62, 0.09, 0.02), s * 1.36, AT.ty - 0.26, Z - 0.3, 0, 0, s * 0.75), '#5d3617'),
          ]),
        ]
      : [pt(at(box(0.1, 0.2, 0.5, 0.03), x0 + 0.03, 0.14, Z), '#a3231a', 0.4)]),
  ]),
);
const wheels = (wide) =>
  [-1, 1].flatMap((s) =>
    [-1, 1].map((z) =>
      pt(at(can(0.1, 0.1, 0.05, 20), s * wide * 0.32, 0.2, z * 0.2, Math.PI / 2), BRAND.rust, 0.4),
    ),
  );

/* the bomb, black japanned, with a face */
const made = bomb({ fine: 0.9 });
const black = new T.MeshPhysicalMaterial({
  color: '#0b0b0e',
  roughness: 0.28,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
});
export const body = new T.Group();
export const star = mesh(
  made.star,
  new T.MeshStandardMaterial({ color: BRAND.ivory, emissive: '#ffe2b0', emissiveIntensity: 1.6 }),
);
const eye = (s) =>
  join([
    pt(at(ball(0.13, 18, 12), s * 0.27 - 0.1, 0.18, 0.92, 0, 0, 0, [0.8, 1.15, 0.5]), BRAND.ivory, 0.3),
    pt(at(ball(0.055, 12, 8), s * 0.27 - 0.08, 0.17, 0.985), '#111215', 0.2),
  ]);
body.add(
  mesh(made.body, black),
  mesh(made.cap, new T.MeshPhysicalMaterial({ color: '#1a1b20', roughness: 0.4, metalness: 0.5 })),
  mesh(made.fuse, new T.MeshStandardMaterial({ color: '#c9a477', roughness: 0.95 })),
  mesh(made.crack, new T.MeshStandardMaterial({ color: BRAND.ivory, roughness: 0.5 })),
  star,
  mesh(join([eye(-1), eye(1)]), TIN),
);
export const charge = new T.Group();
charge.scale.setScalar(AT.S);
charge.add(body);
export const cart = mesh(
  join([pt(at(box(0.62, 0.1, 0.5, 0.03), 0, 0.27, 0), BRAND.ivory, 0.4), ...wheels(0.62)]),
  W0,
);

/* the windlass: a drum between two posts, and a crank he can turn */
export const winch = new T.Group();
winch.add(
  mesh(
    join([
      tin(at(box(0.66, 0.1, 0.5, 0.03), 0, 0.27, 0), 'dark'),
      ...wheels(0.66),
      ...[-1, 1].map((s) => tin(at(box(0.1, 0.52, 0.06, 0.02), 0, 0.56, s * 0.19), 'red')),
    ]),
    TIN,
  ),
);
export const drum = new T.Group();
drum.position.set(0, 0.72, 0);
drum.add(
  mesh(
    join([
      tin(at(can(0.12, 0.12, 0.3, 26), 0, 0, 0, Math.PI / 2), 'cream', 0.6),
      ...[-0.09, -0.03, 0.03, 0.09].map((z) => metal(at(ring(0.124, 0.014, 26, 6), 0, 0, z), 'brass')),
      ...[-0.16, 0.16].map((z) => metal(at(can(0.17, 0.17, 0.02, 28), 0, 0, z, Math.PI / 2), 'brass')),
      metal(at(can(0.022, 0.022, 0.62, 10), 0, 0, 0.05, Math.PI / 2)),
      metal(at(box(0.05, 0.24, 0.025, 0.01), 0, 0.1, 0.35)),
      tin(at(can(0.03, 0.03, 0.14, 14), 0, 0.2, 0.42, Math.PI / 2), 'red'),
    ]),
    TIN,
  ),
);
winch.add(drum);
R.g.add(charge, cart, winch);

/* what is left of it afterwards */
const shell = new T.MeshPhysicalMaterial({
  color: '#0b0b0e',
  roughness: 0.3,
  side: T.DoubleSide,
  clearcoat: 1,
});
const shards = Array.from({ length: 9 }, (_, i) => {
  const third = Math.PI / 3;
  const k = mesh(
    new T.SphereGeometry(AT.S, 6, 5, (i % 3) * 2 * third, 2 * third, Math.floor(i / 3) * third, third),
    shell,
  );
  k.visible = false;
  scene.add(k);
  return { k, v: V(), w: V() };
});
export function burst() {
  const c = V(R.x + charge.position.x, floor + charge.position.y, charge.position.z);
  for (const s of shards) {
    const a = r() * TAU;
    s.k.position.copy(c);
    s.v.set(Math.cos(a) * (1.5 + r() * 2.5), 2 + r() * 3.4, 2.4 + r() * 3.2);
    s.w.set(r() * 9 - 4, r() * 9 - 4, 0);
    s.k.visible = true;
  }
  const any = () => {
    const a = r() * TAU;
    const z = r() * 2 - 1;
    const k = Math.sqrt(1 - z * z);
    return [Math.cos(a) * k, z, Math.abs(Math.sin(a) * k)];
  };
  for (let i = 0; i < 70; i++) {
    const [x, y, z] = any();
    const v = 1.2 + r() * 5;
    const hue = i % 3 ? [0.9 + r() * 0.2, 0.85, 0.76] : [1.25, 0.3, 0.05];
    puff.add(
      c.x,
      c.y,
      c.z + 0.2,
      x * v,
      y * v + 0.6,
      z * v * 1.1,
      1.1 + r() * 1.7,
      0.16 + r() * 0.34,
      ...hue,
    );
  }
  for (let i = 0; i < 150; i++) {
    const [x, y, z] = any();
    const v = 3 + r() * 9;
    spark.add(c.x, c.y, c.z, x * v, y * v + 2, z * v, 0.5 + r() * 0.9, 0.02, 9, 4, 1);
  }
}
export function fall(dt) {
  for (const { k, v, w } of shards) {
    if (!k.visible) continue;
    v.y -= 9 * dt;
    k.position.addScaledVector(v, dt);
    k.rotation.x += w.x * dt;
    k.rotation.y += w.y * dt;
    k.visible = k.position.y > -8;
  }
}
// the fuse throws sparks while it burns
export function fizzle(n) {
  for (let i = 0; i < n; i++)
    spark.add(
      R.x + charge.position.x + made.end.x * AT.S,
      floor + charge.position.y + made.end.y * AT.S,
      Z + 0.03,
      (r() - 0.5) * 1.8,
      r() * 1.8,
      r() * 1.2,
      0.2 + r() * 0.25,
      0.014,
      8,
      4,
      1.2,
    );
}
export const ropes = [0, 1, 2].map(() => {
  const k = mesh(can(0.013, 0.013, 1, 8), gold);
  R.g.add(k);
  return k;
});
