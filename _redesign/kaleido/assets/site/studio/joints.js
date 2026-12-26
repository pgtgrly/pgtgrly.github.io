/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the two charms hang together. A part swings on a pin (`at`) in the part it belongs to, and its picture sits `off` that pin.
// One unit is half the height of a charm's body, y goes down, and both are drawn facing right.
//   [name, belongs to, at, off, picture, size]
export const BOTCH = [
  ['legL', null, [-0.3, 0.52], [0, 0.2], 'b-limb', 0.3],
  ['footL', 'legL', [0, 0.42], [-0.04, 0.24], 'b-foot', 0.36],
  ['legR', null, [0.3, 0.52], [0, 0.2], 'b-limb', 0.3],
  ['footR', 'legR', [0, 0.42], [0.04, 0.24], 'b-foot', 0.36],
  ['armL', null, [-0.5, -0.3], [0, 0.24], 'b-limb', 0.32],
  ['handL', 'armL', [0, 0.48], [0, 0.28], 'b-hand', 0.4],
  ['body', null, [0, 0], [0, 0], 'b-body', 0.82],
  ['stone', null, [0, -0.12], [0, 0], null, 0.33],
  ['head', null, [0, -0.6], [0, -0.66], 'b-head', 0.92],
  ['eyes', 'head', [0, -0.47], [0, 0], 'eyes', 0.34],
  ['armR', null, [0.5, -0.3], [0, 0.24], 'b-limb', 0.32],
  ['handR', 'armR', [0, 0.48], [0, 0.28], 'b-hand', 0.4],
];
export const FETCH = [
  ['tail', null, [-0.8, -0.2], [-0.24, -0.2], 'f-tail', 0.4],
  ['leg1', null, [-0.42, 0.26], [0, 0.26], 'f-leg', 0.36],
  ['leg2', null, [0.62, 0.24], [0, 0.26], 'f-leg', 0.36],
  ['body', null, [0, 0], [0, 0], 'f-body', 1],
  ['leg3', null, [-0.66, 0.24], [0, 0.26], 'f-leg', 0.36],
  ['leg4', null, [0.4, 0.28], [0, 0.26], 'f-leg', 0.36],
  ['collar', null, [0.72, -0.24], [0, 0], 'f-collar', 0.34],
  ['head', null, [0.74, -0.3], [0.22, -0.34], 'f-head', 0.78],
  ['eyes', 'head', [0.21, -0.4], [0, 0], 'eyes', 0.22],
  ['ear', 'head', [-0.16, -0.62], [-0.08, 0.26], 'f-ear', 0.36],
];
// the places that hold or are held, in the part they belong to
export const HAND = ['handR', [0, 0.6]];
export const MOUTH = ['head', [0.98, -0.02]];

/* what each does with its joints. t: seconds, c: the charm. An angle above nought swings the free end to the left */
const swing = (t, speed, by, late = 0) => Math.sin(t * speed - late) * by;
export const POSES = {
  robot: {
    float: (t) => ({
      armL: 0.75 + swing(t, 1.5, 0.3),
      handL: 0.3 + swing(t, 1.5, 0.35, 0.9),
      armR: -0.75 - swing(t, 1.5, 0.3),
      handR: -0.3 - swing(t, 1.5, 0.35, 0.9),
      legL: 0.14 + swing(t, 1.1, 0.16),
      legR: -0.14 + swing(t, 1.1, 0.16, 1.2),
      footL: swing(t, 1.1, 0.16, 0.7),
      footR: swing(t, 1.1, 0.16, 1.9),
      head: swing(t, 0.7, 0.07),
    }),
    wave: (t) => ({
      ...POSES.robot.float(t),
      armR: -2.35,
      handR: -0.3 + swing(t, 9, 0.55),
      head: 0.12,
      eyes: 'happy',
    }),
    reach: (t) => ({ ...POSES.robot.float(t), armR: -1.45, handR: -0.1, armL: 0.5, head: -0.08 }),
    look: (t) => ({
      ...POSES.robot.float(t),
      armR: -1.95,
      handR: -0.75 + swing(t, 2, 0.08),
      head: 0.14,
      eyes: 'happy',
    }),
    set: (t) => ({ ...POSES.robot.float(t), armR: -0.42, handR: 2.1, head: 0.2 }),
    cheer: (t) => ({
      ...POSES.robot.float(t),
      armR: -2.6 + swing(t, 7, 0.25),
      armL: 2.6 + swing(t, 7, 0.25),
      handL: 0,
      handR: 0,
      legL: 0.45,
      legR: -0.45,
      eyes: 'happy',
    }),
    brace: (t) => ({
      ...POSES.robot.float(t),
      armR: -2.2,
      handR: -1.75,
      armL: 2.2,
      handL: 1.75,
      legL: 0.05,
      legR: -0.05,
      head: swing(t, 30, 0.03),
      eyes: 'shut',
    }),
  },
  dog: {
    float: (t, c) => ({ ...POSES.dog.swim(t * 0.45, c), eyes: null }),
    swim: (t, c) => {
      const by = 0.32 + Math.min(0.4, c.speed * 0.005);
      return {
        leg1: swing(t, 9, by),
        leg2: swing(t, 9, by, 1.2),
        leg3: swing(t, 9, by, 3.1),
        leg4: swing(t, 9, by, 4.3),
        tail: swing(t, 13, 0.4),
        head: -0.06 + swing(t, 4.5, 0.05),
        ear: 0.2 + swing(t, 4.5, 0.2, 0.8) + Math.min(0.9, c.speed * 0.006),
      };
    },
    proud: (t, c) => ({
      ...POSES.dog.swim(t * 0.6, c),
      tail: swing(t, 22, 0.6),
      head: -0.3 + swing(t, 7, 0.05),
      eyes: 'happy',
    }),
    cower: (t, c) => ({
      ...POSES.dog.swim(t * 0.2, c),
      head: 0.55,
      ear: 0.9,
      tail: 0.9,
      leg2: -0.6,
      leg4: -0.7,
      eyes: 'shut',
    }),
  },
};
