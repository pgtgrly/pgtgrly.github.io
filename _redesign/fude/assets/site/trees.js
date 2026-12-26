/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Trees, each grown from one number: a gnarled old blossom tree, and pines whose needles stand in level clouds.
import { clamp, dice, mix } from './chance.js';
import { BODY, BROAD, DAB, FACES, GROWS, HUSH, LINE, SUMI, SWELL, SWAYS, TAPER, pigment } from './brush.js';

const BARK = pigment('#7a5a44');
const PETAL = pigment('#f2b3a0');
const PETAL_PALE = pigment('#fdeae0');
const BUD = pigment('#c85a45');
const NEEDLE = pigment('#23604f');
const PAD = pigment('#5fa384');

const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// one limb: it goes on, and at every joint it changes its mind
function limb(roll, from, dir, long, { bend = 0.5, joints = 7, up = 0.1, flat = 0.4 }) {
  const places = [from];
  let d = unit(dir);
  for (let i = 0; i < joints; i++) {
    const kink = i % 2 ? roll.in(0.4, 1) : roll.in(-1, -0.4);
    d = unit([
      d[0] + kink * bend * (0.4 + Math.abs(d[1])),
      d[1] + up + roll.in(-0.5, 0.5) * bend,
      d[2] + roll.in(-1, 1) * bend * flat,
    ]);
    places.push(add(places.at(-1), d, (long / joints) * roll.in(0.7, 1.3)));
  }
  return places;
}

// Where a tree is on the map of the waking land. It has a corner of its own there, standing up, so that a branch can be touched by itself.
const CORNER = [96, 52];
export const onBranch = (root, p) => [CORNER[0] + p[0] - root[0], CORNER[1] - (p[1] - root[1])];

export function blossomTree(pad, { at, high, dir = [0.2, 1, 0], seed = 1, limbs, bloom = 1, girth = 0.06 }) {
  const roll = dice(seed);
  const twigs = [];
  const here = (p) => onBranch(at, p);

  function grow(places, w, level) {
    const n = places.length - 1;
    const width = (i) =>
      (level === 0 ? mix(1.15, 0.14, (i / n) ** 1.7) : mix(1, 0.24, i / n)) * roll.in(0.86, 1.14);
    const path = places.map((p, i) => [...p, width(i)]);
    const o = { at: here(places[places.length >> 1]), asleep: 0.8, turn: level * 0.15 };
    if (level < 2) {
      // the limb itself: pale, and nothing shows through it
      pad.put(path, {
        ...o,
        w: w * 1.02,
        kind: BROAD,
        flags: BODY | HUSH,
        dye: BARK,
        tone: 0.42,
        load: 1.4,
        seed: roll(),
        id: 30 + level * 9 + ((roll() * 8) | 0),
      });
      // and the brush dragged up it, dry, two or three times
      for (const [off, wide, tone, load, dip] of level
        ? [
            [0.08, 0.9, 1.15, 0.94, 0.55],
            [-0.4, 0.4, 0.6, 0.6, 0],
          ]
        : [
            [0.06, 0.94, 0.8, 0.78, 0.85],
            [0.45, 0.5, 0.8, 0.7, 0.6],
            [-0.3, 0.62, 0.55, 0.5, 0.2],
          ])
        pad.put(path, {
          ...o,
          w: w * wide,
          shift: w * off,
          kind: BROAD,
          tone,
          load: load * roll.in(0.92, 1.08),
          dip,
          seed: roll(),
        });
      // its two edges, one heavy, one broken
      pad.put(path, { ...o, w: w * 0.1 + 0.012, shift: w * 0.98, tone: 1.5, load: 1.15, seed: roll() });
      pad.put(path, { ...o, w: w * 0.055 + 0.008, shift: -w * 0.98, tone: 1.2, load: 0.72, seed: roll() });
      if (!level) bark(path, w, o);
    } else
      pad.put(path, {
        ...o,
        w,
        kind: level === 2 ? BROAD : LINE,
        tone: 1.4,
        load: level === 2 ? 1.5 : 1.45,
        seed: roll(),
      });
    if (level >= 1) twigs.push({ places, w, level });
  }
  const on = (path, s) => {
    const k = s | 0;
    return [0, 1, 2].map((n) => mix(path[k][n], path[k + 1][n], s - k));
  };
  // scales and knots on the old wood
  function bark(path, w, o) {
    for (let i = 0; i < 46; i++) {
      const pivot = on(path, roll() * (path.length - 1.01));
      const x = roll.in(-0.85, 0.9) * w;
      const r = w * roll.in(0.1, 0.26);
      const turn = roll.in(0, 6.28);
      const arc = Array.from({ length: 5 }, (_, n) => {
        const f = turn + (n / 4) * roll.in(2.2, 3.6);
        return [x + Math.cos(f) * r * 0.8, Math.sin(f) * r * 1.3, w * 0.2, 1];
      });
      pad.put(arc, {
        ...o,
        pivot,
        flags: FACES,
        w: w * 0.028,
        kind: roll() < 0.5 ? TAPER : SWELL,
        tone: 1.3,
        load: 0.95,
        seed: roll(),
        short: true,
      });
    }
    for (let i = 0; i < 26; i++) {
      const pivot = on(path, roll() * (path.length - 1.01));
      const x = (roll() < 0.6 ? -1 : 1) * w * roll.in(0.7, 0.96);
      const r = w * roll.in(0.05, 0.12);
      pad.put(
        [
          [x, 0, 0],
          [x, r * 1.5, 0],
        ],
        {
          ...o,
          pivot,
          flags: FACES,
          w: r,
          kind: DAB,
          tone: 1.4,
          dye: roll() < 0.4 ? NEEDLE : SUMI,
          load: 1.2,
          seed: roll(),
          short: true,
        },
      );
    }
  }

  const trunk = limb(roll, at, dir, high, { bend: 0.42, up: 0.16, flat: 0.15 });
  grow(trunk, high * girth, 0);
  for (const [i, [joint, d, l]] of (limbs ?? []).entries()) {
    // a limb begins behind the trunk, so that the trunk covers where it was set down
    const behind = (p) => add(p, [0, 0, 1], -high * girth * 1.3);
    const arm = [
      behind(trunk[joint - 1]),
      ...limb(roll, behind(trunk[joint]), d, high * l, { bend: 0.36, up: 0.03, flat: 0.25, joints: 6 }),
    ];
    grow(arm, high * girth * mix(0.46, 0.3, i / limbs.length), 1);
    // side limbs, then shoots that stand straight up out of them
    for (let j = 2; j < arm.length; j++) {
      const s = j % 2 ? 1 : -1;
      const along = unit(add(arm[j], arm[j - 1], -1));
      const out = unit(add(add(along, cross(along, [0, 0, 1]), s * roll.in(0.6, 1.2)), [0, 1, 0], 0.15));
      const sub = limb(roll, arm[j], out, high * l * roll.in(0.22, 0.42), {
        bend: 0.4,
        up: 0.06,
        flat: 0.3,
        joints: 5,
      });
      grow(sub, high * girth * 0.1 * mix(1, 0.6, j / arm.length), 2);
      for (let m = 1; m < sub.length; m++)
        if (roll() < 0.8) {
          const shoot = limb(
            roll,
            sub[m],
            [roll.in(-0.5, 0.5), roll.in(0.5, 1), roll.in(-0.3, 0.3)],
            high * roll.in(0.04, 0.12),
            { bend: 0.22, up: 0.05, joints: 3 },
          );
          grow(shoot, high * girth * 0.034, 3);
        }
    }
  }

  // flowers sit on the thin wood, in twos and threes, and not everywhere: a painter leaves the branch its line
  const f = high * 0.0125;
  for (const { places, level } of twigs) {
    const count = [0, 5, 6, 2][level] * bloom;
    for (let i = 0; i < count; i++) {
      const p = on(places, clamp(roll.in(level === 1 ? 0.45 : 0.25, 1)) * (places.length - 1.01));
      const group = 1 + ((roll() * 3) | 0);
      for (let q = 0; q < group; q++) {
        // some in front of the wood and of each other, some behind
        const c = add(p, [roll.in(-1, 1) * f * 2.4, roll.in(-0.9, 1.3) * f * 2, roll.in(-0.11, 0.09) * high]);
        if (roll() < 0.2) bud(c, f);
        else flower(c, f * roll.in(0.8, 1.3));
      }
    }
  }
  function bud(pivot, r) {
    const a = roll.in(0, 6.28);
    pad.put(
      [
        [0, 0, 0],
        [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 0],
      ],
      {
        at: here(pivot),
        pivot,
        w: r * 0.42,
        kind: DAB,
        dye: BUD,
        tone: 1,
        load: 1.3,
        flags: GROWS | FACES,
        seed: roll(),
        short: true,
        turn: roll.in(0, 0.5),
      },
    );
  }
  function flower(pivot, r) {
    const open = roll.in(0, 6.28);
    const tilt = roll.in(0.55, 1);
    const lean = roll.in(-0.6, 0.6);
    const id = 60 + ((roll() * 120) | 0);
    const blush = roll.in(0.5, 1.2);
    const o = { at: here(pivot), pivot, short: true, turn: roll.in(0, 0.7) };
    const petal = (a, d, near) => {
      const [x, y] = [Math.cos(a) * d, Math.sin(a) * d * tilt];
      return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean), near];
    };
    for (let k = 0; k < 5; k++) {
      const a = open + k * 1.2566 + roll.in(-0.1, 0.1);
      const l = r * roll.in(0.9, 1.12);
      pad.put([petal(a, r * 0.12, 0), petal(a, l, 0)], {
        ...o,
        w: r * 0.46,
        kind: DAB,
        dye: PETAL_PALE,
        tone: 1,
        load: 1.4,
        flags: GROWS | BODY | HUSH | FACES,
        id: id + k,
        seed: roll(),
      });
      pad.put([petal(a, r * 0.12, r * 0.2), petal(a, l, r * 0.2)], {
        ...o,
        w: r * 0.45,
        kind: DAB,
        dye: PETAL,
        tone: roll.in(0.22, 0.8) * blush,
        load: 1.5,
        flags: GROWS | FACES,
        seed: roll(),
      });
    }
    for (let k = 0; k < 5; k++) {
      const a = open + k * 1.26 + roll.in(-0.2, 0.2);
      pad.put([petal(a, r * 0.05, r * 0.5), petal(a, r * roll.in(0.35, 0.55), r * 0.5)], {
        ...o,
        w: r * 0.03,
        dye: BUD,
        tone: 0.85,
        load: 1.3,
        flags: GROWS | FACES,
        seed: roll(),
      });
    }
  }
  // every place a brush could touch: where it is, and where that is on the map
  const touch = [trunk, ...twigs.filter((t) => t.level < 3).map((t) => t.places)]
    .flat()
    .map((p) => ({ p, at: here(p) }));
  return { trunk, touch };
}

// a pine: a leaning trunk, a few level arms, and on each a cloud of needles that all point up and out
export function pine(pad, { at, high, lean = 0.2, seed = 1, clouds = 6 }) {
  const roll = dice(seed);
  const o = { at: [at[0], at[2]], asleep: 0.75 };
  const right = [1, 0, 0];
  const n = 6;
  const trunk = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const x = high * (lean * t + 0.09 * Math.sin(t * 5.2 + seed) * (0.3 + t));
    return [...add(add(at, right, x), [0, 1, 0], high * t * 0.94), mix(1.1, 0.34, t) * roll.in(0.85, 1.15)];
  });
  const w = high * 0.034;
  pad.put(trunk, {
    ...o,
    w,
    kind: BROAD,
    flags: BODY,
    dye: BARK,
    tone: 1,
    load: 0.85,
    seed: roll(),
    id: 20 + ((roll() * 20) | 0),
  });
  pad.put(trunk, { ...o, w: w * 0.26, shift: w * 0.8, tone: 1.4, load: 1, seed: roll() });
  pad.put(trunk, { ...o, w: w * 0.13, shift: -w * 0.85, tone: 1.1, load: 0.7, seed: roll() });
  for (let i = 0; i < clouds; i++) {
    const t = i === clouds - 1 ? 1 : mix(0.42, 0.96, i / (clouds - 1)) + roll.in(-0.04, 0.04);
    const k = Math.min(n - 1, (t * n) | 0);
    const root = [0, 1, 2].map((a) => mix(trunk[k][a], trunk[k + 1][a], t * n - k));
    const s = i === clouds - 1 ? 0 : i % 2 ? 1 : -1;
    const reach = high * mix(0.36, 0.13, t) * roll.in(0.8, 1.25);
    const c = add(add(root, right, s * reach), [0, 1, 0], high * roll.in(0.0, 0.05));
    if (s)
      pad.put(
        [
          [...root, 1],
          [...add(add(root, right, s * reach * 0.45), [0, 1, 0], -high * 0.012), 0.8],
          [...c, 0.4],
        ],
        { ...o, w: w * 0.34, tone: 1.4, load: 1.1, seed: roll(), turn: 0.2 },
      );
    cloud(c, high * mix(0.23, 0.14, t) * roll.in(0.85, 1.15), i);
  }
  function cloud(pivot, r, i) {
    const turn = i * 0.09;
    pad.put(
      [
        [-r, 0, 0, 0.55],
        [0, r * 0.16, 0, 1],
        [r, 0, 0, 0.55],
      ],
      {
        ...o,
        pivot,
        w: r * 0.36,
        kind: SWELL,
        flags: BODY | HUSH | GROWS | FACES,
        dye: PAD,
        tone: 0.95,
        load: 1.4,
        seed: roll(),
        id: 200 + ((roll() * 50) | 0),
        turn,
      },
    );
    const fans = 9;
    for (let j = 0; j < fans; j++) {
      const px = mix(-0.92, 0.92, (j + 0.5) / fans);
      const [x, y] = [px * r, r * (0.18 * Math.sqrt(1 - px * px) - 0.12 + roll.in(-0.06, 0.06))];
      for (let m = 0; m < 9; m++) {
        const a = mix(0.12, 3.02, m / 8) + roll.in(-0.09, 0.09);
        const l = r * 0.36 * roll.in(0.75, 1.15) * mix(0.7, 1, Math.sin(a));
        pad.put(
          [
            [x, y, 0],
            [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.95, 0],
          ],
          {
            ...o,
            pivot,
            asleep: 0.42,
            w: high * 0.0034,
            kind: TAPER,
            dye: m % 4 ? NEEDLE : SUMI,
            tone: roll.in(0.9, 1.4),
            load: 1,
            short: true,
            seed: roll(),
            turn: roll.in(turn, 1),
            flags: FACES | (m % 3 ? GROWS : 0),
          },
        );
      }
    }
  }
}

// long leaves from one root, each a single movement: press, lift, turn, press, and away
export function orchid(pad, at, size, seed) {
  const roll = dice(seed);
  for (let i = 0; i < 13; i++) {
    const s = i % 2 ? 1 : -1;
    const long = size * roll.in(0.55, 1.15);
    const lean = s * roll.in(0.15, 1.05);
    const fall = roll.in(0.3, 1.1) * Math.abs(lean);
    const x = roll.in(-0.09, 0.09) * size;
    const places = Array.from({ length: 8 }, (_, k) => {
      const t = k / 7;
      return [
        x + lean * long * t ** 1.25,
        long * (t * 0.95 - fall * t ** 2.6),
        0,
        [0.55, 0.95, 1.1, 0.62, 0.85, 1.05, 0.6, 0.12][k],
      ];
    });
    pad.put(places, {
      pivot: at,
      w: size * 0.021 * roll.in(0.8, 1.25),
      kind: BROAD,
      tone: roll.in(0.95, 1.5),
      load: roll.in(0.8, 1.15),
      dye: i % 3 ? NEEDLE : SUMI,
      asleep: 0.9,
      flags: FACES | SWAYS | (i % 3 ? GROWS : 0),
      seed: roll(),
      turn: roll.in(0, 0.7),
    });
  }
}
