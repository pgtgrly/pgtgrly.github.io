/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a finger does: stirring, tilting, cracking the ice, popping a letter.
import { state } from './state.js';
import * as S from './sound.js';
import { R, rnd, cam, fizz, cubes } from './stage.js';

// --- hands
export const hand = { x: 0, y: 0, u: 0, v: 0, on: 0, turns: 0, sign: 0, cube: -1, moved: 0, down: false };
export const under = (x, y) => {
  let b = -1,
    z = -9;
  for (const c of cubes) {
    if (c.h < 0.03) continue;
    const f = (cam.d - 1) / (cam.d - c.p[2]),
      dx = (c.p[0] - cam.x) * f - (x - cam.x),
      dy = (c.p[1] - cam.y) * f - (y - cam.y);
    if (Math.max(Math.abs(dx), Math.abs(dy)) < c.h * 1.02 && c.p[2] > z) {
      z = c.p[2];
      b = c.i;
    }
  }
  return b;
};
export function shake(n = 1) {
  if (state.shook > 0 && n < 9) return;
  state.shook = 1.6;
  for (let k = 0; k < fizz.n; k++)
    if (fizz.r[k] > 0 && R() < 0.97) {
      const x = fizz.x[k],
        y = fizz.y[k];
      fizz.free(x, y, 0, fizz.r[k], rnd(-0.5, 0.5), rnd(-0.1, 0.3));
      fizz.r[k] = 0;
      fizz.a[k] = -0.9 - R() * 1.7;
      fizz.say[k] = 8 + R() * 60;
    }
  for (let i = 0; i < 420; i++)
    fizz.free(
      rnd(-1, 1) * cam.w,
      cam.y + rnd(-1.1, 0.8) * cam.w * state.asp,
      rnd(-0.2, 0.8),
      0.003 + 0.013 * R() ** 3,
      rnd(-0.6, 0.6),
      rnd(-0.2, 0.4),
    );
  for (const c of cubes) {
    for (let j = 0; j < 3; j++) {
      c.v[j] += rnd(-1, 1) * 0.5;
      c.w[j] += rnd(-2, 2);
    }
  }
  state.ripple = [0.05, 0];
  state.spill = 1;
  S.clink();
  setTimeout(() => S.clink(0.7), 90);
}
export function crack(c) {
  c.crack = Math.min(1.96, c.crack + 0.55);
  c.flash = 1;
  for (let j = 0; j < 3; j++) {
    c.v[j] += rnd(-0.3, 0.3);
    c.w[j] += rnd(-2.6, 2.6);
  }
  S.crack();
  for (let i = 0; i < 26; i++)
    fizz.free(
      c.p[0] + rnd(-1, 1) * c.h,
      c.p[1] + rnd(-1, 1) * c.h,
      rnd(0, 0.2),
      rnd(0.002, 0.01),
      rnd(-0.3, 0.3),
      0.1,
    );
}
export const letterAt = (x, y) => {
  if (state.U < 0.6 && y < state.lev)
    for (let k = 0; k < fizz.n; k++)
      if (fizz.r[k] > 0 && Math.hypot(fizz.x[k] - x, fizz.y[k] - y) < 0.012) return true;
  return false;
};
export function pop(x, y) {
  if (y > state.lev) {
    state.ripple = [0.012, x];
    return;
  }
  let b = -1,
    d = 1e9;
  for (let k = 0; k < fizz.n; k++) {
    const e = Math.hypot(fizz.x[k] - x, fizz.y[k] - y);
    if (fizz.r[k] > 0 && e < d) {
      d = e;
      b = k;
    }
  }
  if (d < 0.07) {
    const w = fizz.who[b];
    for (let k = 0; k < fizz.n; k++)
      if (fizz.who[k] === w && fizz.r[k] > 0 && R() < 0.9) fizz.letGo(k, rnd(-0.12, 0.12));
  }
  for (let i = 0; i < 16; i++)
    fizz.free(
      x + rnd(-0.03, 0.03),
      y + rnd(-0.03, 0.03),
      rnd(-0.05, 0.05),
      rnd(0.002, 0.009),
      rnd(-0.4, 0.4),
      rnd(-0.2, 0.3),
    );
  S.ping(0.006);
}
export function addIce() {
  const c = cubes[state.extra++ % 2 ? 6 : 7];
  c.o = [rnd(-0.1, 0.1), cam.y + cam.w * state.asp + 0.5 - state.now.ice[c.i][1], 0];
  c.v = [0, 0, 0];
  c.fall = true;
  c.grow = 1;
  c.r = [rnd(-1, 1), rnd(-1, 1), 0];
  c.w = [rnd(-2, 2), 0, rnd(-3, 3)];
  if ((state.U > 0.5 && state.U < 5.5) || c.p[1] > state.lev) c.fall = true;
}
