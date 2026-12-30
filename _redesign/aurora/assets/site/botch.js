/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, a robot of one metre: a big round head that is mostly a dark screen, two tall pale eyes, one bent antenna. For the
// winter he has a scarf and mittens. What he does with his hands comes from outside: two places to hold on to.
import { forms } from './forms.js';
import { carry, joint, place } from './rig.js';
import { GLASS, LOOK, ORANGE } from './dog.js';

const WOOL = [0.06, 0.34, 0.36],
  WOOL2 = [0.9, 0.86, 0.74],
  TIN = [0.12, 0.14, 0.17];
const SIDE = [0, 0, 1];
const UPPER = 0.17,
  LOWER = 0.17;
export const BOTCH_PARTS = 12;
// he looks along x, like the others. 0 body, 1 head, 2 and 3 right arm, 4 and 5 left arm, 6 antenna, 7 and 8 feet, 9 scarf,
// 10 and 11 the lids of his eyes
const SHOULDER = [0.0, 0.5, 0.2];
const REST = [
  [[0, 0.12, 0], [0, 0.55, 0], SIDE],
  [[0, 0.62, 0], [0, 1.0, 0], SIDE],
  [[0, 0.5, 0.2], [0, 0.33, 0.2], SIDE],
  [[0, 0.33, 0.2], [0, 0.16, 0.2], SIDE],
  [[0, 0.5, -0.2], [0, 0.33, -0.2], SIDE],
  [[0, 0.33, -0.2], [0, 0.16, -0.2], SIDE],
  [[-0.02, 1.16, 0], [-0.02, 1.4, 0], SIDE],
  [[0, 0.1, 0.09], [0.1, 0.1, 0.09], SIDE],
  [[0, 0.1, -0.09], [0.1, 0.1, -0.09], SIDE],
  [[-0.14, 0.6, 0.06], [-0.44, 0.5, 0.06], SIDE],
  [[0, 0.62, 0], [0, 1.0, 0], SIDE],
  [[0, 0.62, 0], [0, 1.0, 0], SIDE],
];

export function* botch(share) {
  const f = forms(share),
    shell = { hue: ORANGE, gloss: 0.6 };
  f.ball([0, 0.34, 0], [0.185, 0.215, 0.19], { ...shell, bone: 0, square: 0.8, fine: 18 });
  f.ball([0.165, 0.33, 0], [0.034, 0.085, 0.095], {
    hue: [0.95, 0.88, 0.72],
    gloss: 0.5,
    bone: 0,
    square: 0.6,
  });
  // scarf: a thick ring and two ends
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    f.ball(
      [Math.cos(a) * 0.125, 0.575 + 0.012 * Math.sin(a * 3), Math.sin(a) * 0.135],
      [0.062, 0.052, 0.062],
      { hue: i % 3 ? WOOL : WOOL2, gloss: 0.05, bone: 0, fine: 9 },
    );
  }
  for (let i = 0; i < 6; i++)
    f.ball([-0.16 - i * 0.055, 0.585 - i * 0.018, 0.06], [0.036, 0.022, 0.058], {
      hue: i % 2 ? WOOL2 : WOOL,
      gloss: 0.05,
      bone: 9,
      square: 0.7,
      fine: 9,
    });
  yield;
  // the head
  f.ball([0, 0.89, 0], [0.285, 0.262, 0.3], { ...shell, bone: 1, square: 0.86, fine: 26 });
  f.ball([0.085, 0.885, 0], [0.225, 0.2, 0.248], { hue: GLASS, gloss: 1.6, bone: 1, square: 0.78, fine: 26 });
  yield;
  for (const s of [1, -1]) {
    f.ball([0.288, 0.9, 0.098 * s], [0.022, 0.088, 0.037], {
      hue: LOOK,
      gloss: -1.5,
      bone: s > 0 ? 10 : 11,
      square: 0.85,
      fine: 12,
    });
    f.ball([-0.02, 0.88, 0.292 * s], [0.07, 0.07, 0.034], { hue: TIN, gloss: 0.9, bone: 1, fine: 14 });
    f.ball([-0.02, 0.88, 0.318 * s], [0.042, 0.042, 0.024], { ...shell, bone: 1, fine: 12 });
    // arms and mittens, short feet
    const a = s > 0 ? 2 : 4;
    f.ball([0, 0.5, 0.2 * s], 0.05, { hue: TIN, gloss: 0.8, bone: a, fine: 10 });
    f.rod([0, 0.5, 0.2 * s], [0, 0.34, 0.2 * s], 0.032, 0.03, { hue: TIN, gloss: 0.8, bone: a });
    f.rod([0, 0.33, 0.2 * s], [0, 0.2, 0.2 * s], 0.03, 0.036, { hue: TIN, gloss: 0.8, bone: a + 1 });
    f.rod([0, 0.225, 0.2 * s], [0, 0.2, 0.2 * s], 0.05, 0.05, {
      hue: WOOL2,
      gloss: 0.05,
      bone: a + 1,
      fine: 12,
    });
    f.ball([0.01, 0.145, 0.2 * s], [0.052, 0.062, 0.05], { hue: WOOL, gloss: 0.05, bone: a + 1, fine: 12 });
    f.ball([0.045, 0.17, 0.2 * s], [0.026, 0.03, 0.022], { hue: WOOL, gloss: 0.05, bone: a + 1, fine: 8 });
    f.rod([0, 0.2, 0.09 * s], [0, 0.07, 0.09 * s], 0.045, 0.05, {
      hue: TIN,
      gloss: 0.7,
      bone: s > 0 ? 7 : 8,
    });
    f.ball([0.035, 0.05, 0.09 * s], [0.1, 0.055, 0.07], {
      hue: ORANGE,
      gloss: 0.4,
      bone: s > 0 ? 7 : 8,
      square: 0.75,
      fine: 12,
    });
  }
  yield;
  // the antenna has been bent for a long time
  f.tube(
    [
      [-0.02, 1.14, 0],
      [-0.03, 1.24, 0.005],
      [-0.055, 1.31, 0.01],
      [-0.02, 1.36, 0.015],
      [0.05, 1.385, 0.02],
    ],
    0.0125,
    { hue: TIN, gloss: 1, bone: 6 },
  );
  f.ball([0.065, 1.39, 0.02], 0.036, { hue: [1, 0.55, 0.16], gloss: -1.3, bone: 6, fine: 10 });
  return f.done();
}

// `hands`: two places in his own frame, right and left. `nod`, `turn` move the head, `blink` 0 open to 1 shut
export function posedBotch(
  out,
  { at, turn = 0, size = 1, hands, nod = 0, look = 0, tilt = 0, blink = 0, bob = 0, lean = 0, clock = 0 },
) {
  const c = Math.cos(lean),
    s = Math.sin(lean),
    tip = ([x, y, z]) => [x * c + y * s, y * c - x * s + bob, z];
  const body = [tip(REST[0][0]), tip(REST[0][1]), SIDE];
  carry(out, 0, REST[0], body);
  const base = tip([0, 0.62, 0]);
  const up = [
      Math.sin(nod + lean) * Math.cos(look),
      Math.cos(nod + lean),
      -Math.sin(nod) * Math.sin(look) + Math.sin(tilt),
    ],
    side = [Math.sin(look), -Math.sin(tilt) * 0.9, Math.cos(look)];
  const head = [base, [base[0] + up[0], base[1] + up[1], base[2] + up[2]], side];
  carry(out, 1, REST[1], head);
  // the eyes are part of the head; to blink they are pressed flat round their own middle
  for (const i of [10, 11]) {
    const o = i * 12;
    out.copyWithin(o, 12, 24);
    const k = 1 - 0.92 * blink;
    for (let r = 0; r < 3; r++) {
      out[o + r * 4 + 3] += out[o + r * 4 + 1] * 0.9 * (1 - k);
      out[o + r * 4 + 1] *= k;
    }
  }
  const arms = hands ?? [
    [0.05, 0.2, 0.25],
    [0.05, 0.2, -0.25],
  ];
  arms.forEach((to, i) => {
    const k = 2 + i * 2,
      s = i ? -1 : 1,
      from = tip([SHOULDER[0], SHOULDER[1], SHOULDER[2] * s]);
    const elbow = joint(from, to, UPPER, LOWER, [-0.6, -0.5, 0.7 * s]);
    carry(out, k, REST[k], [from, elbow, SIDE]);
    const l = Math.hypot(to[0] - elbow[0], to[1] - elbow[1], to[2] - elbow[2]) || 1;
    carry(out, k + 1, REST[k + 1], [
      elbow,
      [0, 1, 2].map((j) => elbow[j] + ((to[j] - elbow[j]) / l) * LOWER),
      SIDE,
    ]);
  });
  const crown = [base[0] + up[0] * 0.54, base[1] + up[1] * 0.54, base[2] + up[2] * 0.54],
    sway = 0.09 * Math.sin(clock * 2.3);
  carry(out, 6, REST[6], [
    crown,
    [crown[0] + up[0] + sway, crown[1] + up[1], crown[2] + up[2] + sway * 0.6],
    side,
  ]);
  carry(out, 7, REST[7], REST[7]);
  carry(out, 8, REST[8], REST[8]);
  const w = 0.12 * Math.sin(clock * 3.1) + 0.06 * Math.sin(clock * 7.7);
  const neck = tip(REST[9][0]);
  carry(out, 9, REST[9], [neck, [neck[0] - 0.3, neck[1] - 0.08 + w, neck[2] + w * 0.7], SIDE]);
  return place(out, BOTCH_PARTS, { at, turn, size });
}
