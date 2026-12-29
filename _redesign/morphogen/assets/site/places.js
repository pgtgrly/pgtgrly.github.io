/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who stands where. b is the wall in units: w wide, h high, words the height of the text at its foot, all from the middle of the window.
// Each place gives back a size, how far right of the middle, and how high above the foot of the wall.
import { clamp } from './kit/shape.js';
import { Leopard } from './animals/leopard.js';
import { Zebra } from './animals/zebra.js';
import { Puffer } from './animals/puffer.js';
import { Boxfish, letters } from './animals/boxfish.js';
import { Chameleon } from './animals/chameleon.js';
import { Python } from './animals/python.js';
import { Botch, Fetch } from './animals/crew.js';
import { Flounder } from './animals/flounder.js';
import { BOTCH, FETCH } from './forms/index.js';
import { list } from './words.js';
import { S, px, still } from './set.js';

// When the page lies on its side, keep the fish and its name on the
// same line of sight as the arrows in a short pool.
const beside = matchMedia('(max-height: 31rem) and (min-width: 32rem) and (min-aspect-ratio: 6/5)');
const shoal = (b, s) => ({ s, x: -0.3 * b.w, y: 0.47 * b.h });
// the pool is a big disc, so its edge falls away to both sides. How far down it is at x (see .pool in site.css)
const rim = (b, x) => {
  const R = b.w * (beside.matches ? 1.05 : S.small ? 0.95 : 0.43),
    d = x - (beside.matches || S.small ? 0 : b.w * 0.18);
  return R - Math.sqrt(Math.max(0, R * R - d * d));
};
const onRim = (b, x, s, foot) => ({ s, x, y: b.h - rim(b, x) - foot * s });

/* v: where the dial stands for this one. here: whether there is anything for it to do. dark: how strong its shadow is.
   low: how high its lamp hangs. behind: how far behind it the wall is, on a big screen and on a phone. on: the animal whose wall takes the shadow */
export const PLACES = {
  leopard: {
    of: Leopard,
    v: 0.12,
    place(b) {
      const s = S.small ? b.w / 6.75 : Math.min(b.w / 11.9, (b.h * 0.86) / 5.9);
      return { s, x: S.small ? b.w / 2 - 4.45 * s : 0.72 * s, y: 2.8 * s };
    },
  },
  chameleon: {
    of: Chameleon,
    v: 0.5,
    place(b) {
      const s = S.small ? b.w / 6.7 : Math.min(b.w / 11.2, b.h / 5.6, 1.45);
      return { s, x: b.w / 2 - (S.small ? 3.3 : 4.0) * s, y: (S.small ? 1.95 : 2.3) * s };
    },
  },
  puffer: {
    of: Puffer,
    v: 0.9,
    dark: 0.2,
    behind: [2.6, 0.8],
    place(b) {
      if (beside.matches) {
        // The hoop sits beside the first line of the story. A fixed
        // offset from the heading puts the bomb over the pool on turn.
        const s = Math.min(px(63), b.w * 0.076);
        return { s, x: b.w * 0.26, y: b.words - 1.5 * s };
      }
      const s = S.small ? b.w * 0.118 : Math.min(1.03, b.w * 0.112);
      return { s, x: b.w * (S.small ? 0.278 : 0.205), y: S.small ? b.h - px(334) : b.h - 2.47 };
    },
  },
  boxfish: {
    of: Boxfish,
    v: 0.1,
    here: letters.length > 0,
    dark: 0.16,
    low: 3.4,
    behind: [1.5, 0.8],
    place(b, a) {
      const s = S.small ? b.w / 12.1 : Math.min(b.w * 0.047, 0.84);
      a.half = b.w / 2 / s;
      a.high = b.h / 2 / s;
      a.room = (b.w * (beside.matches ? 0.363 : S.small ? 0.95 : 0.53)) / s; // what the whole word has to fit in
      if (beside.matches) return shoal(b, s);
      return {
        s,
        x: S.small ? 0 : b.w * 0.145,
        y: S.small ? b.h - px(66) : Math.max(b.h - 1.16, b.words + s * 0.95),
      };
    },
  },
  flounder: {
    of: Flounder,
    v: 0.1,
    here: list.length > (letters.length ? 1 : 0),
    dark: 0.16,
    low: 3.4,
    behind: [1.5, 0.8],
    place(b) {
      if (beside.matches) return shoal(b, Math.min(b.w * 0.081, px(66), b.h * 0.155));
      const s = S.small ? Math.min(px(52), b.w / 7.6) : Math.min(b.w * 0.066, 0.735);
      return {
        s,
        x: S.small ? 0 : b.w * 0.145,
        y: S.small ? b.h - px(72) : Math.max(b.h - 1.12, b.words + s * 1.29),
      };
    },
  },
  botch: {
    of: Botch,
    v: 0.92,
    on: 'puffer',
    dark: 0.2,
    behind: [0.8, 0.5],
    place: (b) =>
      onRim(
        b,
        b.w * (beside.matches ? 0.294 : S.small ? 0.365 : 0.393),
        beside.matches ? Math.min(px(42), b.w * 0.067) : S.small ? b.w * 0.084 : Math.min(b.w * 0.064, 0.84),
        BOTCH.foot,
      ),
  },
  fetch: {
    of: Fetch,
    v: 0.3,
    on: 'puffer',
    dark: 0.2,
    behind: [0.8, 0.5],
    place: (b) =>
      onRim(
        b,
        b.w * (beside.matches ? 0.09 : S.small ? 0.11 : -0.02),
        beside.matches ? Math.min(px(38), b.w * 0.061) : S.small ? b.w * 0.078 : Math.min(b.w * 0.056, 0.74),
        FETCH.foot,
      ),
  },
  zebra: {
    of: Zebra,
    v: 0.5,
    cut: true, // it stands behind the edge of its wall
    place(b) {
      const s = S.small ? 0.56 : Math.min(b.w / 8.4, b.h / 5.4, 1.42);
      return { s, x: b.w / 2 - (S.small ? 1.35 : 1.75) * s, y: (S.small ? 2.35 : 3.15) * s };
    },
  },
  python: {
    of: Python,
    v: 0.1,
    place(b, a) {
      const s = S.small ? 0.56 : Math.min(b.w / 10.4, 1.2);
      a.end = b.w / 2 / s - (S.small ? 1.9 : 2.5);
      return { s, x: 0, y: (S.small ? 2.05 : 2.15) * s };
    },
    // it comes in as the visitor comes down
    step(c, dt) {
      c.a.reach(clamp((scrollY + S.H - c.top) / (S.H * 0.9)), still);
      c.a.update(dt, c.look, c.hot);
    },
  },
};
