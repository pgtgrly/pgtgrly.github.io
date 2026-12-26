/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The blog, the posts and the missing page: a view of the level behind the title. The words come first; the level is built in a worker,
   and one picture of it is drawn when it is ready. Every title has a place of its own, found from its letters. */
import { View } from './view.js';
import { RGBA } from './pal.js';
import { unpack } from './ground.js';
import { hang } from './stand.js';
import { run } from './run.js';
const mast = document.querySelector('.mast'),
  title = document.querySelector('h1')?.textContent ?? '',
  { round, ceil, cos, sin, max } = Math;
let level = null,
  path = null,
  wide = 0;
const seed = (t) => {
  let h = 2166136261;
  for (const c of t) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
};
// somewhere on the walk with a long view ahead
function place() {
  let h = seed(title);
  for (let i = 0; i < 60; i++) {
    h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0;
    const p = path.at(h % (path.length | 0));
    if (p.near < 0.05 && level.map.reach(p.x, p.y, cos(p.a), sin(p.a), 900) > 480) return p;
  }
  return path.at(1000);
}
function draw() {
  const w = mast.clientWidth,
    h = mast.clientHeight,
    dpr = devicePixelRatio || 1,
    k = max(1, round((w > 700 ? 3 : 2) * dpr)) / dpr,
    W = ceil(w / k),
    H = ceil(h / k);
  wide = w;
  const V = new View(W, H);
  V.draw(level.map, { ...place(), hz: H * 0.5, f: max(W * 0.5, H * 1.1), s: null });
  const c =
    mast.querySelector('.place') ||
    mast.insertBefore(
      Object.assign(document.createElement('canvas'), { className: 'place' }),
      mast.firstChild,
    );
  c.setAttribute('aria-hidden', true);
  c.width = W;
  c.height = H;
  c.style.width = W * k + 'px';
  c.style.height = H * k + 'px';
  const x = c.getContext('2d'),
    img = x.createImageData(W, H),
    u = new Uint32Array(img.data.buffer);
  for (let i = 0; i < u.length; i++) u[i] = RGBA[V.px[i]];
  x.putImageData(img, 0, 0);
  c.classList.add('there');
}
if (mast)
  try {
    const w = new Worker(new URL('./forge.js', import.meta.url), { type: 'module' });
    w.onmessage = (e) => {
      w.terminate();
      level = unpack(e.data.out);
      hang(level.signs, false);
      path = run(level);
      draw();
    };
    w.postMessage({ id: 1, what: 'level' });
    addEventListener('resize', () => {
      if (level && mast.clientWidth !== wide) draw();
    });
  } catch {
    /* the words are all there without it */
  }
