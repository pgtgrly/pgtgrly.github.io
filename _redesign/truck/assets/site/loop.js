/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The clock. It hands out small steps, and draws less finely when the machine can't keep up.
import { whileVisible } from './visible.js';
import { clamp } from './kit/shape.js';

const STEP = 0.034;
const SLOW = 1 / 34; // seconds for one picture, above which it is too slow
const COARSEST = 0.42;

export function loop(look, { step, draw, resize, signal }) {
  let last = performance.now();
  let late = 0;
  function ease(took) {
    if (took > 1.5 || window.loading?.busy) return;
    late = took > SLOW ? late + took : Math.max(0, late - took * 0.5);
    if (late < 1.4 || look.scale <= COARSEST) return;
    look.scale = Math.max(COARSEST, look.scale * 0.8);
    if (look.scale < 0.7 && look.samples > 2) look.samples = 2;
    late = -1;
    resize();
  }
  whileVisible(
    (now) => {
      const took = Math.max(0, now - last) / 1000;
      last = now;
      if (window.loading?.busy) return; // nobody sees it, and the trucks are being painted

      ease(took); // before the picture: a new size empties the canvas
      let left = clamp(took, 0.001, 0.12);
      while (left > 0) {
        step(Math.min(left, STEP));
        left -= STEP;
      }
      draw();
    },
    {
      signal,
      resume(time) {
        last = time;
      },
    },
  );
}
