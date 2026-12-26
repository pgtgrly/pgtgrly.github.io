/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fizz, the penguin from one of the studio's games, as a porcelain chopstick rest: flat on the belly, with a pair of chopsticks across the back.
import * as T from '../kit/three.min.js';
import { at, ball, can, join, paint } from '../kit/geo.js';
import { thing, ware } from './ware.js';

const both = (f) => [f(-1), f(1)].flat();
// cobalt under the glaze on the back, bare white in front, as if dipped by hand
const DIPPED = `float dip = smoothstep(-.12, .02, vL.y - .30 + .10 * vn(vL * 2.) + max(vL.x - 1.2, 0.) * -.12); if (vC.r > .8 && vC.b > .7) c = mix(c, vec3(.012, .045, .17) * (.75 + .5 * vn(vL * 3.)), dip * step(vL.x, 2.15));`;

export function fizz(eye) {
  const white = (g) => paint(g, '#f3f0e6', 0.07),
    body = join([
      white(at(ball(1, 40, 28), 0, 0.12, 0, 0, 0, 0, [1.75, 0.86, 1.05])),
      white(at(ball(0.84, 36, 26), 1.72, 0.62, 0, 0, 0, 0.1, [1, 0.94, 0.98])),
      ...both((s) =>
        white(at(ball(1, 24, 14), -0.1, 0.02, s * 1.1, s * 0.35, s * 0.35, 0, [0.95, 0.13, 0.36])),
      ),
      ...both((s) =>
        paint(at(ball(1, 18, 12), -1.8, -0.28, s * 0.42, 0, s * -0.3, 0, [0.5, 0.14, 0.27]), '#e8771a', 0.1),
      ),
      paint(at(can(0.02, 0.25, 0.52, 18), 2.66, 0.52, 0, 0, 0, -Math.PI / 2, [1, 1, 1.25]), '#e8771a', 0.1),
      ...both((s) => paint(at(ball(0.115, 14, 10), 2.38, 0.86, s * 0.36), '#0a0c12', 0.05)),
    ]),
    g = new T.Group();
  g.add(thing(body, ware(eye, 'plain', { more: DIPPED })));
  const sticks = thing(
    join(
      both((s) =>
        paint(
          at(can(0.15, 0.09, 15, 12), 0.1 + s * 0.25, 1.12, 2.2, Math.PI / 2 - 0.07, 0, s * 0.02),
          '#6e1f12',
          0.16,
        ),
      ),
    ),
    ware(eye, 'plain'),
  );
  g.add(sticks);
  return g;
}
