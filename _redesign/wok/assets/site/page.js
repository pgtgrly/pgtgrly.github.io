/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page and the picture: which shot the scroll bar is at, where words sit on things in the picture, and what the visitor's hand is doing.
import * as T from './kit/three.min.js';
import { clamp, smooth } from './kit/shape.js';

const rows = [...document.querySelectorAll('[data-shot]')];
const pins = [...document.querySelectorAll('[data-pin]')];
const at = new T.Vector3();
let stall = null,
  shot = () => null;

// a row is taller than the window; how far through it we are is how cooked the food is
const through = (el) => {
  const long = el.offsetHeight - innerHeight;
  return long > 8 ? clamp(-el.getBoundingClientRect().top / long) : 0.5;
};
// how short a phone is: 0 for a tall one (390 by 844), 1 for a stubby one (360 by 640)
export const short = (aspect) => clamp((aspect - 0.46) / 0.1);
export const page = {
  names: rows.map((r) => r.dataset.shot),
  where() {
    let k = 0;
    rows.forEach((r, i) => r.getBoundingClientRect().top < innerHeight * 0.5 && (k = i));
    const p = through(rows[k]);
    return { k, t: k === 0 ? p * 0.5 : k === rows.length - 1 ? p * 0.5 - 0.5 : p - 0.5 };
  },
  jump(u) {
    const k = clamp(Math.round(u), 0, rows.length - 1),
      t = u - k,
      p = k === 0 ? t * 2 : k === rows.length - 1 ? t * 2 + 1 : t + 0.5,
      el = rows[k];
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY + clamp(p) * (el.offsetHeight - innerHeight),
      behavior: 'instant',
    });
  },
  // The food keeps moving while the words wait. Fade only as the next shot arrives.
  fade() {
    for (const r of rows) {
      const { top, bottom } = r.getBoundingClientRect(),
        off = Math.max(top, innerHeight - bottom, 0) / innerHeight,
        seen = 1 - smooth(0.38, 0.5, off),
        { style } = r.firstElementChild;
      style.setProperty('--seen', seen.toFixed(3));
      style.pointerEvents = seen < 0.3 ? 'none' : '';
    }
  },
  // put words where their things are. A shot gives spots: { name: [x, y, z, turn, size] }
  pin(cam, made, phone) {
    page.fade();
    const spots = made.spots?.(phone);
    if (!spots) return;
    const box = rows[page.where().k].querySelector('.hold').getBoundingClientRect();
    for (const el of pins) {
      const s = spots[el.dataset.pin];
      if (!s) continue;
      at.set(s[0], s[1], s[2]).project(cam);
      el.style.setProperty('--x', `${((at.x * 0.5 + 0.5) * innerWidth - box.left).toFixed(1)}px`);
      el.style.setProperty('--y', `${((0.5 - at.y * 0.5) * innerHeight - box.top).toFixed(1)}px`);
      el.style.setProperty('--turn', `${(-(s[3] ?? 0)).toFixed(4)}rad`);
      if (s[4] !== undefined) el.style.setProperty('--size', s[4].toFixed(3));
    }
  },
  start(s, now) {
    stall = s;
    shot = now;
    const ray = new T.Raycaster();
    addEventListener('click', (e) => {
      const link = e.target.closest('[data-jump]');
      if (link) {
        e.preventDefault();
        page.jump(page.names.indexOf(link.dataset.jump));
        return;
      }
      if (e.target.closest('a,button,summary,.app,.copy p,h2,h3')) return;
      const x = (e.clientX / innerWidth) * 2 - 1,
        y = 1 - (e.clientY / innerHeight) * 2;
      ray.setFromCamera({ x, y }, stall.cam);
      shot()?.tap?.({ ray });
      stall.redraw?.();
    });
    // somebody on the keyboard has reached a link of another shot: go there, or it would be out of the picture
    document.addEventListener('focusin', ({ target }) => {
      const k = rows.indexOf(target.closest('[data-shot]')),
        here = page.where();
      if (k >= 0 && target.matches(':focus-visible') && Math.abs(here.k + here.t - k) > 0.35) page.jump(k);
    });
    // buttons say what they do: data-do="pull" calls pull() on the shot they stand in
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-do]');
      if (!b) return;
      const what = b.dataset.do;
      (shot()?.[what] ? shot() : stall)[what]?.(b);
      stall.redraw?.();
    });
  },
};
