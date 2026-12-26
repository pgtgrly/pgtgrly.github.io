/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's own two. Botch runs away with his coffee, Fetch runs after him to give back what he has found, and since they stand
// all the way round the disc, everybody is chasing everybody.
import * as T from '../kit/three.min.js';
import { at, ball, join, paint } from '../kit/geo.js';
import { TAU } from '../kit/shape.js';
import { BRAND } from '../kit/studio.js';
import words from '../words.js';
import { botch } from '../cast/botch.js';
import { fetch } from '../cast/fetch.js';
import { PLASTER, drum, put } from '../parts.js';
import { studioSign } from '../signs.js';
import { HIGH } from '../turntable.js';

const K = 8, // how many moments a stride is cut into
  RUN = 3.42, // how far from the middle they run
  AHEAD = 0.8 / RUN, // Botch, and how far behind him Fetch is
  BEHIND = -0.64 / RUN,
  FINE = 0.036; // how finely they are sculpted
const STEP = 0.98, // the drum the stars roll on
  ROLL = 1.86,
  STARS = 2; // for each place

const place = (list, turn) => list.map((g) => put(g, Math.sin(turn) * RUN, HIGH, Math.cos(turn) * RUN, turn));

/* what their feet kick up */
function dust(ph, x, z) {
  const age = (((ph % 1) + 1) % 1) / 0.7;
  if (age > 1) return [];
  const r = 0.035 + 0.05 * Math.sin(Math.PI * Math.min(1, age * 0.8 + 0.2));
  return [0, 1, 2].map((i) =>
    paint(
      at(
        ball(r * (1 - i * 0.2), 12, 8),
        x - age * 0.24 - i * 0.075,
        r * 0.7 + age * (0.05 + 0.06 * (i % 2)),
        z + 0.05 * (i - 1),
      ),
      PLASTER,
      0.85,
    ),
  );
}

/* the star out of the studio's mark, as a wheel */
const wheel = () =>
  paint(
    join(
      [0, 1, 2].map((i) => at(new T.CapsuleGeometry(0.062, 0.36, 4, 10), 0, 0, 0, 0, 0, (i * Math.PI) / 3)),
    ),
    PLASTER,
    0.55,
  );

export default {
  k: K,
  m: 1,
  F: 12,
  voice: 'hello',
  back: '#b9f58f',
  top: ['#8fd2ff', '#bfe8ff'],
  n: 24,
  side: '#17307a',
  rim: [BRAND.ivory, BRAND.ink],
  text: words.studio?.name || '',
  table: BRAND.ivory,
  edge: BRAND.ink,
  base: () => [...drum(2.32, HIGH, STEP, ['#ff5a1f', '#ffc21f'], 24, '#17307a')],
  lean: [RUN, HIGH],
  still: () => studioSign(STEP),
  *slots(use, sculpt, fine) {
    for (let f = 0; f < K; f++) {
      const ph = f / K,
        b = botch(yield sculpt('botch', [ph, FINE * fine]), ph),
        d = fetch(yield sculpt('fetch', [ph, FINE * fine]), ph),
        stars = [];
      for (let i = 0; i < STARS; i++) {
        const g = wheel().rotateZ((-f / K) * ((TAU / 6) * 2));
        stars.push(put(at(g, 0, STEP + 0.24, 0), 0, 0, ROLL).rotateY((i / STARS) * (TAU / K)));
      }
      use(
        f,
        [
          ...place([...b.body, ...dust(ph - 0.3, -0.3, 0.115), ...dust(ph - 0.8, -0.3, -0.115)], AHEAD),
          ...place([...d.body, ...dust(ph - 0.3, -0.55, 0.12), ...dust(ph - 0.75, -0.1, 0)], BEHIND),
          ...stars,
        ],
        Object.fromEntries(
          Object.keys(b.eyes).map((name) => [
            name,
            join([...place([b.eyes[name]], AHEAD), ...place([d.eyes[name]], BEHIND)]),
          ]),
        ),
      );
    }
  },
};
