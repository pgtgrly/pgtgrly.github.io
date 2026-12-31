/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Letters sawn out of old snow, as thick as a house. The typeface gives the outline. Every letter is a skin of small triangles
// with rounded edges, and each triangle belongs to one of some twenty blocks: that is where it will break.
import { sculpt, SNOW } from './sculpt.js';
import { random, min, max, hypot, clip } from './paintbox.js';

export const FACE = "700 200px Teko, 'Arial Narrow', Impact, sans-serif";
const HIGH = 64, // rows of dots that an outline is measured with
  TALL = 1.42, // the typeface is drawn out upwards: these are towers
  THICK = 0.27; // of the height

// how far each dot is from the edge of the letter, above zero inside. In heights of the letter
function* outline(char, bold) {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.canvas.width = 200;
  c.canvas.height = 240;
  c.font = FACE;
  c.textAlign = 'center';
  const m = c.measureText(char),
    up = m.actualBoundingBoxAscent || 130,
    left = m.actualBoundingBoxLeft,
    right = m.actualBoundingBoxRight,
    h = HIGH,
    k = h / up,
    w = Math.round(((left + right) * k) / TALL);
  const W = w + 12,
    H = h + 12;
  c.setTransform(k / TALL, 0, 0, k, 6 + (left * k) / TALL, 6 + h);
  c.fillText(char, 0, 0);
  const { data } = c.getImageData(0, 0, W, H);
  yield;
  // two passes that hand on the way to the nearest edge
  const far = (inside) => {
    const d = new Float32Array(W * H).fill(1e4);
    for (let i = 0; i < W * H; i++) {
      const a = data[i * 4 + 3] / 255,
        q = inside ? a : 1 - a;
      if (q < 0.99) d[i] = q > 0.01 ? q - 0.5 : -0.5;
      if (q <= 0.01) d[i] = 0;
    }
    const see = (i, j, a, b, e) => {
      const x = i + a,
        y = j + b;
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const v = d[x + y * W] + e;
      if (v < d[i + j * W]) d[i + j * W] = v;
    };
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++)
        for (const [a, b, e] of [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414], [-2, -1, 2.236], [2, -1, 2.236], [-1, -2, 2.236], [1, -2, 2.236]]) see(i, j, a, b, e); // prettier-ignore
    for (let j = H - 1; j >= 0; j--)
      for (let i = W - 1; i >= 0; i--)
        for (const [a, b, e] of [[1, 0, 1], [0, 1, 1], [1, 1, 1.414], [-1, 1, 1.414], [2, 1, 2.236], [-2, 1, 2.236], [1, 2, 2.236], [-1, 2, 2.236]]) see(i, j, a, b, e); // prettier-ignore
    return d;
  };
  const a = far(true);
  yield;
  const b = far(false);
  const at = (x, y) => {
    // x from the middle, y from the foot, in heights
    const u = min(W - 1.01, max(0, x * h + W / 2 - 0.5)),
      v = min(H - 1.01, max(0, H - 6.5 - y * h)),
      i = Math.floor(u),
      j = Math.floor(v),
      p = u - i,
      q = v - j,
      g = (r) => a[r] - b[r],
      r = i + j * W;
    return ((g(r) * (1 - p) + g(r + 1) * p) * (1 - q) + (g(r + W) * (1 - p) + g(r + W + 1) * p) * q) / h + bold;
  };
  return { at, wide: w / h + 2 * bold };
}

// `fine`: triangles along the height
export function* letter(char, { fine = 34, bold = 0.012, blocks = 20 } = {}) {
  const { at, wide } = yield* outline(char, bold),
    s = sculpt(),
    roll = random(char.charCodeAt(0) * 7 + 3);
  const step = 1.06 / fine,
    columns = Math.ceil((wide + 0.06) / step),
    x0 = (-columns * step) / 2,
    y0 = -0.03,
    seeds = Array.from({ length: blocks }, () => [(roll() - 0.5) * wide, roll()]),
    T = THICK / 2;
  // the net, a little out of line so that nothing breaks straight
  const net = [];
  for (let j = 0; j <= fine; j++)
    for (let i = 0; i <= columns; i++) {
      const x = x0 + (i + (j & 1 ? 0.25 : -0.25) + (roll() - 0.5) * 0.5) * step,
        y = y0 + (j + (roll() - 0.5) * 0.5) * step;
      net.push([x, y, at(x, y)]);
    }
  yield;
  const of = [246, 249, 255, SNOW],
    cut = [226, 238, 255, SNOW];
  const piece = (n) => [seeds[n][0], seeds[n][1], 0, n + 1];
  // the front swells a little and is round at its edge. The top wears a cap of new snow
  const depth = (x, y, d) => T * (0.72 + 0.28 * Math.sqrt(1 - (1 - clip(d / 0.05)) ** 2)) + 0.012 * Math.sin(x * 19 + y * 7) * clip(d / 0.05); // prettier-ignore
  const way = (x, y, d) => {
    const e = 0.012,
      gx = at(x + e, y) - at(x - e, y),
      gy = at(x, y + e) - at(x, y - e),
      l = hypot(gx, gy) || 1,
      k = (1 - clip(d / 0.05)) ** 1.5 * 1.5;
    return [(-gx / l) * k, (-gy / l) * k, 1];
  };
  const thin = (d) => max(0, 1 - d / 0.11);
  const seen = new Map();
  const point = (x, y, d, side, n) => {
    const key = `${x.toFixed(4)},${y.toFixed(4)},${side},${n}`;
    let i = seen.get(key);
    if (i === undefined) {
      const w = way(x, y, d);
      seen.set(key, (i = s.put([x, y, side * depth(x, y, d)], [w[0], w[1], side], of, thin(d), piece(n))));
    }
    return i;
  };
  const wall = (p, q, n) => {
    // from front to back, along one side of a block
    const a = depth(...p),
      b = depth(...q),
      o = [q[1] - p[1], p[0] - q[0], 0],
      out = p[2] < 0.004 && q[2] < 0.004,
      i = [s.put([p[0], p[1], a], o, out ? of : cut, out ? 1 : 0.3, piece(n)), s.put([q[0], q[1], b], o, out ? of : cut, out ? 1 : 0.3, piece(n)), s.put([q[0], q[1], -b], o, out ? of : cut, out ? 1 : 0.3, piece(n)), s.put([p[0], p[1], -a], o, out ? of : cut, out ? 1 : 0.3, piece(n))]; // prettier-ignore
    s.face(...i);
  };
  const near = (x, y) => {
    let best = 0,
      far = 9;
    seeds.forEach(([a, b], n) => {
      const d = hypot(a - x, (b - y) * 0.8);
      if (d < far) [far, best] = [d, n];
    });
    return best;
  };
  const edges = new Map();
  const tri = (a, b, c) => {
    // what sticks out over the edge of the letter is cut off
    const inside = [a, b, c].filter((p) => p[2] > 0).length;
    if (!inside) return;
    const ring = [];
    const t = [a, b, c];
    for (let i = 0; i < 3; i++) {
      const p = t[i],
        q = t[(i + 1) % 3];
      if (p[2] > 0) ring.push(p);
      if (p[2] > 0 !== q[2] > 0) {
        const k = p[2] / (p[2] - q[2]);
        ring.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, 0]);
      }
    }
    const n = near((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3);
    s.face(...ring.map((p) => point(...p, 1, n)));
    s.face(...[...ring].reverse().map((p) => point(...p, -1, n)));
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length],
        ends = [p, q].map((v) => v[0].toFixed(4) + ',' + v[1].toFixed(4)),
        key = [...ends].sort().join(' '),
        was = edges.get(key);
      if (was && was.n === n) edges.delete(key);
      else if (was) {
        was.twin = { p, q, n };
      } else edges.set(key, { p, q, n });
    });
  };
  for (let j = 0; j < fine; j++) {
    for (let i = 0; i < columns; i++) {
      const k = i + j * (columns + 1),
        [a, b, c, d] = [net[k], net[k + 1], net[k + columns + 1], net[k + columns + 2]];
      if (j & 1) {
        tri(a, b, c);
        tri(b, d, c);
      } else {
        tri(a, b, d);
        tri(a, d, c);
      }
    }
    if (j % 8 === 7) yield;
  }
  for (const { p, q, n, twin } of edges.values()) {
    wall(p, q, n);
    if (twin) wall(twin.p, twin.q, twin.n);
  }
  yield;
  const mesh = s.mesh();
  return { ...mesh, wide };
}
