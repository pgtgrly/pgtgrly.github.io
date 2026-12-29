/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes where in a window of this shape: the stage at each stop, the frame with the name, the sign and the pictures beside it.
import { state, L } from './state.js';
import { clamp } from './kit/shape.js';
import { PLACE } from './city.js';
import { wide } from './letters.js';
import words3 from './words.js';
import { canvas, band, RAD, phone, sky, show, words } from './page.js';
import { places, axes, look } from './places.js';
import { DECK } from './raft.js';

// the stage at a stop: a plane in front of us that the shells break on. Its foot is where the picture stops being dark for the words
function stage(i) {
  const p = L.at[i],
    { a, tall } = L,
    A = axes(p.yaw * RAD, p.pitch * RAD),
    r = [A[0], A[1], A[2]],
    u = [A[3], A[4], A[5]],
    n = [A[6], A[7], A[8]],
    put = (d, foot, up = u) => {
      const X = (-p.sx * a * d) / p.f,
        Y = ((foot - p.sy) * d) / p.f;
      Object.assign(show, {
        stage: { d, r, u: up, n, o: p.eye.map((c, j) => c + n[j] * d + r[j] * X + up[j] * Y) },
        half: (a * d) / p.f,
        top: ((1 - foot) * d) / p.f,
      });
    };
  if (i === 0) {
    put(345, -0.9);
    show.stage.o = [0, 0, 330];
    show.top = ((1 - p.sy) * 345) / p.f + p.eye[1];
  }
  if (i === 1) {
    const d = Math.hypot(PLACE.sign[0] - p.eye[0], PLACE.sign[1] - p.eye[2]);
    put(d, 0);
    show.stage.o = [PLACE.sign[0], 0, PLACE.sign[1]];
    show.top = ((0.9 - p.sy) * d) / p.f;
  }
  if (i === 2) put(205, tall ? -0.12 : -0.42);
  if (i === 3) put(270, tall ? 0 : -0.34);
  if (i === 4) {
    put(190, tall ? -0.05 : -0.3, [0, 1, 0]);
    const T = PLACE.tubes.filter((t) => t[3] && t[0] - p.eye[0] > 6 && t[0] - p.eye[0] < 26);
    show.stage.launch = (_, r) => T[(r() * T.length) | 0].slice(0, 3);
  }
  if (i === 5) {
    put(210, tall ? -0.1 : -0.35, [0, 1, 0]);
    const W = [
      p.eye[0] + n[0] * 176,
      p.eye[1] + (((tall ? 0.92 : 0.84) - p.sy) * 176) / p.f,
      p.eye[2] + n[2] * 176,
    ];
    show.stage.willow = W;
  }
}
// the frame that burns with the name: as wide as the picture allows
function nameFrame(p) {
  const { a, tall } = L,
    dist = PLACE.name[1] - p.eye[2],
    hn = (a * dist) / p.f,
    tn = ((1 - p.sy) * dist) / p.f,
    said = (document.querySelector(band ? '.inner h1' : 'h1')?.textContent || 'Blog')
      .trim()
      .toUpperCase()
      .split(/\s+/),
    word = said
      .slice(0, 2)
      .join(' ')
      .replace(/[^A-Z0-9 .!:'-]/g, '')
      .slice(0, 14),
    lines = band ? [word] : tall ? said : [said.join(' ')],
    gap = tall ? 0.26 : 0.24,
    sx = band ? 1 : tall ? 0.74 : 0.7,
    w = { sx, gap, lead: tall ? hn * 0.15 : 0, x: PLACE.name[0], z: PLACE.name[1] };
  let hs = lines.map((s) => (2 * hn * (tall ? 0.78 : band ? 0.72 : 0.86)) / wide(s, gap, sx));
  const max = band ? tn * 0.43 : tall ? tn * 0.5 : tn * 0.42,
    sum = hs.reduce((p, c) => p + c, 0);
  if (sum > max) hs = hs.map((h) => (h * max) / sum);
  const all = hs.reduce((p, c) => p + c, 0) + w.lead * (lines.length - 1),
    base = p.eye[1] + tn * (band ? 0.2 : tall ? 0.1 : 0.05);
  w.heights = hs;
  w.top = base + all;
  w.half = Math.max(...lines.map((s, i) => (wide(s, gap, sx) * hs[i]) / 2));
  const unit = hs[0] / 24;
  w.rows = tall || band ? 2 : 3;
  w.fat = hs[0] * (tall ? 0.06 : 0.046);
  w.step = Math.max(0.3, 0.95 * unit);
  show.fire1 = clamp(unit, 0.35, 1.3);
  show.thick = hs[0] * (tall ? 0.024 : 0.017);
  show.frame(lines, w);
  show.ceiling = p.sy + ((w.top - p.eye[1]) * p.f) / dist;
  show.roof = band ? 0 : p.eye[1] + ((w.top - p.eye[1]) * 344) / dist;
}
/* The studio's stop. Far off, over the river's edge: the sign, and beside it the picture of the app. Close by, on the water: the raft.
   `free` is the window's height above the words. The two on the raft are `high` pixels tall and stand on the line `floor`. */
const TALL = 1.72; // the robot with its aerial, in metres
function raftView(q, free) {
  const { H } = state,
    { tall } = L,
    // On a phone the shared site links sit just below the programme.
    // Leave clear sky between them and the first row of burning tiles.
    top = tall ? 106 : 58,
    high = tall ? clamp((free - top) * 0.44, 118, 400) : clamp(H * 0.42, 190, 470),
    floor = tall ? free - 6 : Math.min(H * 0.885, H - 58);
  if (tall) q.sy = 1 - (2 * (floor - high * 0.93)) / H;
  const horizon = ((1 - q.sy) * H) / 2,
    scale = high / TALL,
    away = (q.f * H) / 2 / scale;
  q.eye[1] = DECK + Math.max(0.9, (floor - horizon) / scale);
  q.raft = { away, x: tall ? 0 : 0.455, high, floor, top, horizon };
}
function studioPlan() {
  const q = L.at[1],
    { a, tall } = L,
    { H } = state,
    { top, horizon, away } = q.raft,
    d = Math.hypot(PLACE.sign[0] - q.eye[0], PLACE.sign[1] - q.eye[2]),
    metre = (q.f * H) / 2 / d, // pixels to a metre at the sign
    h1 = (a * d) / q.f,
    v = (horizon - top) / metre, // what there is between the water and the menu
    foot = q.eye[1] * 0.5,
    name = words3.studio.name,
    cut = name.lastIndexOf(' '),
    b = {
      pitch: (metre * sky.H) / H,
      lines: cut > 0 ? [name.slice(0, cut), name.slice(cut + 1)] : [name],
      ...(tall
        ? {
            w: h1 * 1.45,
            max: v * 0.115,
            gap: v * 0.03,
            R: Math.min(h1 * 0.34, v * 0.13),
            foot: foot + v * 0.05,
          }
        : { w: h1 * 1.02, max: v * 0.165, gap: v * 0.045, R: v * 0.2, foot: foot + v * 0.07 }),
    };
  show.sign(b);
  const up = b.y + b.R;
  // the room for the picture: x and y of its middle, how wide and how high
  show.board.side = tall
    ? { x: 0, y: (up + v + foot) / 2 + v * 0.01, w: h1 * 1.72, h: v + foot - up - v * 0.02 }
    : { x: -h1 * 0.95, y: foot + v * 0.52, w: h1 * 0.74, h: v * 0.9 };
  const A = axes(q.yaw * RAD, 0),
    r = [A[0], 0, A[2]],
    n = [A[6], 0, A[8]],
    x = ((q.raft.x - q.sx) * a * away) / q.f - 0.12;
  show.raft.put(
    [0, 1, 2].map((i) => (i === 1 ? 0 : q.eye[i] + n[i] * away + r[i] * x)),
    r,
    n,
    q.eye,
  );
}
function plan() {
  L.at = places();
  if (!band) {
    sky.film.axes = axes(L.at[5].yaw * RAD, 0);
    words.forEach(room);
  }
  show.tall = L.tall;
  show.setStage = stage;
  stage(Math.min(Math.max(0, show.cue), L.at.length - 1));
  nameFrame(L.at[0]);
  if (band) return;
  studioPlan();
  look.up = null;
}
// the words decide where the picture must be dark. If there are more of them than there is water, they are set a little smaller
function room(e, i) {
  const q = L.at[i],
    { H } = state;
  e.style.fontSize = '';
  if (i === 1) {
    const h = e.offsetHeight;
    if (!L.tall) q.sy = clamp((2 * h) / H - 0.93, 0.08, 0.3);
    const most = L.tall ? H * 0.52 : (H * (1 + q.sy)) / 2 - 26;
    if (h > most)
      e.style.fontSize =
        Math.max(16, parseFloat(getComputedStyle(e).fontSize) * Math.max(0.76, (most / h) * 1.01)).toFixed(
          2,
        ) + 'px';
    raftView(q, H - e.offsetHeight);
  }
  const cue = e.closest('.cue');
  cue.classList.toggle('long', e.offsetHeight > innerHeight - 106);
  const T = Math.min(0.45, (2 * e.offsetHeight) / H - 1);
  q.ink = [q.ink[0], Math.min(q.ink[1], -T - 0.13), Math.min(q.ink[2], 0.02 - T), q.ink[3]];
}
export const fit = () => {
  state.W = canvas.clientWidth;
  state.H = canvas.clientHeight;
  if (!state.W || !state.H) return false;
  // The HDR sky, stars, reflected city, depth and bloom pyramid all
  // depend on this size. Keep their combined working set bounded.
  const budget = sky.soft ? 880000 : phone ? 1760000 : 3200000;
  const dpr = Math.min(
    devicePixelRatio || 1,
    phone ? 2 : 1.6,
    Math.sqrt(budget / Math.max(1, state.W * state.H)),
  );
  sky.size(state.W, state.H, dpr);
  sky.px = Math.max(0.8, sky.H / 860);
  plan();
  look(state.shown);
  return true;
};
