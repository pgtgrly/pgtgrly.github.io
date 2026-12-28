/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page and the picture: which shot the scroll bar is at, where words sit on things in the picture, and what the visitor's hand is doing.
import * as T from './kit/three.min.js';
import { clamp, smooth } from './kit/shape.js';

const rows = [...document.querySelectorAll('[data-shot]')];
const sheets = [...document.querySelectorAll('[data-sheet]')];
const at = new T.Vector3();
let waiting = null,
  film = null,
  shot = () => null;

// a row is taller than the window; how far through it we are is how far its shot has run
const through = (el) => {
  const long = el.offsetHeight - innerHeight;
  return long > 8 ? clamp(-el.getBoundingClientRect().top / long) : 0.5;
};
export const page = {
  names: rows.map((r) => r.dataset.shot),
  // k: which shot. t: how far it has run, from 0 to 1. off: how far the page is between two of them, from 0 to 1 (0.5 is half way)
  where() {
    let k = 0;
    rows.forEach((r, i) => r.getBoundingClientRect().top < innerHeight * 0.5 && (k = i));
    const { top, bottom } = rows[k].getBoundingClientRect(),
      into = clamp(top / innerHeight, 0, 0.5),
      out = clamp((innerHeight - bottom) / innerHeight, 0, 0.5);
    return { k, t: through(rows[k]), into: k ? into : 0, out: k < rows.length - 1 ? out : 0 };
  },
  // how far down the window the words under the picture begin
  words(k) {
    const tops = [...rows[k].querySelectorAll('.copy, .act')].map((el) => el.offsetTop);
    return Math.min(...tops.filter((y) => y > innerHeight * 0.25), innerHeight);
  },
  // u: a stop, and how far through it (2.25 is a quarter before the middle of the fourth)
  // A tap on a prop can beat the arrival of its model.
  resume(k, model) {
    const b = waiting;
    waiting = null;
    if (b && rows[k].contains(b)) model[b.dataset.do]?.(b);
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
  // words are there while their shot holds still, and gone while the page moves between two of them
  fade() {
    for (const r of rows) {
      const { top, bottom } = r.getBoundingClientRect(),
        off = Math.max(top, innerHeight - bottom, 0) / innerHeight;
      if (off > 1.2) continue;
      const seen = 1 - smooth(0.36, 0.46, off),
        { style } = r.firstElementChild;
      // Keep the labels registered with the model as the shot changes.
      const dy = top > 0 ? -top : Math.max(0, r.firstElementChild.offsetHeight - bottom);
      style.translate = dy && off < 0.5 ? '0 ' + dy.toFixed(1) + 'px' : '';
      style.setProperty('--seen', seen.toFixed(2));
      style.pointerEvents = seen < 0.3 ? 'none' : '';
    }
  },
  // words that lie on a sheet of paper in the picture: the four corners say where it is, and the words are bent to fit.
  // The paper is as wide as the words were set, and as long as it takes. While the page is still on its way to the shot, or when
  // only still pictures are taken, the words go where they belong once it has arrived
  lay(cam, made, phone) {
    const all = made?.sheets?.(phone);
    if (!all) return;
    for (const el of sheets) {
      const c = all[el.dataset.sheet];
      if (!c) continue;
      const { top } = el.offsetParent.getBoundingClientRect(),
        gone = film.calm || Math.abs(top) > innerHeight * 0.12 ? 0 : top,
        long =
          Math.hypot(...c[3].map((v, i) => v - c[0][i])) / Math.hypot(...c[1].map((v, i) => v - c[0][i])),
        w = el.offsetWidth,
        h = w * long,
        [A, B, C, D] = c.map((p) => {
          at.set(...p).project(cam);
          return [(at.x * 0.5 + 0.5) * innerWidth, (0.5 - at.y * 0.5) * innerHeight - gone];
        });
      // from a rectangle to four points
      const [x1, y1, x2, y2] = [B[0] - C[0], B[1] - C[1], D[0] - C[0], D[1] - C[1]],
        [sx, sy] = [A[0] - B[0] + C[0] - D[0], A[1] - B[1] + C[1] - D[1]],
        det = x1 * y2 - x2 * y1,
        g = (sx * y2 - x2 * sy) / det,
        k = (x1 * sy - sx * y1) / det,
        m = [
          (B[0] - A[0] + g * B[0]) / w,
          (B[1] - A[1] + g * B[1]) / w,
          0,
          g / w,
          (D[0] - A[0] + k * D[0]) / h,
          (D[1] - A[1] + k * D[1]) / h,
          0,
          k / h,
          0,
          0,
          1,
          0,
          A[0],
          A[1],
          0,
          1,
        ];
      el.style.transform = `matrix3d(${m.map((v) => v.toFixed(7)).join()})`;
      el.style.setProperty('--long', `${h.toFixed(0)}px`);
    }
  },
  start(f, now) {
    film = f;
    shot = now;
    const hand = { ray: new T.Raycaster() };
    hand.ray.layers.enableAll();
    film.hand = hand;
    const tell = (what, e) => {
      const x = (e.clientX / innerWidth) * 2 - 1,
        y = 1 - (e.clientY / innerHeight) * 2;
      Object.assign(hand, { x, y });
      hand.ray.setFromCamera({ x, y }, film.cam);
      film[what](hand, e);
    };
    const words = (e) => e.target.closest?.('a, button, summary, .app, .copy p, h2, h3, li');
    addEventListener('click', (e) => {
      if (words(e) || e.button) return;
      tell('press', e);
      film.redraw?.();
    });
    // somebody on the keyboard has reached a link of another shot: go there, or it would be out of the picture
    document.addEventListener('focusin', ({ target }) => {
      const k = rows.indexOf(target.closest('[data-shot]')),
        here = page.where();
      if (k >= 0 && target.matches(':focus-visible') && (here.k !== k || here.into + here.out > 0.02))
        page.jump(k);
    });
    // buttons say what they do: data-do="pump" calls pump() on the shot they stand in
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-do]');
      if (!b) return;
      const model = shot();
      if (model?.[b.dataset.do]) model[b.dataset.do](b);
      else waiting = b;
      film.redraw?.();
    });
  },
};
