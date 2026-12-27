/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, standing in a meadow, each letter made of a different part of the blog.
import * as T from '../kit/three.min.js';
import { INK } from '../inks.js';
import { KIND as K } from '../letters/kinds.js';
import { Mould, V } from './mould.js';
import { letters, solid } from './solid.js';

import words from '../words.js';

const [first, last = ''] = words.name.toUpperCase().split(/\s+/);
const DEEP = 3.2;
const LINES = [
  { word: first, z: -21, high: 11.6, base: 18.9, gap: 0.26 },
  { word: last, z: 1, high: 10.6, base: 3.4, gap: 0.3 },
];

export function name(scene, material, pages, posts) {
  const groups = [];
  for (const { word, z, high, base, gap } of LINES)
    for (const letter of letters(word, high, 2.55, { gap })) {
      const xs = letter.out[0].map((p) => p[0]);
      const ys = letter.out[0].map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const front = DEEP / 2;
      const g = new T.Group();
      const n = groups.length;
      const page = pages.add(
        posts[n % posts.length].slice(n * 41),
        [V(x0, y1, front), V(x1, y1, front), V(x1, y0, front), V(x0, y0, front)],
        g,
      );
      const m = new Mould();
      solid(
        m,
        letter,
        DEEP,
        { ink: INK.red, tone: 1.0, page, kind: K.block, flat: 0 },
        { ink: INK.main, tone: 0.12, page, kind: K.solid, flat: 1 },
      );
      const mesh = m.mesh(material);
      mesh.userData.hot = ['letter', g];
      g.add(mesh);
      g.position.set(letter.x - 1, base + high / 2, z);
      g.userData = { home: g.position.clone(), hop: 9 };
      scene.add(g);
      groups.push(g);
    }
  return groups;
}
