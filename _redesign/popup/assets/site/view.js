/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera stands so that the whole book fits, and the real words laid over the printed ones.
import * as T from './kit/three.min.js';
import { V } from './kit/geo.js';
import { state } from './state.js';
import { canvas, band, PI } from './page.js';
import { look, phone, cam, tight, PW, PH, S, Z0 } from './lamp.js';
import { dust } from './desk.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { sheets } from './leaves.js';
import { pops } from './place.js';

export const mouse = { x: 0, y: 0, px: 0, py: 0, sx: 0, sy: 0 };
export const ray = new T.Raycaster();
export const ndc = new T.Vector2();
export const aim = V();
export const fit = () => {
  state.W = canvas.clientWidth;
  state.H = canvas.clientHeight;
  if (!state.W || !state.H) return;
  look.size(state.W, state.H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  cam.aspect = state.W / state.H;
  dust.material.uniforms.uH.value = look.H;
};
// stand where the whole book fits: push back until every corner and every tall thing is inside the picture
const seen = tight
  ? [
      [-PW, 0, PH / 2],
      [PW, 0, PH / 2],
      [0, 9.8 * S, -5.6 * S + Z0],
      [-9.4 * S, 5 * S, -4 * S + Z0],
      [9.4 * S, 5 * S, -4 * S + Z0],
    ]
  : band
    ? [
        [-8.6, 1, 0.6],
        [8.6, 1, 0.6],
        [0, 7.4, -5],
      ]
    : [
        [-PW, 0, PH / 2],
        [PW, 0, PH / 2],
        [0, 8.4, -5.8 + Z0],
        [-9.4, 5, -4 + Z0],
        [9.4, 5, -4 + Z0],
      ];
// on a phone held sideways the whole book is too small to read: once a page lies still, only its lower half, where the words are
const NEAR = [
  [-PW, 0, PH / 2],
  [PW, 0, PH / 2],
  [0, 5.4, 0],
];
const FOV = tight ? 24 : 21;
const EL = ((tight ? 56 : band ? 33 : 48) * PI) / 180;
const dir = V(0, Math.sin(EL), Math.cos(EL));
const upv = V(0, Math.cos(EL), -Math.sin(EL));
const th = Math.tan((FOV * PI) / 360);
const stood = { for: '', whole: [40, 0], near: [40, 0] };
// how far away, and how high, for all of these points to be in the picture
const stand = (points) => {
  const ta = (th * state.W) / state.H;
  let d = 20,
    y = 0;
  for (let n = 0; n < 60; n++) {
    let lo = 1e9,
      hi = -1e9,
      wide = 0;
    for (const p of points) {
      const v = V(...p),
        z = d - v.dot(dir),
        sy = (v.dot(upv) - y) / z / th,
        sx = Math.abs(v.x) / z / ta;
      lo = Math.min(lo, sy);
      hi = Math.max(hi, sy);
      wide = Math.max(wide, sx);
    }
    y += ((lo + hi) / 2 - (tight ? 0.0 : 0.012)) * d * th * 0.8;
    const need = Math.max((hi - lo) / 2 / (tight ? 0.93 : 0.965), wide / (tight ? 0.985 : 0.955));
    d *= mix(1, need, 0.6);
  }
  return [d, y];
};
const low = () => !tight && !band && state.H < 520;
const measure = () => {
  const k = state.W + 'x' + state.H;
  if (stood.for === k) return;
  stood.for = k;
  stood.whole = stand(seen);
  stood.near = low() ? stand(NEAR) : stood.whole;
};
/** How many pixels of the window one pixel of a printed page is high (whole: while the whole book is in the picture), about where the lists stand: seen at this slant it loses a fifth. */
export const unit = (whole) => {
  measure();
  return (
    ((state.H / 2 / th / ((whole ? stood.whole : stood.near)[0] - (PH / 2) * 0.55 * Math.cos(EL))) *
      (tight ? 0.84 : 0.8)) /
    100
  );
};
// not over the name, and not while a page turns or the bomb is at work
const close = () => {
  const i = Math.round(state.pos),
    busy = pops[i]?.name === 'studio' ? clamp(pops[i].pull * 3) : 0;
  return i && low() ? (1 - smooth(0.02, 0.3, Math.abs(state.pos - i))) * (1 - busy) : 0;
};
export const frame3 = () => {
  measure();
  const k = close(),
    d = mix(stood.whole[0], stood.near[0], k);
  cam.fov = FOV;
  aim.copy(upv).multiplyScalar(mix(stood.whole[1], stood.near[1], k));
  cam.position.copy(aim).addScaledVector(dir, d);
  return d;
};
// lay the real, selectable words exactly over the printed ones
const mvp = new T.Matrix4();
export function overlay() {
  const el = sheets[state.current];
  if (!el || !state.W) return;
  mvp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const m = mvp.elements,
    col = (x, z, c) => {
      const X = m[0] * x + m[8] * z + m[12] * c,
        Y = m[1] * x + m[9] * z + m[13] * c,
        w1 = m[3] * x + m[11] * z + m[15] * c;
      return [0.5 * state.W * (X + w1), 0.5 * state.H * (w1 - Y), w1];
    },
    u = col(0.01, 0, 0),
    v = col(0, 0.01, 0),
    o = col(-PW, -PH / 2, 1);
  el.style.transform = `matrix3d(${[u[0], u[1], 0, u[2], v[0], v[1], 0, v[2], 0, 0, 1, 0, o[0], o[1], 0, o[2]].map((n) => +n.toPrecision(8)).join()})`;
}
