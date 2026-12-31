/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Basalt cools into six-sided columns. Here a field of them is laid out once: those under a letter stand high, those round the
// edge grow into a wall, and between them is room for the lava. Their corners are moved onto the outline of the letters, so
// that each letter is made of whole stones and still has a clean edge.
import { noise } from './island.js';
import { hypot, max, sin, cos, ease, clip, mix } from './paintbox.js';

const SIDE = 0.86, // of a stone
  HIGH = 4.6; // how far a letter stands out of the lava
const X = 1.5 * SIDE,
  Y = Math.sqrt(3) * SIDE;

// `field`: outline() of the name. Gives points for matter.js: 12 numbers each
export function* stones(field, { fine }) {
  const corner = new Map(),
    cells = [];
  const slope = (x, y) => {
    const e = 0.35,
      a = field.at(x + e, y) - field.at(x - e, y),
      b = field.at(x, y + e) - field.at(x, y - e),
      l = hypot(a, b) || 1;
    return [a / l, b / l];
  };
  const place = (x, y) => {
    const key = Math.round(x * 20) + ',' + Math.round(y * 20);
    let c = corner.get(key);
    if (c) return c;
    const n = corner.size;
    c = [x + 0.16 * SIDE * noise(n * 1.37, 3.1), y + 0.16 * SIDE * noise(n * 1.71, 7.7)];
    // what sticks out of the letter comes back to its edge, and what nearly reaches it goes there
    for (let k = 0; k < 2; k++) {
      const d = field.at(c[0], c[1]);
      if (d < 0.26 * SIDE && d > -1.06 * SIDE) {
        const [a, b] = slope(c[0], c[1]);
        c = [c[0] - a * d, c[1] - b * d];
      }
    }
    corner.set(key, c);
    return c;
  };
  for (let i = -36; i <= 36; i++) {
    for (let j = -23; j <= 23; j++) {
      const x = i * X,
        y = (j + (i & 1 ? 0.5 : 0)) * Y,
        d = field.at(x, y);
      // the wall round it: nothing for the first few steps from a letter, then higher and higher
      const edge = max(Math.abs(x) - 33 - 4 * noise(y * 0.16, 2), y - 21.5 - 3 * noise(x * 0.13, 5)),
        rim = edge > 0 && y > -24;
      if (d <= 0.02 && !rim) continue;
      const ring = [];
      for (let k = 0; k < 6; k++) ring.push(d > 0.02 ? place(x + SIDE * cos((k * Math.PI) / 3), y + SIDE * sin((k * Math.PI) / 3)) : [x + SIDE * cos((k * Math.PI) / 3), y + SIDE * sin((k * Math.PI) / 3)]); // prettier-ignore
      const mid = [0, 1].map((n) => ring.reduce((s, p) => s + p[n], 0) / 6);
      let area = 0;
      for (let k = 0; k < 6; k++) area += ring[k][0] * ring[(k + 1) % 6][1] - ring[(k + 1) % 6][0] * ring[k][1];
      if (area < 0.5 * SIDE * SIDE) continue;
      const luck = 0.5 + 0.5 * noise(i * 7.3 + 0.5, j * 5.1 + 0.5);
      const high = d > 0.02 ? HIGH + luck * 0.42 : mix(0.4, 11, ease(edge / 13)) + (luck - 0.5) * 3.6 * clip(edge / 4); // prettier-ignore
      cells.push({ ring, mid, high, luck, name: d > 0.02 ? 1 : 0, x, y });
    }
    if (i % 12 === 0) yield;
  }
  // The crack starts at the foot of the last letter and goes from stone to stone, faster and faster
  const from = [2, -23];
  let latest = 0;
  for (const c of cells) {
    c.when = hypot((c.mid[0] - from[0]) * 0.62, c.mid[1] - from[1]) + 3.4 * noise(c.x * 0.3, c.y * 0.3) + 1.2 * c.luck; // prettier-ignore
    if (c.name) latest = max(latest, c.when);
  }
  for (const c of cells) c.when = clip(max(0, c.when) / latest) ** 0.62;
  const data = [],
    index = [];
  let many = 0;
  // where (across, up), how high as a part of the stone, the step on it | the middle, when it opens, luck | how far from the
  // middle to the joint, how high it is, is it the name?
  const put = (p, level, step, c, e) => (data.push(p[0], p[1], level, step, c.mid[0], c.mid[1], c.when, c.luck, e, c.high, c.name, 0), many++); // prettier-ignore
  const build = (list) => {
    for (const c of list) {
      const { ring, mid } = c,
        near = (p, k) => [mix(mid[0], p[0], k), mix(mid[1], p[1], k)];
      const top = put(mid, 1, 0, c, 0),
        rich = fine || c.name;
      const inner = ring.map((p) => put(near(p, rich ? 0.8 : 0.96), 1, 0, c, rich ? 0.8 : 1)),
        outer = rich ? ring.map((p) => put(near(p, 0.965), 1, 1, c, 1)) : inner;
      for (let k = 0; k < 6; k++) {
        const n = (k + 1) % 6;
        index.push(top, inner[k], inner[n]);
        if (rich) index.push(inner[k], outer[k], outer[n], inner[k], outer[n], inner[n]);
        // each side has its own corners, so that its edges stay sharp
        const a = near(ring[k], 0.965),
          b = near(ring[n], 0.965),
          s = [put(a, 1, 2, c, 0), put(b, 1, 2, c, 1), put(a, 0, 2, c, 0), put(b, 0, 2, c, 1)];
        index.push(s[0], s[2], s[1], s[1], s[2], s[3]);
      }
    }
  };
  build(cells.filter((c) => c.name));
  const own = index.length;
  yield;
  build(cells.filter((c) => !c.name));
  return { data: new Float32Array(data), index: new Uint32Array(index), own, cells: cells.filter((c) => c.name), high: HIGH }; // prettier-ignore
}
