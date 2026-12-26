/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The eyes on the back of the writing truck shut now and then, and when you sound the horn at them.
import * as T from '../kit/three.min.js';
import { mix } from '../kit/shape.js';
import * as A from '../paint.js';
import { enamel } from './materials.js';
import { plane } from './shapes.js';

const LID = 'M-.92 .1C-.6 -.42 .28 -.52 1.02 .06C.44 .46 -.5 .5 -.92 .1Z';
const LASHES = 7;
function lid() {
  A.fill(LID, '#c98a5c');
  A.line('M-.92 .1C-.5 .5 .44 .46 1.02 .06', A.K, 0.14);
  for (let i = 0; i < LASHES; i++) {
    const t = i / (LASHES - 1);
    const mid = Math.abs(t - 0.5);
    A.dab(mix(-0.6, 0.85, t), 0.33 - mid * 0.3, mix(-0.75, 1.1, t), 0.66 - mid * 0.4, 0.03, 0.02, A.K);
  }
  A.dab(-1, -0.52, 1.3, -0.46, 0.13, -0.4, A.K);
}

// a second board in front of the first, with the same eyes, shut
export function eyelids(truck, wide, high, px) {
  const { field, y0 } = truck.userData;
  const [w, y] = [wide * 100 - 40, 17];
  const h = field[1] - y - 3;
  const b = A.board(w, h, Math.round(px * 0.8), '#6d2499', 3);
  const size = high * 27 * (high > wide ? 0.5 : 0.62);
  A.rays(w / 2, h, w, 20, '#5a1a86', '#6d2499');
  for (const q of [-1, 1]) A.at(w / 2 + q * size * 1.12, h * 0.55, size * q, 0, lid, size);
  const m = new T.Mesh(plane(w / 100, h / 100), enamel(b));
  m.position.set(0, y0 + high - (y + h / 2) / 100, 0.006);
  m.visible = false;
  truck.add(m);
  return m;
}
