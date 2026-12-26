/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page: its words, its window, the picture behind them, and whether anything may move.
import { open, gl, clamp } from '../spray/gl.js';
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
  cans = $('.cans'),
  touch = matchMedia('(hover: none)').matches,
  N = PIECES.length;
export const say = sounds();
export const canvas = $('.world');
open(canvas);
if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
  throw new Error('no fine sheets');
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
export function shape() {
  W = innerWidth;
  H = innerHeight;
  small = W < H * 0.95;
  short = small && H < 700;
  root.classList.toggle('short', short);
  root.style.setProperty('--foot', (small ? (short ? 64 : 104) : 78) + 'px');
  root.style.setProperty('--h', H + 'px');
}
// the words first, on bare plaster, before the graphics card has to think
async function wordsFirst() {
  if (innerWidth < 2 || (innerWidth > innerHeight && innerHeight < 480)) return;
  const i = q.has('u') ? +q.get('u') || 0 : scrollY / innerHeight,
    w = $$('.words');
  shape();
  const n = clamp(Math.round(i), 0, w.length - 1),
    dark = n > 1 && n < 5;
  root.style.setProperty('--wait', dark ? '#2b2338' : '#cdbfa3');
  root.style.setProperty('--top', dark ? '#f7efdf' : '#17161c');
  root.style.setProperty('--top-glow', dark ? '#2b2338' : '#f3eee2');
  root.classList.add('lit');
  w[n].classList.add('on');
  await new Promise((go) => {
    requestAnimationFrame(() => setTimeout(go));
    setTimeout(go, 200);
  });
}
await wordsFirst();
