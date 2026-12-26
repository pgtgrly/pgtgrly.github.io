/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three pairs of eyes for a face that is a screen: open, shut, and happy (^ ^). They sit side by side on z = 0; a disc shows one pair at a time.
import * as T from '../kit/three.min.js';
import { at, join, paint } from '../kit/geo.js';

const GLOW = '#fff3d2',
  SHINE = 0.75;

// apart: how far each is from the middle, tall: how tall an open one is, thick: how thick the lines are
export function eyes({ apart, tall, thick, y = 0 }) {
  const bar = (long, x, up, tilt) =>
      at(new T.CapsuleGeometry(thick, long, 4, 10), x, y + up, 0, 0, 0, tilt, [1, 1, 0.35]),
    pair = (make) =>
      join([-1, 1].flatMap((s) => make(s * apart, s)).map((g) => paint(g, GLOW, 0.4, 0, SHINE))),
    wing = tall * 0.42;
  return {
    open: pair((x) => [bar(tall, x, 0, 0)]),
    shut: pair((x) => [bar(tall * 0.75, x, -tall * 0.12, Math.PI / 2)]),
    happy: pair((x) => [-1, 1].map((k) => bar(wing, x + k * wing * 0.42, 0, k * 0.8))),
  };
}
