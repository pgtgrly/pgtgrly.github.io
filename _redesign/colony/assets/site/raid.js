/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The raid: slave makers on the march, and the nest they rob.
import * as T from './kit/three.min.js';
import { clamp, smooth, rng, noise, smin } from './shape.js';
import { stand } from './insects.js';
import { Ant } from './ants.js';
import { Lots } from './nest.js';
import { Q, V, rnd, SX, SZ, bend, drip, fleshy } from './canopy.js';
import { SN } from './flight.js';

/* ---------- the raid ---------- */
const BERRY = [
    [0, 0, 0, 2.9],
    [-4.2, -1.5, -1.1, 2.6],
    [3.9, -2.1, -0.7, 2.7],
    [0.6, -4.7, 0.4, 2.5],
    [-2.2, 2.9, -1.9, 2.2],
  ],
  BY = 53,
  BZ = SZ + 5.2,
  BX = SX;
export class Raid {
  constructor(plant, scene, phone) {
    this.t = 0;
    const g = new T.SphereGeometry(1, 56, 40),
      R = rng(6),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        d =
          1 -
          0.16 * smooth(0.35, 0, Math.hypot(x, z)) * (y > 0 ? 1 : 0.35) +
          0.012 * noise(x * 4, y * 4, z * 4);
      P.setXYZ(i, x * d, y * d, z * d);
    }
    g.computeVertexNormals();
    const mat = fleshy(
      { color: '#7d0c09', roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12 },
      0.3,
      'vec3(1.4,.3,.12)',
      'float sp=smoothstep(.86,.93,ln2(vL*vec2(170.,90.)));float bl=ln2(vL*vec2(6.,5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.05,.015),bl*.65);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.3,.12),sp*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.42,.42),smoothstep(.55,.95,ln2(vL*vec2(14.,9.)))*.10);',
    );
    const stalk = new T.MeshStandardMaterial({ color: '#5b6a2a', roughness: 0.7 }),
      top = bend(BY + 8.5, V());
    for (const [x, y, z, r] of BERRY) {
      const m = new T.Mesh(g, mat);
      m.position.set(BX + x, BY + y, BZ + z);
      m.scale.setScalar(r);
      m.rotation.set((R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      const s = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3([
            new T.Vector3(BX + x, BY + y + r * 0.84, BZ + z),
            new T.Vector3(BX + x * 0.75, BY + y + r + 1.4, BZ + z * 0.7 - 0.4),
            new T.Vector3(BX + x * 0.2, BY + 6.6, BZ - 2.4),
            new T.Vector3(top.x, top.y, top.z),
          ]),
          24,
          0.13,
          7,
        ),
        stalk,
      );
      scene.add(s);
    }
    const f = (x, y, z) => {
      let d = 1e9;
      for (const [a, b, c, r] of BERRY) d = smin(d, Math.hypot(x - BX - a, y - BY - b, z - BZ - c) - r, 0.55);
      return d;
    };
    this.f = f;
    this.ants = Array.from({ length: phone ? 30 : 52 }, () => {
      const a = new Ant('weaver', rnd(0.98, 1.2), Math.random() * 10),
        b = BERRY[(Math.random() * 5) | 0],
        q = rnd(-1.6, 1.6),
        h = rnd(-0.9, 1.1);
      a.p = V(
        BX + b[0] + b[3] * Math.sin(q) * Math.cos(h),
        BY + b[1] + b[3] * Math.sin(h),
        BZ + b[2] + b[3] * Math.cos(q) * Math.cos(h),
      );
      a.d = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1));
      this.snap(a.p, a.n);
      a.t = 0;
      return a;
    });
    this.wasps = [];
    for (let i = 0; i < 3; i++) this.send(i * 2.5);
    this.drops = new Lots(scene, new T.SphereGeometry(1, 18, 12), drip, 40);
    this.wet = Array.from({ length: 24 }, () => {
      const b = BERRY[(R() * 5) | 0],
        q = (R() - 0.5) * 2.4,
        h = (R() - 0.35) * 1.6,
        p = V(
          BX + b[0] + b[3] * Math.sin(q) * Math.cos(h),
          BY + b[1] + b[3] * Math.sin(h),
          BZ + b[2] + b[3] * Math.cos(q) * Math.cos(h),
        ),
        n = V();
      this.snap(p, n);
      return { p, n, r: 0.06 + 0.2 * R() * R() };
    });
  }
  send(t = 0) {
    if (this.wasps.length > 6) return;
    const s = Math.random() < 0.5 ? -1 : 1,
      w = new Ant('wasp', rnd(2.5, 2.9), Math.random() * 10);
    w.p = V(BX + s * rnd(15, 19), BY + rnd(2, 9), BZ + rnd(2, 9));
    w.q = V(-s * 5, 0, 0);
    w.state = 'fly';
    w.t = 1.2 + t;
    w.grip = [];
    w.d = V(-s, 0, 0);
    w.goal = V();
    this.pick(w);
    w.str = rnd(5, 9);
    this.wasps.push(w);
  }
  tap() {
    this.send();
  }
  poke() {
    this.send();
  }
  pick(w) {
    const a = this.t * 0.7 + w.seed * 9;
    w.goal.x = BX + 8.5 * Math.cos(a) * rnd(0.6, 1.1);
    w.goal.y = BY + 1 + 4.5 * Math.sin(a * 1.7);
    w.goal.z = BZ + 5 + 2.4 * Math.sin(a * 1.3);
  }
  site(w) {
    const b = BERRY[(Math.random() * 4) | 0],
      q = rnd(-0.75, 0.75),
      h = rnd(0.05, 0.9);
    w.goal.x = BX + b[0] + b[3] * Math.sin(q) * Math.cos(h);
    w.goal.y = BY + b[1] + b[3] * Math.sin(h);
    w.goal.z = BZ + b[2] + b[3] * Math.cos(q) * Math.cos(h);
    this.snap(w.goal, (w.gn = V()));
  }
  snap(p, n) {
    const f = this.f,
      e = 0.06;
    for (let i = 0; i < 2; i++) {
      const d = f(p.x, p.y, p.z),
        a = f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z),
        b = f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z),
        c = f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e),
        l = Math.hypot(a, b, c) || 1;
      n.x = a / l;
      n.y = b / l;
      n.z = c / l;
      p.x -= n.x * d;
      p.y -= n.y * d;
      p.z -= n.z * d;
    }
  }
  update(dt) {
    this.t += dt;
    const t = this.t;
    for (const w of this.wasps) {
      const { p, q, o } = w;
      w.t -= dt;
      o.flap += dt * 74;
      if (w.state === 'fly' || w.state === 'dive' || w.state === 'go') {
        o.wing += (1 - o.wing) * dt * 8;
        o.tuck += ((w.state === 'dive' ? 0.1 : 0.55) - o.tuck) * dt * 4;
        if (w.state === 'fly' && Math.hypot(w.goal.x - p.x, w.goal.y - p.y, w.goal.z - p.z) < 2.4)
          this.pick(w);
        if (w.state === 'fly' && w.t < 0) {
          this.site(w);
          w.state = 'dive';
        }
        const hx = w.goal.x + (w.gn && w.state === 'dive' ? w.gn.x * 0.3 : 0) - p.x,
          hy = w.goal.y + (w.gn && w.state === 'dive' ? w.gn.y * 0.3 : 0) - p.y,
          hz = w.goal.z + (w.gn && w.state === 'dive' ? w.gn.z * 0.3 : 0) - p.z,
          l = Math.hypot(hx, hy, hz) || 1,
          sp = w.state === 'dive' ? Math.min(9, 1.5 + l * 2) : 6.2,
          k = Math.min(1, dt * (w.state === 'dive' ? 5 : 2));
        q.x += ((hx / l) * sp - q.x) * k;
        q.y += ((hy / l) * sp - q.y) * k + Math.sin(t * 5 + w.seed) * dt * 3;
        q.z += ((hz / l) * sp - q.z) * k;
        const d0 = this.f(p.x, p.y, p.z);
        if (w.state !== 'dive' && d0 < 1.4) {
          const n = SN;
          this.grad(p, n);
          q.x += n.x * dt * 30;
          q.y += n.y * dt * 30;
          q.z += n.z * dt * 30;
        }
        p.x += q.x * dt;
        p.y += q.y * dt;
        p.z += q.z * dt;
        const h = Math.hypot(q.x, q.z) || 1,
          kk = Math.min(1, dt * 6),
          bank = (q.x * w.d.z - q.z * w.d.x) * 0.09;
        w.d.x += (q.x / h - w.d.x) * kk;
        w.d.z += (q.z / h - w.d.z) * kk;
        w.d.y += (clamp(q.y / sp, -0.7, 0.7) * 0.6 + 0.28 - w.d.y) * kk;
        w.n.x += (-w.d.z * bank - w.n.x) * kk;
        w.n.y += (1 - w.n.y) * kk;
        w.n.z += (w.d.x * bank - w.n.z) * kk;
        w.go = 0;
        if (w.state === 'dive' && l < 0.42) {
          w.state = 'feed';
          w.t = rnd(5, 9);
          w.grip = [];
          Object.assign(p, w.goal);
          const c = w.gn;
          w.n = V(c.x, c.y, c.z);
          w.d = V(q.x, q.y, 0);
        }
        if (w.state === 'go' && (Math.abs(p.x - BX) > 24 || p.y > BY + 16)) w.gone = true;
      } else if (w.state === 'feed') {
        o.wing *= Math.exp(-dt * 7);
        o.tuck *= Math.exp(-dt * 8);
        o.pitch = -0.32 + 0.1 * Math.sin(t * 8);
        o.gaster = 0.12 * Math.sin(t * 3.4);
        o.jaw = 0.4 + 0.3 * Math.sin(t * 11);
        w.step(dt, this, w.d.x + 0.3 * Math.sin(t + w.seed), w.d.y, w.d.z, 0.25, 1);
        w.grip = w.grip.filter((a) => a.on === w);
        if (w.grip.length >= Math.min(5, w.str)) {
          w.state = 'held';
          w.t = rnd(8, 13);
        } else if (w.t < 0) {
          w.state = Math.random() < 0.35 ? 'go' : 'fly';
          w.t = rnd(4, 9);
          this.loose(w);
          this.pick(w);
          w.goal.y += w.state === 'go' ? 30 : 0;
          o.pitch = 0;
        }
      } else if (w.state === 'held') {
        const s = Math.sin(t * 17 + w.seed),
          z = Math.sin(t * 2.3 + w.seed * 3);
        o.wing = clamp(0.35 + 0.5 * z);
        o.gaster = 0.75 * z;
        o.jaw = 0.8;
        o.yaw = 0.4 * Math.sin(t * 6);
        w.go = 0.8;
        w.ph += dt * 2.2;
        const n = SN;
        this.grad(p, n);
        w.n.x += (n.x + w.d.x * 0.1 * s - w.n.x) * dt * 6;
        w.n.y += (n.y + 0.22 * s - w.n.y) * dt * 6;
        w.n.z += (n.z - w.n.z) * dt * 6;
        w.p.x += s * 0.2 * dt;
        if (w.t < 0) {
          if (w.grip.length > 6) {
            w.state = 'fall';
            w.q = V(rnd(-1, 1), 1.5, 5);
            w.t = 4;
          } else {
            w.state = 'fly';
            w.t = rnd(5, 9);
            this.loose(w);
            this.pick(w);
          }
        }
      } else if (w.state === 'fall') {
        w.q.y -= dt * 7;
        p.x += w.q.x * dt;
        p.y += w.q.y * dt;
        p.z += w.q.z * dt * 0.4;
        o.wing = 0.4;
        o.tuck = Math.min(0.7, o.tuck + dt);
        w.n.x += Math.sin(t * 4) * dt * 3;
        w.d.y -= dt;
        for (const a of w.grip) a.p.y += 0;
        if (p.y < BY - 22) {
          w.gone = true;
          for (const a of w.grip) {
            a.on = null;
            const b = BERRY[3];
            a.p = V(BX + b[0] + rnd(-1, 1), BY + b[1] - 2.2, BZ + b[2]);
            this.snap(a.p, a.n);
          }
        }
      }
    }
    if (this.wasps.some((w) => w.gone)) {
      this.wasps = this.wasps.filter((w) => !w.gone);
    }
    if (this.wasps.length < 3 && Math.random() < dt * 0.3) this.send();
    for (const a of this.ants) {
      const { p } = a;
      a.t -= dt;
      if (a.on) {
        const w = a.on;
        if (!this.wasps.includes(w) || (w.state !== 'feed' && w.state !== 'held' && w.state !== 'fall')) {
          a.on = null;
          a.t = rnd(1, 3);
          continue;
        }
        const b = a.slot,
          n = w.n,
          d = w.d,
          sx = d.y * n.z - d.z * n.y,
          sy = d.z * n.x - d.x * n.z,
          sz = d.x * n.y - d.y * n.x,
          r =
            (0.3 + 0.2 * Math.abs(Math.sin(b))) * w.size +
            0.42 * a.size +
            0.12 * Math.sin(t * 6 + a.seed * 9),
          c = Math.cos(b) * r,
          s = Math.sin(b) * r;
        a.p.x += (w.p.x + d.x * c + sx * s - a.p.x) * Math.min(1, dt * 7);
        a.p.y += (w.p.y + d.y * c + sy * s - a.p.y) * Math.min(1, dt * 7);
        a.p.z += (w.p.z + d.z * c + sz * s - a.p.z) * Math.min(1, dt * 7);
        if (w.state !== 'fall') this.snap(a.p, a.n);
        a.d.x = w.p.x - a.p.x;
        a.d.y = w.p.y - a.p.y;
        a.d.z = w.p.z - a.p.z;
        const l = Math.hypot(a.d.x, a.d.y, a.d.z) || 1;
        a.d.x /= l;
        a.d.y /= l;
        a.d.z /= l;
        a.go = 0.5;
        a.ph -= dt * 1.4;
        a.o.jaw = 0.25;
        a.o.pitch = 0.1;
        a.o.gaster = 0.3 + 0.25 * Math.sin(t * 3 + a.seed);
        continue;
      }
      let foe = null,
        m = 5.2;
      for (const w of this.wasps)
        if ((w.state === 'feed' || w.state === 'held') && w.grip.length < 9) {
          const l = Math.hypot(w.p.x - p.x, w.p.y - p.y, w.p.z - p.z);
          if (l < m) {
            m = l;
            foe = w;
          }
        }
      if (foe && a.t < 1.4) {
        a.o.jaw = 0.7;
        if (m < 0.42 * foe.size + 0.5 * a.size) {
          a.on = foe;
          a.slot =
            Math.atan2(
              (p.x - foe.p.x) * (foe.d.y * foe.n.z - foe.d.z * foe.n.y) +
                (p.y - foe.p.y) * (foe.d.z * foe.n.x - foe.d.x * foe.n.z) +
                (p.z - foe.p.z) * (foe.d.x * foe.n.y - foe.d.y * foe.n.x),
              (p.x - foe.p.x) * foe.d.x + (p.y - foe.p.y) * foe.d.y + (p.z - foe.p.z) * foe.d.z,
            ) + rnd(-0.3, 0.3);
          foe.grip.push(a);
        } else a.step(dt, this, foe.p.x - p.x, foe.p.y - p.y, foe.p.z - p.z, 3.6, 6);
        continue;
      }
      a.o.jaw += (0.2 - a.o.jaw) * dt * 2;
      a.o.gaster *= Math.exp(-dt * 2);
      a.o.pitch *= Math.exp(-dt * 2);
      if (a.t < 0) {
        a.t = rnd(0.8, 3);
        a.w = rnd(-1, 1);
        a.v0 = Math.random() < 0.2 ? 0 : rnd(1.5, 3);
      }
      if (!a.v0) {
        a.rest(dt);
        continue;
      }
      const { d, n } = a,
        x = n.y * d.z - n.z * d.y,
        y = n.z * d.x - n.x * d.z,
        z = n.x * d.y - n.y * d.x;
      a.step(
        dt,
        this,
        d.x + x * a.w * 0.5,
        d.y + y * a.w * 0.5,
        d.z + z * a.w * 0.5 + (p.z < BZ - 1 ? 1.3 : 0),
        a.v0,
        4,
      );
    }
    this.drops.begin();
    for (const w of this.wet) {
      stand(Q, 1, 0, 0, w.n.x, w.n.y, w.n.z);
      this.drops.add(w.p.x, w.p.y, w.p.z, w.r, w.r * 0.55, w.r, Q);
    }
    this.drops.end();
  }
  loose(w) {
    for (const a of w.grip) {
      a.on = null;
      a.t = rnd(1.5, 3);
    }
    w.grip = [];
    w.o.gaster = 0;
    w.o.yaw = 0;
  }
  grad(p, n) {
    const f = this.f,
      e = 0.08,
      a = f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z),
      b = f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z),
      c = f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e),
      l = Math.hypot(a, b, c) || 1;
    n.x = a / l;
    n.y = b / l;
    n.z = c / l;
  }
  draw(herd) {
    for (const w of this.wasps) w.draw(herd);
    for (const a of this.ants) a.draw(herd);
  }
}
