/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rhythm of the hill, and how it is learnt from taps. Only numbers: nothing here draws, so it can be tried with a
// made-up clock.
//
//   const b = beat();
//   b.at(t)          how far through a beat, 0 to 1. At 0 all of them flash
//   b.tap(t)         somebody tapped. True when that has given the hill another rhythm
//   flash(x, every)  how bright a firefly is, 0 to 1, when `x` of its beat has gone by
//
// Flashing can hurt people. So a beat never takes less than a second, a faster hand counts as half or a quarter of it, and
// a flash needs a fifth of a second to rise and more than half a second to fall.
export const FASTEST = 1.05,
  SLOWEST = 2.9,
  BOTH = 2; // seconds: from here on there is time for an answer between two beats
const REST = 2.2, // how long a beat takes when nobody has asked for another
  RISE = 0.2,
  STAY = 0.12,
  FALL = 0.66,
  FORGET = 3.4, // seconds without a tap: the next one begins a new rhythm
  UNEVEN = 1.55, // the longest gap may be so many times the shortest
  KEPT = 5; // taps that are looked at
const { min, max } = Math;
const soft = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function flash(x, every) {
  const t = (x + RISE / every) % 1,
    s = t * every,
    stay = STAY + max(0, every - 1.5) * 0.55, // a slow beat leaves time to read what they write
    fall = min(FALL, every - RISE - stay - 0.05);
  return soft(s / RISE) * (1 - soft((s - RISE - stay) / fall));
}

export function beat({ every = REST, from = 0 } = {}) {
  let taps = [];
  const b = {
    every,
    from,
    taught: 0, // how often somebody has given it a rhythm
    at(t) {
      const x = ((t - b.from) / b.every) % 1;
      return x < 0 ? x + 1 : x;
    },
    // is there room for the ones behind to answer half way?
    get answers() {
      return b.every >= BOTH;
    },
    tap(t) {
      if (taps.length && t - taps.at(-1) > FORGET) taps = [];
      taps.push(t);
      taps = taps.slice(-KEPT);
      if (taps.length < 3) return false;
      const gaps = taps.slice(1).map((v, i) => v - taps[i]);
      if (max(...gaps) > min(...gaps) * UNEVEN || min(...gaps) < 0.09) return false;
      let long = (taps.at(-1) - taps[0]) / gaps.length;
      while (long < FASTEST) long *= 2;
      while (long > SLOWEST) long /= 2;
      b.every = max(FASTEST, long);
      b.from = t;
      b.taught++;
      return true;
    },
  };
  return b;
}
