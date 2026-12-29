/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brass stick clamps a line of movable type beneath the block. A sliding tray changes the relief.
import { spelling } from './words.js';
import { random, clip, ease, mix, sin, PI, max, min } from './paintbox.js';
import { pair, paperweight } from './apprentices.js';
import { blockFace } from './casting.js';
import { mechanisms } from './escapements.js';
import {
  impression,
  screw,
  nut,
  seat,
  rod,
  block,
  ticks,
  scratch,
  foam,
  gold,
  nickel,
  red,
  green,
  black,
} from './iron.js';

function frame() {
  return impression(
    800,
    568,
    (c) => {
      c.translate(400, 277);
      seat(c, -369, -214, 738, 473, 22, '#47745e', '#172e23', 11);
      seat(c, -349, -186, 698, 407, 16, '#0e2920', '#10211b', 8);
      block(c, -353, -194, 706, 423, 18, null, '#c09c51', 1.25);
      for (const side of [-1, 1]) {
        const x = side * 339;
        for (const y of [-177, -79, 133, 207]) screw(c, x, y, 7, (side * y) / 51, gold);
        rod(c, x - 11, -156, 22, 241, black, true);
        rod(c, x - 9, -146, 18, 223, nickel, true);
        rod(c, x - 11, 66, 22, 21, gold);
      }
      seat(c, -199, -263, 398, 409, 16, '#515d4a', '#0b2820', 9);
      for (const d of [-1, 1]) {
        const x = 181 * d;
        rod(c, x - 9, -242, 18, 322, nickel, true);
        screw(c, x, -248, 7, d * 0.57);
        screw(c, x, 74, 7, d * 0.83);
      }
      block(c, -171, -249, 342, 363, 12, '#080e0b', '#807049', 2.8);
      for (let i = 0; i < 20; i++) rod(c, -168, -224 + i * 16, 336, 13, green);
      scratch(c, -338, -174, 658, 407, 932, 132);
      foam(c, random(411), -345, -187, 690, 392);
      seat(c, -334, 136, 668, 137, 13, '#795438', '#302a20', 7);
      rod(c, -311, 151, 622, 92, black);
      rod(c, -309, 251, 618, 15, gold);
      ticks(c, -299, 251, 100, 6, '#4b2e11');
      for (const x of [-322, 322]) for (const y of [149, 252]) screw(c, x, y, 7.6, x * 0.1 + y * 0.12);
    },
    1.1,
  );
}
function stick(c, text, piece, lock, wave) {
  const step = min(74, 527 / text.length);
  const half = text.length * step * 0.5;
  const r = half + (1 - lock) * (273 - half);
  for (let i = 0; i < text.length; i++) {
    const x = (i - (text.length - 1) * 0.5) * step;
    const jump = wave * (0.26 + 0.74 * sin(i * 4.2));
    piece(c, text[i], x, 202 - 14 * jump, step, 101);
  }
  for (let i = 0; i < 2; i++) {
    c.save();
    c.scale(i ? 1 : -1, 1);
    const width = 303 - r;
    rod(c, r, 166, width, 65, gold, true);
    rod(c, r + 17, 173, max(0, width - 25), 51, black);
    ticks(c, r + 7, 161, max(0, Math.floor((width - 11) / 4.72)), 4.72, '#c1a466');
    nut(c, min(r + 28, 294), 199, 10, nickel, 0.5);
    c.restore();
  }
}
export function foundry(wheel, cases) {
  const board = frame(),
    crew = pair(),
    stamp = blockFace(),
    drive = mechanisms(wheel),
    { piece } = cases();
  let at = -8,
    switched = -8,
    dir = 1,
    closed = false,
    previous = 0,
    printing = false,
    penguin,
    typed,
    last;
  const lever = document.querySelector('[data-lock]');
  const coating = (s) => (s.calm ? +closed : mix(previous, +closed, ease((s.t - at) / 0.53)));
  function clamp(s) {
    previous = coating(s);
    at = s.t;
    closed = !closed;
    printing = true;
    lever?.setAttribute('aria-pressed', String(closed));
  }
  function change(s, d) {
    at = switched = s.t;
    dir = d;
    closed = printing = false;
    previous = 0;
    lever?.setAttribute('aria-pressed', 'false');
  }
  function draw(s) {
    const { c, app } = s;
    if (!typed || app !== last) {
      typed = spelling(app);
      last = app;
    }
    const t = s.calm ? 0 : s.t;
    const impact = s.calm ? 0 : sin(PI * clip((t - at) / 0.62));
    const swap = s.calm ? 0 : 1 - ease((t - switched) / 0.47);
    const ink = coating(s);
    const travel = dir * swap * 72,
      roll = impact * 0.8 + t * 0.18;
    c.drawImage(board, -400, -277, 800, 568);
    for (const d of [-1, 1]) {
      wheel(c, 0, d * 269, -112, 91, roll * d);
      wheel(c, 1, d * 309, 12, 51, -1.7 * roll * d);
    }
    c.save();
    c.beginPath();
    c.roundRect(-172, -249, 344, 354, 9);
    c.clip();
    c.translate(0, -80 + travel + impact * 4);
    c.scale(1 - 0.045 * swap, 1 - 0.12 * swap);
    stamp(c, app, ink);
    c.restore();
    const action = app?.motion;
    const spin = t * 0.6 + roll + (action === 'orbit' ? 0.9 * swap : 0);
    for (const d of [-1, 1]) {
      nut(c, d * 182 + 3, -86 + travel, 13, gold, spin);
    }
    if (printing && impact > 0.04) {
      const y = -243 + 325 * ink;
      rod(c, -176, y - 10, 352, 20, red);
      rod(c, -161, y - 7, 322, 12, black);
      for (const d of [-1, 1]) screw(c, d * 169, y, 8, spin);
    }
    crew(c, t, impact, swap * 0.82 + impact * 0.63);
    const text = closed ? typed.after : typed.before;
    if (text) {
      if (app.guest === 'fizz' && ink > 0.05) {
        const cameo = (penguin ??= paperweight());
        const rise = ease((ink - 0.05) / 0.91);
        c.drawImage(cameo, -55, 153 - rise * 88, 110, rise * 88);
      }
      stick(c, text, piece, 1 - impact * 0.21, impact);
    } else drive(c, action, t, impact, ink);
    rod(c, -305, 239, 610, 10, nickel);
  }
  return { draw, tap: clamp, change };
}
