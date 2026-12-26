/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The posts: a plant for each, held down by strips of paper that nobody told it about. It comes up as you arrive.
import { Body } from '../folio/body.js';
import { plant } from '../folio/plant.js';
import { strip } from '../folio/strip.js';
import { seedOf } from '../folio/skyline.js';

let count = 0;
let held = null;

export default function (press, words, el) {
  const place = count++;
  const list = el.closest('[data-total], [data-posts]');
  const all = list.children.length;
  // on a post: which one it is, of all of them, so that it has the same plant as on the front page
  const posts = list.dataset.posts?.split('|').slice(0, -1);
  const total = posts ? posts.length - Math.max(0, posts.indexOf(el.dataset.seed)) : list.dataset.total;
  let body = null;
  return {
    lay(w, h) {
      body ??= new Body(
        press.gl,
        plant({
          seed: seedOf(el.dataset.seed),
          number: total - 1 - place,
          fade: place ? 0.25 + (0.75 * place) / all : 0,
        }),
      );
      held ??= new Body(press.gl, strip());
      const [lo, hi] = body.ends;
      const s = Math.min((h * 0.93) / (hi[1] - lo[1]), (w * 0.94) / (hi[0] - lo[0]));
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, 0];
      const foot = [w / 2 - c[0] * s, h / 2 + c[1] * s];
      return [
        {
          name: 'plant',
          body,
          c,
          put: [w / 2, h / 2, s, 0.5],
          box: [0, 0, w, h],
          room: 0,
          growing: 3.4,
          holds: true,
          note: (place * 2) % 8,
          pace: 1.6,
        },
        // a strip of paper across its foot; it is glued to the sheet, not to the plant
        {
          name: 'strip',
          body: held,
          still: true,
          put: [foot[0], foot[1] - s * 0.13, Math.min(s * 0.17, 60), 0.5],
          rot: [0, 0, 0.09 - 0.05 * (place % 4)],
          box: [foot[0] - 70, foot[1] - s * 0.13 - 24, 140, 48],
          cutting: 0.4,
        },
      ];
    },
  };
}
