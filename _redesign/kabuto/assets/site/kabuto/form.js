/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From numbers to iron: asks the forge for a mask and makes the mesh and the two maps that the lacquer is painted with.
import * as T from '../kit/three.min.js';
import { NU, NV } from './hammer.js';

const waiting = new Map();
let forge;
function worker() {
  forge = new Worker(new URL('./forge.js', import.meta.url), { type: 'module' });
  forge.addEventListener('message', ({ data }) => waiting.get(data.name)?.go(data.made));
  forge.addEventListener('error', () => waiting.forEach((w, name) => here(name).then(w.go)));
}
// a browser without module workers does the work itself
async function here(name) {
  const [{ raise }, tempers] = await Promise.all([import('./hammer.js'), import('./tempers.js')]);
  return raise(tempers[name].plan);
}
function ask(name) {
  if (!waiting.has(name)) {
    const w = {};
    w.made = new Promise((go) => (w.go = go));
    waiting.set(name, w);
    if (!forge) worker();
    forge.postMessage({ name });
  }
  return waiting.get(name).made;
}

const map = (data) => {
  const t = new T.DataTexture(data, NU, NV, T.RGBAFormat, T.HalfFloatType);
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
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
  // where the surface is, for things that are fixed to it
  const find = (x, y) => {
    let best = 1e9,
      at = 0;
    for (let o = 0; o < NU * NV; o += 3) {
      const d = (P[o * 3] - Math.abs(x)) ** 2 + (P[o * 3 + 1] - y) ** 2;
      if (d < best) [best, at] = [d, o];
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
