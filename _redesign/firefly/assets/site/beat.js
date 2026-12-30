/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rhythm of the hill, and how it is learnt from taps. Only numbers: nothing here draws, so it can be tried with a
// made-up clock.
//
//   const b = beat();
//   b.at(t)          how far through a beat, 0 to 1. At 0 all of them flash
//   b.strike(t)      all of them, as soon as that is allowed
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
  EARLY = 0.03,
  FORGET = 3.4, // seconds without a tap: the next one begins a new rhythm
  UNEVEN = 1.55, // the longest gap may be so many times the shortest
  KEPT = 5; // taps that are looked at
const { min, max } = Math;
const soft = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// seconds from the strike until it is dark again
const lasts = (every) => stays(every) + fades(every);
const stays = (every) => STAY + max(0, every - 1.5) * 0.55; // a slow beat leaves time to read what they write
const fades = (every) => min(FALL, every - RISE - stays(every) - 0.05);

export function flash(x, every) {
  const t = (x + RISE / every) % 1,
    s = t * every,
    stay = stays(every);
  return soft(s / RISE) * (1 - soft((s - RISE - stay) / fades(every)));
}

export function beat({ every = REST, from = 0 } = {}) {
  let taps = [],
    next = null, // a strike that comes out of turn, and the rhythm that begins with it
    held = 0; // the last strike before that one: until then it stays dark
  // the last strike. One that has begun to rise counts
  const last = (t) => (next ? held : b.from + Math.floor((t - b.from + RISE) / b.every) * b.every);
  const wait = (t, at, every) => {
    held = last(t);
    next = { at, every };
    return at;
  };
  const b = {
    every,
    from,
    taught: 0, // how often somebody has given it a rhythm
    at(t) {
      if (next && t >= next.at - RISE - EARLY) {
        b.from = next.at;
        b.every = next.every;
        next = null;
      }
      const x = (t - (next ? held : b.from)) / b.every;
      if (next && x >= 0) return min(x, 1 - (RISE + EARLY) / b.every);
      return ((x % 1) + 1) % 1;
    },
    // is there room for the ones behind to answer half way?
    get answers() {
      return b.every >= BOTH;
    },
    // the next moment at which all of them may flash: soon, but only after it has been dark. Says when that is
    strike(t) {
      const before = last(t),
        soon = max(t + 0.3, before + max(FASTEST + 0.05, lasts(b.every) + RISE + 0.1));
      if (next) return next.at;
      return soon > before + b.every - 0.3 ? before + b.every : wait(t, soon, b.every);
    },
    tap(t) {
      if (taps.length && t - taps.at(-1) > FORGET) taps = [];
      taps.push(t);
      taps = taps.slice(-KEPT);
      if (taps.length < 3) return false;
      const gaps = taps.slice(1).map((v, i) => v - taps[i]);
      if (max(...gaps) > min(...gaps) * UNEVEN || min(...gaps) < 0.09) return false;
      const gap = (taps.at(-1) - taps[0]) / gaps.length;
      let long = gap;
      while (long < FASTEST) long *= 2;
      while (long > SLOWEST) long /= 2;
      long = max(FASTEST, long);
      // it comes in with the hand: on one of the next taps, and never sooner after the last strike than it may
      const step = min(gap, long),
        soon = max(t + RISE + EARLY, last(t) + max(FASTEST, lasts(b.every) + RISE + 0.05, long - step / 2));
      wait(t, t + Math.ceil((soon - t) / step) * step, long);
      b.taught++;
      return true;
    },
  };
  return b;
}
