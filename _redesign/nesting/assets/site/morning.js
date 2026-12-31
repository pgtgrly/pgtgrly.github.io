/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens on the table in the first three seconds, and what they do there afterwards. Botch knocks until the big doll
// opens. What falls out of the smallest one is for Fetch.
import { sin, cos, PI, ease, mix, max, min } from './paintbox.js';
import { turn, on, rod } from './place.js';
import { LAYERS } from './skins.js';
import { WHITE } from './atlas.js';
import { KNOCKS } from './name.js';

const ASH = [0.86, 0.6, 0.34]; // the wood of his mallet

export function morning(b, room, crew, rims) {
  // t: how much of it is there, while the last doll goes back to be the first
  return function draw(s, since, R, t = 1) {
    if (t < 0.5) return;
    const look = { hall: 0, cell: WHITE, far: room.far },
      stick = { layer: LAYERS.crew, ...look, dye: ASH },
      x = min(1.6 * R, s.W / 2 - 0.3 * R);
    const hit = max(...KNOCKS.map((k) => Math.exp(-(((since - k) * 14) ** 2)))),
      ready = 1 - ease((since - 0.7) / 0.4),
      size = 0.74 * R;
    const hand = [mix(0.4, 0.46, hit), mix(0.34, mix(0.86, 0.62, hit), ready), 0.12],
      me = room.place(-x, 0, 0.55 * R, size);
    room.shade(-x, 0.55 * R, size * 0.3, 0.6);
    crew.botch(me, look, {
      right: hand,
      dx: 0.35 + 0.3 * sin(s.t * 0.7),
      dy: 0.2,
      nod: 0.06 * hit,
      eyes: Math.abs(((s.t * 0.27) % 1) - 0.5) < 0.014 ? 0.1 : 1,
    });
    const a = mix(1.8, mix(0.75, -0.55, hit), ready),
      top = [hand[0] + 0.34 * sin(a), hand[1] + 0.34 * cos(a), 0.12],
      e = [cos(a) * 0.15, -sin(a) * 0.15];
    b.put(crew.parts.peg, on(me, rod(hand, top, 0.05)), stick);
    b.put(crew.parts.peg, on(me, rod([top[0] - e[0], top[1] - e[1], 0.12], [top[0] + e[0], top[1] + e[1], 0.12], 0.19)), stick); // prettier-ignore

    const play = sin(s.t * 1.1);
    room.shade(x, 0.6 * R, 0.3 * R, 0.6);
    crew.fetch(on(room.place(x * 1.02, 0, 0.6 * R, 0.66 * R), turn(0, 0, 0, 1, PI + 0.55)), look, {
      tail: s.t * 11,
      nod: -0.14 + 0.1 * play,
      paw: max(0, play),
    });
    rims.grain(room.place(x - 0.42 * R + 0.05 * R * play, 0, 0.95 * R), 0.15 * R, play, look);
  };
}
