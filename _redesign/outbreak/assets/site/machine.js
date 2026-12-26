/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The monitor: a beige case built round the glass, with its small keys, its light and a badge.
import * as T from './kit/three.min.js';
import { box, mesh, join, at, drawn } from './kit/geo.js';
import { drawMark } from './kit/studio.js';
import { sag } from './tube.js';
import { dye, BEIGE } from './matter.js';

const RIM = { side: 0.72, over: 0.82, low: 0.17, deep: 3.5 }; // how much wider and higher the case is than the glass, how far its middle sits below
const CORNER = 9; // points round each corner

// a ring of points: a rectangle with round corners
function ring({ w, h, r, z = 0, y = 0, follow = 0 }) {
  const out = [];
  const q = Math.min(r, w / 2, h / 2);
  for (const [sx, sy, a0] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= CORNER; i++) {
      const a = ((a0 + i / CORNER) * Math.PI) / 2;
      const x = sx * (w / 2 - q) + Math.cos(a) * q;
      const v = sy * (h / 2 - q) + Math.sin(a) * q + y;
      out.push([x, v, z - follow * sag(x, v)]);
    }
  return out;
}
// skin stretched over rings, one after another; a ring marked `crease` keeps a hard edge
export function skin(rings) {
  const p = [];
  const ix = [];
  let last = -1;
  const add = (pts) => {
    const first = p.length / 3;
    for (const v of pts) p.push(...v);
    return first;
  };
  rings.forEach((spec, i) => {
    const pts = ring(spec);
    const n = pts.length;
    const here = add(pts);
    if (i)
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n;
        ix.push(last + j, here + j, last + k, last + k, here + j, here + k);
      }
    last = spec.crease ? add(pts) : here;
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

// how big the case of a glass this size is
export const caseOf = (tube) => ({ w: tube.w + RIM.side, h: tube.h + RIM.over, low: RIM.low });

export function monitor(tube, matter, face) {
  const all = new T.Group();
  const g = new T.Group();
  g.position.copy(face);
  all.add(g);
  const { w, h } = caseOf(tube);
  const y = -RIM.low;
  const open = { w: tube.w + 0.02, h: tube.h + 0.02, r: 0.2 };
  const shell = skin([
    // from the lip that holds the glass, out over the front, and away to the back
    { ...open, z: -0.05, follow: 1 },
    { ...open, z: 0.035, follow: 1 },
    { ...open, w: open.w + 0.03, h: open.h + 0.03, r: 0.21, z: 0.052, follow: 1 },
    { w: open.w + 0.22, h: open.h + 0.22, r: 0.27, z: 0.13, follow: 0.35 },
    { w: open.w + 0.27, h: open.h + 0.27, r: 0.29, z: 0.15, follow: 0.1 },
    { w: open.w + 0.33, h: open.h + 0.33, r: 0.31, z: 0.156 },
    { w: w - 0.12, h: h - 0.12, r: 0.16, z: 0.15, y },
    { w: w - 0.05, h: h - 0.05, r: 0.16, z: 0.135, y },
    { w: w - 0.012, h: h - 0.012, r: 0.16, z: 0.1, y },
    { w, h, r: 0.16, z: 0.05, y },
    { w, h, r: 0.16, z: -0.42, y, crease: true },
    { w: w - 0.05, h: h - 0.05, r: 0.15, z: -0.425, y, crease: true },
    { w: w - 0.05, h: h - 0.05, r: 0.15, z: -0.46, y, crease: true },
    { w: w - 0.01, h: h - 0.01, r: 0.2, z: -0.47, y, crease: true },
    { w: w - 0.08, h: h - 0.06, r: 0.24, z: -1.3, y },
    { w: w * 0.78, h: h * 0.76, r: 0.3, z: -RIM.deep + 0.4, y: y - 0.06 },
    { w: w * 0.74, h: h * 0.72, r: 0.3, z: -RIM.deep, y: y - 0.06 },
    { w: 0.01, h: 0.01, r: 0.005, z: -RIM.deep, y: y - 0.06 },
  ]);
  g.add(mesh(shell, matter.beige), tube.mesh);

  // the row under the glass: four small keys, the power button and its light
  const low = -tube.h / 2 - 0.36;
  const side = w / 2;
  const bits = [];
  for (let i = 0; i < 4; i++)
    bits.push(
      dye(at(box(0.2, 0.075, 0.05, 0.02), side - 2.16 + i * 0.27, low, 0.15), [0.52, 0.46, 0.36], {
        rough: 0.5,
      }),
    );
  bits.push(dye(at(box(0.36, 0.17, 0.1, 0.03), side - 0.4, low, 0.15), [0.55, 0.49, 0.38], { rough: 0.45 }));
  bits.push(
    dye(at(box(0.1, 0.035, 0.03, 0.01), side - 0.72, low, 0.155), [0.35, 1.0, 0.42], {
      rough: 0.3,
      glow: 2.2,
    }),
  );
  // slits in the top, for the heat
  const slits = Math.floor((w - 0.7) / 0.143);
  for (let i = 0; i < slits; i++)
    bits.push(
      dye(
        at(box(0.055, 0.02, 0.9, 0.008), (i - (slits - 1) / 2) * 0.143, y + h / 2 - 0.012, -1.05),
        [0.03, 0.026, 0.024],
        { rough: 1 },
      ),
    );
  g.add(mesh(join(bits), matter.paint));

  // the studio's bomb, as a small enamel badge
  const face_ = drawn(256, 256, (x) => drawMark(x, 128, 128, 250));
  const badge = mesh(
    new T.CircleGeometry(0.115, 48),
    tube.light(new T.MeshPhysicalMaterial({ map: face_, roughness: 0.25, clearcoat: 0.8 })),
    { cast: false },
  );
  badge.position.set(-side + 0.36, low, 0.17);
  const edge = mesh(
    dye(at(new T.TorusGeometry(0.118, 0.012, 10, 48), -side + 0.36, low, 0.16), [0.6, 0.55, 0.46], {
      rough: 0.25,
      metal: 0.8,
    }),
    matter.paint,
  );
  g.add(badge, edge);

  // its foot
  const bottom = face.y + y - h / 2;
  all.add(
    mesh(
      join([
        dye(
          at(new T.CylinderGeometry(0.8, 0.95, bottom - 0.16, 48), 0, (bottom + 0.16) / 2 + 0.03, -1.3),
          BEIGE.map((v) => v * 0.9),
          { rough: 0.55 },
        ),
        dye(at(box(Math.min(2.7, w * 0.8), 0.16, 2.3, 0.07, 3), 0, 0.09, -1.15), BEIGE, { rough: 0.55 }),
      ]),
      matter.paint,
    ),
  );
  return all;
}
