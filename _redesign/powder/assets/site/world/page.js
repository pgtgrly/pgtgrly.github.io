/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything on the page is, in cells: the words and their boxes in the HTML are the ground plan of the rock.
import { clamp } from '../kit/shape.js';
import { STUFF } from './colours.js';

const root = document.documentElement;
const all = (css) => [...document.querySelectorAll(css)];

/* band: the small chamber on top of an inner page. fine: above 1 the grains are bigger, for a machine that cannot keep up */
export function measure(canvas, band, fine, longest) {
  const vw = band ? canvas.clientWidth : root.clientWidth;
  const vh = band ? canvas.clientHeight : innerHeight;
  const tall = vw < vh * 0.8;
  const from = band ? canvas.getBoundingClientRect() : { left: 0, top: -scrollY };
  const long = band ? vh : document.body.scrollHeight;
  const cells = band ? 130000 : tall ? 190000 : 400000;
  const C = Math.max(Math.sqrt((vw * vh) / cells), long / longest, 1) * fine; // how many pixels a grain is wide
  const W = Math.ceil(vw / C);
  const H = Math.ceil(long / C);
  const S = clamp(tall ? W / 430 : W / 800, 0.5, 1.4); // how big things are, in cells
  const box = (e, pad = 0) => {
    const r = e.getBoundingClientRect();
    return {
      x0: (r.left - from.left - pad) / C,
      x1: (r.right - from.left + pad) / C,
      y0: (r.top - from.top - pad) / C,
      y1: (r.bottom - from.top + pad) / C,
      e,
    };
  };
  const caves = all('.cave').map((e) => box(e));
  const words = all('[data-word]')
    .filter((e) => e.offsetWidth)
    .map((e) => ({
      ...box(e),
      text: e.dataset.word,
      name: e.dataset.name || 'name',
      stuff: STUFF[e.dataset.stuff],
      gap: +e.dataset.gap || 0.2,
    }));
  // a crack in the rock leads from each chamber to the next. The first one ends in the rock: it is full of lava
  const shafts = caves.slice(1).map((c, i) => ({
    x: W * (tall ? 0.955 : +(caves[i].e.dataset.shaft || 0.82)),
    y0: caves[i].y1 - 26 * S,
    y1: c.y0 + (i ? 34 : -22) * S,
    w: tall ? 5.5 : 9 * S,
  }));
  return {
    vw,
    vh,
    C,
    W,
    H,
    S,
    tall,
    band,
    caves,
    words,
    shafts,
    slabs: all('.slab').map((e) => box(e, 14)),
    texts: all('.copy:not(.slab)').map((e) => box(e, 6)),
    spot: Object.fromEntries(all('[data-spot]').map((e) => [e.dataset.spot, box(e)])),
    name: all('h1 [data-word]').map((e) => e.dataset.word),
    stops: all('.room').map((e) => e.getBoundingClientRect().top + scrollY),
  };
}
