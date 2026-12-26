/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the water: fish, a turtle, light.
import * as T from './kit/three.min.js';
import { stuff } from './kit/look.js';
import { mix } from './kit/shape.js';
import { V, at, ball, mesh, face } from './kit/geo.js';
import { motes, beam } from './kit/nature.js';
import { Limbs, Flock, Fish } from './kit/life.js';
import { stone } from './well.js';
import { X, BLACK } from './inks.js';

export function* under({ w, look, r, D }) {
  const fish = new Fish(w, 160, {
      long: 0.62,
      tall: 0.34,
      thick: 0.19,
      top: '#5d6a35',
      belly: '#d9c48c',
      tail: 0.2,
      fin: 0.12,
      metal: 0.15,
      pattern: 'c=mix(c,vec3(.75,.32,.05),smoothstep(.55,.7,sin(vF.z*9.+vI.r*20.)*.5+.5)*.35*step(vI.w,.5));',
    }),
    shoal = new Flock(w.phone ? 60 : 120, {
      mid: [-1, -12.4, -7.4],
      spread: 6,
      speed: 1.4,
      room: 0.6,
      ring: 3,
      high: 1.5,
      turn: 1.1,
    }),
    silt = motes(w, {
      n: Math.round(700 * D),
      box: [18, 10, 18],
      size: [0.006, 0.022],
      fall: [0.05, 0.02, 0.03],
      drift: 0.7,
      color: [0.4, 0.75, 0.45],
      alpha: 0.4,
      near: 0.6,
    }),
    tl = new Limbs(w, 60, { rough: 0.5 }),
    shell = mesh(
      at(ball(1, 28, 18), 0, 0, 0, 0, 0, 0, [0.52, 0.24, 0.64]),
      stuff(
        look.tile({
          size: 256,
          bump: 0.5,
          height: 'vec3 k=cells(p,5.);h=-.03*smoothstep(.12,.0,k.x)+.01*k.z;id=k;',
          colour:
            'c=mix(vec3(.11,.1,.035),vec3(.24,.2,.07),id.z);c=mix(c,vec3(.03,.03,.015),smoothstep(.1,.0,id.x));rough=.45;',
        }),
        { scale: 0.8, local: true, key: 'shell' },
      ),
    ),
    olive = new T.Color(0.17, 0.19, 0.07),
    pale = new T.Color(0.5, 0.45, 0.2),
    TP = V(),
    TD = V();
  const shafts = [];
  for (let i = 0; i < 9; i++) {
    const b = beam(w, {
      from: 0.2 + r() * 0.4,
      to: 0.7 + r(),
      length: 15,
      color: [0.42, 0.9, 0.5],
      power: 0.05 + r() * 0.06,
    });
    b.position.set((r() - 0.6) * 15, -7.6, -2 - r() * 11);
    b.rotation.set(0.22, 0, 0.12 + r() * 0.1);
    b.material.fragmentShader = b.material.fragmentShader.replace(
      'vU.y*vU.y',
      'vU.y*vU.y*smoothstep(1.,.8,vU.y)',
    );
    shafts.push(b);
  }
  const up = w.part({
    from: 7.42,
    to: 8.6,
    update(dt, u, t) {
      fish.begin();
      shoal.update(dt, t);
      for (const b of shoal.all) {
        if (b.p.y > -9.6) b.v.y -= dt * 3;
        const g = stone(b.p.x, b.p.z) + 0.5;
        if (b.p.y < g) {
          b.p.y = mix(b.p.y, g, 0.1);
          b.v.x -= b.p.x * dt * 0.4;
          b.v.z -= b.p.z * dt * 0.4;
        }
        fish.add(
          b.p,
          b.v.x,
          b.v.y * 0.5,
          b.v.z,
          0.7 + b.sp * 0.7,
          b.ph * 3,
          0.8 + b.sp * 0.2,
          0.85,
          0.75 + (b.i % 5) * 0.1,
        );
      }
      fish.end();
      const a = t * 0.13;
      TP.set(1.4 + Math.cos(a) * 2.2, -12.3 + Math.sin(a * 2.3) * 0.5, -4.4 + Math.sin(a) * 1.8);
      TD.set(-Math.sin(a), Math.cos(a * 2.3) * 0.25, Math.cos(a)).normalize();
      shell.position.copy(TP);
      face(shell.quaternion, TD.x, TD.y, TD.z);
      tl.begin();
      const f = (x, y, z) => V(x, y, z).applyQuaternion(shell.quaternion).add(TP),
        s = t * 2;
      tl.add(f(0, 0.02, 0.5), f(0, 0.1, 0.86), 0.1, 0.13, olive, 0.3);
      for (const e of [-1, 1]) {
        tl.add(f(e * 0.09, 0.15, 0.93), f(e * 0.09, 0.15, 0.93), 0.025, 0.025, BLACK, 1);
        const q = Math.sin(s) * 0.5;
        let o = f(e * 0.4, 0, 0.34);
        for (const [d, wd] of [
          [0.3, 0.1],
          [0.6, 0.075],
          [0.86, 0.03],
        ]) {
          const n = f(e * (0.4 + d * Math.cos(q * d)), Math.sin(q * d * 1.4) * d * 0.8, 0.34 - d * d * 0.45);
          tl.add(o, n, wd * 1.15, wd, olive, 0.3);
          o = n;
        }
        tl.add(
          f(e * 0.3, 0, -0.42),
          f(e * 0.5, -0.05, -0.72 + Math.sin(s + e) * 0.08),
          0.085,
          0.04,
          olive,
          0.3,
        );
      }
      tl.add(f(0, -0.1, 0.3), f(0, -0.1, -0.3), 0.3, 0.26, pale, 0.2);
      tl.end();
      for (const [i, b] of shafts.entries())
        b.userData.u.uP.value = 0.05 + 0.05 * Math.sin(t * 0.6 + i * 2) ** 2;
    },
    tap(ray) {
      shoal.scare(0, 0, 0, 0);
      for (const b of shoal.all) {
        const d = ray.distanceToPoint(b.p);
        if (d < 3) {
          b.v.addScaledVector(X.copy(b.p).sub(ray.origin).normalize(), 5);
        }
      }
      return true;
    },
  });
  up.group.add(fish.mesh, silt, tl.mesh, shell, ...shafts);
  yield 8;
}
