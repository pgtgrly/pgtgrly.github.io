/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the plate, and where along it everything stands. How long it is depends on how many talks and posts there are.
import { clamp, mix, smooth } from '../../kit/shape.js';
import { small, $, $$ } from '../page.js';

export const wide = small ? 0.42 : 1; // on a phone everything stands closer to the way
export const talks = $('.talks');
export const posts = $('.posts-map');
export const last = $('.last');
export const spots = (el) => (el ? $$('.spot', el) : []);

const FIRST = 1640, // where the first post stands
  STEP = 420, // and from each to the next
  STAND = 330; // how far in front of one we stand to read it
const many = Math.max(1, spots(posts).length);
export const FOREST = FIRST + STEP * Math.max(3, many) + 260; // where it begins to stand up
export const END = FOREST + 420;
export const LONG = END + 1460;
export const mile = (i) => FIRST + i * STEP;

// the one vein that everything follows. The shaders know it too: see WAY in land/bake.glsl.js
export const way = (d) =>
  wide * (78 * Math.sin(d / 430 + 0.6) + 24 * Math.sin(d / 171 + 2)) * smooth(650, 1500, d);
// which way we look from there, and what is then straight ahead of us at the end
export const bend = (d) => clamp((way(d + 560) - way(d + 40)) / 560, -0.16, 0.16) * 0.8;
export const ahead = (d) => way(END + 40) * 0.92 + Math.tan(bend(END)) * (d - END);
// whose the ground is: 0 the yellow one's, 1 the red one's
export const whose = (x, d) =>
  d > 1480 && d < FOREST - 60 && x > way(d) + (70 + 26 * Math.sin(d * 0.011)) * wide ? 1 : 0;

// scroll positions at which something begins or ends
export const at = {};
export const measure = (H) => {
  const y = scrollY,
    top = (el) => el.getBoundingClientRect().top + y,
    end = (el) => el.getBoundingClientRect().bottom + y;
  Object.assign(at, {
    dive: top(talks) - H * 0.22,
    down: top(talks) + H * 0.72,
    talk: top(talks) + H * 0.8,
    talked: end(talks) - H,
    write: top(posts) + H * 0.1,
    wrote: end(posts) - H,
    end: end(last) - H * 1.02,
  });
};
const STOPS = [0, 250, FIRST - 350, mile(many - 1) - 250, END];
// how far along we are at a scroll position
export const road = (s) => {
  const K = [at.talk, at.talked, at.write, at.wrote, at.end];
  if (s <= K[0]) return 0;
  for (let i = 1; i < K.length; i++)
    if (s < K[i]) {
      const u = (s - K[i - 1]) / (K[i] - K[i - 1]);
      return mix(STOPS[i - 1], STOPS[i], i === 2 ? smooth(0, 1, u) * 0.5 + u * 0.5 : u);
    }
  return END;
};
// and the other way round
export const find = (d) => {
  let a = at.talk,
    b = at.end;
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    if (road(m) < d) a = m;
    else b = m;
  }
  return a;
};
export const reading = (d) => find(d - STAND);
export const allTalks = () => at.talk + (at.talked - at.talk) * 0.8;
// how far the plate has tipped up: 0 seen from above, 1 we are down in it
export const dive = (s) => clamp((s - at.dive) / (at.down - at.dive));
const TURN = 0.56; // here the view from above gives way to this one
export const over = (s) => smooth(TURN - 0.16, TURN + 0.06, dive(s));
export const dimmed = (q) => 0.35 + 0.65 * smooth(TURN - 0.2, 0.82, q);
export const stops = () => [
  allTalks(),
  reading(mile(0)),
  reading(mile(Math.min(3, many - 1))),
  reading(FOREST),
  1e7,
];
