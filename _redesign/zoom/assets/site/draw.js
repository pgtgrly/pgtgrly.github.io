/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture: which worlds can be seen from here, and each of them drawn.
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { band, calm, N, TAN, mod, INKS } from './zoom.js';
import { gl, done, use, set, tri, bind } from './gpu.js';
import { P, want, tName, tWord, vw, asp, B, plan } from './pages.js';
import { tiles, bomb, bug, clap, beam, glint } from './board.js';
import { words_ } from './captions.js';
import { tiles as marks } from './speller.js';

// Keep the shader's two tile tables; while a charm is in the cloth
// the letters have neither material nor shadow.
const count = Math.max(1, marks.length) * 4;
const pieces = new Float32Array(count),
  surfaces = new Float32Array(count),
  empty = new Float32Array(count);
const bot = new Float32Array(4);

/* the camera */
export const out = (c, i) => {
    const [x, y, z, s, a] = plan[i].at,
      k = Math.cos(a),
      n = Math.sin(a);
    return { x: x + s * (c.x * k - c.y * n), y: y + s * (c.x * n + c.y * k), z: z + s * c.z, r: c.r + a };
  },
  into = (c, i) => {
    const [x, y, z, s, a] = plan[i].at,
      k = Math.cos(a),
      n = Math.sin(a),
      u = (c.x - x) / s,
      v = (c.y - y) / s;
    return { x: u * k + v * n, y: -u * n + v * k, z: (c.z - z) / s, r: c.r - a };
  };
// On wide screens the studio is a spread. Keep the charm on the
// left open to taps while a long paragraph on the right scrolls.
const viewAt = (i, caption) => {
  const { x, y, z } = plan[i].rest,
    row = i === 1 && asp >= 0.95 && !caption ? null : state.rows[i];
  const dy = row ? row.start - clamp(scrollY - row.y, 0, row.more) : 0;
  return { x, y: y + (dy * 2 * TAN * z) / innerHeight, z, r: 0 };
};
export const cam = (z, caption = false) => {
  const g = Math.floor(z),
    t = z - g,
    i = mod(g),
    j = mod(g + 1),
    a = viewAt(i, caption),
    b = out(viewAt(j, caption), j),
    pz = plan[j].at[2],
    da = a.z - pz,
    db = b.z - pz,
    d = da * Math.pow(db / da, t),
    u = (da - d) / (da - db),
    fz = mix(plan[i].f, pz + plan[j].at[3] * plan[j].f, smooth(0.1, 0.75, t)),
    c = { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: pz + d, r: plan[j].at[4] * smooth(0.08, 0.92, t) };
  return { g, c, foc: c.z - fz, ap: mix(plan[i].ap, plan[j].ap, t) };
};
const seen = (c) => {
  const h = c.z * TAN,
    s = Math.abs(Math.sin(c.r)),
    k = Math.abs(Math.cos(c.r));
  return { z: c.z, hx: Math.abs(c.x) + h * (asp * k + s), hy: Math.abs(c.y) + h * (k + asp * s) };
};

/* draw what can be seen, outermost first */
const uni = (g, c) => {
  const i = mod(g),
    u = { ...plan[i].u },
    lap = ((Math.floor(g / N) % INKS.length) + INKS.length) % INKS.length;
  u.uInk = INKS[lap];
  if (i === 1 || i === 2) u.uCharm = state.colour;
  if (i === 1) {
    const age = clamp((state.t - state.turn) / 0.78);
    const k = smooth(0, 1, age);
    const twist = state.twirl || state.colour[3] === 2 ? Math.PI * 2 : state.colour[3] === 1 ? 0.58 : 0.23;
    u.uTurn = calm
      ? [state.tilt, state.tilt ? -0.06 : 1.35]
      : [state.turnDir * twist * (1 - k), -1.35 + 2.7 * k];
    if (state.tCharm) {
      u.uTile = u.uTileB = empty;
      if (asp < 0.95) {
        bot.set(u.uBot);
        bot[0] = 0.405;
        u.uBot = bot;
      }
    } else {
      for (let k = 0; k < tiles.length; k++) {
        const q = tiles[k],
          n = k * 4;
        pieces[n] = q.x;
        pieces[n + 1] = q.y;
        pieces[n + 2] = q.z;
        pieces[n + 3] = q.a;
        surfaces[n] = k;
        surfaces[n + 1] = k === 1 || q.late ? 1 : 0;
        surfaces[n + 2] = q.s * plan[1].tiles.s;
        surfaces[n + 3] = q.tip;
      }
      u.uTile = pieces;
      u.uTileB = surfaces;
    }
    u.uSpark = state.tCharm ? 0 : bomb.spark;
    const f = state.t - bomb.at;
    u.uBoom = [plan[1].u.uBomb[0], plan[1].u.uBomb[1], f < 4 ? Math.max(f, 0.001) : 0, 0];
  }
  if (i === 2)
    u.uBeam = [
      glint.on ? c.x + glint.x * asp * c.z * TAN : beam.x,
      glint.on ? c.y + glint.y * c.z * TAN : beam.y,
      0.34,
      beam.k,
    ];
  if (i === 5) u.uPull = [c.x + glint.x * asp * c.z * TAN, c.y + glint.y * c.z * TAN, glint.on ? 1 : 0, 0];
  if (i === 3) u.uClap = [clap.v, 0, 0, 0];
  if (i === 4) {
    u.uBug = [
      bug.x + plan[4].u.uBug[0],
      bug.y + plan[4].u.uBug[1],
      bug.a,
      plan[4].u.uBug[3] * (1 + bug.fly * 0.35),
    ];
    u.uFly = bug.fly;
  }
  return u;
};
const views = (z0) => {
  const v = cam(z0);
  let g = v.g,
    c = v.c,
    foc = v.foc;
  const first = { g, c };
  while (!plan[mod(g)].full(seen(c)) && g > first.g - 2) {
    foc *= plan[mod(g)].at[3];
    c = out(c, mod(g));
    g--;
  }
  const L = [];
  for (let k = 0; k < 5; k++) {
    L.push({ g, c, foc });
    const j = mod(g + 1),
      n = into(c, j);
    if (n.z < 0) break;
    foc /= plan[j].at[3];
    g++;
    c = n;
    if ((1.2 / (c.z * TAN)) * B.h < 3) break;
  }
  return { L, ap: v.ap };
};
export function draw() {
  if (!B || !vw) return;
  const { L, ap } = views(state.z);
  gl.bindFramebuffer(gl.FRAMEBUFFER, B.f);
  gl.viewport(0, 0, B.w, B.h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let k = 0;
  for (const { g, c, foc } of L) {
    const i = mod(g),
      p = want(i);
    if (k++ && !done(p)) break;
    use(p);
    bind(0, state.noise);
    bind(1, i === 2 ? tWord : tName);
    bind(2, state.fibre);
    bind(3, state.tCharm || state.tGlyph);
    const size = [0, 1.5, 2.2, 2.9, 4.6, 4.05, 4.2][i] / (c.z * TAN);
    set(p, {
      uRes: [B.w, B.h],
      uAp: [ap, 0.028],
      uC: [c.x, c.y, c.z],
      uTan: TAN,
      uFront: plan[i].front,
      uT: state.t,
      uRoll: c.r,
      uFoc: foc,
      uAA: size < 0.3 && k > 1 ? 2 : 1,
      uMouse: [glint.x, glint.y, 0, 0],
      uN: 0,
      uW: 1,
      uF: 2,
      uG: 3,
      ...uni(g, c),
    });
    if (k > 1 && c.z > 0) {
      const f = B.h / 2 / (c.z * TAN),
        a = -c.r,
        X = -c.x * Math.cos(a) + c.y * Math.sin(a),
        Y = -c.x * Math.sin(a) - c.y * Math.cos(a),
        r = [3.6, 4.2, 40, 2.95, 5.2, 4.1, 4.25][i] * f + 4;
      gl.enable(gl.SCISSOR_TEST);
      const x0 = clamp(Math.floor(B.w / 2 + X * f - r), 0, B.w),
        y0 = clamp(Math.floor(B.h / 2 + Y * f - r), 0, B.h);
      gl.scissor(
        x0,
        y0,
        clamp(Math.ceil(B.w / 2 + X * f + r), 0, B.w) - x0,
        clamp(Math.ceil(B.h / 2 + Y * f + r), 0, B.h) - y0,
      );
    }
    tri();
    gl.disable(gl.SCISSOR_TEST);
  }
  gl.disable(gl.BLEND);
  const ch = B.chain;
  use(P.lens);
  gl.bindFramebuffer(gl.FRAMEBUFFER, ch[0].f);
  bind(0, B.c);
  bind(1, B.k);
  set(P.lens, { t: 0, k: 1, uAsp: asp, uMax: 0.028 });
  tri();
  use(P.down);
  for (let i = 1; i < ch.length; i++) {
    bind(0, ch[i - 1].t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ch[i].f);
    gl.viewport(0, 0, ch[i].w, ch[i].h);
    set(P.down, { t: 0, px: [1 / ch[i - 1].w, 1 / ch[i - 1].h], first: i === 1 ? 1 : 0 });
    tri();
  }
  use(P.up);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  for (let i = ch.length - 1; i > 1; i--) {
    bind(0, ch[i].t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ch[i - 1].f);
    gl.viewport(0, 0, ch[i - 1].w, ch[i - 1].h);
    set(P.up, { t: 0, px: [1 / ch[i].w, 1 / ch[i].h] });
    tri();
  }
  gl.disable(gl.BLEND);
  use(P.film);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, B.w, B.h);
  bind(0, ch[0].t);
  bind(1, (ch[1] || ch[0]).t);
  set(P.film, {
    t: 0,
    b: 1,
    px: [1 / B.w, 1 / B.h],
    uT: calm ? 1 : state.t,
    uAsp: asp,
    uRush: calm ? 0 : Math.min(1, state.rush),
    uFlash: state.flash,
  });
  tri();
  if (!band) words_();
}
