/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bang throws out little ivory asterisks.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import { V3 } from './coat.js';
import { scene } from './set.js';

function burst() {
  const arm = new T.CapsuleGeometry(0.07, 0.4, 3, 8),
    P = [],
    N = [],
    I = [];
  for (let k = 0; k < 3; k++) {
    const g = arm.clone().rotateZ((k * Math.PI) / 3),
      o = P.length / 3;
    P.push(...g.attributes.position.array);
    N.push(...g.attributes.normal.array);
    I.push(...[...g.index.array].map((i) => i + o));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  const n = 70,
    m = new T.InstancedMesh(g, new T.MeshPhysicalMaterial({ color: '#f4f0e6', roughness: 0.4 }), n),
    L = [],
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = V3();
  m.count = 0;
  m.frustumCulled = false;
  m.castShadow = true;
  return {
    mesh: m,
    go(x, y, s) {
      const R = rng((7 + performance.now()) | 0);
      L.length = 0;
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283,
          v = (3 + R() * 7) * s;
        L.push({
          p: V3(x + Math.cos(a) * s, y + Math.sin(a) * s, 0.5 + R()),
          v: V3(Math.cos(a) * v, Math.sin(a) * v + 3, (R() - 0.2) * 4),
          a: R() * 6,
          b: R() * 6,
          w: (R() - 0.5) * 14,
          s: (0.4 + R() * 0.8) * s,
        });
      }
    },
    step(dt, low) {
      if (!L.length) {
        m.count = 0;
        return;
      }
      let on = 0;
      for (const q of L) {
        q.v.y -= 11 * dt;
        q.p.addScaledVector(q.v, dt);
        q.a += q.w * dt;
        q.b += q.w * 0.7 * dt;
        if (q.p.y < low) continue;
        m.setMatrixAt(on++, M.compose(q.p, Q.setFromEuler(E.set(q.b, q.a * 0.3, q.a)), S.setScalar(q.s)));
      }
      m.count = on;
      m.instanceMatrix.needsUpdate = true;
      if (!on) L.length = 0;
    },
  };
}
export const stars = burst();
scene.add(stars.mesh);
