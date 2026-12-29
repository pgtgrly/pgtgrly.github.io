/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall and what it is drawn with: the graphics card’s programs, the size of the window, where the words and the tiles lie.
import { state } from './state.js';
import { apps } from './apps.js';
import { lowPower } from './surface.js';
import words, { speller } from './speller.js';
import { open } from './gpu.js';
import { QUAD, CASTV, CASTIN, CAST, SKIN, NAMES } from './plaster.js';
import { GRAIN, DROPV, DROPIN, DROP, SURF, SHADE, LIGHT, BLUR, FINISH } from './light.js';
import { chart } from './pigment.js';
import { Ledger, N } from './ledger.js';
import { parts } from './places.js';
import { impression } from './plaster.js';
import { PLACES } from './places.js';
import { canvas, $, pin, still, inner, acts, sum } from './onelitre.js';
import { measure } from './measure.js';
import { later, seen } from './step.js';
import { wake } from './pace.js';

export const G = open(canvas, pin);
if (!G) throw 'no 3D here';
export const { gl, set, full, onto } = G;
export const P = {
  cast: G.prog(CASTV, CAST, CASTIN),
  skin: G.prog(QUAD, SKIN),
  names: G.prog(QUAD, NAMES),
  grain: G.prog(QUAD, GRAIN),
  drop: G.prog(DROPV, DROP, DROPIN),
  surf: G.prog(QUAD, SURF),
  shade: G.prog(QUAD, SHADE),
  light: G.prog(QUAD, LIGHT),
  blur: G.prog(QUAD, BLUR),
  finish: G.prog(QUAD, FINISH),
};
const card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
export const cast = G.many(1800, 7),
  rain = G.many(N, 2),
  pig = chart(),
  tC = G.image(pig.n, pig.n, pig.a),
  table = G.table(256, 4),
  led = new Ledger();
export let W = 0,
  H = 0,
  U = 1,
  A = 1.6,
  tall = false,
  tops = [],
  tallness = [],
  places = [],
  res = 700,
  made = '';
state.scale = still || pin ? 1 : soft ? 0.5 : lowPower ? 0.72 : 1;

/* the wall: cast every stretch, and find out what each thing on it measures */
const isTray = () => !!apps.app && apps.app !== speller;
const marks = new Map();
function emblem(app) {
  let texture = marks.get(app);
  if (texture) marks.delete(app);
  else {
    if (marks.size === 4) {
      const [key, old] = marks.entries().next().value;
      old.drop();
      marks.delete(key);
    }
    texture = G.image(192, 192, impression(app), 'height');
  }
  marks.set(app, texture);
  return texture;
}
const studio = acts.findIndex((a) => a.dataset.place === 'studio');
const attach = (p, i, active) => {
  for (const t of p.things) {
    t.place = active ? i : -1;
    t.seen = t.measured && active;
  }
};
function load(p) {
  const [x, y, r, id] = p.insert;
  const colour =
    { attract: 'red', orbit: 'violet', pour: 'blue' }[apps.app.motion] ??
    ['red', 'violet', 'blue', 'green'][Math.max(0, apps.at - 1) % 4];
  led.things[p.off + id].want = parts(colour, 312);
  p.print = emblem(apps.app);
  p.plate = [x, y + p.y0, r, id + p.off];
}
// Neither an app change nor a new wash of colour rebuilds the wall.
export function switchTray() {
  const old = places[studio];
  if (!old) return;
  wake();
  if (!!old.insert !== isTray()) {
    if (!old.reverse) build(studio, true);
    const next = old.reverse;
    attach(old, studio, false);
    attach(next, studio, true);
    places[studio] = next;
  }
  if (places[studio].insert) load(places[studio]);
  state.fresh = true;
}
export function warmTray() {
  const p = places[studio];
  if (!p || !speller || apps.list.length < 2 || p.reverse) return;
  build(studio, true);
}
export const build = (i, reverse = false) => {
  const original = places[i];
  if (original && !reverse) return;
  const a = acts[i],
    box = a.getBoundingClientRect(),
    el = inner
      ? { word: canvas.dataset.word }
      : {
          rules: $('[data-rule]', a).map((e) => {
            const r = e.getBoundingClientRect();
            return [r.left / U, r.right / U, (r.bottom - box.top) / U];
          }),
        },
    tray = i === studio && (reverse ? !original.insert : isTray()),
    p = PLACES[inner ? 'band' : a.dataset.place](A, tallness[i], tall, words, { ...el, tray });
  if (reverse) {
    original.reverse = p;
    p.reverse = original;
  } else places[i] = p;
  p.y0 = tops[i];
  p.off = led.things.length - 1;
  if (!reverse) for (const g of p.gutters) led.gutters.push({ ...g, y: g.y + p.y0 });
  for (const o of p.holds) led.add({ ...o, place: i, y0: p.y0, after: o.after ? o.after + p.off : 0 });
  p.pic = p.drawing(Math.min(1100, 1500 / A));
  measure(p, i);
  p.things = led.things.slice(p.off + 1);
  for (const t of p.things) t.measured = t.seen;
  // what it has to be able to hold, so that a full thing is really full
  const was = led.things.slice(1).map((t) => t.aim.slice());
  for (const f of [2, 1, 0]) {
    led.aims((o) =>
      o.place === i && o.id > p.off ? (f === 2 ? (o.lit ?? o.want) : f ? o.want : o.own) : null,
    );
    for (const o of led.things)
      if (o?.place === i && o.id > p.off && (f || !o.spare || !sum(o.own)))
        o.cap = !f && sum(o.own) && !sum(o.want) ? sum(o.aim) || o.cap : Math.max(o.cap, sum(o.aim));
  }
  p.done?.((n) => led.things[p.off + n]);
  led.things.slice(1).forEach((t, n) => (t.aim = was[n]));
  if (reverse) attach(p, i, false);
  else if (p.insert) load(p);
};
export const pressed = (p, rx) => {
    const cw = Math.round(A * rx),
      ch = Math.round(p.H * rx),
      a = G.target(cw, ch, { sharp: true }),
      d = p.data;
    for (let i = 14; i < d.length; i += 28) if (d[i] > 0) d[i] += p.off;
    if (p.pic && !p.sdf) {
      p.sdf = G.image(p.pic.w, p.pic.h, p.pic.data, 'height');
      p.pic.data = null;
    }
    onto(a);
    set(P.cast, { uSize: [A, p.H], tG: p.sdf || tC, uGa: p.pic?.box || [0, 0, 1, 1], uPlain: 1 });
    cast(d, d.length / 28);
    return a;
  },
  skin = (p, a, bare = 1, b = G.target(a.w, a.h, { sharp: true }), k = 0, n = 1) => {
    onto(b);
    set(P.skin, { tA: a, uU: A / a.w, uBare: bare, uSeed: places.indexOf(p) });
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, Math.floor((a.h * k) / n), a.w, Math.ceil(a.h / n) + 1);
    full();
    gl.disable(gl.SCISSOR_TEST);
    if (k > n - 2) a.drop();
    return b;
  },
  bake = (p, rx, bare) => skin(p, pressed(p, rx), bare);
export const RES = 330;

// the pictures a frame goes through. A slow machine works small while things move, and has a second, full set for when they stop
export const sheets = (w, h) => ({
  rain: G.target(Math.max(1, w >> 1), Math.max(1, h >> 1)),
  surf: G.target(w, h, { n: 2, mip: 2 }),
  shade: G.target(Math.max(1, w >> 1), Math.max(1, h >> 1)),
  lit: G.target(w, h),
  b1: G.target(Math.max(1, w >> 2), Math.max(1, h >> 2)),
  b2: G.target(Math.max(1, w >> 2), Math.max(1, h >> 2)),
});

export const fit = () => {
  const cw = canvas.clientWidth,
    ch = canvas.clientHeight;
  if (!cw || !ch) return false;
  // Leave room for the high-resolution pass as well as the working wall.
  // The type is HTML, independent of the pigment buffers.
  const d = Math.min(devicePixelRatio, lowPower && !pin ? Math.min(1.5, Math.sqrt(720000 / (cw * ch))) : 2),
    W2 = Math.round(cw * d),
    H2 = Math.round(ch * d),
    u = document.querySelector('.unit').offsetHeight || ch,
    w2 = Math.max(2, Math.round(W2 * state.scale)),
    h2 = Math.max(2, Math.round(H2 * state.scale));
  U = u;
  if (W2 !== W || H2 !== H) {
    canvas.width = W = W2;
    canvas.height = H = H2;
  }
  if (w2 !== state.w || h2 !== state.h) {
    state.w = w2;
    state.h = h2;
    for (const k in state.T) state.T[k].drop?.();
    state.T = sheets(state.w, state.h);
  }
  if (state.hi && (state.hi.w !== W || state.hi.h !== H)) {
    for (const k in state.hi.T) state.hi.T[k].drop();
    state.hi = null;
  }
  wake();
  tops = acts.map((a) => (inner ? 0 : (a.getBoundingClientRect().top + scrollY) / u));
  tallness = acts.map((a) => a.getBoundingClientRect().height / u);
  A = cw / u;
  tall = A < 0.95;
  // Measure these in the same units as the plaster. The gutters move with the words,
  // including when another app wraps onto an extra line.
  led.banks = [];
  if (!inner)
    for (const a of acts) {
      const cards = $('.list, .copy, h2:not(.vh)', a)
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width && r.height)
        .sort((a, b) => a.top - b.top);
      let row;
      for (const r of cards) {
        const top = (r.top + scrollY) / u,
          bottom = (r.bottom + scrollY) / u;
        // Leave room above and below for a curve into the side channel.
        if (!row || top - row.bottom > 0.21) {
          row = { top, bottom, left: A, right: 0 };
          led.banks.push(row);
        }
        row.left = Math.min(row.left, Math.max(0.008, r.left / u - 0.023));
        row.right = Math.max(row.right, Math.min(A - 0.008, r.right / u + 0.023));
        row.middle = (row.left + row.right) / 2;
        row.bottom = Math.max(row.bottom, bottom);
      }
    }
  const key = [A, ...tops, ...tallness].map((v) => v.toFixed(3)).join();
  if (key !== made) {
    made = key;
    for (const p of places) {
      p?.tex?.drop();
      p?.fine?.drop();
      p?.sdf?.drop();
      p?.reverse?.fine?.drop();
      p?.reverse?.tex?.drop();
      p?.reverse?.sdf?.drop();
    }
    places = [];
    led.things.length = 1;
    led.gutters = [];
    led.moving.length = 0;
    const s = seen();
    build(s);
    later();
    state.fresh = true;
  }
  const rx = Math.min(1250, Math.round(u * d * Math.min(1, state.scale * 1.2)));
  if (Math.abs(rx - res) > 60) {
    places.forEach((p) => {
      p?.tex?.drop();
      if (p) p.tex = null;
      if (p?.reverse?.tex) {
        p.reverse.tex.drop();
        p.reverse.tex = null;
      }
    });
    res = rx;
  }
  return true;
};
