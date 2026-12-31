/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bodies made of soft lumps. A body is a list of tapered rods that melt into each other, and this finds the skin around all
// of them: the points, which way each looks, and which bones pull at it. Used once for each body, in small steps.
//
//   const body = yield* skin(lumps, { cell: 0.03, melt: 0.035 });
//   lump: { a: [x, y, z], b: [x, y, z], r: [at a, at b], bone, side, flat, fur, comb: [x, y, z], tone }
//   body: { data, stride: 20, index, count }     point 3, normal 3, comb 3, fur length, bones 4, weights 4, shade, tone
export const STRIDE = 20;
const SOFT = 0.024, // how far the pull of one bone reaches into the next one
  FAR = 9;

function reach(l, x, y, z) {
  const { a, b, r, flat } = l;
  const bx = b[0] - a[0],
    by = b[1] - a[1],
    bz = b[2] - a[2];
  const px = x - a[0],
    py = y - a[1],
    pz = z - a[2];
  const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)));
  const dx = px - t * bx,
    dy = py - t * by,
    dz = (pz - t * bz) / (flat ?? 1);
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (r[0] + (r[1] - r[0]) * t);
}

export function* skin(lumps, { cell = 0.03, melt = 0.02, pad = 0.05 } = {}) {
  const low = [FAR, FAR, FAR],
    high = [-FAR, -FAR, -FAR];
  for (const l of lumps) {
    const r = Math.max(...l.r) + pad;
    for (let i = 0; i < 3; i++) {
      low[i] = Math.min(low[i], l.a[i] - r, l.b[i] - r);
      high[i] = Math.max(high[i], l.a[i] + r, l.b[i] + r);
    }
  }
  const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((high[i] - low[i]) / cell) + 1);
  const field = new Float32Array(nx * ny * nz).fill(1);
  const at = (i, j, k) => i + nx * (j + ny * k);
  const near = (x) =>
    lumps.filter((l) => {
      const r = Math.max(...l.r) + melt * 5 + cell;
      return x > Math.min(l.a[0], l.b[0]) - r && x < Math.max(l.a[0], l.b[0]) + r;
    });
  const value = (set, x, y, z) => {
    let sum = 0;
    for (const l of set) sum += Math.exp(-reach(l, x, y, z) / melt);
    return sum > 0 ? -melt * Math.log(sum) : 1;
  };
  for (let i = 0; i < nx; i++) {
    const x = low[0] + i * cell,
      set = near(x);
    for (let k = 0; k < nz; k++)
      for (let j = 0; j < ny; j++) field[at(i, j, k)] = value(set, x, low[1] + j * cell, low[2] + k * cell);
    if (i % 5 === 4) yield;
  }
  // one point in each cell that the skin goes through, in the middle of where it crosses the edges
  const point = new Int32Array(nx * ny * nz).fill(-1),
    places = [];
  const corner = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]);
  const edges = [];
  for (let c = 0; c < 8; c++) for (const d of [1, 2, 4]) if (!(c & d)) edges.push([c, c | d]);
  const f = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let inside = 0;
        for (let c = 0; c < 8; c++) {
          f[c] = field[at(i + corner[c][0], j + corner[c][1], k + corner[c][2])];
          if (f[c] < 0) inside++;
        }
        if (!inside || inside === 8) continue;
        let x = 0,
          y = 0,
          z = 0,
          n = 0;
        for (const [p, q] of edges) {
          if (f[p] < 0 === f[q] < 0) continue;
          const t = f[p] / (f[p] - f[q]);
          x += corner[p][0] + t * (corner[q][0] - corner[p][0]);
          y += corner[p][1] + t * (corner[q][1] - corner[p][1]);
          z += corner[p][2] + t * (corner[q][2] - corner[p][2]);
          n++;
        }
        point[at(i, j, k)] = places.length;
        places.push([low[0] + (i + x / n) * cell, low[1] + (j + y / n) * cell, low[2] + (k + z / n) * cell]);
      }
  yield;
  const index = [];
  const quad = (a, b, c, d, turn) => (turn ? index.push(a, b, c, a, c, d) : index.push(a, c, b, a, d, c));
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = field[at(i, j, k)] < 0;
        if (s !== field[at(i + 1, j, k)] < 0)
          quad(
            point[at(i, j - 1, k - 1)],
            point[at(i, j, k - 1)],
            point[at(i, j, k)],
            point[at(i, j - 1, k)],
            s,
          );
        if (s !== field[at(i, j + 1, k)] < 0)
          quad(
            point[at(i - 1, j, k - 1)],
            point[at(i - 1, j, k)],
            point[at(i, j, k)],
            point[at(i, j, k - 1)],
            s,
          );
        if (s !== field[at(i, j, k + 1)] < 0)
          quad(
            point[at(i - 1, j - 1, k)],
            point[at(i, j - 1, k)],
            point[at(i, j, k)],
            point[at(i - 1, j, k)],
            s,
          );
      }
  yield;
  const data = new Float32Array(places.length * STRIDE),
    e = cell * 0.7;
  for (let n = 0; n < places.length; n++) {
    let [x, y, z] = places[n];
    const set = near(x);
    let gx, gy, gz;
    for (let round = 0; round < 2; round++) {
      const v = value(set, x, y, z);
      gx = value(set, x + e, y, z) - v;
      gy = value(set, x, y + e, z) - v;
      gz = value(set, x, y, z + e) - v;
      const g = Math.hypot(gx, gy, gz) || 1;
      gx /= g;
      gy /= g;
      gz /= g;
      x -= gx * v;
      y -= gy * v;
      z -= gz * v;
    }
    // who pulls here, and what the coat is like
    const pull = new Map();
    let all = 0,
      fur = 0,
      tone = 0,
      cx = 0,
      cy = 0,
      cz = 0,
      least = FAR;
    const d = set.map((l) => (l.side && z * l.side < -0.012 ? FAR : reach(l, x, y, z)));
    for (const v of d) least = Math.min(least, v);
    set.forEach((l, i) => {
      const w = Math.exp((least - d[i]) / SOFT);
      if (w < 0.02) return;
      all += w;
      fur += w * (l.fur ?? 0);
      tone += w * (l.tone ?? 0);
      if (l.comb) {
        cx += w * l.comb[0];
        cy += w * l.comb[1];
        cz += w * l.comb[2];
      }
      pull.set(l.bone, (pull.get(l.bone) ?? 0) + w);
    });
    const four = [...pull].sort((p, q) => q[1] - p[1]).slice(0, 4),
      sum = four.reduce((s, p) => s + p[1], 0) || 1;
    const o = n * STRIDE;
    data.set([x, y, z, gx, gy, gz, cx / all, cy / all, cz / all, fur / all], o);
    four.forEach(([bone, w], i) => {
      data[o + 10 + i] = bone;
      data[o + 14 + i] = w / sum;
    });
    // in a fold it is darker
    const open = value(set, x + gx * 0.09, y + gy * 0.09, z + gz * 0.09) / 0.09;
    data[o + 18] = Math.min(1, Math.max(0, open));
    data[o + 19] = tone / all;
    if (n % 220 === 219) yield;
  }
  return { data, stride: STRIDE, index: new Uint16Array(index), count: index.length };
}
