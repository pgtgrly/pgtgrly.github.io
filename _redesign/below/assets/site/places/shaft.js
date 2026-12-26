/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way between two places: the sides of the shaft, and things on every depth so that it is never empty. Every place asks for its own.

export const DEEP = 24; // from one place to the next

// a soft start and a soft end
export const ease = (t) => t * t * (3 - 2 * t);
// how far the eye has got, down and in, when `t` of the way is done: it sinks first and pushes on afterwards
export const sinks = (t) => ease(Math.min(1, t * 1.12) ** 0.86);
export const pushes = (t) => ease(t ** 1.12);
const back = (f) => {
  let [a, b] = [0, 1];
  for (let i = 0; i < 20; i++) {
    const m = (a + b) / 2;
    if (pushes(m) < f) a = m;
    else b = m;
  }
  return a;
};
// where the eye is when what hangs `z` behind this place comes into focus, counted from the middle of the place
export const eyeAt = (place, next, z) => {
  const t = back(z / DEEP);
  const s = sinks(t);
  return [(next.o[0] - place.o[0]) * pushes(t), -place.fall + (next.o[1] - place.o[1] + place.fall) * s];
};
// a helper for things that stand on that way: `put(sheet, recipe, x, y)` takes the screen as it is when the sheet is in focus
export const onTheWay = (place, next) => (sheet, recipe, x, y, o) => {
  const [ex, ey] = eyeAt(place, next, sheet.z - place.o[2]);
  return sheet.add(recipe, ex + x, ey + y, o);
};

const TALL = 13;
// both sides, at the depths `zs`. `open`: how much of half the screen stays free
export const walls = (
  place,
  next,
  v,
  zs,
  { open = 0.8, seeds = [5, 14, 29], lights = 0.4, s = 1.3 } = {},
) => {
  const put = onTheWay(place, next);
  zs.forEach((z, i) => {
    const q = place.sheet(z, 'the sides of the shaft');
    for (const k of [-1, 1]) {
      const seed = seeds[(i + (k > 0 ? 1 : 0)) % seeds.length];
      const x = k * ((v.w / 2) * open + ((i * 7 + k) % 3) * 0.35 + (v.tall ? 0.5 : 0));
      put(
        q,
        ['cliff', seed, { high: TALL, reach: v.tall ? 1 : 1.7, back: v.tall ? 4 : 8, lights }],
        x,
        -TALL * s * 0.5 + ((i * 5 + k * 3) % 4),
        { s, flip: k > 0, foot: [-3, 3], head: [TALL - 3.4, 3] },
      );
    }
  });
};
