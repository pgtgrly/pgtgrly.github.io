/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room: one thing at a time, the liquid on it, everything that falls from it, and the pool it falls into.
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { GL } from './gl.js';
import { game, after, before } from './speller.js';
import { Film, TH } from './film.js';
import { Thread, close } from './strings.js';
import { HALF, EDGE, bake, front, MAIN, DOWN, UP, POST, ROWS, SAMPLES, BLOBS, MW, MH } from './shade.js';
import { FORMS, ORDER, glsl, letters } from './forms.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');
const TAN = 0.36,
  STEP = 1 / 60,
  rnd = rng(5);

const words = (app) => !!app && app === game && !!before && after.length > before.length;
const mould = (k, app) => (k === 'studio' && !words(app) ? 'relief' : k);
const OFF = [0, 0, 0, 0];
// Where the six tins start along each lip. A pair on each pole, a
// procession round the rim, or a shower from the point down to the dune.
const tins = {
  attract: [0.15, 0.85, 0.055, 0.945, 0.23, 0.77],
  orbit: [0.85, 0.94, 0.68, 0.5, 0.28, 0.07],
  pour: [0.5, 0.44, 0.56, 0.32, 0.68, 0.5],
};
// one stop: what stands there and how wet it is
class Stage {
  constructor(w, key, app) {
    this.w = w;
    this.key = key;
    this.app = key === 'studio' ? app : null;
    this.spelling = words(this.app);
    this.emblem = key === 'studio' && !this.spelling;
    this.F = FORMS[key][w.shape || (w.tall ? 'tall' : 'wide')];
    this.tall = w.tall;
    this.threads = [];
    this.age = 0;
    this.slices = 0;
    this.sources = [];
    this.moves = [];
    this.first = true;
    this.up = 1;
    this.build();
  }
  build() {
    const { w, F, key } = this,
      g = w.g,
      [bx, by, bz, hx, hy, hz] = F.box,
      P = w.programs(key),
      rack = this.spelling ? [after.length, before.length, Math.min(0.43, 2.15 / after.length)] : [0, 0, 0],
      L = this.emblem ? w.imprint(F, this.app) : letters(key, F, this.app, rack);
    this.flat = g.tex(L.W, L.H, 'R16F', { data: L.d });
    this.box = { c: [bx, by, bz], h: [hx, hy, hz] };
    this.vals = {
      uFlat: this.flat,
      uFl: L.rect,
      uBc: this.box.c,
      uBh: this.box.h,
      uTall: w.tall ? 1 : 0,
      uAt: F.at,
      uRow: F.row,
      uRack: rack,
      uGap: F.gap,
      uBig: F.big,
      uBar: F.bar,
    };
    const f = (this.film = new Film(
        { x0: bx - hx, y0: by + hy, w: 2 * hx, h: 2 * hy, cell: F.cell },
        ORDER.indexOf(key) + 2,
      )),
      t = g.target(f.W, f.H, 'RGBA16F', { near: true }),
      gl = g.gl;
    g.draw(P.front, { ...this.vals, uFr: [f.x0, f.y0, f.cell, 0], uSize: [f.W, f.H] }, t);
    const px = new Float32Array(f.W * f.H * 4);
    gl.readPixels(0, 0, f.W, f.H, gl.RGBA, gl.FLOAT, px);
    g.free(t);
    this.tex = g.tex(f.W, f.H, 'R16F');
    this.fr = [f.x0 - f.cell / 2, f.y0 + f.cell / 2, 1 / (f.W * f.cell), 1 / (f.H * f.cell)];
    const v = w.tall ? 0.0148 : 0.0142,
      n = [hx, hy, hz].map((h) => Math.min(300, Math.ceil((2 * h) / v / 4) * 4));
    this.vol = g.volume(...n);
    if (this.emblem) {
      this.crew = px;
      this.face = px.slice();
      this.press(L);
    } else this.coat(px);
  }
  recast(app) {
    const L = this.w.imprint(this.F, app);
    this.w.g.put(this.flat, L.d);
    this.app = app;
    this.age = this.next = 0;
    this.settled = false;
    this.sources.length = this.threads.length = 0;
    this.press(L);
  }
  // The front of an extrusion is a flat face and a quarter circle at
  // the edge. Write its height and outward slope into the existing film.
  // No second 3D bake, GPU readback or replacement volume on each tap.
  press({ d, W, H, rect }) {
    const f = this.film,
      px = this.face;
    this.glaze = [this.F.row[0], -0.07, { attract: 1, orbit: 2, pour: 3 }[this.app?.motion] ?? 0, 0];
    px.set(this.crew);
    const kx = W / rect[2],
      ky = H / rect[3];
    for (let j = 1; j < f.H - 1; j++) {
      const y = Math.floor((rect[1] - f.Y(j)) * ky);
      if (y < 1 || y >= H - 1) continue;
      for (let i = 1; i < f.W - 1; i++) {
        const x = Math.floor((f.X(i) - rect[0]) * kx);
        if (x < 1 || x >= W - 1) continue;
        const p = y * W + x;
        if (d[p] >= 0) continue;
        const q = Math.max(0, d[p] + EDGE);
        const z = HALF - EDGE + Math.sqrt(EDGE * EDGE - q * q);
        const o = 4 * (j * f.W + i);
        if (z <= px[o + 2]) continue;
        const nx = (d[p + 1] - d[p - 1]) * kx,
          ny = (d[p - W] - d[p + W]) * ky;
        const a = q / (EDGE * Math.max(1e-6, Math.hypot(nx, ny)));
        px[o] = nx * a;
        px[o + 1] = ny * a;
        px[o + 2] = z;
        px[o + 3] = 3;
      }
    }
    this.coat(px);
  }
  coat(px) {
    const { film: f, key } = this;
    f.ground(px);
    // Every casting arrives with a thin, uneven coat. The fresh pour builds its heavy rims on top.
    if (key !== 'band') for (const c of f.cells) f.h[c] = 0.25 + 0.12 * f.th[c];
    this.land();
    this.kinds = new Map();
    for (const c of f.cells) {
      const k = f.kind[c];
      let q = this.kinds.get(k);
      if (!q) this.kinds.set(k, (q = { x0: 9, x1: -9, y0: 9, y1: -9, n: 0 }));
      const x = f.X(c % f.W),
        y = f.Y((c / f.W) | 0);
      q.n++;
      q.x0 = Math.min(q.x0, x);
      q.x1 = Math.max(q.x1, x);
      q.y0 = Math.min(q.y0, y);
      q.y1 = Math.max(q.y1, y);
    }
    this.fat = key === 'name' ? null : [1, 0.62, 0.8, 0.8, 0.8, 0.8, 0.8, 0.7];
    this.plan();
  }
  // everything comes from above the top of the picture
  get sky() {
    const F = this.F,
      w = this.w;
    return Math.max(F.box[1] + F.box[4] + 0.75, F.pool + (1 - w.low(F)) * w.dist(F) * TAN + 0.14);
  }
  get ready() {
    return this.slices >= this.vol.z;
  }
  // measure the thing into a box of distances, a few slices at a time
  measure(ms) {
    const { w, vol } = this,
      g = w.g,
      P = w.programs(this.key),
      t = performance.now();
    if (ms < 1e3 && !g.ready(P.bake)) return;
    while (this.slices < vol.z) {
      g.slice(vol, this.slices);
      g.draw(P.bake, { ...this.vals, uK: (this.slices + 0.5) / vol.z });
      this.slices++;
      if (ms < 1e3 && (this.slices % 6 === 0 || performance.now() - t > ms)) break;
    }
  }
  free() {
    const g = this.w.g;
    g.free(this.flat);
    g.free(this.tex);
    g.gl.deleteFramebuffer(this.vol.f);
    g.gl.deleteTexture(this.vol.t);
  }
  // the first thing under a point, or -1 for the pool
  under(x, y, z = -9, skip = 0) {
    const f = this.film,
      i = f.i(x),
      m = this.offset(x, y);
    let j = Math.max(1, f.j(y - m[1]));
    if (i < 1 || i > f.W - 2) return -1;
    for (let c = j * f.W + i, n = 0; j < f.H - 1; j++, c += f.W, n++)
      if (n >= skip && f.mask[c] && f.z[c] > z - 0.17) return c;
    return -1;
  }
  land() {
    const f = this.film;
    for (const s of f.sites) {
      const x = s.x,
        y = s.y - f.cell * 3;
      let c = -1,
        i = f.i(x);
      for (let j = f.j(y); j < f.H - 1; j++) {
        const q = j * f.W + i;
        if (j > 0 && f.mask[q] && f.z[q] > s.z - 0.2) {
          c = q;
          break;
        }
      }
      s.land = c;
    }
  }
  part(c) {
    const k = this.film.kind[c];
    return this.moves.find((m) => m.kind.includes(k));
  }
  offset(x, y) {
    for (const m of this.moves)
      if (m.on && Math.abs(x - m.b[0] - m.d[0]) < m.b[2] && Math.abs(y - m.b[1] - m.d[1]) < m.b[3])
        return m.d;
    return [0, 0, 0];
  }
  yOf(c) {
    return this.film.Y((c / this.film.W) | 0) + (this.part(c)?.d[1] || 0);
  }
  // where the liquid comes from when nobody is pouring
  plan() {
    const { F, film: f, key } = this,
      S = this.sources,
      top = this.sky,
      K = this.kinds,
      across = (k, n, o) => {
        const q = K.get(k);
        if (!q) return;
        const line = this.emblem && k === 3 ? tins[this.app?.motion] : null;
        for (let i = 0; i < n; i++) {
          const a = line?.[i] ?? (i + 0.5) / n,
            x = mix(q.x0, q.x1, a) + (((rnd() - 0.5) * (q.x1 - q.x0)) / n) * (line ? 0.09 : 0.35);
          S.push({
            x,
            y: top,
            z: 0.02,
            k,
            b: 2.6,
            sky: 1,
            rate: 0.005,
            drip: 1e-4,
            wide: 0,
            ...o,
            a: line
              ? 0.1 + (this.app.motion === 'attract' ? (i >> 1) * 0.38 : i * 0.17)
              : (o?.a || 0) + rnd() * 0.5,
          });
        }
      };
    if (F.bar)
      for (let i = 0; i < 54; i++)
        S.push({
          x: F.box[0] + (i - 26.5) * 0.25 + (rnd() - 0.5) * 0.16,
          y: top,
          z: 0.02,
          sky: 1,
          a: rnd() * 0.8,
          b: 1.6 + rnd(),
          rate: 0.0011,
          drip: 6e-5 + rnd() * 2.4e-4,
          wide: 0,
        });
    else if (key === 'name' || key === 'band') {
      const n = key === 'band' ? 9 : this.tall ? 9 : 11;
      for (let i = 0; i < n; i++)
        S.push({
          x: mix(F.box[0] - F.box[3] + 0.16, F.box[0] + F.box[3] - 0.16, (i + 0.5) / n) + (rnd() - 0.5) * 0.1,
          y: top,
          z: 0.02,
          sky: 1,
          a: rnd() * 0.35,
          b: this.tall ? 7 : 3.4,
          rate: 0.0036 + rnd() * 0.0018,
          drip: 1.5e-4 + rnd() * 2e-4,
          wide: 0.1 + rnd() * 0.09,
          neck: 1.3,
        });
    } else {
      let i = 0;
      for (const L of this.lettersOf()) {
        const n = Math.max(1, Math.round((L.x1 - L.x0) / 0.15));
        for (let q = 0; q < n; q++) {
          const x = mix(L.x0, L.x1, (q + 0.5) / n) + (((rnd() - 0.5) * (L.x1 - L.x0)) / n) * 0.22,
            c = L.top.get(clamp(f.i(x), f.i(L.x0), f.i(L.x1)));
          if (c === undefined) continue;
          const w = this.wordFoot(x, f.Y((c / f.W) | 0));
          S.push({
            x,
            y: w ?? top,
            sky: w === null,
            z: 0.02,
            k: 1,
            own: c,
            a: rnd() * 0.5 + (w === null ? 0 : 0.15),
            b: 1.85,
            rate: 0.0012,
            wide: 0.045,
            neck: 1.2,
            drip: i++ % 4 === 1 ? 1.2e-4 : 0,
          });
        }
      }
      for (const [k] of K)
        if (k > 1)
          across(
            k,
            key === 'links' ? (k === 7 ? 6 : 2) : key === 'studio' ? [6, 3, 3, 2][k - 3] : k === 2 ? 5 : 3,
            {
              a: 0.7,
              b: key === 'links' ? 2.8 : 4.4,
              rate: key === 'links' ? 0.0013 : k === 4 || k === 5 ? 0.003 : 0.0022,
              drip: 0,
              wide: 0.03,
              past: 1,
            },
          );
    }
    for (const s of S) {
      const q = s.past ? K.get(s.k) : null;
      s.cell = s.own ?? (q ? this.topOf(s.x, s.k) : this.under(s.x, F.box[1] + F.box[4]));
      if (q && s.cell >= 0) {
        const w = this.wordFoot(s.x, f.Y((s.cell / f.W) | 0));
        s.y = w ?? top;
        s.sky = w === null;
        s.z = f.z[s.cell] - 0.02;
        if (this.key === 'links') s.z = f.z[s.cell] + 0.02;
      }
    }
  }
  // every letter, or run of letters that touch, on its own: so that each one gets some
  lettersOf() {
    const f = this.film,
      { W, H, mask, kind } = f,
      seen = new Uint8Array(W * H),
      out = [];
    for (const c0 of f.cells) {
      if (kind[c0] !== 1 || seen[c0]) continue;
      seen[c0] = 1;
      const q = [c0],
        top = new Map();
      let a = W,
        b = 0;
      for (let n = 0; n < q.length; n++) {
        const c = q[n],
          i = c % W;
        if (i < a) a = i;
        if (i > b) b = i;
        const t = top.get(i);
        if (t === undefined || c < t) top.set(i, c);
        for (const e of [c - 1, c + 1, c - W, c + W])
          if (e >= 0 && e < W * H && mask[e] && kind[e] === 1 && !seen[e]) {
            seen[e] = 1;
            q.push(e);
          }
      }
      if (q.length > 40) out.push({ x0: f.X(a), x1: f.X(b), top });
    }
    return out;
  }
  // the underside of the word right above a place
  wordFoot(x, y) {
    const f = this.film,
      i = clamp(f.i(x), 1, f.W - 2);
    for (let j = f.j(y) - 2; j > 1; j--) {
      const c = j * f.W + i;
      if (f.mask[c] && f.kind[c] === 1) return f.Y(j) - f.cell;
    }
    return null;
  }
  topOf(x, k) {
    const f = this.film,
      i = clamp(f.i(x), 1, f.W - 2);
    for (let j = 1; j < f.H - 1; j++) {
      const c = j * f.W + i;
      if (f.mask[c] && f.kind[c] === k) return c;
    }
    return -1;
  }
  thread(x, y, z, o = {}) {
    const t = new Thread(x, y, z, o);
    t.floor = this.F.pool - 1.2;
    t.cell = o.cell ?? -1;
    t.onland = this.onland;
    t.land = t.cell >= 0 ? this.yOf(t.cell) : this.F.pool;
    this.threads.push(t);
    return t;
  }
  onland = (x, y, z, v, sp, t) => {
    if (t.cell >= 0) {
      const w = t.wide || 0,
        m = this.part(t.cell)?.d;
      if (m) {
        x -= m[0];
        y -= m[1];
      }
      if (w) for (let i = -1; i < 2; i++) this.film.add(x + i * w * 0.55, y, v / 3, 4);
      else this.film.add(x, y, v, v > 2e-5 ? 5 : 4);
      if (sp > 1.2 && v > 1e-5) this.w.hear?.('pat', x, v);
    } else this.w.splash(x, z, v, sp);
  };
  // now and then somebody up there walks across with a full tin
  walk() {
    const q = this.kinds.get(1) || this.kinds.get(3),
      dir = rnd() < 0.5 ? 1 : -1,
      T = 5 + rnd() * 2,
      x = dir > 0 ? q.x0 + 0.05 : q.x1 - 0.05;
    this.sources.push({
      x,
      vx: (dir * (q.x1 - q.x0 - 0.1)) / T,
      y: this.sky,
      sky: 1,
      z: 0.04,
      cell: this.under(x, this.F.box[1] + this.F.box[4]),
      a: this.age,
      b: this.age + T,
      rate: 0.0034,
      drip: 0,
      wide: 0.035,
      neck: 1.1,
      once: 1,
    });
    this.next = this.age + 16 + rnd() * 12;
  }
  // pour on one part from above, for a while
  wash(k, s = 1.6) {
    const q = this.kinds.get(k);
    if (!q) return;
    for (let i = 0; i < 3; i++) {
      const x = mix(q.x0, q.x1, (i + 0.5) / 3),
        c = this.topOf(x, k);
      if (c >= 0)
        this.sources.push({
          x,
          y: this.wordFoot(x, this.film.Y((c / this.film.W) | 0)) ?? this.sky,
          z: this.film.z[c] - 0.01,
          cell: c,
          a: this.age,
          b: this.age + s,
          rate: 0.0026,
          drip: 0,
          wide: 0.05,
          once: 1,
        });
    }
  }
  step(dt) {
    const f = this.film,
      up = this.up,
      top = this.sky;
    this.age += dt;
    f.up = up;
    if (Math.abs(top - (this.top ??= top)) > 0.03) {
      this.top = top;
      for (const s of this.sources)
        if (s.sky) {
          s.y = top;
          if (s.t) s.t.y = top;
        }
    }
    if (this.age > (this.next ||= 15) && up > 0 && !this.quietly) this.walk();
    for (let i = this.sources.length - 1; i >= 0; i--) {
      const s = this.sources[i];
      if (s.vx && this.age > s.a) {
        s.x += s.vx * dt;
        if (s.t) {
          s.t.x = s.x;
          s.t.cell = s.cell = this.under(s.x, this.F.box[1] + this.F.box[4]);
          s.t.land = s.cell >= 0 ? this.yOf(s.cell) : this.F.pool;
        }
      }
      const on = this.age > s.a && this.age < s.b && up > 0,
        slow = s.drip && this.age >= s.b && up > 0;
      if (on || slow) {
        if (!s.t) {
          s.t = this.thread(s.x, s.y, s.z, { cell: s.cell, wide: s.wide });
          s.t.neck = s.neck || 1;
        }
        const env = on ? Math.min(1, (this.age - s.a) * 3) * smooth(0, 0.5, s.b - this.age + 0.05) : 0;
        s.t.jet = on ? 0.55 * env : 0;
        s.t.feed(
          Math.max(
            on ? s.rate * env : 0,
            s.drip * (0.6 + 0.8 * (0.5 + 0.5 * Math.sin(this.age * 0.23 + s.x * 5))),
          ) * dt,
        );
        s.t.wide = (s.wide || 0) * env;
        s.t.near = on ? 0 : 0;
      } else if (s.t && s.once) {
        s.t.held = this.loose(s.t);
        this.sources.splice(i, 1);
      } else if (s.t && !s.drip) {
        s.t.held = this.loose(s.t);
        s.t = null;
        if (this.age > s.b) this.sources.splice(i, 1);
      }
    }
    f.step(dt);
    for (const s of f.sites) {
      if (s.vol > 0 && up > 0) {
        if (!s.t || s.t.gone) {
          s.t = this.thread(s.x, s.y, s.z - 0.035, { cell: s.land });
          s.t.site = s;
        }
        const m = this.part(s.c)?.d;
        if (m) {
          s.t.x = s.x + m[0];
          s.t.y = s.y + m[1];
          if (s.land < 0 || this.part(s.land)?.on !== true) s.t.moving = 1;
        }
        s.t.feed(s.vol);
        s.vol = 0;
      }
    }
    if (up < 0)
      for (const s of f.tops())
        if (s.vol > 0) {
          const m = this.part(s.c)?.d || [0, 0, 0];
          if (!s.t || s.t.gone) {
            s.t = this.thread(s.x, s.y, s.z - 0.04, {});
            s.t.flip = true;
            s.t.site = s;
            s.t.land = null;
          }
          s.t.x = s.x + m[0];
          const y = s.y + m[1],
            dy = y - s.t.y;
          if (dy) {
            s.t.y = y;
            for (let i = 0; i < s.t.Y.length; i++) s.t.Y[i] += dy;
          }
          s.t.floor = 2 * y - (this.F.box[1] + this.F.box[4] + 1.1);
          s.t.feed(s.vol * 1.6);
          s.vol = 0;
        }
    if (up < 0)
      for (const t of this.threads)
        if (t.back > 0) {
          if (t.site && !t.flip) {
            let n = 0;
            for (const [, w] of t.site.near) n += w;
            const u = t.back / (TH * f.cell * f.cell * (n || 1));
            for (const [c, w] of t.site.near) f.h[c] = Math.min(1.6, f.h[c] + u * w);
          }
          t.back = 0;
        }
    if (up > 0 && this.was < 0)
      for (const t of this.threads)
        if (t.flip) {
          for (let i = 1; i < t.Y.length && this.w.blobs.length < BLOBS - 1; i += 3)
            this.w.blobs.push({
              p: [t.X[i], 2 * t.y - t.Y[i], t.Z[i]],
              v: [0, 0.3, 0],
              r: 0.008 + rnd() * 0.014,
              a: 0,
            });
          t.gone = true;
        }
    this.was = up;
    for (const t of this.threads) if (t.cell >= 0 && this.moves.length) t.land = this.yOf(t.cell);
    const out = [];
    for (const t of this.threads) t.step(dt, out, t.flip ? -up * 0.7 : up);
    for (const t of out) {
      if (t.flip) {
        t.land = null;
        continue;
      }
      t.cell = t.land === this.F.pool ? -1 : this.under(t.x, t.Y[0]);
      t.land = t.cell >= 0 ? this.yOf(t.cell) : this.F.pool;
    }
    if (out.length) this.threads.push(...out);
    if (this.threads.some((t) => t.gone) || this.threads.length > ROWS)
      this.threads = this.threads.filter(
        (t) => !t.gone && !(t.held && t.site && t.hang < 1e-7 && t.Y.length === 1 && ((t.site.t = null), 1)),
      );
    if (this.threads.length > ROWS) {
      const T = this.threads,
        own = new Set(this.sources.map((s) => s.t));
      this.threads = T.filter((t, i) => t.held || t.mine || own.has(t) || i > T.length - ROWS * 0.5).slice(
        -ROWS,
      );
    }
  }
  loose(t) {
    if (t.Y.length < 2) {
      t.gone = true;
      return false;
    }
    return false;
  }
}

export class World {
  constructor(canvas, { tall = false, still = false } = {}) {
    this.c = canvas;
    this.g = new GL(canvas);
    this.tall = tall;
    this.still = still;
    this.P = {};
    this.stages = new Map();
    this.imprints = new Map();
    this.at = null;
    this.t = 0;
    this.cover = 0;
    this.scale = 0.7;
    this.blobs = [];
    this.rings = Array.from({ length: 10 }, () => [0, 0, 0, 0]);
    this.ringN = 0;
    this.look = [0, 0];
    this.eye = [0, 0];
    this.flash = 0;
    this.lit = 1;
    this.tremble = 0;
    this.acc = 0;
    this.origin = null;
    this.used = 0;
    const g = this.g;
    this.main = g.start(MAIN);
    this.down = g.start(DOWN);
    this.upP = g.start(UP);
    this.post = g.start(POST);
    this.rows = new Float32Array(ROWS * SAMPLES * 4);
    this.map = new Uint8Array(MW * MH * 4);
    this.d1 = new Float32Array(MW * MH);
    this.d2 = new Float32Array(MW * MH);
    this.tRow = g.tex(SAMPLES, ROWS, 'RGBA16F');
    this.tMap = g.tex(MW, MH, 'RGBA8', { near: true });
  }
  programs(k) {
    return (this.P[k] ||= { bake: this.g.start(bake(glsl(k))), front: this.g.start(front(glsl(k))) });
  }
  get compiled() {
    const g = this.g;
    return [this.main, this.down, this.upP, this.post].every((q) => g.ready(q));
  }
  // Only a small flat field is kept per picture. The figures, the film
  // grid and their heavy three-dimensional texture are common to all of them.
  imprint(F, app) {
    if (this.imprints.has(app)) return this.imprints.get(app);
    const field = letters('studio', F, app, [0]);
    if (this.imprints.size >= 4) this.imprints.delete(this.imprints.keys().next().value);
    this.imprints.set(app, field);
    return field;
  }
  ready(k, app = this.app) {
    return this.stages.get(mould(k, app))?.ready;
  }
  stage(k, app = this.app) {
    const id = mould(k, app);
    let s = this.stages.get(id);
    if (!s) {
      s = new Stage(this, k, app);
      this.stages.set(id, s);
    } else if (s.emblem && s.app !== app) s.recast(app);
    s.seen = ++this.used;
    if (this.stages.size > 3) {
      const [key, old] = [...this.stages]
        .filter(([, it]) => it !== this.at && it !== s)
        .sort((a, b) => a[1].seen - b[1].seen)[0];
      old.free();
      this.stages.delete(key);
    }
    return s;
  }
  go(k) {
    const s = this.stage(k);
    const changed = k === 'studio' && this.served !== this.app;
    if (this.at === s && !changed) return s;
    if (changed) {
      s.fresh = true;
      this.served = this.app;
    }
    this.at = s;
    this.shownAt = this.t;
    this.blobs.length = 0;
    for (const r of this.rings) r[3] = 0;
    this.endPour();
    return s;
  }
  reset(tall) {
    for (const s of this.stages.values()) s.free();
    this.stages.clear();
    this.imprints.clear();
    this.tall = tall;
    this.at = null;
    this.endPour();
  }
  size(w, h, scale = this.scale) {
    const g = this.g,
      c = this.c,
      dpr = (this.dpr = Math.min(
        devicePixelRatio || 1,
        lowPower ? 1 : 2,
        Math.sqrt((lowPower ? 9e5 : 3.6e6) / (w * h)),
      ));
    this.cssW = w;
    this.cssH = h;
    const W = Math.max(2, Math.round(w * dpr)),
      H = Math.max(2, Math.round(h * dpr));
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    this.scale = scale;
    const a = Math.max(2, Math.round(W * scale)),
      b = Math.max(2, Math.round(H * scale));
    if (this.hdr?.w === a && this.hdr?.h === b) return;
    g.free(this.hdr);
    this.mips?.forEach((m) => g.free(m));
    this.hdr = g.target(a, b, 'RGBA16F');
    this.mips = [];
    for (let i = 0, x = a, y = b; i < 5; i++) {
      x = Math.max(2, x >> 1);
      y = Math.max(2, y >> 1);
      this.mips.push(g.target(x, y, 'RGBA16F'));
    }
  }
  // how big and how high: as wide as it can be, and always clear of the links along the top. The part of the window that is always in view is what counts, not the taller picture behind it
  get vis() {
    return Math.min(this.svh || this.cssH, this.cssH);
  }
  low(F) {
    return F.vh ? F.line : 1 - ((1 - F.line) * this.vis) / this.cssH;
  }
  dist(F) {
    const asp = this.cssW / this.cssH,
      S = this.vis;
    return F.vh
      ? Math.max(F.vh / TAN, F.fit ? F.fit / (asp * TAN) : 0)
      : this.cssH /
          (2 *
            TAN *
            Math.min(
              this.cssW / (2 * F.hw),
              this.tall ? (((1 - F.line) / 2) * S - 76) / (F.top - F.pool) : S / (2 * (F.hh || 1.52)),
            ));
  }
  frame() {
    const F = this.at.F,
      asp = this.cssW / this.cssH,
      D = this.dist(F),
      ey = 0.22,
      line = this.low(F);
    return (this.cam = { D, asp, ey, off: (F.pool - ey) / (D * TAN) - line });
  }
  // a place on the screen (css pixels) to the plane at depth z, and back
  toWorld(x, y, z = 0) {
    const { D, asp, ey, off } = this.cam,
      k = (D - z) * TAN,
      sx = ((x / this.cssW) * 2 - 1) * asp,
      sy = 1 - (y / this.cssH) * 2 + off;
    return [this.eye[0] * (z / D) + sx * k, ey + sy * k];
  }
  toScreen(x, y, z = 0) {
    const { D, asp, ey, off } = this.cam,
      k = (D - z) * TAN;
    return [
      (((x - this.eye[0] * (z / D)) / k / asp + 1) / 2) * this.cssW,
      ((1 - ((y - ey) / k - off)) / 2) * this.cssH,
    ];
  }
  splash(x, z, v, sp) {
    if (v < 1e-7) return;
    const big = clamp(Math.cbrt(v / 4e-5), 0, 1.6);
    if (sp > 0.8 || rnd() < 0.035) {
      this.rings[(this.ringN = (this.ringN + 1) % 10)] = [x, z, 0, sp > 0.8 ? 0.35 + big * 0.6 : 0.22];
      if (sp > 0.8) this.hear?.('plip', x, v);
    }
    if (sp > 1.7 && v > 1.4e-5 && this.blobs.length < BLOBS - 4)
      for (let i = 0, n = 2 + ((rnd() * 3) | 0); i < n; i++) {
        const a = rnd() * TAU,
          q = 0.16 + rnd() * 0.3;
        this.blobs.push({
          p: [x, this.at.F.pool + 0.01, z],
          v: [Math.cos(a) * q, 0.55 + rnd() * 0.75, Math.sin(a) * q],
          r: 0.008 + rnd() * 0.012 * big,
          a: 0,
        });
      }
  }
  // A tap gives the paint a fixed source for a short time.
  pour(x, y) {
    this.endPour();
    this.origin = [x, y];
    this.age = 0;
    this.look = [(x / this.cssW) * 2 - 1, (y / this.cssH) * 2 - 1];
  }
  endPour() {
    if (this.hand) {
      this.hand.held = false;
      this.hand.gone = this.hand.Y.length < 2;
      this.hand = null;
      this.hear?.('run', 0, 0);
    }
    this.origin = null;
    this.look = [0, 0];
  }
  stream(dt) {
    const s = this.at,
      P = this.origin;
    if (!P || !this.cam || !s.ready) return;
    this.age += dt;
    if (this.age > 0.6) return this.endPour();
    const [x, y] = this.toWorld(P[0], P[1], 0.1);
    const f = s.film,
      i = f.i(x),
      j = f.j(y - s.offset(x, y)[1]),
      inside = i > 0 && j > 0 && i < f.W - 1 && j < f.H - 1,
      c = j * f.W + i,
      on = inside && f.mask[c],
      z = on ? f.z[c] + 0.045 : 0.12;
    if (!this.hand || this.hand.gone) {
      this.hand = s.thread(x, y, z, { mine: true });
      this.hand.hang = 2.6e-5;
    }
    const h = this.hand,
      k = 1 - Math.exp(-dt * 22);
    h.x += (x - h.x) * k;
    h.y += (y + 0.07 - h.y) * k;
    h.z += (z - h.z) * k * 0.6;
    const u = s.under(h.x, h.y - 0.02, h.z - 0.1);
    h.cell = u;
    h.land = u >= 0 ? Math.min(s.yOf(u), h.y - 0.035) : s.F.pool;
    h.feed(0.0062 * Math.min(1, 0.35 + this.age * 2) * dt);
    h.near = 1;
    this.poured = (this.poured || 0) + dt;
    this.hear?.('run', x, 1);
  }
  tick(dt) {
    const s = this.at;
    this.t += dt;
    s.step(dt);
    this.stream(dt);
    this.play?.(dt, s);
    this.flash *= Math.exp(-dt * 3.2);
    this.tremble *= Math.exp(-dt * 1.5);
    for (const r of this.rings)
      if (r[3] > 0) {
        r[2] += dt;
        if (r[2] > 4.5) r[3] = 0;
      }
    const up = s.up;
    for (const b of this.blobs) {
      b.a += dt;
      b.v[1] -= 3.1 * up * dt * (up < 0 ? 0.45 : 1);
      for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt;
      if (up > 0 && b.p[1] < s.F.pool) {
        b.dead = 1;
        this.rings[(this.ringN = (this.ringN + 1) % 10)] = [b.p[0], b.p[2], 0, 0.3];
      }
      if (b.p[1] > 3.4) b.dead = 1;
    }
    if (this.blobs.some((b) => b.dead)) this.blobs = this.blobs.filter((b) => !b.dead);
    if (up < 0) {
      const f = s.film;
      if (rnd() < dt * 11 && this.blobs.length < BLOBS - 2) {
        const c = f.cells[(rnd() * f.cells.length) | 0];
        if (f.h[c] > 0.08) {
          const m = s.part(c)?.d || [0, 0, 0];
          this.blobs.push({
            p: [f.X(c % f.W) + m[0], f.Y((c / f.W) | 0) + m[1], f.z[c] + 0.02],
            v: [0, 0.1, 0.05],
            r: 0.012 + rnd() * 0.022,
            a: 0,
          });
        }
      }
      if (rnd() < dt * 7 && this.blobs.length < BLOBS - 2)
        this.blobs.push({
          p: [(rnd() - 0.5) * 3.4, s.F.pool, (rnd() - 0.2) * 0.9],
          v: [0, 0.25, 0],
          r: 0.015 + rnd() * 0.03,
          a: 0,
        });
    }
  }
  // where every thread is, written down for the picture
  write() {
    const s = this.at,
      { rows, map, d1, d2 } = this,
      F = s.F,
      half = this.cam.D * TAN * this.cam.asp + 0.4,
      x0 = -half,
      x1 = half,
      y0 = s.sky,
      y1 = F.pool - 0.1,
      dy = (y0 - y1) / SAMPLES,
      wx = (x1 - x0) / MW,
      wy = (y0 - y1) / MH,
      diag = Math.hypot(wx, wy) / 2;
    this.win = [x0, y0, 1 / (x1 - x0), 1 / (y0 - y1)];
    d1.fill(9);
    d2.fill(9);
    map.fill(255);
    const list = s.threads.filter((t) => !t.gone && (t.Y.length > 1 || t.hang > 5e-7)).slice(-ROWS);
    let n = 0;
    rows.fill(0, 0, SAMPLES * 4 * Math.max(list.length, this.lastN || 0));
    this.lastN = list.length;
    const mark = (id, i, j, d) => {
      const c = j * MW + i;
      if (d < d1[c]) {
        if (map[c * 4] !== id) {
          d2[c] = d1[c];
          map[c * 4 + 1] = map[c * 4];
        }
        d1[c] = d;
        map[c * 4] = id;
      } else if (d < d2[c] && map[c * 4] !== id) {
        d2[c] = d;
        map[c * 4 + 1] = id;
      }
    };
    for (const t of list) {
      const row = rows.subarray(n * SAMPLES * 4, (n + 1) * SAMPLES * 4);
      t.draw(row, y0 - dy / 2, dy, SAMPLES);
      close(row, SAMPLES, dy);
      for (let j = 0; j < MH; j++) {
        const k = Math.min(SAMPLES - 1, (((j + 0.5) * wy) / dy) | 0) * 4,
          r = row[k],
          x = row[k + 1],
          w = row[k + 3];
        if (r < -0.26 || r === 0) continue;
        const reach = 0.25 + diag + w + Math.max(r, 0),
          a = Math.max(0, Math.floor((x - reach - x0) / wx)),
          b = Math.min(MW - 1, Math.ceil((x + reach - x0) / wx));
        for (let i = a; i <= b; i++) {
          const q = Math.max(Math.abs(x0 + (i + 0.5) * wx - x) - w, 0),
            d = r > 0 ? q - r : Math.hypot(q, r);
          if (d < 0.25 + diag) mark(n, i, j, d);
        }
      }
      n++;
    }
    const B = (this.blobV ||= new Float32Array(BLOBS * 4));
    B.fill(0);
    this.blobs.slice(0, BLOBS).forEach((b, k) => {
      B.set([...b.p, b.r], k * 4);
      const R = b.r + 0.25 + diag,
        a = Math.max(0, Math.floor((b.p[0] - R - x0) / wx)),
        e = Math.min(MW - 1, Math.ceil((b.p[0] + R - x0) / wx)),
        c = Math.max(0, Math.floor((y0 - b.p[1] - R) / wy)),
        d = Math.min(MH - 1, Math.ceil((y0 - b.p[1] + R) / wy));
      for (let j = c; j <= d; j++)
        for (let i = a; i <= e; i++) {
          const q = Math.hypot(x0 + (i + 0.5) * wx - b.p[0], y0 - (j + 0.5) * wy - b.p[1]) - b.r;
          if (q < 0.25 + diag) mark(128 + k, i, j, q);
        }
    });
    for (let c = 0; c < MW * MH; c++) map[c * 4 + 2] = clamp((d1[c] - diag) * 1020, 0, 255);
    const g = this.g;
    if (n) g.put(this.tRow, rows, n);
    g.put(this.tMap, map);
    g.put(s.tex, s.film.picture(s.fat));
  }
  draw() {
    const g = this.g,
      s = this.at,
      { D, asp, ey, off } = this.frame();
    this.write();
    const M = (this.shift ||= new Float32Array(16)),
      MB = (this.bounds ||= new Float32Array(16));
    MB.fill(0);
    let active = 0;
    for (let i = 0; i < Math.min(s.moves.length, 4); i++) {
      const m = s.moves[i];
      if (!m.on) continue;
      M.set(m.d, i * 4);
      MB.set(m.b, i * 4);
      active++;
    }
    if (s.emblem) s.glaze[3] = this.still ? 0.4 : this.t - this.shownAt;
    const R = (this.ringV ||= new Float32Array(40));
    this.rings.forEach((r, i) => R.set(r, i * 4));
    const F = s.F,
      h = this.eye[0],
      v = this.eye[1],
      q = F.quiet || [],
      T = (x) => (x === undefined ? 99 : x / (D * TAN));
    g.draw(
      this.main,
      {
        uRes: [this.hdr.w, this.hdr.h],
        uEye: [h, ey + v, D],
        uX: [1, 0, 0],
        uY: [0, 1, 0],
        uZ: [h / D, v / D, 1],
        uTan: TAN,
        uT: this.t,
        uOn: s.ready ? 1 : 0,
        uPool: F.pool,
        uLit: this.lit,
        uFlash: this.flash,
        uFlashAt: this.flashAt || [0, 0, 1],
        uTall: this.tall ? 1 : 0,
        uShift: 0,
        uFocus: D - 0.15,
        uTremble: this.tremble,
        uCover: this.cover,
        uOff: off,
        uDim: F.dim === undefined ? -2 : 1 - ((1 - F.dim) * this.vis) / this.cssH,
        uQTop: F.under === undefined ? 9 : (F.under - ey) / (D * TAN) - off,
        uQuiet: [T(q[0]), T(q[1]), T(q[2]), T(q[3])],
        uMoves: active,
        uBc: s.box.c,
        uBh: s.box.h,
        tVol: s.vol,
        tCast: s.flat,
        uCast: s.emblem ? s.vals.uFl : OFF,
        uGlaze: s.glaze ?? OFF,
        tFilm: s.tex,
        tRow: this.tRow,
        tMap: this.tMap,
        uFr: s.fr,
        uWin: this.win,
        uBlob: this.blobV,
        uRing: R,
        uMove: M,
        uMoveBox: MB,
      },
      this.hdr,
    );
    const m = this.mips;
    let from = this.hdr;
    m.forEach((t, i) => {
      g.draw(this.down, { t: from, px: [1 / from.w, 1 / from.h], uCut: i ? 0 : 1.1 }, t);
      from = t;
    });
    if (!this.ups || this.ups[0].w !== m[0].w || this.ups[0].h !== m[0].h) {
      this.ups?.forEach((t) => g.free(t));
      this.ups = m.slice(0, 4).map((t) => g.target(t.w, t.h, 'RGBA16F'));
    }
    let up = m[4];
    for (let i = 3; i >= 0; i--) {
      g.draw(this.upP, { t: up, b: m[i], px: [1 / up.w, 1 / up.h], k: 1 }, this.ups[i]);
      up = this.ups[i];
    }
    g.draw(
      this.post,
      {
        t: this.hdr,
        b: up,
        px: [1 / this.hdr.w, 1 / this.hdr.h],
        uT: this.t,
        uFocus: D - 0.15,
        uSoft: Math.min(7, 2.4 * this.dpr * this.scale),
        uAsp: asp,
        uGrain: 0.035,
      },
      null,
    );
  }
}
export { TAN, STEP };
