/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bench the board lies on: its size in this window, where every block of the page sits on it, and what is alive.
import { dwell } from './dwell.js';
import { state } from './state.js';
import { Bench, SPEC } from './bench.js';
import { Board, STOPS, TEXT } from './board.js';
import { Circuit } from './route.js';
import { U } from './shade.js';
import { clamp, rng } from './kit/shape.js';
import { tune } from './signal.js';
import { after } from './speller.js';
import { $, root, pin, calm, held, stops, LAST, blocks, mend, K } from './main.js';

state.still = held || calm.matches;
export const small = Math.min(innerWidth, innerHeight) < 600,
  r = rng(8);
export let W = 0,
  H = 0,
  layout = '',
  B = null,
  S = null,
  E = null,
  cv = $('.bench');
state.u = pin ?? 0;
export let lamps = [];
export const ptr = {
    x: 0,
    y: 0,
    in: false,
    down: false,
    part: null,
    tile: null,
    moved: false,
    g: [0, 0],
    type: 'mouse',
  },
  sway = { x: 0, y: 0, X: 0, Y: 0 },
  lv = new Float32Array(6),
  cam = {};

/* ---------- the words, laid on the board ---------- */
export const spots = new Map(),
  place = () => {
    spots.clear();
    let port = 0;
    const list = [],
      tall = layout === 'tall';
    for (const e of blocks) {
      const k = e.dataset.at;
      let q;
      if (k) q = TEXT[layout][k];
      else {
        const n = port++,
          p = B0(n);
        q = tall ? [p[0] + 10.5, p[1] - 3, 0, 30, 4.6] : [p[0] - 11, p[1] + 11.4, 0, 22, 3.5];
      }
      e.style.width = q[3] * K + 'px';
      e.style.fontSize = q[4] * K + 'px';
      spots.set(e, { x: q[0], z: q[1], y: q[2], w: q[3], stop: stops.findIndex((s) => s.contains(e)), k });
      if (q[2] === 0) list.push([q[0], q[1], q[3], e.offsetHeight / K]);
    }
    for (const s of spots.values()) s.h = 0;
    for (const [e, s] of spots) s.h = e.offsetHeight / K;
    return list;
  };
export const B0 = (n) => {
    const P = portsAt[layout],
      p = P[n % P.length],
      f = Math.floor(n / P.length);
    return [p[0], p[1] + f * 9];
  },
  portsAt = {
    wide: [
      [84, 268],
      [108, 268],
      [132, 268],
      [156, 270],
      [181, 272],
    ],
    tall: [
      [-19, 733],
      [-19, 750],
      [-19, 766],
      [-19, 786],
      [-19, 805],
    ],
  };

/* ---------- building it ---------- */
function build() {
  B = new Board(layout, SPEC);
  S = new Bench(cv, B, { still: state.still, small });
  B.words(place());
  S.parts();
  E = new Circuit(6);
  E.v.fill(8);
  for (const n of B.nets) if (n.bus >= 0) E.ohm[n.bus] = 0.1 + n.len * 0.0011;
  S.letters(after);
  tune(S);
  S.digits('0.0');
  S.tiles.forEach((t, i) => {
    t.in = !t.late || state.whole;
    t.t = 1;
    rest(t);
  });
  state.front = state.still || pin != null ? 1e4 : 0;
  U.uName.value.set(B.letters[0].hw, state.front, 0, 1);
  state.wires = state.prints = true;
  live();
}
let hear = () => {}; // what a new canvas needs before it can be touched
export const onCanvas = (f) => {
  hear = f;
  f();
};
export const rest = (t) => {
  const q = t.in ? t.home : [t.out[0], t.out[1], 0];
  t.x = q[0];
  t.z = q[1];
  t.y = q[2];
  t.r = t.in ? 0 : t.out[2];
};
export function size() {
  const w = root.clientWidth,
    h = window.innerHeight;
  if (!w || !h) return false;
  W = w;
  H = h;
  // The board uses ten layout pixels per millimetre. Keep one physical
  // tap target after the close-up lens foreshortens the projected board.
  const L = w / h > 1.02 ? 'wide' : 'tall';
  const shop = STOPS[L][2];
  const projected = Math.min(w / shop.w, h / shop.h) * (L === 'wide' ? 0.091 : 0.101);
  root.style.setProperty('--hit', Math.ceil(49 / projected) + 'px');
  root.style.setProperty('--copy', Math.ceil(14.1 / projected) + 'px');
  if (L === 'tall') {
    // Measure the last panel with its own frame and tilt. Using the shop
    // zoom here crowds the sockets on short phones and shrinks the far row
    // on tall ones.
    const last = STOPS.tall[STOPS.tall.length - 1];
    const height = last.h * Math.cos((last.tilt * Math.PI) / 180);
    const scale = Math.min(w / last.w, h / height) / K;
    root.style.setProperty('--link-hit', Math.ceil(55 / scale) + 'px');
  }
  root.style.setProperty('--span', span() + 'px');
  if (L !== layout) {
    const first = !layout;
    layout = L;
    root.classList.toggle('wide', L === 'wide');
    root.classList.toggle('tall', L === 'tall');
    if (!first) {
      S.look.r.dispose();
      S.look.r.forceContextLoss();
      const c = cv.cloneNode();
      cv.replaceWith(c);
      cv = c;
      hear();
    }
    build();
  }
  if (layout === 'wide') {
    // A landscape phone needs a wide row of app buttons. Seat both
    // figures beneath it, in the lower corner of the display.
    const low = h < 521;
    S.crew.forEach((o, i) => {
      const [, z, scale] = B.big.crew[i];
      o.at[2] = z + (low ? (i ? 6.3 : 3.5) : 0);
      o.size = scale * (low ? 0.78 : 1);
    });
  }
  S.size(
    w,
    h,
    held ? Math.min(devicePixelRatio || 1, 2) : Math.min(devicePixelRatio || 1, small ? 2 : 1.75) * state.dpr,
  );
  state.dirty = true;
  return true;
}
let moved = 0;
addEventListener(
  'scroll',
  () => {
    moved = performance.now();
  },
  { passive: true },
);
export const span = () => H * 2,
  wantU = () => {
    const at = clamp(scrollY / span(), 0, LAST);
    return performance.now() - moved > 150 ? Math.round(at) : dwell(at, 0.28);
  };

/* ---------- the current ---------- */
export function live() {
  for (const p of B.parts) p.live = 1;
  for (const n of B.nets)
    if (n.b.p)
      n.b.p.live = Math.min(n.b.p.live, (n.a.p ? n.a.p.live : 1) * (n.cut >= 0 && n.bus < 0 ? 0 : 1));
  E.open.fill(0);
  for (const n of B.nets) if (n.bus >= 0 && n.cut >= 0) E.open[n.bus] = 1;
  const c = B.nets.some((n) => n.cut >= 0);
  mend.hidden = !c;
  S.blobsAt(B.nets.filter((n) => n.blob).map((n) => n.blob));
}
