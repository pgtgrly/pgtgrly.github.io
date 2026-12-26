/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A strip of gummed paper, a little lifted in the middle.
import { Form } from './form.js';
import { smooth } from './sums.js';

export function strip() {
  const f = new Form();
  f.joint('root', [0, 0, 0]);
  f.skin({
    us: 40,
    vs: 6,
    at: (u, v) => [
      u * 2 - 1 + 0.02 * Math.sin(v * 9),
      (v - 0.5) * 0.3 + 0.012 * Math.sin(u * 23),
      0.5 + 0.16 * smooth(0.3, 0.5, u) * smooth(0.7, 0.5, u),
    ],
    skinAt: (u, v) => [Math.abs(v - 0.5) * 34, u * 60],
    run: [1, 0, 0.3, 1],
    kind: 12,
    dye: '#fdf6e2',
    tone: 1.5,
  });
  return { form: f };
}
