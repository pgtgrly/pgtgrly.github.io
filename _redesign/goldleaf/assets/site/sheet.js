/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is painted on it, and the words that hang in the picture.
import { state } from './state.js';
import { Sheet, mix, clamp, smooth } from './pen.js';
import { Atlas, paint, name } from './places.js';
import { border } from './margin.js';
import { WAY, END, spot, terrain } from './acts.js';
import { $, $$, view, layout } from './goldleaf.js';
import { G, gl, S, buf, stage } from './desk.js';

// where we stand. At the very end the land is drawn together into one hand
export function camera() {
  const e = smooth(4.14, 4.86, S.u),
    cam = S.cam,
    wf = state.L.D + cam - END,
    f1 = ((state.L.fw * (state.L.tall ? 0.335 : 0.36)) / state.L.isle) * (state.L.D + WAY[5] - END),
    h1 = (state.L.fh * (state.L.tall ? 0.32 : 0.43) * (state.L.D + WAY[5] - END)) / f1;
  const E = e * e * (3 - 2 * e);
  return {
    cam,
    lean: S.lean,
    D: state.L.D,
    f:
      state.L.f *
      Math.pow(((f1 / (state.L.D + WAY[5] - END)) * Math.max(wf, 1)) / state.L.f, smooth(4.08, 4.62, S.u)),
    hi: mix(state.L.hi, h1, E),
    X: mix(state.L.X0, state.L.X0 + state.L.fw * (state.L.tall ? 0.0 : 0.02), E),
    Y: mix(state.L.Y0, state.L.box[3] - state.L.fh * (state.L.tall ? 0.215 : 0.165), E),
    wh: Math.max(state.L.wh, wf),
    e: E,
  };
}
export const base = (V) => ({
  uRes: [state.W, state.H],
  uDpr: buf.w / state.W,
  uCam: [V.cam, V.lean, V.hi, V.f],
  uCen: [V.X, V.Y, V.D, 0],
  uBox: state.L.box,
  uFar: [state.L.wh * 0.56, state.L.wh * 1.0, 0],
  uT: S.T,
  tN: 0,
  uGo: [
    (state.L.fw / (state.L.tall ? 6 : 8)) * 1.15,
    state.L.road,
    state.L.sway,
    Math.min(state.W, state.H) * 0.26,
  ],
  uRiv: [state.L.river[0], state.L.river[1], 0, 0],
  uEnd: [mix(60, state.L.isle, smooth(4.0, 4.5, S.u)), 0, 0, 0],
});
export function build() {
  state.L = layout(state.W, state.H);
  const tall = state.L.tall;
  const [left, top, right, bottom] = state.L.box;
  for (const list of $$('.cloths,.books')) {
    list.style.clipPath =
      'inset(' +
      [top, state.W - right, state.H - bottom, left].map((n) => Math.max(0, n) + 'px').join(' ') +
      ')';
  }
  if (!state.atlas || state.atlas.tall !== tall) {
    const q = clamp(((S.dpr * Math.min(state.W, state.H)) / 800) * 0.9 + 0.25, 0.5, 1),
      sheets = [new Sheet(2048, 3072)],
      A = new Atlas(sheets, q);
    A.tall = tall;
    A.G = paint(A, tall);
    // Crop the last page to its ink. Its canvas still has the original row
    // stride, so this needs no intermediate copy or redraw.
    const last = sheets[A.n],
      height = Math.min(last.h, Math.max(64, A.y + A.row));
    for (const rect of Object.values(A.at)) {
      if (rect.p !== A.n) continue;
      rect.u[1] *= last.h / height;
      rect.u[3] *= last.h / height;
    }
    last.h = height;
    for (const t of new Set(state.tex)) {
      gl.deleteTexture(t.a);
      gl.deleteTexture(t.m);
    }
    state.tex = sheets.slice(0, A.n + 1).map((s) => G.sheet(s));
    if (!state.tex[1]) state.tex[1] = state.tex[0];
    for (const s of sheets) for (const c of [s.a, s.b]) c.canvas.width = c.canvas.height = 1;
    state.atlas = A;
    S.used = [A.n, A.y + A.row];
  }
  // how big the name can be decides the scale of everything
  const g = state.atlas.G,
    gap = tall ? 0.045 : 0.085,
    wide1 = g.P.W + g.R.w + g.A.w * 2 + g.N.w + g.V.w + gap * 5,
    wide2 = g.G.W + g.A2.w + g.R2.w + g.G2.w + gap * 3,
    p1 = Math.min((state.L.fw * (tall ? 0.895 : 0.9)) / wide1, state.L.fh * 0.42),
    p2 = Math.min(p1 * (tall ? 0.92 : 0.63), (state.L.fw * 0.82) / wide2);
  state.L.f = p1 * state.L.w1;
  state.L.h1 = 1;
  state.L.h2 = (p2 * state.L.w2) / state.L.f;
  state.L.hi = ((state.L.Y0 - state.L.yh) * state.L.wh) / state.L.f;
  state.L.half = (w) => (state.L.fw / 2 / state.L.f) * w;
  state.L.road = state.L.half(1.75) * (tall ? 0.56 : 0.5);
  state.L.sway = tall ? 0.22 : 0.8;
  state.L.isle = state.L.half(2.2) * (tall ? 1.55 : 1.45);
  state.L.river = [23.75, 0.62];
  state.L.line = 1;
  state.rows = name(state.L, g);
  state.ground = terrain(state.L);
  for (const o of state.solids) {
    gl.deleteVertexArray(o.v);
    o.bufs.forEach((b) => gl.deleteBuffer(b));
  }
  state.solids = [state.rows.A, state.rows.B, state.ground.S, state.ground.W].map((s) => {
    const d = new Float32Array(s.v),
      o = G.vao([
        {
          data: d,
          stride: 16,
          attrs: [
            [0, 3],
            [1, 2],
            [2, 2],
            [3, 4],
            [4, 3],
            [5, 2],
          ],
        },
      ]);
    o.n = d.length / 16;
    return o;
  });
  state.leaves = view === undefined ? border(state.L) : [];
  words(true);
  // on small books there is room for the titles alone
  const page = (state.L.books[0].k * state.L.f) / state.L.shelfW;
  $('.books')?.classList.toggle('small', page * 190 < (tall ? 136 : 88));
}
// the words that hang in the picture: on cloths, on books, on the little things in the hand
export const cloth = $$('.cloths li'),
  book = $$('.books li'),
  tiny = $$('.tiny a'),
  bombB = $('.bomb');
// The little scenes in the palm are too close for five fingers. Give each
// its own slip of vellum. A tap on the miniature itself still takes you back.
const places = [];
export function hand(x, y) {
  if (S.u < 4.7) return false;
  let closest,
    dist = 1;
  for (const p of places) {
    const d = Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry);
    if (d < dist) {
      dist = d;
      closest = p.a;
    }
  }
  closest?.click();
  return !!closest;
}
export function words(fresh) {
  const V = S.V || camera(),
    put = (el, q, w, h, dy) => {
      const [x, y, k] = stage.see(q.x, q.y + dy * q.k, q.s),
        full = (state.L.f / (q.at || 2.15)) * q.k;
      if (fresh) {
        el.style.width = w * full * (q.kx || 1) + 'px';
        el.style.fontSize =
          (q.cl
            ? clamp(full * 27, 13.8, 26)
            : state.L.tall || state.L.short
              ? clamp(full * 21, state.L.short ? 9.4 : 13.7, 26)
              : clamp(full * (q.big || 20), 12.5, 34)) + 'px';
      }
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${((k * q.k) / full).toFixed(4)})`;
    };
  stage.L = state.L;
  stage.V = V;
  if (fresh || Math.abs(S.u - 3) < 0.6)
    cloth.forEach((e, i) =>
      put(e, { ...state.L.cloths[i], big: 25, at: state.L.lineW, cl: state.L.stack }, 356, 0, 118),
    );
  if (fresh || Math.abs(S.u - 4) < 0.6)
    book.forEach((e, i) => put(e, { ...state.L.books[i], big: 19.5, at: state.L.shelfW }, 200, 0, 95));
  if (S.u > 4.4 && tiny.length) {
    const o = (i) => spot(state.L, i),
      T = [
        [0, 0.1, state.L.D - state.L.w1 - 1.5, 6.4, 1.9],
        [state.L.work.x, 0.75 * state.L.work.k, state.L.work.s, state.L.work.k * 3.4, state.L.work.k * 1.7],
        [state.L.room.x, 0.19 * state.L.room.w, state.L.room.s, state.L.room.w, state.L.room.w * 0.44],
        [
          state.L.line.x,
          state.L.line.top * 0.5,
          state.L.line.s,
          (state.L.fw / state.L.f) * 2.0,
          state.L.line.top,
        ],
        [
          o(4).cx,
          state.L.books[0].y * 0.62,
          state.L.books[0].s,
          (state.L.fw / state.L.f) * 1.9,
          state.L.books[0].y * 1.5,
        ],
      ];
    tiny.forEach((a, i) => {
      const [x, y, s, w, h] = T[i],
        [X, Y, k] = stage.see(x, y, s),
        L = state.L,
        left = i % 2 === 0,
        cx = left ? L.box[0] + L.fw * 0.15 : L.box[2] - L.fw * 0.15,
        cy = L.box[1] + L.fh * (0.7 - 0.115 * i),
        dx = X - cx,
        dy = Y - cy;
      places[i] = { x: X, y: Y, a, rx: Math.max(w * k * 0.5, 20), ry: Math.max(h * k * 0.5, 18) };
      a.style.cssText = `left:${cx.toFixed(1)}px;top:${cy.toFixed(1)}px;--r:${Math.hypot(dx, dy).toFixed(1)}px;--a:${Math.atan2(dy, dx).toFixed(4)}rad`;
    });
  }
}
