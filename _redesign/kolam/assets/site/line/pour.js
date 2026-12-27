/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything a hand can do with flour and powder: a line, dots, a stencil, a whole figure, words.
import { flour } from '../stage.js';
import { rng, T } from '../floor/things.js';
import { pinch, Line } from '../floor/flour.js';
import { WHITE, clamp, raw, POWDER } from '../page.js';
import { live } from '../live.js';
import { beams } from '../floor/pools.js';
import * as K from './knot.js';

export const line1 = (l, o = {}) => ({
  ...o,
  line: l,
  go(a, b) {
    l.pour(flour, a * l.len, b * l.len);
  },
});
export const dots = (list, size, o = {}) => {
  const r = rng(4);
  return {
    ...o,
    go(a, b) {
      const n = list.length;
      for (let i = Math.floor(a * n + 1e-6); i < Math.floor(b * n + 1e-6); i++)
        pinch(flour, list[i][0], list[i][1], size, o.c || WHITE, o.n || 70, r);
    },
  };
};
export const shake = (pic, o = {}) => {
  let seed = o.seed || 1;
  return {
    ...o,
    go(a, b) {
      const n = b - a > 0.9 ? Math.round((o.much || 4.5) * 1.6) : 1;
      for (let i = 0; i < n; i++)
        flour.shake(pic, n > 1 ? 0.6 : clamp((b - a) * (o.much || 4.5)), seed++, o.loose || 1);
    },
    drop: () => release(pic),
    end() {
      release(pic);
      o.end?.();
    },
  };
};
// a stencil: draw on it in metres, where things are on the floor
export function release(pic) {
  if (pic.keep || !pic.tex.image.width) return;
  pic.tex.dispose();
  pic.tex.image.width = pic.tex.image.height = 0;
}
export function stencil(r, f, k = 0.75, keep) {
  const s = Math.min(flour.fineAt(r.x, r.z) * 620 * k, 1900 / Math.max(r.w, r.h)),
    c = keep?.tex?.image ?? document.createElement('canvas');
  if (!keep?.tex) {
    c.width = keep?.side ?? Math.max(2, Math.ceil(r.w * s));
    c.height = keep?.side ?? Math.max(2, Math.ceil(r.h * s));
  }
  const x = c.getContext('2d');
  if (keep) {
    x.resetTransform();
    x.clearRect(0, 0, c.width, c.height);
    x.save();
  }
  x.setTransform(
    c.width / r.w,
    0,
    0,
    c.height / r.h,
    ((r.w / 2 - r.x) * c.width) / r.w,
    ((r.h / 2 - r.z) * c.height) / r.h,
  );
  f(x);
  const t = keep?.tex ?? new T.CanvasTexture(c);
  if (keep) {
    x.restore();
    keep.tex = t;
    t.needsUpdate = true;
  }
  t.colorSpace = T.NoColorSpace;
  t.premultiplyAlpha = true;
  t.generateMipmaps = false;
  t.minFilter = T.LinearFilter;
  return { keep, tex: t, x: r.x, z: r.z, w: r.w, h: r.h };
}
/* one figure: dots, then the line round them, then the colour inside it. g is dots and bonds; unit is the gap between dots, in metres */
export function figure(
  p,
  g,
  cx,
  cz,
  unit,
  {
    fill = null,
    time: tm = 4,
    wait = 0,
    w: thick = 0.15,
    seed = 3,
    c = raw(POWDER.white),
    spots = true,
    lone = false,
  } = {},
) {
  const at = (x, y) => [cx + x * unit, cz - y * unit],
    path = new Path2D(),
    lines = K.draw(g, { lone }).map((L, k) => {
      const q = [];
      for (let i = 0; i < L.pts.length; i += 2) q.push(...at(L.pts[i], L.pts[i + 1]));
      for (let i = 0; i < q.length; i += 2) i ? path.lineTo(q[i], q[i + 1]) : path.moveTo(q[i], q[i + 1]);
      path.closePath();
      return new Line(q, { w: unit * thick, seed: seed + k, wob: unit * 0.013, c });
    }),
    D = g.dots.map((d) => at(...d)),
    xs = D.map((d) => d[0]),
    zs = D.map((d) => d[1]),
    x1 = Math.min(...xs) - unit * 0.6,
    x2 = Math.max(...xs) + unit * 0.6,
    z1 = Math.min(...zs) - unit * 0.6,
    z2 = Math.max(...zs) + unit * 0.6,
    r = { x: (x1 + x2) / 2, z: (z1 + z2) / 2, w: x2 - x1, h: z2 - z1, x1, x2, z1, z2 };
  if (fill)
    p.start(
      shake(
        stencil(r, (x) => {
          x.fillStyle = fill(x, r);
          x.fill(path, 'evenodd');
          x.globalCompositeOperation = 'destination-out';
          x.lineWidth = unit * thick * 0.75;
          x.stroke(path);
        }),
        { wait: wait + tm * 0.22, time: tm * 0.7, seed: seed * 7 },
      ),
    );
  if (spots) p.start(dots(D, unit * 0.1, { wait, time: Math.min(0.7, tm * 0.2) }));
  const total = lines.reduce((a, l) => a + l.len, 0);
  let t = wait + Math.min(0.5, tm * 0.12);
  const span = tm * 0.88;
  for (const l of lines) {
    const d = (span * l.len) / total;
    p.start(line1(l, { wait: t, time: d, seed: 9 }));
    t += d;
  }
  return { ...r, lines, D, path, tip: lines[0] };
}
export const radial =
  (...cs) =>
  (x, r) => {
    const G = x.createRadialGradient(r.x, r.z, 0, r.x, r.z, Math.max(r.w, r.h) * 0.5);
    cs.forEach((c, i) => G.addColorStop(i / Math.max(1, cs.length - 1), POWDER[c] || c));
    return G;
  };
export const across =
  (...cs) =>
  (x, r) => {
    const G = x.createLinearGradient(r.x1, r.z1, r.x2, r.z2);
    cs.forEach((c, i) => G.addColorStop(i / Math.max(1, cs.length - 1), POWDER[c] || c));
    return G;
  };
// words, written through a stencil in the page's own type, exactly where the page puts them
export const pen = document.createElement('canvas').getContext('2d');
export function letters(p, el, { c = POWDER.white, wait = 0.2, time: tm = 1.6 } = {}) {
  const cs = getComputedStyle(el),
    font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
    rows = [];
  pen.font = font;
  const m = pen.measureText('Hg'),
    A = m.fontBoundingBoxAscent,
    D = m.fontBoundingBoxDescent,
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());)
    for (const w of n.data.matchAll(/\S+/g)) {
      const R = document.createRange();
      R.setStart(n, w.index);
      R.setEnd(n, w.index + w[0].length);
      const q = R.getBoundingClientRect(),
        last = rows.at(-1);
      if (last && Math.abs(last.t - q.top) < q.height * 0.4) {
        last.s += ' ' + w[0];
        last.r = q.right;
      } else rows.push({ s: w[0], l: q.left, r: q.right, t: q.top, h: q.height });
    }
  const b = p.box(el),
    pad = 0.03,
    r = { x: b.x, z: b.z, w: b.w + pad * 2, h: b.h + pad * 2 };
  p.start(
    shake(
      stencil(
        r,
        (x) => {
          x.translate(p.x, p.y);
          x.scale(1 / p.S, 1 / p.S);
          x.font = font;
          x.letterSpacing = cs.letterSpacing;
          x.fillStyle = c;
          for (const q of rows) x.fillText(q.s, q.l - live.W / 2, q.t - live.H / 2 + (q.h * A) / (A + D));
        },
        1,
      ),
      { wait, time: tm, loose: 0.22 },
    ),
  );
  el.classList.add('flour');
  if (!beams.list.some((q) => q.el === el)) beams.add({ x: b.x, z: b.z, w: b.w, h: b.h, el });
}
