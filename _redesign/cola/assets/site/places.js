/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything is at each stop on the way down: camera, level, lamp, and the words laid round the ice.
import { nameRows } from './words.js';
import { state } from './state.js';
import { lay, away, mask } from './letters.js';
import { Flow } from './flow.js';
import { band, root, $, canvas, clamp, mix, smooth, G } from './cola.js';
import { gl, fizz } from './stage.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

// where everything is at each of the six stops: camera, level, lamp, then the cubes [x, y, z, turn x, y, z, size]
function plan(k) {
  const m = k === 2 ? state.close : state.phone,
    L2 = 1.37;
  if (band) {
    const w = m ? 0.62 : 0.96,
      h = w * state.asp;
    return {
      y: 1.4,
      w,
      lev: 1.4 + h * (1 - 2 * Math.min(0.34, 74 / state.H)),
      sun: [0.2, -0.1, 1.75],
      flag: [0, 1.38, 0.5, 0.4, word ? 0.55 : 0.2],
      froth: 1,
      dew: 0,
      film: 0.5,
      lime: [w * 0.92, 1.4 + h * 0.55, -0.2, 0.24, 0.3, -0.5, 0.3],
      ice: [
        [-0.86 * w, 1.4 + h * 0.1, 0.1, 0.3, 0.5, 0.2, 0.17],
        [0.78 * w, 1.4 - h * 0.5, 0.1, 0.9, 0.3, 0.5, 0.17],
        [-0.5 * w, 1.4 - h * 1.1, -0.1, 0.4, 1.1, 0.3, 0.17],
        [0.55 * w, 1.4 - h * 1.15, 0.0, 0.5, 0.7, 1.2, 0.17],
        [0.3 * w, 1.4 + h * 0.5, -0.5, 0.2, 0.4, 0.3, 0.16],
        [-0.3 * w, 1.4 + h * 0.4, -0.6, 0.3, 0.5, 0.2, 0.2],
        [0.0, 0.7, -0.5, 0.4, 0.5, 0.2, 0.1],
        [0.0, 0.6, -0.5, 0.4, 0.5, 0.2, 0.1],
      ],
    };
  }
  if (k === 0) {
    const Y = m ? 3.6 : 2.5;
    return {
      y: Y,
      w: m ? 0.6 : 0.86,
      lev: m ? 5.05 : 3.15,
      sun: [0.1, -0.2, m ? 2.5 : 1.8],
      flag: [0, Y + 0.02, 0.66, 0.44, m ? 0.4 : 0.62],
      froth: 0,
      dew: 1,
      film: 0,
      lime: m ? [0.4, Y - 0.92, 0.1, 0.24, 0.5, -0.5, 0.2] : [0.78, Y + 0.32, -0.05, 0.26, 0.3, -0.55, 0.3],
      ice: (m
        ? [
            [-0.48, 1.2, 0.1, 0.3, 0.5, 0.2, 0.2],
            [0.1, 1.3, -0.2, 0.9, 0.3, 0.5, 0.2],
            [0.52, 1.12, 0.1, 0.4, 1.1, 0.3, 0.19],
            [-0.5, -0.72, 0.1, 0.5, 0.7, 1.2, 0.21],
            [0.06, -0.84, -0.1, 0.2, 0.4, 0.3, 0.22],
            [0.0, -0.5, -0.9, 1, 0.2, 0.8, 0.3],
            [-0.3, -1.16, 0.1, 0.4, 0.5, 0.2, 0.22],
            [0.44, -1.26, -0.1, 0.3, 0.3, 0.9, 0.24],
          ]
        : [
            [-0.8, 0.48, 0.1, 0.3, 0.5, 0.2, 0.2],
            [-0.4, 0.62, -0.2, 0.9, 0.3, 0.5, 0.22],
            [0.24, 0.6, -0.1, 0.4, 1.1, 0.3, 0.2],
            [-0.94, 0.0, -0.25, 0.5, 0.7, 1.2, 0.2],
            [0.95, -0.24, -0.2, 0.2, 0.4, 0.3, 0.21],
            [-0.74, -0.64, 0.0, 0.6, 0.5, 0.5, 0.27],
            [0.02, -0.7, -0.3, 0.4, 0.5, 0.2, 0.24],
            [0.7, -0.66, 0.05, 0.3, 0.3, 0.9, 0.25],
          ]
      ).map((c) => [c[0], c[1] + Y, ...c.slice(2)]),
    };
  }
  if (k === 1)
    return {
      y: m ? 1.62 : 1.5,
      w: m ? 0.6 : 0.74,
      lev: m ? 5.05 : 3.15,
      sun: [0.3, 0.1, 1.8],
      flag: m ? [0, 1.0, 0.6, 0.45, 0.5] : [-0.4, 1.56, 0.5, 0.4, 0.72],
      froth: 0,
      dew: 0.4,
      film: 0,
      lime: m ? [-0.36, 2.86, -0.1, 0.24, 0.4, -0.5, 0.2] : [0.05, 0.98, -0.35, 0.24, 0.4, -0.6, 0.4],
      ice: m
        ? [
            [-0.5, 2.72, 0.1, 0.3, 0.9, 0.2, 0.18],
            [0.45, 2.62, 0.1, 0.9, 0.3, 0.9, 0.18],
            [0.0, 2.86, -0.2, 0.4, 1.1, 0.3, 0.18],
            [-0.55, 0.56, -0.2, 0.5, 0.7, 1.2, 0.18],
            [0.42, 0.5, 0.0, 0.2, 0.4, 0.3, 0.18],
            [0.0, 2.06, 0.45, 0.08, -0.06, 0.05, 0.44],
            [-0.4, 0.4, -0.1, 0.4, 0.5, 0.2, 0.2],
            [0.46, 1.2, -0.6, 0.3, 0.3, 0.9, 0.22],
          ]
        : [
            [-0.62, 2.06, 0.1, 0.3, 0.5, 0.2, 0.17],
            [-0.86, 1.72, -0.2, 0.9, 0.3, 0.5, 0.17],
            [-0.2, 2.02, -0.2, 0.4, 1.1, 0.3, 0.17],
            [-0.7, 1.02, 0.1, 0.5, 0.7, 1.2, 0.17],
            [-0.28, 0.98, -0.1, 0.2, 0.4, 0.3, 0.17],
            [0.32, 1.5, 0.4, 0.08, -0.1, 0.05, 0.355],
            [0.86, 1.96, -0.3, 0.4, 0.5, 0.2, 0.22],
            [0.8, 1.0, -0.2, 0.3, 0.3, 0.9, 0.23],
          ],
    };
  const short = m ? clamp((656 - state.H) / 88) : 0,
    h = m ? mix(0.158, 0.108, state.longer) : mix(0.15, 0.135, state.longer),
    step = h * 2.13,
    x0 = m ? mix(-0.37, -0.452, state.longer) : mix(0.035, -0.445, state.longer),
    y = L2 + h * 0.3,
    e = (state.longer - 1) * ((m ? 0.6 : 0.86) * state.asp + 0.26);
  if (k === 2)
    return {
      y: m ? 1.4 + 0.035 * short : 1.395,
      w: m ? 0.6 + 0.022 * short : 0.86,
      lev: L2,
      sun: [0.1, 0.16, 1.75],
      flag: [-0.4, 1.0, 0.9, 0.34, 0.5],
      froth: 1,
      dew: 0.15,
      film: 0.8,
      lime: [m ? -0.4 : -0.98, L2 - (m ? 0.2 : 0.02), -0.35, m ? 0.2 : 0.22, 0.3, 0.5, 0.5],
      ice: [
        [x0, y, 0.56, 0.03, 0.1, -0.05, h],
        [x0 + step, y + 0.01, 0.55, -0.02, -0.07, 0.04, h],
        [x0 + step * 2, y, 0.56, 0.03, 0.05, -0.02, h],
        [x0 + step * 3, y + e, 0.5, 0.02 + e, -0.1, 0.05 + e * 0.4, h],
        [x0 + step * 4, y + 0.008 + e * 1.12, 0.44, 0.02 - e, -0.14, -0.05, h],
        [m ? 0.22 : -0.62, m ? 0.5 : 0.72, -0.55, 0.4, 0.6, 0.3, m ? 0.22 : 0.25],
        [m ? -0.38 : 0.1, m ? 0.36 : 0.7, -0.35, 0.4, 0.5, 0.2, 0.22],
        [m ? 0.5 : 0.74, m ? 0.42 : 0.74, -0.1, 0.3, 0.3, 0.9, 0.21],
      ],
    };
  if (k === 3) {
    const b = plan(2);
    return {
      ...b,
      lev: 3.2,
      y: b.y - 0.02,
      sun: [-0.1, 0.3, 1.55],
      froth: 2,
      dew: 0,
      film: 1,
      flag: [0, 1.38, 2, 2, 0.3],
      ice: b.ice.map((c, i) => [c[0], c[1] - (i < 5 ? 0.5 : 0), c[2], ...c.slice(3)]),
    };
  }
  if (k === 4)
    return {
      y: m ? 1.22 : 0.94,
      w: m ? 0.6 : 0.86,
      lev: m ? 0.62 : 0.5,
      sun: [0.0, 0.24, 1.7],
      flag: [0, 0, 1, 1, 0],
      froth: 0.55,
      dew: 0.3,
      film: 1,
      lime: m ? [-0.36, 0.78, 0.1, 0.23, 0.35, 0.5, 0.3] : [0.8, 1.02, -0.1, 0.27, 0.25, -0.5, 0.3],
      ice: m
        ? [
            [-0.44, 0.52, 0.1, 0.3, 0.5, 0.2, 0.15],
            [-0.1, 0.4, 0.2, 0.9, 0.3, 0.5, 0.15],
            [0.24, 0.46, 0.1, 0.4, 1.1, 0.3, 0.15],
            [0.5, 0.34, 0.0, 0.5, 0.7, 1.2, 0.15],
            [-0.3, 0.22, 0.2, 0.2, 0.4, 0.3, 0.15],
            [0.22, 0.74, 0.15, 0.25, -0.5, 0.18, 0.24],
            [-0.02, 0.1, -0.3, 0.4, 0.5, 0.2, 0.2],
            [0.52, 0.72, -0.1, 0.3, 0.3, 0.9, 0.19],
          ]
        : [
            [-0.1, 0.6, 0.2, 0.3, 0.5, 0.2, 0.14],
            [0.86, 0.6, 0.1, 0.9, 0.3, 0.5, 0.14],
            [-0.42, 0.52, 0.1, 0.4, 1.1, 0.3, 0.14],
            [-0.72, 0.48, 0.0, 0.5, 0.7, 1.2, 0.14],
            [0.16, 0.34, 0.2, 0.2, 0.4, 0.3, 0.14],
            [0.42, 0.8, 0.2, 0.3, -0.45, 0.16, 0.27],
            [0.18, 0.42, -0.35, 0.4, 0.5, 0.2, 0.21],
            [0.7, 0.44, 0.0, 0.3, 0.3, 0.9, 0.21],
          ],
    };
  return {
    y: m ? 1.14 * state.asp - 0.537 : 0.56,
    w: m ? 1.14 : 1.34,
    lev: 0.055,
    sun: [0.0, m ? 0.6 : 0.1, m ? 2.1 : 1.7],
    flag: [0, 0, 1, 1, 0],
    froth: 0.3,
    dew: 0,
    film: 0.7,
    table: 1,
    lime: m ? [0.36, 0.5, 0.3, 0.25, 0.3, -0.45, 0.25] : [0.5, 0.46, 0.25, 0.26, 0.25, -0.45, 0.3],
    ice: [
      [-0.52, 0.115, 0.3, 0.1, 0.5, 0.1, 0.105],
      [-0.24, 0.11, 0.52, 0.05, 0.2, 0.02, 0.105],
      [0.62, 0.11, 0.2, 0.1, 1.1, 0.02, 0.105],
      [0.03, 0.1, -0.3, 0.02, 0.7, 0.1, 0.1],
      [0.34, 0.1, 0.6, 0.02, 0.4, 0.02, 0.1],
      [0.14, 0.22, 0.1, 0.04, -0.45, 0.03, 0.2],
      [-0.36, 0.3, -0.05, 0.4, 0.5, 0.2, 0.165],
      [0.3, 0.15, -0.4, 0.1, 0.3, 0.02, 0.15],
    ],
  };
}
const lerp = (a, b, t) =>
  a === undefined
    ? b
    : b === undefined
      ? a
      : Array.isArray(a)
        ? a.map((v, i) => lerp(v, b[i], t))
        : typeof a === 'number'
          ? mix(a, b, t)
          : a;
export const word = canvas.dataset.word || '';
export const at = (u) => {
  if (band) return { table: 0, ...plan(0) };
  const i = clamp(Math.floor(u), 0, 5),
    t = smooth(u - i);
  if (i > 4 || t === 0) return { table: 0, ...plan(i) };
  return lerp({ table: 0, ...plan(i) }, { table: 0, ...plan(i + 1) }, t);
};

// --- size and letters
export function fit() {
  state.W = band ? canvas.clientWidth : innerWidth;
  state.H = canvas.clientHeight || innerHeight;
  if (!state.W || !state.H) return false;
  state.phone = state.W < 700 || state.W / state.H < 0.82;
  state.close = state.phone && !matchMedia('(max-height:33.7rem) and (min-aspect-ratio:6/5)').matches;
  root.classList.toggle('phone', state.phone);
  state.asp = state.H / state.W;
  state.dpr =
    Math.min(
      devicePixelRatio || 1,
      lowPower ? 1 : 2,
      Math.sqrt((lowPower ? 8.6e5 : state.phone ? 2e6 : 3e6) / (state.W * state.H)),
    ) * state.scale;
  const w = Math.max(2, Math.round(state.W * state.dpr)),
    h = Math.max(2, Math.round(state.H * state.dpr));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const k = Math.min(1, Math.sqrt(state.fine / (w * h))),
    a = Math.max(2, Math.round(w * k)),
    b = Math.max(2, Math.round(h * k));
  // Dynamic scaling can change only the refraction pass. Keep the glass
  // and the bloom targets at their current resolution in that case.
  const fitTarget = (name, x, y, mip = false) => {
    const old = state.T[name];
    if (old?.w === x && old.h === y) return;
    old?.drop();
    state.T[name] = G.target(x, y, { mip });
  };
  fitTarget('raw', a, b);
  fitTarget('one', a, b, true);
  fitTarget('two', a, b, true);
  fitTarget('hdr', w, h);
  for (const key of ['b1', 'b2']) fitTarget(key, (w >> 2) + 1, (h >> 2) + 1);
  for (const key of ['c1', 'c2']) fitTarget(key, (w >> 4) + 1, (h >> 4) + 1);
  state.fresh = true;
  state.last = null;
  const p0 = plan(0),
    seen = `${state.W} ${state.H}`;
  if (fit.seen !== seen) {
    fit.seen = seen;
    const nx = lowPower || state.phone ? 44 : 96,
      ny = clamp(Math.round(nx * state.asp), 24, 110);
    if (state.flow.nx !== nx || state.flow.ny !== ny) {
      state.flow = new Flow(nx, ny);
      if (state.tMap) gl.deleteTexture(state.tMap);
      state.tMap = null;
    }
    const tall = state.phone
        ? Math.min(0.56, p0.w * state.asp * 0.42)
        : Math.min(0.4, p0.w * state.asp * 0.715),
      wide = p0.w * 2 * (state.phone ? 0.9 : 0.87),
      pen = state.phone ? 0.064 : Math.min(0.072, tall * 0.19);
    let top = p0.y + p0.w * state.asp * (state.phone ? 0.66 : 0.83),
      x0 = -wide / 2;
    if (band) {
      const h = p0.w * state.asp,
        L = word ? [word] : ['O'],
        t = Math.min(h * 1.12, (p0.w * 1.7) / (L[0].length * 0.66)),
        w = Math.min(p0.w * 1.7, t * 0.78 * L[0].length);
      state.name = lay(L, w, t * 0.07, t * 0.17, [t], 0);
      top = p0.y - h * 0.08 + t / 2;
      x0 = -w / 2;
    } else
      state.name = lay(
        nameRows,
        wide,
        pen * (state.phone ? 0.3 : 0.42),
        pen,
        [tall, tall],
        state.phone ? 0.05 : (0.045 * tall) / 0.4,
      );
    if (state.tName) gl.deleteTexture(state.tName);
    state.tName = G.picture(mask(state.name, lowPower || state.phone ? 1024 : 2048, state.name.pen), true);
    state.box = [
      0,
      top - state.name.h / 2,
      state.name.w / 2 + state.name.pen,
      state.name.h / 2 + state.name.pen,
    ];
    if (!band || word)
      fizz.seat(
        (x, y) => away(state.name, x, y),
        state.name.w,
        state.name.h,
        x0,
        top,
        state.name.pen,
        Math.max((1.05 * p0.w) / (state.W / 2), pen * 0.022),
      );
  }
  measure();
  return true;
}
function measure() {
  state.stops = $('.stop').map((e) => {
    const b = e.getBoundingClientRect();
    return [b.top + scrollY, b.height];
  });
}
export const place = (y) => {
  if (band) return 0;
  const n = state.stops.length;
  for (let i = 0; i < n; i++) {
    const [t, h] = state.stops[i],
      end = t + h - state.H;
    if (y < t && i) {
      const e0 = state.stops[i - 1][0] + state.stops[i - 1][1] - state.H;
      return i - 1 + clamp((y - e0) / Math.max(1, t - e0));
    }
    if (y <= end || i === n - 1) return i;
  }
  return n - 1;
};
