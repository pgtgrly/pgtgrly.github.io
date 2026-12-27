/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One dial, 0 to 1: spots, then stripes, then a maze. C is the only number in the reaction that has to change; lines is how strongly the coat starts out banded.
const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));
export const KINDS = [0.12, 0.5, 0.92];
export const dial = (v) => ({
  C:
    v < 0.33
      ? mix(0.45, 0.22, v / 0.33)
      : v < 0.66
        ? mix(0.22, 0.04, (v - 0.33) / 0.33)
        : mix(0.04, 0, (v - 0.66) / 0.34),
  lines: Math.max(0, 1 - Math.abs(v - 0.5) / 0.2) * 0.6,
});
export const called = (v) => (v < 0.3 ? 'spots' : v < 0.7 ? 'stripes' : 'maze');
