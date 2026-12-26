/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first place: the end of a street, a hole behind it, daylight. His name stands on an iron girder over the hole, big and plain,
// and a winch lets a copper tub down into the dark.
import { setWord } from '../things/alphabet.js';
import { winch } from '../things/street.js';
import { onTheWay, walls } from './shaft.js';

const COLD = [0.8, 0.9, 0.94];
const GROUND = { wide: -2.75, tall: -3.55 };
const CRANE = { wide: 0.6, tall: 0.44 };

export const rim = {
  plan: ({ v }) => ({
    fall: 0,
    home: [v.tall ? -1.35 : -v.w / 2 + 3.1, v.tall ? GROUND.tall : GROUND.wide, 0],
  }),

  build(place, { v, words, size }) {
    const { tall, w } = v;
    const X = w / 2;
    const s = (z, title) => place.sheet(z, title);
    const ground = tall ? GROUND.tall : GROUND.wide;
    let q;

    /* ---- between us and it ---- */
    q = s(-8.2, 'leaves against the glass');
    q.put(['creeper', 3, 4], -X * (tall ? 1.12 : 0.99), 5.9, { s: tall ? 0.5 : 0.9, sway: -0.3 });
    q.put(['fern', 3], X * 1.04, -5.7, { s: tall ? 0.8 : 1.4, sway: 0.5, turn: -0.2 });
    q = s(-6.4, 'more of them');
    q.put(['creeper', 8, 3], X * (tall ? 1.1 : 0.94), 5.9, { s: tall ? 0.42 : 0.8, sway: -0.3 });
    q.put(['grass', 5, { wide: 5, many: 60, high: 1.1 }], -X * 0.62, -5.4, { s: tall ? 0.6 : 1.05, sway: 1 });
    q = s(-1.4, 'planks across');
    if (!tall) q.put(['barrier'], X * 0.8, -4.55, { s: 1.15, turn: 0.05 });
    q.put(['grass', 9, { wide: 3, many: 40, high: 0.6 }], tall ? 1.2 : X * 0.42, -5.2, { s: 1.2, sway: 1 });

    /* ---- the end of the street ---- */
    const long = tall ? 3.9 : 7.6;
    const mid = tall ? -X + long / 2 - 0.55 : -X + long / 2 - 0.7;
    q = s(0, 'the end of the street');
    q.put(['street', 3, long, 4.6], mid, ground, { foot: [2.6, 2.6] });
    if (!tall) q.put(['lamppost'], -X + 1.05, ground + 0.02, { s: 0.9 });
    q.put(['moss', 4, { wide: 1.7 }], mid + long / 2 - 0.5, ground - 0.04, { s: 0.72, hue: 1, moss: true });
    q.put(['grass', 6, { wide: 4, many: 80 }], mid - 1.2, ground + 0.1, { s: 0.4, sway: 1 });

    /* ---- the name ---- */
    const lines = tall ? words.name.split(' ') : [words.name];
    const beam = tall ? 0 : 1.24;
    lines.forEach((line, k) => {
      const { list, wide } = setWord(line, tall ? 0.02 : 0.1);
      const fit = tall ? Math.min((w - 0.42) / wide, 0.31) : Math.min((w * 0.83) / wide, 0.46);
      const y = tall ? v.top - 1.35 - k * 1.52 : beam + 0.22;
      list.forEach((l, i) => {
        if (l.ch === ' ') return;
        const z = 1 + ((i * 5 + k * 2) % 4) * 0.22;
        const arch = tall ? 0 : 0.34 * (1 - ((2 * l.x) / wide) ** 2);
        s(z, `the letter ${l.ch}`).put(['signLetter', l.ch.toUpperCase(), 11 + i], l.x * fit, y + arch, {
          s: fit * (1 + z / 12),
          turn: Math.sin(i * 2.1 + k) * 0.018,
        });
      });
      if (tall) s(1.95, 'what the name stands on').put(['girder', 6.6, 0.12], 0, y - 0.09, { s: 0.6 });
    });
    if (!tall)
      s(1.95, 'what the name stands on').put(['girder', 12.2, 0.42], 0, beam - 0.14, { s: (w * 0.8) / 11.4 });

    // what he says about himself, on a board that hangs from the same girder
    const [bw, bh] = size.bio;
    const spot = tall
      ? { x: 0, y: v.top - 3.42 - bh / 2, z: 0.5 }
      : { x: Math.min(X * 0.52, X - bw / 2 - 0.5), y: beam - 1.35 - bh / 2, z: 0.9 };
    q = s(spot.z, 'the board');
    q.put(['board', +(bw * q.on).toFixed(2), +(bh * q.on).toFixed(2), tall ? 0.5 : 0.95], spot.x, spot.y, {
      page: 1,
    });
    q.lamp(spot.x * q.on, (spot.y + 0.2) * q.on, 3.4, 0.12);
    place.sign('bio', 0, spot.x, spot.y, spot.z);

    /* ---- and down ---- */
    const crane = tall ? CRANE.tall : CRANE.wide;
    const foot = mid + long / 2 - (tall ? 1.05 : 1.15);
    q = s(1.4, 'the winch');
    q.put(['winch'], foot, ground + 0.16, { s: crane * q.on });
    place.hook = [
      foot * q.on + winch.tip[0] * crane * q.on,
      (ground + 0.16) * q.on + winch.tip[1] * crane * q.on,
      1.4,
    ];
    q = s(2.6, 'the other side of the hole');
    if (!tall) {
      q.put(['street', 8, 6, 4.6], X * 0.86, ground - 0.5, { flip: true, foot: [2.6, 2.6] });
      q.put(['bell'], X * 0.7, ground + 1.2, { s: 1.1, bell: 0 });
      q.put(['lamppost'], X * 0.93, ground - 0.48, { flip: true, s: 0.92 });
    } else q.put(['bell'], -X * 0.72, -1.15, { s: 0.8, bell: 0 });
    q = s(4.4, 'day, straight down');
    q.shaft(-X * 0.5, 10.5, 3.4, 22, 0.32, COLD, 0.6).shaft(X * 0.4, 10, 2.4, 20, 0.4, COLD, 0.42);
    q = s(6.4, 'houses at the edge');
    q.put(['house', 21], -X * (tall ? 1.05 : 0.83), ground + 0.2, { s: 1.3, foot: [-0.4, 1.4] });
    if (!tall) q.put(['house', 34], X * 0.93, ground + 0.3, { s: 1.4, foot: [-0.4, 1.4] });
    q = s(8, 'the street, from its side');
    q.put(['cellars', 9], -X * (tall ? 1.7 : 0.98), ground + 0.1, { s: 1.15, foot: [2.2, 1.6] });
    q.put(['cellars', 15], X * (tall ? 1.9 : 1.05), ground - 0.1, { s: 1.15, flip: true, foot: [2.2, 1.6] });
    q = s(11, 'more houses');
    q.put(['house', 47], -X * 0.52, ground + 0.6, { s: 1.5, foot: [-1, 2] });
    q.put(['house', 52], X * (tall ? 0.9 : 0.62), ground + 0.5, { s: 1.6, foot: [-1, 2], flip: true });
    q.put(['garland', 5], tall ? 0.2 : X * 0.05, 0.3, { s: 1.3, turn: 0.04 });
    q = s(15, 'the far side');
    q.shaft(X * 0.1, 12, 5, 30, 0.3, COLD, 0.4).mist(0, -5, w * 3, 7, 0.6);
    q.put(['span', 7], X * 0.1, -0.9, { s: 1.7, turn: -0.02 });
    q = s(19, 'roofs');
    q.put(['skyline', 3], 0, -1.1, { s: 2.6, foot: [0.4, 2] });
    place.motes(-5, 20, tall ? 40 : 80, w, 10, COLD);
  },

  // the tub goes down on its rope, past pipes and lit cellars, to the first gantry
  leave(place, next, { v }) {
    const { tall } = v;
    const X = v.w / 2;
    walls(place, next, v, [10, 14, 18.4, 22], { seeds: [5, 14], lights: 0.6 });
    const put = onTheWay(place, next);
    let q = place.sheet(9, 'pipes');
    put(q, ['pipes', 3], -X * 0.45, -2, { s: 1.1, foot: [-1, 2], head: [5, 2] });
    q = place.sheet(12.4, 'cellars, from below');
    put(q, ['cellars', 9], X * 0.5, 4.6, { s: 1.2, head: [0.4, 1.2] });
    if (!tall) put(q, ['planter', 2], -X * 0.42, 1.6, { s: 1 });
    q = place.sheet(16, 'a stair that stops');
    put(q, ['ladder', 6], X * 0.52, -3.6, { s: 1.2 });
    put(q, ['cables', 4, 12, 2], 0, 3.8, { s: 1.5 });
    q = place.sheet(20, 'the first cupboards');
    put(q, ['cables', 7, 12, 2], 0, 2, { s: 1.3, turn: 0.05 });
    const [hx, hy, hz] = place.hook;
    const o = place.o;
    const [nx, ny, nz] = next.way.home;
    const top = [o[0] + hx, o[1] + (tall ? GROUND.tall : GROUND.wide) + 0.08, o[2] + hz];
    const land = [nx - (tall ? 0.7 : 1.7), ny + 0.12, nz + 0.35];
    place.cars.push({
      name: 'tub',
      back: ['tub'],
      front: ['tubFront'],
      from: top,
      to: land,
      rope: [o[0] + hx, o[1] + hy, o[2] + hz],
      line: (t) => [
        top[0] + (land[0] - top[0]) * t,
        top[1] + (land[1] - top[1]) * t ** 0.9,
        top[2] + (land[2] - top[2]) * t,
      ],
      seats: [-0.34, 0.36],
      s: tall ? 0.8 : 0.95,
    });
    return [
      ['walk', [top[0] - 0.9, top[1] - 0.08, o[2] + 0.4]],
      ['ride', [land[0], land[1], land[2]], { car: 'tub', cost: 9 }],
      ['walk', next.way.home],
    ];
  },
};
