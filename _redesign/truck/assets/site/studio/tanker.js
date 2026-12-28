/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's truck: its own mark on the roof, a round black bomb with a cracked face, and a fuse that never goes out.
import * as T from '../kit/three.min.js';
import { at, ball, can, join, pipe, V } from '../kit/geo.js';
import { smooth as ease } from '../kit/shape.js';
import { bomb } from '../kit/studio.js';
import { calm } from '../trucks/materials.js';
import { truck } from '../trucks/truck.js';

const gloss = (color, roughness, more) =>
  new T.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, ...more });

// A double loop of marigolds tied to the posts. When the painted boards
// fold out on a phone they leave the top of the shop plank bare.
function garland(width, high) {
  const geometry = new T.IcosahedronGeometry(1, 0),
    paint = new T.MeshStandardMaterial({ roughness: 0.66, emissive: '#421505', emissiveIntensity: 0.24 }),
    chain = new T.InstancedMesh(geometry, paint, 124),
    shape = new T.Object3D(),
    shade = new T.Color();
  const gold = '#ffc01b',
    orange = '#fc6411',
    red = '#d10c20',
    green = '#279368';
  let n = 0;
  function bead(x, y, z, r, colour, angle = 0, stretch = 1) {
    shape.position.set(x, y, z);
    shape.scale.set(r, r * stretch, r);
    shape.rotation.set(0, 0, angle);
    shape.updateMatrix();
    chain.setMatrixAt(n, shape.matrix);
    chain.setColorAt(n++, shade.set(colour));
  }
  const w = width * 0.41;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 21; i++) {
      const u = i / 21,
        x = s * w * u,
        y = -0.245 * 4 * u * (1 - u) - 0.042 * (1 - u),
        c = i % 7 < 3 ? gold : i % 7 < 6 ? orange : red;
      bead(x, y, 0.018, 0.037, c, i * 1.1, 1.2);
      if (i % 3 === 1) bead(x, y - 0.045, 0.014, 0.022, green, s * (2 * u - 1), 1.9);
      bead(x, y, 0.049, 0.021, i % 2 ? red : gold, i * 1.1, 1.15);
    }
  }
  for (const i of [-1, 0, 1]) {
    const x = i * w;
    bead(x, 0, 0.036, 0.072, red);
    bead(x, -0.014, 0.081, 0.046, gold);
    bead(x, -0.105, 0.061, 0.021, gold);
    for (let k = -2; k <= 2; k++)
      bead(x + k * 0.016, -0.167, 0.045, 0.015, k % 2 ? red : orange, k * 0.18, 3.2);
  }
  chain.count = n;
  chain.position.set(0, high - 0.25, 0.077);
  chain.receiveShadow = true;
  return chain;
}

// two eyes and a zigzag that lights up when it is honked at
function face(ivory) {
  const eyes = [-1, 1].map((s) => {
    const [side, up] = [s * 0.33, 0.12];
    const e = ball(0.13, 18, 12);
    e.scale(1, 1.5, 0.45);
    e.rotateY(side);
    return e.translate(
      Math.sin(side) * 0.97 * Math.cos(up),
      Math.sin(up),
      Math.cos(side) * 0.97 * Math.cos(up),
    );
  });
  const zig = [
    [-0.34, -0.26],
    [-0.2, -0.4],
    [-0.07, -0.24],
    [0.07, -0.42],
    [0.2, -0.24],
    [0.34, -0.38],
  ].map(([x, y]) => V(x, y, Math.sqrt(1 - x * x - y * y) + 0.004));
  const over = (p, q) => [p, p.clone().lerp(q, 0.5).setLength(1.006), q];
  const mouth = ivory.clone();
  mouth.emissive = new T.Color('#ff5a1f');
  mouth.emissiveIntensity = 0;
  return [
    new T.Mesh(join(eyes), ivory),
    new T.Mesh(join(zig.slice(1).map((p, i) => pipe(over(zig[i], p), 0.03, 7, 6))), mouth),
  ];
}

function mark() {
  const black = gloss('#0b0b0e', 0.16, {
    clearcoatRoughness: 0.05,
    onBeforeCompile: calm,
    customProgramCacheKey: () => 'black',
  });
  const ivory = gloss('#f4f0e6', 0.3);
  const shape = bomb({ fine: 1.5 });
  const g = new T.Group();
  for (const [part, m] of [
    ['body', black],
    ['cap', black],
    ['fuse', ivory],
    ['star', ivory],
    ['crack', ivory],
  ]) {
    const o = new T.Mesh(shape[part], m);
    o.castShadow = true;
    if (part === 'crack') {
      o.rotation.set(-0.25, -0.62, 0);
      o.scale.setScalar(1.002);
    }
    g.add(o);
  }
  const [eyes, mouth] = face(ivory);
  g.add(eyes, mouth);
  return { g, ivory, mouth: mouth.material, end: shape.end.clone() };
}

/* w: how wide; h: the whole height of it, of which the boards are the lower part. userData.roof says where things can stand */
export function tanker(w, h, px) {
  const tall = h > w;
  const board = h * (tall ? 0.8 : 0.74);
  const g = truck('studio', w, board, px, 2);
  if (board > w * 0.8) {
    const chain = garland(w, g.userData.y0 + board);
    g.userData.chain = chain;
    g.add(chain);
  }
  const top = 1.5 + board;
  const R = w * (tall ? 0.22 : 0.16); // the bomb's
  const mid = top + R * 0.96 + w * (tall ? 0.075 : 0.06);
  const m = mark();
  m.g.position.set(0, mid, -R * 1.02);
  m.g.scale.setScalar(R);
  const disc = (r, deep, z, mat) => {
    const o = new T.Mesh(at(can(R * r, R * r, deep, 60), 0, 0, z, Math.PI / 2), mat);
    o.position.set(0, mid, -R * 1.5);
    o.castShadow = o.receiveShadow = true;
    return o;
  };
  g.add(disc(1.42, 0.06, 0, m.ivory), disc(1.26, 0.07, 0.01, gloss('#ff4a12', 0.24)), m.g);
  const tip = V();
  Object.assign(g.userData, {
    roof: top,
    bomb: {
      R,
      group: m.g,
      // k: how far it has got into something strange, 0 to 1, or null
      tick(t, k, dark, size = 1) {
        m.g.scale.setScalar(Math.max(0.001, R * size * (1 + 0.012 * Math.sin(t * 6))));
        m.mouth.emissiveIntensity = k === null ? dark * 1.5 : 3 * ease(0, 0.1, k) * (1 - ease(0.8, 1, k));
      },
      // where the fuse burns
      get tip() {
        return tip.copy(m.end).applyMatrix4(m.g.matrixWorld);
      },
    },
  });
  return g;
}
