/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s bombs. They bounce, then go off in festival colour.
import * as T from './kit/three.min.js';
import { TAU } from './kit/shape.js';
import { V, Many } from './kit/geo.js';
import { Sparks } from './kit/nature.js';
import { bomb, BRAND } from './kit/studio.js';
import { R, stone, U } from './well.js';
import { X } from './inks.js';
import { apps } from './apps.js';
import { spelling } from './words.js';

export function* bombs({ w, r, water }) {
  let words = !!spelling(apps.app).before;
  const bm = bomb({ fine: 0.8 }),
    RB = 0.74,
    tiles = [],
    parts = [
      [
        bm.body,
        new T.MeshPhysicalMaterial({
          color: '#0b0b0d',
          roughness: 0.32,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
        }),
      ],
      [bm.cap, new T.MeshPhysicalMaterial({ color: '#17181c', roughness: 0.4, metalness: 0.4 })],
      [bm.fuse, new T.MeshStandardMaterial({ color: '#c9a477', roughness: 0.95 })],
      [
        bm.crack,
        new T.MeshStandardMaterial({
          color: BRAND.ivory,
          roughness: 0.6,
          emissive: '#ff5a1f',
          emissiveIntensity: 0.6,
        }),
      ],
      [
        bm.star,
        new T.MeshStandardMaterial({ color: BRAND.ivory, emissive: '#ffd9a0', emissiveIntensity: 3 }),
      ],
    ].map(([g, m]) => new Many(g, m, 14));
  const puff = new Sparks(w, 500, { glow: false, gravity: -1.5, drag: 2.5, soft: 0.9 }),
    gulal = new Sparks(w, w.phone ? 2600 : 6000, { glow: false, gravity: -0.55, drag: 1.9, soft: 1 }),
    fizz = new Sparks(w, 900, { gravity: -4, drag: 1, soft: 0.8 }),
    HUES = [
      [1, 0.22, 0.03],
      [0.95, 0.03, 0.28],
      [1, 0.62, 0.02],
      [0.12, 0.55, 0.16],
      [0.05, 0.3, 0.75],
      [0.5, 0.05, 0.6],
    ],
    live = [];
  {
    const m = gulal.mesh.material;
    m.vertexShader = m.vertexShader.replace('s=aC.w*(1.-k*k)', 's=aC.w*(.35+2.1*sqrt(k))');
    m.fragmentShader = m.fragmentShader.replace('min(1.,vC.a*2.)', 'vC.a*vC.a*.62');
  }
  apps.on(({ app }) => {
    words = !!spelling(app).before;
    live.length = 0;
    w.tossed = 0;
  });
  let hue = 0;
  const toss = (x, y, z, vx, vy, vz) => {
      if (live.length >= 14) return;
      live.push({
        p: V(x, y, z),
        v: V(vx, vy, vz),
        q: new T.Quaternion(),
        s: V(r() - 0.5, r() - 0.5, r() - 0.5),
        hits: 0,
        t: 0,
        c: HUES[hue++ % HUES.length],
      });
    },
    turnQ = new T.Quaternion(),
    SM = new T.Matrix4(),
    one = V(1, 1, 1).multiplyScalar(RB);
  const burst = (b) => {
    const { p, c } = b,
      n = w.phone ? 260 : 560;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        z = r() * 1.3 - 0.3,
        k = Math.sqrt(Math.max(0, 1 - z * z)),
        v = (2 + r() * 7.5) * (i % 3 ? 1 : 0.45),
        l = 0.75 + r() * 0.5;
      gulal.add(
        p.x,
        p.y + 0.1,
        p.z,
        Math.cos(a) * k * v,
        z * v + 1.4,
        Math.sin(a) * k * v,
        2.6 + r() * 3.4,
        0.12 + r() * r() * 0.75,
        c[0] * l + 0.03,
        c[1] * l + 0.02,
        c[2] * l + 0.02,
      );
    }
    for (let i = 0; i < 40; i++) {
      const a = r() * TAU,
        v = 4 + r() * 9;
      fizz.add(p.x, p.y, p.z, Math.cos(a) * v, r() * 9, Math.sin(a) * v, 0.5 + r() * 0.5, 0.05, 5, 2.6, 1);
    }
    w.shake = Math.min(1, w.shake + 0.55);
    {
      const i = (w.dyed = ((w.dyed ?? -1) + 1) % 8);
      U.uDye.value[i].set(p.x, p.y + 0.4, p.z, 2.6 + r() * 1.6);
      U.uDyeC.value[i].set(c[0] * 0.8 + 0.02, c[1] * 0.8 + 0.02, c[2] * 0.8 + 0.02, 1);
    }
    w.flock.scare(p.x, p.y, p.z, 14);
    for (const g of tiles) {
      const d = Math.hypot(g.position.x - p.x, g.position.y - p.y, g.position.z - p.z);
      if (d < 9) {
        const k = 1 - d / 9;
        g.roll += (r() - 0.5) * 5 * k;
        g.tip -= 3.4 * k;
        g.hop += 3 * k;
        if (k > 0.3) {
          g.face.color.setRGB(c[0] * 0.8, c[1] * 0.8, c[2] * 0.8);
          g.dye = 1;
        }
      }
    }
  };
  const bp = w.part({
    from: 6.45,
    to: 7.42,
    update(dt) {
      if (!words) {
        bp.group.visible = false;
        return;
      }
      w.tossed = (w.tossed || 0) - dt;
      if (w.tossed < 0) {
        w.tossed = 1.25;
        toss(
          -9 + r() * 14,
          -r() * 3,
          -R + 2.6 + r() * 4,
          (r() - 0.5) * 2.6,
          1.5 + r() * 2.2,
          2.8 + r() * 1.8,
        );
      }
      for (const m of parts) m.clear();
      for (const b of live) {
        b.t += dt;
        for (let s = 0; s < 3; s++) {
          const h = dt / 3,
            p = b.p,
            v = b.v,
            ox = p.x,
            oz = p.z;
          v.y -= 9.8 * h;
          p.addScaledVector(v, h);
          const g = stone(p.x, p.z) + RB;
          if (p.y < g) {
            const side = stone(ox, p.z) + RB,
              front = stone(p.x, oz) + RB,
              sp = v.length();
            if (g - p.y > 0.2 && (side <= p.y + 0.1 || front <= p.y + 0.1)) {
              if (side <= p.y + 0.1) {
                v.x *= -0.6;
                p.x = ox;
              }
              if (front <= p.y + 0.1) {
                v.z *= -0.6;
                p.z = oz;
              }
            } else {
              p.y = g;
              if (Math.abs(v.y) > 1) b.hits++;
              v.y = Math.abs(v.y) * (Math.abs(v.y) > 0.7 ? 0.68 : 0);
              v.x *= 0.93;
              v.z *= 0.93;
              b.s.set(v.z / RB, 0, -v.x / RB);
            }
            if (sp > 2.4)
              for (let q = 0; q < 4; q++)
                puff.add(
                  p.x,
                  p.y - RB,
                  p.z,
                  (r() - 0.5) * 1.8,
                  r() * 0.9,
                  (r() - 0.5) * 1.8,
                  0.7 + r() * 0.5,
                  0.12 + r() * 0.18,
                  0.6,
                  0.38,
                  0.24,
                );
          }
        }
        turnQ.set(b.s.x * dt * 0.5, b.s.y * dt * 0.5, b.s.z * dt * 0.5, 1).normalize();
        b.q.premultiply(turnQ).normalize();
        SM.compose(b.p, b.q, one);
        for (const m of parts) m.set(m.mesh.count, SM);
        const e = X.copy(bm.end).multiplyScalar(RB).applyQuaternion(b.q).add(b.p);
        for (let i = 0; i < 2; i++)
          fizz.add(
            e.x,
            e.y,
            e.z,
            (r() - 0.5) * 2.4,
            r() * 2.4,
            (r() - 0.5) * 2.4,
            0.25 + r() * 0.3,
            0.028,
            4.5,
            2.3,
            0.8,
          );
      }
      for (let i = live.length; i--;) {
        const b = live[i];
        if (b.t > 3.1 || b.hits > 4 || b.p.y < U.uLevel.value) {
          burst(b);
          if (b.p.y < U.uLevel.value + 0.4) water.drop(b.p.x, b.p.z, 1.4, 0.03);
          live.splice(i, 1);
        }
      }
      for (const m of parts) m.done();
    },
    tap(ray) {
      if (!words) return false;
      const p = ray.origin,
        d = ray.direction;
      toss(p.x + d.x * 2, p.y + d.y * 2 + 0.3, p.z + d.z * 2, d.x * 11, d.y * 11 + 3, d.z * 11);
      return true;
    },
  });
  bp.group.add(...parts.map((m) => m.mesh), puff.mesh, gulal.mesh, fizz.mesh);
  yield 3;
  return { tiles };
}
