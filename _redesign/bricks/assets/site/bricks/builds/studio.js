/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: Botch as tall as a house, with a mug in one hand and his build in the other, and what the app being shown has to spell or to show at his feet.
// `wrong` is how it all goes back together after the bang: his own work, with his head on upside down.
import { rng } from '../../kit/shape.js';
import {
  B11,
  BLACK,
  BLUE,
  BROWN,
  BULB,
  GREEN,
  H,
  IVORY,
  KIND,
  LIME,
  PINK,
  R11,
  RED,
  TAN,
  WHITE,
  YELLOW,
  fill,
  rbox,
} from '../pieces.js';
import { antenna, bigBotch, fizz } from '../crew.js';
import { gift, face } from './gifts.js';
import { block } from '../dots.js';

export const CX = -13; // where he stands
const BOMB = [CX + 33, 23];

export default function studio(o, { app, wrong = false }) {
  const odd = wrong ? rng(99) : null,
    { head, arm } = bigBotch(o, CX, { wrong });
  o.head = head;
  if (app?.picture) {
    gift(o, arm, BOMB, app.picture.motion, wrong);
    antenna(o, CX - 5, 37.2, -1, head);
    if (wrong) star(o, [CX, 37.2, 0], [CX + 1.5, 44, 1.5], 0, true);
  } else {
    bomb(o, arm, wrong, odd);
    // the wrong way round, the wire from his head is on the bomb, and the star that was on the bomb is on him
    const crown = [CX, 37.2, -1];
    if (wrong) {
      antenna(o, BOMB[0], BOMB[1] + 6.4, 0, arm);
      star(o, [CX, 37.2, 0], [CX + 1.5, 44, 1.5], 0, true);
    } else {
      antenna(o, crown[0] - 5, crown[1], crown[2], head);
      star(o, [BOMB[0] + 3, BOMB[1] + 6, 0], [BOMB[0] + 6.6, BOMB[1] + 14.6, 1.5], arm, false);
    }
  }
  const end = app?.word ? tiles(o, app, wrong) : app?.picture ? sign(o, app.picture) : CX - 10;
  if (app?.fizz) o.fizz = fizz(o, Math.max(end + 3, -4), 13, { wrong });
  o.box = [-36, 34, 0, 46, -6, 14];
}

function bomb(o, arm, wrong, odd) {
  const [bx, by] = BOMB,
    slip = () => (odd && odd() < 0.16 ? [BLUE, LIME, PINK, YELLOW, GREEN][Math.floor(odd() * 5)] : BLACK);
  fill(
    o,
    [bx - 8, bx + 8],
    [12, 28],
    [-8, 8],
    (x, y, z) => {
      const X = x - bx,
        Y = y - by;
      // rebuilt, it has corners
      if (wrong ? Math.max(Math.abs(X), Math.abs(Y) * 1.02, Math.abs(z)) > 6 : Math.hypot(X, Y, z) > 7.4)
        return 0;
      if (z > 3 && !wrong && X < -1.6 && X > -4.6 && Y > 1 && Y < 5) return IVORY;
      return slip();
    },
    { g: arm, seed: 2 },
  );
  if (!wrong)
    fill(o, [bx - 1, bx + 5], [25, 28], [-3, 3], (x, y, z) => (Math.hypot(x - bx - 2, z) < 2.6 ? BLACK : 0), {
      g: arm,
      seed: 3,
      base: -0.4,
    });
}
// the cord with its star, which spins faster and faster once it is lit
function star(o, f0, at, g, wrong) {
  const mid = [f0[0] + (at[0] - f0[0]) * 0.1, f0[1] + (at[1] - f0[1]) * 0.75];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9,
      u = 1 - t;
    o.lay(
      R11,
      i % 2 ? TAN : BROWN,
      [
        u * u * f0[0] + 2 * u * t * mid[0] + t * t * at[0],
        u * u * f0[1] + 2 * u * t * mid[1] + t * t * at[1],
        f0[2] + (at[2] - 1 - f0[2]) * t,
      ],
      [0, 0, 0, 1],
      g,
    );
  }
  const sg = o.group(
    at,
    (t, s, k) => {
      k.rz = wrong ? Math.sin(t) * 0.1 : t * (1 + s.lit * 9);
      k.y = s.lit * 0.1 * Math.sin(t * 40);
    },
    g,
  );
  for (let i = 0; i < 6; i++)
    for (let k = 1; k <= 3; k++) {
      const q = (i * Math.PI) / 3 + 0.26;
      o.lay(
        B11,
        wrong ? [RED, YELLOW, GREEN, BLUE, PINK, LIME][i] : IVORY,
        [at[0] + Math.cos(q) * k * 1.12, at[1] + Math.sin(q) * k * 1.12, at[2]],
        [0, 0, Math.sin(q / 2), Math.cos(q / 2)],
        sg,
      );
    }
  o.lay(R11, BULB, [at[0], at[1], at[2] + 0.6], [0, 0, 0, 1], sg, KIND.bulb);
}
// the letters an app spells, one block each, standing at his feet. Gives back how far to the right they reach
function tiles(o, app, wrong) {
  const text = [...(wrong ? app.word[1] : app.word[0])],
    n = text.length,
    slim = app.word[1].length > 6, // a long word goes without the rim
    w = slim ? 5 : 7,
    h = 7,
    x0 = -35;
  o.letters = [];
  text.forEach((l, i) => {
    const x = x0 + i * (w + 1),
      gold = i % 3 === 1,
      down = wrong && i === Math.min(2, n - 1), // his little mistake
      g = o.group([x + w / 2, (h * H) / 2, 14], (t, s, k) => {
        k.y = Math.max(0, Math.sin(t * 2.2 - i * 0.7)) ** 6 * 0.9 + s.jump * 2;
        k.rz = Math.sin(t * 2.2 - i * 0.7) * 0.02 + (down ? Math.PI : 0);
      });
    o.letters.push(g);
    fill(
      o,
      [x, x + w],
      [0, h],
      [12, 15],
      (X, y, z) => {
        const a = X - x;
        if (rbox(a, y, 0, 0, w, h * H, 1.4) > 0) return 0;
        const i = Math.floor(a - (w - 5) / 2),
          j = Math.floor(y / H) - 1;
        return z > 14 && i >= 0 && i < 5 && j >= 0 && j < 5 && block(l, i, j) ? BLUE : gold ? YELLOW : WHITE;
      },
      { g, seed: 50 + i },
    );
  });
  return x0 + n * (w + 1);
}
// for an app without letters: its own picture, in relief, on a sign that stands in front of him
function sign(o, { cols, rows, on, motion }) {
  const x0 = CX - cols / 2,
    g = o.group([CX, 0, 13], (t, s, k) => (k.rz = Math.sin(t * 1.4) * 0.012));
  fill(
    o,
    [x0, x0 + cols],
    [0, rows],
    [12, 15],
    (x, y, z, l) => {
      const i = Math.floor(x - x0),
        j = rows - 1 - l;
      if (rbox(x - x0, y, 0, 0, cols, rows * H, 2) > 0) return 0;
      return on[j * cols + i]
        ? face(motion)
        : z < 14
          ? i === 0 || i === cols - 1 || !j || j === rows - 1
            ? YELLOW
            : IVORY
          : 0;
    },
    { g, seed: 58 },
  );
  return x0 + cols;
}
