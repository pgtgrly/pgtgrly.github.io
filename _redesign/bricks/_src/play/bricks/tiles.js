/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The 576 little tiles: white on one side, black on the other. In every build they are something else, and they always turn.
import { clamp } from '../kit/shape.js';
import { T11, mulq } from './pieces.js';
import { lit, print } from './dots.js';
import { LAST, NAME, ROCKET, STAGE, STUDIO, WRITER, now, state, still, time } from './now.js';
import { P, Q, box, current, turnTo } from './set.js';
import { face } from './botch.js';
import { sound } from './sounds.js';
import { typed } from './typing.js';

const ALL = 576,
  flip = new Float32Array(ALL), // 0 white, 1 black
  want = new Uint8Array(ALL),
  touched = new Float32Array(ALL), // seconds a tile stays the wrong way round after somebody was at it
  drawn = Uint8Array.from({ length: ALL }, (_, j) =>
    print(['DRAW', 'HERE'])(j % 36, Math.floor(j / 36)) ? 1 : 0,
  );
let asked = -1,
  blank = false, // the visitor has begun a drawing of their own
  talk = -1;
export const soon = () => (asked = -1);
export const talking = (i) => {
  talk = i;
  soon();
};

const TALKS = [
  // a plug, a pair of braces, a chart
  (x, y) => {
    x -= 18;
    const a = Math.abs(y - 7.5);
    return x < -5
      ? a < 1
      : x < 1
        ? a < 4.6 - (x < -3 ? 1.6 : 0)
        : x < 5
          ? a > 1.4 && a < 3.4
          : x > 7 && x < 13
            ? a < 5.6 && !(x < 9 && a > 1.4 && a < 3.4)
            : x >= 13 && a < 1;
  },
  (x, y) => {
    const f = (X) => {
      const a = Math.abs(y - 7.5);
      return y > 0.5 && y < 15 && (a > 5.6 ? X > 2 && X < 6 : a > 1 ? X > 1 && X < 4 : X > -1.5 && X < 3);
    };
    return (
      f(x - 6) ||
      f(29.5 - x) ||
      (Math.abs(y - 7.5) < 1 && (Math.abs(x - 14) < 1 || Math.abs(x - 18) < 1 || Math.abs(x - 22) < 1))
    );
  },
  (x, y) => {
    const k = ((x - 5) / 5) | 0,
      b = [3, 6, 5, 9, 12][k];
    return (
      (y === 15 && x > 2 && x < 33) || x === 3 || (x > 4 && k < 5 && (x - 5) % 5 < 4 && 14 - y < b && y < 15)
    );
  },
];
// the band across the name: a sign on which a word and arrows run from right to left, light on dark
const band = (x, y, M) => {
  const text = state.opened === false ? 'ONE TO GO' : 'HELLO',
    long = text.length * 6 + 34,
    at = (x + Math.floor(time.value * 6)) % long,
    v = y - ((M.rows - 7) >> 1),
    n = Math.floor(at / 6);
  if (still) {
    const a = x - ((M.cols - 29) >> 1);
    return !(v >= 0 && v < 7 && a >= 0 && a < 30 && a % 6 < 5 && lit('HELLO'[Math.floor(a / 6)], a % 6, v));
  }
  if (n < text.length) return !(v >= 0 && v < 7 && at % 6 < 5 && lit(text[n], at % 6, v));
  const e = at - text.length * 6;
  return !(e > 3 && e < 31 && (((e - Math.abs(v - 3)) % 9) + 9) % 9 < 3 && v >= 0 && v < 7);
};
const drawing = (x, y) => drawn[y * 36 + x];
const picture = (i) =>
  now.alt
    ? drawing
    : i === NAME
      ? band
      : i === ROCKET
        ? (x, y) => y > 3 && print([state.board])(x, y - 4)
        : i === STAGE
          ? TALKS[talk < 0 ? Math.floor(time.value / 3.4) % 3 : talk % 3]
          : i === WRITER
            ? print([typed.at(-2) || '', typed.at(-1) || ''])
            : i === STUDIO
              ? face
              : drawing;

// what each tile should show, and one step on the way there
export function tiles(dt) {
  const i = Math.round(now.u),
    M = current().mos;
  if (!M) return 0;
  if (time.value - asked > 0.07 || asked > time.value || still) {
    asked = time.value;
    const f = picture(i);
    for (let j = 0; j < ALL; j++) want[j] = f(j % M.cols, Math.floor(j / M.cols), M) ? 1 : 0;
  }
  let moving = 0;
  for (let j = 0; j < ALL; j++) {
    const to = touched[j] > 0 ? 1 - want[j] : want[j],
      d = to - flip[j];
    if (touched[j] > 0) touched[j] -= dt;
    if (!d) continue;
    flip[j] = still ? to : flip[j] + clamp(d, -dt * 11, dt * 11);
    moving++;
  }
  return moving;
}
// lay every tile over as far as it has turned
export function turnTiles() {
  const i = Math.round(now.u),
    M = current().mos,
    q = [0, 0, 0, 1];
  if (!M || Math.abs(now.u - i) > 0.12) return;
  if (now.fall && i !== STUDIO) return;
  for (let j = 0; j < ALL; j++) {
    const b = M.id[j],
      v = flip[j];
    if (b == null || !v || now.held?.b === b) continue;
    const k = b * 4,
      h = (Math.PI * v) / 2,
      l = 0.55 * Math.sin(Math.PI * v);
    turnTo(Q, b, q);
    P[k] += 2 * (q[0] * q[1] - q[2] * q[3]) * l;
    P[k + 1] += (1 - 2 * (q[0] ** 2 + q[2] ** 2)) * l;
    P[k + 2] += 2 * (q[1] * q[2] + q[0] * q[3]) * l;
    Q.set(mulq(q, [Math.sin(h), 0, 0, Math.cos(h)]), k);
  }
}

/* the visitor's finger on them */
export const tileAt = (b) => {
  if (b < 0 || box.T[b] !== T11 || box.mine[b]) return -1;
  const M = current().mos;
  return M ? M.id.indexOf(b) : -1;
};
export const isDark = (j) => want[j];
export const brush = (j) => (touched[j] = 0.5);
export const onBoard = () => Math.round(now.u) === LAST || !!now.alt;
export const drawnAt = (j) => drawn[j];
// draws on the board, or turns a tile for a moment. Gives back what it drew
export function dab(j, on) {
  if (onBoard()) {
    if (!blank) {
      blank = true;
      drawn.fill(0);
      on = 1;
    }
    if (drawn[j] !== on) {
      drawn[j] = on;
      soon();
      sound.click(0.35);
    }
  } else if (touched[j] <= 0) {
    touched[j] = 1.4;
    sound.click(0.35);
  }
  return on;
}
