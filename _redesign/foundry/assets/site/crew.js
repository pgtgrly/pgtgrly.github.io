/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, dressed for the foundry: he in enamel that has seen some heat, with a leather apron and a visor pushed up,
// the dog with goggles. Every part is a lump with a bone of its own, and `pose` hangs the bones into each other.
import { aim, clay, stand, times } from './clay.js';
import { cos, max, min, mix, sin, TAU } from './paintbox.js';

const PI2 = Math.PI / 2;
const ORANGE = ['#ff6d1c', { rough: 0.38, dirt: 0.55 }],
  HIDE = ['#8a5a34', { rough: 0.9, dirt: 0.8 }],
  GLOVE = ['#d9a45c', { rough: 0.9, dirt: 0.7 }],
  NIGHT = ['#10141c', { rough: 0.12, metal: 0.4, dirt: 0.1 }],
  IRON = ['#6b7078', { rough: 0.4, metal: 0.8, dirt: 0.6 }],
  IVORY = ['#fff2dc', { rough: 0.42, dirt: 0.4 }],
  TEAL = ['#17818a', { rough: 0.4, dirt: 0.4 }],
  AMBER = ['#ffb03a', { rough: 0.1, metal: 0.2, dirt: 0, shine: 0.05 }],
  EYE = ['#d4fff6', { rough: 0.5, shine: 0.62, dirt: 0 }];
const GONE = [0, 0, 0, 0, 0, 0, 0, -1e5, 0, 0, 0, 0];

export function crew(solid) {
  const c = clay(),
    bones = solid.bones();
  let n = 1;
  const names = (list) => Object.fromEntries(list.split(' ').map((q) => [q, n++]));
  const set = (i, m) => bones.set(m ?? GONE, i * 12);

  /* ---- Botch, 100 high ---- */
  const b = names('body head eyes wire visor left right leftHand rightHand leftLeg rightLeg rod mallet');
  c.on(b.head).paint(...ORANGE);
  c.ball(30, 26, 26, 24);
  c.paint(...NIGHT).at([0, -2, 9], () => c.ball(25, 18.5, 20, 22));
  for (const s of [-1, 1]) {
    c.paint(...GLOVE).at([s * 28, 0, 0], { turn: [0, 0, PI2] }, () => c.rod(10, 9, 16, 8.5));
    c.paint(...IRON).at([s * 33, 0, 0], { turn: [0, 0, PI2] }, () => c.rod(6, 4, 12));
  }
  c.on(b.eyes).paint(...EYE);
  for (const s of [-1, 1]) c.at([s * 8.5, -1, 27.4], () => c.ball(4.4, 8.2, 2.4, 14));
  c.on(b.wire).paint(...IRON);
  c.tube([[0, 0, 0], [0, 8, 0], [4, 14, 0], [2, 20, 0]], 1.3, 6); // prettier-ignore
  c.paint(...AMBER).at([2, 22, 0], () => c.ball(3.8, 3.8, 3.8, 10));
  // the visor turns about his ears
  c.on(b.visor).paint(...IRON);
  c.at([0, 0, 30], () => c.box(50, 29, 4, 1.8));
  for (const s of [-1, 1]) c.at([s * 28, 0, 15], () => c.box(4, 9, 32, 1.5));
  c.paint(...AMBER).at([0, 1, 32.4], () => c.box(32, 11, 1.6, 0.7));
  c.on(b.body).paint(...ORANGE);
  c.lathe([[0, 0], [12, 0], [17.5, 4], [19.5, 14], [15.5, 26], [8, 30], [0, 30]], 22); // prettier-ignore
  c.paint(...HIDE).at([0, 11, 13.5], { turn: [-0.05, 0, 0] }, () => c.box(27, 30, 12, 5));
  c.at([0, 13, 0], () => c.rod(19.6, 3.4, 22));
  c.paint(...IRON).at([0, 21, 20.4], () => c.ball(2.4, 2.4, 1.6, 8));
  for (const [arm, hand] of [
    ['left', 'leftHand'],
    ['right', 'rightHand'],
  ]) {
    c.on(b[arm])
      .paint(...IRON)
      .ball(5, 5, 5, 12);
    c.tube([[0, 0, 0], [0, -9, 0], [0, -17, 0]], 3, 8); // prettier-ignore
    c.on(b[hand]).paint(...GLOVE);
    c.at([0, -7, 0], () => c.rod(5.4, 14, 12, 4.2));
    c.at([0, -17, 0], () => c.ball(6.8, 7, 6, 12));
  }
  for (const leg of ['leftLeg', 'rightLeg']) {
    c.on(b[leg]).paint(...IRON);
    c.rod(3.8, 22, 10);
    c.paint(...HIDE).at([0, -10, 3.5], () => c.box(14, 9, 21, 3.4));
  }
  // what he holds: a long rod, or a mallet
  c.on(b.rod).paint(...IRON);
  c.at([0, 26, 0], () => c.rod(1.9, 120, 8));
  c.on(b.mallet).paint(...HIDE);
  c.at([0, 20, 0], () => c.rod(2.2, 52, 8));
  c.paint(...IRON).at([0, 46, 0], { turn: [0, 0, PI2] }, () => c.rod(8.5, 27, 14));

  /* ---- Fetch, 60 long and 50 high, looking to the right ---- */
  const f = names('trunk skull look ear tail a b c d');
  c.on(f.trunk).paint(...IVORY);
  c.ball(23, 12.5, 12.5, 20);
  c.paint(...TEAL).at([-6, 4, 0], () => c.ball(12, 10, 12.8, 16));
  c.paint(...ORANGE).at([18, 7, 0], { turn: [0, 0, -0.6] }, () => c.rod(9.6, 4.5, 16));
  c.on(f.skull).paint(...IVORY);
  c.ball(17, 14.5, 15, 20);
  c.at([14, -5, 0], () => c.ball(10, 7, 8, 14));
  c.paint(...NIGHT).at([22.5, -2.5, 0], () => c.ball(4, 3.4, 4.4, 10));
  for (const s of [-1, 1]) c.at([3.5, 2, 6.5 * s], () => c.ball(11.5, 9, 9.6, 16));
  c.paint(...HIDE).at([-1, 9, 0], { turn: [0, 0, 0.35] }, () => c.rod(13.4, 3, 20));
  for (const s of [-1, 1]) {
    c.paint(...IRON).at([8, 14, 5.6 * s], { turn: [0, 0, -0.9] }, () => c.rod(5.2, 5, 14));
    c.paint(...AMBER).at([9.6, 15.4, 5.6 * s], { turn: [0, 0, -0.9] }, () => c.rod(4, 3.6, 14));
  }
  c.on(f.look).paint(...EYE);
  for (const s of [-1, 1]) {
    c.at([0, 0, 15.6 * s], () => c.ball(2.3, 4.6, 1.6, 10));
    c.at([8, 0, 15 * s], () => c.ball(2, 4.3, 1.6, 10));
  }
  c.on(f.ear).paint(...TEAL);
  c.at([0, -9, 0], () => c.ball(6.5, 11.5, 3.6, 12));
  c.on(f.tail).paint(...IRON);
  c.tube([[0, 0, 0], [-6, 6, 0], [-5, 13, 0], [-11, 19, 0], [-9, 25, 0]], 1.6, 6); // prettier-ignore
  c.paint(...ORANGE).at([-9, 26, 0], () => c.ball(3.2, 3.2, 3.2, 8));
  for (const leg of ['a', 'b', 'c', 'd']) {
    c.on(f[leg]).paint(...(leg === 'a' || leg === 'c' ? IVORY : TEAL));
    c.at([0, -8, 0], () => c.rod(3.6, 17, 10, 4.6));
    c.at([1.5, -17, 0], () => c.ball(5.6, 3.6, 4.6, 10));
  }

  const lump = solid.lump(c, { bones, from: -1e6, to: 1e9 });
  return {
    lump,
    hide() {
      for (const i of [...Object.values(b), ...Object.values(f)]) set(i, null);
    },
    // `at`: his feet. arms: how far each is lifted forward (radians), out: to the side, bend: his elbows, look: [across, up],
    // visor: 1 is up. hold: 'rod' or 'mallet', along `aims`. hand: a place that his right hand takes hold of
    botch({
      at,
      turn = 0,
      tilt = 0,
      crouch = 0,
      lean = 0,
      arms = [0.2, 0.2],
      bend = [0.4, 0.4],
      out = [0.25, 0.25],
      look = [0, 0],
      blink = 0,
      big = 1,
      wag = 0,
      feet = [0, 0],
      visor = 1,
      hold,
      aims,
    }) {
      // prettier-ignore
      const root = stand(at, { turn: [0, turn, tilt], big }),
        hip = 20 - 9 * crouch;
      const body = times(root, stand([0, hip, 0], { turn: [lean, 0, 0], big: [1 + crouch * 0.12, 1 - crouch * 0.14, 1 + crouch * 0.12] })); // prettier-ignore
      set(b.body, body);
      const head = times(body, stand([0, 50 - crouch * 4, 1], { turn: [-look[1] * 0.4 - lean * 0.6, look[0] * 0.75, wag * 0.12] })); // prettier-ignore
      set(b.head, head);
      set(
        b.eyes,
        times(head, stand([look[0] * 3, look[1] * 3 - 1, 0], { big: [1, max(0.08, 1 - blink), 1] })),
      );
      set(b.wire, times(head, stand([-9, 24, -4], { turn: [0, 0, 0.25 + wag * 0.5] })));
      set(b.visor, times(head, stand([0, 1, 0], { turn: [-visor * 0.98, 0, 0], big: 1 })));
      let held;
      ['left', 'right'].forEach((arm, i) => {
        const s = i ? 1 : -1,
          upper = times(body, stand([s * 17, 24, 2], { turn: [-arms[i], 0, s * out[i]] })),
          hand = times(upper, stand([0, -16, 0], { turn: [-bend[i], 0, 0] }));
        set(b[arm], upper);
        set(b[arm + 'Hand'], hand);
        if (i) held = [3, 7, 11].map((k) => hand[k] - 17 * hand[k - 2]);
      });
      ['leftLeg', 'rightLeg'].forEach(
        (leg, i) =>
        set(b[leg], times(root, stand([(i ? 8 : -8), 12 - crouch * 3 + feet[i], 0], { big: [1, 1 - crouch * 0.35, 1] }))), // prettier-ignore
      );
      for (const q of ['rod', 'mallet']) set(b[q], hold === q ? aim(held, aims ?? [0, 1, 0], big) : null);
      return held;
    },
    // `at`: under his belly. run: how far he has come in his stride, 0 to 1 for a whole one
    fetch({
      at,
      turn = 0,
      tilt = 0,
      run = 0,
      pace = 0,
      sit = 0,
      howl = 0,
      nod = 0,
      wag = 0,
      blink = 0,
      big = 1,
      flap = 0,
      hop = 0,
    }) {
      // prettier-ignore
      const a = run * TAU,
        up = hop + pace * (4 + 5 * sin(a * 2 + 0.6));
      const root = stand(at, { turn: [0, turn, tilt], big });
      const body = times(root, stand([-sit * 4, 24 - sit * 5 + up, 0], { turn: [0, 0, sit * 0.75 + pace * 0.14 * sin(a * 2)] })); // prettier-ignore
      set(f.trunk, body);
      const head = times(root, stand([mix(24, 11, sit), mix(41, 47, sit) + up * 1.2 - nod * 6, 1], { turn: [0, 0, howl * 0.95 - nod * 0.3 + pace * 0.1 * sin(a * 2 + 1)] })); // prettier-ignore
      set(f.skull, head);
      set(f.look, times(head, stand([1.5, 3, 0], { big: [1, max(0.1, 1 - blink), 1] })));
      set(f.ear, times(head, stand([-7, 9, 11], { turn: [0.15, 0, -flap * 1.2 - howl * 0.6 - pace * (0.7 + 0.5 * sin(a * 2 + 2))] }))); // prettier-ignore
      set(f.tail, times(body, stand([-21, 5, 0], { turn: [0, 0, sin(wag) * 0.5 - 0.1] })));
      for (const [leg, x, z, phase] of [
        ['a', 13, 5, 0],
        ['b', 13, -5, 0.5],
        ['c', -13, 5, 0.55],
        ['d', -13, -5, 0.05],
      ]) {
        // prettier-ignore
        const swing = pace * 0.95 * sin(a + phase * TAU) + min(1, hop / 26) * (x > 0 ? 0.7 : -0.7),
          lift = pace * max(0, cos(a + phase * TAU)) * 5,
          back = x < 0 ? sit : 0;
        set(f[leg], times(root, stand([x + back * 5, 20 - back * 13 + lift + up * 0.5 + hop * 0.5, z], { turn: [0, 0, swing + back * 1.35] }))); // prettier-ignore
      }
    },
  };
}
