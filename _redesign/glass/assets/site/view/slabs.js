/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words lie in their slabs. They are real text, laid over the glass, as large as the pale part of a slab allows.
import { smooth } from '../kit/shape.js';
import { $$ } from '../page.js';
import { w } from '../world.js';
import { close, scale, toPage, view } from './camera.js';

const SMALLEST = 0.84, // of 17px. Longer lists scroll
  LARGEST = 1.7;

const cards = $$('.slab').map((el) => ({
  el,
  k: el.dataset.k,
  title: el.querySelector('h2'),
  text: el.querySelector('.text'),
}));

// the largest number that still fits
function most(low, high, fits) {
  for (let i = 0; i < 9; i++) {
    const m = (low + high) / 2;
    if (fits(m)) low = m;
    else high = m;
  }
  return low;
}
/* every slab is laid out once at the size it has close up, and scaled from there */
export function lay() {
  for (const c of cards) {
    const s = w.pl.slabs.find((q) => q.k === c.k),
      z = view.h / close(c.k).h,
      [tx, ty, tw, th] = s.title,
      [fx, fy, fw, fh] = s.field,
      [W, H] = [Math.round(tw * z), Math.round(th * z)],
      room = Math.round(fh * z),
      name = c.title.firstElementChild;
    c.at = [tx, ty + th];
    c.z = z;
    c.title.style.cssText = `width:${W}px;height:${H}px`;
    // Measure with the full studio name. Its small tab is the short title.
    c.title.classList.add('measuring');
    c.title.style.removeProperty('--page-px');
    const size = most(8, 200, (m) => {
      c.title.style.fontSize = `${m}px`;
      return name.scrollWidth <= W * 0.94 && m <= H * 0.8;
    });
    c.title.style.fontSize = `${Math.min(size, H * 0.74)}px`;
    c.title.classList.remove('measuring');
    const { style } = c.text;
    style.cssText = `width:${Math.round(fw * z)}px;height:auto;left:${Math.round((fx - tx) * z)}px;top:${Math.round((ty + th - fy - fh) * z)}px`;
    const u = most(0.5, LARGEST, (m) => {
      style.setProperty('--u', m.toFixed(3));
      return c.text.offsetHeight <= room * 0.97 && c.text.scrollWidth <= fw * z + 1;
    });
    style.setProperty('--u', Math.max(SMALLEST, u).toFixed(3));
    style.height = `${room}px`;
    c.text.classList.toggle('long', c.text.scrollHeight > room + 1);
  }
}
export function follow() {
  for (const c of cards) {
    const [x, y] = toPage(...c.at),
      shown = c.k === w.near ? smooth(0.55, 1, w.fly) : c.k === w.from?.k ? smooth(0.4, 0, w.fly) : 0;
    c.el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${(scale() / c.z).toFixed(5)})`;
    // Give each title a true fingertip-sized button, even at the far end of the hall.
    c.title.style.setProperty('--page-px', (c.z / scale()).toFixed(4) + 'px');
    c.text.style.opacity = shown.toFixed(2);
    c.el.classList.toggle('on', c.k === w.near && w.fly > 0.5);
  }
}
