/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Card, plaster and balsa: every piece of the miniature is a sheet cut to size, bent, painted and glued to the next.
// All of them go into one big model. A piece remembers how big its sheet is and how far each point is from the edge, so that
// the paint can pool there; and what it stands on, so that the whole town can dance on its feet.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';

// what is painted on a sheet
export const KIND = {
  wash: 0,
  brick: 1,
  board: 2,
  shingle: 3,
  glass: 4,
  cobble: 5,
  grass: 6,
  slab: 7,
  leaf: 8,
  face: 9,
  wood: 10,
  metal: 11,
  letter: 12,
  wheel: 13,
};

const colour = new T.Color();
export const rgb = (hex) => {
  colour.set(hex); // held as light, not as screen values
  return [colour.r, colour.g, colour.b];
};

export class Bench {
  constructor() {
    Object.assign(this, { P: [], N: [], C: [], U: [], K: [], B: [], I: [], n: 0 });
    this.bend = null; // how a whole house is warped
    this.place = null; // where it stands on the table
    this.foot = [0, 0, 0, 0]; // x, y, z of what it stands on, and how much it dances
    this.beat = 0;
    this.r = rng(77);
  }
  // f(u, v) is a point of the sheet; w and h its size
  sheet(f, w, h, hex, { kind = KIND.wash, nu = 1, nv = 1, lit = 0, tint = 0.06, seed = this.r() } = {}) {
    const { P, N, C, U, K, B, I } = this,
      base = this.n,
      c = rgb(hex).map((v) => v * (1 + (this.r() - 0.5) * tint * 2)),
      at = (u, v) => {
        let q = f(u, v);
        if (this.bend) q = this.bend(q);
        return this.place ? this.place(q) : q;
      },
      foot = this.place ? this.place([this.foot[0], this.foot[1], this.foot[2]]) : this.foot;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const u = i / nu,
          v = j / nv,
          e = 0.012,
          p = at(u, v),
          a = at(Math.max(0, u - e), v),
          b = at(Math.min(1, u + e), v),
          d = at(u, Math.max(0, v - e)),
          g = at(u, Math.min(1, v + e)),
          x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          y = [g[0] - d[0], g[1] - d[1], g[2] - d[2]],
          m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
          l = Math.hypot(...m) || 1;
        P.push(...p);
        N.push(m[0] / l, m[1] / l, m[2] / l);
        C.push(...c);
        U.push(u * w, v * h, w, h);
        K.push(kind, seed, lit);
        B.push(foot[0], foot[1], foot[2], this.foot[3] + this.beat * 10);
        if (i < nu && j < nv) {
          const q = base + j * (nu + 1) + i;
          I.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1);
        }
      }
    this.n = P.length / 3;
  }
  // a flat piece with four corners: a, b along the bottom, c, d back along the top
  quad(a, b, c, d, hex, o = {}) {
    const mid = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t),
      far = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    this.sheet((u, v) => mid(mid(a, b, u), mid(d, c, u), v), far(a, b), far(a, d), hex, o);
  }
  // a box standing on y, its middle at x, z. skip: sides that nobody sees
  box(x, y, z, w, h, d, hex, { top = hex, skip = '', taper = 1, ...o } = {}) {
    const a = w / 2,
      b = d / 2,
      s = a * taper,
      t = b * taper,
      q = (sx, sz, up) => [x + sx * (up ? s : a), y + (up ? h : 0), z + sz * (up ? t : b)];
    if (!skip.includes('f')) this.quad(q(-1, 1), q(1, 1), q(1, 1, 1), q(-1, 1, 1), hex, o);
    if (!skip.includes('b')) this.quad(q(1, -1), q(-1, -1), q(-1, -1, 1), q(1, -1, 1), hex, o);
    if (!skip.includes('r')) this.quad(q(1, 1), q(1, -1), q(1, -1, 1), q(1, 1, 1), hex, o);
    if (!skip.includes('l')) this.quad(q(-1, -1), q(-1, 1), q(-1, 1, 1), q(-1, -1, 1), hex, o);
    if (!skip.includes('t'))
      this.quad(q(-1, 1, 1), q(1, 1, 1), q(1, -1, 1), q(-1, -1, 1), top, { ...o, kind: o.over ?? KIND.wash });
    if (!skip.includes('u') && y > 0.02)
      this.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), hex, { ...o, kind: KIND.wash });
  }
  // something turned on a lathe: line is [radius, height], round x, z
  lathe(x, y, z, line, hex, { sides = 14, ...o } = {}) {
    let far = 0;
    const cum = [0];
    for (let i = 1; i < line.length; i++)
      cum.push((far += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])));
    const wide = Math.max(...line.map((l) => l[0])) * 6.28;
    this.sheet(
      (u, v) => {
        const s = v * (line.length - 1),
          i = Math.min(line.length - 2, Math.floor(s)),
          t = s - i,
          r = line[i][0] + (line[i + 1][0] - line[i][0]) * t,
          a = -u * Math.PI * 2;
        return [
          x + Math.sin(-a) * r,
          y + line[i][1] + (line[i + 1][1] - line[i][1]) * t,
          z + Math.cos(a) * r,
        ];
      },
      wide,
      far,
      hex,
      { nu: sides, nv: line.length - 1, ...o },
    );
  }
  // a round lump, a little uneven
  lump(x, y, z, r, hex, { kind = KIND.leaf, flat = 1, sides = 14, rough = 0.09, ...o } = {}) {
    const k = this.r() * 9;
    this.sheet(
      (u, v) => {
        const a = u * Math.PI * 2,
          b = (v - 0.5) * Math.PI,
          w =
            r *
            (1 +
              rough * Math.sin(a * 3 + k) * Math.cos(b * 4 + k) +
              rough * 0.6 * Math.sin(a * 5 - b * 3 + k * 2) * Math.cos(b));
        return [
          x + Math.sin(a) * Math.cos(b) * w,
          y + Math.sin(b) * w * flat,
          z + Math.cos(a) * Math.cos(b) * w,
        ];
      },
      r * 6,
      r * 3,
      hex,
      { kind, nu: sides, nv: Math.round(sides * 0.6), ...o },
    );
  }
  // a rod through points
  rod(points, r, hex, { sides = 6, ...o } = {}) {
    const n = points.length - 1,
      len = points.reduce((s, p, i) => (i ? s + Math.hypot(...p.map((v, k) => v - points[i - 1][k])) : 0), 0);
    this.sheet(
      (u, v) => {
        const s = v * n,
          i = Math.min(n - 1, Math.floor(s)),
          t = s - i,
          p = points[i].map((q, k) => q + (points[i + 1][k] - q) * t),
          a = points[Math.max(0, i - (t < 0.5 ? 1 : 0))],
          b = points[Math.min(n, i + (t < 0.5 ? 1 : 2))],
          d = b.map((q, k) => q - a[k]),
          l = Math.hypot(...d) || 1,
          up = Math.abs(d[1] / l) > 0.8 ? [0, 0, 1] : [0, 1, 0],
          x = [
            (d[1] * up[2] - d[2] * up[1]) / l,
            (d[2] * up[0] - d[0] * up[2]) / l,
            (d[0] * up[1] - d[1] * up[0]) / l,
          ],
          xl = Math.hypot(...x) || 1,
          y = [
            (x[1] * d[2] - x[2] * d[1]) / l / xl,
            (x[2] * d[0] - x[0] * d[2]) / l / xl,
            (x[0] * d[1] - x[1] * d[0]) / l / xl,
          ],
          c = Math.cos(u * 6.2832),
          e = Math.sin(u * 6.2832),
          w = typeof r === 'function' ? r(v) : r;
        return p.map((q, k) => q + ((x[k] / xl) * c + y[k] * e) * w);
      },
      r * 6.3 || 0.2,
      len,
      hex,
      { nu: sides, nv: n, ...o },
    );
  }
  done() {
    const g = new T.BufferGeometry(),
      set = (name, list, size) => g.setAttribute(name, new T.BufferAttribute(new Float32Array(list), size));
    set('position', this.P, 3);
    set('normal', this.N, 3);
    set('tone', this.C, 3);
    set('sheet', this.U, 4);
    set('kind', this.K, 3);
    set('foot', this.B, 4);
    g.setIndex(new T.BufferAttribute(new Uint32Array(this.I), 1));
    return g;
  }
}
