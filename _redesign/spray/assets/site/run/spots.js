/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Free wall for the two of them at every stop: as large as fits between the words and the pieces, in any window.
import { now } from './now.js';
import { W, H, small, signs } from './room.js';

const BOTCH = { l: 36, r: 40, h: 120 },
  FETCH = { l: 41, r: 45, h: 74 },
  apart = (side, way) => (side * way < 0 ? 72 : 58); // from the middle of one to the middle of the other: more when the dog's nose is between them

const lines = (e) => {
  const r = document.createRange();
  r.selectNodeContents(e);
  return [...r.getClientRects()].map((b) => [b.left, b.top, b.right, b.bottom]);
};
const box = ([x, y, w, h], in_ = 0) => [x + in_ * w, y + in_ * h, x + w - in_ * w, y + h - in_ * h];
const round = ([x, y, r]) =>
  [-0.8, -0.4, 0, 0.4, 0.8].map((v) => {
    const w = r * Math.sqrt(1 - v * v) * 0.62; // they may stand in front of its edge
    return [x - w, y + (v - 0.2) * r, x + w, y + (v + 0.2) * r];
  });

// what is on the wall already
function taken(n) {
  const B = now.B,
    list = B.margin
      ? [[B.margin, 0, W, H]]
      : [...signs[n].querySelectorAll('h2, h3, p, li, button, .go a')]
          .filter((e) => !e.closest('[inert], [aria-hidden="true"]'))
          .flatMap(lines),
    [c, ...more] = B.cans;
  list.push([0, 0, W, 40], c, ...more);
  if (n === 0)
    list.push(box(B.name[0], 0.02), box(B.name[1], 0.02), [
      B.name[1][0],
      H * 0.8,
      W * (small || B.margin ? 0 : 0.75),
      H,
    ]);
  if (n === 1)
    list.push(
      ...round(B.disc),
      ...B.paper.map(([x, y, z]) => [x - z * 0.5, y - z * 0.6, x + z * 0.5, y + z * 0.6]),
    );
  if (n === 2) list.push(box(B.word, 0.02));
  if (n === 3) list.push(box(B.talk, 0.02));
  if (n === 5)
    list.push(
      box(B.you, 0.03),
      ...B.slaps.map(([x, y, w]) => [x - w / 2, y - w * 0.32, x + w / 2, y + w * 0.32]),
    );
  return list;
}
const free = (list, [a, b, c, d], pad) =>
  a > 7 &&
  c < W - 7 &&
  b > 40 &&
  list.every((r) => a > r[2] + pad || c < r[0] - pad || b > r[3] + pad || d < r[1] - pad);
const around = (who, x, y, u, way) => [
  x - (way > 0 ? who.l : who.r) * u,
  y - who.h * u,
  x + (way > 0 ? who.r : who.l) * u,
  y + 2 * u,
];

// the largest place where `test` finds room, the nearest one to where they would like to be
function best(most, least, like, low, test) {
  const step = small ? 6 : 10;
  for (let u = most; u >= least; u *= 0.95) {
    let top = null;
    for (let y = low; y > H * 0.2; y -= step)
      for (let x = step; x < W; x += step) {
        const far = Math.abs(x - like) / W + ((low - y) / H) * 1.6;
        if (top && far >= top.far) continue;
        if (test(x, y, u)) top = { x, y, u, far };
      }
    if (top) return top;
  }
  return null;
}

// where they would like to stand, how tall at most, which way he looks (a place across the wall), and on which side of him the dog is
const LIKES = [
  ({ x }) => ({ x: x(0.93), most: 1.75, to: 0, dog: -1, dogTo: W }),
  ({ B, x }) => ({
    x: small ? x(0.1) : B.disc[0] + B.disc[2] * 0.95,
    most: 1.75,
    to: B.disc[0],
    dog: small ? 1 : -1,
    dogTo: B.disc[0],
  }),
  ({ x }) => ({ x: x(0.82), most: 2.2, to: W, dog: -1, dogTo: W }),
  ({ x }) => ({ x: x(0.76), most: 2.5, to: W, dog: 1, dogTo: 0 }),
  null,
  ({ B }) => ({ x: B.you[0] - 40, most: 2.3, to: W, dog: -1, dogTo: W }),
];
export function spots(n) {
  if (n === 1 && now.B.margin) {
    // Stand on the pavement below the posters, with a hand's breadth
    // above Botch's aerial. Neither painter obscures the chosen mark.
    const {
      disc: [x, cy, r],
      paper,
      ground,
      margin,
    } = now.B;
    const edge = paper.reduce((bottom, [, y, size]) => Math.max(bottom, y + size * 0.61), cy + r);
    const floor = ground - 4;
    const u = Math.min(1.63, margin / 209, (floor - edge - 6) / 120);
    if (u > 0.34) return { bot: [x - 41 * u, floor, u, 1], dog: [x + 41 * u, floor, u, -1] };
  }
  if (n === 4) return shelter();
  const B = now.B,
    L = LIKES[n]({ B, x: (k) => W * k }),
    list = taken(n),
    pad = small ? 4 : 9,
    least = small ? 0.7 : 0.9,
    low = B.ground - 6,
    way = (x, to) => (to >= x ? 1 : -1),
    beside = (x, u) => x + L.dog * u * apart(L.dog, way(x + L.dog * 58 * u, L.dogTo)),
    both = best(L.most, least, L.x, low, (x, y, u) => {
      const d = beside(x, u);
      return (
        free(list, around(BOTCH, x, y, u, way(x, L.to)), pad) &&
        free(list, around(FETCH, d, y, u, way(d, L.dogTo)), pad)
      );
    });
  if (both && both.u > 0.95)
    return {
      bot: [both.x, both.y, both.u, way(both.x, L.to)],
      dog: [beside(both.x, both.u), both.y, both.u, way(beside(both.x, both.u), L.dogTo)],
    };
  // no room for the pair: each for himself
  const b = best(L.most, least, L.x, low, (x, y, u) => free(list, around(BOTCH, x, y, u, way(x, L.to)), pad));
  if (!b)
    return (
      both && {
        bot: [both.x, both.y, both.u, way(both.x, L.to)],
        dog: [beside(both.x, both.u), both.y, both.u, 1],
      }
    );
  const rest = [...list, around(BOTCH, b.x, b.y, b.u, way(b.x, L.to))],
    d = best(b.u, least * 0.9, n === 1 ? W - b.x : beside(b.x, b.u), b.y, (x, y, u) =>
      free(rest, around(FETCH, x, y, u, way(x, L.dogTo)), pad),
    );
  return { bot: [b.x, b.y, b.u, way(b.x, L.to)], dog: d && [d.x, d.y, d.u, way(d.x, L.dogTo)] };
}
// under the umbrella: his hand is on its stick, and the dog is on the other side of it
function shelter() {
  const [x, y, r] = now.B.brolly,
    low = Math.min(now.B.ground - 6, small ? now.B.cans[0][1] - 2 : H),
    u = Math.min((low - y - 6) / 121, r / 86, 2.6);
  if (u < 0.55) return null;
  return { bot: [x - 27 * u, low, u, 1], dog: [x + 41 * u, low, u, -1] };
}
