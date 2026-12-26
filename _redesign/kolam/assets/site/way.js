/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way round: where every stop is, in scrolling and in number, and what time it is there.
import { mix, clamp } from './page.js';
import { live } from './live.js';

/* the way round. Every place has a number, which is also what ?u= takes; the ones with a half have no words */
export const WAY = [
  ['name', 0, 0.22, 1],
  ['work', 1, 0.42, 1.2],
  ['draw', 2, 0.42, 1.2],
  ['talks', 3, 0.42, 1],
  ['sw', 3.5, 0.1, 1.05],
  ['studio', 4, 0.5, 1],
  ['nw', 4.5, 0.1, 1],
  ['writing', 5, 0.42, 1.05],
  ['ne', 5.5, 0.1, 1.7],
  ['all', 5.85, 0.3, 0.55],
  ['end', 6, 0.2, 0],
].map(([id, u, rest, go]) => ({ id, u, rest, go }));
// rest, go: how much scrolling, in windows, to stay there and to get to the next
{
  let y = 0;
  for (const n of WAY) {
    n.y = y;
    y += n.rest;
    n.y1 = y;
    y += n.go;
  }
}
export const LONG = WAY.at(-1).y1;
export const LAST = WAY.length - 1;
export const uOf = (y) => {
  for (let i = 0; i < LAST; i++) {
    const n = WAY[i],
      m = WAY[i + 1];
    if (y <= n.y1) return n.u;
    if (y < m.y) return n.u + ((m.u - n.u) * (y - n.y1)) / n.go;
  }
  return 6;
};
export const yOf = (u) => {
  for (let i = 0; i < LAST; i++) {
    const n = WAY[i],
      m = WAY[i + 1];
    if (u <= n.u + 1e-6) return i ? n.y + n.rest * 0.5 : 0;
    if (u < m.u - 1e-6) return n.y1 + (n.go * (u - n.u)) / (m.u - n.u);
  }
  return LONG;
};
const HOUR = [
  [0, 0],
  [2, 0.2],
  [3, 0.34],
  [4, 0.44],
  [5, 0.52],
  [5.5, 0.56],
  [5.85, 0.62],
  [6, 1],
];
export const hourOf = (u) => {
  let i = 0;
  while (i < HOUR.length - 2 && u > HOUR[i + 1][0]) i++;
  const [a, x] = HOUR[i],
    [b, y] = HOUR[i + 1];
  return mix(x, y, clamp((u - a) / (b - a)));
};
export const goTo = (u) => scrollTo({ top: yOf(u) * live.H, behavior: 'instant' });
