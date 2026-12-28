/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The punch cutter: fat roman capitals, rounded tile letters, small print, and how far every point is from an edge.
import { TAU, clamp, picture, rng } from './gl.js';
const poly = (g, ...p) => {
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};
const foot = (g, a, b, x0, x1, up = 1) => {
  const y = (v) => (up ? 100 - v : v);
  g.beginPath();
  g.moveTo(a, y(0));
  g.lineTo(b, y(0));
  g.lineTo(b, y(5));
  g.quadraticCurveTo(x1, y(5), x1, y(16));
  g.lineTo(x0, y(16));
  g.quadraticCurveTo(x0, y(5), a, y(5));
  g.closePath();
  g.fill();
};
const stem = (g, x, w = 25, t = 1, b = 1, e = 8) => {
  g.fillRect(x, 0, w, 100);
  if (t) foot(g, x - e, x + w + e, x, x + w, 0);
  if (b) foot(g, x - e, x + w + e, x, x + w);
};
const bowl = (g, x, y0, y1, xr, th, a = 12) => {
  g.beginPath();
  for (const [d, r] of [
    [0, xr],
    [6, xr - th],
  ]) {
    const s = x + a,
      X = (r - 0.25 * s) / 0.75,
      m = (y1 - y0) * 0.06;
    g.moveTo(x, y0 + d);
    g.lineTo(s, y0 + d);
    g.bezierCurveTo(X, y0 + d + (d ? m : 0), X, y1 - d - (d ? m : 0), s, y1 - d);
    g.lineTo(x, y1 - d);
    g.closePath();
  }
  g.fill('evenodd');
};
const round = (g, cx, rx, ix, cut) => {
  g.save();
  if (cut) {
    g.beginPath();
    g.rect(-10, -10, 140, 140);
    g.rect(cut[0], cut[1], 90, cut[2]);
    g.clip('evenodd');
  }
  g.beginPath();
  g.ellipse(cx, 50, rx, 51.5, 0, 0, TAU);
  g.moveTo(cx + ix + (cut ? 6 : 0), 50);
  g.ellipse(cx + (cut ? 6 : 0), 50, ix, 45.5, 0, 0, TAU);
  g.fill('evenodd');
  g.restore();
};
const beak = (g, x, y, d, up) => {
  const s = up ? -1 : 1;
  poly(
    g,
    [x, y],
    [x, y + s * 32],
    [x - d * 4, y + s * 32],
    [x - d * 9, y + s * 16],
    [x - d * 24, y + s * 4],
    [x - d * 30, y],
  );
};
const serif = (g, a, b, top) => g.fillRect(a, top ? 0 : 95, b - a, 5);
export const CAPS = {
  // cap height 100
  A: [
    104,
    (g) => {
      poly(g, [40, 0], [61, 0], [96, 98], [63, 98]);
      poly(g, [40, 0], [50, 2], [19, 98], [11, 98]);
      g.fillRect(27, 62, 42, 6);
      foot(g, 0, 31, 10, 19);
      foot(g, 53, 105, 63, 95);
    },
  ],
  G: [
    104,
    (g) => {
      round(g, 49, 48, 26, [66, 34, 40]);
      beak(g, 88, 1, 1, 0);
      g.fillRect(84, 0, 5, 36);
      g.fillRect(64, 58, 27, 34);
      poly(g, [54, 55], [101, 55], [101, 60], [91, 66], [64, 66], [54, 60]);
      poly(g, [64, 90], [91, 88], [84, 95], [60, 100], [52, 100.5]);
    },
  ],
  N: [
    112,
    (g) => {
      stem(g, 13, 7, 0, 1, 11);
      serif(g, 0, 42, 1);
      poly(g, [11, 0], [43, 0], [95, 84], [95, 100], [82, 100]);
      stem(g, 88, 7, 1, 0, 13);
    },
  ],
  P: [
    96,
    (g) => {
      stem(g, 8, 28, 0, 1);
      serif(g, 0, 36, 1);
      bowl(g, 34, 0, 57, 95, 30);
    },
  ],
  R: [
    106,
    (g) => {
      stem(g, 8, 28, 0, 1);
      serif(g, 0, 36, 1);
      bowl(g, 34, 0, 53, 91, 29);
      poly(g, [42, 47], [64, 47], [83, 60], [100, 98], [69, 98], [58, 62]);
      foot(g, 60, 108, 69, 99);
    },
  ],
  V: [
    104,
    (g) => {
      poly(g, [8, 2], [41, 2], [66, 80], [58, 100], [45, 100]);
      poly(g, [45, 100], [58, 100], [94, 2], [86, 2]);
      foot(g, 0, 50, 8, 41, 0);
      foot(g, 74, 106, 86, 94, 0);
    },
  ],
  H: [
    110,
    (g) => {
      stem(g, 8);
      stem(g, 76);
      g.fillRect(30, 47, 50, 6);
    },
  ],
  E: [
    92,
    (g) => {
      stem(g, 8, 25, 0, 0);
      serif(g, 0, 84, 1);
      serif(g, 0, 88);
      beak(g, 84, 0, 1, 0);
      beak(g, 89, 100, 1, 1);
      g.fillRect(30, 47, 32, 6);
    },
  ],
  L: [
    88,
    (g) => {
      stem(g, 8, 25, 1, 0);
      serif(g, 0, 80);
      beak(g, 86, 100, 1, 1);
      g.fillRect(82, 66, 4, 34);
    },
  ],
  O: [102, (g) => round(g, 51, 49, 24)],
};
const TRACK = 7,
  SPACE = 40;
export const wide = (s) => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : CAPS[c][0] + TRACK), -TRACK);

// signed distance to the edge in pixels, positive inside. The two passes of Felzenszwalb and Huttenlocher
function pass(f, n, off, step, v, z, q) {
  for (let i = 0; i < n; i++) q[i] = f[off + i * step];
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let i = 1; i < n; i++) {
    let s;
    do {
      const r = v[k];
      s = (q[i] - q[r] + i * i - r * r) / (i - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = i;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  for (let i = 0, k = 0; i < n; i++) {
    while (z[k + 1] < i) k++;
    const r = v[k];
    f[off + i * step] = q[r] + (i - r) * (i - r);
  }
}
export function field(c, per = 1) {
  // canvas -> { w, h, d } with d in units of 1/per pixels, bottom row first
  const w = c.width,
    h = c.height,
    a = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data,
    out = new Float32Array(w * h),
    // A sampled pixel can be replaced by one distance as we read it.
    inn = new Float32Array(a.buffer, a.byteOffset, w * h),
    m = Math.max(w, h),
    v = new Uint16Array(m),
    z = new Float32Array(m + 1),
    q = new Float32Array(m);
  for (let i = 0; i < out.length; i++) {
    const x = a[i * 4 + 3] / 255;
    out[i] = x === 1 ? 0 : x === 0 ? 1e10 : Math.max(0, 0.5 - x) ** 2;
    inn[i] = x === 1 ? 1e10 : x === 0 ? 0 : Math.max(0, x - 0.5) ** 2;
  }
  for (const f of [out, inn]) {
    for (let x = 0; x < w; x++) pass(f, h, x, w, v, z, q);
    for (let y = 0; y < h; y++) pass(f, w, y * w, 1, v, z, q);
  }
  const d = out;
  for (let y = 0; y < h / 2; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        j = (h - 1 - y) * w + x;
      const value = Math.sqrt(inn[i]) - Math.sqrt(out[i]);
      d[i] = (Math.sqrt(inn[j]) - Math.sqrt(out[j])) / per;
      d[j] = value / per;
    }
  return { w, h, d };
}
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = g.strokeStyle = '#fff';
  return [c, g];
};

// the name, in one line or two. Returns its field, its size in page units, and where each letter sits
export function title(lines, width, cap, lead, pad = 60, per = 1.6, old) {
  const kx = lines.map((s) => width / wide(s)),
    hh = cap * lines.length + lead * (lines.length - 1),
    W = width + pad * 2,
    H = hh + pad * 2,
    [c, g] = canvas(W * per, H * per),
    at = [];
  g.scale(per, per);
  lines.forEach((s, l) => {
    let x = pad;
    const y = pad + l * (cap + lead);
    for (const ch of s) {
      if (ch === ' ') {
        x += SPACE * kx[l];
        continue;
      }
      g.save();
      g.translate(x, y);
      g.scale(kx[l], cap / 100);
      CAPS[ch][1](g);
      g.restore();
      const w = CAPS[ch][0] * kx[l];
      at.push({ c: ch, x: x + w / 2 - W / 2, y: H / 2 - y - cap / 2, w });
      x += w + TRACK * kx[l];
    }
  });
  const f = field(c, per);
  return { tex: picture(f.d, { w: f.w, h: f.h, half: true, old }), W, H, at };
}

// the letters for the wheels, in the design's own type, one square each, and a star after the last
export function tiles(letters, font) {
  const N = 128;
  const n = letters.length;
  const [c, g] = canvas(N * (n + 1), N);
  g.font = font(104);
  g.textAlign = 'center';
  const mid = (ch) => {
    const m = g.measureText(ch);
    return N / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  };
  letters.forEach((ch, i) => g.fillText(ch, N * (i + 0.5), mid(ch), N * 0.8));
  g.lineCap = 'round';
  g.lineWidth = 15;
  g.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 6 + TAU / 12;
    const [x, y] = [Math.cos(a) * 31, Math.sin(a) * 31];
    g.moveTo(N * (n + 0.5) - x, N / 2 - y);
    g.lineTo(N * (n + 0.5) + x, N / 2 + y);
  }
  g.stroke();
  const f = field(c, N);
  return picture(f.d, { w: f.w, h: f.h, half: true });
}

// lines of small print, one above the other. Each repeats its words until the row is full
export function print(rows, font) {
  const W = 4096,
    h = 64,
    n = rows.length,
    [c, g] = canvas(W, h * n);
  g.textBaseline = 'middle';
  const len = rows.map((s, i) => {
    g.font = `600 44px ${font}`;
    let one = g.measureText(s + '   ').width,
      k = Math.max(1, Math.round(W / one));
    const sx = W / (one * k);
    g.save();
    g.translate(0, h * (i + 0.53));
    g.scale(sx, 1);
    for (let j = 0; j < k; j++) g.fillText(s, one * j, 0);
    g.restore();
    return W / h;
  });
  const t = picture(c, { wrap: 'REPEAT' });
  return { tex: t, n, long: len[0] };
}

// cotton: r the cloudy thickness of the sheet, g hairs, b fine grain, a coloured hairs (.25 red, .5 blue, .75 green)
export function cotton() {
  const N = 1024,
    R = rng(7),
    [c, g] = canvas(N, N);
  g.lineCap = 'round';
  const hairs = (n, len, a, w) => {
    for (let i = 0; i < n; i++) {
      const x = R() * N,
        y = R() * N,
        t = R() * TAU,
        l = len * (0.4 + R()),
        b = (R() - 0.5) * l;
      g.globalAlpha = a * (0.4 + R() * 0.6);
      g.lineWidth = w * (0.6 + R());
      for (const [ox, oy] of [
        [0, 0],
        [x > N / 2 ? -N : N, 0],
        [0, y > N / 2 ? -N : N],
      ]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(
          x + ox + (Math.cos(t) * l) / 2 - Math.sin(t) * b,
          y + oy + (Math.sin(t) * l) / 2 + Math.cos(t) * b,
          x + ox + Math.cos(t) * l,
          y + oy + Math.sin(t) * l,
        );
        g.stroke();
      }
    }
  };
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);
  hairs(5200, 46, 0.3, 1.3);
  hairs(900, 80, 0.5, 1.7);
  const a = g.getImageData(0, 0, N, N).data;
  const out = new ImageData(N, N),
    o = out.data;
  const cell = (n, s) => {
      const r = rng(s),
        v = Float32Array.from({ length: n * n }, () => r());
      return (x, y) => {
        const X = (x / N) * n,
          Y = (y / N) * n,
          i = X | 0,
          j = Y | 0,
          f = X - i,
          e = Y - j,
          u = f * f * (3 - 2 * f),
          w = e * e * (3 - 2 * e),
          p = (a, b) => v[(b % n) * n + (a % n)];
        return (
          (p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - w) + (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * w
        );
      };
    },
    L = [cell(14, 1), cell(37, 2), cell(83, 3), cell(190, 4)];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4,
        f = L[0](x, y) * 0.3 + L[1](x, y) * 0.32 + L[2](x, y) * 0.24 + L[3](x, y) * 0.14;
      o[i] = clamp((f - 0.5) * 1.9 + 0.5) * 255;
      o[i + 1] = a[i];
      o[i + 2] = R() * 255;
      o[i + 3] = 255;
    }
  c.getContext('2d').putImageData(out, 0, 0);
  return picture(c, { wrap: 'REPEAT' });
}
export function hairs() {
  const N = 1024,
    R = rng(31),
    [c, g] = canvas(N, N);
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);
  g.lineCap = 'round';
  for (let i = 0; i < 120; i++) {
    const x = 40 + R() * 944,
      y = 40 + R() * 944,
      t = R() * TAU,
      l = 22 + R() * 34,
      b = (R() - 0.5) * l;
    g.strokeStyle = ['#f00', '#0f0', '#00f'][i % 3];
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + (Math.cos(t) * l) / 2 - Math.sin(t) * b,
      y + (Math.sin(t) * l) / 2 + Math.cos(t) * b,
      x + Math.cos(t) * l,
      y + Math.sin(t) * l,
    );
    g.stroke();
  }
  return picture(c, { wrap: 'REPEAT' });
}

// a moth, as thickness of paper: white is thin and lets the light through
export function moth() {
  const N = 768,
    [c, g] = canvas(N, N),
    C = N / 2;
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);
  const tone = (v) => `rgb(${v},${v},${v})`,
    half = (f) => {
      for (const s of [1, -1]) {
        g.save();
        g.translate(C, C);
        g.scale((s * N) / 200, N / 200);
        f();
        g.restore();
      }
    };
  const fore = () => {
      g.beginPath();
      g.moveTo(3, -16);
      g.bezierCurveTo(22, -46, 58, -70, 94, -66);
      g.bezierCurveTo(99, -60, 92, -44, 84, -28);
      g.bezierCurveTo(78, -12, 66, 4, 52, 8);
      g.bezierCurveTo(34, 12, 16, 6, 3, 4);
      g.closePath();
    },
    hind = () => {
      g.beginPath();
      g.moveTo(3, 0);
      g.bezierCurveTo(24, 2, 56, 6, 66, 26);
      g.bezierCurveTo(74, 44, 62, 62, 48, 66);
      g.bezierCurveTo(44, 78, 40, 90, 32, 96);
      g.bezierCurveTo(30, 84, 30, 74, 26, 66);
      g.bezierCurveTo(12, 56, 4, 34, 3, 18);
      g.closePath();
    };
  const wing = (path, x, y, r) => {
    g.save();
    path();
    g.clip();
    const q = g.createRadialGradient(0, 0, 4, 0, 0, 104);
    q.addColorStop(0, tone(120));
    q.addColorStop(0.35, tone(196));
    q.addColorStop(0.62, tone(150));
    q.addColorStop(0.86, tone(232));
    q.addColorStop(1, tone(170));
    g.fillStyle = q;
    g.fillRect(-10, -100, 130, 220);
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      const a = -1.15 + i * 0.24;
      g.strokeStyle = 'rgba(40,40,40,.5)';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(3, -4);
      g.quadraticCurveTo(Math.cos(a) * 50, Math.sin(a) * 46 - 3, Math.cos(a) * 110, Math.sin(a) * 112);
      g.stroke();
    }
    for (const [k, w, v] of [
      [78, 5, 80],
      [72, 1.6, 250],
      [46, 3, 96],
      [42, 1.2, 245],
    ]) {
      g.strokeStyle = tone(v);
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = -1.3 + (i / 40) * 2.9,
          R = k + 2.6 * Math.sin(i * 1.6);
        g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R);
      }
      g.stroke();
    }
    for (const [k, v] of [
      [r, 40],
      [r * 0.78, 250],
      [r * 0.55, 60],
      [r * 0.22, 255],
    ]) {
      g.fillStyle = tone(v);
      g.beginPath();
      g.ellipse(x, y, k, k * 0.86, -0.4, 0, TAU);
      g.fill();
    }
    g.restore();
    g.save();
    path();
    g.strokeStyle = tone(255);
    g.lineWidth = 1.3;
    g.stroke();
    g.restore();
  };
  half(() => {
    wing(hind, 42, 32, 9.5);
    wing(fore, 57, -34, 9);
    g.strokeStyle = tone(235);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(2, -30);
    g.quadraticCurveTo(10, -46, 24, -54);
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const u = i / 11,
        x = 2 + 8 * 2 * u * (1 - u) + 22 * u * u,
        y = -30 - 32 * u * (1 - u) - 24 * u * u;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x - 4 * (1 - u), y - 5 * (1 - u) - 1);
      g.lineTo(x, y);
      g.lineTo(x + 5 * (1 - u), y + 3 * (1 - u));
      g.stroke();
    }
  });
  g.save();
  g.translate(C, C);
  g.scale(N / 200, N / 200);
  const B = g.createLinearGradient(0, -30, 0, 50);
  B.addColorStop(0, tone(250));
  B.addColorStop(0.4, tone(190));
  B.addColorStop(1, tone(240));
  g.fillStyle = B;
  g.beginPath();
  g.ellipse(0, -16, 7.5, 15, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(0, 18, 5.4, 27, 0, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(30,30,30,.6)';
  g.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    g.beginPath();
    g.ellipse(0, 2 + i * 5.2, 5, 1.8, 0, 0, Math.PI);
    g.stroke();
  }
  g.restore();
  const [c2, g2] = canvas(N, N);
  if ('filter' in g2) {
    g2.filter = 'blur(1.6px)';
    g2.drawImage(c, 0, 0);
  } else {
    // On Safari a smaller proof, enlarged again with smooth edges, softens the watermark.
    const size = Math.ceil(N / 4);
    const [proof, ink] = canvas(size, size);
    ink.imageSmoothingQuality = 'high';
    ink.drawImage(c, 0, 0, size, size);
    g2.imageSmoothingEnabled = true;
    g2.drawImage(proof, 0, 0, N, N);
  }
  return picture(c2);
}
// how a sheet buckles when it is screwed up: r height, g and b slope, a the sharp edges
export function crumple() {
  const N = 512,
    R = rng(23),
    f = Array.from({ length: 13 }, (_, i) => {
      const a = R() * TAU,
        q = 1.1 + i * 0.62;
      return [Math.cos(a) * q, Math.sin(a) * q, R() * 2, 1 / Math.pow(q, 0.82), 0.1 + R() * 0.25];
    }),
    h = new Float32Array(N * N),
    e = new Float32Array(N * N);
  let lo = 1e9,
    hi = -1e9;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let X = x / N,
        Y = y / N,
        s = 0,
        k = 0;
      for (const [a, b, c, w, j] of f) {
        const p = a * X + b * Y + c,
          t = Math.abs(p - Math.floor(p) - 0.5) * 2;
        s += (t - 0.5) * w;
        const d = Math.min(t, 1 - t) / Math.hypot(a, b);
        k = Math.max(k, Math.exp(-d * d * 26000) * Math.min(1, w * 1.6));
        X += (t - 0.5) * b * 0.045 * j * 3;
        Y -= (t - 0.5) * a * 0.045 * j * 3;
      }
      const i = y * N + x;
      h[i] = s;
      e[i] = k;
      lo = Math.min(lo, s);
      hi = Math.max(hi, s);
    }
  const o = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x,
        g = (a, b) => (h[b * N + a] - h[i]) * 9;
      o[i * 4] = ((h[i] - lo) / (hi - lo)) * 255;
      o[i * 4 + 1] = clamp(0.5 + g(Math.min(N - 1, x + 1), y)) * 255;
      o[i * 4 + 2] = clamp(0.5 + g(x, Math.min(N - 1, y + 1))) * 255;
      o[i * 4 + 3] = e[i] * 255;
    }
  return { data: o, N };
}
