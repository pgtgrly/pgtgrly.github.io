/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page and the picture: which shot the scroll bar is at, where words sit on things in the picture, and what the visitor's hand is doing.
import * as T from './kit/three.min.js';
import { clamp, smooth } from './kit/shape.js';

const rows = [...document.querySelectorAll('[data-shot]')];
const pins = [...document.querySelectorAll('[data-pin]')];
const at = new T.Vector3();
let stall = null,
  shot = () => null;

// The rows scroll, but their holds sit flush against the viewport. Read
// all the row bounds together, only when they can actually have changed.
const sections = rows.map((row) => ({ row, style: row.firstElementChild.style, top: 0, end: 0 }));
let width = 0,
  height = 0,
  screenY = NaN;
const invalidate = () => {
  width = 0;
};
const sizes = new ResizeObserver(invalidate);
for (const row of rows) sizes.observe(row);
function measure() {
  if (width === innerWidth && height === innerHeight) return;
  width = innerWidth;
  height = innerHeight;
  screenY = NaN;
  for (const box of sections) {
    const r = box.row.getBoundingClientRect();
    box.top = r.top + scrollY;
    box.end = r.bottom + scrollY;
  }
}
// how short a phone is: 0 for a tall one (390 by 844), 1 for a stubby one (360 by 640)
export const short = (aspect) => clamp((aspect - 0.46) / 0.1);
export const page = {
  names: rows.map((r) => r.dataset.shot),
  where() {
    measure();
    let k = 0;
    const y = scrollY;
    while (k + 1 < sections.length && sections[k + 1].top < y + height * 0.5) k++;
    const { top, end } = sections[k],
      span = end - top - height;
    const p = span > 8 ? clamp((y - top) / span) : 0.5;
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
    measure();
    const y = scrollY;
    if (screenY === y) return;
    screenY = y;
    for (const box of sections) {
      const off = Math.max(box.top - y, y + height - box.end, 0) / height;
      const seen = 1 - smooth(0.38, 0.5, off);
      if (box.seen === seen) continue;
      box.seen = seen;
      box.style.setProperty('--seen', seen.toFixed(3));
      box.style.pointerEvents = seen < 0.3 ? 'none' : '';
    }
  },
  // put words where their things are. A shot gives spots: { name: [x, y, z, turn, size] }
  pin(cam, made, phone) {
    page.fade();
    const spots = made.spots?.(phone);
    if (!spots) return;
    for (const el of pins) {
      const s = spots[el.dataset.pin];
      if (!s) continue;
      at.set(s[0], s[1], s[2]).project(cam);
      el.style.setProperty('--x', `${((at.x * 0.5 + 0.5) * width).toFixed(1)}px`);
      el.style.setProperty('--y', `${((0.5 - at.y * 0.5) * height).toFixed(1)}px`);
      el.style.setProperty('--turn', `${(-(s[3] ?? 0)).toFixed(4)}rad`);
      if (s[4] !== undefined) el.style.setProperty('--size', s[4].toFixed(3));
      if (el.hasAttribute('data-arriving')) el.removeAttribute('data-arriving');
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
      if (k < 0 || !target.matches(':focus-visible')) return;
      if (Math.abs(here.k + here.t - k) > 0.35) page.jump(k);
      // A key can outrun both a camera move and the first upload of a new shot.
      // Keep that title readable until its bowl or board is in place.
      const pin = target.closest('[data-pin]');
      if (pin && (!pin.style.getPropertyValue('--x') || here.k !== k)) pin.setAttribute('data-arriving', '');
      stall.focused = k;
      page.fade();
      stall.redraw?.();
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
