/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A puppet in pieces. Every piece hangs from another and eases towards where it should be; arms, legs and tails are ropes
// that are bent again for every picture. Lengths are page pixels, so the lines on a puppet are as far apart as everywhere else.
import { M4, clamp, mix } from './gl.js';
import { Ropes, cat, cross, len, sub, unit } from './forms.js';

export class Rig {
  constructor(side) {
    this.side = side;
    this.parts = {};
  }
  // shape: what it looks like, or nothing for a joint only. loose: it swings after the rest, like an ear
  add(name, from, at, shape, { loose = 0, ...look } = {}) {
    const form = shape && this.side.put({ mesh: this.side.mesh(shape), halo: 2.2, line: 1.1, ...look });
    const part = {
      from: this.parts[from],
      at,
      r: [0, 0, 0],
      v: [0, 0, 0],
      want: [0, 0, 0],
      loose,
      form,
      m: M4.one(),
    };
    return (this.parts[name] = part);
  }
  want(poses) {
    for (const name in poses) this.parts[name].want = poses[name];
  }
  step(dt, root, speed = 11) {
    const k = 1 - Math.exp(-dt * speed);
    for (const name in this.parts) {
      const p = this.parts[name];
      for (let i = 0; i < 3; i++) {
        const far = (p.want[i] ?? 0) - p.r[i];
        if (p.loose) {
          p.v[i] = (p.v[i] + far * p.loose * dt) * Math.exp(-dt * 5);
          p.r[i] += p.v[i] * dt;
        } else p.r[i] += far * k;
      }
      const [x, y, z] = p.at;
      p.m = M4.all(p.from ? p.from.m : root, M4.move(x, y, z), M4.rz(p.r[2]), M4.ry(p.r[1]), M4.rx(p.r[0]));
      if (p.form) p.form.m = p.m;
    }
  }
  shake(name, [x, y, z]) {
    const { v } = this.parts[name];
    v[0] += x;
    v[1] += y;
    v[2] += z;
  }
  spot(name, x = 0, y = 0, z = 0) {
    return M4.at(this.parts[name].m, x, y, z).slice(0, 3);
  }
  show(names, on) {
    for (const n of names) this.parts[n].form.off = n !== on;
  }
}

// where an elbow goes between a and b, for two bones of that length. It bends the way `to` points
export function elbow(a, b, bone, to) {
  const d = sub(b, a);
  const l = Math.max(1, len(a, b));
  const u = unit(d);
  const out = Math.sqrt(Math.max(0, bone * bone - (Math.min(l, bone * 2) / 2) ** 2));
  const side = unit(cross(cross(u, to), u));
  return a.map((v, i) => v + d[i] / 2 + side[i] * out);
}

// ropes: [{ kind, tone, r: (u) => radius }]
export class Limbs {
  constructor(side, ropes, rings = 12, seg = 9) {
    this.ropes = ropes;
    this.ways = ropes.map(() => [
      [0, 0, 0],
      [0, 1, 0],
    ]);
    this.live = new Ropes(
      ropes.length,
      rings,
      seg,
      ropes.map((r) => r.tone ?? 1),
      ropes.map((r) => r.kind ?? 0),
    );
    this.mesh = side.mesh(this.live, true);
    this.form = side.put({ mesh: this.mesh, halo: 2, line: 1.1 });
  }
  step() {
    const at = (a, u) => {
      const w = this.ways[a];
      return cat(w, u * (w.length - 1));
    };
    this.mesh.put(this.live.step(at, (a, u) => this.ropes[a].r(u)));
  }
}

// numbers and lists of numbers that ease towards others, by name
export class Ease {
  constructor(from) {
    Object.assign(this, structuredClone(from));
  }
  to(goal, k) {
    for (const n in goal)
      if (Array.isArray(goal[n])) goal[n].forEach((v, i) => (this[n][i] = mix(this[n][i], v, k)));
      else this[n] = mix(this[n], goal[n], k);
    return this;
  }
}
// a matrix that stands something along d, with its foot at p
export const along = (p, d, up = [0, 0, 1]) => {
  const x = unit(d);
  const y = unit(cross(up, x));
  const z = cross(x, y);
  return new Float32Array([...x, 0, ...y, 0, ...z, 0, ...p, 1]);
};
export const arc = (k) => 4 * clamp(k) * (1 - clamp(k));
