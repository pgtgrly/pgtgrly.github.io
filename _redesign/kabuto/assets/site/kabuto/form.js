/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From numbers to iron: asks the forge for a mask and makes the mesh and the two maps that the lacquer is painted with.
import * as T from '../kit/three.min.js';
import { grid } from './hammer.js';

const light = document.documentElement.hasAttribute('data-low-power');
const [NU, NV] = grid(light);
const waiting = new Map();
let forge, unavailable;
function cool() {
  forge?.terminate();
  forge = null;
}
export function releaseForms() {
  cool();
  waiting.clear();
  forms.clear();
}
function worker() {
  forge = new Worker(new URL('./forge.js', import.meta.url), { type: 'module' });
  forge.addEventListener('message', ({ data: { name, made } }) => {
    const done = waiting.get(name);
    waiting.delete(name);
    if (!waiting.size) cool();
    done?.go(made);
  });
  forge.addEventListener('error', (event) => {
    event.preventDefault();
    handFinish();
  });
}
// Some browsers expose Worker without allowing module workers. Once the
// worker fails, both the waiting batch and later masks use the same path.
function handFinish() {
  unavailable = true;
  cool();
  for (const [name, job] of waiting) here(name).then(job.go, job.fail);
  waiting.clear();
}
async function here(name) {
  const [{ raise }, tempers] = await Promise.all([import('./hammer.js'), import('./tempers.js')]);
  return raise(tempers[name].plan, light);
}
function ask(name) {
  if (unavailable) return here(name);
  return new Promise((go, fail) => {
    waiting.set(name, { go, fail });
    try {
      if (!forge) worker();
      forge.postMessage({ name, light });
    } catch {
      handFinish();
    }
  });
}

const map = (data) => {
  const t = new T.DataTexture(data, NU, NV, T.RGBAFormat, T.HalfFloatType);
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = light ? 2 : 8;
  t.needsUpdate = true;
  return t;
};

const forms = new Map();
// form(name) -> { front, plain, inside, shape, detail, find(x, y) }. The same mask is only ever made once
export function form(name) {
  if (!forms.has(name)) forms.set(name, ask(name).then(build));
  return forms.get(name);
}
function build({ pos, nor, uv, idx, plain, lining, shape, detail, points: P, outs: N }) {
  const parts = Object.entries({ position: [pos, 3], normal: [nor, 3], uv: [uv, 2] }).map(
    ([name, [a, size]]) => [name, new T.BufferAttribute(a, size)],
  );
  const mesh = (index) => {
    const g = new T.BufferGeometry();
    for (const [name, a] of parts) g.setAttribute(name, a);
    return g.setIndex(new T.BufferAttribute(index, 1));
  };
  // A moustache can have hundreds of individual hairs. Bounding boxes of
  // short runs let each root find the exact nearest rivet without walking
  // every point on the whole cheek. Keep the original order for equal ties.
  const step = 24 * 3,
    bounds = new Float32Array(Math.ceil(P.length / step) * 4);
  for (let k = 0, b = 0; k < P.length; k += step, b += 4) {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (let i = k, n = Math.min(P.length, k + step); i < n; i += 3) {
      const x = P[i],
        y = P[i + 1];
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    bounds[b] = x0;
    bounds[b + 1] = y0;
    bounds[b + 2] = x1;
    bounds[b + 3] = y1;
  }
  const find = (x, y) => {
    const ax = Math.abs(x);
    let best = 1e9,
      at = 0;
    for (let k = 0, b = 0; k < P.length; k += step, b += 4) {
      const dx = Math.max(bounds[b] - ax, ax - bounds[b + 2], 0),
        dy = Math.max(bounds[b + 1] - y, y - bounds[b + 3], 0);
      if (dx * dx + dy * dy >= best) continue;
      for (let i = k, n = Math.min(P.length, k + step); i < n; i += 3) {
        const d = (P[i] - ax) ** 2 + (P[i + 1] - y) ** 2;
        if (d < best) {
          best = d;
          at = i / 3;
        }
      }
    }
    const s = x < 0 ? -1 : 1;
    return {
      at: new T.Vector3(P[at * 3] * s, P[at * 3 + 1], P[at * 3 + 2]),
      out: new T.Vector3(N[at * 3] * s, N[at * 3 + 1], N[at * 3 + 2]),
    };
  };
  return {
    front: mesh(idx),
    plain: mesh(plain),
    inside: mesh(lining),
    shape: map(shape),
    detail: map(detail),
    find,
  };
}
