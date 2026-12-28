/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cross-section of the suspended drop. The distance from its skin
// is negative inside. Two short sweeps visit each texel from both
// directions, so a new shape never needs a ray march on the CPU.
import { draw } from './marks.js';
import { game } from './speller.js';
import { state } from './state.js';

const N = 224;
const fields = new Map();
let current;

function field(app) {
  if (fields.has(app)) return fields.get(app);
  if (fields.size >= 3) fields.delete(fields.keys().next().value);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  draw(c, app, N / 2, N / 2, N);
  const pixels = c.getImageData(0, 0, N, N).data;
  canvas.width = 0;
  const d = new Float32Array(N * N).fill(N);
  const inside = (i) => pixels[i * 4 + 3] > 128;
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = x + y * N,
        dark = inside(i);
      if (
        inside(i - 1) !== dark ||
        inside(i + 1) !== dark ||
        inside(i - N) !== dark ||
        inside(i + N) !== dark
      )
        d[i] = 0.5;
    }
  }
  for (const step of [1, -1]) {
    const stride = N * step;
    for (let y = 1; y < N - 1; y++) {
      let i = step === 1 ? y * N + 1 : (N - y) * N - 2;
      for (let x = 1; x < N - 1; x++, i += step) {
        d[i] = Math.min(
          d[i],
          1 + d[i - step],
          1 + d[i - stride],
          Math.SQRT2 + d[i - stride + 1],
          Math.SQRT2 + d[i - stride - 1],
        );
      }
    }
  }
  const out = new Uint8Array(N * N);
  for (let i = 0; i < d.length; i++)
    out[i] = 128 + (inside(i) ? -1 : 1) * Math.min(127, ((d[i] * 2.6) / N) * 180);
  fields.set(app, out);
  return out;
}

export function reshape(G, app, still) {
  state.bang0 = -99;
  state.boom = state.stay = state.cat = 0;
  state.fresh = 1;
  state.emblem = null;
  if (still) state.seen = 0;
  const active = app && app !== game;
  const button = document.querySelector('[data-do=bang]');
  button?.toggleAttribute('data-pattern', !!active);
  if (button) button.textContent = active ? 'Stir the drop' : 'Set off the bomb';
  if (!active) return;
  const tex = field(app),
    { gl } = G;
  if (!current) current = G.grey(N, N, tex);
  else {
    gl.bindTexture(gl.TEXTURE_2D, current);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RED, gl.UNSIGNED_BYTE, tex);
  }
  state.emblem = current;
  state.motion = { attract: 1, orbit: 2, pour: 3 }[app.motion] ?? 0;
  state.struck = still ? -99 : state.t;
}
