/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One night: a lamp for every step.
import * as T from './kit/three.min.js';
import { TAU } from './kit/shape.js';
import { V, at, join, turn, Many, sheet } from './kit/geo.js';
import { thinner } from './lighter.js';
import { Limbs, person } from './kit/life.js';
import { N, DH, HALL, half, names, U } from './well.js';

export function night({ w, r, water, skin, women, flameG, flameM, clay, cup }) {
  const spots = [];
  for (let k = 0; k < N; k++)
    for (let s = 0; s < 4; s++) {
      const a = half(k) - 0.98,
        y = -(k + 1) * DH;
      if (y < -16.4) continue;
      const q = s ? null : names().find((n) => k + 1 >= n.top && k < n.top + n.floors);
      for (let x = -Math.floor(a / 1.2) * 1.2 + 0.6; x < a; x += 1.2) {
        if ((s === 1 && Math.abs(x) < HALL + 0.6) || (q && Math.abs(x) < q.width / 2 + 0.3)) continue;
        if (s === 2 && k < 3) continue;
        const p = [
          [x, -a],
          [a, x],
          [x, a],
          [-a, x],
        ][s];
        spots.push([p[0], y, p[1]]);
      }
    }
  spots.push(...w.steps);
  // hundreds of them, all far off, so with few sides
  const flame2 = turn(
      [
        [0, 0],
        [0.026, 0.055],
        [0.009, 0.17],
        [0, 0.22],
      ],
      5,
    ),
    cup2 = turn(
      [
        [0.07, 0],
        [0.13, 0.08],
        [0, 0.045],
      ],
      6,
    ),
    lf2 = new Many(flame2, flameM, spots.length, { shadow: false, receive: false }),
    lc2 = new Many(cup2, clay, spots.length, { shadow: false });
  for (const [x, y, z] of spots) {
    lf2.put(x, y + 0.06, z);
    lc2.put(x, y, z);
  }
  const FL = w.phone ? 60 : 130,
    ff = new Many(flameG, flameM, FL, { shadow: false }),
    fc = new Many(
      join([
        cup.clone(),
        at(
          sheet(16, 2, (u, v) => {
            const q = u * TAU,
              d = 0.1 + v * 0.2 * (0.7 + 0.3 * Math.abs(Math.sin(q * 4)));
            return [Math.cos(q) * d, 0.02 + v * v * 0.05, Math.sin(q) * d];
          }),
          0,
          0,
          0,
        ),
      ]),
      new T.MeshStandardMaterial({ color: '#c8571e', roughness: 0.7, side: T.DoubleSide }),
      FL,
    ),
    float = Array.from({ length: FL }, () => ({
      x: -11.5 + r() * 21,
      z: (r() - 0.5) * 23,
      vx: 0,
      vz: 0,
      k: r() * 9,
    })),
    glowG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    pools = new Many(
      glowG,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader:
          'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 vU;void main(){float d=dot(vU,vU);gl_FragColor=vec4(vec3(.6,.2,.04)*exp(-d*5.)*max(0.,1.-d),1.);}',
      }),
      FL,
      { shadow: false },
    ),
    folk = new Limbs(w, 420, { a: 8, b: 3 }),
    fl = [0, 1, 2].map(() => new T.PointLight('#ff8a3a', 9, 9, 2)),
    sit = [
      [-7.4, 0],
      [-3.1, 1],
      [1.4, 2],
      [5.6, 0],
      [9, 1],
    ];
  thinner(w, folk, 8, 3);
  lc2.mesh.userData.noMirror = true;
  const np = w.part({
    from: 8.6,
    to: 99,
    update(dt, u, t) {
      const y = U.uLevel.value;
      ff.clear();
      fc.clear();
      pools.clear();
      for (const f of float) {
        f.vx += Math.sin(t * 0.1 + f.k) * dt * 0.05;
        f.vz += Math.cos(t * 0.13 + f.k * 2) * dt * 0.05;
        const a = half(7) - 1.8,
          m = Math.exp(-dt * 0.5);
        f.vx *= m;
        f.vz *= m;
        if (Math.abs(f.x) > a) f.vx -= Math.sign(f.x) * dt;
        if (Math.abs(f.z) > a) f.vz -= Math.sign(f.z) * dt;
        if (f.x > 9.6) f.vx -= dt * 2;
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        const h = y + 0.01 + Math.sin(t * 1.3 + f.x + f.z) * 0.012;
        ff.put(f.x, h + 0.06, f.z, 0, 0, 0, 0.8);
        fc.put(f.x, h, f.z, 0, f.k);
        pools.put(f.x, h + 0.012, f.z, 0, 0, 0, 1.9);
      }
      ff.done();
      fc.done();
      pools.done();
      if (r() < dt * 1.2) water.drop((r() - 0.5) * 20, (r() - 0.5) * 20, 0.12);
      fl.forEach((l, i) => {
        l.position.set(-3 + i * 3.4, y + 0.8, 1 - i * 3);
        l.intensity = 7 + Math.sin(t * 8 + i * 2);
      });
      folk.begin();
      for (const [i, [x, c]] of sit.entries()) {
        const q = women[c],
          z = -half(4) + 1.05,
          k = Math.sin(t * 0.7 + i * 2) * 0.5 + 0.5;
        person(folk, V(x, -10, z), Math.sin(i) * 0.25, 1, {
          size: 1,
          sit: 1,
          skin,
          top: q.top,
          legs: q.legs,
          dress: 'sari',
          lean: 0.5 + k * 0.25,
          look: Math.sin(i * 3 + t * 0.2) * 0.8,
          tilt: 0.5,
          arms: [V(x - 0.16, -9.62 + k * 0.1, z + 0.7), V(x + 0.16, -9.62 + k * 0.1, z + 0.7)],
        });
      }
      folk.end();
    },
    tap(ray) {
      const p = w.floor(ray, U.uLevel.value);
      if (!p) return;
      for (let i = 0; i < 6; i++) water.drop(p.x + (r() - 0.5) * 0.5, p.z + (r() - 0.5) * 0.5, 1.2, 0.02);
      for (const f of float) {
        const dx = f.x - p.x,
          dz = f.z - p.z,
          d = Math.hypot(dx, dz) + 0.2;
        if (d < 7) {
          f.vx += ((dx / d) * 2.2) / (1 + d);
          f.vz += ((dz / d) * 2.2) / (1 + d);
        }
      }
      return true;
    },
  });
  np.group.add(lf2.done().mesh, lc2.done().mesh, ff.mesh, fc.mesh, pools.mesh, folk.mesh, ...fl);
}
