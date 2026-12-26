/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who stands where, hall by hall, and what each of them does when you move, and when you do not.
import { Q } from './players.js';
import { flat, hold, point, easy } from './company.js';
import { clamp, mix } from './clay.js';
const X = Q.xyz,
  BORED = { sexton: 13, vane: 17, wick: 21, loden: 25, onion: 30, pip: 36, moss: 45 };
export const ORDER = ['pip', 'loden', 'onion', 'vane', 'moss', 'sexton', 'wick'];

// the great hall. `c` is the company: c.t the time, c.you where you are, c.keen how much you have been moving
const NEAR = {
  moss: () => ({
    at: [-1.36, -0.12, -1.0],
    yaw: 0.5,
    lean: 0.16,
    head: [0.02, 0.06, 0.05],
    arms: [null, flat(-0.84, 1.315, 0.16)],
  }),
  onion: () => ({
    at: [-0.56, 0.0, -0.52],
    yaw: 0.2,
    lean: 0.08,
    head: [0.02, 0.02, 0.12],
    arms: [null, point([-0.8, 1.42, -0.17], X(0.75, 0.25, 0.12))],
  }),
  loden: () => ({ at: [-0.1, 0.06, -1.12], yaw: 0.0, lean: 0.22, tilt: -0.05, head: [-0.06, 0, 0.08] }),
  pip: (c) => {
    const x = c.pipX ?? 0,
      k = c.pressed ?? 1;
    return {
      at: [0.12 + x, 0.75, -0.43 + 0.052 * k],
      yaw: -0.02 - x * 0.2,
      lean: 0.035 * k,
      head: [-0.02, -0.1 * x, 0.05 + x * 0.1],
      arms: [
        flat(0.355 + x * 0.9, 1.6, -0.24),
        c.reply > 0
          ? {
              to: [-0.095 + x * 0.9, 1.6, -0.05 - 0.06 * Math.abs(Math.sin(c.reply * 9))],
              q: X(-0.2, 0, 0.2),
              pole: [0.6, -1, -0.2],
              curl: [0.9, 1.3, 1.4, 1.4],
              splay: 0,
            }
          : flat(-0.095 + x * 0.9, 1.615, 0.22),
      ],
      turn: 0.1,
    };
  },
  vane: () => ({
    at: [0.72, -0.24, -0.95],
    yaw: -0.3,
    lean: 0.16,
    neck: [0.42, 0, 0.06],
    head: [-0.5, 0.06, 0.12],
    ears: 0.42,
    arms: [easy([0.84, 1.58, -0.36], X(0.25, -0.5, -0.25), [0.7, -1, -0.1]), null],
  }),
  sexton: (c) => ({
    at: [1.5, -0.06, -1.34],
    yaw: -0.46,
    lean: 0.05,
    head: [0.02, 0.06, 0.06],
    arms: [hold([1.3, 1.4, -0.66], X(0.2, -0.9, 0.5), 1.1), hold([1.13, 2.02, -1.22], X(0.1, 0.5, 0), 1.1)],
  }),
  wick: () => ({ at: [1.06, 0.4, -1.62], yaw: -0.25, lean: 0.03, hop: 0.16, head: [0.05, 0, 0] }),
};
const phone = {
  pip: (c) => {
    const p = NEAR.pip(c),
      d = -0.12;
    p.at[0] += d;
    for (const a of p.arms) a.to[0] += d;
    return p;
  },
  onion: () => ({ ...NEAR.onion(), at: [-0.4, -0.1, -0.86], yaw: 0.3, arms: null }),
  loden: () => ({ ...NEAR.loden(), at: [-0.1, 0.16, -0.93] }),
  vane: () => ({ ...NEAR.vane(), at: [0.56, 0.06, -1.32], neck: [0.36, 0, 0], ears: 0.5, arms: null }),
};
const LEAVE = {
  moss: [-3.4, -7.5],
  onion: [-2.4, -9],
  loden: [-1.2, -11],
  pip: [-1.7, -8.6],
  vane: [2.6, -9.5],
  sexton: [3.6, -7],
  wick: [1.6, -13],
};
function restless(name, idle, g, s, c) {
  // interest goes in steps: a look aside, a step back, gone
  const t = BORED[name] ?? 20;
  if (idle < t) return g;
  if (idle < t + 4) {
    const by = c.all[(c.all.indexOf(s) + 1) % c.all.length];
    return {
      ...g,
      at: [g.at[0] * 1.06, name === 'pip' ? 0.55 : g.at[1], g.at[2] - 0.3],
      yaw: (g.yaw || 0) * 0.4 + (g.at[0] < 0 ? -0.5 : 0.5),
      lean: 0.02,
      neck: [0.1, 0, 0],
      head: [0, 0, 0],
      arms: null,
      mind: by?.name,
      lids: 0.85,
    };
  }
  const [x, z] = LEAVE[name] || [0, -9],
    back = idle > t + 9 ? 0 : 1;
  return {
    at: [x, 0, z],
    yaw: back ? Math.PI * (x < 0 ? -0.86 : 0.86) : x < 0 ? -1.2 : 1.2,
    lean: 0.03,
    arms: null,
    gaze: [x * 1.6, 1.4, z - 2],
    stare: true,
    slow: 1.5,
  };
}
function nave(name, idle, s, c) {
  const small = c.phone,
    f = (small && phone[name]) || NEAR[name];
  if (!f) return null;
  if (small && (name === 'moss' || name === 'sexton' || name === 'wick'))
    return { at: [name === 'moss' ? -3 : 3, 0, -9], yaw: 1 };
  let g = f(c);
  const y = c.you,
    k = c.keen;
  g.at = [
    g.at[0] + y[0] * (name === 'pip' ? 0 : 0.1),
    g.at[1],
    g.at[2] + (name === 'pip' ? 0 : 0.1 * (k - 0.55)),
  ];
  g.lean = (g.lean || 0) + 0.07 * (k - 0.55);
  // two of them have something to say to each other, every so often
  const w = (c.t + 9) % 23;
  if (w < 4.4 && idle < 12 && !c.fixed) {
    if (name === 'vane')
      g = {
        ...g,
        at: [g.at[0] - 0.06, g.at[1], g.at[2]],
        mind: 'loden',
        neck: [0.4, 0, 0.22],
        head: [-0.45, -0.45, 0.22],
        arms: [null, easy([0.33, 1.86, -0.62], X(0.1, 0.9, 0.4), [-0.6, -1, 0])],
      };
    if (name === 'loden')
      g = { ...g, mind: w > 0.6 ? 'vane' : null, head: [-0.02, 0.28, -0.1], nod: w > 2.2 ? 1 : 0 };
  }
  if (name === 'sexton') {
    s.tap = [
      clamp(mix(1.05, y[0], 0.55), 0.55, 1.1),
      clamp(mix(1.9, y[1], 0.4), 1.72, 2.1),
      -0.012 - 0.05 * Math.max(0, Math.sin(c.t * 7) * Math.sin(c.t * 0.8)),
    ];
    s.sign = [0.1 + 0.1 * Math.sin(c.t * 0.7), 0.05 + 0.05 * Math.sin(c.t * 0.9 + 1)];
  }
  if (name === 'moss' && k > 0.8 && Math.sin(c.t * 0.5) > 0.3)
    g.arms = [null, flat(-0.84, 1.315 + 0.03 * Math.sin(c.t * 9), 0.16 + 0.22 * Math.sin(c.t * 9), -0.06)]; // a wave
  return c.fixed ? g : restless(name, idle, g, s, c);
}
// the small one follows you along the glass, a hop at a time, and leaves a mark each time
export function press(c, dt, mark) {
  const want = c.phone ? clamp(c.you[0] * 0.25, -0.08, 0.08) : clamp(c.you[0] * 0.42, -0.34, 0.3);
  c.pipX ??= 0;
  c.pressed ??= 1;
  c.hold ??= 0;
  c.hold -= dt;
  if (c.pressed && Math.abs(want - c.pipX) > 0.11 && c.hold < 0) {
    c.pressed = 0;
    c.hold = 0.42;
    mark();
  } else if (!c.pressed) {
    if (c.hold < 0.3) c.pipX = c.pipX + (want - c.pipX) * (1 - Math.exp(-dt * 12));
    if (c.hold < 0) {
      c.pressed = 1;
      c.hold = 0.9;
    }
  }
}

// a room where each of them has one place. Some have a second one to go to when you do not move
const stand = (spots, small) => (name, idle, s, c) => {
  const f = ((c.phone && small) || spots)[name];
  if (!f) return null;
  let g = f(c, s);
  if (c.fixed || idle < (BORED[name] ?? 20)) return g;
  const t = idle - (BORED[name] ?? 20),
    side = g.at[0] < 0.7 ? -0.4 : 0.5;
  return t < 5
    ? {
        ...g,
        mind: c.all[(c.all.indexOf(s) + 2) % c.all.length]?.name,
        yaw: (g.yaw || 0) + side * 0.5,
        lean: 0,
      }
    : {
        ...g,
        at: [g.at[0] * 1.15 + side * 0.2, g.at[1], g.at[2] - 0.7],
        yaw: (g.yaw || 0) + side * 4,
        arms: null,
        gaze: [side * 4, 1.5, -5],
        stare: true,
        slow: 1.4,
      };
};
const lift = (g, x, y = 0, z = 0) => ({ ...g, at: [g.at[0] + x, g.at[1] + y, g.at[2] + z] });
// iron and glass: the guide explains the bones, a big one lifts a small one, somebody takes notes
const iron = {
  sexton: (c, s) => {
    s.tap = [0.62 + 0.12 * Math.sin(c.t * 0.9), 3.3 + 0.08 * Math.sin(c.t * 2.2), -2.9];
    s.sign = null;
    return {
      at: [1.52, -0.2, -1.52],
      yaw: -0.55,
      lean: -0.02,
      head: [-0.05, 0.1, 0.05],
      arms: [null, hold([1.02, 2.3, -1.3], X(0.2, -0.9, 0.5), 1.1)],
    };
  },
  loden: (c, s) => {
    const w = Math.sin(c.t * 0.55) > 0.1;
    return {
      at: [0.2, -0.62, -1.3],
      yaw: 0.22,
      lean: 0.06,
      head: w ? [0.22, 0.05, 0.04] : [0.02, 0.05, 0.08],
      arms: [
        hold([0.36, 1.17, -0.8], X(-0.35, -0.2, 0.25), 0.7),
        easy([0.13, 1.2 + (w ? 0.012 * Math.sin(c.t * 14) : 0), -0.74], X(-0.2, 0.4, 0.9), [-0.6, -1, 0.1]),
      ],
      gaze: w ? [0.36, 1.36, -0.7] : null,
      notes: true,
    };
  },
  moss: () => ({
    at: [0.86, -0.6, -1.22],
    yaw: -0.08,
    lean: 0.03,
    arms: [easy([1.06, 1.06, -0.72], X(0.2, -0.4, 0.7)), easy([0.6, 1.06, -0.72], X(0.2, 0.4, -0.7))],
  }),
  pip: (c) => ({
    at: [0.83, 0.52 + 0.02 * Math.sin(c.t * 3), -0.84],
    yaw: -0.1,
    lean: 0.06,
    head: [0.02, 0, 0.06],
    arms: [easy([1.06, 1.66 + 0.03 * Math.sin(c.t * 7), -0.6], X(-0.1, 0, -0.5)), null],
    ears: 0.1,
  }),
};
// the green room: they came for the moths, and then they saw you
const green = {
  onion: () => ({
    at: [0.66, -0.4, -1.1],
    yaw: -0.05,
    lean: 0.05,
    head: [0.02, 0, 0.06],
    arms: [null, easy([0.42, 1.36, -0.72], X(0.3, 0.3, 0.2))],
  }),
  vane: (c) => ({
    at: [1.62, -0.62, -1.5],
    yaw: -0.95,
    lean: 0.05,
    neck: [0.3, 0.15, 0.12],
    head: [-0.28, 0.22, 0.04],
  }),
  wick: () => ({ at: [0.02, -0.42, -1.95], yaw: 0.3, lean: 0.02, head: [0.02, 0.06, 0.04] }),
};
// the round room: the small one is on the wrong side of the rope
const round = {
  pip: (c, s) => {
    const near = Math.sin(c.t * 0.6) > -0.2;
    return {
      at: [0.28, 0, -2.75],
      yaw: near ? 0.9 : 0.35,
      lean: 0.05,
      head: near ? [-0.25, 0.35, 0] : [0, -0.1, 0.05],
      arms: [easy([0.66, 1.3, -2.9], X(-0.4, 0.8, -0.6)), null],
      gaze: near ? [1.55, 2.86, -4.2] : null,
    };
  },
  sexton: (c, s) => {
    s.tap = [1.02, 2.12, -1.25];
    return {
      at: [1.58, -0.9, -1.35],
      yaw: -0.75,
      lean: 0.06,
      head: [0.02, -0.25, -0.06],
      arms: [null, null],
      gaze: Math.sin(c.t * 0.5) > 0.2 ? null : [0.28, 1.2, -2.7],
    };
  },
  wick: () => ({ at: [0.86, -0.93, -1.3], yaw: -0.1, lean: 0.04, head: [0, 0, 0.05], hop: 0.1 }),
};
// the storeroom: the last look in, through what is left of the opening
const last = {
  loden: (c) => {
    const g = c.gap.slot,
      y = 1.62 + ((g[0] + g[1]) / 2 - 1.62) * 1.4;
    return { at: [c.half[0] * 0.66, y - 2.5, -0.62], yaw: -0.1, head: [0.04, 0, 0.03], turn: 0.1 };
  },
  pip: (c) => {
    const g = c.gap.slot,
      y = 1.62 + ((g[0] + g[1]) / 2 - 1.62) * 1.32;
    return { at: [c.half[0] * 0.16, y - 1.085, -0.46], yaw: 0.06, head: [0.02, 0, 0.06], turn: 0.1 };
  },
  onion: (c) => {
    const h = c.gap.hole;
    return {
      at: [h[0] * 1.3, 1.62 + (h[1] - 1.62) * 1.3 - 1.755, -0.44 - 0.12],
      head: [0, 0, 0],
      turn: 0,
      lids: 1.2,
      stare: true,
    };
  },
  moss: () => ({ at: [-3, 0, -6], yaw: 0.4 }),
};
const shutBy = (c) => c.at > 3.74,
  store = {
    sexton: (c, s) => {
      s.tap = null;
      return { at: [1.35, -0.35, -1.5], yaw: -0.5, head: [0.05, 0, 0] };
    },
    pip: () => ({
      at: [0.62, 0.3, -0.95],
      yaw: -0.05,
      lean: 0.04,
      arms: [easy([0.86, 1.45, -0.66], X(-0.1, 0, -0.5)), null],
    }),
    onion: () => ({ at: [0.98, -0.35, -1.45], yaw: -0.15 }),
    loden: () => ({ at: [0.3, -0.45, -1.6], yaw: 0.1 }),
  };
const small = {
  iron: {
    loden: (c, s) => lift(iron.loden(c, s), -0.6, 0.5, -0.1),
    moss: () => ({
      ...lift(iron.moss(), -0.6, 0.66, -0.1),
      arms: [easy([0.46, 1.72, -0.82], X(0.2, -0.4, 0.7)), easy([0.02, 1.72, -0.82], X(0.2, 0.4, -0.7))],
    }),
    pip: (c) => ({
      ...lift(iron.pip(c), -0.59, 0.66, -0.1),
      arms: [easy([0.47, 2.32 + 0.03 * Math.sin(c.t * 7), -0.7], X(-0.1, 0, -0.5)), null],
    }),
  },
  green: {
    onion: () => ({ ...lift(green.onion(), -0.72, 0.8), arms: null }),
    vane: (c) => lift(green.vane(c), -1.06, 0.8),
  },
  round: {
    pip: (c, s) => lift(round.pip(c, s), -0.66, 1.25),
    wick: () => ({ at: [0.28, -0.12, -1.2], yaw: -0.1, lean: 0.04, hop: 0.1 }),
  },
};
const inside = stand(last),
  before = stand(store);
export const PLANS = [
  nave,
  stand(iron, small.iron),
  stand(green, small.green),
  stand(round, small.round),
  (n, idle, s, c) => (shutBy(c) ? inside(n, 0, s, c) : before(n, idle, s, c)),
];
