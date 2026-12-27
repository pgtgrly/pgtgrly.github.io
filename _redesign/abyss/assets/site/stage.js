/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water, the kinds of animal in it, how wide the window is and how deep each part of the page lies.
import { state } from './state.js';
import { rng } from './kit/shape.js';
import { water } from './deep.js';
import { LIFE, EMPTY } from './life.js';
import { DEEP } from './vista.js';
import { cv, $, qs, still, PI, EYE } from './abyss.js';

export let FOV = (42 * PI) / 180,
  VH = 7.677;
state.pinned = qs.has('u') ? +qs.get('u') : null;
export const W = water(cv, { keep: state.pinned !== null || still }),
  gl = W.gl;
export let vw = 0,
  vh = 0,
  tall = false,
  hw = 0,
  dpr = 1;
state.steps = still ? 40 : 18;
export const R = rng(4);
// ---- kinds, and herds of them ----
export const kinds = {},
  kind = (k) =>
    kinds[k] ||
    (kinds[k] = (() => {
      const d = LIFE[k] || DEEP[k];
      return {
        ...d,
        p: W.make(k, d.v, d.f),
        s: d.glass || d.flat ? null : W.make(k + ' shade', d.v, EMPTY),
      };
    })()),
  geos = new Map(),
  herds = [];
const upload = (g) => {
    const v = gl.createBuffer(),
      i = gl.createBuffer();
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, v);
    gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW);
    return { v, i, n: g.i.length };
  },
  geoOf = (key, f) => geos.get(key) || geos.set(key, upload(f())).get(key),
  spot = (() => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    return b;
  })();
// Only the floor changes with the window. There must never be a cache
// entry for every address bar height or turn of the phone.
export function clearFloor() {
  const g = geos.get('ground');
  if (g) {
    gl.deleteBuffer(g.v);
    gl.deleteBuffer(g.i);
    geos.delete('ground');
  }
}
export function missing(keys) {
  return keys.filter((k) => !geos.has(k));
}
export function prepare(entries) {
  for (const [key, mesh] of entries) geoOf(key, () => mesh);
}
// what the graphics card has to know to draw shape g once for each row of numbers in b
function rig(g, b) {
  const a = gl.createVertexArray();
  gl.bindVertexArray(a);
  if (g) {
    gl.bindBuffer(gl.ARRAY_BUFFER, g.v);
    for (const [l, s, o] of [
      [0, 3, 0],
      [1, 3, 12],
      [2, 4, 24],
    ]) {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, s, gl.FLOAT, false, 40, o);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i);
  } else {
    gl.bindBuffer(gl.ARRAY_BUFFER, spot);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  for (let l = 0; l < 3; l++) {
    gl.enableVertexAttribArray(3 + l);
    gl.vertexAttribPointer(3 + l, 4, gl.FLOAT, false, 48, l * 16);
    gl.vertexAttribDivisor(3 + l, 1);
  }
  gl.bindVertexArray(null);
  return a;
}
// less: plainer shapes, each with the size in dots below which it will do. reach: how far an animal of size 1 gets from its place.
// With it only those in sight are drawn (sight.js). dark: like less, for the lamp, who only wants shadows. at(i): where animal i is, if its numbers don't say it
export function herd(
  k,
  n,
  { geo, less, dark, reach, at, key = k, me = [0, 1, 0, 0], shade = true, y = [-1e9, 1e9] } = {},
) {
  const K = kind(k),
    g = K.spot ? null : geoOf(key, geo || K.geo),
    b = gl.createBuffer(),
    d = new Float32Array(n * 12);
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW);
  const plainer = (list, of) =>
    list?.map(([below, make]) => ({ below, g: geoOf(`${key} ${of} ${below}`, make) }));
  const shapes = [{ g }, ...(plainer(less ?? (geo ? [] : K.less), 'below') ?? [])],
    darker = plainer(dark ?? (geo ? null : K.dark), 'dark below');
  const h = {
    k,
    K,
    g,
    a: rig(g, b),
    b,
    d,
    n,
    me,
    y,
    shade,
    rig,
    at,
    reach: reach ?? K.reach,
    shapes,
    lamp: darker && [{ g }, ...darker],
    eyes: {},
    on: true,
    dirty: true,
    put(i, p, s, q = [0, 0, 0, 1], c = [0, 0, 0, 0]) {
      d.set([p[0], p[1], p[2], s, ...q, ...c], i * 12);
      h.dirty = true;
    },
  };
  for (let i = 0; i < n; i++) h.put(i, [0, 0, 0], 1);
  herds.push(h);
  return h;
}
export const lens = [0, 0, 0, 0],
  own = (u) => {
    u.uOpen && gl.uniform1f(u.uOpen, state.open);
    u.uLens && gl.uniform4fv(u.uLens, lens);
    u.uFall && gl.uniform1f(u.uFall, state.fall);
    u.uRope && gl.uniform4fv(u.uRope, state.line);
    if (u.uBerth) gl.uniform2f(u.uBerth, (state.Y[1] ?? 1e5) + T(0.38, 2.34), T(1.42, 2.4));
    u.uOdd && gl.uniform1f(u.uOdd, state.odd);
    const f = state.L.far;
    if (f) {
      u.uFar && gl.uniform4fv(u.uFar, f.far);
      u.uCall && gl.uniform4fv(u.uCall, f.calls);
      u.uTell && gl.uniform4fv(u.uTell, f.tells);
      u.uPt && gl.uniform4fv(u.uPt, f.pt);
    }
  };

// ---- where the words are, and so how deep everything lies ----
export let docY = [];
state.stops = $('.stop');
state.open = still ? 9 : 1.15;
export const measure = () => {
  vw = cv.clientWidth;
  vh = cv.clientHeight;
  tall = vw < vh * 0.82;
  const wide = Math.tan((21 * PI) / 180) * Math.max(1, ((tall ? 0.45 : 1.6) * vh) / vw);
  FOV = 2 * Math.atan(wide);
  VH = 2 * EYE * wide;
  hw = ((VH / 2) * vw) / vh;
  docY = state.stops.map((s) => s.offsetTop + (tall ? 0 : s.offsetHeight / 2 - vh / 2));
  docY[0] = 0;
  if (state.stops.length) docY[docY.length - 1] = document.documentElement.scrollHeight - innerHeight;
  state.Y = docY.map((d) => (-d / vh) * VH);
  lens[0] = tall ? 0.05 : 0.075;
  lens[1] = 1 / Math.tan(FOV / 2);
  lens[3] = vw / vh;
};
export const size = () => {
  dpr =
    Math.min(devicePixelRatio || 1, tall ? 2 : 1.6, Math.sqrt(2600000 / Math.max(1, vw * vh))) * state.scale;
  const w = Math.max(2, Math.round(vw * dpr)),
    h = Math.max(2, Math.round(vh * dpr));
  W.size(w, h, w * h > 1800000 ? 2 : 4);
};
export const T = (a, b) => (tall ? b : a);

// ---- the sea and all that is in it ----
export const cam = [0, 0, EYE],
  look = [0, 0],
  swim = [0, 0],
  mouse = { x: 0, y: 0, on: false, t: -99 },
  lamp = { on: 1, k: 1, aim: [0, 0, 0], p: [0, 0, 0], d: [0, 0, -1] },
  shock = { p: [0, 0, 0], r: 0, k: 0 },
  wake = new Float32Array(48).fill(-99);
export let glow = new Float32Array(32),
  glowC = new Float32Array(24);
