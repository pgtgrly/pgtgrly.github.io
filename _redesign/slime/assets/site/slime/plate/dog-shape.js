/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot dog, as the yellow mould grows him: he is the end of a vein, so his tail goes down into it.
import { mix } from '../../kit/shape.js';
import { pen, eyes, turn } from './figure.js';

const YELLOW = 0.02,
  ORANGE = 0.5,
  RED = 0.95;

// One unit is his height, standing. He looks to the right.
// p: { run (0 to 1), phase, sit, low (creeping), nod, look, shut, glad, wide, wag, ear, paw, chew }
export const dogParts = (p) => {
  const d = pen(YELLOW),
    r = p.run,
    s = p.sit,
    f = p.phase,
    bounce = r * 0.05 * Math.sin(f * 2),
    hip = [mix(-0.25, -0.2, s), mix(0.42, 0.21, s) - p.low * 0.1 + bounce],
    sho = [mix(0.17, 0.12, s) + r * 0.03, mix(0.45, 0.47, s) - p.low * 0.14 - bounce];
  // the tail, which is the vein he came from
  const g = Math.sin(p.wag) * (0.03 + 0.09 * p.happy);
  d.limb(
    [
      [hip[0] - 0.1, hip[1] + 0.03],
      [hip[0] - 0.25, hip[1] + mix(0.15, 0.06, r) + g],
      [hip[0] - 0.39, mix(0.2, 0.3, r) + g * 1.6],
      [hip[0] - 0.5, mix(0.05, 0.12, r) + g * 0.6],
      [hip[0] - 0.68, 0.0],
    ],
    0.034,
    { to: 0.05 },
  );
  const leg = (from, at, off, back) => {
    const a = f + off,
      foot = [
        from[0] + at + r * 0.2 * Math.cos(a) - (back ? r * 0.03 : 0),
        0.055 + r * Math.max(0, Math.sin(a)) * 0.15,
      ],
      knee = [(from[0] + foot[0]) / 2 + (back ? -0.045 : 0.03), (from[1] + foot[1]) / 2];
    return [from, knee, foot];
  };
  const paw = (points, o) => {
    d.limb(points, 0.068, { to: 0.052, ...o });
    const e = points.at(-1);
    d.bar(e, [e[0] + 0.05, e[1] - 0.005], 0.055, o);
  };
  // the legs on the far side
  const far = { tint: 0.3, thick: 2.6 };
  if (s < 0.5) paw(leg([hip[0] + 0.05, hip[1] - 0.03], 0.05, 0.6, true), far);
  paw(leg([sho[0] + 0.05, sho[1] - 0.1], 0.07, 3.6, false), far);
  // body
  d.bar(hip, sho, mix(0.165, 0.185, s), { to: 0.15 });
  // the legs on this side, and the pad on his hip
  if (s >= 0.5) {
    d.bar([hip[0] + 0.02, hip[1] - 0.04], [hip[0] + 0.12, 0.11], 0.13, { to: 0.075 });
    d.bar([hip[0] + 0.12, 0.052], [hip[0] + 0.24, 0.05], 0.052);
  } else {
    d.dab([hip[0], hip[1] - 0.03], 0.125);
    paw(leg([hip[0] - 0.02, hip[1] - 0.05], 0.02, 0, true));
  }
  const up = p.paw;
  if (up > 0.02)
    paw([
      [sho[0] + 0.02, sho[1] - 0.1],
      [sho[0] + 0.12, sho[1] - 0.16 + up * 0.06],
      [sho[0] + 0.2, mix(0.055, sho[1] - 0.06, up)],
    ]);
  else paw(leg([sho[0], sho[1] - 0.1], 0.03, 3.0, false));
  const h = [hip[0] - 0.02, hip[1] + 0.0];
  for (const [x, y] of [
    [0.05, 0],
    [0, 0.05],
  ])
    d.bar([h[0] - x, h[1] - y], [h[0] + x, h[1] + y], 0.02, { tint: ORANGE, thick: 4.6 });
  // neck and collar
  const neck = [sho[0] + mix(0.14, 0.09, s) + r * 0.04, sho[1] + mix(0.2, 0.25, s) - r * 0.05 - p.low * 0.08],
    tilt = p.nod * 0.45 - r * 0.08 + p.chew * 0.1,
    head = (x, y) => turn([x, y], tilt, [neck[0] + 0.07, neck[1] + 0.13]);
  d.bar([sho[0] + 0.02, sho[1] + 0.02], neck, 0.12, { to: 0.1 });
  const c = [mix(sho[0], neck[0], 0.62), mix(sho[1], neck[1], 0.62)];
  d.bar([c[0] - 0.09, c[1] + 0.045], [c[0] + 0.1, c[1] - 0.045], 0.035, { tint: RED, thick: 4.2 });
  // the feeler, the head, the muzzle
  d.limb([head(-0.03, 0.15), head(-0.05, 0.26)], 0.017);
  d.dab(head(-0.05, 0.285), 0.038, { tint: RED, thick: 4 });
  d.bar(head(-0.085, 0.005), head(0.085, 0), 0.19, { to: 0.18, thick: 4 });
  d.bar(head(0.14, -0.085 - p.chew * 0.02), head(0.22, -0.09 - p.chew * 0.03), 0.095, {
    to: 0.085,
    thick: 4,
  });
  d.dab(head(0.29, -0.055), 0.034, { tint: RED, thick: 4 });
  // his screen, and two eyes
  d.hole(head(-0.02, 0.035), head(0.105, 0.035), 0.105);
  eyes(d, head(0.043, 0.035), {
    gap: 0.062,
    h: 0.085,
    r: 0.026,
    shut: p.shut,
    glad: p.glad,
    wide: p.wide,
    look: p.look,
    tint: 0.04,
  });
  // the one ear that hangs
  const e = p.ear;
  d.limb(
    [head(-0.13, 0.13), head(-0.21 - e * 0.07, 0.06 + e * 0.05), head(-0.23 - e * 0.13, -0.07 + e * 0.12)],
    0.055,
    {
      to: 0.075,
      tint: ORANGE,
    },
  );
  return d.out;
};
export const mouth = (p) => [mix(0.17, 0.12, p.sit) + 0.5, mix(0.68, 0.72, p.sit) - p.low * 0.22]; // where he holds things
export const behind = 0.9; // how far behind him his tail meets the ground
