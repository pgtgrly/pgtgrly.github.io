/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A glass of cola, close enough to fill the page. Scroll and you drink it.
import { open } from './glass.js';
export { band, root, $, q, canvas, still, pinned, TAU, clamp, mix, smooth, G, turned };
const band = document.querySelector('canvas.drink')?.dataset.drink === 'band',
  root = document.documentElement,
  $ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  canvas = document.querySelector('canvas.drink'),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const still = q.has('still') || calm,
  pinned = q.has('u'),
  TAU = Math.PI * 2,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t, a = 0, b = 1) => ((t = clamp((t - a) / (b - a))), t * t * (3 - 2 * t));
const G = canvas && open(canvas);
const start = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', start, { once: true });
  begin().catch((e) => {
    root.classList.remove('js', 'on', 'lit');
    throw e;
  });
};
if (G) setTimeout(start, 0);
else {
  root.classList.remove('js');
  console.info('No 3D here, so the page is showing its words without the cola.');
}
function turned(a, b, c) {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cc = Math.cos(c),
    sc = Math.sin(c);
  return [
    cb * cc,
    cb * sc,
    -sb,
    sa * sb * cc - ca * sc,
    sa * sb * sc + ca * cc,
    sa * cb,
    ca * sb * cc + sa * sc,
    ca * sb * sc - sa * cc,
    ca * cb,
  ];
}
const begin = () => import('./scene.js');
