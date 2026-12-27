/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dots and loops of the pattern drawn at this stop.
import { $ } from '../page.js';
import * as K from '../line/knot.js';
export const field = { g: null };
export const toXY = (i) => [field.x + field.g.dots[i][0] * field.u, field.z - field.g.dots[i][1] * field.u],
  say = (t) => {
    const c = $('[data-count]');
    if (c.textContent !== t) c.textContent = t;
  };
export function count() {
  const f = K.follow(field.g),
    n = field.g.dots.length - f.lone.length,
    l = f.loops.length;
  say(
    !n
      ? 'Nothing drawn yet.'
      : l === 1
        ? `One line, going round ${n} dots.`
        : `${l} lines, going round ${n} dots.`,
  );
}
