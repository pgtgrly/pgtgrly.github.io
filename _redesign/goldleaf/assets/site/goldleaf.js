/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { painted } from './surface.js';
import { clamp } from './pen.js';
import { tiles } from './speller.js';
export { $, $$, root, canvas, Q, pin, calm, stops, LAST, later, view, layout };
const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  root = document.documentElement,
  canvas = $('.leafage'),
  Q = new URLSearchParams(location.search),
  pin = Q.has('u') ? +Q.get('u') : null,
  still = Q.has('still'),
  calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches,
  stops = $$('.stop'),
  LAST = stops.length - 1,
  later = tiles.filter((t) => t.late), // the letters that are only ruled until something happens
  views = canvas.dataset.view?.split(' '), // a post has three to choose from, by the length of its title
  view = views?.[canvas.dataset.pick % views.length || 0];
const fail = (e) => {
  console.info(
    'The picture could not start, so the page is showing its words alone.',
    String(e?.stack || e).slice(0, 1500),
  );
  root.classList.remove('deep', 'lit');
  for (const s of $$('.stop, .stop li')) s.removeAttribute('style');
};

// the page: its margins, the frame of the picture, and the point under it where everything you have passed comes together
function layout(W, H) {
  let tall = W / H <= 0.8; // the same line as the aspect-ratio rule in site.css
  const L = { W, H, tall, D: 10 };
  let mx = tall ? clamp(W * 0.042, 12, 40) : clamp(W * 0.094, 60, 190),
    my = tall ? 26 : clamp(H * 0.068, 34, 90),
    foot = tall ? clamp(H * 0.368, 270, 470) : clamp(H * 0.285, 176, 330);
  L.tk = tall ? 9 : clamp(W * 0.0115, 9, 22);
  L.mx = mx;
  L.my = my;
  L.box = [mx, my, W - mx, H - foot];
  if (view !== undefined) {
    const p = clamp(W * 0.012, 6, 18);
    L.tall = tall = false;
    L.tk = clamp(W * 0.0115, 7, 18);
    L.box = [p + L.tk, p + L.tk + clamp(W * 0.035, 30, 50), W - p - L.tk, H - p - L.tk];
    mx = p + L.tk;
    my = L.box[1];
  }
  const short = !tall && view === undefined && H < 520;
  if (short) {
    L.short = true;
    L.tk = 8;
    mx = L.mx = 16;
    my = L.my = 14;
    // Reserve a readable column for the writing and its marginalia.
    const edge = Math.max(0.5 * W, Math.min(0.585 * W, W - 272));
    root.style.setProperty('--edge', edge + 'px');
    L.box = [mx, my, edge, H - 16];
  }
  const fw = L.box[2] - mx,
    fh = L.box[3] - my;
  L.X0 = mx + fw / 2;
  L.Y0 = L.box[3] + (tall ? 16 : fh * 0.05);
  L.up = fh * (tall ? 0.365 : 0.43);
  L.yh = my + L.up;
  L.wh = 1.75;
  L.w1 = tall ? 2.02 : 2.05;
  L.w2 = tall ? 3.75 : 4.5;
  L.fw = fw;
  L.fh = fh;
  L.turf = tall ? 0.62 : clamp(H * 0.00095, 0.6, 1.2);
  const turf = L.turf * 40;
  L.bas = short
    ? { x0: L.box[2] + 24, x1: W - 16, y: H - turf - 4, h: clamp(H * 0.157, 48, 84) }
    : tall
      ? { x0: mx + 6, x1: W - mx - 6, y: H - turf - 2, h: clamp(H * 0.155, 84, 190) }
      : {
          x0: W * 0.655,
          x1: L.box[2] - 4,
          y: H - turf - clamp(W * 0.009, 9, 18),
          h: foot - L.tk - turf - clamp(W * 0.009, 9, 18) - 14,
        };
  return L;
}

const start = async () => {
  await painted();
  return import('./scene.js');
};

start().catch(fail);
