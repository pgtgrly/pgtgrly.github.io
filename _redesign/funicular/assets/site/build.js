/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small box of bricks for things with a body: boxes with a cut edge that catches the light, rods, wheels, and plates cut
// out along any outline. Everything put into one Build is one draw later. Each corner has its place, the piece of a skin
// that is printed there (skins.js), which way it faces, a colour, how much it shines and how much of a lamp it is.
import { PI, cos, sin, hypot } from './paintbox.js';

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const unit = (a) => {
  const n = hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
export const PLACES = ['at', 'uv', 'n', 'colour'];
const FLOATS = 6; // x y z, u v and the skin
const SIZE = FLOATS * 4 + 8;

export class Build {
  f = [];
  b = [];
  n = 0;
  dye = [255, 255, 255];
  glow = 0;
  gloss = 0;
  skin = 0;
  fine = 0.25; // of a skin for each metre
  frame = null; // { o, x, y, z }: where the next things stand and how they are turned

  ink(colour, { glow = 0, gloss = 0, skin = 0, fine = 0.25 } = {}) {
    this.dye = [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255];
    Object.assign(this, { glow, gloss, skin, fine });
    return this;
  }
  in(frame, make) {
    const was = this.frame;
    this.frame = frame;
    make();
    this.frame = was;
    return this;
  }
  corner(p, n, u, v) {
    if (this.frame) {
      const { o, x, y, z } = this.frame;
      p = [0, 1, 2].map((i) => o[i] + x[i] * p[0] + y[i] * p[1] + z[i] * p[2]);
      n = unit([0, 1, 2].map((i) => x[i] * n[0] + y[i] * n[1] + z[i] * n[2]));
    }
    this.f.push(p[0], p[1], p[2], u, v, this.skin);
    this.b.push(n[0] * 127, n[1] * 127, n[2] * 127, this.gloss * 127, ...this.dye, this.glow * 255);
    this.n++;
  }
  // four corners, going round against the clock as seen from outside. `uv` says which part of the skin, or it goes by metres
  quad(a, b, c, d, uv = null, n = null) {
    if (!n) {
      n = unit(cross(minus(b, a), minus(d, a)));
      // two of its corners can be one
      if (hypot(...n) < 0.5) n = unit(cross(minus(c, b), minus(a, b)));
      if (hypot(...n) < 0.5) n = [0, 1, 0];
    }
    let t;
    if (uv) {
      const [u0, v0, u1, v1] = uv;
      t = [
        [u0, v1],
        [u1, v1],
        [u1, v0],
        [u0, v0],
      ];
    } else {
      const k = this.fine,
        flat = Math.abs(n[1]) > 0.8;
      t = [a, b, c, d].map((p) =>
        flat
          ? [p[0] * k, p[2] * k]
          : Math.abs(n[0]) > Math.abs(n[2])
            ? [p[2] * k, -p[1] * k]
            : [p[0] * k, -p[1] * k],
      );
    }
    for (const i of [0, 1, 2, 0, 2, 3]) this.corner([a, b, c, d][i], Array.isArray(n[0]) ? n[i] : n, ...t[i]);
  }
  // a box around x, y, z. `cut`: how much of its edges is taken off
  box(x, y, z, w, h, d, { cut = 0, front = null, bottom = true } = {}) {
    const [a, b, c] = [w / 2, h / 2, d / 2],
      k = Math.min(cut, a * 0.9, b * 0.9, c * 0.9);
    const p = (i, j, l) => [x + i, y + j, z + l];
    const [A, B, C] = [a - k, b - k, c - k];
    this.quad(p(-A, -B, c), p(A, -B, c), p(A, B, c), p(-A, B, c), front);
    this.quad(p(A, -B, -c), p(-A, -B, -c), p(-A, B, -c), p(A, B, -c));
    this.quad(p(a, -B, C), p(a, -B, -C), p(a, B, -C), p(a, B, C));
    this.quad(p(-a, -B, -C), p(-a, -B, C), p(-a, B, C), p(-a, B, -C));
    this.quad(p(-A, b, C), p(A, b, C), p(A, b, -C), p(-A, b, -C));
    if (bottom) this.quad(p(-A, -b, -C), p(A, -b, -C), p(A, -b, C), p(-A, -b, C));
    if (!k) return;
    const was = this.gloss;
    this.gloss = Math.max(was, 0.55);
    for (const s of [-1, 1]) {
      const o = (q) => (s > 0 ? q : [q[1], q[0], q[3], q[2]]);
      // along x, along y, along z
      this.quad(
        ...o([p(-A * s, B, c * 1), p(A * s, B, c), p(A * s, b, C), p(-A * s, b, C)].map((q) => q)).slice(
          0,
          4,
        ),
      );
      this.quad(...[p(A, s * B, -c), p(-A, s * B, -c), p(-A, s * b, -C), p(A, s * b, -C)]);
      this.quad(...[p(s * A, -B, c), p(s * a, -B, C), p(s * a, B, C), p(s * A, B, c)]);
      this.quad(...[p(s * a, B, C), p(s * a, B, -C), p(s * A, b, -C), p(s * A, b, C)]);
    }
    this.gloss = was;
  }
  // from one place to another, as thick as `r`, with `n` sides
  rod(a, b, r, n = 6, r2 = r) {
    const f = unit(minus(b, a)),
      s = unit(cross(f, Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      t = cross(s, f);
    const ring = (o, q, i) => {
      const w = (i / n) * PI * 2,
        d = [0, 1, 2].map((k) => s[k] * cos(w) + t[k] * sin(w));
      return [plus(o, d, q), d];
    };
    for (let i = 0; i < n; i++) {
      const [p, m] = ring(a, r, i),
        [q, o] = ring(a, r, i + 1),
        [u] = ring(b, r2, i + 1),
        [v] = ring(b, r2, i);
      this.quad(q, p, v, u, null, [o, m, m, o]);
    }
  }
  // turned on a lathe: `line` is a list of [how far out, how far along], around the way from `o` along `f`
  lathe(o, f, line, n = 20) {
    f = unit(f);
    const s = unit(cross(f, Math.abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      t = cross(s, f);
    const at = ([r, h], i) => {
      const w = (i / n) * PI * 2;
      return [0, 1, 2].map((k) => o[k] + f[k] * h + (s[k] * cos(w) + t[k] * sin(w)) * r);
    };
    for (let j = 0; j < line.length - 1; j++) {
      const [a, b] = [line[j], line[j + 1]],
        [dr, dh] = [b[0] - a[0], b[1] - a[1]],
        long = hypot(dr, dh) || 1;
      for (let i = 0; i < n; i++) {
        const side = (q) => {
          const w = (q / n) * PI * 2;
          return unit([0, 1, 2].map((k) => ((s[k] * cos(w) + t[k] * sin(w)) * dh - f[k] * dr) / long));
        };
        this.quad(at(a, i + 1), at(a, i), at(b, i), at(b, i + 1), null, [
          side(i + 1),
          side(i),
          side(i),
          side(i + 1),
        ]);
      }
    }
  }
  ball(x, y, z, r, n = 14) {
    const m = Math.max(3, Math.round(n / 2)),
      at = (i, j) => {
        const a = (j / m) * PI,
          w = (i / n) * PI * 2;
        return [sin(a) * cos(w), -cos(a), -sin(a) * sin(w)];
      };
    const put = (d) => [x + d[0] * r, y + d[1] * r, z + d[2] * r];
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const q = [at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1)];
        this.quad(...q.map(put), null, q);
      }
  }
  // an egg: like a ball, but as wide, high and deep as `rx`, `ry` and `rz` say
  egg(x, y, z, rx, ry, rz, n = 10) {
    const was = this.corner;
    this.corner = (p, m, u, v) =>
      was.call(
        this,
        [x + p[0] * rx, y + p[1] * ry, z + p[2] * rz],
        unit([m[0] / rx, m[1] / ry, m[2] / rz]),
        u,
        v,
      );
    this.ball(0, 0, 0, 1, n);
    this.corner = was;
  }
  // a plate cut along outlines (lists of [x, y], solid to their left), from z0 to z1, with a cut edge. `flank`: the colour of its sides
  cut(loops, x, y, z0, z1, k = 1, edge = 0.05, flank = undefined) {
    const inside = loops.map((loop) => {
      const n = loop.length;
      return loop.map((p, i) => {
        const a = loop[(i + n - 1) % n],
          b = loop[(i + 1) % n];
        const u = unit([p[0] - a[0], p[1] - a[1], 0]),
          v = unit([b[0] - p[0], b[1] - p[1], 0]);
        let m = [-(u[1] + v[1]), u[0] + v[0]];
        const long = hypot(...m) || 1,
          open = Math.max(0.5, (m[0] * -v[1] + m[1] * v[0]) / long);
        m = m.map((q) => q / long / open);
        return [p[0] + (m[0] * edge) / k, p[1] + (m[1] * edge) / k];
      });
    });
    const at = (p, z) => [x + p[0] * k, y + p[1] * k, z];
    for (const [a, b, h0, h1] of slices(inside))
      this.quad(at([a[0], h0], z1), at([b[0], h0], z1), at([b[1], h1], z1), at([a[1], h1], z1));
    const { gloss } = this;
    this.gloss = 0.7;
    loops.forEach((loop, l) => {
      for (let i = 0; i < loop.length; i++) {
        const j = (i + 1) % loop.length;
        this.quad(at(loop[i], z1 - edge), at(loop[j], z1 - edge), at(inside[l][j], z1), at(inside[l][i], z1));
      }
    });
    this.gloss = gloss;
    // the sides, in a colour of their own when they get one
    if (flank !== undefined) this.ink(flank);
    for (const loop of loops)
      for (let i = 0; i < loop.length; i++) {
        const p = loop[i],
          q = loop[(i + 1) % loop.length];
        this.quad(at(p, z0), at(q, z0), at(q, z1 - edge), at(p, z1 - edge));
      }
  }
  done(gl) {
    const { n, f, b } = this,
      all = new ArrayBuffer(n * SIZE),
      floats = new Float32Array(all),
      bytes = new Int8Array(all),
      whole = new Uint8Array(all);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < FLOATS; k++) floats[(i * SIZE) / 4 + k] = f[i * FLOATS + k];
      for (let k = 0; k < 4; k++) bytes[i * SIZE + FLOATS * 4 + k] = b[i * 8 + k];
      for (let k = 4; k < 8; k++) whole[i * SIZE + FLOATS * 4 + k] = b[i * 8 + k];
    }
    const vao = gl.createVertexArray(),
      buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
    [
      [3, gl.FLOAT, false, 0],
      [3, gl.FLOAT, false, 12],
      [4, gl.BYTE, true, 24],
      [4, gl.UNSIGNED_BYTE, true, 28],
    ].forEach(([size, kind, whole, from], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, kind, whole, SIZE, from);
    });
    gl.bindVertexArray(null);
    this.f = this.b = null;
    return { vao, n };
  }
}

// a filled outline as trapezoids that lie on each other: [[left below, left above], [right below, right above], below, above]
function slices(loops) {
  const cuts = [],
    edges = [];
  for (const loop of loops)
    loop.forEach(([x, y], i) => {
      const [u, v] = loop[(i + 1) % loop.length];
      cuts.push(y);
      if (Math.abs(v - y) > 1e-6)
        edges.push({ lo: Math.min(y, v), hi: Math.max(y, v), at: (t) => x + ((u - x) * (t - y)) / (v - y) });
    });
  cuts.sort((a, b) => a - b);
  const out = [];
  for (let i = 1; i < cuts.length; i++) {
    const [lo, hi] = [cuts[i - 1], cuts[i]],
      m = (lo + hi) / 2;
    if (hi - lo < 1e-5) continue;
    const row = edges.filter((e) => e.lo < m && e.hi > m).sort((a, b) => a.at(m) - b.at(m));
    for (let j = 1; j < row.length; j += 2)
      out.push([[row[j - 1].at(lo), row[j - 1].at(hi)], [row[j].at(lo), row[j].at(hi)], lo, hi]);
  }
  return out;
}
