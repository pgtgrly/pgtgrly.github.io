/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who lives on the stairs: langurs, and the women who come for water.
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';
import { V } from './kit/geo.js';
import { Limbs, person } from './kit/life.js';
import { half, stone } from './well.js';
import { langur, troop } from './langur.js';
import { thinner } from './lighter.js';

export function* folk({ w, scene, r, flights }) {
  const limbs = (w.limbs = troop(w, w.phone ? 14 : 24));
  scene.add(limbs.mesh);
  const pack = new T.Sphere(); // all of them together, so that nothing is drawn when they are out of sight
  limbs.mesh.geometry.boundingSphere = pack;
  limbs.mesh.frustumCulled = true;
  w.every((dt, u) => (limbs.mesh.visible = u < 4.1)); // they are gone once the air is thick with dust
  w.mob = Array.from({ length: w.phone ? 14 : 24 }, (_, i) => ({
    p: V(-15 - r() * 2, 0, -14 + r() * 13),
    d: V(0, 0, 1),
    ph: r() * 9,
    go: 0,
    wait: r() * 3,
    to: null,
    size: 0.82 + r() * 0.55,
    look: 0,
    i,
  }));
  w.goal = null;
  const free = (x, z) =>
      w.mob.every(
        (o) =>
          Math.hypot(o.p.x - x, o.p.z - z) > 1.25 && (!o.to || Math.hypot(o.to.x - x, o.to.z - z) > 1.25),
      ),
    spot = (gx, gz) => {
      for (let i = 0; i < 30; i++) {
        const k = 3 + Math.floor(r() * 5),
          x = gx == null ? -half(k) + 0.5 + r() * 0.5 : gx + (r() - 0.5) * 5,
          z = gz == null ? -14 + r() * 14 : gz + (r() - 0.5) * 5;
        if (Math.abs(z) < half(k) - 0.5 && (free(x, z) || i > 26)) return V(x, 0, z);
      }
      return V(-15, 0, -8);
    };
  w.part({
    from: 1.3,
    to: 2.75,
    update(dt) {
      limbs.begin();
      for (const m of w.mob) {
        m.wait -= dt;
        if (!m.to && m.wait < 0) {
          m.to = w.goal ? spot(w.goal.x, w.goal.z) : spot();
        }
        let run = 0;
        if (m.to) {
          const dx = m.to.x - m.p.x,
            dz = m.to.z - m.p.z,
            l = Math.hypot(dx, dz);
          if (l < 0.25) {
            m.to = null;
            m.wait = 1 + r() * (w.goal ? 2 : 6);
          } else {
            run = 1;
            let ax = dx / l,
              az = dz / l;
            for (const o of w.mob)
              if (o !== m) {
                const ex = m.p.x - o.p.x,
                  ez = m.p.z - o.p.z,
                  e = Math.hypot(ex, ez) + 0.01;
                if (e < 1.5) {
                  ax += (ex / e) * (1.5 - e) * 1.4;
                  az += (ez / e) * (1.5 - e) * 1.4;
                }
              }
            const al = Math.hypot(ax, az) || 1,
              k = Math.min(1, dt * 6);
            m.d.x = mix(m.d.x, ax / al, k);
            m.d.z = mix(m.d.z, az / al, k);
            const v = 3.6 * dt;
            m.p.x += m.d.x * v;
            m.p.z += m.d.z * v;
            m.ph += dt * 1.9;
          }
        }
        m.go = mix(m.go, run, Math.min(1, dt * 7));
        const gy = stone(m.p.x, m.p.z);
        if (m.p.y === 0) m.p.y = gy;
        m.vy = m.vy || 0;
        if (m.p.y > gy + 0.02) {
          m.vy -= 11 * dt;
          m.p.y = Math.max(gy, m.p.y + m.vy * dt);
          if (m.p.y === gy) m.vy = 0;
        } else {
          m.p.y = mix(m.p.y, gy, Math.min(1, dt * 13));
          m.vy = 0;
        }
        m.look = mix(m.look, m.go > 0.3 ? 0 : Math.sin(w.t * 0.5 + m.i * 2) * 0.9, Math.min(1, dt * 2));
        langur(limbs, m, m.go, w.t);
      }
      limbs.end();
      pack.setFromPoints(w.mob.map((m) => m.p));
      pack.radius += 2.5;
    },
    tap(ray) {
      const h = w.hit(flights, ray);
      if (!h) return;
      w.goal = h.point;
      for (const m of w.mob) {
        m.to = null;
        m.wait = r() * 0.7;
      }
      setTimeout(() => (w.goal = null), 6000);
      return true;
    },
  });
  const skin = new T.Color(0.2, 0.095, 0.05),
    brass = new T.Color(0.75, 0.42, 0.1),
    women = [
      { s: 0, top: new T.Color(0.62, 0.06, 0.03), legs: new T.Color(0.85, 0.3, 0.02) },
      { s: 1.7, top: new T.Color(0.05, 0.22, 0.3), legs: new T.Color(0.7, 0.05, 0.22) },
      { s: 3.6, top: new T.Color(0.7, 0.4, 0.03), legs: new T.Color(0.03, 0.3, 0.2) },
    ],
    walkers = new Limbs(w, 120);
  thinner(w, walkers, 10, 5);
  const wg = w.part({
    to: 1.75,
    update(dt, u, t) {
      walkers.begin();
      for (const q of women) {
        const x = ((t * 0.85 + q.s * 1.4) % 30) - 15;
        person(walkers, V(-x, -10, -half(4) + 0.92), -1, 0, {
          size: 1.05,
          ph: (t * 0.85) / 1.25 + q.s,
          go: 1,
          skin,
          top: q.top,
          legs: q.legs,
          dress: 'sari',
          pot: brass,
        });
      }
      walkers.end();
    },
  });
  wg.group.add(walkers.mesh);
  yield 3;
  return { skin, women };
}
