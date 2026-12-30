/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens in the shaft on each way, besides the wall that comes nearer. `k` is how far the way has been gone; the iron falls at
// about 0.83. `z` is where the wall is, and nobody can be seen behind it.
//
//   1  two rollers go by, and the robot leans on the lever    2  a drawer of letters is tipped out, and the dog wants one
//   3  it is dark, and somebody has hung a lamp there          4  see line.js
import { blink, clamp, jump, mix, smooth } from './ease.js';
import { botch, fetch } from './cast.js';
import { rain } from './loose.js';
import { roller } from './iron.js';
import { INKS, PAINT } from './colours.js';

const STEEL = { tint: PAINT.steel, metal: 1, gloss: 0.8, wear: 0 },
  IRON = { tint: PAINT.iron, metal: 0.12, gloss: 0.4, wear: 0.7, r: 5 },
  BRASS = { tint: PAINT.brass, metal: 0.9, gloss: 0.7, wear: 0 };

// a small iron shelf on the wall of the shaft
function shelf(b, x, y, z, w, e) {
  b.block(x, y + 7 * e, z, w, 14 * e, 84 * e, IRON);
  b.block(x, y + 1 * e, z - 40 * e, w, 5 * e, 6 * e, { ...BRASS, r: 2 });
  for (const side of [-1, 1])
    b.rod(
      x + side * w * 0.36,
      y + 12 * e,
      z + 20 * e,
      x + side * w * 0.36 + 24 * e,
      y + 60 * e,
      z + 60 * e,
      5 * e,
      STEEL,
    );
}

function lever(b, { W, H, e, time, k, z, knock }) {
  const pull = smooth((k - 0.42) / 0.4),
    x = W * 0.72,
    y = H * 0.79,
    at = Math.min(210, z - 70 * e),
    size = clamp(H * 0.17, 96 * e, 160 * e),
    hit = time - knock.at,
    up = jump(hit - 0.03, size * 0.22);
  if (at < 60) return;
  shelf(b, x, y, at, size * 1.7, e);
  const angle = mix(-0.75, 0.62, pull) + 0.03 * Math.sin(time * 3),
    long = size * 0.86,
    px = x + size * 0.62,
    py = y - size * 0.05,
    hx = px + Math.sin(angle - 0.55) * long,
    hy = py - Math.cos(angle - 0.55) * long;
  b.rod(px, py, at - 6 * e, hx, hy, at - 14 * e, 5 * e, STEEL);
  b.block(hx, hy, at - 14 * e, 19 * e, 19 * e, 19 * e, {
    tint: PAINT.wheel,
    gloss: 0.8,
    wear: 0,
    r: 9.5 * e,
  });
  b.rod(px, py, at - 24 * e, px, py, at + 24 * e, 15 * e, { ...BRASS, butt: true });
  const s = size / 100,
    bx = x + mix(0.1, -0.3, pull) * size,
    lean = mix(0.12, -0.2, pull);
  // his hands are where the handle is
  const hand = (side) => [(hx - bx) / s - side * 25, (hy - y) / s + 57, (at - 14 * e - at) / s];
  botch(b, {
    x: bx,
    y: y - up,
    z: at,
    size,
    face: 0,
    lean,
    look: [0.35 - pull * 0.5, 0.1 + 0.1 * pull],
    blink: blink(time),
    squash: pull * 0.4,
    arms:
      up > 1
        ? [
            [-24, -22, -8],
            [22, -24, -8],
          ]
        : [hand(-1), hand(1)],
  });
  // two rollers go by close to your eye, blue and still wet
  const go = (k * 1.5) % 1.5;
  for (const [i, from, near] of [
    [0, -0.1, -300],
    [1, -0.42, -160],
  ]) {
    const q = (go + from) / 0.55;
    if (q > -0.2 && q < 1.2)
      roller(b, W / 2, mix(H * 1.05, -H * 0.05, q), near, W * 0.5, 40 * e, -q * 9 + i, INKS[1][0], 1);
  }
}

function drawer(b, { W, H, e, time, k, z, rich, knock }) {
  rain(b, { W, H, e, time, went: k * 0.42, many: rich ? 110 : 46, wall: z, ink: INKS[2][0] });
  const at = Math.min(230, z - 70 * e);
  if (at < 60) return;
  const size = clamp(H * 0.15, 88 * e, 150 * e),
    x = W * 0.3,
    y = H * 0.8,
    hit = time - knock.at;
  shelf(b, x, y, at, size * 1.7, e);
  // he jumps for them, and has one by the end
  const t = (time * 0.62) % 1,
    up = Math.max(jump(t * 1.6 - 0.2, size * 0.5, 0.6), jump(hit - 0.03, size * 0.6));
  fetch(b, {
    x,
    y,
    z: at,
    up,
    size,
    face: 0.75 + 0.3 * Math.sin(time * 0.4),
    look: [0.2 * Math.sin(time * 2.1), 0.5 - (up / size) * 0.5],
    wag: Math.sin(time * 15) * 0.8,
    blink: blink(time, 1),
  });
}

// where the lamp hangs on the third way, in the depth of the shaft
export function hanging({ W, H, time, k }) {
  const a = 0.17 * Math.sin(time * 1.15) + 0.05 * Math.sin(time * 2.3),
    long = H * 0.62;
  return {
    a,
    x: W * 0.47 + Math.sin(a) * long,
    y: -H * 0.32 + Math.cos(a) * long + H * 0.12 * smooth(k * 1.3),
    z: 70,
  };
}
function dark(b, { W, H, e, time, k, z, knock }) {
  const l = hanging({ W, H, time, k });
  if (z > l.z + 60 * e) {
    b.save();
    b.move(l.x, l.y, l.z);
    b.turn('z', -l.a);
    b.zoom(1.5);
    b.rod(0, -28 * e, 0, 0, -H * 0.8, 0, 2 * e, { ...IRON, r: 2 * e });
    b.rod(0, -40 * e, 0, 0, -26 * e, 0, 9 * e, { ...BRASS, butt: true });
    // the shade is a stack of rings that get wider
    for (let i = 0; i < 6; i++)
      b.block(0, (-27 + i * 5.4) * e, 0, (26 + i * 12.5) * e, 8 * e, (26 + i * 12.5) * e, {
        tint: PAINT.wheel,
        gloss: 0.7,
        wear: 0.3,
        r: 4 * e,
      });
    b.block(0, 8 * e, 0, 23 * e, 25 * e, 23 * e, {
      tint: [1, 0.86, 0.58],
      gloss: 0,
      wear: 0,
      r: 11 * e,
      glow: 1,
    });
    b.restore();
  }
  const at = Math.min(240, z - 80 * e);
  if (at < 60) return;
  const size = clamp(H * 0.15, 88 * e, 150 * e),
    x = W * 0.66,
    y = H * 0.82,
    hit = time - knock.at,
    red = { tint: INKS[3][2], gloss: 1, wear: 0 };
  shelf(b, x, y, at, size * 2.1, e);
  // the tray with the red. He has found it
  b.block(x + size * 0.1, y - 3 * e, at - 6 * e, size * 1.15, 7 * e, 66 * e, { ...STEEL, r: 3 * e });
  b.block(x + size * 0.1, y - 6 * e, at - 6 * e, size * 1.06, 4 * e, 58 * e, { ...red, r: 2 * e });
  const goes = (time * 0.7) % 1;
  fetch(b, {
    x: x + size * 0.1,
    y: y - 7 * e,
    z: at,
    size,
    up: jump(hit - 0.03, size * 0.4),
    face: -0.7,
    step: goes,
    look: [-0.3, 0.05 + 0.1 * Math.sin(time * 1.7)],
    wag: Math.sin(time * 12) * 0.8,
    blink: blink(time, 1),
    paws: INKS[3][2],
  });
}

// iron that is hit gives sparks: `t` seconds ago, at x, y of the window
export function sparks(b, { x, y }, t, W, H, e) {
  if (t < 0 || t > 0.95) return;
  const z = 120 * e,
    near = (900 + z) / 900,
    [X, Y] = [W / 2 + (x - W / 2) * near, H / 2 + (y - H / 2) * near];
  for (let i = 0; i < 22; i++) {
    const a = i * 2.399 + x,
      v = (150 + 330 * ((i * 0.618) % 1)) * e,
      long = 0.45 + 0.5 * ((i * 0.381) % 1),
      k = 1 - t / long;
    if (k <= 0) continue;
    const at = (q) => [
      X + Math.cos(a) * v * q,
      Y + Math.sin(a) * v * q - 160 * e * q + 900 * e * q * q,
      z - 160 * e * q * Math.sin(i),
    ];
    b.rod(...at(Math.max(0, t - 0.028)), ...at(t), (0.6 + 1.7 * k) * e, {
      tint: [1, 0.62 + 0.3 * k, 0.26 + 0.4 * k],
      glow: 1,
      free: true,
      simple: true,
    });
  }
}

export const ways = [lever, drawer, dark];
