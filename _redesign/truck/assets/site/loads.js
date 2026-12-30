/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words, laid on the boards. Each plank of a truck carries a piece of the page, bent to the plank as you see it.
import { bent } from './bent.js';
import { V } from './kit/geo.js';
import { clamp } from './kit/shape.js';
import { KINDS, STUDIO } from './page.js';
import { gap } from './driving.js';

// The large boards follow the vehicle's four corners. On a phone
// put the text square to the glass and move by whole CSS pixels.
// Fractional perspective can turn a single line into two fuzzy ones.
function upright(sheet, corners) {
  const [a, b, c, d] = corners;
  const left = Math.round((a[0] + b[0] + c[0] + d[0]) * 0.25 - sheet.width / 2);
  const top = Math.round((a[1] + b[1] + c[1] + d[1]) * 0.25 - sheet.height / 2);
  if (left !== sheet.left) sheet.el.style.left = (sheet.left = left) + 'px';
  if (top !== sheet.top) sheet.el.style.top = (sheet.top = top) + 'px';
}
const RAD = Math.PI / 180;
const FAR = 0.16; // smaller than this part of its proper size, and the words are left out

// as large as the plank allows: the size of the type is found by halving
function fit(el, W, H) {
  const style = el.style;
  style.width = `${W}px`;
  style.height = 'auto';
  el.closest('.load').classList.remove('unfold');
  let [low, high] = [0.4, 1.7];
  for (let i = 0; i < 8; i++) {
    const m = (low + high) / 2;
    style.setProperty('--u', m.toFixed(3));
    if (el.offsetHeight > H * 0.98 || el.scrollWidth > W + 1) high = m;
    else low = m;
  }
  style.setProperty('--u', low.toFixed(3));
  const small = parseFloat(getComputedStyle(el).fontSize) < 14.3;
  style.height = `${H}px`;
  return small;
}

export function loads(w) {
  const p = V();
  const seen = (x, y, z = 0.02, on = w.cur) => {
    p.set(x, y, z).applyMatrix4(on.matrixWorld).project(w.cam);
    return [(p.x * 0.5 + 0.5) * w.vw, (0.5 - p.y * 0.5) * w.vh, p.z];
  };
  const cornersOf = ([x, y, wide, high]) => {
    const { y0, bh } = w.cur.userData;
    const [x0, y1] = [x / 100 - w.WD / 2, y0 + bh - y / 100];
    const [x1, y2] = [x0 + wide / 100, y1 - high / 100];
    return [seen(x0, y1), seen(x1, y1), seen(x1, y2), seen(x0, y2)];
  };
  // one truck's words: the section, and each sheet in it with the plank it goes on
  const all = KINDS.map((kind) => {
    const el = document.querySelector(`.load[data-kind="${kind}"]`);
    const sheets = [...el.querySelectorAll('.text')].map((e) => ({ el: e, plank: e.dataset.plank }));
    return { el, sheets, on: false };
  });
  const rectOf = (sheet) => {
    const { planks, field } = w.cur.userData;
    return sheet.plank ? planks[sheet.plank] : field;
  };
  // the size of a plank when you sit right behind it
  const rest = ([, , wide, high]) => {
    const metre = w.vh / (2 * gap(w) * Math.tan((w.FOV * RAD) / 2));
    return [(wide / 100) * metre, (high / 100) * metre];
  };
  return {
    cornersOf,
    // the four corners of something flat that isn't in its place on the board
    cornersOn: (o, wide, high) =>
      [
        [-1, 1],
        [1, 1],
        [1, 0],
        [-1, 0],
      ].map(([s, up]) => seen((s * wide) / 2, up * high, 0.004, o)),
    // the words changed: measure them again
    again() {
      for (const o of all) for (const s of o.sheets) s.W = 0;
    },
    tick(hidden) {
      const now = all[w.i];
      const field = cornersOf(w.cur.userData.field);
      const wide = Math.hypot(field[1][0] - field[0][0], field[1][1] - field[0][1]);
      const behind = field.some((q) => q[2] > 1 || q[2] < -1);
      const aside = now.unfold ? clamp((1.2 - w.x) / 0.8) : 1; // a board that hangs before the glass is taken in when you pull out
      const read = !behind && !hidden && aside && w.dust < 0.9 && wide > rest(w.cur.userData.field)[0] * FAR;
      for (const o of all) {
        const on = !!(o === now && read);
        if (o.on !== on) o.el.classList.toggle('on', (o.on = on));
      }
      if (!read) return;
      if (now.aside !== aside) now.el.style.opacity = (now.aside = aside) < 1 ? aside : '';
      const name = w.i === 0;
      // On short windscreens we already know the sign has to come
      // forward. Skip the type-fitting reads while gliding between trucks.
      const extend = !name && (w.short || (w.tall && (w.vh < 709 || w.vw < 335)));
      const alpha = Math.round((1 - w.dust) * 100) / 100;
      for (const s of now.sheets) {
        const rect = rectOf(s);
        const [W, H] = rest(rect);
        if (s.W !== W || s.H !== H) {
          if (s.el.style.transform || s.el.style.left)
            Object.assign(s.el.style, { left: '', top: '', transform: '' });
          now.unfold = undefined;
          const plaque = name && w.upright && (H < 37 || W < 240);
          s.el.classList.toggle('plaque', plaque);
          if (plaque) {
            Object.assign(s.el.style, {
              width: Math.min(w.vw - 30, Math.max(316, W)) + 'px',
              height: 'auto',
            });
            s.small = false;
          } else s.small = extend || fit(s.el, W, H);
          Object.assign(s, {
            W,
            H,
            left: null,
            top: null,
            width: plaque ? s.el.offsetWidth : W,
            height: plaque ? s.el.offsetHeight : H,
          });
        }
        if (s.alpha !== alpha) s.el.style.opacity = s.alpha = alpha;
      }
      // The tailgate folds out over the truck if an inscription would be too small.
      const unfold = !name && now.sheets.some((s) => s.small);
      if (now.unfold !== unfold) now.el.classList.toggle('unfold', (now.unfold = unfold));
      if (unfold) return;
      for (const s of now.sheets) {
        const corners = cornersOf(rectOf(s));
        if (w.upright) upright(s, corners);
        else s.el.style.transform = bent(corners, s.W, s.H);
      }
    },
    get studio() {
      return all[STUDIO].el;
    },
  };
}
