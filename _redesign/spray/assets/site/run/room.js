/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: its words, its window, the picture behind them, and whether anything may move.
import { open, gl } from '../spray/gl.js';
import { PIECES } from '../pieces/pieces.js';
import { sounds } from '../spray/sound.js';

export let W = 0,
  H = 0,
  small = false,
  short = false;
export const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  any = Math.random;
export const stops = $$('.stop'),
  signs = $$('.words'),
  touch = matchMedia('(hover: none)').matches,
  N = PIECES.length;
export const say = sounds();
export const canvas = $('.world');
open(canvas);
if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
  throw new Error('no fine sheets');
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
export let column = false,
  stacked = false;
const tops = [];
export function marks() {
  if (column) for (const [i, s] of stops.entries()) tops[i] = s.offsetTop;
}
// A roller can make one tall pass. Leave the whole interval during which
// the poster is being read to its artist, then paint it over on departure.
export function pageAt(y) {
  if (!column) return y / (stops[1].offsetTop - stops[0].offsetTop || H);
  for (let i = 1; i < N; i++) if (tops[i] > y) return i - Math.min(1, (tops[i] - y) / H);
  return N - 1;
}
if (typeof ResizeObserver === 'function') {
  const observer = new ResizeObserver(marks);
  for (const stop of stops) observer.observe(stop);
}

function runsOut() {
  for (const sign of signs) {
    let previous = 0;
    for (const e of sign.querySelectorAll('.copy')) {
      const b = e.getBoundingClientRect();
      if (b.top < previous || b.bottom > H - 49) return true;
      previous = b.bottom + 8;
    }
  }
  return false;
}
export function shape() {
  W = innerWidth;
  H = innerHeight;
  small = W < H * 0.95;
  short = small && H < 700;
  root.classList.toggle('short', short);
  root.style.setProperty('--foot', '56px');
  root.style.setProperty('--h', H + 'px');
  root.classList.remove('column', 'stacked');
  column = (small ? H < 660 || W < 348 : H < 770 || W < 1024) || runsOut();
  stacked = column && (small || W < 523);
  root.classList.toggle('column', column);
  root.classList.toggle('stacked', stacked);
  marks();
}
