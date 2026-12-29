/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera is, what the pool shows back, and how the page and the court line up.
import { state } from './state.js';
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { read, dateOf } from './count.js';
import { POOL, XM } from './court.js';
import { S } from './stone.js';
import { view } from './air.js';
import { root, pin, V, low, signal } from './page.js';
import { canvas, $, acts, leaves, LAST, look, r, scene, cam, eye2, gl, phone } from './stage.js';
import { C, A, tall, beam, motes, water, dome, fly, airy, build } from './built.js';
import { NOW } from './hour.js';
import { see, unsee } from './lots.js';
import { part, poolRows } from './sight.js';
import { TODAY, OFF } from './machine.js';

export function settle() {
  const i = Math.min(LAST, Math.floor(state.u)),
    j = Math.min(LAST, i + 1);
  state.n = state.want =
    state.held != null ? state.held : TODAY + mix(OFF[i], OFF[j], smooth(0.15, 0.95, state.u - i));
  state.speed = 0;
}
export const MON = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  cap = $('[data-day]');
let told = null;
export function tell(day) {
  if (!cap || day === told) return;
  told = day;
  const d = read(day),
    g = dateOf(day);
  cap.children[0].textContent = d.name;
  cap.children[1].textContent = `${g.d} ${innerWidth < innerHeight * 0.9 ? MON[g.m - 1].slice(0, 3) : MON[g.m - 1]} ${g.y}`;
  cap.children[2].textContent = d.count;
}

/* where the camera stands: eye, what it looks at, how wide, and how far the picture slides to leave the words their place */
export const VIEW = [
  {
    d: [[-1.15, 2.45, 12.0], [0.0, 3.06, 0.6], 37.5, 0, 0],
    p: [[XM - 0.3, 2.7, 12.4], [XM, 3.15, 0.6], 47, 0, 0.03],
  },
  {
    d: [[1.55, 1.35, 5.4], [-0.35, 1.98, 0.6], 36, 0.3, 0],
    p: [[0.5, 1.5, 7.2], [XM, 1.95, 0.6], 42, 0, 0.15],
  },
  {
    d: [[5.0, 1.55, 8.3], [6.75, 2.25, 1.9], 35, -0.4, 0],
    p: [[3.3, 1.7, 7.6], [4.5, 2.15, 2], 36, 0, 0.19],
  },
  {
    d: [[-1.5, 1.65, 6.5], [XM, 1.12, 0.9], 34, 0.4, 0],
    p: [[-1.4, 1.6, 7.4], [XM, 0.92, 0.9], 42, 0, 0.34],
  },
  {
    d: [[3.9, 2.0, 6.0], [1.15, 2.35, 0.6], 40, -0.34, 0],
    p: [[1.5, 2.0, 7.2], [0.2, 2.2, 0.6], 42, 0, 0.2],
  },
  {
    d: [[-1.0, 1.5, 12.4], [0.1, 3.95, 0.6], 41, 0, 0],
    p: [[XM - 0.3, 1.5, 12.6], [XM, 4.2, 0.6], 44, 0, 0.07],
  },
];
const P0 = V(),
  P1 = V(),
  L0 = V(),
  L1 = V();

export function aim() {
  const i = Math.min(LAST, Math.floor(state.u)),
    j = Math.min(LAST, i + 1),
    e = smooth(0.04, 0.96, state.u - i),
    k = tall ? 'p' : 'd',
    a = VIEW[i][k],
    b = VIEW[j][k],
    m = (x, y) => mix(x, y, e);
  P0.set(...a[0]).lerp(P1.set(...b[0]), e);
  L0.set(...a[1]).lerp(L1.set(...b[1]), e);
  if (!tall)
    L0.y +=
      clamp((((state.H < 480 ? 62 : 90) - 0.1025 * state.H) * 8.15) / state.H, 0, 0.6) *
      clamp(1 - state.u, 0, 1);
  const wide = state.W / state.H;
  let fov = m(a[2], b[2]);
  if (!tall && wide < 1.6)
    fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 1.6) / wide) * 180) / Math.PI;
  if (tall && wide < 0.46)
    fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 0.46) / wide) * 180) / Math.PI;
  const compact = tall ? (1 - smooth(620, 760, state.H)) * clamp(1 - Math.abs(state.u - 3), 0, 1) : 0;
  fov += compact * 9;
  P0.x += state.live ? Math.sin(state.time * 0.13) * 0.05 : 0;
  const jolt = state.live ? state.shake + Math.min(0.006, Math.abs(state.speed) * 0.00001) : 0;
  P0.x += Math.sin(state.time * 61) * jolt;
  P0.y += Math.sin(state.time * 53 + 1) * jolt;
  cam.fov = fov;
  cam.aspect = wide;
  cam.position.copy(P0);
  cam.lookAt(L0);
  if (state.peek) {
    cam.position.set(...state.peek[0]);
    cam.lookAt(...state.peek[1]);
    cam.fov = state.peek[2];
    cam.setViewOffset(state.W, state.H, 0, 0, state.W, state.H);
    cam.updateMatrixWorld();
    look.lens.focus = cam.position.distanceTo(V(...state.peek[1]));
    return;
  }
  cam.setViewOffset(
    state.W,
    state.H,
    -m(a[3], b[3]) * state.W * 0.5,
    (m(a[4], b[4]) + compact * 0.048) * state.H,
    state.W,
    state.H,
  );
  cam.updateMatrixWorld();
  look.lens.focus = P0.distanceTo(L0);
}
const M2 = new T.Matrix4(),
  M3 = new T.Matrix4();
export const lit = (m) => m.lit;
export function reflect() {
  if (!state.mirror) return;
  const rows = poolRows();
  if (!rows) return;
  // whole dots, so that nothing in it shifts when the rows change
  const { viewport: port, height: h } = state.mirror,
    [y0, y1] = [Math.floor(((rows[0] + 1) / 2) * h), Math.ceil(((rows[1] + 1) / 2) * h)];
  port.set(0, y0, port.z, y1 - y0);
  const f = M2.makeScale(1, -1, 1).setPosition(0, 2 * POOL, 0);
  eye2.projectionMatrix.copy(part(-1, 1, (y0 / h) * 2 - 1, (y1 / h) * 2 - 1)).multiply(cam.projectionMatrix);
  eye2.matrixAutoUpdate = false;
  eye2.matrixWorldAutoUpdate = false;
  eye2.matrixWorld.multiplyMatrices(f, cam.matrixWorld);
  eye2.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(f);
  S.uEye.value.set(cam.position.x, 2 * POOL - cam.position.y, cam.position.z);
  S.uClip.value = POOL;
  const hid = [water, C.things.floor, ...airy, ...A.airy].filter((m) => m.visible);
  for (const m of hid) m.visible = false;
  dome.visible = false;
  r.setRenderTarget(state.mirror);
  r.setClearColor(new T.Color(NOW.low[0] * 2, NOW.low[1] * 2, NOW.low[2] * 2), 1);
  r.clear();
  see(C.all, M3.multiplyMatrices(eye2.projectionMatrix, eye2.matrixWorldInverse), lit);
  gl.cullFace(gl.FRONT);
  r.render(scene, eye2);
  gl.cullFace(gl.BACK);
  unsee();
  r.setClearColor(0, 1);
  r.setRenderTarget(null);
  for (const m of hid) m.visible = true;
  dome.visible = true;
  S.uClip.value = -99;
  view.uRefl.value = state.mirror.texture;
  view.uRes.value.set(look.W, look.H);
}

// The page also carries a tall slab past the reader. That part of the scroll is separate
// from the camera journey, so the last lines never have to compete with a change of scene.
const travel = [];
const aside = matchMedia('(max-height: 580px) and (min-aspect-ratio:9/10)');
// On a short phone the top half of the studio tablet must clear
// the chosen app's carved glyph. Slide the copy up as it is read.
const space = (i) =>
  i === 3 && innerWidth / innerHeight < 0.9
    ? Math.round(Math.min(innerHeight * 0.34, Math.max(0, innerHeight - 333)))
    : 0;
const room = (i) => innerHeight - (aside.matches ? 22 : 92) - space(i);
export function arrive(index, sign, control) {
  if (pin != null) return;
  const leaf = leaves[index];
  let top = state.tops[index];
  if (control && travel[index]) {
    const offset = control.getBoundingClientRect().bottom - leaf.getBoundingClientRect().top;
    top += clamp(offset - room(index) + 5, 0, travel[index]);
  }
  scrollTo({ top, behavior: 'instant' });
  state.u = state.reading = index;
  words(index);
}
function signs() {
  if (signal.aborted || !root.classList.contains('lit')) return;
  leaves[3]?.style.setProperty('--north', space(3) + 'px');
  for (const [i, leaf] of leaves.entries()) {
    const extra = Math.max(0, leaf.offsetHeight - room(i));
    if (travel[i] === extra) continue;
    travel[i] = extra;
    acts[i].style.setProperty('--travel', extra + 'px');
    leaf.classList.toggle('long', extra > 0);
  }
  state.tops = acts.map((a) => a.offsetTop);
  state.tops[LAST] = Math.min(state.tops[LAST], root.scrollHeight - innerHeight - travel[LAST]);
}
const resize = new ResizeObserver(signs);
signal.addEventListener('abort', () => resize.disconnect());
for (const l of leaves) resize.observe(l);

export const where = () => {
  if (pin != null) return state.pinned;
  const y = scrollY;
  let i = 0;
  while (i < LAST && y >= state.tops[i + 1] - 1) i++;
  if (i >= LAST) return LAST;
  const from = state.tops[i] + travel[i];
  return i + smooth(0.22, 0.82, (y - from) / (state.tops[i + 1] - from));
};
state.pinned = pin || 0;
export function fit() {
  state.W = canvas.clientWidth;
  state.H = canvas.clientHeight;
  if (!state.W || !state.H) return;
  if (innerWidth / innerHeight < 0.9 !== tall) build();
  look.scale = state.quality;
  look.size(
    state.W,
    state.H,
    Math.min(
      devicePixelRatio,
      phone ? 1.75 : 1.6,
      Math.sqrt((low ? 1000000 : 2060000) / (state.W * state.H)),
    ),
  );
  beam.fit(look.W, look.H);
  const scale = low ? 0.32 : 0.45;
  const mw = Math.ceil(look.W * scale),
    mh = Math.ceil(look.H * scale);
  if (!state.mirror) state.mirror = new T.WebGLRenderTarget(mw, mh, { type: T.HalfFloatType });
  else state.mirror.setSize(mw, mh);
  motes.material.uniforms.uPx.value = fly.material.uniforms.uPx.value = look.H;
  signs();
}
export function words(at) {
  const i = Math.round(at),
    d = Math.abs(at - i);
  leaves.forEach((l, k) => {
    const o = k === i ? 1 - smooth(0.45, 0.485, d) : 0;
    if (k === i && travel[k]) {
      const rise = clamp(scrollY - state.tops[k], 0, travel[k]);
      if (l.style.getPropertyValue('--rise') !== -rise + 'px') l.style.setProperty('--rise', -rise + 'px');
    }
    l.classList.toggle('on', o > 0.02);
    if (l.style.opacity !== String(o)) l.style.opacity = String(o);
  });
}
// Let native Tab move between slabs and bring even the last link of a long list into view.
document.addEventListener(
  'focusin',
  (e) => {
    const leaf = e.target.closest('.leaf');
    const i = leaves.indexOf(leaf);
    if (!root.classList.contains('lit') || i < 0 || pin != null || !e.target.matches(':focus-visible'))
      return;
    const link = e.target.getBoundingClientRect();
    const y = (link.top + link.bottom) / 2 - leaf.getBoundingClientRect().top;
    const offset = clamp(y - room(i) / 2, 0, travel[i]);
    if (i !== Math.round(where()) || link.top < 8 || link.bottom > room(i) + space(i) + 12) {
      scrollTo({ top: state.tops[i] + offset, behavior: 'instant' });
      state.u = where();
      words(state.u);
    }
  },
  { signal },
);
