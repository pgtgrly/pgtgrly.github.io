/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera stands at each stop, and the piece of table the words lie on.
import { clamp, mix, smooth } from '../kit/shape.js';
import { LAST, NAME, acts, calm, canvas, leaves, now, phone, pin, state, still, time } from './now.js';
import { V, aim, cam, look, sun } from './room.js';
import { sets } from './set.js';

// for each stop: how steeply the camera looks down, and which part of the window belongs to the build (d wide, p tall) and to the words (sd, sp)
const VIEW = [
  {
    pitch: 12,
    d: [0.055, 0.125, 0.945, 0.765],
    p: [0.045, 0.18, 0.955, 0.625],
    sd: [0.055, 0.845, 0.945, 0.972],
    sp: [0.045, 0.668, 0.955, 0.906],
  },
  ...[15, 17, 23, 12].map((pitch) => ({
    pitch,
    d: [0.425, 0.12, 0.965, 0.9],
    p: [0.03, 0.148, 0.97, 0.4],
    sd: [0.045, 0.13, 0.385, 0.945],
    sp: [0.045, 0.439, 0.955, 0.919],
  })),
  {
    pitch: 14,
    d: [0.4, 0.13, 0.975, 0.92],
    p: [0.04, 0.115, 0.96, 0.455],
    sd: [0.045, 0.13, 0.36, 0.945],
    sp: [0.045, 0.439, 0.955, 0.919],
  },
];
let views = [],
  tops = [];
export const topOf = (i, end = false) => tops[i] + (end ? leaves[i].rise : i ? 2 : 0);

// Long instructions travel with the page scroll, on the same sheet.
// Let a keyboard user see the next link without having to scroll first.
export function reveal(i, target) {
  const e = leaves[i];
  if (!e.rise) return;
  let y = 0;
  for (let el = target; el && el !== e; el = el.offsetParent) y += el.offsetTop;
  const offset = scrollY - tops[i],
    low = y + target.offsetHeight;
  if (y < offset + 6 || low > offset + e.h - 6)
    scrollTo({ top: tops[i] + clamp(y - (e.h - target.offsetHeight) / 2, 0, e.rise), behavior: 'instant' });
}
export const sway = { x: 0, y: 0, tx: 0, ty: 0 };
const v = V(0, 0, 0);
export function aimCam(s) {
  const b = (s.pitch * Math.PI) / 180,
    x = s.x || 0;
  cam.fov = 22;
  cam.aspect = now.W / now.H;
  cam.position.set(
    s.c[0] + x * s.d,
    s.c[1] + s.d * Math.sin(b) + (s.y || 0) * s.d,
    s.c[2] + s.d * Math.cos(b),
  );
  cam.lookAt(s.c[0], s.c[1], s.c[2]);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const e = cam.projectionMatrix.elements;
  e[8] -= s.sx;
  e[9] -= s.sy;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
export const ray = (x, y) => {
    const a = V(x * 2 - 1, 1 - y * 2, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize();
    return a;
  },
  onto = (d, y) => cam.position.clone().addScaledVector(d, (y - cam.position.y) / d.y);
// how far down the words of a page go
const lowest = (e) => {
  let low = 0;
  for (const c of e.children)
    if (c.className !== 'art' && c.tagName !== 'H1') low = Math.max(low, c.offsetTop + c.offsetHeight);
  return low;
};
function readPage(e, i, y) {
  const rise = clamp(Math.round(y - tops[i]), 0, e.rise);
  if (rise === e.shift) return;
  e.shift = rise;
  e.style.setProperty('--lift', -rise + 'px');
  e.classList.toggle('more', rise < e.rise);
  e.classList.toggle('back', rise > 0);
}
// a small phone, and a phone held sideways, need more of the window for the words; a long list needs more still
function room(s, i) {
  const first = s === VIEW[NAME];
  const bottom = 1 - (now.W <= 700 || now.tall ? 54 : 8) / now.H;
  if (now.tall) {
    const [mine, words] =
      now.H < 740 && !first
        ? [
            [0.04, 0.168, 0.96, 0.312],
            [0.04, 0.348, 0.96, 0.898],
          ]
        : [s.p, s.sp];
    const e = leaves[i];
    if (i && !e?.querySelector('.list')) {
      if (acts[i].id === 'studio' && now.H < 770)
        return [
          [0.033, 0.142, 0.967, 0.285],
          [0.032, 0.303, 0.968, bottom],
        ];
      return [mine, [words[0], words[1], words[2], Math.min(bottom, words[3])]];
    }
    if (!i) return [mine, words];
    e.style.width = `${(words[2] - words[0]) * now.W}px`;
    e.style.height = '';
    const top = Math.min(words[1], Math.max(0.315, words[3] - (lowest(e) + 18) / now.H));
    return [
      [mine[0], mine[1], mine[2], mine[3] - (words[1] - top)],
      [words[0], top, words[2], Math.min(bottom, words[3])],
    ];
  }
  if (now.H > 500 && now.W >= 960) return [s.d, s.sd];
  if (!first)
    return [
      [0.615, 0.169, 0.985, Math.min(0.935, 1 - 54 / now.H)],
      [0.025, Math.max(58 / now.H, 0.116), 0.594, bottom],
    ];
  return [
    [0.06, 0.195, 0.94, 0.59],
    [0.04, 0.625, 0.96, bottom],
  ];
}
const places = []; // of the window: for the build and for the words, at each stop
function frameUp(i, S) {
  const s = VIEW[i],
    [mine, R] = places[i],
    [l, t, r, b] = mine,
    B = S.box,
    o = {
      pitch: s.pitch,
      c: [(B[0] + B[1]) / 2, (B[2] + B[3]) / 2, (B[4] + B[5]) / 2],
      sx: 0,
      sy: 0,
      d: 100,
    };
  let lo = 20,
    hi = 900,
    m;
  for (let n = 0; n < 26; n++) {
    o.d = (lo + hi) / 2;
    aimCam(o);
    m = [9, -9, 9, -9];
    for (let k = 0; k < 8; k++) {
      v.set(B[k & 1], B[2 + ((k >> 1) & 1)], B[4 + (k >> 2)]).project(cam);
      m[0] = Math.min(m[0], v.x);
      m[1] = Math.max(m[1], v.x);
      m[2] = Math.min(m[2], v.y);
      m[3] = Math.max(m[3], v.y);
    }
    (m[1] - m[0]) / 2 > r - l || (m[3] - m[2]) / 2 > b - t ? (lo = o.d) : (hi = o.d);
  }
  o.sx = l + r - 1 - (m[0] + m[1]) / 2;
  o.sy = 1 - 2 * b - m[2] + ((b - t) * 2 - (m[3] - m[2])) * 0.5 * (now.tall ? 0.5 : 0.4);
  aimCam(o);
  const A = onto(ray(R[0], R[3]), -0.34),
    E = onto(ray(R[2], R[3]), -0.34),
    lean = s === VIEW[NAME] ? 0.5 : 0.24,
    U = V(0, Math.cos(lean), -Math.sin(lean)),
    nrm = V(0, Math.sin(lean), Math.cos(lean)),
    up = ray((R[0] + R[2]) / 2, R[1]),
    k = A.clone().sub(cam.position).dot(nrm) / up.dot(nrm),
    top = cam.position.clone().addScaledVector(up, k);
  o.board = { at: A, w: E.x - A.x, h: top.sub(A).dot(U), lean, rect: R };
  return o;
}
// the camera steps back until all of the sorted bricks are in the picture
export const farOff = (i) => (now.far = { i, v: frameUp(i, sets[LAST]) });

export function fit() {
  now.W = canvas.clientWidth;
  now.H = canvas.clientHeight;
  if (!now.W || !now.H) return false;
  look.size(now.W, now.H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  VIEW.forEach((s, i) => (places[i] = room(s, i)));
  views = VIEW.map((_, i) => frameUp(i, sets[i]));
  leaves.forEach((e, i) => {
    const R = views[i].board.rect;
    const wide = now.tall ? Math.min(now.W / 560, now.H / 900) : Math.min(now.W / 1280, now.H / 800);
    const list = e.querySelector('.list');
    for (let k = clamp(wide, 1, 2); k > (list ? 0.98 : i ? 0.89 : 0.74); k -= 0.03) {
      e.w = ((R[2] - R[0]) * now.W) / k;
      e.h = ((R[3] - R[1]) * now.H) / k;
      e.style.width = e.w + 'px';
      e.style.height = e.h + 'px';
      e.style.setProperty('--tap', Math.max(44, Math.ceil(46 / k)) + 'px');
      if (lowest(e) < e.h - 12) break;
    }
    e.rise = i ? Math.max(0, Math.ceil(lowest(e) - e.h + 12)) : 0;
    acts[i].style.setProperty('--extra', e.rise + 'px');
    e.classList.toggle('long', !!e.rise);
    e.shift = -1;
  });
  const y = scrollY;
  tops = acts.map((a) => a.getBoundingClientRect().top + y);
  leaves.forEach((e, i) => readPage(e, i, y));
  if (now.far) {
    if (now.alt) now.far.v = frameUp(now.far.i, sets[LAST]);
    else {
      now.far = null;
      now.farK = 0;
    }
  }
  now.fresh = now.moved = true;
  return true;
}

/* where the reader is */
let moved = 0;
addEventListener(
  'scroll',
  () => {
    moved = performance.now();
    if (pin == null && tops.length) {
      const y = scrollY;
      leaves.forEach((e, i) => {
        if (e.rise) readPage(e, i, y);
      });
    }
  },
  { passive: true },
);
let pinned = pin || 0;
export const pinTo = (u) => (pinned = u);
export const where = () => {
  if (pin != null) return pinned;
  const y = scrollY;
  let i = 0;
  while (i < acts.length - 1 && y >= tops[i + 1] - 1) i++;
  if (i >= LAST) return LAST;
  const end = topOf(i, true);
  const k = clamp((y - end) / Math.max(1, tops[i + 1] - end));
  return calm || performance.now() - moved > 150 ? Math.round(i + k) : i + smooth(0.32, 0.68, k);
};
export const S1 = { c: [0, 0, 0] },
  mixV = (a, b, k) => ({
    ...a,
    ...Object.fromEntries(['pitch', 'sx', 'sy'].map((n) => [n, mix(a[n], b[n], k)])),
    d: Math.exp(mix(Math.log(a.d), Math.log(b.d), k)),
    c: a.c.map((v, n) => mix(v, b.c[n], k)),
    board: {
      ...a.board,
      at: a.board.at.clone().lerp(b.board.at, k),
      w: mix(a.board.w, b.board.w, k),
      h: mix(a.board.h, b.board.h, k),
    },
  });
export const viewOf = (i) =>
  now.far?.i === i && now.farK > 0 ? mixV(views[i], now.far.v, smooth(0, 1, now.farK)) : views[i];
export function shoot(u) {
  const i = Math.min(LAST - 1, Math.floor(u)),
    k = u - i,
    a = viewOf(i),
    b = viewOf(i + 1),
    e = smooth(0.1, 0.9, k),
    back = 1 + 0.1 * Math.sin(k * Math.PI);
  for (const n of ['pitch', 'sx', 'sy']) S1[n] = mix(a[n], b[n], e);
  S1.d = Math.exp(mix(Math.log(a.d), Math.log(b.d), e)) * back;
  for (let n = 0; n < 3; n++) S1.c[n] = mix(a.c[n], b.c[n], e);
  S1.x = sway.x * 0.05;
  S1.y =
    -sway.y * 0.025 +
    (state.shock > 0.5 && !still ? 0.004 * Math.sin(time.value * 80) * (state.shock - 0.5) * 2 : 0);
  aimCam(S1);
  look.lens.focus = S1.d - 6;
  const r = Math.max(
      mix(rad(i), rad(i + 1), e),
      now.farK > 0 ? rad(LAST) : 0,
      now.fall && !now.fall.only ? 78 : 0,
    ),
    sc = sun.shadow.camera;
  aim.position.set(S1.c[0], S1.c[1] * 0.8, 2);
  sun.position.set(-62, 84, 78).add(aim.position);
  if (Math.abs(sc.right - r) > 0.01) {
    Object.assign(sc, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 300 });
    sc.updateProjectionMatrix();
    now.moved = true;
  }
}
const rad = (i) => {
  const B = sets[i].box;
  return Math.hypot(B[1] - B[0], B[3] - B[2]) * 0.56 + 7;
};
look.lens = {
  ...look.lens,
  blur: phone ? 0.3 : 0.55,
  exposure: 1.0,
  vignette: 0.45,
  sat: 1.1,
  glow: 0.55,
  grain: 0.018,
  ao: [1.3, 1.25, 700],
  fog: [0, 0, 0, 0],
};
