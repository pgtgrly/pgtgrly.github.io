/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shape of a mask: a sheet of iron, raised from behind. First the plain curved sheet, then everything hammered into it.
// All of it is worked out on one fine grid; the grid gives the mesh, the normals for every pixel, the shade in the folds and the wear on the ridges.
// Only numbers in here, so it can run in a worker (forge.js); form.js turns the result into something to draw.
import { clamp, smooth } from '../kit/shape.js';

// Columns run from the middle to behind the cheek, rows from the
// forehead to the chin. Keep both widths divisible by the rivet stride.
export const grid = (light = false) => (light ? [204, 312] : [300, 460]);
const STEP = 4; // the mesh uses every fourth point
const INSIDE = 3; // and the lining behind it, which nobody sees much of, every third of those
const ROUND = 2.2; // how square the cross-section is

// a smooth line through a table of [y, value]
const table = (rows) => {
  const p = [...rows].sort((a, b) => a[0] - b[0]);
  return (y) => {
    let i = 0;
    while (i < p.length - 2 && y > p[i + 1][0]) i++;
    const [a, b] = [p[i], p[i + 1]],
      t = clamp((y - a[0]) / (b[0] - a[0]));
    const m = (j) =>
      j <= 0 || j >= p.length - 1 ? 0 : (p[j + 1][1] - p[j - 1][1]) / (p[j + 1][0] - p[j - 1][0]);
    const h = b[0] - a[0],
      t2 = t * t,
      t3 = t2 * t;
    return (
      a[1] * (2 * t3 - 3 * t2 + 1) +
      m(i) * h * (t3 - 2 * t2 + t) +
      b[1] * (3 * t2 - 2 * t3) +
      m(i + 1) * h * (t3 - t2)
    );
  };
};

// a curve through a few points, as short straight bits
function curve(pts, n = 28) {
  const at = (i) => pts[clamp(i, 0, pts.length - 1)];
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = (k / n) * (pts.length - 1),
      i = Math.min(pts.length - 2, Math.floor(s)),
      t = s - i;
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const mix = (j) =>
      0.5 *
      (2 * a[j] +
        (b[j] - p[j]) * t +
        (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * t * t +
        (3 * a[j] - p[j] - 3 * b[j] + q[j]) * t * t * t);
    return { x: mix(0), y: mix(1) };
  });
}

// the tools: each returns a height at (x, y) for x >= 0
export const tools = {
  // a crease. One side swells softly over `soft` mm, the other drops within `hard` mm. `turn` swaps the sides
  fold(pts, { high = 4, soft = 5, hard = 1.6, turn = 1, valley = 0.35, ends = [0.25, 0.25] }) {
    const c = curve(pts),
      reach = soft * 2.6,
      n = c.length - 1;
    const x0 = Math.min(...c.map((p) => p.x)) - reach,
      x1 = Math.max(...c.map((p) => p.x)) + reach;
    const y0 = Math.min(...c.map((p) => p.y)) - reach,
      y1 = Math.max(...c.map((p) => p.y)) + reach;
    return (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      let best = 1e9,
        at = 0,
        sign = 1;
      for (let i = 0; i < n; i++) {
        const a = c[i],
          b = c[i + 1],
          dx = b.x - a.x,
          dy = b.y - a.y,
          px = x - a.x,
          py = y - a.y;
        const t = clamp((px * dx + py * dy) / (dx * dx + dy * dy)),
          ex = px - dx * t,
          ey = py - dy * t,
          d = ex * ex + ey * ey;
        if (d < best) {
          best = d;
          at = (i + t) / n;
          sign = dx * py - dy * px > 0 ? 1 : -1;
        }
      }
      const s = Math.sqrt(best) * sign * turn,
        k = smooth(0, ends[0], at) * smooth(0, ends[1], 1 - at);
      if (s > 0) return high * k * Math.exp(-((s / soft) ** 2));
      return (
        high *
        k *
        (Math.exp(-((s / hard) ** 2)) - valley * Math.exp(-(((s + hard * 2.2) / (hard * 1.8)) ** 2)))
      );
    };
  },
  // a round swelling, or a hollow when `high` is negative
  swell:
    (cx, cy, rx, ry, high, p = 2) =>
    (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 7 ? 0 : high * Math.exp(-(d ** (p / 2)));
    },
  // half a ball set into the sheet
  dome: (cx, cy, r, high) => (x, y) =>
    high * Math.sqrt(Math.max(0, 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r))),
  // an eyebrow twisted like a rope, with a curl at the inner end
  rope(pts, { high = 6, wide = [8, 5], turns = 6, curl = 6 }) {
    const c = curve(pts, 40),
      n = c.length - 1,
      [sx, sy] = pts[0];
    return (x, y) => {
      if (y < 12 || y > 62) return 0;
      let best = 1e9,
        at = 0,
        sign = 1;
      for (let i = 0; i < n; i++) {
        const a = c[i],
          b = c[i + 1],
          dx = b.x - a.x,
          dy = b.y - a.y,
          px = x - a.x,
          py = y - a.y;
        const t = clamp((px * dx + py * dy) / (dx * dx + dy * dy)),
          ex = px - dx * t,
          ey = py - dy * t,
          d = ex * ex + ey * ey;
        if (d < best) [best, at, sign] = [d, (i + t) / n, dx * py - dy * px > 0 ? 1 : -1];
      }
      const w = wide[0] + (wide[1] - wide[0]) * at,
        d = (Math.sqrt(best) * sign) / w;
      const strand = Math.abs(Math.sin(Math.PI * (at * turns - d * 0.55))) ** 0.45;
      const body =
        Math.abs(d) < 1 ? high * Math.sqrt(1 - d * d) * (0.35 + 0.65 * strand) * smooth(0, 0.08, at) : 0;
      const r = Math.hypot(x - sx, y - sy - 3),
        round =
          r < curl * 1.35
            ? high *
              1.05 *
              Math.sqrt(1 - (r / (curl * 1.35)) ** 2) *
              (0.4 + 0.6 * Math.abs(Math.sin(r * 0.62 - Math.atan2(y - sy - 3, x - sx) * 0.5 + 0.6)) ** 0.5)
            : 0;
      return Math.max(body, round);
    };
  },
};

// a number as 16 bits, which every phone can filter
const F = new Float32Array(1),
  B = new Uint32Array(F.buffer);
function toHalf(v) {
  F[0] = v;
  const b = B[0],
    sign = (b >>> 16) & 0x8000,
    e = ((b >>> 23) & 255) - 112;
  if (e <= 0) return sign;
  return e > 30 ? sign | 0x7bff : sign | (e << 10) | ((b >>> 13) & 1023);
}

// box blur, twice over, on a grid whose left edge is a mirror
function blur(g, w, h, r) {
  let a = g;
  const b = new Float32Array(g.length),
    c = new Float32Array(g.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < h; j++) {
      const at = (i) => a[j * w + Math.min(w - 1, Math.abs(i))];
      let s = 0;
      for (let i = -r; i <= r; i++) s += at(i);
      for (let i = 0; i < w; i++) {
        b[j * w + i] = s / (2 * r + 1);
        s += at(i + r + 1) - at(i - r);
      }
    }
    for (let i = 0; i < w; i++) {
      const at = (j) => b[clamp(j, 0, h - 1) * w + i];
      let s = 0;
      for (let j = -r; j <= r; j++) s += at(j);
      for (let j = 0; j < h; j++) {
        c[j * w + i] = s / (2 * r + 1);
        s += at(j + r + 1) - at(j - r);
      }
    }
    a = c;
  }
  return a;
}

// plan: { width, front, back, top, chin, marks: [height functions], over(x, y), cuts: [distance to a hole, negative inside], edge(x, y, z),
//   hang(x, y, height) -> how far a point droops, gild(x, y) -> where there is gold leaf, warp(x, y) -> [dx, dy], which is the only thing that can make the two halves differ }
export function raise(plan, light = false) {
  const wide = table(plan.width),
    front = table(plan.front),
    { back, top, chin } = plan;
  // walk round the cross-section in even steps
  const walk = [];
  let far = 0;
  for (let i = 0, px = 0, pz = 1; i <= 400; i++) {
    const a = (i / 400) * (Math.PI / 2),
      x = Math.sin(a) ** (2 / ROUND),
      z = Math.cos(a) ** (2 / ROUND);
    far += Math.hypot(x - px, z - pz);
    walk.push([far, x, z]);
    [px, pz] = [x, z];
  }
  const [W, H] = grid(light),
    n = W * H,
    P = new Float32Array(n * 3),
    base = new Float32Array(n * 6),
    gild = new Float32Array(n),
    cut = new Float32Array(n),
    ring = [];
  let D = new Float32Array(n);
  for (let i = 0, k = 0; i < W; i++) {
    const s = (i / (W - 1)) * far;
    while (k < 399 && walk[k + 1][0] < s) k++;
    const [a, b] = [walk[k], walk[k + 1]],
      t = clamp((s - a[0]) / (b[0] - a[0] || 1));
    const x = a[1] + (b[1] - a[1]) * t,
      z = a[2] + (b[2] - a[2]) * t;
    ring.push([x, z, x ** (ROUND - 1), z ** (ROUND - 1)]);
  }
  for (let j = 0; j < H; j++) {
    const y = top + (chin - top) * (j / (H - 1)),
      ax = wide(y),
      az = front(y) - back,
      tilt = (front(y + 1) - front(y - 1)) / 2;
    for (let i = 0; i < W; i++) {
      const o = j * W + i,
        [ex, ez, across, depth] = ring[i],
        x = ex * ax,
        z = back + ez * az;
      let nx = across / ax,
        nz = depth / az,
        ny = -tilt * nz * ez;
      const l = Math.hypot(nx, ny, nz) || 1;
      [nx, ny, nz] = [nx / l, ny / l, nz / l];
      let c = plan.edge(x, y, z);
      for (const hole of plan.cuts) c = Math.min(c, hole(x, y));
      const k = o * 6;
      base[k] = x;
      base[k + 1] = y;
      base[k + 2] = z;
      base[k + 3] = nx;
      base[k + 4] = ny;
      base[k + 5] = nz;
      gild[o] = plan.gild ? plan.gild(x, y) : 0;
      let d = 0;
      for (const m of plan.marks) d += m(x, y);
      d += plan.over ? plan.over(x, y, d) : 0;
      d +=
        (plan.roll ?? 1.7) * Math.exp(-(((c - 1.7) / 1.5) ** 2)) - 1.2 * Math.exp(-(((c - 4.8) / 1.5) ** 2)); // the edges are rolled over
      D[o] = d;
      cut[o] = c;
    }
  }
  D = blur(D, W, H, 1); // a hammer leaves no step sharper than itself
  for (let o = 0; o < n; o++) {
    const i = o * 6,
      x = base[i],
      y = base[i + 1],
      d = D[o];
    P[o * 3] = o % W ? x + base[i + 3] * d : 0;
    P[o * 3 + 1] = y + base[i + 4] * d - (plan.hang?.(x, y, d) ?? 0);
    P[o * 3 + 2] = base[i + 2] + base[i + 5] * d;
  }
  // shade: how far a point lies below what is around it, near and far. Wear: how far it stands proud
  const near = blur(D, W, H, light ? 3 : 4),
    mid = blur(D, W, H, light ? 7 : 11),
    wideB = blur(D, W, H, light ? 19 : 28);
  const tex = new Uint16Array(n * 4),
    more = new Uint16Array(n * 4),
    N = new Float32Array(n * 3);
  const get = (i, j, k) =>
    (i < 0 && k === 0 ? -1 : 1) * P[(clamp(j, 0, H - 1) * W + Math.min(W - 1, Math.abs(i))) * 3 + k];
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const o = j * W + i,
        ux = get(i + 1, j, 0) - get(i - 1, j, 0),
        uy = get(i + 1, j, 1) - get(i - 1, j, 1),
        uz = get(i + 1, j, 2) - get(i - 1, j, 2),
        vx = get(i, j - 1, 0) - get(i, j + 1, 0),
        vy = get(i, j - 1, 1) - get(i, j + 1, 1),
        vz = get(i, j - 1, 2) - get(i, j + 1, 2);
      const a = uy * vz - uz * vy,
        b = uz * vx - ux * vz,
        c = ux * vy - uy * vx,
        l = Math.hypot(a, b, c) || 1;
      N[o * 3] = a / l;
      N[o * 3 + 1] = b / l;
      N[o * 3 + 2] = c / l;
      const shade = clamp(
        1 -
          Math.max(0, near[o] - D[o]) * 0.42 -
          Math.max(0, mid[o] - D[o]) * 0.13 -
          Math.max(0, wideB[o] - D[o]) * 0.035,
        0.06,
        1,
      );
      const at = o * 4;
      tex[at] = toHalf(a / l);
      tex[at + 1] = toHalf(b / l);
      tex[at + 2] = toHalf(c / l);
      tex[at + 3] = toHalf(shade);
      more[at] = toHalf(cut[o]);
      more[at + 1] = toHalf(clamp((D[o] - near[o]) * 0.9));
      more[at + 2] = toHalf(D[o]);
      more[at + 3] = toHalf(gild[o]);
    }
  // the mesh, both halves
  const mw = Math.floor((W - 1) / STEP) + 1,
    mh = Math.floor((H - 1) / STEP) + 1,
    count = mh * (2 * mw - 1),
    pos = new Float32Array(count * 3),
    nor = new Float32Array(count * 3),
    uv = new Float32Array(count * 2);
  let pi = 0,
    ui = 0;
  for (let j = 0; j < mh; j++)
    for (let i = -(mw - 1); i < mw; i++) {
      const o = (j * STEP * W + Math.abs(i) * STEP) * 3,
        s = i < 0 ? -1 : 1;
      const [dx, dy] = plan.warp?.(P[o] * s, P[o + 1]) ?? [0, 0];
      pos[pi] = P[o] * s + dx;
      pos[pi + 1] = P[o + 1] + dy;
      pos[pi + 2] = P[o + 2];
      nor[pi] = N[o] * s;
      nor[pi + 1] = N[o + 1];
      nor[pi + 2] = N[o + 2];
      pi += 3;
      uv[ui++] = (i * STEP) / W;
      uv[ui++] = (j * STEP + 0.5) / H;
    }
  const net = (step) => {
    const w = 2 * mw - 1,
      columns = Math.floor((w - 1) / step),
      rows = Math.floor((mh - 1) / step),
      list = new Uint16Array(columns * rows * 6);
    let k = 0;
    for (let j = 0; j + step < mh; j += step)
      for (let i = 0; i + step < w; i += step) {
        const a = j * w + i,
          b = a + step * w;
        list[k++] = a;
        list[k++] = b;
        list[k++] = a + step;
        list[k++] = a + step;
        list[k++] = b;
        list[k++] = b + step;
      }
    return list;
  };
  // Hair and rivets have always snapped to every third sample. Only
  // that lattice needs to cross the worker boundary or stay in memory.
  const samples = (data) => {
    const out = new Float32Array(n);
    for (let o = 0; o < n; o += 3) {
      out[o] = data[o * 3];
      out[o + 1] = data[o * 3 + 1];
      out[o + 2] = data[o * 3 + 2];
    }
    return out;
  };
  return {
    pos,
    nor,
    uv,
    idx: net(1),
    plain: net(2),
    lining: net(INSIDE),
    shape: tex,
    detail: more,
    // the grid itself, for finding a place on it
    points: samples(P),
    outs: samples(N),
  };
}
