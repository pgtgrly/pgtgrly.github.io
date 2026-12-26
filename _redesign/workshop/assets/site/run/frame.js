/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The window, counted in the picture's own pixels. A wide window shows about 470 of them side by side, a phone 316.
import { root } from './page.js';

const MOST = 600; // a place is never planned wider than this; a very wide window sees some of its neighbours too

export function frame(canvas) {
  const [vw, vh] = [canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight];
  const tall = vw / vh < 0.9;
  const k = tall ? vw / Math.max(316, (600 * vw) / vh) : Math.min(vw / 470, vh / 290);
  const [W, H] = [Math.ceil(vw / k), Math.ceil(vh / k)];
  const plan = Math.min(W, MOST);
  root.classList.toggle('tall', tall);
  root.style.setProperty('--px', `${k}px`);
  return {
    vw,
    vh,
    tall,
    k,
    W,
    H,
    plan,
    wide: vw / k,
    high: vh / k,
    side: (W - plan) / 2,
    same: (o) => !!o && o.vw === vw && Math.abs(o.vh - vh) < (tall ? 140 : 1),
  };
}
