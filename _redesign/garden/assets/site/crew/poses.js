/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the two gardeners hold themselves. Each pose is a list of angles for some joints; `lift` moves the body up.
// `me.walked` is how far they have come: legs go by the way, not by the clock, so that no foot slips.
import { ROBOT_POSES as BOT, FETCH_POSES as DOG } from '../kit/mascot.js';

const UP = -0.62; // a head tipped back, because whoever is looking looks down on them

export const botchPoses = (me) => {
  const step = (k, head) => (t) => {
    const s = Math.sin(me.walked * k);
    return {
      ...BOT.stand(t),
      legL: [s * 0.62],
      legR: [-s * 0.62],
      armL: [-s * 0.5, 0, -0.2],
      armR: [s * 0.5, 0, 0.2],
      body: [0.05, 0, s * 0.07],
      lift: Math.abs(Math.cos(me.walked * k)) * 0.06,
      head: [head, 0, -s * 0.06],
      antenna: [s * 0.14, 0, s * 0.16],
    };
  };
  return {
    ...BOT,
    stand: (t) => ({ ...BOT.stand(t), head: [UP, 0, Math.sin(t * 0.9) * 0.03] }),
    wave: (t) => ({ ...BOT.wave(t), head: [UP, 0, -0.1] }),
    cheer: (t) => ({ ...BOT.cheer(t), head: [UP, 0, Math.sin(t * 6) * 0.08] }),
    walk: step(5.2, -0.3),
    work: step(5.2, -0.42),
    sweep: (t) => ({
      ...BOT.stand(t),
      body: [0.12, Math.sin(t * 7) * 0.18, 0],
      head: [UP + 0.2, 0, Math.sin(t * 7) * 0.05],
      antenna: [0, 0, Math.sin(t * 7) * 0.3],
    }),
    // up on the wide rake, holding on
    ride: (t) => ({
      ...BOT.stand(t),
      armL: [-1.1, 0, -0.35],
      armR: [-1.1, 0, 0.35],
      foreL: [-0.4],
      foreR: [-0.4],
      legL: [-0.15, 0, -0.2],
      legR: [0.15, 0, 0.2],
      body: [-0.14 + Math.sin(t * 13) * 0.03, 0, Math.sin(t * 7) * 0.06],
      head: [UP + 0.1, 0, Math.sin(t * 9) * 0.05],
      antenna: [-0.6, 0, Math.sin(t * 17) * 0.2],
      eyes: 'happy',
    }),
    // on the edge of the boards with his feet over the sand
    perch: (t) => ({
      ...BOT.stand(t),
      legL: [-1.25 + Math.sin(t * 1.6) * 0.16, 0, -0.12],
      legR: [-1.25 - Math.sin(t * 1.6) * 0.16, 0, 0.12],
      armL: [0.35, 0, -0.35],
      armR: [0.35, 0, 0.35],
      foreL: [-0.1],
      foreR: [-0.1],
      head: [-0.2 + Math.sin(t * 0.7) * 0.04, 0, Math.sin(t * 0.53) * 0.07],
    }),
    perchwave: (t) => ({
      ...BOT.wave(t),
      legL: [-1.25, 0, -0.12],
      legR: [-1.25, 0, 0.12],
      head: [-0.1, 0, -0.1],
    }),
  };
};

export const fetchPoses = (me) => ({
  ...DOG,
  stand: (t) => ({ ...DOG.stand(t), head: [UP, 0, 0] }),
  sit: (t) => ({ ...DOG.sit(t), head: [-0.1, 0, 0.08] }),
  trot: (t) => {
    const s = Math.sin(me.walked * 6);
    return {
      ...DOG.stand(t),
      legFL: [s * 0.7],
      legBR: [s * 0.7],
      legFR: [-s * 0.7],
      legBL: [-s * 0.7],
      head: [-0.35, 0, 0],
      lift: Math.abs(Math.cos(me.walked * 6)) * 0.05,
    };
  },
  // flat out: all four feet together under him, and then all four in the air
  run: (t) => {
    const a = me.walked * 3.1,
      s = Math.sin(a),
      c = Math.cos(a);
    return {
      ...DOG.stand(t),
      body: [c * 0.2, 0, 0],
      legFL: [-s * 1.05],
      legFR: [-s * 1.05 + 0.25],
      legBL: [s * 1.05],
      legBR: [s * 1.05 - 0.25],
      head: [-0.4 - c * 0.2, 0, 0],
      ear: [0, 0, 0.5 + s * 0.5],
      tail: [-0.5, 0, Math.sin(a * 2) * 0.3],
      lift: 0.1 + s * 0.13,
      eyes: 'happy',
    };
  },
  // front paws down, tail up: about to jump
  bow: (t) => ({
    ...DOG.stand(t),
    body: [0.42, 0, Math.sin(t * 16) * 0.03],
    legFL: [-1.1],
    legFR: [-1.1],
    legBL: [-0.3],
    legBR: [-0.3],
    head: [-0.75, 0, 0],
    tail: [-0.6, 0, Math.sin(t * 22) * 0.7],
    lift: -0.08,
  }),
  leap: (t) => ({
    ...DOG.stand(t),
    body: [-0.12, 0, 0],
    legFL: [-1.25],
    legFR: [-1.05],
    legBL: [1.15],
    legBR: [0.95],
    head: [-0.35, 0, 0],
    ear: [0, 0, 1],
    tail: [-0.7, 0, 0],
    eyes: 'happy',
  }),
  swim: (t) => {
    const s = Math.sin(t * 9);
    return {
      ...DOG.stand(t),
      body: [-0.16, Math.sin(t * 4.5) * 0.05, s * 0.05],
      legFL: [-0.7 + s * 0.8],
      legFR: [-0.7 - s * 0.8],
      legBL: [0.5 - s * 0.6],
      legBR: [0.5 + s * 0.6],
      head: [-0.42, 0, 0],
      tail: [-0.2, 0, Math.sin(t * 4.5) * 0.5],
      eyes: 'happy',
    };
  },
  dig: (t) => {
    const s = Math.sin(t * 26);
    return {
      ...DOG.stand(t),
      body: [0.5, 0, s * 0.05],
      legFL: [-0.9 + s * 0.8],
      legFR: [-0.9 - s * 0.8],
      legBL: [-0.35],
      legBR: [-0.35],
      head: [0.35, 0, s * 0.06],
      tail: [-0.7, 0, Math.sin(t * 20) * 0.7],
      lift: -0.05,
    };
  },
  duck: (t) => ({
    ...DOG.stand(t),
    legFL: [-1.4],
    legFR: [-1.4],
    legBL: [1.35],
    legBR: [1.35],
    head: [-0.2, 0, 0],
    ear: [0, 0, -0.6],
    tail: [0.5, 0, 0],
    lift: -0.34,
  }),
  shake: (t) => {
    const s = Math.sin(t * 38);
    return {
      ...DOG.stand(t),
      body: [0, 0, s * 0.3],
      head: [-0.3, s * 0.35, -s * 0.5],
      ear: [0, 0, s * 0.9],
      tail: [-0.3, 0, -s * 0.8],
      eyes: 'shut',
    };
  },
  perch: (t) => ({
    ...DOG.sit(t),
    head: [0.2 + Math.sin(t * 0.8) * 0.04, 0, Math.sin(t * 0.6 + 1) * 0.08],
    tail: [0.2, 0, Math.sin(t * 6.5) * 0.75],
  }),
});
