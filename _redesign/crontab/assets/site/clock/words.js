/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Real HTML, laid exactly over the enamel.
import { $$, $, tall, band, root } from './page.js';
import { L } from './places.js';
import { LEAST } from './full.js';
import { jobs } from './time.js';
import { rooms } from './rooms.js';
import { V } from '../kit/geo.js';
import { lengthen, room, scale } from './tour.js';
import { cam } from './workshop.js';
import { it } from './it.js';
import { smooth } from '../kit/shape.js';

const plates = $$('.plate').map((e) => ({ e, p: e.dataset.plate === 'bio' ? L.bio : L.how }));
const tags = $$('[data-rope]').map((e) => ({ e, k: +e.dataset.rope - 1 }));
const leaves = jobs.slice(1).map((j, i) => (rooms[i].flap ? [$('.leaves', j)] : $$('.leaf', j)));
const Q = [V(), V(), V(), V()];
const X = V();
const m3 = (e, q, w0, h0) => {
  // the one flat map that takes a w0 by h0 rectangle to these four corners
  const [a, b, c, d] = q.map((p) => {
      X.copy(p).project(cam);
      return [(X.x * 0.5 + 0.5) * it.W, (0.5 - X.y * 0.5) * it.H];
    }),
    dx1 = b[0] - c[0],
    dx2 = d[0] - c[0],
    sx1 = a[0] - b[0] + c[0] - d[0],
    dy1 = b[1] - c[1],
    dy2 = d[1] - c[1],
    sy1 = a[1] - b[1] + c[1] - d[1],
    den = dx1 * dy2 - dx2 * dy1 || 1e-9,
    g = (sx1 * dy2 - dx2 * sy1) / den,
    h = (dx1 * sy1 - sx1 * dy1) / den;
  e.style.transform = `matrix3d(${[(b[0] - a[0] + g * b[0]) / w0, (b[1] - a[1] + g * b[1]) / w0, 0, g / w0, (d[0] - a[0] + h * d[0]) / h0, (d[1] - a[1] + h * d[1]) / h0, 0, h / h0, 0, 0, 1, 0, a[0], a[1], 0, 1].map((v) => v.toFixed(7)).join()})`;
};
const rect = (m, x, y, a, b, z) => {
  Q[0].set(x - a / 2, y + b / 2, z);
  Q[1].set(x + a / 2, y + b / 2, z);
  Q[2].set(x + a / 2, y - b / 2, z);
  Q[3].set(x - a / 2, y - b / 2, z);
  if (m) for (const p of Q) p.applyMatrix4(m);
  return Q;
};
const set = (e, [a, b], k) => {
  e.style.setProperty('--w', `${(a * k).toFixed(1)}px`);
  e.style.setProperty('--h', `${(b * k).toFixed(1)}px`);
  e._w = a * k;
  e._h = b * k;
};
// how far down the words on a leaf go
const ends = (e) =>
  Math.max(...[...e.children].map((z) => z.offsetTop + z.offsetHeight)) +
  parseFloat(getComputedStyle(e).paddingBottom);
// the largest size at which all of them fit into a height, but never less than `least`
function shrink(list, size, high, least) {
  for (;;) {
    for (const e of list) e.style.setProperty('--size', `${size.toFixed(2)}px`);
    if (size <= least || list.every((e) => ends(e) <= high + 1 && e.scrollWidth <= e._w + 1)) return;
    size = Math.max(least, size * 0.955);
  }
}
function write(list, n) {
  const R = rooms[n];
  const s = scale(n + 1);
  if (!R.flap) {
    for (const e of list) set(e, R.leaf, s);
    return shrink(list, 0.088 * R.leaf[0] * s, R.leaf[1] * s, 15);
  }
  // a flap may be longer than the window
  const [e] = list;
  const high = Math.min(L.leaves[n][1], room(n + 1));
  set(e, [R.leaf[0], high], s);
  shrink(list, (tall || n !== 1 ? 0.056 : 0.0285) * R.leaf[0] * s, high * s, n === 1 ? 15 : LEAST);
  R.doors[0].stretch(Math.max(high, ends(e) / s));
  set(e, R.leaf, s);
}
export function sizes() {
  const s = scale(0);
  for (const { e, p } of plates) {
    set(e, p.slice(2), s);
    let size = p[2] * s * (tall ? (e.dataset.plate === 'bio' ? 0.051 : 0.056) : 0.069);
    for (let i = 0; i < 14; i++) {
      e.style.fontSize = `${Math.max(size, e.dataset.plate === 'bio' ? 15 : 14)}px`;
      if (e.scrollHeight <= e._h + 1) break;
      size *= 0.95;
    }
  }
  for (const { e } of tags) set(e, L.tag, s);
  leaves.forEach(write);
  lengthen();
}
export function lay() {
  if (band) return;
  const o = 1 - smooth(0.12, 0.4, it.u);
  root.classList.toggle('away', o < 0.8);
  for (const { e, p } of plates) {
    e.style.setProperty('--o', o);
    e.style.visibility = o < 0.02 ? 'hidden' : '';
    if (o > 0.01) m3(e, rect(null, p[0], p[1], p[2], p[3], 0.142), e._w, e._h);
  }
  for (const { e, k } of tags) {
    const R = rooms[k];
    e.style.setProperty('--o', o);
    if (o > 0.01)
      m3(e, rect(null, R.x, R.tag.position.y, L.tag[0], L.tag[1], R.tag.position.z + 0.062), e._w, e._h);
  }
  leaves.forEach((l, i) => {
    const R = rooms[i],
      near = 1 - smooth(0.1, 0.3, Math.abs(it.u - i - 1)),
      a = near * smooth(0.45, 0.8, R.open);
    l.forEach((e, j) => {
      const on = a > 0.5;
      if (e._on !== on) {
        e._on = on;
        e.classList.toggle('on', on);
      }
      e.style.opacity = a.toFixed(3);
      if (a > 0.01) {
        const D = R.doors[j];
        if (R.flap)
          m3(
            e,
            rect(D.d.matrixWorld, 0, D.b.scale.y / 2, R.leaf[0], R.leaf[1], -0.028)
              .slice()
              .map((p, n, q) => q[[3, 2, 1, 0][n]]),
            e._w,
            e._h,
          );
        else
          m3(
            e,
            [
              [1, 1],
              [0, 1],
              [0, -1],
              [1, -1],
            ].map(([a, b], n) =>
              Q[n]
                .set(-D.s * D.hw * 0.5 + (a - 0.5) * R.leaf[0], (b * R.leaf[1]) / 2, -0.028)
                .applyMatrix4(D.d.matrixWorld),
            ),
            e._w,
            e._h,
          );
      }
    });
  });
}
