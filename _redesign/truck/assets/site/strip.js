/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A painted plank over the blog, the posts and the lost page. It is painted once, and again if the window changes width.
import { loaded } from './faces.js';
import * as A from './paint.js';
const draw = () => {
  for (const e of document.querySelectorAll('.strip')) {
    const w = e.clientWidth,
      h = e.clientHeight,
      d = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) continue;
    const b = A.board(w, h, Math.round(w * d), A.NAVY, 4),
      low = e.dataset.strip === 'low';
    if (low) A.band('petals', 0, 0, w, h, A.GRN, A.YEL, A.RED);
    else {
      const t = Math.max(12, h * 0.13);
      A.rays(w / 2, h, w, 40, '#1242b0', '#0c2f8e');
      const s = e.dataset.sign,
        m = s ? Math.min(w * 0.5, h * s.length * 0.9) : h * 1.3;
      A.garden(
        4,
        t + 2,
        w - 8,
        h - t * 2 - 4,
        [
          [w / 2 - m / 2, 0, m, h],
          [w / 2 - m / 2 - h * 1.25, 0, h * 1.25, h],
          [w / 2 + m / 2, 0, h * 1.25, h],
        ],
        { size: h * 0.24, n: Math.round(w / 26) },
      );
      A.clip(A.rp(0, 0, w, h), () => {
        A.peacock(w / 2 - m / 2 - h * 0.12, h - t - 2, h * 0.7, 1);
        A.peacock(w / 2 + m / 2 + h * 0.12, h - t - 2, h * 0.7, -1);
      });
      if (s)
        A.sign(s, w / 2 - m / 2 + h * 0.2, t + h * 0.05, m - h * 0.4, h - t * 2 - h * 0.12, { thick: 1.1 });
      else A.lotus(w / 2, h - t - 4, h * 0.52);
      A.band('mirrors', 0, 0, w, t, A.RED, A.YEL, A.TUR);
      A.band('petals', 0, h - t, w, t, A.GRN, A.YEL, A.VERM);
    }
    e.width = b.paint.width;
    e.height = b.paint.height;
    e.getContext('2d').drawImage(b.paint, 0, 0);
  }
};
await loaded;
draw();
document.documentElement.classList.add('painted');
let was = innerWidth;
addEventListener('resize', () => {
  if (innerWidth !== was) {
    was = innerWidth;
    draw();
  }
});
