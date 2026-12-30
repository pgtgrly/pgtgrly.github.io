/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything is, read off the page. A long list makes a tall box.
import { max, min } from './paintbox.js';
import { name, word } from './moulds.js';
import { box } from './boxes.js';
import { fall } from './pour.js';

// where each letter of the heading is on the page
function written(h1, face) {
  const c = document.createElement('canvas').getContext('2d');
  return [...h1.children].map((span) => {
    const look = getComputedStyle(span),
      size = parseFloat(look.fontSize),
      all = span.getBoundingClientRect(),
      tall = all.height / span.offsetHeight || 1;
    c.font = `900 ${size}px ${face}`;
    const m = c.measureText('H'),
      line = (span.offsetHeight + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    const base = all.top + scrollY + line * tall,
      node = span.firstChild;
    return [...node.data].map((q, i) => {
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      return { q: q.toUpperCase(), x: r.left + scrollX, w: r.width, base, tall, size, high: m.actualBoundingBoxAscent * tall }; // prettier-ignore
    });
  });
}

const HIDE = 30; // px of a box that lie behind its beams, above and below

export function* layout({ W, H, frames, beds, bands, solid, face, old }) {
  const wide = W > 760,
    e = wide ? max(1.05, min(1.6, W / 1100)) : min(1.15, W / 390),
    far = max(1.1 * H, 0.98 * W);
  const k = { W, H, e, wide, far, frames, beds: [], lumps: [], bands: [], pieces: [] };
  const edge = HIDE * e,
    box1 = ({ x, y, w, h }) => ({ x, y: y - edge, w, h: h + 2 * edge });
  // four places at most where words stand
  const calm = (rects) => {
    const out = rects.map((q) => [q.x - 8 * e, -(q.y + q.h) - 6 * e, q.x + q.w + 8 * e, -q.y + 6 * e]);
    while (out.length < 4) out.push([1e5, 1e5, 1e5, 1e5]);
    return out.slice(0, 4).flat();
  };
  const add = function* (i, b, made, more) {
    const bed = yield* beds.bed({ ...b, regions: made.regions, also: made.also, px: e, old: old?.beds[i] });
    bed.gate = -(b.y + made.gate);
    k.beds.push(Object.assign(bed, { deepest: [26 * e, 0], t: -1, plug: -1, i, ...more }));
    return bed;
  };

  /* ---- the name ---- */
  const b0 = box1(frames[0].bed),
    words = written(document.querySelector('h1'), face).map((row) =>
      word(
        row.map((m) => ({ ...m, x: m.x - b0.x, base: m.base - b0.y })),
        face,
      ),
    );
  const cup = wide ? words[0].x1 * 0.62 : b0.w * 0.62,
    n = name({ words, cup, w: b0.w, h: b0.h, px: e, wide });
  const bed = yield* add(0, b0, n, { calm: calm(frames[0].words) });
  k.cup = b0.x + cup;
  k.lumps.push(box(k, solid, b0, { cup: k.cup, out: b0.x + n.out }));
  const first = bands.band([[k.cup, 260, 30 * e, 5.5 * e, 0.1], [k.cup, -b0.y + 40 * e, 14 * e, 5 * e, 0.22], [k.cup, -b0.y - 16 * e, 4 * e, 5.5 * e, 0]], 26 * e); // prettier-ignore
  k.bands.push(first);
  k.pieces.push({ band: first, after: -1, page: [0, b0.y], lasts: fall(first.long, e) });
  k.pieces.push({ bed, after: -1, page: [b0.y, b0.y + b0.h], lasts: bed.secs });
  yield;
  return k;
}
