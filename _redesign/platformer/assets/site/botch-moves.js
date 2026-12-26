/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where every joint of Botch wants to be, facing right with his feet at 0, 0.
import { clamp } from './kit/shape.js';
const { sin, cos, abs, max, min, PI } = Math;

const still = () => ({
  hip: 0.58,
  lean: 0.02,
  feet: [-0.14, 0, 0.16, 0],
  hands: [-0.36, 0.5, 0.34, 0.5],
  head: [0, 0],
});
const MOVES = {
  idle: () => ({}),
  run({ ph, v }) {
    const k = clamp(abs(v) / 6, 0.35, 1.25),
      lean = 0.2 * k,
      s = cos(ph) * 0.36 * k,
      foot = (q) => [cos(q) * 0.46 * min(1, k + 0.15) + 0.02, max(0, sin(q)) * 0.34 * k];
    return {
      hip: 0.54 + 0.06 * abs(sin(ph)) * k,
      lean,
      feet: [...foot(ph), ...foot(ph + PI)],
      hands: [lean * 0.4 + s + 0.02, 0.66 + abs(s) * 0.3, lean * 0.4 - s + 0.02, 0.66 + abs(s) * 0.3],
      head: [0.03, 0.02 * abs(cos(ph))],
    };
  },
  up: () => ({
    hip: 0.66,
    lean: 0.08,
    feet: [-0.3, 0.12, 0.24, 0.3],
    hands: [-0.52, 1.12, 0.56, 1.24],
  }),
  down: () => ({
    hip: 0.62,
    lean: -0.03,
    feet: [-0.22, 0.02, 0.22, 0.12],
    hands: [-0.6, 1.18, 0.6, 1.26],
    head: [0, 0.03],
  }),
  climb({ ph }) {
    const s = sin(ph * 1.1);
    return {
      hip: 0.62,
      lean: 0,
      feet: [-0.11, 0.1 + 0.16 * s, 0.11, 0.1 - 0.16 * s],
      hands: [-0.5, 1.2 - 0.17 * s, 0.5, 1.2 + 0.17 * s],
    };
  },
  swing: ({ swingA: s }) => ({
    hip: 0.7,
    lean: -s * 0.3,
    feet: [-0.12 - s * 0.8, 0.12, 0.06 - s * 0.9, 0.04],
    hands: [-0.05, 1.78, 0.06, 1.7],
    head: [0.08, -0.12],
  }),
  sit({ t }) {
    const s = sin(t * 2.4) * 0.06;
    return {
      hip: 0.12,
      lean: -0.06,
      feet: [0.42, -0.36 + s, 0.48, -0.38 - s],
      hands: [-0.3, 0.06, 0.24, 0.2],
    };
  },
  sleep: () => ({ hip: 0.14, lean: 1.3, feet: [-0.5, 0.04, -0.45, 0.12], hands: [0.42, 0.1, 0.62, 0.16] }),
  wave: ({ t }) => ({ hands: [-0.36, 0.5, 0.62 + sin(t * 9) * 0.12, 1.36], head: [0.02, 0] }),
  cheer({ t }) {
    const s = abs(sin(t * 6));
    return {
      hip: 0.58 + s * 0.1,
      feet: [-0.18, s * 0.1, 0.18, s * 0.1],
      hands: [-0.58, 1.34 + s * 0.08, 0.58, 1.34 + s * 0.08],
    };
  },
  light: ({ t }) => ({ lean: 0.1, hands: [-0.36, 0.54, 0.62, 0.96 + sin(t * 17) * 0.015] }),
  ears: () => ({ hip: 0.42, lean: 0.08, feet: [-0.22, 0, 0.22, 0], hands: [-0.42, 1.22, 0.42, 1.22] }),
  push({ ph }) {
    const foot = (q) => [cos(q) * 0.3 - 0.15, max(0, sin(q)) * 0.14];
    return { hip: 0.5, lean: 0.34, feet: [...foot(ph), ...foot(ph + PI)], hands: [0.56, 0.8, 0.58, 0.68] };
  },
  kick({ act }) {
    const k = clamp((0.55 - (act?.t ?? 0)) / 0.2);
    return {
      hip: 0.6,
      lean: -0.26 * k,
      feet: [-0.1, 0, -0.3 + 1.0 * k, 0.12 + 0.4 * k],
      hands: [-0.62, 0.9, 0.5, 0.7],
    };
  },
  look: () => ({ lean: 0.1, hands: [-0.36, 0.5, 0.42, 1.24], head: [0.05, 0.02] }),
  land: () => ({ hip: 0.38, lean: 0.16, feet: [-0.28, 0, 0.26, 0], hands: [-0.56, 0.66, 0.56, 0.6] }),
  stomp: ({ t }) => ({
    feet: [-0.14, 0, 0.16, max(0, sin(t * 11)) * 0.24],
    hands: [-0.42, 0.62, 0.42, 0.62],
  }),
};

export const joints = (fig) => {
  const m = { ...still(), ...(MOVES[fig.pose] ?? MOVES.idle)(fig) },
    hip = [0, m.hip + sin(fig.t * 2.2) * 0.012],
    neck = [sin(m.lean) * 0.42, hip[1] + cos(m.lean) * 0.42];
  return {
    hip,
    neck,
    head: [neck[0] + sin(m.lean) * 0.36 + m.head[0], neck[1] + cos(m.lean) * 0.36 + m.head[1]],
    foot0: m.feet.slice(0, 2),
    foot1: m.feet.slice(2),
    hand0: m.hands.slice(0, 2),
    hand1: m.hands.slice(2),
    tilt: [m.lean * 0.55, 0],
  };
};
