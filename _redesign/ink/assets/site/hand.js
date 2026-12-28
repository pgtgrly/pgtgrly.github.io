/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One tap, one drop. On the studio's dark sky, open a speck of white paper.
import { Sheet } from './paint.js';
import { disc } from './pictures.js';
import { INKS, page, pt } from './page.js';

export function makeHand(canvas, { water, sky, wake, touch }) {
  const spark = new Sheet(256);
  document.addEventListener('click', (e) => {
    if (e.target !== canvas && (!e.target.closest?.('section.here .pr') || e.target.closest('a, button')))
      return;
    if (document.getSelection()?.isCollapsed === false) return;
    const x = e.clientX,
      y = e.clientY,
      small = Math.min(page.W, page.H);
    Object.assign(pt, { x, y, in: 1, until: page.time + 1.5 });
    if (touch(x, y)) return wake();
    pt.used = true;
    pt.c = (pt.c + 1) % INKS.length;
    water.ring(x, y, 1);
    if (sky() && y < page.H * (page.tall ? 0.47 : 0.53)) {
      const S = spark.clear();
      disc(S, x, y, small * 0.018, { soft: 0.45, resist: 1, k: 0.75 });
      S.T = 1e6;
      water.mark(S, 1);
    } else water.drop(x, y, small * 0.018, INKS[pt.c], 0.95, 0.9);
    wake();
  });
}
