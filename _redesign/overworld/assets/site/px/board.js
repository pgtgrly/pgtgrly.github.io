/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big board in the workshop: tiles that turn over, one after another, until they show the next app's picture.
import { Px, ramp, hex, clamp } from './px.js';
import { draw as fill } from '../marks.js';

const CELL = 8,
  SIDE = 9,
  FACE = CELL * SIDE,
  RIM = 4,
  FALLS = 0.145; // tiles are square, in pixels; how many in a row; the picture; the frame; how long one tile takes to turn
export const SIZE = FACE + RIM * 2;
const INK = hex('#17173c'),
  WOOD = ramp('4c1838 8c3040 d06438 f09848 ffc868'),
  IRON = ramp('20203c 4c5078 8088b0 b8c0dc');
// the colours of a picture: what is behind it, dark to light, and the thing itself, dark to light. Apps take them in turn
const COATS = [
  ['0c3458 0c5478 147c94 34a8a8 74d4bc', '641c3c b8303c f0583c ff9448 ffd878'],
  ['341450 58206c 8c3084 c44c90 f48ca0', '0c3c5c 1470a0 24a8d0 70dcdc e0fff0'],
  ['101c54 1c3480 2c58a8 4c84c8 8cb8e4', '6c3414 b4641c f0a02c ffd050 fff4b0'],
  ['0c3c44 145c4c 288050 58a854 a4d068', '3c1c64 6c30a0 a454d0 d890f0 ffd8ff'],
].map(([a, b]) => [ramp(a), ramp(b)]);
const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // which pixels of a 4 by 4 square change colour first
const shade = (C, v, x, y) =>
  C[clamp(Math.floor(v * (C.length - 1) + (GRAIN[(y & 3) * 4 + (x & 3)] + 0.5) / 16), 0, C.length - 1)];

// the picture of an app, made from its outline: thick, lit from the upper left, in front of an evening sky
const cache = new WeakMap();
const bisque = document.createElement('canvas');
bisque.width = bisque.height = FACE;
const x2 = bisque.getContext('2d', { willReadFrequently: true });
export function picture(app, i) {
  if (cache.has(app)) return cache.get(app);
  const p = new Px(FACE, FACE),
    [SKY, C] = COATS[i % COATS.length],
    middle = C.slice(1, 4);
  x2.clearRect(0, 0, FACE, FACE);
  fill(x2, app, FACE / 2, FACE / 2 - 2, FACE - 7);
  const A = x2.getImageData(0, 0, FACE, FACE).data,
    on = (x, y) => x >= 0 && y >= 0 && x < FACE && y < FACE && A[(y * FACE + x) * 4 + 3] > 127,
    thick = (x, y) => on(x, y) || on(x, y - 1) || on(x, y - 2) || on(x, y - 3) || on(x, y - 4);
  for (let y = 0; y < FACE; y++)
    for (let x = 0; x < FACE; x++) {
      const far = Math.hypot(x - FACE / 2, y - FACE * 0.62) / FACE;
      let q = shade(SKY, clamp(1.02 - far * 1.35), x, y);
      if (on(x, y)) {
        const up = !on(x - 1, y - 1) || !on(x, y - 1),
          near = !on(x - 2, y - 2),
          low = !on(x + 1, y + 1) || !on(x, y + 1);
        q = up ? C[4] : low ? C[1] : near ? C[3] : shade(middle, 0.95 - (y / FACE) * 0.75, x, y);
      } else if (thick(x, y)) q = C[0];
      else if (thick(x - 1, y) || thick(x + 1, y) || thick(x, y + 1) || thick(x, y - 1)) q = INK;
      p.set(x, y, q);
    }
  cache.set(app, p);
  return p;
}
// one picture on top of another, squeezed towards its middle as it turns over
export function squash(p, pic, x, y, k, { x0 = 0, y0 = 0, w = pic.w, h = pic.h } = {}) {
  const n = Math.max(1, Math.round(h * k)),
    top = Math.round(y + (h - n) / 2);
  for (let j = 0; j < n; j++)
    p.blit(pic, x, top + j, { x0, y0: y0 + Math.floor(((j + 0.5) / n) * h), w, h: 1 });
}
// how far one tile has turned: under .5 it still shows its old side
const turned = (B, i, j) =>
  clamp((B.t - (Math.abs(i - (SIDE - 1) / 2) * 0.5 + (SIDE - 1 - j)) * 0.019) / FALLS);

// B: { x, y (upper left corner of the frame), now, was (pictures), t (seconds since the change) }
// The board is a single blit while its tiles are at rest. Tiny inlaid
// lights run on the two guide rails, with a different pattern per app.
const glints = [hex('#fff8b0'), hex('#94f4ff'), hex('#ff9684')];
const cuts = Array.from({ length: SIDE * SIDE }, (_, k) => ({
  x0: (k % SIDE) * CELL,
  y0: Math.floor(k / SIDE) * CELL,
  w: CELL,
  h: CELL,
}));
function sparkle(p, x, y, t, motion) {
  const pour = motion === 'pour',
    orbit = motion === 'orbit',
    pull = motion === 'attract';
  for (let i = 0; i < 6; i++) {
    const q = t * 0.5 + i * 0.34 + Math.floor(i / 3) * 0.47;
    const u = q - Math.floor(q);
    const d = i < 3 ? -1 : 1;
    const walk = orbit
      ? Math.sin(q * Math.PI * 2) * 0.5 + 0.5
      : pull
        ? 0.5 + (u - 0.5) * (0.5 + 0.5 * Math.cos(t * 2.65))
        : u;
    const a =
      x +
      (d < 0 ? 7 : SIZE - 8) +
      Math.round(d * (orbit ? 3 * Math.cos(q * Math.PI * 2) : Math.sin(t * 3 + i)));
    const b = y + 8 + Math.round(walk * (FACE - 8));
    const c = glints[pour ? 1 : pull ? 2 : 0];
    p.rect(a - 1, b, 3, 1, c).rect(a, b - 1, 1, pour ? 5 : 3, c);
    p.set(a, b, glints[0]);
  }
}
export function drawBoard(p, B, t) {
  const { x } = B,
    y = Math.round(B.y);
  if (y < -SIZE) return;
  for (const c of [x + 13, x + SIZE - 16])
    for (let j = y - 2; j > -4; j -= 4) p.rect(c, j - 3, 3, 4, IRON[0]).rect(c + 1, j - 2, 1, 2, IRON[3]);
  p.rect(x + 1, y, SIZE - 2, SIZE, INK)
    .rect(x, y + 1, SIZE, SIZE - 2, INK)
    .rect(x + 1, y + 1, SIZE - 2, SIZE - 2, WOOD[2])
    .rect(x + 1, y + 1, SIZE - 2, 1, WOOD[4])
    .rect(x + 1, y + 1, 1, SIZE - 2, WOOD[3])
    .rect(x + 1, y + SIZE - 2, SIZE - 2, 1, WOOD[1])
    .rect(x + RIM - 1, y + RIM - 1, FACE + 2, FACE + 2, INK);
  for (const [a, b] of [
    [2, 2],
    [SIZE - 4, 2],
    [2, SIZE - 4],
    [SIZE - 4, SIZE - 4],
  ])
    p.rect(x + a, y + b, 2, 2, WOOD[0]);
  if (!B.now) return;
  if (!B.was || B.t > 0.34) {
    p.blit(B.now, x + RIM, y + RIM);
    sparkle(p, x, y, t, B.motion);
    return;
  }
  for (let j = 0; j < SIDE; j++)
    for (let i = 0; i < SIDE; i++) {
      const k = B.was ? turned(B, i, j) : 1,
        cut = cuts[j * SIDE + i],
        [cx, cy] = [x + RIM + i * CELL, y + RIM + j * CELL];
      if (k >= 1) p.blit(B.now, cx, cy, cut);
      else squash(p, k < 0.5 ? B.was : B.now, cx, cy, Math.abs(Math.cos(k * Math.PI)), cut);
    }
}
