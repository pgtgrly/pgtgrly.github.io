/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What comes down from the trees and lies on the sand. It keeps to a window that walks with you.
import { TAU, clamp, mix, rng, smooth } from '../kit/shape.js';
import { Many } from '../kit/geo.js';
import { thinStuff } from '../kit/nature.js';
import { maple, petal } from './trees.js';

const r = rng(43);
export class Litter {
  constructor(w, kind, n) {
    this.w = w;
    this.kind = kind;
    this.n = n;
    const g = kind === 'petal' ? petal() : maple();
    const mat =
      kind === 'petal'
        ? thinStuff(w.wind, {
            rough: 0.6,
            vary: 0.06,
            back: 0.9,
            cut: 'diffuseColor.rgb=mix(vec3(.90,.42,.53),vec3(1.,.83,.86),smoothstep(.0,.8,vL.y));',
            key: 'lp',
          })
        : thinStuff(w.wind, {
            rough: 0.5,
            vary: 0.1,
            back: 0.9,
            uniforms: { uSeas: w.sand.u.uSeas },
            head: 'uniform float uSeas;',
            cut: '{float q=fract(vK*7.3);diffuseColor.rgb=mix(vec3(.66,.05,.015),vec3(.98,.40,.035),q*q)*(.72+.45*vL.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.13,.05),step(.86,fract(vK*3.7)));}',
            key: 'lm',
          });
    this.m = new Many(g, mat, n, { shadow: true });
    this.size = kind === 'petal' ? [0.5, 0.8] : [0.34, 0.62];
    this.a = Array.from({ length: n }, () => ({
      x: r(),
      z: r(),
      y: 0,
      on: 0,
      k: r(),
      ry: r() * TAU,
      s: mix(...this.size, r()),
      tilt: (r() - 0.5) * 0.7,
      ph: r() * 9,
      dx: 0,
      dz: 0,
      seen: false,
    }));
    this.placed = false;
  }
  fresh(o, sky) {
    const { w } = this,
      W = w.span;
    o.x = (r() - 0.5) * W;
    if (sky) {
      o.z = w.zc + (r() - 0.62) * w.sand.deep * 0.8;
      o.y = 3 + r() * 6;
    }
  }
  step(dt, amount) {
    const { w, m } = this,
      X = w.span,
      Z = w.sand.deep,
      lo = w.sand.z0,
      t = w.t,
      still = w.still;
    m.clear();
    if (!this.placed) {
      for (const o of this.a) {
        o.x = (o.x - 0.5) * X;
        o.z = lo + o.z * Z;
      }
      this.placed = true;
    }
    if (amount <= 0.001 && !this.live) return m.done();
    this.live = 0;
    for (const o of this.a) {
      const want = o.k < amount;
      if (o.z < lo) {
        o.z += Z * Math.ceil((lo - o.z) / Z);
        o.y = 0;
        o.dx = o.dz = 0;
      } else if (o.z > lo + Z) {
        o.z -= Z * Math.ceil((o.z - lo - Z) / Z);
        o.y = 0;
        o.dx = o.dz = 0;
      }
      if (want && !o.on) {
        if (this.begun && !still) this.fresh(o, true);
        o.on = 0.01;
      }
      o.on = clamp(o.on + (want ? dt * 2 : -dt * 0.5));
      if (o.on <= 0) continue;
      this.live++;
      if (o.y > 0) {
        const q = this.kind === 'petal' ? 0.9 : 1.15;
        o.y -= dt * q * (0.8 + 0.3 * Math.sin(t * 1.7 + o.ph));
        o.x += dt * (0.42 + 0.75 * Math.sin(t * 1.3 + o.ph));
        o.z += dt * (0.18 + 0.5 * Math.cos(t * 1.1 + o.ph * 2));
        o.ry += dt * (1 + Math.sin(o.ph));
        if (o.y <= 0) {
          o.y = 0;
          if (Math.abs(o.x) > X / 2) o.x = (r() - 0.5) * X;
        }
      } else if (o.dx || o.dz) {
        o.x += o.dx * dt;
        o.z += o.dz * dt;
        o.ry += (o.dx + o.dz) * dt * 1.4;
        const f = Math.exp(-dt * 3.2);
        o.dx *= f;
        o.dz *= f;
        if (Math.abs(o.dx) + Math.abs(o.dz) < 0.02) o.dx = o.dz = 0;
      }
      const hide = o.y <= 0 && w.quiet(o.x, o.z) ? 0 : 1;
      if (!hide) continue;
      const air = o.y > 0;
      const s = o.s * smooth(0, 1, o.on),
        y = 0.055 + w.lift(o.x, o.z) + o.y;
      m.put(
        o.x,
        y,
        o.z,
        air ? Math.sin(t * 2.2 + o.ph) * 1.1 : o.tilt * 0.5,
        o.ry,
        air ? Math.cos(t * 1.9 + o.ph) * 0.9 : o.tilt * 0.4,
        s,
      );
    }
    this.begun = true;
    return m.done();
  }
  // the rake takes them along
  push(x, z, dx, dz, R, k = 1) {
    for (const o of this.a) {
      if (o.y > 0.2 || !o.on) continue;
      const a = o.x - x,
        b = o.z - z;
      if (a * a + b * b < R * R) {
        o.dx += (dx * k + a * 0.8) * (0.6 + r() * 0.7);
        o.dz += (dz * k + b * 0.8) * (0.6 + r() * 0.7);
      }
    }
  }
  sweep(z0, z1) {
    for (const o of this.a)
      if (o.on && o.y < 0.3 && o.z >= z0 - 0.1 && o.z < z1 && (o.k * 97) % 1 < 0.8) {
        o.z = z1 + 0.08 + r() * 0.22;
        o.ry += r() * 0.8;
      }
  }
}
