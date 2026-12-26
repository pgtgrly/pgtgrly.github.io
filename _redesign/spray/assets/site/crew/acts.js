/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two get up to at every stop, as poses. Everybody faces right here; run/spots.js says who is turned round.
const ease = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
// 1 for `on` seconds out of every `all`, with soft ends
const spell = (t, all, on, from = 0, soft = 0.25) => {
  const u = (((t - from) % all) + all) % all;
  return ease(u / soft) * ease((on - u) / soft);
};
const wag = (t, k = 1) => Math.sin(t * 11) * k;
const breathe = (t) => Math.sin(t * 2.6) * 0.5;
const blink = (t, seed = 0) => ((t + seed) % 4.1 < 0.13 ? 'shut' : 'open');

// a dog who shakes himself
const rattle = (t, k) =>
  k < 0.02
    ? {}
    : {
        twist: Math.sin(t * 38) * k,
        ears: 0.55 * k + Math.abs(Math.sin(t * 38)) * 0.5 * k,
        eyes: k > 0.3 ? 'tight' : 'open',
      };
const most = (...all) => Math.max(...all);

export const ACTS = [
  // the name: he tries the colours of the wall on the dog, one after another
  ({ t, look, dogLook, wet }) => {
    const all = 7,
      u = t % all,
      on = spell(t, all, 3.4, 0.4),
      proud = u > 4 && u < 5.6,
      shaken = most(wet, spell(t, all, 1, 4, 0.18));
    return {
      coat: Math.floor(t / all) + ease((u - 0.8) / 2.8),
      botch: {
        bob: breathe(t),
        lean: 0.05 + on * 0.25,
        tilt: on * 0.07 - (proud ? 0.07 : 0),
        eyes: proud ? 'happy' : blink(t),
        look: on > 0.5 ? [0.7, 0.6] : look,
        right: [31 + Math.sin(t * 5) * 1.6 * on, -44 - on * 15 + Math.cos(t * 3.5) * 4 * on],
        left: proud ? [-26, -60] : [-23, -35],
        hold: { hand: 'right', what: 'can', a: 0.35 + on * 0.85, colour: '#ff2f86' },
        mist: on > 0.6 ? 1 : 0,
      },
      fetch: {
        bob: breathe(t + 1) * 0.6 - on * 1.5,
        tail: wag(t, 0.3 + 0.7 * (1 - on)),
        look: dogLook,
        eyes: on > 0.4 ? 'tight' : blink(t, 2),
        tilt: 0.05 * Math.sin(t * 1.3) + on * 0.08,
        ears: on * 0.12,
        ...rattle(t, shaken),
      },
    };
  },
  // the studio: they mind the bomb
  ({ t, look, dogLook, lit, hung, wet }) => {
    if (lit)
      return {
        botch: {
          bob: Math.sin(t * 44) * 0.7 - 2.5,
          left: [-31, -74],
          right: [31, -74],
          over: 1,
          eyes: 'tight',
          tilt: Math.sin(t * 40) * 0.02,
        },
        fetch: {
          bob: -3 + Math.sin(t * 50) * 0.6,
          eyes: 'tight',
          ears: -0.12,
          nod: [-3, 5],
          tail: 0,
          legs: [-0.4, -0.4, 0.4, 0.4],
        },
      };
    const glad = hung < 1.8 ? 1 : 0,
      hop = glad * Math.abs(Math.sin(hung * 7)) * ease((1.8 - hung) / 0.5);
    return {
      botch: {
        bob: breathe(t) + hop * 2.5,
        look,
        eyes: glad ? 'happy' : blink(t),
        right: glad ? [31, -72 - hop * 6] : [22, -36],
        left: glad ? [-31, -72 - hop * 6] : [-22, -35],
        over: glad,
        tilt: Math.sin(t * 0.9) * 0.03,
      },
      fetch: {
        sit: 1,
        tail: wag(t, 0.5 + hop * 0.5),
        look: dogLook,
        eyes: blink(t, 2),
        tilt: 0.09 * Math.sin(t * 0.8),
        nod: [0, -hop * 3],
        mouth: glad * 0.7,
        ...rattle(t, wet),
      },
    };
  },
  // by day: he polishes the chrome, and the dog mixes the paint
  ({ t, dogLook, wet }) => ({
    botch: {
      bob: breathe(t) + Math.abs(Math.sin(t * 4.5)) * 0.8,
      lean: 0.2,
      right: [32 + Math.cos(t * 9) * 4, -68 + Math.sin(t * 9) * 5],
      left: [-23, -36],
      look: [0.6, -0.5],
      eyes: spell(t, 7, 2, 4) > 0.5 ? 'happy' : blink(t),
      tilt: -0.05,
      hold: { hand: 'right', what: 'cloth' },
    },
    fetch: {
      hold: '#c6c7ca',
      look: dogLook,
      tail: wag(t, 0.7),
      bob: breathe(t),
      eyes: blink(t, 1),
      ...rattle(t, most(wet, spell(t, 5, 1.5, 1.2, 0.2))),
    },
  }),
  // talks: a can does for a microphone
  ({ t, dogLook, wet }) => {
    const says = Math.sin(t * 7.3) * Math.sin(t * 2.9) > -0.1,
      wide = Math.sin(t * 1.4);
    return {
      botch: {
        bob: breathe(t) + (says ? 0.8 : 0),
        right: [22, -61],
        left: [-31 - wide * 2, -58 - wide * 12],
        hold: { hand: 'right', what: 'can', a: -0.5, colour: '#8dff3a' },
        look: [0.4 * Math.sin(t * 0.7), 0],
        eyes: spell(t, 8, 1.6, 5) > 0.5 ? 'happy' : blink(t),
        tilt: Math.sin(t * 1.4) * 0.07,
      },
      fetch: {
        sit: 1,
        tilt: Math.sin(t * 0.55) > 0 ? -0.18 : 0.08,
        eyes: blink(t, 1),
        look: Math.abs(dogLook[0]) > 0.6 ? dogLook : [0.5, -0.6],
        tail: wag(t * 0.6, 0.5),
        ...rattle(t, wet),
      },
    };
  },
  // rain: he holds the umbrella up for both of them, and the dog dries himself all over him
  ({ t, look, dogLook, wet }) => {
    const k = most(wet, spell(t, 7, 1.3, 2.4, 0.18));
    return {
      botch: {
        bob: 0,
        right: [27, -84],
        left: [-22, -35],
        look: k > 0.3 ? [0.6, 0.8] : look,
        eyes: k > 0.3 ? 'tight' : blink(t),
        tilt: 0.03 + Math.sin(t * 0.8) * 0.02 - k * 0.05,
      },
      fetch: { look: dogLook, tail: wag(t, 0.4), bob: breathe(t + 2), eyes: blink(t, 2), ...rattle(t, k) },
    };
  },
  // the last wall is yours: he holds a can out to you, and they are beside themselves when you use it
  ({ t, look, dogLook, busy, wet }) => {
    const hop = busy ? Math.abs(Math.sin(t * 7)) : 0;
    return {
      botch: {
        bob: breathe(t) + hop * 2.4,
        right: busy ? [31, -76] : [38, -52 + Math.sin(t * 3) * 1.6],
        left: busy ? [-31, -76] : [-22, -35],
        over: busy ? 1 : 0,
        lean: busy ? 0 : 0.3,
        look: busy ? look : [0.7, -0.2],
        eyes: busy || spell(t, 6, 1.8, 3) > 0.5 ? 'happy' : blink(t),
        hold: busy ? null : { hand: 'right', what: 'can', a: 0.12, colour: '#ff2f86' },
      },
      fetch: {
        sit: busy ? 0 : 1,
        tail: wag(t, busy ? 1.1 : 0.7),
        look: dogLook,
        mouth: busy ? 0.9 : 0.4,
        eyes: blink(t, 2),
        bob: busy ? Math.abs(Math.sin(t * 7 + 1)) * 5 : 0,
        ears: busy ? Math.abs(Math.sin(t * 7 + 0.4)) * 0.5 : 0,
        ...rattle(t, wet),
      },
    };
  },
];
