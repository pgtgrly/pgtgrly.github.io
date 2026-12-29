/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where you stand: across the hall from the window, or close to one of its slabs. The camera always looks square at the glass, so what
// is upright stays upright and the words can lie flat on it.
import { V } from '../kit/geo.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { canvas } from '../page.js';
import { w } from '../world.js';

export const view = { w: 1, h: 1 }; // the page, in its own pixels
const rect = { x: 0, y: 0, w: 1, h: 1 }, // the part of the plane of the window that fills it, in metres
  eye = V();
let at = null;

function home() {
  const { pl } = w,
    { tall } = pl,
    wide = view.w / view.h,
    foot = tall ? 1.75 : 2.55,
    top = pl.sill + pl.H + (tall ? 0.12 : 0.06),
    W = Math.max((top + foot) * wide, pl.W + (tall ? 0.42 : 1.2)),
    h = W / wide,
    spare = h - top - foot;
  return {
    x: 0,
    y: top + spare * (tall ? 0.4 : 0.35) - h / 2,
    w: W,
    h,
    eye: [0, tall ? 2.9 : 3.2, tall ? 12.5 : 15.5],
  };
}
export function close(k) {
  const { tall, sill, slabs } = w.pl,
    s = slabs.find((q) => q.k === k),
    wide = view.w / view.h,
    // On a short upright screen the nameplate, all the type and the
    // row of arrows need the full height between menu and step.
    room =
      tall && k === 'studio'
        ? Math.max(1.21, view.h / (view.h - 112))
        : tall
          ? 1.36
          : k === 'studio' && wide > 1.6 && view.h <= 480
            ? 1.24
            : 1.34,
    h = Math.max(s.h * room, (s.w * 1.07) / wide),
    x = s.x + s.w / 2,
    y = s.y + s.h / 2 + sill;
  return {
    x,
    y: y - h * (tall ? (k === 'studio' ? 0.012 : 0.02) : 0.035),
    w: h * wide,
    h,
    eye: [x * 0.8, y + 0.5, tall ? 4.2 : 5.2],
  };
}
// set off for a slab, or back to where the whole window can be seen
export function walkTo(k, atOnce) {
  w.from = { ...(at ?? home()), k: w.near };
  w.near = k;
  w.fly = atOnce ? 1 : 0;
}

export function place() {
  const { cam, look, light, glassy, pl } = w,
    k = smooth(0, 1, clamp(w.fly)),
    A = w.from ?? home(),
    B = w.near ? close(w.near) : home(),
    size = (a, b) => Math.exp(mix(Math.log(a), Math.log(b), k)),
    sway = (w.near ? 0.25 : 1) * (pl.tall ? 0.3 : 0.55);
  Object.assign(rect, { x: mix(A.x, B.x, k), y: mix(A.y, B.y, k), w: size(A.w, B.w), h: size(A.h, B.h) });
  at = { ...rect, eye: A.eye.map((v, i) => mix(v, B.eye[i], k)) };
  eye.set(at.eye[0] + w.px * sway, at.eye[1] - w.py * sway * 0.4, at.eye[2]);
  cam.position.copy(eye);
  cam.updateMatrixWorld(true);
  const n = cam.near / eye.z;
  cam.projectionMatrix.makePerspective(
    (rect.x - rect.w / 2 - eye.x) * n,
    (rect.x + rect.w / 2 - eye.x) * n,
    (rect.y + rect.h / 2 - eye.y) * n,
    (rect.y - rect.h / 2 - eye.y) * n,
    cam.near,
    cam.far,
  );
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  light.u.uCamP.value.copy(eye);
  look.lens.focus = eye.z;
  w.read = w.near ? k : w.from?.k ? 1 - k : 0;
  const s = pl.slabs.find((q) => q.k === (w.near ?? w.from?.k));
  if (s) {
    const [x, y, wide, high] = s.field;
    glassy.uField.value.set(x, y, x + wide, y + high);
  }
  glassy.uRead.value.set(mix(0.8, 0.42, w.night), smooth(0.45, 1, w.read));
}

/* between the page and the window: metres from the middle of its foot */
export const toPage = (x, y) => [
  ((x - rect.x) / rect.w + 0.5) * view.w,
  (0.5 - (y + w.pl.sill - rect.y) / rect.h) * view.h,
];
export const toWindow = (px, py) => [
  (px / view.w - 0.5) * rect.w + rect.x,
  (0.5 - py / view.h) * rect.h + rect.y - w.pl.sill,
];
export const scale = () => view.h / rect.h; // pixels to a metre
// where something that stands in the hall is on the page
export function seen(x, y, z) {
  const v = V(x, y, z).project(w.cam);
  return [((v.x + 1) / 2) * view.w, ((1 - v.y) / 2) * view.h];
}
export function measure() {
  view.w = innerWidth;
  view.h = canvas.clientHeight || innerHeight;
  w.look.size(view.w, view.h, Math.min(devicePixelRatio || 1, w.pl.tall ? 2 : 1.75));
}
