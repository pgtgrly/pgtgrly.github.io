/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Copies of a shape, sorted in lots that lie together, so a lot nobody can see is not drawn and one far away is drawn with fewer sides.
const EDGES = [-400, -20, 20, 160, 330, 440, 700, 1200];
// how wide a lot is, and where one ends and the next begins going out from the near bank
const WIDE = { tube: 14, crowd: 3 },
  DEEP = { crowd: [-6, -4, 20] };

// data: 16 numbers a copy; far: how far the shape itself reaches along each axis
export function lots(data, name, far) {
  const wide = WIDE[name] || 120,
    deep = DEEP[name] || EDGES,
    by = new Map();
  for (let i = 0; i < data.length; i += 16) {
    // what rides on the train is never where it was put
    const k =
      data[i + 13] === 0.99
        ? 'train'
        : deep.filter((e) => data[i + 11] > e).length * 1000 + Math.floor(data[i + 3] / wide);
    by.has(k) ? by.get(k).push(i) : by.set(k, [i]);
  }
  const out = new Float32Array(data.length),
    list = [];
  let n = 0;
  for (const [k, at] of [...by].sort((a, b) =>
    a[0] === 'train' ? 1 : b[0] === 'train' ? -1 : a[0] - b[0],
  )) {
    const lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9],
      lot = { from: n, n: at.length, size: 0, always: k === 'train' };
    for (const i of at) {
      for (let j = 0; j < 16; j++) out[n * 16 + j] = data[i + j];
      n++;
      for (let r = 0; r < 3; r++) {
        const m = i + r * 4,
          e = Math.abs(data[m]) * far[0] + Math.abs(data[m + 1]) * far[1] + Math.abs(data[m + 2]) * far[2];
        lo[r] = Math.min(lo[r], data[m + 3] - e);
        hi[r] = Math.max(hi[r], data[m + 3] + e);
        lot.size = Math.max(lot.size, e);
      }
    }
    lot.mid = lo.map((v, r) => (v + hi[r]) / 2);
    lot.half = lo.map((v, r) => (hi[r] - v) / 2 + 0.6);
    list.push(lot);
  }
  return { data: out, list };
}
export const reach = (pos) => {
  const far = [0, 0, 0];
  for (let i = 0; i < pos.length; i++) far[i % 3] = Math.max(far[i % 3], Math.abs(pos[i]));
  return far;
};
// the camera's four sides and its back, as planes through the eye. flip: the world stands on its head for the river
export function sides({ eye, axes, lens, flip, high }) {
  const [lx, ly, sx, sy] = lens;
  return {
    eye,
    flip,
    zoom: (ly * high) / 2,
    planes: [
      [lx, 0, 1 + sx],
      [-lx, 0, 1 - sx],
      [0, ly, 1 + sy],
      [0, -ly, 1 - sy],
      [0, 0, 1],
    ].map((n) => [0, 1, 2].map((r) => axes[r] * n[0] + axes[3 + r] * n[1] + axes[6 + r] * n[2])),
  };
}
// which lots to draw, and at what level: neighbours of the same level go together. steps: from how many pixels down each plainer level will do
export function pick(list, view, steps) {
  const runs = [];
  for (const lot of list) {
    const d = lot.mid.map((v, r) => (r === 1 ? v * view.flip : v) - view.eye[r]);
    if (
      !lot.always &&
      view.planes.some(
        (p) =>
          p[0] * d[0] +
            p[1] * d[1] +
            p[2] * d[2] +
            Math.abs(p[0]) * lot.half[0] +
            Math.abs(p[1]) * lot.half[1] +
            Math.abs(p[2]) * lot.half[2] <
          0,
      )
    )
      continue;
    const near = Math.hypot(...d.map((v, r) => Math.max(0, Math.abs(v) - lot.half[r]))) || 1e-3,
      px = (2 * lot.size * view.zoom) / near,
      level = steps.filter((s) => px < s).length,
      last = runs[runs.length - 1];
    if (last && last.level === level && last.from + last.n === lot.from) last.n += lot.n;
    else runs.push({ from: lot.from, n: lot.n, level });
  }
  return runs;
}
