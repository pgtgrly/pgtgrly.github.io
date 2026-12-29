/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sweet, the cord, the rush of foam, and what comes of it.
import { state } from './state.js';
import { before, after, speller } from './speller.js';
import { apps } from './apps.js';
import * as S from './sound.js';
import { band, still, TAU, clamp, mix, smooth } from './cola.js';
import { R, rnd, cam, fizz, cubes } from './stage.js';

export const world = (x, y) => (
  (y += band ? scrollY : 0),
  [cam.x + ((x / state.W) * 2 - 1) * cam.w, cam.y + (1 - (y / state.H) * 2) * state.asp * cam.w]
);
// --- the sweet, the cord, the rush of foam, and what comes of it
export const bomb = { s: 'hang', t: 0, x: 0.6, y: 9, v: 0, a: 0, len: 1, burn: 0, size: 0.13 };
export let geyser = 0;
export const drops = [];
export const hangY = () =>
    1.37 +
    (state.close ? Math.min(0.35, 0.03 + state.asp * 0.224) : Math.min(0.345, 0.025 + state.asp * 0.45)) +
    1.1 * (1 - smooth(state.U, 1.5, 1.85) + smooth(state.U, 2.3, 2.7)),
  hangX = () => (state.close ? 0.405 : 0.612);
export function changeSweet(d) {
  Object.assign(bomb, { s: 'hang', t: 0, burn: 0, off: false, v: 0 });
  geyser = 0;
  state.up = false;
  state.longer = 0;
  state.fresh = true;
  state.swing = still ? 0 : d;
  const p = document.querySelector('.after');
  if (p) p.textContent = '';
  if (!still) state.hopV = 0.52;
}
export function fuse() {
  if (apps.app !== speller || !before || bomb.s !== 'hang') return;
  bomb.s = 'burn';
  bomb.burn = 0;
}
const LINES = ['And now it’s lime.', 'And now it’s blue.', 'And now it’s cherry.', 'And it’s cola again.'];
function consequences() {
  state.flavour = (state.flavour + 1) % 4;
  state.up = !state.up;
  const p = document.querySelector('.after');
  if (p)
    p.textContent = `${after ? `${state.up ? after : `Back to ${before}`}. ` : ''}${LINES[(state.flavour + 3) % 4]}`;
}

export function splash(x, n, v) {
  for (let i = 0; i < n; i++) {
    const a = rnd(-1, 1);
    drops.push({
      x: x + a * 0.06,
      y: state.lev + 0.01,
      z: rnd(-0.1, 0.3),
      r: rnd(0.003, 0.011),
      u: a * v * 0.42 + rnd(-0.1, 0.1),
      v: v * rnd(0.45, 1) * (1 - Math.abs(a) * 0.3),
      k: 3,
    });
  }
}
export function moveBomb(dt) {
  const b = bomb;
  b.t += dt;
  const rhythm = apps.app?.motion;
  const base = rhythm === 'orbit' ? 1.6 : rhythm === 'attract' ? 0.84 : 1.1;
  state.swing = (state.swing || 0) * Math.exp(-dt * 4.8);
  // Leave a clear swing between the fuse button, the right edge and the ice.
  const sway = state.close
    ? Math.sin(state.time * base) * 0.021 + state.swing * 0.022
    : Math.sin(state.time * base) * 0.03 + state.swing * 0.038;
  b.size =
    (state.close ? Math.min(0.132, state.asp * 0.19) : Math.min(0.164, state.asp * 0.292)) *
    (1 + 0.065 * Math.abs(state.swing));
  if (b.s === 'hang' || b.s === 'burn') {
    b.x = hangX() + sway;
    b.y =
      hangY() +
      (rhythm === 'pour'
        ? 0.024 * Math.sin(state.time * 2.9)
        : rhythm === 'orbit'
          ? 0.026 * Math.cos(state.time * 1.6)
          : 0);
    b.a = sway * 1.6;
    if (b.s === 'burn') {
      b.burn += dt / 1.5;
      if (R() < dt * 60) {
        const [sx, sy] = spark();
        drops.push({
          x: sx,
          y: sy,
          z: 0,
          r: rnd(0.003, 0.008),
          u: rnd(-0.5, 0.5),
          v: rnd(-0.2, 0.7),
          k: 4,
          l: 0.35,
        });
      }
      if (b.burn >= 1) {
        b.s = 'fall';
        b.v = 0;
        b.t = 0;
      }
    }
  } else if (b.s === 'fall') {
    b.v -= 4.2 * dt;
    b.y += b.v * dt;
    b.a += dt * 1.4;
    if (b.y < state.lev) {
      b.s = 'sink';
      b.t = 0;
      b.v *= 0.35;
      splash(b.x, 46, 1.5);
      state.ripple = [0.05, b.x];
      S.plop();
      if (still) b.t = 9;
    }
  } else if (b.s === 'sink') {
    b.v += (-0.34 - b.v) * Math.min(1, dt * 4);
    b.y += b.v * dt;
    b.a += dt * 0.8;
    const n = Math.min(26, b.t * 40);
    for (let i = 0; i < n; i++)
      if (R() < dt * 22) {
        const a = R() * TAU;
        fizz.free(
          b.x + Math.cos(a) * b.size,
          b.y + Math.sin(a) * b.size,
          rnd(-0.05, 0.25),
          rnd(0.003, 0.013),
          Math.cos(a) * 0.3,
          0.3,
        );
      }
    if (b.t > 0.75 && !b.off) {
      b.off = true;
      geyser = 2.3;
      S.bang();
      consequences();
    }
    if (b.t > 2.6) {
      b.s = 'gone';
      b.t = 0;
      b.off = false;
    }
  } else if (b.s === 'gone' && b.t > 5) {
    b.s = 'back';
    b.t = 0;
    b.y = hangY() + 1.4;
  } else if (b.s === 'back') {
    b.x = hangX() + sway;
    b.y += (hangY() - b.y) * Math.min(1, dt * 2.2);
    b.a = sway * 1.6;
    if (Math.abs(b.y - hangY()) < 0.004) {
      b.s = 'hang';
    }
  }
  state.longer += ((state.up ? 1 : 0) - state.longer) * Math.min(1, dt * (geyser > 0.7 ? 0 : 1.7));
  if (geyser > 0) {
    geyser -= dt;
    const g = smooth(geyser, 0, 0.7),
      x = b.x + Math.sin(state.time * 9) * 0.02;
    state.flow.splat(x, state.lev + 0.05, state.close ? 0.16 : 0.21, (k, w) => {
      state.flow.f[k] = Math.max(state.flow.f[k], Math.min(1.1, w * 2.2) * g);
      state.flow.v[k] += (4.0 * g - state.flow.v[k]) * w * Math.min(1, dt * 16);
      state.flow.u[k] += Math.sin(state.time * 23 + k) * w * dt * 3;
    });
    if (R() < dt * 50) splash(x, 7, 3.1 * g);
    state.hopV += dt * rnd(-2, 5) * g;
    for (const c of cubes) {
      c.v[1] += rnd(-1, 1.3) * dt * 2 * g;
      c.w[2] += rnd(-1, 1) * dt * 9 * g;
    }
    for (let i = 0; i < 6; i++)
      if (R() < dt * 40)
        fizz.free(x + rnd(-0.2, 0.2), state.lev - rnd(0.1, 0.7), rnd(-0.1, 0.4), rnd(0.003, 0.014), 0, 0.8);
  }
}
// Let the cord lean away from the studio text on the phone. The
// burning point follows the same two ends that the glass is using.
export function cord() {
  const b = bomb;
  return [
    b.x + b.a * b.size * 0.5,
    b.y + b.size * 0.9,
    hangX() + (state.close ? 0.086 : 0),
    cam.y + cam.w * state.asp + 0.3,
  ];
}
export const spark = () => {
  const [x, y, topX, topY] = cord(),
    k = clamp(bomb.burn);
  return [mix(topX, x, k), mix(topY, y, k)];
};
