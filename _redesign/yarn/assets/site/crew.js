/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, crocheted: Botch the robot and Fetch the dog. They face +z and stand on y = 0, like everything in toys.js
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { V, at, ball, mesh, pipe } from './kit/geo.js';
import { Knit, Strand } from './wool.js';
import { Thing, round, egg } from './make.js';
import { eye, fine, limb, lin, soft } from './toys.js';

const NIGHT = lin('#1c2740'),
  CREAM = lin('#f6e8cf'),
  POST = lin('#ef6a26'), // the orange of the studio
  RUST = lin('#a83c17'),
  TEAL = lin('#1f8a8c'),
  SUN = lin('#ffc23a');

// a soft box: a ball pulled out to its corners. face: where the dark glass is, as [half width, low, high]
const block = (h, on, [x, y, z], colour, face, w = 0.33) => {
  const K = new Knit({ kind: 'crochet', ...soft }),
    P = 3.6;
  h.add(
    K,
    round(
      K,
      (t) => {
        const v = 2 * t - 1;
        return [(1 - Math.abs(v) ** P) ** (1 / P) * 0.985 + 0.015, v * y];
      },
      {
        w,
        c: w * 0.86,
        warp: (o) => {
          const l = Math.hypot(o.x, o.z) || 1,
            s = (Math.abs(o.x / l) ** P + Math.abs(o.z / l) ** P) ** (-1 / P);
          o.x *= s * x;
          o.z *= s * z;
          return o;
        },
        colour: (t, a, j, o, n) =>
          face && n.z > 0.35 && Math.abs(o.x) < face[0] && o.y > face[1] && o.y < face[2]
            ? NIGHT
            : colour(o, n),
      },
    ),
    on,
  );
  return K;
};
const lump = (h, on, rx, ry, p, colour, o = {}, k = fine) => {
  const K = new Knit({ kind: 'crochet', ...k });
  h.add(K, round(K, egg(rx, ry), { w: 0.26, c: 0.22, colour: () => colour, ...o }), on);
  K.g.position.copy(p);
  return K.g;
};
const arm = (h, on, r, len, p, c, tip, w = 0.26) => {
  const [K, core] = limb(r, len, c, tip, w),
    g = new T.Group();
  h.add(K, core, g);
  g.position.copy(p);
  on.add(g);
  return g;
};
const bit = (g, c) => mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.8 }));

function robot(h) {
  const g = new T.Group(),
    body = new T.Group(),
    head = new T.Group();
  h.g.add(g);
  g.add(body);
  const box = block(h, body, [0.95, 0.72, 0.72], (o, n) =>
    n.z > 0.3 && o.x ** 2 + (o.y + 0.02) ** 2 < 0.24 ? CREAM : POST,
  );
  box.g.position.y = 1.3;
  for (const s of [-1, 1]) arm(h, g, 0.27, 0.8, V(s * 0.48, 0.82, 0), POST, RUST).rotation.x = -0.12;
  const arms = [-1, 1].map((s) => arm(h, body, 0.24, 1.35, V(s * 0.95, 1.72, 0.05), POST, CREAM));
  body.add(head);
  head.position.y = 2.95;
  block(h, head, [1.42, 1.02, 0.92], () => POST, [1.12, -0.62, 0.62], 0.25);
  for (const s of [-1, 1]) {
    lump(h, head, 0.3, 0.36, V(s * 1.5, 0, 0), RUST);
    head.add(eye(0.34, V(s * 0.48, 0.02, 1.13), V(0, 0, 1), '#fff0c4', '#1c2740'));
  }
  // an aerial that was bent once
  head.add(bit(pipe([V(0.1, 0.9, 0), V(0.14, 1.35, 0), V(0.42, 1.62, 0)], 0.05, 6, 12), '#5a4636'));
  lump(h, head, 0.2, 0.2, V(0.5, 1.7, 0), SUN);
  return { g, body, head, arms };
}
function dog(h) {
  const g = new T.Group(),
    body = new T.Group(),
    head = new T.Group();
  h.g.add(g);
  g.add(body);
  lump(h, body, 0.92, 0.72, V(0, 0.72, -0.42), TEAL, { w: 0.32, c: 0.28 }, soft);
  lump(h, body, 0.72, 1.02, V(0, 1.12, 0.08), CREAM, { w: 0.32, c: 0.28 }, soft);
  for (const s of [-1, 1]) {
    arm(h, g, 0.23, 1.25, V(s * 0.4, 1.3, 0.52), CREAM, TEAL).rotation.x = -0.08;
    lump(h, g, 0.27, 0.2, V(s * 0.86, 0.18, 0.28), TEAL);
  }
  const K = new Knit({ kind: 'crochet', ...fine }); // the collar
  h.add(K, round(K, egg(0.68, 0.2), { w: 0.26, c: 0.2, colour: () => POST }), body);
  K.g.position.set(0, 1.92, 0.14);
  body.add(eye(0.17, V(0, 1.72, 0.86), V(0, -0.1, 1), '#ffc23a', '#a83c17', 2));
  body.add(head);
  head.position.set(0, 2.72, 0.2);
  block(h, head, [1.12, 0.86, 0.82], () => CREAM, [0.86, -0.16, 0.6], 0.24);
  for (const s of [-1, 1]) head.add(eye(0.27, V(s * 0.38, 0.22, 1.02), V(0, 0, 1), '#c4fff0', '#1c2740'));
  lump(h, head, 0.46, 0.31, V(0, -0.38, 1.02), CREAM);
  const nose = bit(at(ball(1, 14, 10), 0, 0, 0, 0, 0, 0, [0.21, 0.15, 0.14]), '#1c2740');
  nose.position.set(0, -0.2, 1.44);
  head.add(nose);
  const ears = [-1, 1].map((s) => {
    const [L, core] = limb(0.36, 1.2, TEAL, TEAL, 0.26),
      e = new T.Group();
    h.add(L, core, e);
    e.scale.set(0.62, 1, 1);
    e.position.set(s * 1.16, 0.68, 0);
    head.add(e);
    return e;
  });
  const tail = new Strand(18, 0.17, { sides: 8, colour: (t) => (t > 0.78 ? CREAM : TEAL) }),
    line = new Float32Array(19 * 3);
  body.add(tail.mesh);
  return { g, body, head, ears, tail, line };
}

// both of them, as one thing to put down. S: what they are up to. hat goes on Botch's head
export function crew() {
  const h = new Thing(),
    b = robot(h),
    d = dog(h);
  b.g.position.x = -1.35;
  d.g.position.set(1.75, 0, 0.5);
  d.g.rotation.y = -0.2;
  h.S = { hop: 0, flap: 0, turn: 0, wave: 0 };
  h.head = b.head;
  h.pose = (t) => {
    const { hop, flap, turn, squash = 0 } = h.S,
      up = Math.sin(t * 21) * 0.4 * flap;
    b.g.position.y = hop;
    b.body.rotation.set(-0.12, 0.12 * Math.sin(t * 0.63) + turn, 0.035 * Math.sin(t * 1.7));
    b.body.scale.y = 1 + 0.012 * Math.sin(t * 2.6) - clamp(-squash);
    // they look up at whoever is holding the blanket
    b.head.rotation.set(-0.5, 0.1 * Math.sin(t * 0.8), 0.06 * Math.sin(t * 1.1));
    b.arms[0].rotation.z = -2.55 - 0.25 * Math.sin(t * 5.2) + up; // he always waves
    b.arms[1].rotation.z = 0.42 + flap * 2 + up;
    // the dog lands a moment after the robot, and higher
    d.g.position.y = hop * 1.25;
    d.body.rotation.x = -0.1;
    d.head.rotation.set(-0.5, 0.25 * Math.sin(t * 0.47) + turn, 0.22 * Math.sin(t * 0.55) ** 3);
    d.ears.forEach((e, i) => (e.rotation.z = (i ? 1 : -1) * (0.1 + 0.9 * clamp(hop) + Math.abs(up))));
    const wag = Math.sin(t * (6 + 10 * flap)) * 0.5;
    for (let i = 0; i < 19; i++) {
      const u = i / 18;
      d.line.set([wag * u * u * 1.6, 0.62 + 1.5 * u ** 1.5, -1.05 - 1.1 * Math.sin(u * 1.5)], i * 3);
    }
    d.tail.lay(d.line, (u) => 0.17 * (u > 0.9 ? Math.sqrt(Math.max(0.04, 1 - ((u - 0.9) / 0.1) ** 2)) : 1));
  };
  h.pose(0);
  return h;
}
