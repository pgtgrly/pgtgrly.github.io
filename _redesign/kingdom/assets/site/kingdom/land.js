/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The kingdom itself: four islands and the bridges between them.
// Every piece says how many seconds into its island's age it goes up. Scrolling is what makes an island older (scene.js).
import { builder } from './builder.js';
import { city } from './isle-city.js';
import { works } from './isle-works.js';
import { harbour } from './isle-harbour.js';
import { library } from './isle-library.js';
import { groundAt, stamp } from './engine.js';

// x and z of both ends, and the island it belongs to
const bridges = (narrow) => [
  [8, narrow ? 3.3 : 4.25, 17, narrow ? 3.3 : 4.25, 1],
  [0.8, 10, 0.8, 20, 3],
  [-15.5, -20, -15.5, -38, 2],
];
// from shore to shore, on as many arches as it takes
function span(isles, [x0, z0, x1, z1, id]) {
  const I = isles[id],
    ax = x0 !== x1,
    L = Math.abs(ax ? x1 - x0 : z1 - z0),
    s = Math.sign(ax ? x1 - x0 : z1 - z0),
    at = (i) => (ax ? [x0 + s * i, z0] : [x0, z0 + s * i]);
  const dry = (i) => {
    const [x, z] = at(i);
    return groundAt(x, z) > 0.05;
  };
  let a = 0,
    b = L;
  while (dry(a + 0.5) && a < L) a += 0.5;
  while (dry(b - 0.5) && b > a) b -= 0.5;
  const n = Math.max(1, Math.round((b - a) / 3.4)),
    w = (b - a) / n,
    col = '#ffe9dc';
  for (let k = 0; k < n; k++) {
    const m = a + (k + 0.5) * w,
      [x, z] = at(m),
      t = 0.3 + k * 0.1;
    I.put('box', x, 0.72, z, ax ? w : 2.3, 0.34, ax ? 2.3 : w, col, 3, t);
    for (const e of [-1.08, 1.08])
      I.put('box', ax ? x : x + e, 1.06, ax ? z + e : z, ax ? w : 0.2, 0.36, ax ? 0.2 : w, col, 2, t + 0.1);
    const [px, pz] = at(a + k * w + (k ? 0 : 0.6));
    I.put('box', px, -1.6, pz, ax ? 0.9 : 2.5, 2.5, ax ? 2.5 : 0.9, '#e9cdbf', 3, t);
    for (const q of [-0.32, 0.32]) {
      const [gx, gz] = at(m + q * w);
      I.put('box', gx, 0.3, gz, ax ? w * 0.22 : 2.1, 0.46, ax ? 2.1 : w * 0.22, col, 3, t);
    }
  }
  const [p, q] = [at(a - 0.4), at(b + 0.4)];
  stamp(
    Math.min(p[0], q[0]) - (ax ? 0 : 1),
    Math.min(p[1], q[1]) - (ax ? 1 : 0),
    Math.max(p[0], q[0]) + (ax ? 0 : 1),
    Math.max(p[1], q[1]) + (ax ? 1 : 0),
    1.06,
    'deck',
  );
}

export function build(narrow, lost, talks) {
  const K = builder(narrow, lost, talks);
  city(K);
  works(K);
  harbour(K);
  library(K);
  return { ...K, bridges: () => bridges(narrow).forEach((b) => span(K.isles, b)) };
}
