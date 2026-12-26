/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything the two of them can do, as functions of time. Angles are turns about x (nod), y (turn round) and z (lean), in radians.
const { sin, cos, PI, max, abs } = Math;

export const ROBOT = {
  // looks up at the sky, shifts his weight, turns to see whether you are watching
  watch: (t) => {
    const you = max(0, sin(t * 0.31)) ** 8;
    return {
      root: [0, -0.75 + 1.05 * you, 0],
      body: [-0.06 + 0.02 * sin(t * 1.4), 0, 0],
      head: [-0.42 * (1 - you), 0.1 * sin(t * 0.7), 0.05 * sin(t * 0.9)],
      stalk: [0, 0, 0.16 + 0.03 * sin(t * 2.1)],
      stalk2: [0, 0, 0.42 + 0.05 * sin(t * 2.1 - 0.7)],
      armL: [0, 0, -0.22],
      foreL: [-0.2, 0, 0.1],
      armR: [0.1, 0, 0.3],
      foreR: [-1.5 + 0.04 * sin(t * 1.4), 0, -0.2],
    };
  },
  wave: (t) => ({
    root: [0, 0.12, 0],
    body: [0, 0, 0.05 * sin(t * 6)],
    head: [0, 0, 0.1 * sin(t * 3)],
    stalk: [0, 0, 0.2 + 0.1 * sin(t * 6)],
    stalk2: [0, 0, 0.4 + 0.16 * sin(t * 6 - 0.8)],
    armL: [0, 0, -0.35],
    foreL: [-0.2, 0, -0.1],
    armR: [0, 0, 1.75 + 0.1 * sin(t * 6)],
    foreR: [0, 0, 0.75 + 0.45 * sin(t * 6 - 0.4)],
  }),
  cheer: (t) => {
    const hop = abs(sin(t * 5));
    return {
      at: [0, 0.12 * hop, 0],
      root: [0, 0.1 * sin(t * 2.5), 0],
      head: [-0.12, 0, 0.08 * sin(t * 5)],
      stalk: [0, 0, 0.2 - 0.2 * cos(t * 10)],
      stalk2: [0, 0, 0.4 - 0.3 * cos(t * 10 - 0.6)],
      armL: [0, 0, -2.3 - 0.25 * sin(t * 10)],
      foreL: [0, 0, -0.35],
      armR: [0, 0, 2.3 + 0.25 * sin(t * 10)],
      foreR: [0, 0, 0.35],
      legL: [0, 0, -0.2 * hop],
      legR: [0, 0, 0.2 * hop],
    };
  },
};

Object.assign(ROBOT, {
  // winds up and throws
  windup: () => ({
    root: [0, -0.35, 0],
    body: [0, 0, -0.16],
    head: [-0.15, 0, 0.1],
    stalk: [0, 0, 0.05],
    stalk2: [0, 0, 0.2],
    armL: [0, 0, -1.3],
    foreL: [0, 0, 0.3],
    armR: [0, 0, 2.0],
    foreR: [0, 0, 0.9],
    legL: [0, 0, -0.2],
  }),
  throw: (t) => ({
    root: [0, -0.5, 0],
    body: [0, 0, 0.18],
    head: [-0.3, 0, 0.05 * sin(t * 4)],
    stalk: [0, 0, 0.6],
    stalk2: [0, 0, 0.7],
    armL: [0, 0, -1.7],
    foreL: [0, 0, -0.5],
    armR: [0, 0, 0.7],
    foreR: [0, 0, 0.4],
    legR: [0, 0, 0.18],
  }),
  // holds out a hand for it
  ask: (t) => ({
    root: [0, -0.6, 0],
    body: [0.08, 0, 0],
    head: [0.1, 0, 0.08 * sin(t * 1.1)],
    stalk: [0, 0, 0.2],
    stalk2: [0, 0, 0.4 + 0.06 * sin(t * 2)],
    armL: [-0.2, 0, -1.25 + 0.05 * sin(t * 2.4)],
    foreL: [0, 0, -0.25 + 0.12 * sin(t * 2.4)],
    armR: [0.1, 0, 0.3],
    foreR: [-0.3, 0, 0.1],
  }),
  // sits against the post, asleep
  sleep: (t) => ({
    at: [0, -0.1, 0],
    root: [0, -0.3, 0],
    body: [0.12 + 0.03 * sin(t * 1.5), 0, 0],
    head: [0.34 + 0.05 * sin(t * 1.5 - 0.4), 0, 0.12],
    stalk: [0, 0, 0.35],
    stalk2: [0, 0, 0.6 + 0.06 * sin(t * 1.5)],
    armL: [0.2, 0, -0.25],
    foreL: [-0.8, 0, 0.3],
    armR: [0.2, 0, 0.25],
    foreR: [-0.8, 0, -0.3],
    legL: [-1.45, 0, -0.1],
    legR: [-1.45, 0, 0.1],
    shut: [1],
  }),
});

const legs = (t, reach, lift) => {
  const one = (phase) => {
    const s = sin(t + phase);
    return [
      [0, 0, reach * s],
      [0, 0, -lift * max(0, cos(t + phase))],
    ];
  };
  const [a, a2] = one(0);
  const [b, b2] = one(0.5);
  const [c, c2] = one(PI * 0.9);
  const [d, d2] = one(PI * 0.9 + 0.5);
  return {
    foreN: a,
    foreN2: a2,
    foreF: b,
    foreF2: b2,
    hindN: c,
    hindN2: [0, 0, -c2[2]].map((v) => -v),
    hindF: d,
    hindF2: [0, 0, -d2[2]].map((v) => -v),
  };
};
const wag = (t, up, how = 0.5, fast = 11) => ({
  tail: [0, how * sin(t * fast), -up],
  tail2: [0, how * sin(t * fast - 0.6), -0.4],
  tail3: [0, how * sin(t * fast - 1.2), -0.3],
});

export const DOG = {
  sit: (t) => ({
    at: [0.02, -0.09, 0],
    root: [0, 0, 0.72],
    hips: [0, 0, 0.12],
    neck: [0, 0, -0.3],
    head: [0, 0, 0.12 + 0.04 * sin(t * 1.3)],
    ear: [0.1 * sin(t * 1.1), 0, -0.5],
    foreN: [0, 0, -0.72],
    foreF: [0, 0, -0.62],
    hindN: [0, 0, 0.98],
    hindN2: [0, 0, -1.72],
    hindF: [0, 0, 1.05],
    hindF2: [0, 0, -1.72],
    ...wag(t, 0.2, 0.45, 9),
  }),
  run: (t) => {
    const a = t * 11;
    return {
      at: [0, 0.07 * sin(a * 2 + 0.6), 0],
      root: [0, 0, 0.1 * sin(a + 0.7)],
      hips: [0, 0, 0.22 * sin(a + 1.4)],
      chest: [0, 0, -0.16 * sin(a + 1.4)],
      neck: [0, 0, -0.35 - 0.1 * sin(a)],
      head: [0, 0, 0.3 + 0.08 * sin(a + 0.4)],
      ear: [0, 0, -1.1 + 0.35 * sin(a * 2)],
      jaw: [0, 0, -0.25],
      ...legs(a, 0.95, 1.1),
      ...wag(t, 0.5, 0.35, 14),
    };
  },
  // off the ground, stretched out, mouth open
  leap: (t) => ({
    root: [0, 0, 0.42 + 0.03 * sin(t * 2)],
    hips: [0, 0, 0.16],
    chest: [0, 0, 0.1],
    neck: [0, 0, -0.42],
    head: [0, 0, 0.26],
    jaw: [0, 0, -0.55],
    ear: [0, 0, -1.3 + 0.12 * sin(t * 9)],
    foreN: [0, 0, 1.15],
    foreN2: [0, 0, -0.35],
    foreF: [0, 0, 0.8],
    foreF2: [0, 0, -0.55],
    hindN: [0, 0, -1.0],
    hindN2: [0, 0, 0.25],
    hindF: [0, 0, -0.72],
    hindF2: [0, 0, 0.1],
    ...wag(t, 0.35, 0.2, 9),
  }),
  // head right down to the ground, to pick something up
  reach: (t) => ({
    at: [0, -0.02, 0],
    root: [0, 0, -0.4],
    hips: [0, 0, 0.12],
    neck: [0, 0, -0.85],
    head: [0, 0, 0.1 + 0.05 * sin(t * 9)],
    jaw: [0, 0, -0.55],
    ear: [0, 0, 0.9],
    foreN: [0, 0, 1.15],
    foreN2: [0, 0, 0.3],
    foreF: [0, 0, 1.3],
    foreF2: [0, 0, 0.2],
    hindN: [0, 0, 0.4],
    hindN2: [0, 0, 0],
    hindF: [0, 0, 0.55],
    hindF2: [0, 0, -0.1],
    ...wag(t, 1.0, 0.5, 14),
  }),
  // three barks and a breath
  bark: (t) => {
    const beat = t % 1.5;
    const yap = beat < 1.05 ? max(0, sin((beat / 0.35) * 2 * PI)) : 0;
    return {
      ...DOG.sit(t),
      at: [0.02, -0.09 + 0.03 * yap, 0],
      neck: [0, 0, -0.3 - 0.16 * yap],
      head: [0, 0, 0.02 + 0.2 * yap],
      jaw: [0, 0, -0.7 * yap],
      ear: [0, 0, -0.4 - 0.5 * yap],
      ...wag(t, 0.5, 0.7, 15),
    };
  },
  // front down, behind up: throw it, throw it
  bow: (t) => ({
    at: [0, -0.06, 0],
    root: [0, 0, -0.36],
    hips: [0, 0, 0.06],
    neck: [0, 0, 0.25],
    head: [0, 0, 0.3 + 0.05 * sin(t * 6)],
    jaw: [0, 0, -0.25],
    ear: [0, 0, -0.4 + 0.2 * sin(t * 12)],
    foreN: [0, 0, 1.35],
    foreN2: [0, 0, 0.35],
    foreF: [0, 0, 1.2],
    foreF2: [0, 0, 0.4],
    hindN: [0, 0, 0.36],
    hindN2: [0, 0, 0],
    hindF: [0, 0, 0.5],
    hindF2: [0, 0, -0.1],
    ...wag(t, 1.1, 0.7, 16),
  }),
  // sits up, very pleased, with the ball in his mouth
  hold: (t) => ({
    ...DOG.sit(t),
    neck: [0, 0, -0.42],
    head: [0, 0, -0.16 + 0.05 * sin(t * 1.7)],
    jaw: [0, 0, -0.62],
    ear: [0.1 * sin(t * 1.1), 0, -0.35 + 0.08 * sin(t * 3.4)],
    ...wag(t, 0.25, 0.6, 12),
  }),
  // lies on the boards, nose on his paws
  lie: (t) => ({
    at: [0, -0.23, 0],
    root: [0, 0, 0.02 + 0.015 * sin(t * 1.5)],
    neck: [0, 0, -0.75],
    head: [0, 0, 0.62],
    ear: [0, 0, -0.1],
    foreN: [0, 0, 1.5],
    foreF: [0, 0, 1.45],
    hindN: [0, 0, 1.45],
    hindN2: [0, 0, -0.2],
    hindF: [0, 0, 1.4],
    tail: [0, 0, 0.55],
    tail2: [0, 0, 0.12],
    shut: [1],
  }),
  // asleep on the ground, his chin and his paws on something round
  rest: (t) => {
    const breath = 0.018 * sin(t * 1.5);
    return {
      at: [0, -0.19 + breath * 0.3, 0],
      root: [0, 0, 0.03 + breath],
      neck: [0, 0, 0.1 - breath],
      head: [0, 0, -0.16 - breath],
      ear: [0.05, 0, -0.2],
      foreN: [0, 0, 1.3],
      foreN2: [0, 0, 0.35],
      foreF: [0, 0, 1.75],
      foreF2: [0, 0, -0.5],
      hindN: [0, 0, 1.5],
      hindN2: [0, 0, -0.35],
      hindF: [0, 0, 1.35],
      hindF2: [0, 0, -0.2],
      tail: [0, 0, 0.35 + 0.05 * sin(t * 0.8)],
      tail2: [0, 0, 0.35 + 0.1 * sin(t * 0.8 - 0.5)],
      tail3: [0, 0, 0.3 + 0.15 * sin(t * 0.8 - 1)],
      shut: [1],
    };
  },
  // nose down, pushing something up in front of him
  push: (t) => ({
    ...DOG.sit(t),
    at: [0.02, -0.06, 0],
    root: [0, 0, 0.5],
    neck: [0, 0, -0.55],
    head: [0, 0, -0.1 + 0.05 * sin(t * 2.2)],
    jaw: [0, 0, 0],
    ...wag(t, 0.4, 0.7, 14),
  }),
};
