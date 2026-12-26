/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wedding flight.
import * as T from './kit/three.min.js';
import { mix, smooth, rng, TAU } from './shape.js';
import { buildWings } from './body.js';
import { PLACE } from './land.js';
import { Ant } from './ants.js';
import { Specks } from './field.js';
import { V, rnd, TOP, bend } from './canopy.js';

export const SN = V(0, 1, 0);

/* ---------- the flight, and the one who lands ---------- */
export class Flight {
  reach = 1.1;
  constructor(plant, land, scene, phone) {
    this.t = 0;
    this.s = plant;
    this.land = land;
    const R = rng(90);
    this.top = bend(TOP, V());
    this.air = Array.from({ length: phone ? 150 : 300 }, (_, i) => {
      const q = i % 4 === 0,
        a = new Ant(q ? 'alate' : 'drone', q ? rnd(2.3, 2.7) : rnd(1.35, 1.6), R() * 10);
      a.r = 3 + 24 * R() ** 0.8;
      a.h = R();
      a.b = R() * TAU;
      a.w = (R() < 0.5 ? -1 : 1) * rnd(0.25, 0.6);
      a.o.wing = 1;
      a.o.tuck = 0.4;
      a.o.flap = R() * 9;
      a.v3 = V();
      a.p = V(this.top.x + Math.cos(a.b) * a.r, TOP + 4 + a.h * 34, this.top.z + Math.sin(a.b) * a.r);
      return a;
    });
    this.climb = Array.from({ length: 22 }, (_, i) => {
      const a = plant.put(
        new Ant(i % 3 ? 'drone' : 'alate', i % 3 ? 1.5 : 2.4, R() * 10),
        52 + i * 0.6,
        R() * TAU,
      );
      a.pace = rnd(1.6, 2.4);
      return a;
    });
    this.motes = new Specks(scene, 160, '#ffd9a0');
    const [dx, dz] = PLACE.dig,
      q = (this.queen = new Ant('queen', 3.1, 0.43, dx, dz, -0.9));
    land.snap(q.p, q.n);
    const w = buildWings('queen'),
      P = w.attributes.position,
      K = w.attributes.aKind,
      g = new T.BufferGeometry(),
      wm = new T.MeshPhysicalMaterial({
        color: '#e2cfa8',
        roughness: 0.2,
        transparent: true,
        opacity: 0.55,
        side: T.DoubleSide,
        depthWrite: false,
        iridescence: 1,
        iridescenceIOR: 1.5,
      });
    g.setAttribute('position', P);
    g.setAttribute('normal', w.attributes.normal);
    g.setAttribute('uv', w.attributes.uv);
    const idx = [...w.index.array].filter((_, i, a) => {
      const f = a[i - (i % 3)];
      return K.getX(f) === 0 || K.getX(f) === 2;
    });
    g.setIndex(idx);
    for (const [x, z, r, s] of [
      [2.6, 2.2, 0.7, 3],
      [-2.9, 2.5, 2.6, 3],
      [3.6, -0.8, 4.1, 2.9],
    ]) {
      const m = new T.Mesh(g, wm);
      m.position.set(dx + x, land.y(dx + x, dz + z) + 0.14, dz + z);
      m.rotation.set(0.06, r, 0.05);
      m.scale.setScalar(s);
      m.castShadow = true;
      scene.add(m);
    }
    this.soil = new Specks(scene, 160, '#9a6b42');
  }
  update(dt, u) {
    this.t += dt;
    const t = this.t,
      land = smooth(0.3, 0.6, u),
      cx = this.top.x,
      cz = this.top.z;
    if (u < 0.6) {
      for (const a of this.air) {
        a.b += (a.w * dt * 5) / (4 + a.r * 0.35);
        const wob = Math.sin(t * 0.6 + a.seed * 7),
          gx = cx + Math.cos(a.b) * a.r * (1 + 0.3 * wob) + 5 * Math.sin(t * 0.13),
          gy = TOP + 3 + ((a.h * 36 + t * (0.5 + a.seed * 0.06)) % 38) + 2.2 * wob,
          gz = cz + Math.sin(a.b) * a.r * 0.8,
          v = a.v3,
          k = Math.min(1, dt * 1.6);
        let ax = gx - a.p.x,
          ay = gy - a.p.y,
          az = gz - a.p.z;
        if (Math.abs(ay) > 25) {
          a.p.y = gy;
          ay = 0;
        }
        const l = Math.hypot(ax, ay, az) || 1,
          s = Math.min(8, l * 1.4);
        v.x += ((ax / l) * s - v.x) * k;
        v.y += ((ay / l) * s - v.y) * k;
        v.z += ((az / l) * s - v.z) * k;
        a.p.x += v.x * dt;
        a.p.y += v.y * dt;
        a.p.z += v.z * dt;
        const h = Math.hypot(v.x, v.z) || 1,
          q = Math.min(1, dt * 4);
        a.d.x += (v.x / h - a.d.x) * q;
        a.d.z += (v.z / h - a.d.z) * q;
        a.d.y += (0.45 + v.y * 0.06 - a.d.y) * q;
        a.n.x = -v.z * 0.03 * a.w;
        a.n.y = 1;
        a.n.z = v.x * 0.03 * a.w;
        a.o.flap += dt * (46 + a.seed * 2);
        a.o.gaster = -0.25;
      }
      for (const a of this.climb) {
        if (a.p.y > TOP - 1.2) {
          a.lift = (a.lift || 0) + dt;
          a.o.wing = Math.min(1, a.lift * 1.4);
          a.o.flap += dt * 50;
          a.rest(dt);
          if (a.lift > 1) {
            a.fly = (a.fly || 0) + dt;
            a.p.y += (2 + a.fly * 5) * dt;
            a.p.z += a.fly * 3 * dt;
            a.p.x += Math.sin(a.seed * 9) * a.fly * 4 * dt;
            a.d.y *= 0.98;
            a.n.y += dt * 2;
            a.o.tuck = Math.min(0.45, a.fly);
            if (a.fly > 4) {
              this.s.put(a, 52, a.seed * 5);
              a.lift = a.fly = 0;
              a.o.wing = a.o.tuck = 0;
            }
          }
        } else
          a.step(dt, this.s, 0.3 * Math.sin(t + a.seed * 4), 1, 0.3 * Math.cos(t * 0.8 + a.seed), a.pace, 4);
      }
      if (Math.random() < dt * 14)
        this.motes.add(
          cx + rnd(-18, 18),
          TOP + rnd(4, 32),
          cz + rnd(-2, 34),
          rnd(-0.6, 0.6),
          rnd(-0.2, 0.5),
          rnd(-0.4, 0.4),
          rnd(0.06, 0.18),
          rnd(3, 6),
        );
    }
    if (this.lead) {
      const g = this.guide || (this.guide = new Ant('alate', 2.6, 0.3));
      g.on = smooth(0.34, 0.4, u) * smooth(0.62, 0.57, u);
      const [P, A] = this.lead,
        l = P.distanceTo(A),
        k = 8.5 / l;
      g.p.x = mix(P.x, A.x, k) + 0.9 + 0.5 * Math.sin(t * 1.3);
      g.p.y = mix(P.y, A.y, k) + 0.2 + 0.4 * Math.sin(t * 1.9) + (1 - g.on) * 9;
      g.p.z = mix(P.z, A.z, k);
      g.d.x = (A.x - P.x) / l;
      g.d.y = 0.12;
      g.d.z = (A.z - P.z) / l;
      g.n.x = 0.12 * Math.sin(t * 1.3);
      g.n.y = 1;
      g.n.z = 0.2;
      g.o.wing = 1;
      g.o.flap += dt * 52;
      g.o.tuck = 0.45;
      g.o.gaster = -0.2;
    }
    if (land > 0) {
      const q = this.queen,
        [dx, dz] = PLACE.dig,
        c = t % 5.2;
      q.o.touch = 0.8;
      q.o.jaw = c < 3 ? 0.3 + 0.35 * Math.sin(t * 10) : 0.5;
      q.o.pitch = c < 3 ? -0.42 + 0.1 * Math.sin(t * 5) : 0.1;
      q.o.gaster = -0.12;
      const back = c > 3;
      const gx = dx + (back ? 1.3 : 0) - q.p.x,
        gz = dz + (back ? 1.1 : 0) - q.p.z;
      if (back) {
        q.step(dt, this.land, -0.78, 0, -0.62, 0, 0.5);
        q.p.x += gx * dt * 1.2;
        q.p.z += gz * dt * 1.2;
        this.land.snap(q.p, q.n);
        q.go = 0.7;
        q.ph -= dt * 0.8;
      } else {
        q.step(dt, this.land, -0.78 + 0.3 * Math.sin(t * 1.1), 0, -0.62, 0, 1.5);
        q.p.x += gx * dt * 1.4;
        q.p.z += gz * dt * 1.4;
        this.land.snap(q.p, q.n);
        q.go = 0.45 + 0.3 * Math.sin(t * 7);
        q.ph += dt * 1.5;
        if (Math.random() < dt * 26)
          this.soil.add(
            q.p.x - 1.3,
            q.p.y + 0.15,
            q.p.z - 1.05,
            rnd(-1, 1.4),
            rnd(0.5, 2.2),
            rnd(-0.8, 1.4),
            rnd(0.05, 0.14),
            rnd(0.4, 0.8),
            5,
          );
      }
    }
    this.land_ = land;
    this.u = u;
  }
  draw(herd) {
    if (this.guide?.on > 0.01) this.guide.draw(herd);
    if (this.u < 0.6) {
      for (const a of this.air) a.draw(herd);
      for (const a of this.climb) a.draw(herd);
      this.motes.step(1 / 60, herd.k);
    }
    if (this.land_ > 0) {
      this.queen.draw(herd);
      this.soil.step(1 / 60, herd.k);
    }
  }
}
