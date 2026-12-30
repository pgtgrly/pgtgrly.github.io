/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where two hands meet: a star between them, and behind the cars the rays of an old travel poster, over the whole sky. They
// open as the cars draw level, and close again as soon as those are past each other.
import { loose } from './loose.js';
import { cos, ease, max, min, PI, sin, TAU } from './paintbox.js';

const RAYS = 9,
  GOLD = 0xffad2b,
  PALE = 0xffe3a6,
  BEHIND = 11; // metres from the middle of the cabin that is further away

export function burst(gl) {
  const behind = loose(gl, RAYS * 2 + 2),
    front = loose(gl, 40);
  return {
    // `clapped`: { since, at }, `level`: how near the two cars are to each other, 0 to 1, `last`: how far away the further one is
    draw(solid, eye, { since, at }, level, t, { firm, night, big, near, last }) {
      if (!at || level < 0.5) return;
      const { right, up, front: ahead } = eye,
        face = ahead.map((v) => -v),
        place = (o, x, y) => [0, 1, 2].map((i) => o[i] + right[i] * x + up[i] * y);
      const open = night ? 0 : ease((level - 0.62) / 0.36);
      if (open > 0) {
        const here = eye.dot(at)[2],
          far = max(here, last) + BEHIND,
          // the same point of the window, further back
          o = at.map((v, i) => eye.at[i] + ((v - eye.at[i]) * far) / here),
          whole = 1.7 * far * Math.hypot(eye.across, eye.high),
          long = whole * open ** 1.6,
          flat = min(long, 0.3 * whole),
          tip = 1 - (0.6 * (long - flat)) / (0.7 * whole);
        // behind the cars they are flat. From there on they come towards us along our line of sight, which nobody can see, or in
        // a wide window the side of the valley would cut the lowest ones off
        const point = (w, r, k) =>
          place(o, cos(w) * r, sin(w) * r).map((v, i) => eye.at[i] + (v - eye.at[i]) * k);
        behind.start();
        for (let i = 0; i < RAYS; i++) {
          const w = 0.26 + ((i + 0.5) / RAYS) * (PI - 0.52) + 0.05 * sin(t * 0.21),
            half = (PI / RAYS) * 0.27 * (0.35 + 0.65 * open);
          behind.ink(i % 2 ? GOLD : PALE, { glow: 1 });
          const p = point(w - half, flat, 1),
            q = point(w + half, flat, 1);
          behind.quad(o, p, q, o, face);
          behind.quad(p, point(w - half, long, tip), point(w + half, long, tip), q, face);
        }
        behind.send();
        solid.draw(behind.piece, undefined, { near: 5, shade: 0, big: 6, lamp: 0.55 });
      }
      // the star between the hands
      const age = firm ? 0.16 : since,
        s = ease(age / 0.1) * (1 - ease((age - 0.22) / 0.4));
      if (s <= 0 || level < 0.88) return;
      const o = at.map((v, i) => v - ahead[i] * 1.2 * big);
      front.start();
      for (const [colour, k, turn, back] of [
        [0xe2432b, 1.5, 0.2, 0.1],
        [0xffd25e, 1.18, 0, 0.05],
        [0xffffff, 0.66, 0.2, 0],
      ]) {
        front.ink(colour, { glow: 1 });
        const c = o.map((v, i) => v + ahead[i] * back * big);
        for (let i = 0; i < 10; i++) {
          const w = (i / 10) * TAU + turn + age * 0.6,
            r = 0.72 * k * s * big * (i % 2 ? 0.8 : 1.12);
          const at2 = (a, q) => place(c, cos(a) * q, sin(a) * q);
          front.quad(c, at2(w - PI / 10, r * 0.46), at2(w, r), at2(w + PI / 10, r * 0.46), face);
        }
      }
      front.send();
      solid.draw(front.piece, undefined, { near: near + 1, shade: 0, big: 6, lamp: 0.75 });
    },
  };
}
