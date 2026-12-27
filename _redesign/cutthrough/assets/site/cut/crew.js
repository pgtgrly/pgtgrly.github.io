/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as openings in the paper. Feet on y = 0, up is minus, facing right. What is left standing inside them
// (eyes, a nose, the strip under a chin) is paper, so a face can be read with a whole field behind it.
// A gap takes away one layer, so it has to lie where the pieces are one deep, or be cut once for each.
import { TAU, bow, clamp, gap, limb, mix, oval, rect, smooth, up } from './shapes.js';
// a box with round corners about a middle, leaning by a
const block = (x, y, w, h, r, a = 0) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return rect(-w / 2, -h / 2, w, h, r).map(([u, v]) => [x + u * c - v * s, -y + u * s + v * c]);
};
// Fetch's head, about its middle: a box with a muzzle, two ears that hang and swing, an aerial with a ball on it
function dog(x, y, t, { tilt = 0, swing = 0, blink = 0 } = {}) {
  const c = Math.cos(tilt),
    s = Math.sin(tilt),
    at = (u, v) => [x + u * c + v * s, y - u * s + v * c],
    b = (u, v, ...a) => {
      const p = at(u, v);
      return block(p[0], p[1], ...a, tilt);
    },
    ear = (side, k) => {
      const a = at(side * 0.31, 0.2),
        w = side * (0.13 + 0.1 * k);
      return limb(
        up([a, [a[0] + w * 0.75, a[1] - 0.13], [a[0] + w, a[1] - 0.33 + 0.1 * k]]),
        [0.12, 0.2, 0.17],
      );
    },
    top = at(-0.04, 0.25),
    ball = at(-0.08 + 0.02 * Math.sin(t * 3), 0.47),
    nose = at(0.08, -0.09);
  return [
    b(0, 0, 0.66, 0.54, 0.13),
    b(0.08, -0.15, 0.34, 0.24, 0.11),
    ...ear(-1, swing),
    ...ear(1, swing),
    ...limb(up([top, ball]), 0.045),
    oval(ball[0], -ball[1], 0.062),
    ...[-0.04, 0.19].map((u) => {
      const e = at(u, 0.08);
      return gap(oval(e[0], -e[1], 0.042, blink ? 0.012 : 0.078, 0, 18));
    }),
    ...[0, 1].map(() => gap(oval(nose[0], -nose[1], 0.055, 0.04, 0, 18))),
  ];
}
const winks = (t) => t % 4.3 < 0.13;

// step counts paces, go is 0 standing and 1 walking
export function fetch({ step = 0, go = 0, t = 0 } = {}) {
  const bob = 0.02 * Math.sin(step * TAU * 2) * go,
    out = [block(-0.1, 0.72 + bob, 1.22, 0.46, 0.17, 0.02 * Math.sin(step * TAU) * go)],
    foot = (ph) => {
      ph = (((step + ph) % 1) + 1) % 1;
      const D = 0.6;
      if (ph < D) return [mix(0.25, -0.25, ph / D) * go, 0];
      const k = (ph - D) / (1 - D);
      return [mix(-0.25, 0.25, smooth(0, 1, k)) * go, 0.17 * Math.sin(k * Math.PI) * go];
    };
  for (const [ph, x, side] of [
    [0, -0.6, 1],
    [0.5, -0.42, 1],
    [0.25, 0.24, -1],
    [0.75, 0.42, -1],
  ]) {
    const [fx, fy] = foot(ph),
      hip = [x, 0.62 + bob],
      [k, e] = bow(...hip, x + fx - 0.02, fy + 0.12, 0.27, 0.27, side);
    out.push(
      ...limb(up([hip, k, e]), [0.21, 0.16, 0.14]),
      block(x + fx + 0.03, fy + 0.065, 0.24, 0.13, 0.055),
    );
  }
  const wag = Math.sin(t * (5 + 5 * go)) * 0.09,
    tail = [];
  for (let i = 0; i <= 12; i++) {
    const k = i / 12;
    tail.push([-0.66 - 0.2 * Math.sin(k * 2.2) + wag * k * k, 0.86 + bob + 0.46 * k]);
  }
  out.push(...limb(up(tail), (k) => mix(0.13, 0.07, k)));
  out.push(
    ...dog(0.5, 1.265 + bob * 1.6, t, {
      swing: go * (0.5 + 0.5 * Math.sin(step * TAU * 2)),
      tilt: 0.03 * Math.sin(t * 0.9),
      blink: winks(t),
    }),
  );
  return out;
}

export function sitting({ t = 0 } = {}) {
  const s = 0.012 * Math.sin(t * 1.6),
    wag = 0.16 * Math.sin(t * 6),
    out = [
      ...limb(
        up([
          [-0.2, 0.26],
          [0, 0.56 + s],
        ]),
        [0.56, 0.44],
      ),
      block(0.07, 0.72 + s, 0.38, 0.4, 0.14, 0.12),
      block(-0.12, 0.085, 0.5, 0.17, 0.08),
      ...limb(
        up([
          [0.16, 0.6],
          [0.2, 0.1],
        ]),
        [0.24, 0.17],
      ),
      block(0.24, 0.065, 0.25, 0.13, 0.055),
      ...limb(
        up([
          [-0.42, 0.12],
          [-0.62, 0.2 + wag * 0.4],
          [-0.74, 0.4 + wag],
        ]),
        [0.13, 0.1, 0.07],
      ),
    ];
  out.push(
    ...dog(0.17, 1.255 + s * 2, t, {
      tilt: 0.1 + 0.05 * Math.sin(t * 0.7),
      swing: 0.12,
      blink: winks(t + 1),
    }),
  );
  return out;
}

// arm: 0 by his side, 1 up and waving
export function botch({ t = 0, arm = 0 } = {}) {
  const s = 0.014 * Math.sin(t * 1.3),
    a = 0.05 * Math.sin(t * 0.8) - 0.04,
    hx = 0.02,
    hy = 1.34 + s,
    c = Math.cos(a),
    n = Math.sin(a),
    at = (u, v) => [hx + u * c + v * n, hy - u * n + v * c],
    head = (u, v, ...q) => {
      const p = at(u, v);
      return block(p[0], p[1], ...q, a);
    },
    top = at(0.08, 0.3),
    bent = at(0.1, 0.46),
    ball = at(0.3, 0.54),
    up1 = clamp(arm),
    wave = up1 * (0.28 * Math.sin(t * 9)),
    out = [];
  for (const d of [-1, 1]) {
    out.push(
      ...limb(
        up([
          [d * 0.17, 0.42],
          [d * 0.18, 0.14],
        ]),
        0.13,
      ),
      block(d * 0.2, 0.08, 0.32, 0.16, 0.075),
    );
  }
  out.push(block(0, 0.66 + s, 0.66, 0.56, 0.15));
  const hand = [mix(0.56, 0.76, up1) + wave * 0.6, mix(0.42, 1.12, up1) + s];
  for (const P of [
    [
      [-0.3, 0.8 + s],
      [-0.52, 0.64 + s],
      [-0.55, 0.42 + s],
    ],
    [[0.3, 0.8 + s], [mix(0.52, 0.64, up1), mix(0.64, 0.8, up1) + s], hand],
  ])
    out.push(...limb(up(P), 0.12), oval(P[2][0], -P[2][1], 0.105));
  out.push(
    head(0, 0, 1.02, 0.66, 0.17),
    head(-0.55, 0, 0.12, 0.28, 0.05),
    head(0.55, 0, 0.12, 0.28, 0.05),
    ...limb(up([top, bent, ball]), 0.05),
    oval(ball[0], -ball[1], 0.075),
  );
  const shut = winks(t + 2.2);
  for (const u of [-0.17, 0.25]) {
    const e = at(u, 0.03);
    out.push(gap(oval(e[0], -e[1], 0.068, shut ? 0.016 : 0.12, 0, 20)));
  }
  const m = [
    [-0.02, -0.16],
    [0.1, -0.16],
  ].map(([u, v]) => at(u, v));
  out.push(gap(block((m[0][0] + m[1][0]) / 2, m[0][1], 0.13, 0.03, 0.014, a)));
  // the round light on his front is paper too
  out.push(gap(oval(0, -(0.66 + s), 0.12, 0.12, 0, 24)), oval(0, -(0.66 + s), 0.07, 0.07, 0, 20));
  return out;
}
