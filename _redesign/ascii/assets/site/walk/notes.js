/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words you came for. They stand on the page itself, and the letters step aside for them.
import { smooth } from '../kit/shape.js';
import { $, acts } from '../page.js';

const HOLES = 8;
const CALM_AFTER = 4.6; // after the bang everything is in the air for a while, the notes too

export function notes(w) {
  const { type } = w;
  const [holes, open] = [type.U.uHole.value, type.U.uHoleA.value];
  const bar = $('.top');
  const ways = $('.exits'); // they go away with the page
  const all = acts.map((act) => [...act.querySelectorAll('.note')]);
  return () => {
    const [i, , x] = w.at;
    const [cx, cy] = [w.dpr / type.cw, w.dpr / type.ch];
    let n = 0;
    acts.forEach((act, k) => {
      const here = k === i ? 1 - smooth(0.405, 0.495, x) : k === i + 1 ? smooth(0.505, 0.595, x) : 0;
      const on = k === 3 && w.hill.since < CALM_AFTER ? 0 : here;
      act.style.setProperty('--on', smooth(0.35, 0.85, on).toFixed(3));
      act.classList.toggle('off', on < 0.5);
      if (on <= 0.02) return;
      const [top, , extra] = w.tops[k];
      const rise = Math.max(0, Math.min(extra, scrollY - top));
      act.style.setProperty('--lift', extra - rise + 'px');
      for (const note of all[k]) {
        const b = note.getBoundingClientRect();
        if (n >= HOLES - 1 || b.bottom < 0 || b.top > w.vh) continue;
        holes[n].set(b.left * cx - 1.5, b.top * cy - 0.8, b.right * cx + 1.5, b.bottom * cy + 0.8);
        open[n++] = on;
      }
    });
    const edge = Math.max(bar.getBoundingClientRect().bottom, ways.getBoundingClientRect().bottom);
    holes[n].set(-9, -9, type.cols + 9, edge * cy + 0.2);
    open[n++] = 1;
    for (; n < HOLES; n++) open[n] = 0;
  };
}
