/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cutting: a finished piece along the crease, and a card in the outline of an app's own picture.
import * as T from './kit/three.min.js';
import { card } from './paper.js';
import { loops } from './marks.js';

// cut a finished piece along the crease, so that any letter can stand on the fold
export const cleave = (g) => {
  const s0 = g.index ? g.toNonIndexed() : g,
    names = Object.keys(s0.attributes),
    pi = names.indexOf('position');
  return [-1, 1].map((side) => {
    const out = names.map(() => []),
      P = s0.attributes.position;
    for (let i = 0; i < P.count; i += 3) {
      const tri = [0, 1, 2].map((k) =>
          names.map((n) => {
            const a = s0.attributes[n],
              z = a.itemSize;
            return Array.from(a.array.subarray((i + k) * z, (i + k + 1) * z));
          }),
        ),
        poly = [];
      tri.forEach((a, k) => {
        const b = tri[(k + 1) % 3],
          xa = a[pi][0] * side,
          xb = b[pi][0] * side;
        if (xa >= 0) poly.push(a);
        if (xa >= 0 !== xb >= 0) {
          const t = xa / (xa - xb);
          poly.push(a.map((v, j) => v.map((q, m) => q + (b[j][m] - q) * t)));
        }
      });
      for (let k = 1; k + 1 < poly.length; k++)
        for (const v of [poly[0], poly[k], poly[k + 1]]) v.forEach((q, j) => out[j].push(...q));
    }
    const h = new T.BufferGeometry();
    names.forEach((n, j) =>
      h.setAttribute(n, new T.BufferAttribute(new Float32Array(out[j]), s0.attributes[n].itemSize)),
    );
    return h;
  });
};

const inside = ([x, y], loop) => {
  let is = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [a, b] = loop[i],
      [c, d] = loop[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) is = !is;
  }
  return is;
};
// every second outline inside another one is a hole
export const picture = (app, high, colour, o = {}) => {
  const all = loops(app, 1.4).map((l) => l.map(([x, y]) => [x * high + (o.x ?? 0), y * high + (o.y ?? 0)])),
    around = all.map((l) => all.filter((k) => k !== l && inside(l[0], k)));
  return all
    .map((l, i) => {
      if (around[i].length % 2) return null;
      const holes = all.filter((k, j) => around[j].includes(l) && around[j].length === around[i].length + 1);
      return card(l, colour, { ...o, holes });
    })
    .filter(Boolean);
};
