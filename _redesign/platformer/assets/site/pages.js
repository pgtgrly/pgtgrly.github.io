/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fifth part: the posts, a page each.

import { mesh } from './kit/geo.js';
import { sheets } from './sheets.js';
import { way } from './pages-way.js';
import { doodle } from './doodles.js';
import { count } from './slides.js';

const { abs, floor } = Math;

export function pages({ L, D, scene, tall, art, ledge, zone, boxed, P, topOf, coin, clipG }) {
  const cx = P(128.8, 65),
    z = zone(cx, 0, P(26.8, 13.4), P(16.8, 27.4), { z: 0.3 });
  z.floor = P(-8.4, -13.4);
  z.rest = P([cx - 7.5, -7.9], [cx - 1, -12.6]);
  const { w, h, order, pages } = sheets({ D, scene, tall, ledge, boxed, P, topOf, cx, z });
  // the pages that have no post yet
  for (const o of pages.slice(count('b-post'))) {
    const d = art(z, 30 + o.i, o.zz + 0.006);
    d.speed = 26;
    doodle(d, o.i, o.X - 0.5, o.Y - 0.1, P(1, 0.72));
  }
  z.height = (x, y) => {
    const o = pages.find((o) => abs(x - o.X) < w / 2 + 0.1 && abs(y + 0.3 - o.Y) < h / 2 + 0.9);
    return o ? o.zz + 0.03 : 0.06;
  };
  // chains of paper clips hang down the gaps
  const hue = ['#d8322a', '#2a6fc4', '#e9a91c', '#3b9a55', '#ff5a1f', '#c9ccd0'],
    chain = (X, y0, y1) => {
      const n = floor((y1 - y0 + 0.2) / 1.5);
      for (let i = 0; i < n; i++) {
        const m = mesh(clipG(hue[i % 6]), D.M);
        m.position.set(X + 0.02 * (i % 2 ? 1 : -1), y1 - 1.0 - i * 1.5, 0.36);
        m.rotation.z = 0.12 * (i % 2 ? 1 : -1);
        scene.add(m);
      }
      L.ladders.push({ x: X, y0, y1, zone: z });
      return X;
    };
  D.sheet(
    P(cx - 10.9, cx - 3.9),
    P(7.05, 12.35),
    P(4.6, 5.0),
    P(1.35, 1.6),
    0.03,
    D.paper([0.9, 0.84, 0.68], { raw: 1 }),
    { lift: 0.1, turn: 0 },
  );
  boxed(z, '.b-writing', P(cx - 12.8, cx - 5.9), P(7.72, 13.12), P(4.4, 6), { z: 0.04, fs: P(33, 38) });
  const tag = P([cx + 9.15, -5.2, 3.8, 1.5], [cx - 6.1, -10.0, 4.6, 1.7]);
  D.sheet(tag[0] + tag[2] / 2, tag[1] - tag[3] / 2, tag[2], tag[3], 0.06, D.paper([0.99, 0.47, 0.2], {}), {
    lift: 0.3,
  });
  boxed(z, '.b-all', tag[0] + 0.45, tag[1] - 0.32, tag[2] - 0.6, { z: 0.07, fs: P(26, 38) });
  ledge(z, topOf(tag[0], tag[0] + tag[2], tag[1]), { z: 0.08 });
  way({ L, tall, coin, cx, z, w, order, pages, chain, tag });
}
