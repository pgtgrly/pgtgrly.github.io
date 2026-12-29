/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The knobs on the box follow the numbers, and the real words and controls lie exactly over the drawn ones.
import { tube, seen, N, sheets, knob } from './box.js';
import { sound, volume } from './noise.js';
import { TAU, clamp } from './kit/shape.js';
import { still, band } from './page.js';
import * as T from './kit/three.min.js';
import { state } from './state.js';
import { V } from './kit/geo.js';
import { go } from './tuner.js';
import { run } from './scene.js';

// knobs on the box follow the numbers
export function hands() {
  for (const id in tube.knob) {
    const o = tube.knob[id].o,
      v = seen[id];
    if (tube.knob[id].kind === 'knob') {
      const t =
        id === 'channel'
          ? v / (N - 1)
          : id === 'turn'
            ? v / TAU + 0.5
            : id === 'width' || id === 'height'
              ? (v - 0.2) / 1.6
              : v;
      o.rotation.z = ((135 - 270 * clamp(t)) * Math.PI) / 180;
    }
    if (id === 'sound') {
      const b = o.getObjectByName('bat'),
        to = sound.on ? -0.42 : 0.42;
      b.rotation.x += (to - b.rotation.x) * (still ? 1 : 0.3);
    }
  }
}
/* the real words and the real controls lie exactly over the drawn ones */
const mvp = new T.Matrix4();
export const inputs = [...document.querySelectorAll('.knobs [data-knob]')];
// The case, dial positions and magnification of its glass are fixed
// until the window changes. Only turning a knob can move the print.
let plate, channel, zoomX, zoomY, turn, straight;
export function place() {
  const fit = plate !== state.L;
  if (fit) {
    plate = state.L;
    straight = band || state.tall || Math.min(state.W, state.H) < 680;
    tube.aim(plate.cx - (straight ? 0 : 2.2), plate.cy + (straight ? 0 : 0.8), 1);
    mvp.multiplyMatrices(tube.cam.projectionMatrix, tube.cam.matrixWorldInverse);
  }
  if (
    !fit &&
    channel === state.current &&
    zoomX === seen.width &&
    zoomY === seen.height &&
    turn === seen.turn
  )
    return;
  channel = state.current;
  zoomX = seen.width;
  zoomY = seen.height;
  turn = seen.turn;
  const m = mvp.elements,
    col = (x, y, c) => {
      const X = m[0] * x + m[4] * y + (m[8] * 0.12 + m[12]) * c,
        Y = m[1] * x + m[5] * y + (m[9] * 0.12 + m[13]) * c,
        w1 = m[3] * x + m[7] * y + (m[11] * 0.12 + m[15]) * c;
      return [0.5 * state.W * (X + w1), 0.5 * state.H * (w1 - Y), w1];
    },
    gx = seen.width,
    gy = seen.height,
    ca = Math.cos(seen.turn),
    sa = Math.sin(seen.turn),
    a = col(0.01 * gx * ca, 0.01 * gx * sa, 0),
    b = col(0.01 * gy * sa, -0.01 * gy * ca, 0),
    o = col(-state.L.TW * gx * ca - state.L.TH * gy * sa, -state.L.TW * gx * sa + state.L.TH * gy * ca, 1);
  const el = sheets[state.current < 0 ? 0 : state.current];
  if (el && straight) {
    // Head-on, keep the browser's glyph rasteriser on a flat surface.
    // The six values are the exact affine part of the optical transform.
    el.style.transform =
      'matrix(' + [a[0], a[1], b[0], b[1], o[0], o[1]].map((v) => +(v / o[2]).toPrecision(8)).join() + ')';
  } else if (el)
    el.style.transform = `matrix3d(${[a[0], a[1], 0, a[2], b[0], b[1], 0, b[2], 0, 0, 1, 0, o[0], o[1], 0, o[2]].map((n) => +n.toPrecision(8)).join()})`;
  if (!fit) return;
  for (const e of inputs) {
    const k = tube.knob[e.dataset.knob];
    e.hidden = !k;
    if (!k) continue;
    const c = V(k.x, k.y + (k.kind === 'switch' ? 0.4 : 0), 0.5).project(tube.cam),
      r = Math.max(22, ((k.kind === 'switch' ? 0.8 : k.r * 1.15) * state.H) / state.L.VH),
      x = (c.x * 0.5 + 0.5) * state.W,
      y = (0.5 - c.y * 0.5) * state.H;
    e.style.cssText = `left:${(x - r).toFixed(1)}px;top:${(y - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px`;
  }
}
const ray = new T.Raycaster();
const ndc = new T.Vector2();
const glass = new T.Plane(V(0, 0, 1), -0.12);
export const onGlass = (x, y) => {
  ndc.set((x / state.W) * 2 - 1, 1 - (y / state.H) * 2);
  ray.setFromCamera(ndc, tube.cam);
  const p = ray.ray.intersectPlane(glass, V());
  return p && Math.abs(p.x) < state.L.TW && Math.abs(p.y) < state.L.TH ? p : null;
};
export const set = (id, v) => {
  if (id === 'channel') return go(Math.round(v));
  knob[id] = v;
  if (id === 'volume') volume(v);
  const e = inputs.find((e) => e.dataset.knob === id);
  if (e) e.value = v;
  soon();
};
export const soon = () => {
  if (still && state.ready) {
    cancelAnimationFrame(state.queued);
    state.queued = requestAnimationFrame(() => run(8));
  }
};
state.queued = 0;
