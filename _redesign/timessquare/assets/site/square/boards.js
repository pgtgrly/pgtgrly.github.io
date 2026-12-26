/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words are ordinary HTML. Each block of it is pinned to a board in the city, so it moves, turns and shrinks with it.
import * as T from '../kit/three.min.js';
import { loaded } from '../faces.js';
await loaded;
const M = new T.Matrix4(),
  C = new T.Vector3();
// measured the way it will be shown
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
    document.addEventListener('focusin', (e) => {
      const b = this.list.find((b) => b.el.contains(e.target));
      if (b && !b.near && b.el.matches(':focus-within'))
        scrollTo({ top: w.scrollFor(b.stop), behavior: 'instant' });
    });
  }
  // px: how wide the block is laid out, m: how wide that is in the city. Its height comes from the words, so longer copy makes a taller board
  lay(name, px, m) {
    const el = document.querySelector(`[data-board="${name}"]`);
    if (!el) return { s: m / px, m, h: m * 0.7 };
    el.style.setProperty('--w', px + 'px');
    return { el, s: m / px, m, h: (lit(() => el.offsetHeight) * m) / px };
  }
  // the same words painted in the square itself, for when something passes in front of them
  painted(b, color) {
    return lit(() => this.paint(b, color));
  }
  paint(b, color) {
    const { el } = b,
      k = 3,
      c = document.createElement('canvas'),
      x = c.getContext('2d'),
      R = el.getBoundingClientRect(),
      W = R.width || 1,
      H = R.height || 1;
    c.width = W * k;
    c.height = H * k;
    x.scale(k, k);
    x.fillStyle = color;
    x.textBaseline = 'alphabetic';
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walk.nextNode())) {
      const s = getComputedStyle(n.parentElement),
        r = document.createRange();
      x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      for (const m of n.data.matchAll(/\S+/g)) {
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        const q = r.getBoundingClientRect(),
          t = x.measureText(m[0]);
        x.fillText(
          m[0],
          q.left - R.left,
          q.top - R.top + q.height / 2 + (t.fontBoundingBoxAscent - t.fontBoundingBoxDescent) / 2,
        );
      }
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    const m = new T.Mesh(
      new T.PlaneGeometry(b.m, b.h),
      new T.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        color: new T.Color(1.5, 1.5, 1.5),
      }),
    );
    return m;
  }
  // at: the middle of its top edge. turn: which way it faces (0 is towards +z)
  hang(b, at, turn, stop, from, to) {
    if (!b.el) return b;
    const c = Math.cos(turn),
      s = Math.sin(turn);
    Object.assign(b, {
      stop,
      from,
      to,
      near: null,
      x: [c, 0, -s],
      n: [s, 0, c],
      o: [at[0] - (c * b.m) / 2 + s * 0.02, at[1], at[2] + (s * b.m) / 2 + c * 0.02],
    });
    this.list.push(b);
    return b;
  }
  update(u) {
    const { w } = this,
      { cam, W, H } = w;
    let vp = null;
    for (const b of this.list) {
      let on = u > b.from && u < b.to;
      if (on) {
        C.copy(cam.position);
        on = (C.x - b.o[0]) * b.n[0] + (C.z - b.o[2]) * b.n[2] > 0.3;
      }
      if (on) {
        vp ||= M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
        const { o, x, s, el } = b,
          q = [],
          col = (a, e, c, d, k) => {
            const X = (vp[0] * a + vp[4] * e + vp[8] * c + vp[12] * d) * k,
              Y = (vp[1] * a + vp[5] * e + vp[9] * c + vp[13] * d) * k,
              Q = (vp[3] * a + vp[7] * e + vp[11] * c + vp[15] * d) * k;
            return [((X + Q) * W) / 2, ((Q - Y) * H) / 2, 0, Q];
          };
        const c0 = col(...x, 0, s),
          c1 = col(0, -1, 0, 0, s),
          c3 = col(...o, 1, 1),
          w0 = c3[3],
          pw = b.m / s,
          ph = b.h / s;
        on = w0 > 0.2 && w0 + c0[3] * pw > 0.2 && w0 + c1[3] * ph > 0.2 && w0 + c0[3] * pw + c1[3] * ph > 0.2;
        if (on) {
          const k = 1 / w0,
            L = [],
            T0 = [];
          for (const [i, j] of [
            [0, 0],
            [pw, 0],
            [0, ph],
            [pw, ph],
          ]) {
            const d = c3[3] + c0[3] * i + c1[3] * j;
            L.push((c3[0] + c0[0] * i + c1[0] * j) / d);
            T0.push((c3[1] + c0[1] * i + c1[1] * j) / d);
          }
          on = Math.max(...L) > 0 && Math.min(...L) < W && Math.max(...T0) > 0 && Math.min(...T0) < H;
          if (on) {
            for (const c of [c0, c1, [0, 0, 1 / k, 0], c3]) for (const v of c) q.push(+(v * k).toFixed(7));
            el.style.transform = `matrix3d(${q.join()})`;
          }
        }
      }
      if (on !== b.near) {
        b.near = on;
        b.el.classList.toggle('near', on);
      }
    }
  }
}
