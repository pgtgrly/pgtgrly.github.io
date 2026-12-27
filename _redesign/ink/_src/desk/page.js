/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every part of this world shares: the size of the sheet, the inks in use, the clock, and where the hand is.
import { GOLD, INDIGO, PINE, SUMI, VERM, clamp, ink } from './paint.js';

export const $ = (s, e = document) => e.querySelector(s);
export const $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const root = document.documentElement;
export const query = new URLSearchParams(location.search);
export const smooth = (a, b, v) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

// `still` is for reduced motion and for photographs: things are simply there, and nothing drips by itself
export const page = {
  W: 0,
  H: 0,
  tall: false,
  mood: 0,
  time: 0,
  still: query.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches,
};
// the pointer. `c` is the ink on it, one after another; `in` says whether there is one
export const pt = { x: 0, y: 0, in: 0, down: 0, c: -1 };

export const INKS = [SUMI, INDIGO, VERM, GOLD, PINE];
// What the bomb can do to the ink. Every blast moves on to the next, and the whole site is written in it from then on
export const MOODS = [
  { ink: '#17161b', acc: '#b52c12', night: '#1c3277', sea: '#1f3a86', sun: VERM, tint: [1, 1, 1], fall: 1 },
  {
    ink: '#2b1322',
    acc: '#a5490a',
    night: '#6d1a35',
    sea: '#8c2440',
    sun: GOLD,
    tint: [1, 0.985, 0.97],
    fall: -1,
  },
  {
    ink: '#10291f',
    acc: '#b2390e',
    night: '#0d4b43',
    sea: '#13665a',
    sun: ink('#e8842a'),
    tint: [0.985, 1, 0.975],
    fall: 1.6,
  },
  {
    ink: '#33200f',
    acc: '#a02a14',
    night: '#57300f',
    sea: '#7a4718',
    sun: ink('#c23a1a'),
    tint: [1, 0.98, 0.93],
    fall: 0.35,
  },
  {
    ink: '#1e1440',
    acc: '#8a4a00',
    night: '#38217a',
    sea: '#46309a',
    sun: ink('#e59a1f'),
    tint: [0.99, 0.985, 1],
    fall: -1.4,
  },
].map((m) => ({ ...m, INK: ink(m.ink), ACC: ink(m.acc), NIGHT: ink(m.night), SEA: ink(m.sea) }));
