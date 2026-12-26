/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies under a dot of the page: the tree, the ground, a mountain or the sky.
import { onMap } from './wake.js';

const BACK = -118; // where the mountains stand

// now(): the camera and how many dots of the picture there are to a dot of the page.
// The finder returns { p: the place, k: how much bigger the valley is there than the page, map: where that is on the map, what: 'tree', 'ground', 'rock' or 'sky' }
export const finder = (world, now) => {
  const { land, tree, far } = world;
  return (px, py) => {
    const { view, unit } = now();
    const [x, y] = [px * unit, py * unit];
    const way = view.ray(x, y);
    const on = (k) => [0, 1, 2].map((i) => view.at[i] + way[i] * k);
    const size = (k) => (k * unit) / view.focal;
    let near = null;
    for (const t of tree.touch) {
      const [tx, ty, deep] = view.spot(t.p);
      const d = Math.hypot(tx - x, ty - y);
      const reach = (1.7 * view.focal) / deep;
      if (deep > 1 && d < reach && (!near || d < near.d)) near = { d, deep, at: t.at };
    }
    if (near) return { p: on(near.deep), k: size(near.deep), map: near.at, what: 'tree', soak: 1.2 };
    // go along the line of sight until it is under the ground
    for (let k = 4, was = 4; k < 420; was = k, k *= 1.035) {
      const p = on(k);
      if (p[2] < BACK) break;
      if (p[1] > land.y(p[0], p[2])) continue;
      let [a, b] = [was, k];
      for (let i = 0; i < 6; i++) {
        const m = (a + b) / 2;
        const q = on(m);
        if (q[1] > land.y(q[0], q[2])) a = m;
        else b = m;
      }
      const q = on(b);
      return { p: [q[0], q[1] + 0.2, q[2]], k: size(b), map: onMap(q), what: 'ground' };
    }
    if (way[2] > -0.05) return null;
    const k = (BACK - view.at[2]) / way[2];
    const p = on(k);
    const met = far.some((l) => {
      const [lx, ly] = on((l.z - view.at[2]) / way[2]);
      return l.holds(lx, ly);
    });
    return { p, k: size(k), map: onMap(p), what: met ? 'rock' : 'sky' };
  };
};
