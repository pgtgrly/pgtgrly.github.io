// Sunlight through a sheet of glass. The glass is solved, not faked: for each picture the browser finds a surface whose
// ripples bend parallel light so that it lands as that picture on the wall. The same surface is then traced forward,
// triangle by triangle, and the brightness of the wall is how much each patch of light got squeezed.

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (self.document && (!innerWidth || !innerHeight)) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

/* ---------- 1. Grinding the glass ----------
   Light leaving cell x lands at x + d * grad(psi). At d = 1 the density there must equal the target g, which makes
   u = |x|^2/2 + psi a solution of the Monge-Ampere equation det(D2u) = 1 / g(grad u). It is solved as a run of Poisson problems. */
const tables = {};
function table(n) {
  if (tables[n]) return tables[n];
  const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n), wc = new Float64Array(n), ws = new Float64Array(n);
  for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
  for (let i = 0, j = 0; i < n; i++) { rev[i] = j; let b = n >> 1; while (b && j & b) { j ^= b; b >>= 1; } j |= b; }
  for (let i = 0; i < n; i++) { wc[i] = Math.cos(Math.PI * i / (2 * n)); ws[i] = -Math.sin(Math.PI * i / (2 * n)); }
  return tables[n] = { cos, sin, rev, wc, ws, a: new Float64Array(n), b: new Float64Array(n) };
}
function fft(re, im, n, dir) {
  const { cos, sin, rev } = table(n);
  for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, step = n / len;
    for (let i = 0; i < n; i += len) for (let j = 0, k = 0; j < h; j++, k += step) {
      const c = cos[k], s = -dir * sin[k], p = i + j, q = p + h, xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c;
      re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi;
    }
  }
}
// Cosine transform of two real lines at once, one in re and one in im. Cosines, so the edges of the pane stay straight.
function dct(re, im, n) {
  const { a, b, wc, ws } = table(n);
  for (let i = 0; i < n / 2; i++) { a[i] = re[2 * i]; b[i] = im[2 * i]; a[n - 1 - i] = re[2 * i + 1]; b[n - 1 - i] = im[2 * i + 1]; }
  fft(a, b, n, 1);
  for (let k = 0; k < n; k++) { const m = (n - k) % n, c = wc[k], s = ws[k];
    re[k] = .5 * (c * a[k] - s * b[k] + c * a[m] + s * b[m]); im[k] = .5 * (c * b[k] + s * a[k] + c * b[m] - s * a[m]); }
}
function idct(re, im, n) {
  const { a, b, wc, ws } = table(n);
  for (let k = 0; k < n; k++) { const m = n - k, xr = re[k] + (k ? im[m] : 0), xi = im[k] - (k ? re[m] : 0), c = wc[k], s = -ws[k];
    a[k] = c * xr - s * xi; b[k] = c * xi + s * xr; }
  fft(a, b, n, -1);
  for (let i = 0; i < n / 2; i++) { re[2 * i] = a[i] / n; im[2 * i] = b[i] / n; re[2 * i + 1] = a[n - 1 - i] / n; im[2 * i + 1] = b[n - 1 - i] / n; }
}
function grid2(f, W, H, line) {
  const r = new Float64Array(Math.max(W, H)), q = new Float64Array(Math.max(W, H));
  for (let y = 0; y < H; y += 2) { const o = y * W; for (let x = 0; x < W; x++) { r[x] = f[o + x]; q[x] = f[o + W + x]; } line(r, q, W); for (let x = 0; x < W; x++) { f[o + x] = r[x]; f[o + W + x] = q[x]; } }
  for (let x = 0; x < W; x += 2) { for (let y = 0; y < H; y++) { r[y] = f[y * W + x]; q[y] = f[y * W + x + 1]; } line(r, q, H); for (let y = 0; y < H; y++) { f[y * W + x] = r[y]; f[y * W + x + 1] = q[y]; } }
}
function refine(g, W, H, psi, rounds, each) {
  const rhs = new Float64Array(W * H), lx = new Float64Array(W), ly = new Float64Array(H);
  for (let i = 0; i < W; i++) lx[i] = 2 * Math.cos(Math.PI * i / W) - 2; for (let i = 0; i < H; i++) ly[i] = 2 * Math.cos(Math.PI * i / H) - 2;
  for (let r = 0; r < rounds; r++) {
    let sum = 0;
    for (let y = 0; y < H; y++) { const o = y * W, u = (y ? y - 1 : 0) * W, d = (y < H - 1 ? y + 1 : y) * W;
      for (let x = 0; x < W; x++) { const l = x ? x - 1 : 0, e = x < W - 1 ? x + 1 : x, c = psi[o + x];
        const xx = 1 + psi[o + l] + psi[o + e] - 2 * c, yy = 1 + psi[u + x] + psi[d + x] - 2 * c, xy = .25 * (psi[d + e] + psi[u + l] - psi[d + l] - psi[u + e]);
        let tx = x + .5 * (psi[o + e] - psi[o + l]), ty = y + .5 * (psi[d + x] - psi[u + x]);
        tx = tx < 0 ? 0 : tx > W - 1.001 ? W - 1.001 : tx; ty = ty < 0 ? 0 : ty > H - 1.001 ? H - 1.001 : ty;
        const ix = tx | 0, iy = ty | 0, fx = tx - ix, fy = ty - iy, k = iy * W + ix, t = (g[k] * (1 - fx) + g[k + 1] * fx) * (1 - fy) + (g[k + W] * (1 - fx) + g[k + W + 1] * fx) * fy;
        sum += rhs[o + x] = Math.sqrt(xx * xx + yy * yy + 2 * xy * xy + 2 / t);
      } }
    sum /= W * H; for (let i = 0; i < rhs.length; i++) rhs[i] -= sum;
    grid2(rhs, W, H, dct);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = lx[x] + ly[y]; rhs[y * W + x] = k ? rhs[y * W + x] / k : 0; }
    grid2(rhs, W, H, idct);
    for (let i = 0; i < psi.length; i++) psi[i] += .6 * (rhs[i] - psi[i]); each && each(r); // a full step can ring on closed shapes
  }
}
// Coarse glass first: big ripples settle in a few dozen rounds on a small grid, and each finer grid only adds detail.
function grind(target, W, H, show) {
  const levels = [target]; for (let w = W, h = H; levels.length < 4; w /= 2, h /= 2) { const g = levels[0], o = new Float64Array(w * h / 4);
    for (let y = 0; y < h / 2; y++) for (let x = 0; x < w / 2; x++) o[y * w / 2 + x] = .25 * (g[2 * y * w + 2 * x] + g[2 * y * w + 2 * x + 1] + g[(2 * y + 1) * w + 2 * x] + g[(2 * y + 1) * w + 2 * x + 1]); levels.unshift(o); }
  let w = W / 8, h = H / 8, psi = new Float64Array(w * h);
  levels.forEach((g, i) => { if (i) { psi = finer(psi, w, h); w *= 2; h *= 2; } const every = [8, 14, 14, 12][i];
    refine(g, w, h, psi, [200, 140, 70, 24][i], show && (r => { if (r % every === every - 1) { let p = psi, a = w, b = h; while (a < W) { p = finer(p, a, b); a *= 2; b *= 2; } show(slopes(p, W, H)); } })); });
  return psi;
}
function finer(p, w, h) { const W = 2 * w, H = 2 * h, o = new Float64Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.min(Math.max((x - .5) / 2, 0), w - 1.001), b = Math.min(Math.max((y - .5) / 2, 0), h - 1.001), i = a | 0, j = b | 0, s = a - i, t = b - j, k = j * w + i;
    o[y * W + x] = 4 * ((p[k] * (1 - s) + p[k + 1] * s) * (1 - t) + (p[k + w] * (1 - s) + p[k + w + 1] * s) * t); } return o; }
function slopes(psi, W, H) {
  const g = new Float32Array(W * H * 2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W, k = 2 * (o + x);
    g[k] = .5 * (psi[o + Math.min(x + 1, W - 1)] - psi[o + Math.max(x - 1, 0)]); g[k + 1] = .5 * (psi[Math.min(y + 1, H - 1) * W + x] - psi[Math.max(y - 1, 0) * W + x]); }
  return g;
}

/* ---------- 2. Lettering and emblems: centre lines only; the light gives them their width ---------- */
const O = 'M6.8 6.6A3.4 3.4 0 1 1 0 6.6A3.4 3.4 0 1 1 6.8 6.6', B = 'M10 5A5 5 0 1 1 0 5A5 5 0 1 1 10 5';
const GLYPHS = {
  a: [6.8, O + 'M6.8 3.2V10'], b: [6.8, O + 'M0 0V10'], c: [5.8, 'M5.8 4.2A3.4 3.4 0 1 0 5.8 9'], d: [6.8, O + 'M6.8 0V10'], e: [6.8, 'M0 6.6H6.8A3.4 3.4 0 1 0 5.6 9.2'], f: [4, 'M4.4 .3Q1.6 -.6 1.6 2.8V10M0 3.4H4'],
  g: [6.8, O + 'M6.8 3.2V10.2A3.2 3.2 0 0 1 .9 11.9'], h: [6, 'M0 0V10M0 6.2A3 3 0 0 1 6 6.2V10'], i: [0, 'M0 3.2V10M0 .3V.4'], j: [1.6, 'M1.6 3.2V11A2 2 0 0 1 -.4 13M1.6 .3V.4'], k: [5.6, 'M0 0V10M5.2 3.2L0 7.6M2 6L5.6 10'], l: [0, 'M0 0V10'],
  m: [10.4, 'M0 3.2V10M0 5.8A2.6 2.6 0 0 1 5.2 5.8V10M5.2 5.8A2.6 2.6 0 0 1 10.4 5.8V10'], n: [6, 'M0 3.2V10M0 6.2A3 3 0 0 1 6 6.2V10'], o: [6.8, O], p: [6.8, O + 'M0 3.2V13.2'], q: [6.8, O + 'M6.8 3.2V13.2'], r: [3.7, 'M0 3.2V10M0 6.4A3.2 3.2 0 0 1 3.9 3.4'],
  s: [5.4, 'M5 4.3C4 2.8 .4 2.8 .4 5C.4 7.2 5.4 6 5.4 8.2C5.4 10.5 1 10.5 0 8.8'], t: [4.2, 'M1.6 .8V8A2 2 0 0 0 4.4 9.7M0 3.4H4.2'], u: [6, 'M0 3.2V7A3 3 0 0 0 6 7V3.2M6 3.2V10'], v: [6.2, 'M0 3.2L3.1 10L6.2 3.2'], w: [9.6, 'M0 3.2L2.4 10L4.8 3.6L7.2 10L9.6 3.2'],
  x: [5.6, 'M0 3.2L5.6 10M5.6 3.2L0 10'], y: [6.2, 'M0 3.2L3.1 10M6.2 3.2L2 13'], z: [5.6, 'M0 3.2H5.4L0 10H5.6'],
  A: [7.8, 'M0 10L3.9 0L7.8 10M1.3 6.8H6.5'], B: [6.1, 'M0 0V10H3.4A2.7 2.7 0 0 0 3.4 4.6H0M0 0H3A2.3 2.3 0 0 1 3 4.6'], C: [8.6, 'M8.6 1.5A5 5 0 1 0 8.6 8.5'], D: [7.6, 'M0 0V10H2.6A5 5 0 0 0 2.6 0Z'], E: [5.4, 'M5.4 0H0V10H5.4M0 4.8H4.6'], F: [5.2, 'M5.2 0H0V10M0 4.8H4.4'],
  G: [10, 'M8.6 1.5A5 5 0 1 0 9.98 5.4H6'], H: [7, 'M0 0V10M7 0V10M0 4.8H7'], I: [0, 'M0 0V10'], J: [4.4, 'M4.4 0V7.2A2.6 2.6 0 0 1 0 8.9'], K: [6.8, 'M0 0V10M6.4 0L0 6.2M2.2 4.2L6.8 10'], L: [5, 'M0 0V10H5'], M: [8.8, 'M0 10V0L4.4 6.6L8.8 0V10'], N: [7, 'M0 10V0L7 10V0'], O: [10, B],
  P: [6.1, 'M0 10V0H3.2A2.9 2.9 0 0 1 3.2 5.8H0'], Q: [10, B + 'M6.4 6.8L9.4 10.2'], R: [6.4, 'M0 10V0H3.2A2.9 2.9 0 0 1 3.2 5.8H0M3 5.8L6.4 10'], S: [6.4, 'M6 1.6C4.8 -.4 .5 -.5 .5 2.5C.5 5.6 6.4 4.4 6.4 7.5C6.4 10.7 1 10.7 0 8.3'], T: [7.4, 'M0 0H7.4M3.7 0V10'], U: [7, 'M0 0V6.6A3.5 3.5 0 0 0 7 6.6V0'],
  V: [7.8, 'M0 0L3.9 10L7.8 0'], W: [12, 'M0 0L3 10L6 1.6L9 10L12 0'], X: [6.6, 'M0 0L6.6 10M6.6 0L0 10'], Y: [7.2, 'M0 0L3.6 5V10M7.2 0L3.6 5'], Z: [6.8, 'M0 0H6.6L0 10H6.8'],
  0: [6.4, 'M3.2 0A3.2 5 0 1 0 3.2 10A3.2 5 0 1 0 3.2 0'], 1: [2.4, 'M0 1.8L2.4 0V10'], 2: [6.2, 'M.2 2.4C.6 -.8 6 -.8 6 2.7C6 5 2.6 7 0 10H6.2'], 3: [6.1, 'M.3 1.4C2 -.8 5.6 -.2 5.6 2.4C5.6 4.6 3.6 4.8 2.4 4.8C4 4.8 6.1 5.2 6.1 7.3C6.1 10.6 1.4 10.8 0 8.6'], 4: [6.4, 'M4.6 10V0L0 7H6.4'],
  5: [6.2, 'M5.6 0H1L.6 4.4C2.4 3.2 6.2 3.6 6.2 6.8C6.2 10.4 1.4 10.8 0 8.6'], 6: [6.3, 'M5 .2C1.6 1.2 .1 4 .1 6.9A3.1 3.1 0 1 0 .3 5.8'], 7: [6, 'M0 0H6L2 10'], 8: [6, 'M3 4.6A2.4 2.3 0 1 1 3.1 4.6A2.9 2.7 0 1 1 3 4.6'], 9: [6.3, 'M1.3 9.8C4.7 8.8 6.2 6 6.2 3.1A3.1 3.1 0 1 0 6 4.2'],
  '.': [0, 'M0 9.9V10'], ',': [.5, 'M.5 9.8L0 11.4'], ':': [0, 'M0 4.6V4.7M0 9.9V10'], ';': [.5, 'M.5 4.6V4.7M.5 9.8L0 11.4'], '!': [0, 'M0 0V6.4M0 9.9V10'], '?': [5, 'M0 2.2C.4 -.8 5 -.7 5 2.4C5 4.4 2.5 4.6 2.5 6.6M2.5 9.9V10'], '-': [3, 'M0 6.4H3'], '–': [5, 'M0 6.4H5'], '’': [0, 'M0 0L-.4 2'], "'": [0, 'M0 0V2'],
  '&': [7.6, 'M7.6 10L1.8 3.2C.4 1 2-.2 3.2-.2C4.8-.2 5.6 2 3.8 3.4L1.8 4.9C-1.4 7.4 .6 10 3 10C5.4 10 7 8 7.2 5.6'], '(': [2, 'M2 -.6C-.6 2.6 -.6 7.6 2 11'], ')': [2, 'M0 -.6C2.6 2.6 2.6 7.6 0 11'], '/': [4, 'M4 -.6L0 11'], '+': [5, 'M0 6H5M2.5 3.5V8.5'], '#': [6, 'M2 1L1 10M5 1L4 10M0 3.8H6M0 7H6'], '*': [4, 'M2 0V4M.2 1L3.8 3M3.8 1L.2 3'], ' ': [2.4, '']
};
const lit = s => [...s].every(c => GLYPHS[c]);
// Emblems sit in a 20 by 20 box.
const EMBLEMS = {
  magnet: ['M3.4 8.6V7A6.6 6.6 0 0 1 16.6 7V8.6', 3, 'M3.4 11.1V11.4M16.6 11.1V11.4', 3, 'M7.4 9.6Q10 12.6 12.6 9.6M7 12.4Q10 16 13 12.4', .6, 'M1.6 19V19.6M5.8 18V18.6M10 19.2V19.8M14.2 18V18.6M18.4 19V19.6', 1.7, 'M1.6 16.5V16.6M5.8 15.5V15.6M10 16.7V16.8M14.2 15.5V15.6M18.4 16.5V16.6', 1.7],
  sand: ['M1.6 1.4H4L9 7.6V9.4M18.4 1.4H16L11 7.6V9.4', 1.1, 'M7.4 2.2V2.3M10 1.4V1.5M12.6 2.4V2.5M8.8 4.2V4.3M11.3 4.4V4.5M10 6.4V6.5M10 9V9.1M9.8 11.2V11.3M10.2 13.2V13.3', 1.15, 'M10 15.4V15.5M8 16.6V16.7M12 16.6V16.7M6 17.8V17.9M10 17.6V17.7M14 17.8V17.9M4 19.2V19.3M8 19V19.1M12 19V19.1M16 19.2V19.3M1.8 20V20.1M18.2 20V20.1', 1.7],
  orbit: ['M11.7 10A1.7 1.7 0 1 1 8.3 10A1.7 1.7 0 1 1 11.7 10', 3.6, 'M4.9 9.4C1.6 11.8 -.2 14.2 .5 15.4C1.6 17.2 7.2 15.4 12.4 12.2C17.4 9 20.6 5.6 19.6 4C18.8 2.8 15.8 3.4 12.4 5', .95, 'M3 4.6A9.4 9.4 0 0 1 10.6 .8M17.4 15.6A9.4 9.4 0 0 1 9.4 19.4', .7, 'M16.9 8.1V8.2', 2.2],
  word: ['M1.4 6.6H12.6V17.6H1.4Z', 1.1, 'M4 14.8L7 9.2L10 14.8M5.2 12.8H8.8', 1.1, 'M6 3.4A6.6 6.6 0 0 1 18.4 8.2V11.4M15.8 9.2L18.4 12L21 9.2', 1.1],
  talk: ['M10 1.4V6.6', 3.4, 'M5.4 5.6A4.6 4.6 0 0 0 14.6 5.6M10 10.4V13.4', 1, 'M2 18.4V18.5M6 18.4V18.5M10 18.4V18.5M14 18.4V18.5M18 18.4V18.5', 2, 'M17.4 2.4A7 7 0 0 1 17.4 9M2.6 2.4A7 7 0 0 0 2.6 9', .7],
  page: ['M3 1H13L17 5V19H3Z', 1.1, 'M6.2 7.4H13.8M6.2 11H13.8M6.2 14.6H11', 1.1, 'M12.8 1.4V5.2H16.6', .8]
};
const GAP = 2.75, FAT = 1.7;
function setLine(s) { let x = 0; const out = []; for (const c of s) { const [w, d] = GLYPHS[c] || GLYPHS[' ']; out.push([x, d]); x += w + GAP; } return { w: x - GAP, out }; }
function wrap(text, n) { const L = ['']; for (const w of text.split(/\s+/)) { const l = L[L.length - 1]; if (l && (l + ' ' + w).length > n) L.push(w); else L[L.length - 1] = l ? l + ' ' + w : w; } return L; }
// Draw the picture we want on the wall, blur it by about a cell, and share out one pane's worth of light.
function picture(lines, emblem, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
  const tall = W <= H, pad = W * .075; let bx = pad, by = H * .1, bw = W - 2 * pad, bh = H * .8;
  if (emblem) { const e = EMBLEMS[emblem], s = tall ? H * .47 : H * .74, k = s / 20; x.save(); x.translate(tall ? (W - s) / 2 : pad, tall ? H * .07 : (H - s) / 2); x.scale(k, k);
    for (let i = 0; i < e.length; i += 2) { x.lineWidth = e[i + 1]; x.stroke(new Path2D(e[i])); } x.restore();
    if (tall) { by = H * .6; bh = H * .32; } else { bx = pad + s * 1.2; bw = W - bx - pad * .9; bh = H * .62; by = H * .19; } }
  const set = lines.map(setLine), lead = lines.length > 2 ? 14.6 : 15.4, tail = /[gjpqy,;]/.test(lines[lines.length - 1]) ? 3 : 0, wide = Math.max(...set.map(s => s.w)) + FAT, high = lead * (lines.length - 1) + 10 + tail + FAT;
  const k = Math.min(bw / wide, bh / high); let y = by + (bh - high * k) / 2 + FAT * k / 2; const left = emblem && !tall ? bx : bx + (bw - wide * k) / 2;
  set.forEach((s, i) => { const mid = emblem && !tall || lines.length > 2 ? 0 : tall && emblem ? (wide - FAT - s.w) / 2 : i ? wide - FAT - s.w : 0;
    for (const [gx, d] of s.out) { x.save(); x.translate(left + (gx + mid + FAT / 2) * k, y + i * lead * k); x.scale(k, k); x.lineWidth = lines.length > 2 ? 1.6 : FAT; x.stroke(new Path2D(d)); x.restore(); } });
  const px = x.getImageData(0, 0, W, H).data, a = new Float32Array(W * H), b = new Float32Array(W * H); for (let i = 0; i < a.length; i++) a[i] = px[4 * i] / 255;
  for (let r = 0; r < 2; r++) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) b[j * W + i] = .25 * a[j * W + Math.max(i - 1, 0)] + .5 * a[j * W + i] + .25 * a[j * W + Math.min(i + 1, W - 1)];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) a[j * W + i] = .25 * b[Math.max(j - 1, 0) * W + i] + .5 * b[j * W + i] + .25 * b[Math.min(j + 1, H - 1) * W + i]; }
  let m = 0; for (const v of a) m += v; m /= a.length; // Light has to come from somewhere. Past about 20 to 1 the glass would need creases, so small pictures keep a brighter ground.
  const lit = (1 - m) / Math.max(m, .004), floor = Math.max(.2, (1 + lit) / (20 + lit)), gain = (1 - floor) / Math.max(m, .004); for (let i = 0; i < a.length; i++) a[i] = floor + gain * a[i];
  return a;
}

const mulberry = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- 3. The same file is its own worker ---------- */
if (typeof document === 'undefined') {
  onmessage = ({ data: { id, target, W, H, show } }) => {
    const psi = grind(target, W, H, show ? g => postMessage({ id, g }, [g.buffer]) : null), g = slopes(psi, W, H), p = Float32Array.from(psi);
    postMessage({ id, g, psi: p, done: true }, [g.buffer, p.buffer]);
  };
} else start();

/* ---------- 4. The wall ---------- */
function start() {
  const root = document.documentElement, q = new URLSearchParams(location.search), still = q.has('still'), calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.createElement('canvas'); stage.className = 'wall'; stage.setAttribute('aria-hidden', 'true');
  const gl = stage.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  const panes = [...document.querySelectorAll('[data-light]')].map(el => ({ el, spot: el.querySelector('.spot') || el, lines: el.dataset.light.split('|'), emblem: el.dataset.emblem }));
  root.classList.remove('sun');
  if (!panes.length || panes.some(p => !lit(p.lines.join('')))) return;
  const narrow = matchMedia('(max-width: 46rem)');
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return plain(panes, narrow.matches);
  document.body.prepend(stage); root.classList.add('sun');
  const debug = window.__caustic = { ready: false, solved: 0 };

  const compile = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  // Each corner of the mesh is one ray. Red bends least and blue most, so the picture is thrown three times.
  const rays = compile(`uniform sampler2D A,B;uniform ivec2 N;uniform int stride,cols;uniform float mixed,far;uniform vec2 tilt,at,res;uniform mat2 M;out vec2 o;flat out vec3 tint;
void main(){ivec2 c=min(ivec2(gl_VertexID%cols,gl_VertexID/cols)*stride,N-1);vec2 p=vec2(c)+.5,g=mix(texelFetch(A,c,0).xy,texelFetch(B,c,0).xy,mixed);float hue=float(gl_InstanceID)-1.;
float d=far*(1.+hue*.028)*(1.+dot(tilt,p/vec2(N)-.5));vec2 q=(p+d*g)/float(N.x)-vec2(.5,.5*float(N.y)/float(N.x));o=p;tint=vec3(gl_InstanceID==0,gl_InstanceID==1,gl_InstanceID==2);
vec2 s=(at+M*q)/res*2.-1.;gl_Position=vec4(s.x,-s.y,0,1);}`,
  `in vec2 o;flat in vec3 tint;uniform float cell;out vec4 c;void main(){vec2 a=dFdx(o),b=dFdy(o);c=vec4(tint*min(abs(a.x*b.y-a.y*b.x)*cell,60.),1);}`);
  const wall = compile(`out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0,1);}`,
  `in vec2 v;uniform sampler2D L,P;uniform vec2 res;uniform float scroll,dpr;out vec4 c;
vec3 enc(vec3 x){return mix(1.055*pow(x,vec3(1./2.4))-.055,x*12.92,lessThan(x,vec3(.0031308)));}
void main(){vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dpr+vec2(0,scroll);vec4 a=texture(P,px/620.),b=texture(P,px.yx/233.+.37);float blot=a.r+.5*b.r-.75;vec2 n=(a.gb-.5)*.9+(b.gb-.5)*.6;
vec3 l=texture(L,v).rgb,glow=textureLod(L,v,3.).rgb*.5+textureLod(L,v,5.).rgb*.35+textureLod(L,v,6.6).rgb*.3;
float rake=1.+dot(n,vec2(.75,.95)),soft=1.+dot(n,vec2(-.18,.3));
vec3 shade=vec3(.345,.008,.082)*(1.+blot*.2)*soft,sun=vec3(.80,.27,.10);
vec3 x=shade+sun*(1.+blot*.1)*rake*(l*.86+glow*.16)*vec3(1.06,1.,.94);
x=mix(x,1.-exp(-(x-.45)*1.7)*.55,step(.45,x));c=vec4(enc(clamp(x,0.,1.)),1);}`);

  // Plaster, mixed once: broad blotches and the slope of a trowelled surface, tiling at the edges.
  { const n = 512, r = mulberry(7), h = new Float32Array(n * n);
    for (const [f, amp] of [[3, .5], [7, .3], [15, .22], [37, .12], [90, .07], [180, .05]]) { const g = Float32Array.from({ length: f * f }, r);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x / n * f, b = y / n * f, i = a | 0, j = b | 0; let s = a - i, t = b - j; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t); const i2 = (i + 1) % f, j2 = (j + 1) % f; h[y * n + x] += amp * ((g[j * f + i] * (1 - s) + g[j * f + i2] * s) * (1 - t) + (g[j2 * f + i] * (1 - s) + g[j2 * f + i2] * s) * t); } }
    const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, sx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], sy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; d[4 * k] = h[k] / 1.26 * 255; d[4 * k + 1] = 127.5 + Math.max(-1, Math.min(1, sx * 7)) * 127; d[4 * k + 2] = 127.5 + Math.max(-1, Math.min(1, sy * 7)) * 127; d[4 * k + 3] = 255; }
    var plaster = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, plaster); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }

  let W, H, cols, count, stride = 1, coarse = false, res = [0, 0], dpr = 1, light, fbo; const mesh = gl.createBuffer(), flat = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, flat); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, 1, 1, 0, gl.RG, gl.FLOAT, new Float32Array(2));
  const near = t => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; }; near();
  function weave() { cols = Math.floor((W - 1) / stride) + 1 + ((W - 1) % stride ? 1 : 0); const rows = Math.floor((H - 1) / stride) + 1 + ((H - 1) % stride ? 1 : 0), ix = new Uint32Array((cols - 1) * (rows - 1) * 6); let k = 0;
    const S = 12; for (let from = 0; from < cols - 1; from += S) for (let y = 0; y < rows - 1; y++) for (let x = from; x < Math.min(from + S, cols - 1); x++) { const a = y * cols + x; /* in narrow strips, so a corner is still at hand when the next row needs it */ ix[k++] = a; ix[k++] = a + 1; ix[k++] = a + cols; ix[k++] = a + 1; ix[k++] = a + cols + 1; ix[k++] = a + cols; }
    count = k; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); }
  function pour(pane, g) { pane.g = g; pane.tex ||= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, pane.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, W, H, 0, gl.RG, gl.FLOAT, g); near(); awake(); }

  // One pane is ground at a time, nearest to the reader first.
  let worker = null, busy = null; try { worker = new Worker(import.meta.url, { type: 'module' }); worker.onmessage = e => arrive(e.data); worker.onerror = () => { worker = null; busy = null; next(); }; } catch {}
  let turn = 0;
  function arrive({ id, g, psi, done }) { const pane = busy; if (!pane || id !== turn) return; pour(pane, g); if (!done) return; pane.psi = psi; pane.dirty = false; busy = null; debug.solved++; pane.made?.(); next(); }
  function next() { if (busy) return; const wait = panes.filter(p => p.dirty).sort((a, b) => Math.abs(panes.indexOf(a) - where) - Math.abs(panes.indexOf(b) - where)); if (!wait.length) { debug.ready = true; debug.stl = () => stl(panes[0].psi, W, H).byteLength; return; }
    const pane = busy = wait[0], target = picture(pane.lines, pane.emblem, W, H), id = ++turn, show = !still && (pane.live || pane === panes[0]);
    if (worker) worker.postMessage({ id, target, W, H, show }, [target.buffer]); else setTimeout(() => { const psi = grind(target, W, H); arrive({ id, g: slopes(psi, W, H), psi, done: true }); }, 30); }
  function shape() { const tall = narrow.matches; W = tall && panes.length > 1 ? 256 : 512; H = tall ? W : 256; for (const p of panes) { p.dirty = true; p.g = null; p.tex && gl.deleteTexture(p.tex); p.tex = null; } busy = null; turn++; weave(); next(); }

  let boxes = [], pageH = 0;
  function measure() { const y = scrollY; boxes = panes.map(p => { const s = p.el.getBoundingClientRect(), r = p.spot.getBoundingClientRect(); return { top: s.top + y, h: s.height, w: r.width, sh: r.height, x: r.left + r.width / 2, stick: getComputedStyle(p.spot).position === 'sticky' ? parseFloat(getComputedStyle(p.spot).top) || 0 : null, spotTop: getComputedStyle(p.spot).position === 'sticky' ? parseFloat(getComputedStyle(p.spot).marginTop) || 0 : r.top - s.top }; }); pageH = root.scrollHeight;
    const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, narrow.matches ? 2 : 1.6) * (coarse ? .8 : 1); const a = Math.round(w * dpr), b = Math.round(h * dpr);
    if (a !== res[0] || b !== res[1]) { res = [stage.width = a, stage.height = b]; light && gl.deleteTexture(light); light = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, light); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(a, b))) + 1, gl.RGBA16F, a, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      fbo ||= gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, light, 0); } awake(); }

  // Where each pane's light would land for this scroll position: the spot, following the page or stuck in the window.
  function spotAt(b, y) { let top = b.top + b.spotTop - y; if (b.stick !== null) top = Math.max(top, Math.min(b.stick, b.top + b.h - y - b.sh)); return [b.x, top + b.sh / 2, b.w]; }
  const ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let where = 0, dist = calm || scrollY > 200 ? 1 : 2.1, begun = 0, want = 1, lean = [0, 0], aim = [0, 0], last = 0, slow = 0, frames = 0, settled = false, idle = 0, running = false, shown = null;
  function place() { // which two panes, and how far between them
    const y = scrollY, vh = innerHeight; for (let i = 0; i < boxes.length - 1; i++) { const edge = boxes[i + 1].top - y, a = vh * (narrow.matches ? .5 : .86), b = vh * (narrow.matches ? .12 : .3); if (edge > a) return [i, 0]; if (edge > b) return [i, (a - edge) / (a - b)]; } return [boxes.length - 1, 0]; }
  function frame(now) {
    running = false; if (document.hidden) return; if (settled && now - last < 30) return awake(); /* only swaying: half the pictures will do */ const gap = now - last, dt = Math.min(gap, 100); if (last && gap < 1500 && frames++ > 6) { slow = slow * .95 + dt * .05; if (slow > 30 && !coarse && !still) { coarse = true; if (W > 256) stride = 2; /* the small glass needs every ray */ slow = 12; weave(); measure(); } } last = now;
    const [i, raw] = place(), f = calm ? Math.round(raw) : ease(raw), k = still ? 1 : 1 - Math.exp(-dt / 140); where = i + raw;
    begun ||= now; dist += (want - dist) * (calm ? 1 : now - begun < 3200 ? k * .22 : k); lean[0] += (aim[0] - lean[0]) * k; lean[1] += (aim[1] - lean[1]) * k;
    const t = now / 1000, sway = calm ? 0 : Math.sin(t * .7) * .022 + Math.sin(t * 1.13 + 1) * .014, between = calm ? 0 : Math.sin(Math.PI * raw), far = Math.max(0, (dist * 1.07 + sway) * (1 + between * 1.35));
    const y = scrollY, a = boxes[i], b = boxes[i + 1] || a, p = spotAt(a, y), r = spotAt(b, y), cx = p[0] + (r[0] - p[0]) * f, cy = p[1] + (r[1] - p[1]) * f, w = (p[2] + (r[2] - p[2]) * f) * .93 * dpr;
    const A = panes[i], Bp = panes[i + 1] || A, tx = (calm ? 0 : lean[0] + Math.sin(t * .43) * .05), ty = (calm ? 0 : lean[1] + Math.cos(t * .37) * .05), rot = -.035 + tx * .03, sh = narrow.matches ? -.05 : -.1;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, res[0], res[1]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const u = rays.u, cast = (A, B, f, far, cx, cy, w) => {
      if (!(A.tex || B.tex) && still) return; gl.useProgram(rays.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex || flat); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.tex || flat); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1);
      gl.uniform2i(u.N, W, H); gl.uniform1i(u.stride, stride); gl.uniform1i(u.cols, cols); gl.uniform1f(u.mixed, f); gl.uniform1f(u.far, far); gl.uniform2f(u.tilt, tx * .8, ty * .7); gl.uniform2f(u.at, cx * dpr + tx * 26 * dpr, cy * dpr + ty * 20 * dpr); gl.uniform2f(u.res, res[0], res[1]);
      gl.uniformMatrix2fv(u.M, false, [w * Math.cos(rot), w * Math.sin(rot), w * (sh * Math.cos(rot) - Math.sin(rot)), w * (sh * Math.sin(rot) + Math.cos(rot))]); gl.uniform1f(u.cell, (w / W) ** 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh); gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0, 3); };
    // On a phone every picture keeps its own place and comes into focus as it rises. On a wide window one light moves from place to place.
    if (narrow.matches && panes.length > 1) boxes.forEach((b, j) => { const [bx, by, bw] = spotAt(b, y); if (by + bw * .6 < 0 || by - bw * .6 > innerHeight) return; const away = calm ? 0 : clamp((by - innerHeight * .62) / (innerHeight * .42), 0, 1); cast(panes[j], panes[j], 0, Math.max(0, dist * 1.07 + sway) * (1 + away * away * 1.3), bx, by, bw * .93 * dpr); });
    else cast(A, Bp, f, far, cx, cy, w);
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, light); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, plaster);
    gl.useProgram(wall.p); gl.uniform1i(wall.u.L, 0); gl.uniform1i(wall.u.P, 1); gl.uniform2f(wall.u.res, res[0], res[1]); gl.uniform1f(wall.u.scroll, y); gl.uniform1f(wall.u.dpr, dpr); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (bench) drawBench(A.g, Bp.g, f, far, tx);
    debug.frame = (debug.frame || 0) + 1; debug.far = far; debug.where = where;
    settled = !calm && now - idle > 1200 && now - begun > 4000 && Math.abs(want - dist) < .002 && Math.hypot(aim[0] - lean[0], aim[1] - lean[1]) < .002; if (!calm && now - idle < 45000) awake(); }
  function awake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  const stir = () => { idle = performance.now(); awake(); };

  /* The bench: a slice through the real glass, and where its rays go. The glass is also the handle. */
  const bench = document.querySelector('[data-bench]'); let bx, slider;
  if (bench) { bench.hidden = false; bx = bench.querySelector('canvas').getContext('2d'); slider = bench.querySelector('input'); slider.addEventListener('input', () => { want = +slider.value; stir(); });
    const back = () => { if (Math.abs(want - 1) < .09) { want = 1; slider.value = 1; stir(); } }; slider.addEventListener('change', back); }
  function drawBench(a, b, f, far, tx) { const c = bx.canvas, w = c.clientWidth || 300, h = c.clientHeight || 96, s = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(w * s)) { c.width = Math.round(w * s); c.height = Math.round(h * s); } bx.setTransform(s, 0, 0, s, 0, 0); bx.clearRect(0, 0, w, h);
    const right = w - 12, unit = (w - 60) / 2.3, gx = right - Math.min(far, 2.25) * unit, row = Math.floor(H * .34) * W, n = 44, y = v => 8 + (h - 16) * v; bx.lineWidth = 1; bx.strokeStyle = 'rgba(255,238,190,.62)'; bx.beginPath();
    for (let i = 0; i < n; i++) { const k = Math.floor((i + .5) / n * W), g = (a ? a[2 * (row + k)] : 0) * (1 - f) + (b ? b[2 * (row + k)] : 0) * f, u = (i + .5) / n, v = u + far * (1 + tx * (u - .5)) * g / W; bx.moveTo(0, y(u)); bx.lineTo(gx, y(u)); bx.lineTo(right, y(v)); } bx.stroke();
    bx.fillStyle = '#4a0424'; bx.fillRect(right, 0, 12, h); bx.fillStyle = 'rgba(225,250,245,.94)'; bx.beginPath(); bx.moveTo(gx - 5, 3); for (let i = 0; i <= 60; i++) { const k = Math.min(W - 1, Math.floor(i / 60 * W)), g = (a ? a[2 * (row + k)] : 0) * (1 - f) + (b ? b[2 * (row + k)] : 0) * f; bx.lineTo(gx + 3 + clamp(g * .16, -3, 5), 3 + (h - 6) * i / 60); } bx.lineTo(gx - 5, h - 3); bx.closePath(); bx.fill(); }

  addEventListener('scroll', stir, { passive: true }); addEventListener('resize', () => { measure(); stir(); }); narrow.addEventListener('change', () => { shape(); measure(); }); document.addEventListener('visibilitychange', stir); new ResizeObserver(measure).observe(document.body);
  if (!still) addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; aim = [(e.clientX / innerWidth - .5) * 1.1, (e.clientY / innerHeight - .5) * .8]; stir(); }, { passive: true });
  if (!still) document.addEventListener('pointerleave', () => { aim = [0, 0]; stir(); });
  stage.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('sun'); stage.remove(); });

  /* Your own word: the same solver, on whatever you type. */
  const form = document.querySelector('[data-yours]');
  if (form) { const mine = panes[panes.length - 1], box = form.querySelector('input'), say = form.querySelector('[role=status]'), save = form.querySelector('[data-save]'); let timer; form.hidden = false; mine.live = true;
    const cut = () => { const v = box.value.trim().replace(/\s+/g, ' '); if (!v) return; if (!lit(v)) { say.textContent = 'I have no glass for one of those characters. Letters, digits and common punctuation work.'; return; }
      mine.lines = wrap(v, v.includes(' ') ? Math.max(8, Math.ceil(v.length / 2)) : 99); mine.dirty = true; say.textContent = 'Grinding the glass.'; const t = performance.now(); mine.made = () => { say.textContent = `Done in ${((performance.now() - t) / 1000).toFixed(1)} seconds.`; }; if (busy && busy === mine) { busy = null; turn++; } stir(); next(); };
    box.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(cut, 420); }); form.addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); cut(); });
    save.addEventListener('click', () => { if (!mine.psi) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([stl(mine.psi, W, H)], { type: 'model/stl' })); a.download = `glass-${mine.lines.join('-').replace(/[^\w-]+/g, '')}.stl`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); }

  shape(); measure(); stir();
}

// The solved surface as a solid you could cut: 200 mm of acrylic (n = 1.49) that focuses half a metre away. Millimetres.
function stl(psi, W, H) {
  const c = 200 / W, k = -c * c / (500 * .49), s = 2, w = W / s, h = H / s; let low = Infinity; for (const v of psi) low = Math.min(low, v * k);
  const z = (i, j) => 2 + psi[Math.min(j * s, H - 1) * W + Math.min(i * s, W - 1)] * k - low, P = (i, j, top) => [i * s * c, (h - 1 - j) * s * c, top ? z(i, j) : 0], T = [];
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = P(i, j, 1), b = P(i + 1, j, 1), d = P(i, j + 1, 1), e = P(i + 1, j + 1, 1); T.push([a, d, b], [b, d, e]); const f = P(i, j, 0), g = P(i + 1, j, 0), m = P(i, j + 1, 0), n = P(i + 1, j + 1, 0); T.push([f, g, m], [g, n, m]); }
  const side = (i, j, m, n) => { const a = P(i, j, 1), b = P(m, n, 1), d = P(i, j, 0), e = P(m, n, 0); T.push([a, b, d], [b, e, d]); };
  for (let i = 0; i < w - 1; i++) { side(i, 0, i + 1, 0); side(i + 1, h - 1, i, h - 1); } for (let j = 0; j < h - 1; j++) { side(0, j + 1, 0, j); side(w - 1, j, w - 1, j + 1); }
  const buf = new ArrayBuffer(84 + T.length * 50), v = new DataView(buf); v.setUint32(80, T.length, true); let o = 84;
  for (const [a, b, d] of T) { const u = b.map((x, i) => x - a[i]), q = d.map((x, i) => x - a[i]), n = [u[1] * q[2] - u[2] * q[1], u[2] * q[0] - u[0] * q[2], u[0] * q[1] - u[1] * q[0]], l = Math.hypot(...n) || 1; for (const p of [n.map(x => x / l), a, b, d]) for (const x of p) { v.setFloat32(o, x, true); o += 4; } o += 2; }
  return buf;
}

// Without WebGL2 the pictures are still painted, in focus, as plain light on the wall.
function plain(panes, tall) {
  document.documentElement.classList.add('lamp');
  for (const p of panes) { const W = tall ? 512 : 1024, H = 512, t = picture(p.lines, p.emblem, W, H), c = document.createElement('canvas'); c.width = W; c.height = H; c.setAttribute('aria-hidden', 'true'); const x = c.getContext('2d'), im = x.createImageData(W, H); let top = 0; for (const v of t) top = Math.max(top, v);
    for (let i = 0; i < t.length; i++) { im.data[4 * i] = 255; im.data[4 * i + 1] = 246; im.data[4 * i + 2] = 222; im.data[4 * i + 3] = 40 + 215 * Math.max(0, t[i] - .35) / (top - .35); } x.putImageData(im, 0, 0); p.spot.append(c); }
}
