/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last place: black water that shows everything twice, and the ten letters of his name, which have been in sight since the rim.
import { setWord } from '../things/alphabet.js';
import { lamppost } from '../things/iron.js';
import { FOCUS } from '../place.js';

const PALE = [1, 0.92, 0.78];
const GROUND = { wide: -2.6, tall: -3.75 };
const DEEP = { wide: 0.85, tall: 0.6 }; // how far the water is under the boards of the jetty
const on = (z) => (FOCUS + z) / FOCUS;

// the name on the way down: how it is seen from each of the seven places.
// [middle x (or how it follows from the width of the picture), foot of the first line, foot of the second, height of a letter, most mist]
const HOLE = (w) => 0.27 * (w + 2) - 0.36; // the round hole in the workshop's wall
export const SEEN = {
  wide: [
    [0.62, -1.62, -2.12, 0.42, 0.5],
    [0.45, -0.95, -1.62, 0.56, 0.5],
    [0.42, 0.1, -1.25, 1.14, 0.5],
    [0.5, 0.2, -1.15, 1.16, 0.5],
    [HOLE, -0.9, -1.55, 0.52, 0.45],
    [-0.45, 0.1, -1.2, 1.2, 0.5],
    [1.55, 0.62, null, 2.5, 0.22],
  ],
  tall: [
    [1.36, -1.72, -2.1, 0.32, 0.5],
    [0.1, -1.0, -1.5, 0.42, 0.5],
    [0.2, -1.62, -2.34, 0.62, 0.5],
    [0.15, -1.75, -2.5, 0.62, 0.5],
    [0.05, -1.55, -2.05, 0.42, 0.45],
    [0.1, 0.1, -0.7, 0.66, 0.5],
    [-0.1, 2.75, 1.15, 1.02, 0.16],
  ],
};

export const water = {
  plan: ({ v, o }) => ({
    fall: 0,
    home: v.tall ? [-1.35, GROUND.tall, 0] : [-v.w * 0.27, GROUND.wide, 0],
    lake: o[1] + (v.tall ? GROUND.tall - DEEP.tall : GROUND.wide - DEEP.wide),
  }),

  build(place, { v, words, size }) {
    const { tall, w } = v;
    const X = w / 2;
    const ground = tall ? GROUND.tall : GROUND.wide;
    const lake = ground - (tall ? DEEP.tall : DEEP.wide);
    const s = (z, title) => place.sheet(z, title);
    // something that stands in the water, by where its foot is seen
    const float = (z, recipe, x, o) =>
      s(z, 'out of the water').add(recipe, x * on(z), lake, { wet: true, ...o });
    let q;
    q = s(-7.6, 'reeds against the glass');
    q.put(['reeds', 4], X * 1.08, -6, { s: tall ? 0.6 : 1.1, sway: 0.6 });
    q.put(['creeper', 3, 4], -X * 1.0, 5.9, { s: tall ? 0.42 : 0.85, sway: -0.3 });
    q = s(-4.8, 'more reeds');
    q.put(['reeds', 9], -X * 0.95, -5.6, { s: tall ? 0.5 : 0.95, sway: 0.6 });
    const long = tall ? 3.4 : 6.6;
    const mid = tall ? -X + long / 2 - 0.5 : -X + long / 2 - 0.7;
    q = s(0, 'the jetty');
    q.put(['jetty', long], mid, ground, { wet: true });
    q.put(['moss', 4, { wide: 1.7 }], mid - long * 0.3, ground, { s: 0.6, hue: 1, moss: true });
    const k = tall ? 0.5 : 0.94;
    q.put(['lamppost'], tall ? -X + 0.42 : -X + 0.95, ground, { s: k });
    q.lamp((tall ? -X + 0.42 : -X + 0.95) + lamppost.lantern[0] * k, ground + lamppost.lantern[1] * k, 4.4);
    float(1.6, ['floater'], tall ? X * 0.62 : X * 0.46, { s: 0.9, bob: true });
    float(2.4, ['reeds', 4], tall ? X * 0.95 : X * 0.86, { s: tall ? 0.7 : 1, sway: 0.5 });
    float(3, ['rockIn', 3], tall ? -X * 0.1 : X * 0.72, { s: 1 });

    // where else to find him
    const [bw, bh] = size.ends;
    const spot = tall ? { x: 0, y: 0.55 - bh / 2, z: 0.6 } : { x: -X + bw / 2 + 0.75, y: 1.35, z: 0.7 };
    q = s(spot.z, 'the board');
    q.put(['board', +(bw * q.on).toFixed(2), +(bh * q.on).toFixed(2), 1], spot.x, spot.y, { page: 1 });
    q.lamp(spot.x * q.on, spot.y * q.on, 3.8, 0.12);
    place.sign('ends', 0, spot.x, spot.y, spot.z);

    /* ---- the name. While one is on the way these are moved to where SEEN wants them (far.js) ---- */
    const parts = words.name.toUpperCase().split(' ');
    const [cx, base, second, high] = SEEN[tall ? 'tall' : 'wide'].at(-1);
    place.name = [];
    parts.forEach((part, row) => {
      const { list, wide } = setWord(part, tall ? -0.25 : 0.05);
      const deep = row ? (tall ? 7 : 4) : tall ? 11.5 : 11;
      const fit = Math.min((high * (row ? 1.12 : 1)) / 4, (tall ? w - 0.7 : w * 0.66) / wide);
      list.forEach((l, i) => {
        const z = deep + ((i * 7) % 5) * 0.42 - i * 0.05;
        const y = row ? (second ?? lake / on(z)) : base;
        q = s(z, `the letter ${l.ch}`);
        const it = q.put(
          ['letter', l.ch, 60 + i],
          cx + (row && !tall ? 0.2 : 0) + l.x * fit,
          y + Math.sin(i * 2.4 + row) * (row ? 0 : 0.03),
          { s: fit * q.on, turn: Math.sin(i * 3.1 + row * 2) * 0.03, wet: true, foot: null, most: 0.4 },
        );
        place.name.push({
          it,
          row,
          x: l.x,
          turn: it.turn,
          last: { x: it.x - place.o[0], y: it.y - place.o[1], s: it.s },
        });
      });
    });
    q = s(13.6, 'what the first line stands on');
    q.put(['arches', 4], cx + 0.6, base - 0.02, { s: tall ? 1.05 : 1.75, wet: true });
    if (tall)
      s(9.4, 'what the second line stands on').put(['arches', 4], 0.3, second - 0.02, {
        s: 0.8,
        flip: true,
        wet: true,
      });

    /* ---- and in ---- */
    q = s(6, 'light');
    q.shaft(X * 0.3, 9.5, 3.4, 22, 0.3, PALE, 0.5);
    float(8, ['floater'], -X * 0.12, { s: 1.1, bob: true });
    float(9.4, ['reeds', 9], -X * 0.72, { s: 1.4, sway: 0.4 });
    q = s(10, 'the sides');
    q.put(['cliff', 29], -X * (tall ? 1.4 : 1.06), -4.4, { s: 1.5, wet: true });
    q.put(['cliff', 5], X * (tall ? 1.4 : 1.1), -4.4, { s: 1.5, flip: true, wet: true });
    float(15, ['house', 47], X * 0.94, { s: 1.6 });
    float(16.5, ['house', 21], -X * 0.56, { s: 1.6 });
    q = s(18, 'light further in');
    q.shaft(-X * 0.2, 13, 5, 34, 0.26, PALE, 0.4).mist(0, lake * on(18) + 1, w * 3.6, 4, 0.5);
    float(21, ['skyline', 8], 0, { s: 2.4, wet: true });
    const far = tall ? 0.95 : -1.55;
    q = s(24, 'the last lamp');
    q.add(['lamppost'], far * on(24), lake, { s: 1.5, wet: true, most: 0.8 });
    q.halo(far * on(24) + lamppost.lantern[0] * 1.5, lake + lamppost.lantern[1] * 1.5, 7, [1, 0.9, 0.7], 0.6);
    q = s(2, 'a bell');
    q.put(['bell'], tall ? X * 0.75 : X * 0.86, tall ? -2.35 : 1.2, { s: tall ? 0.7 : 1, bell: 6 });
    place.motes(-5, 24, tall ? 50 : 110, w, 10, PALE);
  },
};
