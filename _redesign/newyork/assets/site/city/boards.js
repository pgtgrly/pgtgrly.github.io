/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words are ordinary HTML. Each block of it is pinned to a board in the city, so it moves, turns and shrinks with it.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
const M = new T.Matrix4(),
  C = new T.Vector3();
export class Boards {
  constructor(w) {
    this.w = w;
    this.list = [];
    if (w.band) return;
    this.pages = new ResizeObserver(() => this.size());
    addEventListener('resize', () => this.size());
    document.addEventListener('focusin', (e) => {
      if (!e.target.matches(':focus-visible')) return;
      const b = this.list.find((b) => b.el.contains(e.target));
      if (!b) return;
      let position = w.scrollFor(b.stop);
      if (b.over) {
        const y = e.target.getBoundingClientRect().top - b.el.getBoundingClientRect().top;
        const t = clamp((y - innerHeight / 3) / b.over);
        position = this.page(b, t);
      }
      scrollTo({ top: position, behavior: 'instant' });
    });
    if (w.still) {
      // Even when the view is a print, let a long board travel past.
      let quiet;
      addEventListener(
        'scroll',
        () => {
          if (!w.run || !document.documentElement.classList.contains('lit')) return;
          if (this.reading?.over) w.run(1);
          clearTimeout(quiet);
          quiet = setTimeout(() => w.run(1), 200);
        },
        { passive: true },
      );
    }
  }
  // In front of a sign the lens is square to it. Keep the painted backing
  // and every line on it at the same scale, leaving the sky above on a phone.
  size() {
    const { w } = this;
    const W = w.W;
    const h = Math.min(innerHeight, w.H);
    this.top = W <= 724 ? 82 : 68;
    this.bottom = h - 66;
    const room = Math.max(1, this.bottom - this.top);
    for (const b of this.list) {
      const height = b.el.offsetHeight;
      b.h = height * b.s;
      if (!b.stop) {
        // The theatre's still picture has a much deeper border. Once lit,
        // centre the bio inside the real canopy, below the last row of bulbs.
        if (w.marquee) b.o[1] = w.marquee.at[1] - (w.marquee.high - b.h) / 2;
        continue;
      }
      b.scale = Math.min(1.16, (W - 26) / b.el.offsetWidth, Math.max(1, room / height));
      b.over = Math.max(0, b.scale * height - room);
      b.el.closest('.stop').style.setProperty('--spill', Math.ceil(b.over * 2.15) + 'px');
    }
  }
  page(b, t) {
    // The last stop has no onward walk.
    const { w } = this;
    return w.scrollFor(b.stop + mix(-0.16, b.stop === w.stops.length - 1 ? 0.05 : 0.3, t));
  }
  face(P, A, u, fov) {
    const { w } = this;
    const b = (this.reading = this.list.find((b) => b.stop && Math.abs(b.stop - u) < 0.28));
    if (!b) return;
    const near = (b.nearness = smooth(0.28, 0.055, Math.abs(b.stop - u)));
    const { o, n, s } = b;
    const projected = Math.tan((fov * Math.PI) / 360);
    const lens =
      w.W / w.H < 0.9
        ? Math.min(Math.tan(Math.PI / 5), projected * mix(1.2, 1.7, smooth(0.55, 0.9, u)))
        : projected;
    const d = Math.abs((P.x - o[0]) * n[0] + (P.z - o[2]) * n[2]);
    const distance = (w.H * s) / (2 * lens * b.scale);
    const step = (distance - d) * near;
    P.x += n[0] * step;
    P.z += n[2] * step;
    // On the pavement the window is above its board. Look in over the sill.
    if (w.narrow && b.stop === 1 && w.shop) P.y = mix(P.y, w.shop.win[2] + 0.8, near);
    A.x = mix(A.x, P.x - n[0] * distance, near);
    A.y = mix(A.y, P.y, near);
    A.z = mix(A.z, P.z - n[2] * distance, near);
  }
  frame(u, lift) {
    const { w, reading: b } = this;
    if (!b) return [0, 0];
    const { W, H, cam } = w;
    const { o, x, s, scale, nearness } = b;
    const p = cam.position;
    const left = W / 2 + (((o[0] - p.x) * x[0] + (o[2] - p.z) * x[2]) * scale) / s;
    const top = H / 2 + ((p.y - o[1]) * scale) / s;
    const x0 = clamp(left, 13, W - (b.m * scale) / s - 13);
    const high = this.bottom - (b.h * scale) / s;
    const y0 = b.over
      ? this.top - b.over * clamp((scrollY - this.page(b, 0)) / (this.page(b, 1) - this.page(b, 0) || 1))
      : w.narrow
        ? high
        : clamp(top, this.top, high);
    return [(nearness * (x0 - left)) / W, nearness * ((top - y0) / H - lift)];
  }
  // px: how wide the block is laid out, m: how wide that is in the city. Its height comes from the words, so longer copy makes a taller board
  lay(name, px, m) {
    const el = document.querySelector(`[data-board="${name}"]`);
    if (!el) return { s: m / px, m, h: m * 0.7 };
    if (name !== 'marquee') px = Math.min(px, Math.max(250, this.w.W - 26));
    el.style.setProperty('--w', px + 'px');
    el.style.width = px + 'px'; // measured before the page is lit, when the style sheet doesn't say so yet
    return { el, s: m / px, m, h: (el.offsetHeight * m) / px };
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
    if (!this.w.band) {
      this.pages.observe(b.el);
      this.size();
    }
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
