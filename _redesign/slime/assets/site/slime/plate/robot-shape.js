/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot, as the orange mould grows him: a head that is mostly a hole with two eyes in it, a drop on a bent stalk, and a mug of oats.
import { mix } from '../../kit/shape.js';
import { pen, eyes } from './figure.js';

const ORANGE = 0.5,
  PALE = 0.12,
  RED = 0.95;

// One unit is his height to the top of the head.
// p: { breath, nod, look, shut, glad, wide, arm (0 down, 1 thrown up), mug (0 low, 1 held out), wave (0 to 1), step (-1 to 1), bend, sway }
export const robotParts = (p) => {
  const d = pen(ORANGE),
    b = p.breath * 0.012,
    step = p.step,
    hx = p.sway * 0.05 + p.nod * 0.05,
    hy = 0.7 + b - p.bend * 0.1 - Math.abs(p.nod) * 0.015,
    head = (x, y) => [hx + x + y * p.nod * -0.12, hy + y + x * p.nod * -0.16];
  // the stalk on his head, with a drop at the end that comes after
  const s = p.drop;
  d.limb([head(-0.03, 0.2), head(-0.07, 0.36), head(0.0 + s * 0.05, 0.44)], 0.022, { to: 0.016 });
  d.dab(head(0.03 + s * 0.08, 0.455), 0.05, { tint: RED, thick: 4 });
  // ears
  for (const e of [-1, 1]) d.bar(head(e * 0.415, -0.035), head(e * 0.415, 0.035), 0.075, { tint: 0.75 });
  // legs and feet
  for (const e of [-1, 1]) {
    const up = Math.max(0, e * step) * 0.07;
    d.limb(
      [
        [e * 0.1, 0.2 + b],
        [e * 0.115, 0.08 + up],
      ],
      0.066,
      { tint: 0.7 },
    );
    d.bar([e * 0.105, 0.045 + up], [e * 0.2, 0.042 + up], 0.052);
  }
  // the arm at the back: hangs, or waves
  const w = p.wave,
    beat = Math.sin(p.time * 9) * 0.07 * w;
  d.limb(
    [
      [-0.17, 0.4 + b],
      [mix(-0.29, -0.42, w), mix(0.3, 0.42, w) + b],
      [mix(-0.3, -0.47, w) + beat, mix(0.2, 0.62, w) + b],
    ],
    0.05,
    { to: 0.046, tint: 0.7 },
  );
  d.dab([mix(-0.3, -0.475, w) + beat, mix(0.18, 0.65, w) + b], 0.06);
  // body, and a pale tummy
  d.bar([0, 0.37 + b - p.bend * 0.05], [0, 0.25], 0.165, { to: 0.19 });
  d.bar([-0.02, 0.265 + b], [0.02, 0.265 + b], 0.1, { tint: PALE, thick: 4 });
  // head, screen, eyes
  d.bar(head(-0.165, 0), head(0.165, 0), 0.25, { thick: 4 });
  d.hole(head(-0.145, -0.005), head(0.145, -0.005), 0.178);
  eyes(d, head(0, -0.005), {
    gap: 0.115,
    h: 0.13,
    r: 0.038,
    shut: p.shut,
    glad: p.glad,
    wide: p.wide,
    look: p.look,
    tint: 0.04,
  });
  // the arm in front, and the mug
  const a = p.arm,
    m = p.mug,
    hand = [mix(0.33, 0.44, m) - a * 0.03, mix(0.3, 0.38, m) + a * 0.3 + b];
  d.limb([[0.17, 0.4 + b], [mix(0.3, 0.33, m), 0.27 + a * 0.12 + b], hand], 0.052, { to: 0.048, tint: 0.7 });
  const cup = [hand[0] + 0.045, hand[1] + 0.05],
    t = a * 0.7;
  d.limb(
    [
      [cup[0] + 0.07, cup[1] + 0.06],
      [cup[0] + 0.15, cup[1] + 0.045],
      [cup[0] + 0.14, cup[1] - 0.045],
      [cup[0] + 0.06, cup[1] - 0.05],
    ],
    0.02,
    { tint: PALE },
  );
  d.bar([cup[0] - t * 0.04, cup[1] + 0.055], [cup[0], cup[1] - 0.045], 0.092, {
    to: 0.078,
    tint: PALE,
    thick: 4,
  });
  d.hole(
    [cup[0] - 0.045 - t * 0.05, cup[1] + 0.105],
    [cup[0] + 0.045 - t * 0.05, cup[1] + 0.105 - t * 0.03],
    0.03,
  );
  d.dab([hand[0], hand[1]], 0.06);
  return d.out;
};
// where an oat leaves the mug, in his own space
export const lip = (p) => [mix(0.33, 0.44, p.mug) + 0.045, mix(0.3, 0.38, p.mug) + p.arm * 0.33 + 0.2];
