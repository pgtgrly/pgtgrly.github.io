/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One fall that never ends: seven worlds, each really inside the one before, and the first inside the last.
// The camera is one point above a page. Every world is drawn from where that point is in its own units, so nothing is ever swapped.

import { GLYPH } from './kit/strokes.js';
export { root, qs, band, pinned0, still, calm, N, TAN, canvas, stops, $, mod, INKS, fail };
{
  const G = GLYPH.G[1][0];
  GLYPH.G = [
    0.87,
    [
      G.slice(0, -2),
      [
        [0.87, 0],
        [0.87, 0.46],
        [0.53, 0.46],
      ],
    ],
  ];
} // wood type wants a G with a foot

const root = document.documentElement,
  qs = new URLSearchParams(location.search),
  band = document.querySelector('.porthole canvas'),
  pinned0 = qs.has('u') ? +qs.get('u') : null,
  still = qs.has('still'),
  calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches,
  N = 7,
  TAN = 0.38;
if (band?.dataset.level === 'post') band.dataset.level = [2, 4, 6][[...band.dataset.title].length % 3];
const canvas = band || document.querySelector('.view'),
  stops = [...document.querySelectorAll('.stop')],
  $ = (s) => document.querySelector(s),
  mod = (g) => ((g % N) + N) % N,
  INKS = [
    [0.86, 0.155, 0.03],
    [0.035, 0.15, 0.5],
    [0.02, 0.3, 0.19],
    [0.5, 0.04, 0.19],
    [0.8, 0.38, 0.015],
  ];

const begin = () => import('./scene.js');

const fail = (e) => {
  console.info(
    'The picture could not start, so the page is showing its words alone.',
    String(e).slice(0, 1500),
  );
  root.classList.remove('deep', 'lit');
  delete root.dataset.at;
  for (const s of [...stops, $('.return')]) {
    s?.removeAttribute('style');
    s?.removeAttribute('data-far');
    s?.classList.remove('on');
  }
};
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  begin().catch(fail);
};
if (canvas) go();
