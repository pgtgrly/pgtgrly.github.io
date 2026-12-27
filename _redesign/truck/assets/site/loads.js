/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words, laid on the boards. Each plank of a truck carries a piece of the page, bent to the plank as you see it.
import { bent } from './bent.js';
import { V } from './kit/geo.js';
import { KINDS, STUDIO } from './page.js';
import { gap } from './driving.js';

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
      const read = !behind && !hidden && w.dust < 0.9 && wide > rest(w.cur.userData.field)[0] * FAR;
      for (const o of all) {
        const on = o === now && read;
        if (o.on !== on) o.el.classList.toggle('on', (o.on = on));
      }
      if (!read) return;
      for (const s of now.sheets) {
        const rect = rectOf(s);
        const [W, H] = rest(rect);
        if (s.W !== W || s.H !== H) {
          s.small = fit(s.el, W, H);
          Object.assign(s, { W, H });
        }
        s.el.style.transform = bent(cornersOf(rect), W, H);
        s.el.style.opacity = (1 - w.dust).toFixed(2);
      }
      // The tailgate folds out over the truck if an inscription would be too small.
      if (now.el.dataset.kind !== 'name')
        now.el.classList.toggle(
          'unfold',
          now.sheets.some((s) => s.small),
        );
    },
    get studio() {
      return all[STUDIO].el;
    },
  };
}
