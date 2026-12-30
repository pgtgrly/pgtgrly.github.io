/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two who work here, built from the same blocks as the machine. The robot is a lump of orange type himself: his letter stands on his
// chest, the wrong way round like all the others, and there is a thumbscrew on his head. The dog is ivory, with teal ears and a brass tail.
//
//   botch(b, { x, y, z, size, face, … })       y is the floor under him, `face` which way he is turned: 0 at you, 1.2 to the right
//   fetch(b, { … })
import { cast } from '../words.js';
import { sign } from './solids.js';
import { PAINT } from './colours.js';

const TAU = Math.PI * 2;
const ORANGE = { tint: PAINT.orange, gloss: 0.62, wear: 0.42 },
  IVORY = { tint: PAINT.ivory, gloss: 0.5, wear: 0.16 },
  TEAL = { tint: PAINT.teal, gloss: 0.6, wear: 0.25 },
  STEEL = { tint: PAINT.steel, metal: 1, gloss: 0.7, wear: 0 },
  BRASS = { tint: PAINT.brass, metal: 0.9, gloss: 0.72, wear: 0 },
  DARK = { tint: PAINT.dark, gloss: 0.85, wear: 0 },
  LEAD = { tint: PAINT.lead, metal: 0.7, gloss: 0.4, wear: 0 },
  EYE = { tint: [1, 0.93, 0.76], gloss: 0.6, wear: 0, glow: 0.8 };
const letters = [cast.robot, cast.dog].map((name) => sign((name[0] ?? '').toUpperCase()));

const ball = (b, x, y, z, r, o) => b.block(x, y, z, r * 2, r * 2, r * 2, { ...o, r });
// a limb with one joint, that bends the way `out` says
function limb(b, a, c, out, r, o) {
  const m = [0, 1, 2].map((i) => (a[i] + c[i]) / 2 + out[i]);
  b.rod(...a, ...m, r, o);
  b.rod(...m, ...c, r, o);
  return m;
}

// `arms` are where his hands are, seen from the shoulder; `step` is how far he has walked; `look` is [to the side, up]
export function botch(
  b,
  {
    x,
    y,
    z = -26,
    size = 100,
    face = 0,
    lean = 0,
    step = null,
    arms,
    look = [0, 0],
    blink = 0,
    squash = 0,
    hold,
  },
) {
  const stride = (side) => {
    if (step === null) return [0, 0];
    const a = step * TAU + (side > 0 ? Math.PI : 0);
    return [Math.sin(a) * 13, Math.max(0, Math.cos(a)) * 9];
  };
  const bob = step === null ? 0 : Math.abs(Math.sin(step * TAU)) * 2.4;
  b.save();
  b.move(x, y, z);
  b.turn('y', -face);
  b.zoom(size / 100);
  for (const side of [-1, 1]) {
    const [ahead, up] = stride(side);
    limb(b, [side * 11, -25 - bob + squash * 8, 0], [side * 12, -7 - up, -ahead], [0, 0, -3], 3.6, STEEL);
    b.save();
    b.move(side * 12, -4.5 - up, -ahead - 4);
    b.turn('x', up * 0.03);
    b.block(0, 0, 0, 17, 9, 25, { ...LEAD, r: 4 });
    b.restore();
  }
  b.move(0, -bob + squash * 10, 0);
  b.turn('z', lean);
  b.block(0, -45, 0, 47, 42 - squash * 6, 34, { ...ORANGE, r: 10 });
  b.block(0, -27, 0, 49, 5.5, 36, { ...STEEL, r: 2.6 });
  // his letter, on its own piece of lead
  b.block(0, -46, -17, 27, 28, 7, { ...LEAD, letter: letters[0], r: 2.4, simple: true });
  for (const [i, side] of [-1, 1].entries()) {
    const from = [side * 25, -57, 0],
      by = arms?.[i] ?? [side * 7, 25, -5],
      to = [from[0] + by[0], from[1] + by[1], from[2] + by[2]];
    ball(b, ...from, 6, STEEL);
    limb(b, from, to, [side * 6, 3, 5], 3.1, STEEL);
    ball(b, ...to, 6.4, ORANGE);
  }
  hold?.(b);
  // the head
  b.move(0, -67, 0);
  b.turn('y', -look[0]);
  b.turn('x', look[1]);
  b.block(0, -17, 0, 54, 36, 40, { ...ORANGE, r: 12 });
  b.block(0, -16.5, -17, 44, 24, 9, { ...DARK, r: 4.4 });
  const open = 1 - 0.88 * blink;
  for (const side of [-1, 1]) {
    b.block(side * 10.5, -17, -22, 10.5, 12 * open, 4, { ...EYE, r: 2 });
    b.rod(side * 26, -16, 0, side * 31, -16, 0, 7, { ...STEEL, butt: true });
    b.rod(side * 30, -16, 0, side * 33.5, -16, 0, 4, { ...BRASS, butt: true });
  }
  b.rod(0, -34, 0, 0, -43, 0, 2.6, STEEL);
  b.block(0, -47, 0, 20, 11, 5.5, { ...BRASS, r: 2.7 });
  b.restore();
}

// `sit` from 0 to 1, `paws` the colour of what he has stepped in, `wag` how far his tail is out
export function fetch(
  b,
  {
    x,
    y,
    z = -26,
    size = 80,
    face = 0,
    step = null,
    look = [0, 0],
    blink = 0,
    sit = 0,
    wag = 0,
    paws,
    hold,
    up = 0,
  },
) {
  b.save();
  b.move(x, y - up, z);
  b.turn('y', -face);
  b.zoom(size / 80);
  const swing = (front, side) => {
    if (step === null) return [0, 0];
    const a = step * TAU + (front === side > 0 ? Math.PI : 0);
    return [Math.sin(a) * 11, Math.max(0, Math.cos(a)) * 8];
  };
  const bob = step === null ? 0 : Math.abs(Math.sin(step * TAU + 0.6)) * 2;
  const paw = paws ? { tint: paws, gloss: 0.95, wear: 0 } : IVORY;
  // he sits by letting his back down, so everything turns about the front feet
  const low = sit * 17;
  for (const front of [true, false])
    for (const side of [-1, 1]) {
      const [ahead, lift] = swing(front, side),
        at = front ? -15 : 23 - sit * 6;
      const hip = [side * 9.5, -25 - bob + (front ? 0 : low), at];
      limb(b, hip, [side * 10, -7 - lift, at - ahead], [0, 0, front ? 2 : -5], 3.4, STEEL);
      b.block(side * 10, -4.4 - lift, at - ahead - 3, 12.5, 9, 16, { ...paw, r: 4.4 });
    }
  b.save();
  b.move(0, -33 - bob, -15);
  b.turn('x', sit * 0.5);
  b.block(0, 0, 21, 30, 27, 60, { ...IVORY, r: 12 });
  b.block(0, -1, 22, 31, 28.4, 13, { ...TEAL, r: 11 });
  for (const side of [-1, 1]) {
    b.save();
    b.move(side * 14.4, 1, 3);
    b.turn('y', -side * -Math.PI * 0.5);
    b.block(0, 0, 0, 19, 20, 4.4, { ...LEAD, letter: letters[1], r: 1.8, simple: true });
    b.restore();
  }
  b.save();
  b.move(0, -8, 49);
  b.turn('y', wag);
  b.rod(0, 0, 0, 0, -15, 10, 2.7, BRASS);
  b.rod(0, -15, 10, 0, -28, 11, 2.5, BRASS);
  ball(b, 0, -29, 11, 4.4, TEAL);
  b.restore();
  b.restore();
  // the neck and the head
  b.rod(0, -36 - bob, -15, 0, -52 - bob, -24, 6.4, STEEL);
  b.block(0, -45 - bob, -20, 21, 6, 20, { ...TEAL, r: 3 });
  b.move(0, -55 - bob, -26);
  b.turn('y', -look[0]);
  b.turn('x', look[1]);
  b.block(0, -8, 0, 34, 29, 30, { ...IVORY, r: 11 });
  b.block(0, -2, -17, 20, 15, 19, { ...IVORY, r: 6.4 });
  b.block(0, -7.6, -26, 9.5, 6.6, 5, { ...DARK, r: 2.4 });
  for (const side of [-1, 1]) {
    const open = 1 - 0.85 * blink;
    b.block(side * 8.6, -13, -14.6, 6.4, 8.4 * open, 4, { ...DARK, r: 2 });
    b.block(side * 8 - 1.2, -14.8, -16.7, 2, 2 * open, 1, { ...EYE, r: 0.4 });
    b.save();
    b.move(side * 16, -19, 3);
    b.turn('z', side * (0.32 + 0.1 * wag));
    b.block(0, 9, 0, 7.5, 25, 15, { ...TEAL, r: 3.6 });
    b.restore();
  }
  hold?.(b);
  b.restore();
}
