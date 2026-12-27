/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drop and what it is drawn with: the graphics card’s programs, the letters as distances, the ball’s spikes.
import { state } from './state.js';
import { clamp, rng } from './kit/shape.js';
import { write } from './kit/strokes.js';
import { before as now, after as later } from './words.js';
import { open } from './gpu.js';
import { QUAD, SPLATV, SPLAT, SKIN, TALL, STAIN, SHEET, BLENDIN, BLUR, FINISH } from './light.js';
import { DROP, SHADE, SEEDS } from './forms.js';
import { PAIR } from './crew.js';
import { Liquid } from './liquid.js';
import { canvas, band, pin, still, q } from './drop.js';

export const G = open(canvas, pin);
if (!G) throw 'no 3D here';
export const { gl, set, full, onto } = G;
export const P = {
  splat: G.prog(SPLATV, SPLAT),
  skin: G.prog(QUAD, SKIN),
  tall: G.prog(QUAD, TALL),
  stain: G.prog(QUAD, STAIN),
  shade: G.prog(QUAD, SHADE),
  sheet: G.prog(QUAD, SHEET),
  drop: G.prog(QUAD, DROP),
  pair: G.prog(QUAD, PAIR),
  mixin: G.prog(QUAD, BLENDIN),
  blur: G.prog(QUAD, BLUR),
  finish: G.prog(QUAD, FINISH),
};
export const card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
export const R = rng(7),
  N = band ? 900 : 3400,
  liquid = new Liquid(N, R),
  draw = G.many(N);
// Supersampling 3,400 reflective drops at full density can block software GL for minutes.
export const economical = soft && !q.has('fine') && !q.has('n');
state.scale = still || pin ? (economical ? 0.72 : 1) : soft ? 0.4 : 0.85;
// the short word and the long one as distances, for the shape the drop takes after the bang
export const catTex = (() => {
  const W = 832,
    H = 416,
    s = W / 5.2,
    a = new Uint8Array(W * H),
    seg = [now, later].map((w, n) => {
      const gap = n ? 0.34 : 0.42,
        t = write(w, { height: Math.min(0.92, 4.7 / Math.max(1, write(w, { gap }).box.w)), gap }),
        out = [];
      for (const st of t.strokes)
        for (let i = 1; i < st.length; i++)
          out.push([...st[i - 1], st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]]);
      return out;
    });
  for (let n = 0; n < 2; n++)
    for (let j = 0; j < H / 2; j++)
      for (let i = 0; i < W; i++) {
        const x = (i + 0.5) / s - 2.6,
          y = ((j + 0.5) / (H / 2) - 0.5) * 1.3;
        let m = 1e9;
        for (const [ax, ay, dx, dy] of seg[n]) {
          const l = dx * dx + dy * dy || 1e-9,
            k = clamp(((x - ax) * dx + (y - ay) * dy) / l),
            ex = x - ax - dx * k,
            ey = y - ay - dy * k,
            d = ex * ex + ey * ey;
          if (d < m) m = d;
        }
        a[i + (j + (n * H) / 2) * W] = clamp(Math.sqrt(m) / 1.2 + 0.5) * 255;
      }
  return G.grey(W, H, a);
})();

// where the spikes of the ball and the bomb stand
export let spots = null;
export const spread = () => {
  const p = G.prog(QUAD, SEEDS);
  spots = [320, 220].map((n) => {
    const t = G.target(512, 512);
    onto(t);
    set(p, { uN: n });
    full();
    return t;
  });
};
