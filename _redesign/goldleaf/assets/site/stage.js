/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One frame's worth of painted figures. Two kinds of place: on the land (x, y, how far along), and on the page itself (in pixels, y down).
import { RIGS } from './beasts.js';
import { pose, MOVE } from './rig.js';
import { clamp } from './pen.js';
const { sin, cos, abs, PI } = Math;
export class Stage {
  constructor() {
    this.poke = {};
    this.begin({}, {}, 0);
  }
  begin(L, V, t) {
    this.L = L;
    this.V = V;
    this.t = t;
    this.list = [];
    this.low = [];
    this.top = [];
    this.hits = [];
    this.fade = 1;
    return this;
  }
  // where a point of the land falls on the page, and how many pixels one step is there
  see(x, y, s) {
    const V = this.V,
      w = V.D + V.cam - s,
      k = V.f / w;
    return [V.X + (x - V.lean) * k, V.Y - (y + V.hi) * k, k, w];
  }
  put(name, x, y, s, k, o) {
    this.list.push({ name, x, y, s, k, rot: 0, flip: 0, free: 0, a: 1, px: 0.5, py: 0, seed: 1, ...o });
  }
  page(name, x, y, k, o, top) {
    (top ? this.top : this.low).push({
      name,
      x,
      y,
      s: 0,
      k,
      rot: 0,
      flip: 0,
      free: 2,
      px: 0.5,
      py: 0,
      seed: 1,
      ...o,
      a: (o?.a ?? 1) * this.fade,
    });
  }
  hop(id) {
    const d = this.poke[id] === undefined ? 9 : this.t - this.poke[id];
    return d < 0.9 ? { up: abs(sin((d / 0.45) * PI)) * (1 - d / 0.9), d } : { up: 0, d };
  }
  limbs(kind, k, o, emit) {
    const R = RIGS[kind],
      h = o.id ? this.hop(o.id) : { up: 0, d: 9 },
      f = o.flip ? -1 : 1,
      c = cos(o.rot || 0),
      s = sin(o.rot || 0),
      up = h.up * R.h * 0.35 * k * (o.jump ?? 1),
      m = MOVE[kind](this.t, {
        seed: 1,
        ...o,
        d: h.d,
        ...(h.d < 0.9 && kind === 'goose' ? { honk: 1 - h.d } : {}),
      });
    if (kind === 'snail' && h.d < 1.6) {
      const z = clamp(h.d < 0.3 ? h.d / 0.3 : (1.6 - h.d) / 0.8);
      for (const q of ['stalk1', 'stalk2']) m[q] = { ...m[q], ky: 1 - 0.75 * z, y: -20 * z };
    }
    pose(R, m, ([n, [x0, y0, x1, y1], pin], q) => {
      const X = q.x * k * f,
        Y = q.y * k,
        w = x1 - x0,
        H = y1 - y0,
        u = (pin[0] - x0) / w;
      emit({
        name: kind + '.' + n,
        dx: X * c - Y * s,
        dy: X * s + Y * c + up,
        k,
        kx: q.kx,
        ky: q.ky,
        rot: q.a * f + (o.rot || 0),
        flip: o.flip ? 1 : 0,
        px: o.flip ? 1 - u : u,
        py: 1 - (pin[1] - y0) / H,
        seed: o.seed ?? 1,
        a: o.a ?? 1,
        lit: o.lit || 0,
        force: o.force || 0,
      });
    });
    return up;
  }
  beast(kind, x, y, s, k, o = {}) {
    const p = this.see(x, y, s);
    if (p[3] < 0.5 || p[2] * k < 0.012) return;
    this.limbs(kind, k, o, (q) => this.list.push({ free: o.free || 0, ...q, x: x + q.dx, y: y + q.dy, s }));
    if (o.id) {
      const R = RIGS[kind],
        K = p[2] * k;
      this.hits.push({ id: o.id, kind, x: p[0], y: p[1] - (R.h * K) / 2, w: R.w * K, h: R.h * K });
    }
  }
  walk(kind, x, y, k, o = {}, top) {
    this.limbs(kind, k, o, (q) =>
      (top ? this.top : this.low).push({ free: 2, ...q, a: q.a * this.fade, x: x + q.dx, y: y - q.dy, s: 0 }),
    );
    if (o.id) {
      const R = RIGS[kind];
      this.hits.push({ id: o.id, kind, x, y: y - (R.h * k) / 2, w: R.w * k, h: R.h * k });
    }
  }
  // a thing held: placed by a point on the holder's own drawing
  held(name, kind, at, x, y, s, k, o) {
    const R = RIGS[kind],
      f = o.flip ? -1 : 1;
    this.put(name, x + (at[0] - R.w / 2) * k * f, y + (R.h - at[1]) * k, s, k, o);
  }
}
