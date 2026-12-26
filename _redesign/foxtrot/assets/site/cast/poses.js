/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch does when he is not just walking or waiting. Every pose grows out of the beat (steps.js), so nobody ever stands still.
import { wait, wrap } from './steps.js';

const at = (b) => Math.floor(wrap(b) * 4);

// holds on to something with one hand; the other waves now and then. grip: [x, y, turn, kind] in the picture, side: which hand
export const holding = (b, grip, side, { look = [0, 0], turn = 0, wave = false } = {}) => {
  const w = wait(b, 0.5, { up: 0.33 }),
    up = [0.24, 0.2, 0.3, 0.27][at(b)];
  w.hands[1 - side] = wave
    ? [side ? -0.42 : 0.42, up, side ? -2.1 + up * 2 : -1.4 + up * 2, 'open']
    : [side ? -0.15 : 0.15, -0.24, side ? -0.3 : 3.4, 'fist'];
  w.grip = side ? [null, grip] : [grip, null];
  return { ...w, look, turn };
};

// a flat hand on his chin: he is thinking. The arm folds, and a folded garden hose kinks
export const thinking = (b, { turn = 0.35, look = [0.5, -0.3] } = {}) => ({
  ...wait(b, 0.5, { up: 0.33 }),
  hands: [
    [-0.1, -0.2, 0.2, 'fist'],
    [-0.03, 0.13, -2.75, 'flat'],
  ],
  elbow: [
    [-0.7, 0.4],
    [1.2, 0.5],
  ],
  turn,
  look,
  mouth: 'worry',
  press: 0.6,
});

// the nozzle is his own hand. charge: 0 to 1, how much is held back; aim: where to, in radians
export const squirting = (b, aim, charge, on, side = 1) => {
  const w = wait(b, 0.5, { up: 0.31, wide: 0.24 }),
    c = Math.cos(aim),
    s = Math.sin(aim),
    far = on ? 0.62 : 0.2 - 0.05 * charge,
    back = on ? -0.07 : 0.06 * charge;
  w.hands[side] = [c * far, -s * far, aim, 'point'];
  w.hands[1 - side] = on ? [c * 0.36, -s * 0.36 - 0.1, aim, 'flat'] : [side ? -0.2 : 0.2, -0.16, 1.6, 'fist'];
  return {
    ...w,
    lean: Math.sign(c) * back,
    squash: w.squash * (on ? 1.02 : 1 - 0.1 * charge),
    elbow: side
      ? [
          [-0.5, 0.5],
          [0.2, 1.1],
        ]
      : [
          [-0.2, 1.1],
          [0.5, 0.5],
        ],
    turn: 0.7 * Math.sign(c),
    look: [0.6 * Math.sign(c), Math.sin(aim)],
    press: on ? 0.1 : 0.4 + 0.6 * charge,
    mouth: on ? 'smile' : charge > 0.5 ? 'oh' : 'smile',
  };
};

// round and round. a: how far the crank has gone, radians; hub: where it is, r: how long its arm is
export const cranking = (b, a, hub, r, { turn = 0.8, side = 1 } = {}) => {
  const w = wait(b, 0.5, { up: 0.3, wide: 0.2 }),
    x = Math.cos(a),
    y = Math.sin(a);
  w.grip = [];
  w.grip[side] = [hub[0] + x * r, hub[1] + y * r, side ? 0.2 : 2.9, 'fist'];
  w.hands[1 - side] = [side ? -0.16 : 0.16, -0.22, side ? -0.2 : 3.3, 'fist'];
  return {
    ...w,
    up: 0.3 + 0.03 * y,
    lean: 0.1 * x * Math.sign(turn),
    bend: 0.08 * y,
    squash: 1 - 0.06 * y,
    turn,
    look: [0.4 * Math.sign(turn), 0.5 * y],
    press: 0.6,
    mouth: y > 0.3 ? 'worry' : 'smile',
  };
};

// both arms up under something that is falling. load: 0 to 1, what he has just caught
export const catching = (b, load, { turn = -0.3 } = {}) => {
  const w = wait(b, 0.5, { up: 0.34 - 0.12 * load, wide: 0.2 });
  return {
    ...w,
    squash: w.squash * (1 - 0.2 * load),
    hands: [
      [-0.2, -0.02 - 0.12 * load, -1.2, 'flat'],
      [0.2, -0.02 - 0.12 * load, -1.9, 'flat'],
    ],
    turn,
    look: [0.4 * Math.sign(turn), load ? 0.4 : -0.7],
    mouth: load ? 'oh' : 'smile',
    open: load > 0.6 ? 0.1 : 1,
  };
};

export const cheering = (b, me = 0.5) => {
  const w = wait(b, me, { up: 0.36, wide: 0.17 }),
    up = [0.5, 0.42, 0.6, 0.56][at(b)];
  return {
    ...w,
    hands: [
      [-0.3, up, -2, 'open'],
      [0.3, up, -1.1, 'open'],
    ],
    happy: 1,
    mouth: 'sing',
    turn: 0,
    look: [0, 0],
  };
};

// beats time for the others
export const leading = (b, { turn = 0.5 } = {}) => {
  const w = wait(b, 0.5, { up: 0.34 }),
    a = [
      [0.34, 0.12],
      [0.16, 0.36],
      [0.46, 0.4],
      [0.5, 0.26],
    ][at(b)],
    k = Math.floor(b) % 2 ? 1 : 0.86;
  return {
    ...w,
    hands: [
      [-a[0] * k, a[1] * k, -2.3, 'flat'],
      [a[0], a[1], -0.8, 'point'],
    ],
    turn,
    look: [0.5, -0.2],
    mouth: 'smile',
  };
};
