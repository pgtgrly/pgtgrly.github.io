/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, as tin toys. Every part is a lump with a bone of its own, and `pose` hangs the bones into each other.
import { stand, times } from './clay.js';
import { sin, cos, max, mix } from './paintbox.js';

const ORANGE = ['#ff6a1f', { rough: 0.3, gloss: 1 }],
  PEACH = ['#ffb056', { rough: 0.35, gloss: 1 }],
  NIGHT = ['#0a1622', { rough: 0.12, gloss: 1 }],
  IVORY = ['#fff3dc', { rough: 0.35, gloss: 0.9 }],
  TEAL = ['#0c4a55', { rough: 0.35, gloss: 0.9 }],
  JOINT = ['#5a4a42', { rough: 0.4, metal: 0.8 }],
  EYE = ['#c9fff4', { rough: 0.5, glow: 0.75 }];

// One robot, 100 high with his feet at 0. Gives a function that poses him
export function botch({ c, bone, set, size }) {
  const b = Object.fromEntries(['body', 'head', 'eyes', 'wire', 'left', 'right', 'leftHand', 'rightHand', 'leftLeg', 'rightLeg'].map((n) => [n, bone()])); // prettier-ignore
  c.on(b.head);
  c.paint(...ORANGE).ball(31, 27, 27, 22);
  c.paint(...NIGHT).at([0, -1, 9], () => c.ball(25, 19.5, 20.5, 20));
  for (const s of [-1, 1]) {
    c.paint(...PEACH).at([s * 29, 0, 0], { turn: [0, 0, PI2] }, () => c.rod(10, 10, 16, 8));
    c.paint(...JOINT).at([s * 35, 0, 0], { turn: [0, 0, PI2] }, () => c.rod(5, 4, 12));
  }
  c.on(b.eyes).paint(...EYE);
  for (const s of [-1, 1]) c.at([s * 8.5, 0, 28], () => c.ball(4.3, 8.4, 2.4, 12));
  c.on(b.wire).paint(...JOINT);
  c.tube([[0, 0, 0], [0, 9, 0], [5, 15, 0], [3, 22, 0]], 1.3, 6); // prettier-ignore
  c.paint(...PEACH).at([3, 24, 0], () => c.ball(4, 4, 4, 10));
  c.on(b.body);
  c.paint(...ORANGE).lathe([[0, 0], [12, 0], [17, 4], [19, 14], [15, 26], [8, 30], [0, 30]], 20); // prettier-ignore
  c.paint(...PEACH).at([0, 14, 14], { turn: [-0.12, 0, 0] }, () => c.ball(9, 9, 6, 14));
  for (const [arm, hand] of [
    ['left', 'leftHand'],
    ['right', 'rightHand'],
  ]) {
    // prettier-ignore
    c.on(b[arm]);
    c.paint(...JOINT).ball(4.6, 4.6, 4.6, 10);
    c.tube([[0, 0, 0], [0, -9, 0], [0, -17, 0]], 2.7, 8); // prettier-ignore
    c.on(b[hand]).paint(...PEACH);
    c.tube([[0, 0, 0], [0, -8, 0], [0, -14, 0]], 3.4, 8); // prettier-ignore
    c.paint(...ORANGE).at([0, -17, 0], () => c.ball(6, 6, 5, 12));
  }
  for (const leg of ['leftLeg', 'rightLeg']) {
    c.on(b[leg]).paint(...JOINT);
    c.rod(3.4, 22, 8);
    c.paint(...ORANGE).at([0, -10, 3], () => c.box(13, 8, 19, 3));
  }
  c.on(0);

  // `at`: feet. crouch 0 to 1, lean and turn in radians, arms: how far each is lifted, look: [across, up]
  pose.bone = b.body;
  return pose;
  function pose({
    at,
    turn = 0,
    crouch = 0,
    lean = 0,
    arms = [0.3, 0.3],
    bend = [0.5, 0.5],
    out = [0.25, 0.25],
    look = [0, 0],
    blink = 0,
    big = 1,
    wag = 0,
    feet = [0, 0],
    hide,
  }) {
    if (hide) return Object.values(b).forEach((q) => set(q, null));
    const root = stand(at, { turn: [0, turn, 0], big: size * big });
    const hip = 20 - 9 * crouch;
    const body = times(
      root,
      stand([0, hip, 0], {
        turn: [lean, 0, 0],
        big: [1 + crouch * 0.12, 1 - crouch * 0.14, 1 + crouch * 0.12],
      }),
    );
    set(b.body, body);
    const head = times(
      body,
      stand([0, 50 - crouch * 4, 1], { turn: [-look[1] * 0.35 - lean * 0.6, look[0] * 0.55, wag * 0.12] }),
    );
    set(b.head, head);
    set(b.eyes, times(head, stand([look[0] * 4, look[1] * 3 - 1, 0], { big: [1, max(0.08, 1 - blink), 1] })));
    set(b.wire, times(head, stand([-9, 25, -2], { turn: [0, 0, 0.25 + wag * 0.5] })));
    [
      ['left', 'leftHand', -1],
      ['right', 'rightHand', 1],
    ].forEach(([arm, hand, s], i) => {
      // prettier-ignore
      const upper = times(body, stand([s * 17, 24, 2], { turn: [-arms[i], 0, s * out[i]] }));
      set(b[arm], upper);
      set(b[hand], times(upper, stand([0, -16, 0], { turn: [-bend[i], 0, 0] })));
    });
    [
      ['leftLeg', -1],
      ['rightLeg', 1],
    ].forEach(([leg, s], i) => {
      // prettier-ignore
      set(b[leg], times(root, stand([s * 8, 12 - crouch * 3 + feet[i], 0], { big: [1, 1 - crouch * 0.35, 1] })));
    });
  }
}

// His dog, 60 long and 50 high, looking to the right
export function fetch({ c, bone, set, size }) {
  const b = Object.fromEntries(
    ['body', 'head', 'eyes', 'ear', 'tail', 'a', 'b', 'c', 'd'].map((n) => [n, bone()]),
  );
  c.on(b.body);
  c.paint(...IVORY).at([0, 0, 0], () => c.ball(23, 12.5, 12.5, 18));
  c.paint(...TEAL).at([-6, 4, 0], () => c.ball(12, 10, 12.8, 14));
  c.paint(...ORANGE).at([18, 7, 0], { turn: [0, 0, -0.6] }, () => c.rod(9.6, 4.5, 16));
  c.on(b.head);
  c.paint(...IVORY).ball(17, 14.5, 15, 18);
  c.paint(...IVORY).at([14, -5, 0], () => c.ball(10, 7, 8, 14));
  c.paint(...NIGHT).at([22, -2.5, 0], () => c.ball(4, 3.4, 4.4, 10));
  // the small screen goes all the way round, for he runs to the left and to the right
  for (const s of [-1, 1]) c.paint(...NIGHT).at([3.5, 2, 6.5 * s], () => c.ball(11.5, 9, 9.6, 14));
  c.on(b.eyes).paint(...EYE);
  for (const s of [-1, 1]) {
    c.at([0, 0, 15.6 * s], () => c.ball(2.3, 4.6, 1.6, 10));
    c.at([8, 0, 15 * s], () => c.ball(2, 4.3, 1.6, 10));
  }
  c.on(b.ear).paint(...TEAL);
  c.at([0, -9, 0], () => c.ball(6.5, 11.5, 3.6, 12));
  c.on(b.tail).paint(...JOINT);
  c.tube([[0, 0, 0], [-6, 6, 0], [-5, 13, 0], [-11, 19, 0], [-9, 25, 0]], 1.5, 6); // prettier-ignore
  c.paint(...ORANGE).at([-9, 26, 0], () => c.ball(3, 3, 3, 8));
  for (const leg of ['a', 'b', 'c', 'd']) {
    c.on(b[leg]).paint(...(leg === 'a' || leg === 'c' ? IVORY : TEAL));
    c.at([0, -8, 0], () => c.rod(3.6, 17, 10, 4.6));
    c.at([1.5, -17, 0], () => c.ball(5.6, 3.6, 4.6, 10));
  }
  c.on(0);

  // `at`: under his belly. run: how far he has come in his stride, 0 to 1 for a whole one. matrix: where he stands, if not `at`
  pose.bone = b.body;
  return pose;
  function pose({
    at,
    on,
    turn = 0,
    tilt = 0,
    run = 0,
    pace = 0,
    sit = 0,
    howl = 0,
    wag = 0,
    blink = 0,
    big = 1,
    flap = 0,
    hide,
  }) {
    if (hide) return Object.values(b).forEach((q) => set(q, null));
    const a = run * 6.2832,
      hop = pace * (4 + 5 * sin(a * 2 + 0.6));
    const root = times(on ?? stand(at), stand([0, 0, 0], { turn: [0, turn, tilt], big: size * big }));
    const body = times(
      root,
      stand([-sit * 4, 24 - sit * 5 + hop, 0], { turn: [0, 0, sit * 0.75 + pace * 0.14 * sin(a * 2)] }),
    );
    set(b.body, body);
    const head = times(root, stand([mix(24, 11, sit), mix(41, 47, sit) + hop * 1.2, 1], { turn: [0, 0, howl * 0.95 + pace * 0.1 * sin(a * 2 + 1)] })); // prettier-ignore
    set(b.head, head);
    set(b.eyes, times(head, stand([1.5, 3, 0], { big: [1, max(0.1, 1 - blink), 1] })));
    set(b.ear, times(head, stand([-7, 9, 11], { turn: [0.15, 0, -flap * 1.2 - howl * 0.6 - pace * (0.7 + 0.5 * sin(a * 2 + 2))] }))); // prettier-ignore
    set(b.tail, times(body, stand([-21, 5, 0], { turn: [0, 0, sin(wag) * 0.5 - 0.1] })));
    [
      ['a', 13, 5, 0],
      ['b', 13, -5, 0.5],
      ['c', -13, 5, 0.55],
      ['d', -13, -5, 0.05],
    ].forEach(([leg, x, z, phase]) => {
      // prettier-ignore
      const swing = pace * 0.95 * sin(a + phase * 6.2832),
        lift = pace * max(0, cos(a + phase * 6.2832)) * 5;
      const back = x < 0 ? sit : 0;
      set(b[leg], times(root, stand([x + back * 5, 20 - back * 13 + lift + hop * 0.5, z], { turn: [0, 0, swing + back * 1.35] }))); // prettier-ignore
    });
  }
}
const PI2 = Math.PI / 2;
