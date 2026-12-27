/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hand: press to drip ink, drag to paint. In the night sky of the studio's sheet the same brush leaves clean paper.
import { Sheet, clamp } from './paint.js';
import * as P from './pictures.js';
import { INKS, page, pt } from './page.js';

// pen: the ink somebody has picked on the last sheet, or null for the next in turn
export const holding = { pen: null };
const colour = () => INKS[holding.pen ?? pt.c];
const small = () => Math.min(page.W, page.H);

// water: what lies over the sheet. sky(): is there a night on it?
// wake(): something has happened. redraw(): paint it now, for reduced motion. touch(x, y): true if the picture itself takes the press
export function makeHand(canvas, { water, sky, wake, redraw, touch }) {
  const nightAt = (y) => sky() && y < page.H * (page.tall ? 0.47 : 0.53);
  const drip = (x, y, k = 1) => {
    if (nightAt(y)) {
      const S = new Sheet();
      P.disc(S, x, y, small() * (0.012 + 0.02 * Math.min(1.5, pt.held)), { soft: 0.45, resist: 1, k: 0.75 });
      S.T = 1e6;
      water.mark(S, 1);
    } else water.drop(x, y, small() * (0.011 + 0.01 * Math.min(1.2, pt.held)), colour(), 0.85, 0.9 * k);
  };
  // the stroke that is being pulled. It is painted in pieces, and only its loose end is kept
  const ribbon = (end) => {
    const p = pt.path;
    if (p.length < 2) return;
    const S = new Sheet(),
      width = small() * (page.tall ? 0.085 : 0.062),
      dry = 0.1 + 0.22 * clamp((pt.fast || 0) * 0.4),
      bare = nightAt(p[0][1]);
    S.stroke(p, { w: width, c: colour(), dry, seed: pt.seed, long: pt.len, open: !end, at: 0, take: 0 });
    if (bare) for (const part of S.parts) part.add = 2;
    water.mark(S, bare);
    if (!page.still && !bare)
      for (let i = 1; i < p.length; i += 2)
        if (Math.random() < 0.5 && pt.len < width * 9)
          water.drop(p[i][0], p[i][1], width * 0.16 * p[i][2], colour(), 0.35, 0.12);
    const keep = Math.max(0, p.length - 3);
    for (let i = 1; i <= keep; i++) pt.len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    pt.path = p.slice(keep);
    if (page.still) redraw();
  };

  // a mouse that only passes by pushes the water a little
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || pt.down) return;
      const [x, y] = [e.clientX, e.clientY],
        d = Math.hypot(x - (pt.lx ?? x), y - (pt.ly ?? y));
      if (pt.lx === undefined || d > 90) {
        if (d > 90 && !page.still) water.ring(x, y, 0.35);
        pt.lx = x;
        pt.ly = y;
      }
      if (!page.still) water.poke(x, y, (x - pt.x) * 2.2, (y - pt.y) * 2.2, small() * 0.05);
      Object.assign(pt, { x, y, in: 1 });
    },
    { passive: true },
  );
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const [x, y] = [e.clientX, e.clientY];
    Object.assign(pt, { x, y, in: 1 });
    if (touch(x, y)) return wake();
    Object.assign(pt, {
      used: 1,
      down: 1,
      held: 0,
      moved: 0,
      path: [[x, y, 0.8]],
      len: 0,
      width: 1,
      c: (pt.c + 1) % INKS.length,
      seed: Math.random() * 9,
    });
    water.ring(x, y, 1);
    drip(x, y);
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pt.down) return;
    const passed = e.getCoalescedEvents?.() || [];
    for (const v of passed.length ? passed : [e]) {
      const [x, y] = [v.clientX, v.clientY],
        a = pt.path[pt.path.length - 1],
        d = Math.hypot(x - a[0], y - a[1]);
      if (d < 3) continue;
      pt.moved = 1;
      const speed = d / Math.max(4, v.timeStamp - (pt.ts || v.timeStamp - 16));
      pt.ts = v.timeStamp;
      const press =
        v.pointerType === 'pen' && v.pressure ? v.pressure * 1.2 : clamp(1.05 - speed * 0.28, 0.28, 1);
      pt.width += (press - pt.width) * 0.35;
      pt.path.push([x, y, pt.width]);
      pt.fast = speed;
    }
    if (pt.path.length > 3) ribbon();
    pt.x = e.clientX;
    pt.y = e.clientY;
    wake();
  });
  const up = () => {
    if (!pt.down) return;
    pt.down = 0;
    if (pt.moved && pt.path.length > 1) ribbon(true);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  document.addEventListener('pointerleave', () => (pt.in = 0));
  return { drip };
}
