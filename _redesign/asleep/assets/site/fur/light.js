/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hours, the grain, the dreams and the finishing pass, shared by the front page and the pages behind it.
import { gl, sharp, clamp, mix, rng, TAU, Program, WHOLE, picture } from './gl.js';
export const blur = () =>
  new Program(
    WHOLE,
    `in vec2 vU; out vec4 oC; uniform sampler2D uSee; uniform vec2 uStep; uniform float uCut; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -4; i <= 4; i++) { float f = float(i), k = exp(-f * f * .16); c += max(texture(uSee, vU + uStep * f).rgb - uCut, 0.) * k; w += k; } oC = vec4(min(c / w, vec3(8.)), 1.); }`,
  );
export const grade = () =>
  new Program(
    WHOLE,
    `in vec2 vU; out vec4 oC; uniform sampler2D uSee, uGlow, uGrain; uniform vec2 uRes; uniform float uT, uGain, uFogged; uniform vec2 uFrom; void main(){ vec3 c = texture(uSee, vU).rgb, g = texture(uGlow, vU).rgb; if (uFogged > .002) { vec2 q = (vU - uFrom) * vec2(uRes.x / uRes.y, 1.); float n = texture(uGrain, q * .35 + uT * .01).r * .7 + texture(uGrain, q * 1.1 - uT * .013).g * .3, m = uFogged * smoothstep(1.05, .1, length(q) + (n - .5) * .9); c = mix(c, g * 1.05 + vec3(.10, .11, .12), clamp(m, 0., .85)); } c = (c + g * .10) * uGain; vec2 p = vU - .5; c *= 1. - dot(p, p) * .55; c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c * 1.5; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); c = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c; c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); float gr = fract(sin(dot(gl_FragCoord.xy + fract(uT) * 60., vec2(12.9898, 78.233))) * 43758.5453) - .5; oC = vec4(c + gr * .018, 1.); }`,
  );
export const grit = () => {
  const n = 256,
    r = rng(3),
    o = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) {
    const v = new Float32Array(n * n);
    let a = 0.5;
    for (let g = [4, 6, 12, 24][c]; g <= 128 && a > 0.02; g *= 2, a *= 0.55) {
      const L = Float32Array.from({ length: g * g }, r);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const X = (x / n) * g,
            Y = (y / n) * g,
            i = X | 0,
            j = Y | 0;
          let u = X - i,
            w = Y - j;
          u = u * u * (3 - 2 * u);
          w = w * w * (3 - 2 * w);
          const A = L[j * g + i],
            B = L[j * g + ((i + 1) % g)],
            C = L[((j + 1) % g) * g + i],
            D = L[((j + 1) % g) * g + ((i + 1) % g)];
          v[y * n + x] += a * mix(mix(A, B, u), mix(C, D, u), w);
        }
    }
    let lo = 9,
      hi = 0;
    for (const x of v) {
      lo = Math.min(lo, x);
      hi = Math.max(hi, x);
    }
    for (let i = 0; i < v.length; i++) o[i * 4 + c] = ((v[i] - lo) / (hi - lo)) * 255;
  }
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, o);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  sharp();
  return t;
};
// what it dreams about, drawn small so that they come out soft
export const dreamed = () => {
  const c = document.createElement('canvas'),
    s = 72;
  c.width = s * 3;
  c.height = s * 2;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = g.strokeStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  const at = (i, f) => {
      g.save();
      g.translate(s * (i % 3) + s / 2, s * ((i / 3) | 0) + s / 2);
      g.scale(s / 100, s / 100);
      f();
      g.restore();
    },
    P = (d) => g.fill(new Path2D(d)),
    L = (d, w) => {
      g.lineWidth = w;
      g.stroke(new Path2D(d));
    };
  at(0, () => {
    P('M-34 0C-20 -22 10 -20 22 -3L38 -18C35 -6 35 6 38 18L22 3C10 20 -20 22 -34 0Z');
    g.fillStyle = '#000';
    g.beginPath();
    g.arc(-20, -4, 4, 0, TAU);
    g.fill();
  });
  at(1, () => {
    P(
      'M-36 4C-26 -2 -18 -4 -8 -2C-6 -22 8 -34 26 -36C18 -24 18 -10 14 0C26 2 34 10 40 20C24 20 0 24 -14 14C-22 14 -30 10 -36 4Z',
    );
  });
  at(2, () => {
    P('M-32 14C-26 -10 6 -22 24 -2C32 8 28 20 18 20L-22 20C-28 20 -34 18 -32 14Z');
    g.beginPath();
    g.arc(-12, -8, 9, 0, TAU);
    g.fill();
    L('M24 14C36 18 40 6 34 -4C30 -12 36 -20 42 -20', 4);
    g.fillStyle = '#000';
    g.beginPath();
    g.arc(-22, 6, 3, 0, TAU);
    g.fill();
  });
  at(3, () => {
    P(
      'M0 -4C-8 -36 -40 -34 -34 -12C-32 0 -14 2 -2 2C-18 6 -26 26 -12 30C-4 30 0 14 0 6C0 14 4 30 12 30C26 26 18 6 2 2C14 2 32 0 34 -12C40 -34 8 -36 0 -4Z',
    );
  });
  at(4, () => {
    g.beginPath();
    g.arc(-4, 0, 25, 0, TAU);
    g.fill();
    g.strokeStyle = '#000';
    L(
      'M-26 -8C-12 -20 6 -20 18 -10M-28 4C-12 -8 8 -8 20 2M-22 16C-8 4 8 4 16 12M-8 -24C-16 -8 -16 10 -6 24',
      3.4,
    );
    g.strokeStyle = '#fff';
    L('M18 14C30 24 36 14 42 26', 4);
  });
  at(5, () => {
    P('M14 -34A34 34 0 1 0 34 16A27 27 0 0 1 14 -34Z');
  });
  const im = g.getImageData(0, 0, c.width, c.height),
    w = c.width,
    h = c.height;
  let v = Float32Array.from({ length: w * h }, (_, i) => im.data[i * 4]),
    o = new Float32Array(w * h);
  const cell = (x, y, X, Y) =>
    ((X / s) | 0) === ((x / s) | 0) && ((Y / s) | 0) === ((y / s) | 0) && X >= 0 && Y >= 0;
  const pass = (R) => {
    for (const [a, b] of [
      [1, 0],
      [0, 1],
    ]) {
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let q = 0;
          for (let k = -R; k <= R; k++)
            if (cell(x, y, x + a * k, y + b * k)) q += v[(y + b * k) * w + x + a * k];
          o[y * w + x] = q / (2 * R + 1);
        }
      [v, o] = [o, v];
    }
  };
  pass(1);
  const sharp = v.slice();
  pass(6);
  pass(6);
  for (let i = 0; i < w * h; i++) {
    im.data[i * 4] = sharp[i];
    im.data[i * 4 + 1] = Math.min(255, v[i] * 1.5);
  }
  g.putImageData(im, 0, 0);
  return picture(c, { mip: false });
};

/* ---- the hours, one for each stop ---- */
export const lin = (h, k = 1) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2 * k),
  DAY = [
    {
      sun: [-0.7, 0.4, 0.6],
      sunC: [3.5, 2.25, 1.15],
      sky: [0.5, 0.46, 0.52],
      low: [0.26, 0.17, 0.09],
      top: lin('#3f6da8'),
      mid: lin('#9fb6cc'),
      hor: lin('#ffd9a0'),
      fog: lin('#dcb58a', 0.8),
      fogD: 0.006,
      gain: 0.57,
      stars: 0,
      cloud: 0.5,
      win: 0.2,
      dream: 0,
    },
    {
      sun: [-0.8, 0.34, 0.42],
      sunC: [3.6, 1.95, 0.85],
      sky: [0.44, 0.38, 0.5],
      low: [0.26, 0.14, 0.08],
      top: lin('#3a4f8e'),
      mid: lin('#b79ab4'),
      hor: lin('#ffbe7c'),
      fog: lin('#d8976a', 0.8),
      fogD: 0.006,
      gain: 0.48,
      stars: 0,
      cloud: 0.7,
      win: 0.5,
      dream: 0,
    },
    {
      sun: [-0.86, 0.3, 0.2],
      sunC: [0.95, 0.42, 0.3],
      sky: [0.24, 0.21, 0.42],
      low: [0.1, 0.06, 0.09],
      top: lin('#141c45'),
      mid: lin('#4d3f78'),
      hor: lin('#e2795a'),
      fog: lin('#6b4a6e', 0.7),
      fogD: 0.01,
      gain: 0.74,
      stars: 0.55,
      cloud: 0.6,
      win: 1,
      dream: 3.3,
    },
    {
      sun: [0.52, 0.62, 0.46],
      sunC: [0.42, 0.54, 0.84],
      sky: [0.085, 0.11, 0.22],
      low: [0.035, 0.04, 0.06],
      top: lin('#050a1e'),
      mid: lin('#101b40'),
      hor: lin('#2a3a68'),
      fog: lin('#1b2850', 0.8),
      fogD: 0.012,
      gain: 1.35,
      stars: 1,
      cloud: 0.35,
      win: 1,
      dream: 0.7,
    },
    {
      sun: [0.5, 0.6, 0.5],
      sunC: [0.36, 0.46, 0.76],
      sky: [0.08, 0.1, 0.21],
      low: [0.03, 0.035, 0.055],
      top: lin('#050a1e'),
      mid: lin('#111b42'),
      hor: lin('#33406e'),
      fog: lin('#1b2850', 0.8),
      fogD: 0.01,
      gain: 1.35,
      stars: 1,
      cloud: 0.3,
      win: 1,
      dream: 2.3,
    },
    {
      sun: [0.74, 0.3, 0.6],
      sunC: [3.3, 1.95, 1.15],
      sky: [0.42, 0.42, 0.56],
      low: [0.24, 0.16, 0.13],
      top: lin('#3c62a8'),
      mid: lin('#b9b0cc'),
      hor: lin('#ffc9a4'),
      fog: lin('#e2b3a0', 0.8),
      fogD: 0.007,
      gain: 0.66,
      stars: 0,
      cloud: 0.75,
      win: 0.1,
      dream: 0,
    },
  ];
export const MOON = [0.36, 0.2, -0.9];

// letters to comb into the fur: how far each place is from a stroke, and which way the stroke runs
export function combed(T, { cx, cy, h, tall = 1, weight, calm = 0 }) {
  const pad = 1.2,
    w = T.box.w * h + pad * 2,
    hh = T.box.h * h * tall + pad * 2,
    nx = 420,
    ny = Math.round((nx * hh) / w),
    d = new Float32Array(nx * ny).fill(9),
    tx = new Float32Array(nx * ny),
    ty = new Float32Array(nx * ny),
    seg = [];
  T.strokes.forEach((s) => {
    for (let i = 1; i < s.length; i++)
      seg.push([s[i - 1][0] * h, s[i - 1][1] * h * tall, s[i][0] * h, s[i][1] * h * tall]);
  });
  for (const [ax, ay, bx, by] of seg) {
    const dx = bx - ax,
      dy = by - ay,
      l2 = dx * dx + dy * dy || 1e-6,
      l = Math.sqrt(l2),
      R_ = weight + 1.0,
      gx = (x) => ((x + w / 2) / w) * nx,
      gy = (y) => ((y + hh / 2) / hh) * ny,
      i0 = Math.max(0, gx(Math.min(ax, bx) - R_) | 0),
      i1 = Math.min(nx - 1, gx(Math.max(ax, bx) + R_) | 0),
      j0 = Math.max(0, gy(Math.min(ay, by) - R_) | 0),
      j1 = Math.min(ny - 1, gy(Math.max(ay, by) + R_) | 0);
    const s = dx > Math.abs(dy) * 0.4 || (dy > 0 && dx > -Math.abs(dy) * 0.4) ? 1 : -1;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const x = ((i + 0.5) / nx) * w - w / 2,
          y = ((j + 0.5) / ny) * hh - hh / 2,
          u = clamp(((x - ax) * dx + (y - ay) * dy) / l2),
          m = Math.hypot(x - ax - dx * u, y - ay - dy * u),
          k = j * nx + i;
        if (m < d[k]) {
          d[k] = m;
          tx[k] = (s * dx) / l;
          ty[k] = (s * dy) / l;
        }
      }
  }
  return { x: cx - w / 2, y: cy - hh / 2, w, h: hh, nx, ny, d, tx, ty, weight, calm };
}
