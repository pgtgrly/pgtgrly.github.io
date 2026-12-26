/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What was in the bomb: three hundred and forty marigolds.
import * as T from '../kit/three.min.js';
import { join, paint, V } from '../kit/geo.js';
import { rng, TAU } from '../kit/shape.js';
import { roadY } from '../land/shape.js';
import { plainShadow } from '../land/spare.js';
import { solidM } from '../trucks/materials.js';
import { bloom } from '../view/bloom.js';

const MANY = 340;
const COLOURS = ['#ff7a08', '#ffb20a', '#ff960c', '#ffc61c', '#f6500a'];

export function marigolds(w) {
  const shape = bloom(true);
  const ball = new T.SphereGeometry(1.2, 7, 4);
  const mesh = new T.InstancedMesh(join([shape, paint(ball, '#ffffff')]), solidM, MANY);
  plainShadow(mesh, shape.index.count, ball.index.count);
  mesh.count = 0;
  mesh.frustumCulled = false;
  for (let i = 0; i < MANY; i++) mesh.setColorAt(i, new T.Color(COLOURS[i % COLOURS.length]));
  w.scene.add(mesh);
  const r = rng(9);
  const [m, q, e, size] = [new T.Matrix4(), new T.Quaternion(), new T.Euler(), V()];
  let flying = [];
  return {
    // from: where it goes off, in the world. They keep some of the truck's speed
    burst(from) {
      flying = Array.from({ length: MANY }, () => {
        const a = r() * TAU;
        const up = r() * 1.7 - 0.7;
        const out = Math.sqrt(Math.max(0.05, 1 - up * up));
        const v = 1.5 + r() * 6.5;
        return {
          p: V(Math.cos(a) * out, up, Math.sin(a) * out)
            .multiplyScalar(0.6)
            .add(from),
          v: V(Math.cos(a) * out * v, up * v + 2.6, Math.sin(a) * out * v * 0.8 - 14.6),
          a: r() * 6,
          spin: r() * 9 - 4.5,
          size: 0.05 + r() * 0.055,
          left: 5 + r() * 2.5,
        };
      });
    },
    tick(dt) {
      if (!flying.length) return;
      for (const f of flying) {
        f.left -= dt;
        f.v.y -= 5.2 * dt;
        f.v.x *= 1 - 0.5 * dt;
        f.p.addScaledVector(f.v, dt);
        f.a += f.spin * dt;
        const ground = roadY(-f.p.z) + 0.07;
        if (f.p.z > w.cam.position.z - 1.7) f.left = 0; // gone past you
        if (f.p.y < ground) {
          f.p.y = ground;
          f.v.set(0, 0, -0.6);
          f.spin = 0;
        }
      }
      flying = flying.filter((f) => f.left > 0);
      mesh.count = 0;
      for (const f of flying)
        mesh.setMatrixAt(
          mesh.count++,
          m.compose(
            f.p,
            q.setFromEuler(e.set(f.a, f.a * 1.7, 0)),
            size.setScalar(f.size * Math.min(1, f.left * 2)),
          ),
        );
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
