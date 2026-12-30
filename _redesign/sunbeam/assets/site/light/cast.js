/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The figures that turn up in more than one place, painted in a few poses each. `at` is the stop that needs them first.
import { fetch } from '../fetch.js';
import { botch } from '../botch.js';
import { rocket } from '../rocket.js';

export function cast(pen, next, fine) {
  // painted when there is time for it. `at` says how soon that has to be
  function film(what, at) {
    const f = pen.film({ fine, ...what });
    f.there = next.add(() => f.make(), { at });
    return f;
  }
  return {
    film,
    // `size` is how long he is. Give show() the ground under his middle
    dog(pose, size, at, how = {}) {
      const n = pose === 'run' ? 8 : pose === 'leap' ? 4 : 2,
        glad = pose === 'run' || pose === 'leap',
        beat = pose === 'run' ? 0.4833 / n : pose === 'leap' ? 0.4189 / n : 3.8; // of his legs, his tail, and one blink
      const f = film(
        {
          w: size * 1.36,
          h: size * 1.12,
          x: size * 0.06,
          y: size * (pose === 'sit' ? -0.42 : -0.38),
          n,
          draw: (c, i) => fetch(c, { x: 0, y: 0, size, pose, time: 0.02 + i * beat, glad, ...how }),
        },
        at,
      );
      f.pose = (t) => (n === 2 ? t % 3.9 > 3.77 : t / beat);
      return f;
    },
    botch(size, at, poses, box = {}) {
      return film(
        {
          w: size * 1.2,
          h: size * 1.2,
          x: 0,
          y: size * -0.46,
          n: poses.length,
          ...box,
          draw: (c, i) => botch(c, { x: 0, y: 0, size, time: 1, ...poses[i] }),
        },
        at,
      );
    },
    rocket(size, at) {
      const f = film(
        {
          w: size * 1.86,
          h: size * 1.16,
          x: size * -0.16,
          y: size * -0.12,
          n: 4,
          draw: (c, i) => rocket(c, { x: 0, y: 0, size, time: 0.3 + i * 0.0413, push: 0.85 + (i % 2) * 0.2 }),
        },
        at,
      );
      f.fly = (x, y, way, t, k = 1) =>
        pen.show(f, t * 24, x, y, { turn: way, size: k, tall: Math.abs(way) > Math.PI / 2 ? -1 : 1 });
      return f;
    },
  };
}
