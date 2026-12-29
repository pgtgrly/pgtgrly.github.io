/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Builds everything solid on the table: turned pieces, bent wire, cut sheets, blocks. One heap of triangles, drawn in one go.
// A corner is 9 numbers and 4 bytes: place, normal, u v, then material, moving part, and two spare bytes.
const { cos, hypot, PI, sin, sqrt } = Math;
export const STRIDE = 36;

export class Mesh {
  constructor(room = 1 << 16, lean = false) {
    this.lean = lean;
    this.rings = [];
    this.count = 0;
    this.f = new Float32Array(room * 9);
    this.b = new Uint8Array(this.f.buffer);
    this.n = 0;
    this.index = new Uint16Array(room * 5);
    this.mat = 0;
    this.part = 0;
    this.extra = 0;
    this.move = null; // place, turn about y, size, tilt about x
  }
  // what the next pieces are made of, and where they go
  as(mat, { part = 0, extra = 0 } = {}) {
    Object.assign(this, { mat, part, extra });
    return this;
  }
  // tilt: first over the x axis; a quarter turn stands a sheet up, with its -z at the top and its upper side to the player
  at(x = 0, y = 0, z = 0, turn = 0, size = 1, tilt = 0) {
    this.move = [x, y, z, cos(turn), sin(turn), size, cos(tilt), sin(tilt)];
    return this;
  }
  corner(x, y, z, nx, ny, nz, u = 0, v = 0) {
    if ((this.n + 1) * 9 > this.f.length) {
      const f = new Float32Array(this.f.length * 2);
      f.set(this.f);
      this.f = f;
      this.b = new Uint8Array(f.buffer);
    }
    const o = this.n * 9;
    if (this.move) {
      const [mx, my, mz, c, s, k, tc, ts] = this.move;
      [y, z] = [y * tc - z * ts, y * ts + z * tc];
      [ny, nz] = [ny * tc - nz * ts, ny * ts + nz * tc];
      [x, y, z] = [mx + (x * c + z * s) * k, my + y * k, mz + (z * c - x * s) * k];
      [nx, nz] = [nx * c + nz * s, nz * c - nx * s];
    }
    const f = this.f;
    f[o] = x;
    f[o + 1] = y;
    f[o + 2] = z;
    f[o + 3] = nx;
    f[o + 4] = ny;
    f[o + 5] = nz;
    f[o + 6] = u;
    f[o + 7] = v;
    const slot = o * 4 + 32;
    this.b[slot] = this.mat;
    this.b[slot + 1] = this.part;
    this.b[slot + 2] = this.extra;
    return this.n++;
  }
  // Reserve the fixed restart value. A longer custom table can still
  // cross the 65,535-corner boundary without wrapping an index.
  face(a, b, c, d) {
    const first = this.count;
    const last = (this.count += d === undefined ? 3 : 6);
    const wide = this.n > 65535;
    if (last > this.index.length || (wide && this.index.BYTES_PER_ELEMENT === 2)) {
      const n = Math.max(this.index.length, last <= this.index.length ? last : this.index.length * 2);
      const grown = wide ? new Uint32Array(n) : new Uint16Array(n);
      grown.set(this.index);
      this.index = grown;
    }
    const index = this.index;
    index[first] = a;
    index[first + 1] = b;
    index[first + 2] = c;
    if (d !== undefined) {
      index[first + 3] = a;
      index[first + 4] = c;
      index[first + 5] = d;
    }
  }
  // Turned parts, wires and figures share their angular samples.
  ring(n, from = 0, to = PI * 2) {
    const whole = from === 0 && to === PI * 2;
    if (whole && this.rings[n]) return this.rings[n];
    const points = [];
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n;
      points.push([cos(t), sin(t)]);
    }
    if (whole) this.rings[n] = points;
    return points;
  }
  // a turned piece: outline as [radius, height], from the bottom up; a point given twice makes an edge
  turn(line, seg = 32, { from = 0, to = PI * 2 } = {}) {
    if (this.lean && seg > 12) seg = 2 * Math.round(seg / 3);
    const circle = this.ring(seg, from, to);
    const rows = [];
    for (let i = 0; i < line.length; i++) {
      const [r, y] = line[i];
      const same = (k) => line[k] && hypot(line[k][0] - r, line[k][1] - y) < 1e-6;
      const a = same(i - 1) || !line[i - 1] ? line[i] : line[i - 1];
      const b = same(i + 1) || !line[i + 1] ? line[i] : line[i + 1];
      const l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nr, ny] = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      const row = [];
      for (let k = 0; k <= seg; k++) {
        const [c, s] = circle[k];
        row.push(this.corner(c * r, y, s * r, c * nr, ny, s * nr, c * r, s * r));
      }
      rows.push(row);
      if (i && !same(i - 1))
        for (let k = 0; k < seg; k++)
          this.face(rows[i - 1][k], rows[i][k], rows[i][k + 1], rows[i - 1][k + 1]);
    }
    return this;
  }
  // wire, rubber: a round bar along points
  wire(pts, r, { sides = 8, closed = false, flat = 1 } = {}) {
    if (this.lean && sides > 6) sides = Math.max(6, 2 * Math.round(sides * 0.33));
    const circle = this.ring(sides);
    const n = pts.length;
    const rows = [];
    const cut = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const unit = (a) => {
      const l = hypot(...a) || 1;
      return a.map((v) => v / l);
    };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let up = null;
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)];
      const b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const t = unit(cut(b, a));
      if (!up) up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const side = unit(cross(t, up));
      up = cross(side, t);
      const row = [];
      for (let k = 0; k <= sides; k++) {
        const [c, s] = circle[k];
        const [x, y, z] = pts[i];
        row.push(
          this.corner(
            x + (side[0] * c + up[0] * s * flat) * r,
            y + (side[1] * c + up[1] * s * flat) * r,
            z + (side[2] * c + up[2] * s * flat) * r,
            side[0] * c + up[0] * s,
            side[1] * c + up[1] * s,
            side[2] * c + up[2] * s,
            i,
            k / sides,
          ),
        );
      }
      rows.push(row);
    }
    for (let i = 0; i < n - (closed ? 0 : 1); i++)
      for (let k = 0; k < sides; k++) {
        const [a, b] = [rows[i], rows[(i + 1) % n]];
        this.face(a[k], a[k + 1], b[k + 1], b[k]);
      }
    if (!closed)
      for (const [row, i, s] of [
        [rows[0], 0, 1],
        [rows[n - 1], n - 1, -1],
      ]) {
        const t = unit(cut(pts[i ? n - 1 : 0], pts[i ? n - 2 : 1]));
        const mid = this.corner(...pts[i], ...t);
        for (let k = 0; k < sides; k++)
          s > 0 ? this.face(mid, row[k + 1], row[k]) : this.face(mid, row[k], row[k + 1]);
      }
    return this;
  }
  // a rounded lump: an egg for n = 2, a box with soft corners for more
  blob([x, y, z], [rx, ry, rz], { n = 2, seg = 28 } = {}) {
    if (this.lean && seg > 12) seg = 2 * Math.round(seg / 3);
    const circle = this.ring(seg);
    const rows = [];
    const half = seg >> 1;
    for (let j = 0; j <= half; j++) {
      const b = (j / half) * PI;
      const row = [];
      const lat = sin(b),
        dy = cos(b);
      for (let i = 0; i <= seg; i++) {
        const dx = lat * circle[i][0],
          dz = lat * circle[i][1];
        const px = Math.abs(dx / rx),
          py = Math.abs(dy / ry),
          pz = Math.abs(dz / rz);
        const l =
          n === 2 ? 1 / Math.sqrt(px * px + py * py + pz * pz) : (px ** n + py ** n + pz ** n) ** (-1 / n);
        const nx = n === 2 ? (dx * l) / (rx * rx) : (Math.sign(dx) * (px * l) ** (n - 1)) / rx;
        const ny = n === 2 ? (dy * l) / (ry * ry) : (Math.sign(dy) * (py * l) ** (n - 1)) / ry;
        const nz = n === 2 ? (dz * l) / (rz * rz) : (Math.sign(dz) * (pz * l) ** (n - 1)) / rz;
        const gl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        row.push(this.corner(x + dx * l, y + dy * l, z + dz * l, nx / gl, ny / gl, nz / gl, dz * l, 2));
      }
      rows.push(row);
    }
    for (let j = 0; j < half; j++)
      for (let i = 0; i < seg; i++) this.face(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
    return this;
  }
  // a cut sheet: closed outline of [x, z] (any way round), from height a to height b, with a small bevel. uv is the place on the table
  sheet(line, a, b, bevel = 0.02) {
    let area = 0;
    line.forEach(([x, z], i) => {
      const [x2, z2] = line[(i + 1) % line.length];
      area += x * z2 - x2 * z;
    });
    const pts = area > 0 ? line : [...line].reverse();
    const n = pts.length;
    const out = pts.map((p, i) => {
      const q = pts[(i + n - 1) % n];
      const r = pts[(i + 1) % n];
      const [ax, az, bx, bz] = [p[0] - q[0], p[1] - q[1], r[0] - p[0], r[1] - p[1]];
      const [al, bl] = [hypot(ax, az) || 1, hypot(bx, bz) || 1];
      const [mx, mz] = [az / al + bz / bl, -(ax / al + bx / bl)];
      const ml = hypot(mx, mz) || 1;
      return [mx / ml, mz / ml];
    });
    const inner = pts.map((p, i) => [p[0] - out[i][0] * bevel, p[1] - out[i][1] * bevel]);
    const tris = ears(inner);
    for (const [y, s] of [
      [b, 1],
      [a, -1],
    ]) {
      const flat = inner.map(([x, z]) => this.corner(x, y, z, 0, s, 0, x, z));
      for (const [i, j, k] of tris)
        s > 0 ? this.face(flat[i], flat[k], flat[j]) : this.face(flat[i], flat[j], flat[k]);
    }
    const ring = (y, k, nr, ny) => {
      const l = sqrt(nr * nr + ny * ny);
      return pts.map((p, i) => {
        const [x, z] = k ? inner[i] : p;
        return this.corner(x, y, z, (out[i][0] * nr) / l, ny / l, (out[i][1] * nr) / l, x, z);
      });
    };
    const rows = [
      [ring(a, 1, 1, -1), ring(a + bevel, 0, 1, -1)],
      [ring(a + bevel, 0, 1, 0), ring(b - bevel, 0, 1, 0)],
      [ring(b - bevel, 0, 1, 1), ring(b, 1, 1, 1)],
    ];
    for (const [low, high] of rows)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        this.face(low[i], high[i], high[j], low[j]);
      }
    return this;
  }
  // a wall that follows a line of [x, z], this thick, from height a to b
  wall(line, thick, a, b, { closed = false, bevel = 0.015 } = {}) {
    return this.sheet(ribbon(line, thick, closed), a, b, bevel);
  }
  block(x0, x1, y0, y1, z0, z1, bevel = 0.04) {
    return this.sheet(
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      y0,
      y1,
      bevel,
    );
  }
  done() {
    return {
      data: new Uint8Array(this.f.buffer, 0, this.n * STRIDE),
      index: this.index.subarray(0, this.count),
      corners: this.n,
    };
  }
}

// both sides of a line, as one closed outline
export function ribbon(line, thick) {
  const n = line.length;
  const [l, r] = [[], []];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    const w = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, nz] = [((b[1] - a[1]) / w) * thick * 0.5, (-(b[0] - a[0]) / w) * thick * 0.5];
    l.push([line[i][0] + nx, line[i][1] + nz]);
    r.push([line[i][0] - nx, line[i][1] - nz]);
  }
  return [...l, ...r.reverse()];
}

// cuts an outline that runs with positive area into triangles
function ears(p) {
  const left = p.map((_, i) => i);
  const out = [];
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = p.length * p.length;
  while (left.length > 3 && guard--) {
    const n = left.length;
    let found = false;
    for (let i = 0; i < n; i++) {
      const [ia, ib, ic] = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
      const [a, b, c] = [p[ia], p[ib], p[ic]];
      if (turn(a, b, c) <= 1e-9) continue;
      if (
        left.some(
          (k) =>
            k !== ia &&
            k !== ib &&
            k !== ic &&
            turn(a, b, p[k]) >= 0 &&
            turn(b, c, p[k]) >= 0 &&
            turn(c, a, p[k]) >= 0,
        )
      )
        continue;
      out.push([ia, ib, ic]);
      left.splice(i, 1);
      found = true;
      break;
    }
    if (!found) left.splice(0, 1);
  }
  if (left.length === 3) out.push([...left]);
  return out;
}

// points on a circle, and a line with round corners
export const arc = (x, z, r, from, to, n = 24) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / n;
    return [x + cos(t) * r, z + sin(t) * r];
  });
// a belt stretched round pegs [x, z, r], given so that they form a hull
export function belt(pegs, n = 8) {
  const all = pegs.flatMap(([x, z, r]) => arc(x, z, r, 0, PI * 2, n * 4).slice(0, -1));
  return hull(all);
}
export function hull(pts) {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const h = [];
    for (const p of list) {
      while (
        h.length > 1 &&
        (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) -
          (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <=
          1e-9
      )
        h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  return [...half(s), ...half([...s].reverse())];
}

// a sheet with round corners, w wide and h deep, that starts at z = 0 and lies away from the player
export const rounded = (w, h, r, n = 6) => {
  const corner = (x, z, a) =>
    Array.from({ length: n + 1 }, (_, i) => [
      x + cos(a + (i / n) * (PI / 2)) * r,
      z + sin(a + (i / n) * (PI / 2)) * r,
    ]);
  return [
    ...corner(w / 2 - r, -r, 0),
    ...corner(-w / 2 + r, -r, PI / 2),
    ...corner(-w / 2 + r, -h + r, PI),
    ...corner(w / 2 - r, -h + r, PI + PI / 2),
  ];
};
