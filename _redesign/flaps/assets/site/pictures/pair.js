/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two of them close up, for the last page, the dog in front. Their faces stay empty: the page fills those in itself.
import { painter } from './painter.js';

// the part of each face that moves: middle, half its width and height
export const FACES = {
  robot: { x: -0.29, y: -0.46, w: 0.38, h: 0.2, ground: 'ivory', ink: 'ink' },
  dog: { x: 0.44, y: 0.21, w: 0.31, h: 0.16, ground: 'night', ink: 'mint' },
};
const ROBOT = { x: -0.26, y: -0.35 };

export function pair(x, ax, ay) {
  const k = painter(x);
  k.disc(0, 0, 0.985, 'butter');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    k.disc(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.06, 'orange');
  }
  k.block(-0.78, 0.2, 1.0, ay, 0.16, 'cobalt');
  k.block(-0.9, 0.42, 0.24, ay, 0.12, 'navy');
  k.disc(-0.28, 0.66, 0.22, 'ivory').run(
    [
      [-0.28, 0.66],
      [-0.28, 0.52],
    ],
    'ink',
    0.05,
  );
  k.run(
    [
      [-0.28, 0.66],
      [-0.18, 0.7],
    ],
    'coral',
    0.05,
  );
  // the robot's head: a flap unit with its axle through it
  k.disc(-0.86, ROBOT.y, 0.13, 'butter').disc(0.34, ROBOT.y, 0.13, 'butter');
  k.run(
    [
      [-0.26, -0.8],
      [-0.16, -0.98],
    ],
    'navy',
    0.05,
  ).disc(-0.16, -0.98, 0.09, 'coral');
  k.block(-0.84, -0.84, 1.16, 0.98, 0.14, 'cobalt');
  k.block(-0.73, -0.71, 0.94, 0.7, 0.05, 'ivory');
  // the dog
  k.block(0.08, 0.6, 0.78, ay, 0.2, 'ivory').box(0.5, 0.7, 0.36, ay, 'moss');
  k.block(0.14, 0.62, 0.66, 0.15, 0.06, 'coral').disc(0.44, 0.8, 0.1, 'butter');
  k.block(-0.04, -0.12, 0.96, 0.78, 0.16, 'ivory').box(0.62, -0.12, 0.14, 0.12, 'moss');
  k.block(0.08, 0.02, 0.72, 0.48, 0.06, 'night');
  k.block(0.2, 0.42, 0.48, 0.3, 0.12, 'ivory').disc(0.44, 0.47, 0.085, 'ink');
  k.trace('M.33 .6C.38 .66 .44 .64 .44 .57 .44 .64 .5 .66 .55 .6', 'ink', 0.035);
  k.block(-0.12, -0.2, 0.22, 0.5, 0.05, 'moss').block(0.78, -0.2, 0.22, 0.5, 0.05, 'moss');
  k.box(-0.12, 0.04, 0.22, 0.022, 'bottle').box(0.78, 0.04, 0.22, 0.022, 'bottle');
}

const round = (X, Y, a, b, w, h) => Math.sqrt(Math.max(0, 1 - ((X - a) / w) ** 2 - ((Y - b) / h) ** 2));
const slab = (X, Y, a, b, w, h) =>
  Math.min(1, 6 * Math.max(0, Math.min(w - Math.abs(X - a), h - Math.abs(Y - b))));
/* how far everything stands out: the robot’s head, the dog’s in front of it, and his nose furthest */
export const pairHigh = (w, h, ch) => {
  const tall = (h * ch) / w;
  const s = Math.max(1, 1 / tall);
  return (x, y) => {
    const X = (((x + 0.5) / w) * 2 - 1) * s;
    const Y = (((y + 0.5) / h) * 2 - 1) * tall * s;
    return Math.max(
      Math.hypot(X, Y) < 0.985 ? 0.5 : 0,
      1.7 * slab(X, Y, -0.28, 0.9, 0.52, 0.7),
      3.1 * slab(X, Y, -0.26, -0.35, 0.58, 0.49),
      2.2 * slab(X, Y, 0.47, 1.1, 0.39, 0.5),
      4.4 * slab(X, Y, 0.44, 0.27, 0.48, 0.39) + 1.6 * round(X, Y, 0.44, 0.56, 0.26, 0.2),
      4.9 * slab(X, Y, -0.01, 0.05, 0.11, 0.25),
      4.9 * slab(X, Y, 0.89, 0.05, 0.11, 0.25),
    );
  };
};

/* the cards of the picture that lie wholly inside that part */
export function cardsFor(who, w, h, ch) {
  const f = FACES[who];
  const half = Math.min(w, h * ch) / 2;
  const from = [w / 2 + (f.x - f.w) * half, h / 2 + ((f.y - f.h) * half) / ch].map(Math.ceil);
  const to = [w / 2 + (f.x + f.w) * half, h / 2 + ((f.y + f.h) * half) / ch].map(Math.floor);
  const box = { x: from[0], y: from[1], w: to[0] - from[0], h: to[1] - from[1] };
  box.mid = [(box.x + box.w / 2 - w / 2) / half, ((box.y + box.h / 2 - h / 2) * ch) / half];
  box.wide = box.w / 2 / half;
  return box;
}
const LOOKS = ['-1,-1', '0,-1', '1,-1', '-1,0', '0,0', '1,0', '-1,1', '0,1', '1,1', 'shut', 'glad'];
const EYES = {
  robot(k, look, ink) {
    const [x, y] = [ROBOT.x, -0.47];
    if (look === 'heart')
      k.path(
        `M${x} ${y + 0.17}c-.4-.17-.3-.41-.13-.36 .08 .02 .13 .09 .13 .12 0-.03 .05-.1 .13-.12 .17-.05 .27 .19-.13 .36z`,
        'coral',
      );
    else if (look === '!' || look === '7') k.letter(look, x, y, 0.46, look === '!' ? 'coral' : ink);
    else eyes(k, look, x, y, { apart: 0.19, wide: 0.12, high: 0.3, far: [0.07, 0.03], ink });
  },
  dog(k, look, ink) {
    eyes(k, look, 0.44, 0.21, { apart: 0.15, wide: 0.12, high: 0.21, far: [0.05, 0.03], ink });
  },
};
function eyes(k, look, x, y, { apart, wide, high, far, ink }) {
  if (look === 'glad') {
    for (const s of [-1, 1]) {
      const e = x + s * apart;
      k.run(
        [
          [e - 0.08, y + 0.05],
          [e, y - 0.07],
          [e + 0.08, y + 0.05],
        ],
        ink,
        0.05,
      );
    }
    return;
  }
  const shut = look === 'shut';
  const [dx, dy] = shut ? [0, 0] : look.split(',').map(Number);
  const h = shut ? 0.045 : high;
  for (const s of [-1, 1])
    k.block(
      x + s * apart + dx * far[0] - wide / 2,
      y + dy * far[1] - h / 2,
      wide,
      h,
      shut ? 0.01 : 0.03,
      ink,
    );
}
/* every way the eyes of one of them can be, for those cards: their names, and a drawing for each */
export function faceOf(who, box) {
  const { ground, ink } = FACES[who];
  const list = who === 'robot' ? [...LOOKS, 'heart', '!', '7'] : LOOKS;
  const drawings = list.map((look) => (x, ax) => {
    const s = ax / box.wide;
    x.scale(s, s);
    x.translate(-box.mid[0], -box.mid[1]);
    const k = painter(x);
    k.box(box.mid[0] - 1, box.mid[1] - 1, 2, 2, ground);
    EYES[who](k, look, ink);
  });
  return { list, drawings };
}
