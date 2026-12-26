/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, the robot dog, in small separate pieces: head, body, tail and legs. A step is honest: only whole pixels move.
import { kite } from './things.js';
import { Px, sprite, hex } from './px.js';

const K = {
  k: hex('#0c2a3c'),
  i: hex('#ffffee'),
  I: hex('#f4ecc8'),
  j: hex('#ccc8a4'),
  J: hex('#8c9c94'),
  T: hex('#5ce0c4'),
  t: hex('#28a094'),
  G: hex('#14646c'),
  E: hex('#101424'),
  e: hex('#28344c'),
  m: hex('#d4ffd8'),
  M: hex('#80e8b0'),
  O: hex('#ffa030'),
  o: hex('#e8581c'),
  Y: hex('#ffe078'),
  N: hex('#3c5464'),
};
const S = (s) => sprite(s, K);

const HEAD = (eyes) =>
  S(`
............kkkk.....
............kYOk.....
............kOok.....
.............kk......
...kkkk..kkkkJkkk....
..kTTttkkiiiiiiiikk..
.kTTtttkiiIIIIIIIIIk.
.kTttttkikkkkkkkkIIk.
kTTtttGkkEEEEEEEekIk.
kTttttGkk${eyes[0]}ekIk.
kTtttGkIk${eyes[1]}ekIk.
kTtttGkIk${eyes[2]}ekIkkk
ktttGGkIk${eyes[3]}ekIIINk
ktttGkkIIkkkkkkkIIIIIkk
kttGGkIIIIIIIIIIIIIIIIk
.kGGkkjIIIIIIIIIIIIIIjk
..kk..kjjIIIIIIkkkkkkk.
......kkjjjjjjjjjjjjk..
........kkkkkkkkkkkk...`);
const HEAD_OPEN = S(`
............kkkk.....
............kYOk.....
............kOok.....
.............kk......
...kkkk..kkkkJkkk....
..kTTttkkiiiiiiiikk..
.kTTtttkiiIIIIIIIIIk.
.kTttttkikkkkkkkkIIk.
kTTtttGkkEEEEEEEekIk.
kTttttGkkEmmEEmmekIk.
kTtttGkIkEmmEEmmekIk.
kTtttGkIkEmmEEmmekIkkk
ktttGGkIkEEEEEEEekIIINk
ktttGkkIIkkkkkkkIIIIIkk
kttGGkIIIIIIIIIIIIIIIIk
.kGGkkjIIIIIIIIkkkkkkkk
..kk..kjjIIIIIkooooook.
......kkjjjjjjjkkooook..
........kkjjjjjjjkkkk...
..........kkkkkkkk......`);
export const head = {
  open: HEAD(['EmmEEmm', 'EmmEEmm', 'EmmEEmm', 'EEEEEEE']),
  shut: HEAD(['EEEEEEE', 'EEEEEEE', 'EMMEEMM', 'EEEEEEE']),
  glad: HEAD(['EEmEEmE', 'EmEmmEm', 'EEEEEEE', 'EEEEEEE']),
  side: HEAD(['EEmmEmm', 'EEmmEmm', 'EEmmEmm', 'EEEEEEE']),
  bark: HEAD_OPEN,
};
export const body = S(`
..kkkkkkkkkkkkk....
.kiiiiiiiiiiiikkkk.
kiIIIIIIIIIIIIkoOOk
kIIIIIIIIIIIIIIkooOk
kIIjkjIIIIIIIIIIkook
kjjkTkjjjjjjjjjttkk.
kjkTTTkttttttttttk..
kjjkTkjtttttttttGk..
.kjjkjGGGGGGGGGGk...
..kkkkkkkkkkkkkk....`);
export const tails = [
  S(`
.kk.....
kiTk....
kTtk....
.ktk....
.kGtk...
..kGtk..
...kGtkk
....kGGt
.....kkk`),
  S(`
...kk...
..kiTk..
..kTtk..
..ktk...
..ktk...
..kGtk..
...kGtkk
....kGGt
.....kkk`),
  S(`
........
........
kkk.....
iTtkk...
kTttGkk.
.kkktGtk
....kkGt
......kk`),
];
// near legs are ivory, far legs are in shade
export const legs = {
  stand: S(`
.kIIkkJJk..kJJkkIIk.
.kIIkkJJk..kJJkkIIk.
.kIjkkJJk..kJJkkIjk.
.kIIIkJJJk.kJJJkIIIk
.kiiikkkkk.kkkkkiiik
.kkkkk.........kkkkk`),
  run: [
    S(`
..kIIkkJJk..kJJkkIIIk...
.kIIkkkJJk...kJJkkkIIk..
kIIk..kJJJk..kJJJk.kIIIk
kiik...kkkk...kkkk..kiiik
.kk..................kkk.`),
    S(`
...kIIkkJJk.kJJkkIIk...
...kIIkJJk..kJJJkIIk...
...kIIIkkk...kJJJkIIIk.
...kiiik......kkkkiiik.
....kkk...........kkk..`),
    S(`
...kIIkkJJkkJJkkIIk....
..kJJkIIk..kIIkkJJJk...
kJJJkkIIIk.kIIIk.kJJJk.
kkkk.kiiik.kiiik..kkkk.
......kkk...kkk........`),
    S(`
...kIIkJJk..kJJkIIk....
...kIIJJk....kJJIIk....
...kIIIkk.....kIIIkk...
...kiiik......kiiik....
....kkk........kkk.....`),
  ],
  leap: S(`
...kIIkJJk....kJJkIIkkk.
.kkIIkJJk......kJJkIIIIk
kIIIkJJk........kJJJkiiik
kiikkkk..........kkkkkkk.
.kk......................`),
  tuck: S(`
..kIIIkJJk..kJJkIIIk...
..kkiiikkk..kkkkkiiik..
...kkkkk........kkkkk..`),
};
/* one whole picture. Feet stand on the bottom edge; `mouth` is where a carried thing hangs */
export function pose({ face = 'open', leg = legs.stand, tail = 0, lift = 0, nod = 0, thrust = 0 } = {}) {
  const p = new Px(46, 40),
    foot = 38 - leg.h - lift,
    by = foot - 8;
  p.blit(leg, 8, foot);
  p.blit(tails[tail], 1, by - 5);
  p.blit(body, 8, by);
  p.blit(head[face], 17 + thrust, by - 16 + nod);
  p.mouth = [38 + thrust, by + nod];
  return p;
}
export const fetch = {
  stand: pose(),
  wag: [0, 1].map((tail) => pose({ tail })),
  blink: pose({ face: 'shut' }),
  glad: pose({ face: 'glad', tail: 1 }),
  bark: pose({ face: 'bark', tail: 1, nod: -1 }),
  run: legs.run.map((leg, i) =>
    pose({ leg, tail: i & 1 ? 2 : 0, lift: i & 1, nod: i & 1, thrust: 1, face: 'side' }),
  ),
  leap: pose({ leg: legs.leap, tail: 2, lift: 1, thrust: 1, face: 'side' }),
  tuck: pose({ leg: legs.tuck, tail: 2, nod: 1, thrust: 1, face: 'glad' }),
  dig: [0, 1].map((i) =>
    pose({ leg: i ? legs.run[2] : legs.run[1], tail: i, nod: 9, thrust: 2, face: 'side' }),
  ),
  sit: [0, 1].map((i) => pose({ leg: legs.tuck, tail: i, face: 'open' })),
};

/* on the picture: feet at x, y, looking left or right, with the little lamp in the mouth */
export const lamp = S(`
.kkkkkk.
kYYYYOOk
kYiiYOOk
kYiYYOok
kYYYOOok
kOOOOook
kOOooook
.kkkkkk.`);
export function drawDog(p, dog, x = dog.x, y = dog.y) {
  if (dog.kite && !dog.level?.swim) {
    const { x: a, y: b } = dog.kite;
    p.line(x - dog.face * 12, y - 18, a, b + 6, hex('#fff4dc'));
    p.blit(kite, Math.round(a) - 7, Math.round(b) - 6);
  }
  const s = dog.pic ?? fetch.stand,
    left = dog.face < 0,
    ox = Math.round(x) - (left ? 26 : 20),
    oy = Math.round(y) - 38;
  p.blit(s, ox, oy, { flip: left });
  if (dog.lamp === false) return;
  const [mx, my] = s.mouth,
    m = left ? 46 - mx - 5 : mx - 3;
  p.blit(lamp, ox + m, oy + my - 6, { flip: left });
  dog.light = [ox + m + 4, oy + my - 2];
}
