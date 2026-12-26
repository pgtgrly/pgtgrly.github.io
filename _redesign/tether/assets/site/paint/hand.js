/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How thick the brush is for what, given for 118 pixels to a unit and for a picture the size of a wide window; `strokes` makes them fit another size.
const SKY = [
  { long: 520, wide: 110, count: 900, vary: 0.1, dry: 0.3, cross: 0.5, wander: 0.5, follow: 0.2 },
  { long: 300, wide: 52, count: 3200, vary: 0.13, dry: 0.7, cross: 0.3, wander: 0.7, follow: 0.3 },
  { long: 130, wide: 20, count: 5000, vary: 0.12, dry: 0.9, cross: 0.2, worth: 0.02, anyway: 0.22 },
  { long: 16, wide: 6, count: 30000, vary: 0.04, dry: 0.2, cross: 0.2, worth: 0.05, anyway: 0, follow: 0.2 },
  { long: 9, wide: 3.4, count: 70000, vary: 0.02, dry: 0.1, cross: 0.16, worth: 0.1, anyway: 0, follow: 0.2 },
];
const CLOUD = [
  { long: 190, wide: 60, count: 4000, vary: 0.08, dry: 0.3, cross: 0.3, wander: 0.7, follow: 0.9 },
  {
    long: 100,
    wide: 27,
    count: 16000,
    vary: 0.1,
    dry: 0.65,
    cross: 0.16,
    worth: 0.025,
    anyway: 0.35,
    wander: 0.5,
    follow: 1,
  },
  { long: 46, wide: 11, count: 40000, vary: 0.1, dry: 0.6, cross: 0.11, worth: 0.04, anyway: 0.1, follow: 1 },
  { long: 18, wide: 4.2, count: 70000, vary: 0.05, dry: 0.4, cross: 0.09, worth: 0.07, anyway: 0, follow: 1 },
];
const WORK = [
  { long: 120, wide: 34, count: 26000, vary: 0.07, dry: 0.3, cross: 0.22, wander: 0.25, follow: 0.5 },
  {
    long: 70,
    wide: 13,
    count: 60000,
    vary: 0.1,
    dry: 0.65,
    cross: 0.13,
    worth: 0.03,
    anyway: 0.3,
    wander: 0.3,
    follow: 0.85,
  },
  {
    long: 30,
    wide: 6,
    count: 90000,
    vary: 0.07,
    dry: 0.5,
    cross: 0.1,
    worth: 0.055,
    anyway: 0.05,
    follow: 1,
  },
  {
    long: 14,
    wide: 3,
    count: 160000,
    vary: 0.04,
    dry: 0.3,
    cross: 0.085,
    worth: 0.08,
    anyway: 0,
    follow: 1,
    rag: 0.8,
  },
  {
    long: 7,
    wide: 1.8,
    count: 160000,
    vary: 0.02,
    dry: 0.2,
    cross: 0.08,
    worth: 0.12,
    anyway: 0,
    follow: 1,
    rag: 0.2,
  },
];
export const HANDS = { sky: SKY, cloud: CLOUD, near: CLOUD.slice(0, 3), work: WORK };
const PLACE = 225; // square units the counts were made for
const FINEST = 1.5; // pixels: a thinner stroke than this is not worth laying

/** The passes for a picture of `area` square units at `scale` pixels to one. */
export const strokes = (hand, scale, area) => {
  const k = scale / 118;
  return HANDS[hand]
    .filter((p) => p.wide * k > FINEST || p.wide > 12)
    .map((p) => ({
      ...p,
      long: p.long * k,
      wide: Math.max(1.6, p.wide * k),
      count: Math.ceil((p.count * area) / PLACE),
    }));
};
