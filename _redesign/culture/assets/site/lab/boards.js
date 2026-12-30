/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words are ordinary HTML, lying on the bench as printed labels. Each is pinned to its place, so it turns and shrinks with everything round it.
import * as T from '../kit/three.min.js';
export const labels = matchMedia(
  '(max-width:1079px), (max-height:699px), (max-aspect-ratio: 9/10), (pointer:coarse)',
);
const M = new T.Matrix4();
const lit = (f) => {
  const c = document.documentElement.classList,
    had = c.contains('lit');
  c.add('lit');
  const r = f();
  if (!had) c.remove('lit');
  return r;
};
export class Boards {
  constructor(w) {
    this.w = w;
    this.list = [];
    this.watch = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const extra = Math.max(0, target.offsetHeight + 146 - innerHeight);
        target.closest('.stop').style.setProperty('--extra', extra + 'px');
        target.classList.toggle('large', !!extra);
      }
      w.vw = null;
      if (document.documentElement.classList.contains('lit')) w.measure();
    });
    for (const label of document.querySelectorAll('[data-board]')) this.watch.observe(label);
    w.signal.addEventListener('abort', () => this.watch.disconnect());
    document.addEventListener(
      'focusin',
      (e) => {
        if (labels.matches || !e.target.matches(':focus-visible')) return;
        const el = e.target.closest('[data-board]');
        if (!el) return;
        const stop = this.list.find((b) => b.el === el)?.stop ?? 2;
        if (Math.abs(w.u - stop) > 0.3) w.jump(stop);
      },
      { signal: w.signal },
    );
  }
  add(name, stop, from, to) {
    const el = document.querySelector(`[data-board="${name}"]`);
    if (!el) return null;
    const b = { el, stop, from, to, near: null, o: [0, 0.03, 0], s: 0.01, px: 300, high: 100, turn: 0 };
    this.list.push(b);
    return b;
  }
  // px: how wide the words are set. Their height decides how long the label is
  size(b, px) {
    if (b.px !== px || !b.high0) {
      b.px = px;
      b.el.style.setProperty('--w', px + 'px');
      b.high0 = 1;
    }
    b.high = lit(() => b.el.offsetHeight);
    return b.high;
  }
  // A long panel moves with the page, above the lamp switch. No nested scroll area.
  lift(el) {
    if (!el?.classList.contains('large')) return;
    const extra = Math.max(0, el.offsetHeight + 146 - innerHeight);
    const section = el.closest('.stop');
    const b = section.getBoundingClientRect();
    const reach = section.classList.contains('end') ? b.height - innerHeight : b.height * 0.56;
    const along = Math.min(1, Math.max(0, -b.top / Math.max(1, reach)));
    el.style.setProperty('--lift', Math.round(extra * (1 - along)) + 'px');
  }
  update(u) {
    const { w } = this,
      { W, H } = w,
      cam = w.rest ?? w.cam;
    if (labels.matches) return;
    let vp = null;
    for (const b of this.list) {
      let on = u > b.from && u < b.to;
      if (on && b.el.classList.contains('large')) this.lift(b.el);
      if (on && !w.narrow && !b.el.classList.contains('large')) {
        vp ||= M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
        const { o, s, el } = b,
          q = [],
          c = Math.cos(b.turn),
          t = Math.sin(b.turn),
          col = (x, y, z, d, k) => {
            const X = (vp[0] * x + vp[4] * y + vp[8] * z + vp[12] * d) * k,
              Y = (vp[1] * x + vp[5] * y + vp[9] * z + vp[13] * d) * k,
              Q = (vp[3] * x + vp[7] * y + vp[11] * z + vp[15] * d) * k;
            return [((X + Q) * W) / 2, ((Q - Y) * H) / 2, 0, Q];
          };
        const v = s * (b.k || 1),
          c0 = col(c, 0, t, 0, s),
          c1 = col(-t, 0, c, 0, v),
          c3 = col(...o, 1, 1),
          w0 = c3[3];
        on = w0 > 0.2;
        if (on) {
          const k = 1 / w0;
          for (const r of [c0, c1, [0, 0, 1 / k, 0], c3]) for (const n of r) q.push(+(n * k).toFixed(7));
          el.style.transform = `matrix3d(${q.join()})`;
        }
      }
      if (on !== b.near) {
        b.near = on;
        b.el.classList.toggle('near', on);
      }
    }
  }
}
