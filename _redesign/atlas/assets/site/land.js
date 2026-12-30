/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheet at this size, and the worker that raises the land on it, rivers, roads and towns included.
import { state } from './state.js';
import { plan } from './atlas/plan.js';
import { Pen, rivers, roads, town, engrave } from './atlas/pen.js';
import { calmGround } from './atlas/calm.js';
import { clamp } from './kit/shape.js';
import { root, $, $$, calm, pin, cv, map, table, g, gl, s } from './stage.js';
import { quality, raise, wake } from './scene.js';
import { row } from './printing.js';

// ---------------------------------------------------------------- the sheet
export const big = () => (state.L.small ? 1.9 : 1),
  seaAt = () => s.sea + s.rain * 0.12,
  height = (x, y) => {
    const X = clamp(Math.floor(x / 4), 0, state.L.P.gw - 1),
      Y = clamp(Math.floor(y / 4), 0, state.L.P.gh - 1);
    return state.H[X + Y * state.L.P.gw];
  };
export function lay() {
  state.W = root.clientWidth;
  state.V = innerHeight;
  const wasSmall = state.L?.small,
    wasSW = state.L?.SW,
    wasSH = state.L?.SH;
  const n = plan(state.W, state.V);
  const fresh =
    !state.L || n.small !== wasSmall || n.SW !== wasSW || Math.abs(n.SH - wasSH) > (n.small ? 420 : 60);
  if (!fresh) {
    n.P = state.L.P;
    n.L = state.L.L;
    n.SH = state.L.SH;
    n.SW = state.L.SW;
    n.stops = state.L.stops;
    n.sheet = state.L.sheet;
  }
  state.L = n;
  if (fresh) row(state.L.P);
  root.classList.toggle('narrow', n.small);
  for (const e of $$('.map [data-at]')) {
    const p = state.L.L[e.dataset.at];
    if (!p) continue;
    e.style.left = p.x * state.L.k + 'px';
    e.style.top = (p.y + state.L.top + state.L.rim) * state.L.k + 'px';
    e.style.width = p.w * state.L.k + 'px';
  }
  table.style.height = (state.L.SH + state.L.M + state.L.top + state.L.rim + state.L.tail) * state.L.k + 'px';
  $('.top').style.cssText =
    `left:${(state.L.small ? 0 : 2) * state.L.k}px;top:${state.L.rim * state.L.k + (state.L.top * state.L.k - 44) / 2 - 3}px`;
  s.x = clamp(s.x || state.L.vx, ...reach());
  size();
  if (fresh) begin();
  quiet();
}
// where a name stands, the printer breaks the rivers, woods and contours: measured from the words themselves
function quiet() {
  state.clear?.drop();
  state.clear = calmGround(g, map, state.L);
  state.all = true;
}
export const reach = () => {
  const lo = -state.L.M - state.L.rim,
    hi = state.L.SW + state.L.M + state.L.rim - state.L.Wu;
  return hi < lo ? [(lo + hi) / 2, (lo + hi) / 2] : [lo, hi];
};
export function size() {
  state.over = calm || pin !== null ? 0 : Math.round(state.V * 0.16);
  const w = state.W,
    h = state.V + state.over * 2,
    dpr = Math.min(devicePixelRatio || 1, state.L.small ? 2.2 : 2),
    most = state.L.small ? 1.9e6 : 2.7e6;
  state.scale = Math.min(dpr, Math.sqrt(most / (w * h))) * quality;
  const cw = Math.max(2, Math.round(w * state.scale)),
    ch = Math.max(2, Math.round(h * state.scale));
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  if (cv.width === cw && cv.height === ch && state.hT) return;
  if (cv.width !== cw) cv.width = cw;
  if (cv.height !== ch) cv.height = ch;
  state.hT?.drop();
  state.aT?.drop();
  state.hT = g.target(cw, ch, [
    ['half', false],
    ['rgba8', false],
  ]);
  state.aT = g.target(cw, ch, [['rgba8', true]]);
  state.all = true;
}
let made; // tells the loader that the last hill is there
function begin() {
  state.work?.terminate();
  state.ready = false;
  for (const b in state.batches) state.batches[b].mesh.drop();
  state.batches = {};
  state.streams.forEach((q) => q.mesh.drop());
  state.streams = [];
  state.rail = null;
  s.word = '';
  s.wait = [];
  const P = state.L.P;
  state.H = new Float32Array(P.gw * P.gh);
  state.land && gl.deleteTexture(state.land.tex);
  state.land = g.texture(P.gw, P.gh, 'half', true, null);
  gl.bindTexture(gl.TEXTURE_2D, state.land.tex);
  gl.texSubImage2D(
    gl.TEXTURE_2D,
    0,
    0,
    0,
    P.gw,
    P.gh,
    gl.RGBA,
    gl.FLOAT,
    new Float32Array(P.gw * P.gh * 4).fill(0).map((_, i) => (i % 4 ? 0 : -3)),
  );
  // Behind the loader nobody can watch it grow, so all of it is made there without a pause
  P.quick = calm || pin !== null || !!window.loading?.on;
  made?.();
  window.loading?.wait(new Promise((go) => (made = go)));
  const pen = new Pen();
  for (const [t, c, h, on] of P.names)
    engrave(pen, t, c, h, on === 'water' ? [0.2, 0.42, 0.56, 0.85] : [0.16, 0.13, 0.16, 0.92], {
      slant: on === 'water' ? 0.26 : 0,
      weight: h < 24 ? 1.5 : 1,
      halo: on === 'water' ? 0 : 2.4,
    });
  state.batches.names = { mesh: pen.mesh(g), grow: 1, to: 1, mask: 0 };
  state.work = new Worker(new URL('./atlas/worker.js', import.meta.url), { type: 'module' });
  state.work.onmessage = heard;
  state.work.onerror = (e) => {
    e.preventDefault?.();
    fail();
  };
  state.work.postMessage({ do: 'begin', P: JSON.parse(JSON.stringify(P)) });
  raise('MANGO', true);
}
export const fail = () => {
  state.dead = true;
  made?.();
  state.work?.terminate();
  root.classList.remove('js', 'lit');
  map.style.transform = '';
};
function heard({ data: m }) {
  if (m.data) {
    gl.bindTexture(gl.TEXTURE_2D, state.land.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, m.x0, m.y0, m.w, m.d, gl.RGBA, gl.FLOAT, m.data);
    const P = state.L.P;
    for (let y = 0, i = 0; y < m.d; y++)
      for (let x = 0; x < m.w; x++, i += 4) state.H[x + m.x0 + (y + m.y0) * P.gw] = m.data[i];
    state.dirty.push([m.x0 * 4 - 8, m.y0 * 4 - 8, (m.x0 + m.w) * 4 + 8, (m.y0 + m.d) * 4 + 8]);
    if (m.id === 'name') root.classList.remove('developing');
    if (m.id === 'word' || m.id === 'isle') {
      s.rising = m.last ? 0 : 1;
    }
    if (m.last && m.rivers.length)
      line(m.id, rivers(m.rivers, 4, state.L.small ? 1.7 : 1), { grow: 0, rate: 0.45 });
    else if (state.batches[m.id] && !m.last) drop(m.id);
  }
  if (m.id === 'roads') {
    const r = roads(m.roads, 4, state.L.P.rail, big()),
      b = big();
    state.rail = r.rail;
    state.L.P.places.talk.forEach((p, i) => town(r.pen, p[0], p[1], 30, 5 + i, b));
    state.L.P.places.post.forEach((p, i) => town(r.pen, p[0], p[1], 11, 31 + i, b));
    state.L.P.places.stop.forEach((p) => {
      const q = near(state.rail, p);
      r.pen.dot(q[0], q[1], 6.5 * b, [0.99, 0.98, 0.95, 1], 1.7 * b);
      p[0] = q[0];
      p[1] = q[1];
    });
    line('roads', r.pen, { grow: 0, rate: 0.5 });
  }
  if (m.id === 'done') {
    state.ready = true;
    made?.();
    root.classList.add('grown');
  }
  if (m.id === 'settled') {
    const pen = roads(m.roads, 4, 9, big()).pen;
    m.towns.forEach((p, i) => town(pen, p[0], p[1], i ? 9 : 17, m.t.join('').length * 7 + i, big()));
    line('wordtown', pen, { grow: 0, rate: 0.35 });
    s.rising = 0;
    s.wait = s.wait.filter((w) => w !== 'word');
  }
  if (m.id === 'risen') s.rising = 0;
  if (calm && pin === null) wake();
}
const near = (l, p) =>
  l.reduce(
    (a, q) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return d < a[2] ? [q[0], q[1], d] : a;
    },
    [p[0], p[1], 1e9],
  );
export const drop = (id) => {
  state.batches[id]?.mesh.drop();
  delete state.batches[id];
};
function line(id, pen, o) {
  drop(id);
  if (!pen.i.length) return;
  state.batches[id] = { mesh: pen.mesh(g), mask: 1, to: 1, ...o };
  if (calm || pin !== null) state.batches[id].grow = 1;
  state.all = true;
}
