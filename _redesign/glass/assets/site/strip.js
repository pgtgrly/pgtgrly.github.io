/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other pages: one long light of the same glass, and what it throws on the paper. Drawn once; a tap gives a pane another colour.
import { Cartoon } from './drawing/cartoon.js';
import { find } from './drawing/panes.js';
import { PICTURES } from './drawing/pictures.js';
import { SHELF } from './drawing/shelf.js';
import { clamp } from './kit/shape.js';

const band = document.querySelector('.band'),
  cv = band?.querySelector('canvas'),
  spill = document.querySelector('.spill'),
  JARS = ['ruby', 'orange', 'gold', 'green', 'teal', 'cobalt', 'violet', 'rose', 'milk'],
  gamma = Uint8ClampedArray.from({ length: 8193 }, (_, i) => 255 * (i / 8192) ** (1 / 2.2)),
  to8 = (v) => gamma[Math.round(clamp(v) * 8192)];
let car,
  img,
  ctx,
  wide = 0;
// one rectangle of the window, pixel by pixel: glass, what is painted on it, and lead with light along its edge
function paint(x0, y0, x1, y1) {
  const { w, h, ids, panes, k } = car,
    A = lead,
    D = img.data,
    u = 104 / k;
  x0 = Math.max(1, x0);
  y0 = Math.max(1, y0);
  x1 = Math.min(w - 1, x1);
  y1 = Math.min(h - 1, y1);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = y * w + x,
        j = i * 4,
        P = panes[ids[i]],
        X = x * u,
        Y = y * u,
        id = ids[i],
        m = clamp((A[j] - 60) / 90),
        bevel = (A[j + 4 + w * 4] - A[j - 4 - w * 4]) / 255;
      let r = 0.02,
        g = 0.02,
        b = 0.03;
      if (P) {
        const a = id * 2.4,
          s = X * P.cos + Y * P.sin,
          q = Y * P.cos - X * P.sin,
          n =
            Math.sin(s * 0.055 + Math.sin(q * 0.11 + a) * 1.7 + a) * 0.5 +
            Math.sin(s * 0.19 + Math.sin(q * 0.05) * 3.1) * 0.22 +
            Math.sin(q * 0.9 + Math.sin(s * 0.07) * 2) * 0.07,
          l = (1.02 + n * 0.34) * (1.12 - (0.34 * y) / h) * (1 - (0.82 * A[j + 1]) / 255),
          wash = 0.035 * (1 + n);
        r = P.rgb[0] * l + wash;
        g = P.rgb[1] * l + wash;
        b = P.rgb[2] * l + wash;
      }
      const L = 0.012 + clamp(-bevel) * 0.16 + clamp(bevel) * 0.02;
      D[j] = to8(r + (L - r) * m);
      D[j + 1] = to8(g + (L - g) * m);
      D[j + 2] = to8(b + (L * 1.12 - b) * m);
      D[j + 3] = 255;
    }
  ctx.putImageData(img, 0, 0, x0, y0, x1 - x0, y1 - y0);
  throwLight();
}
let lead = null;
// the same colours, upside down on the page below, the way the sun would lay them at this hour
function throwLight() {
  const S = spill,
    c = S.getContext('2d');
  const n = Math.round(car.w / 6);
  const width = Math.round(n * 1.5);
  if (S.width !== width) S.width = width;
  if (S.height !== 48) S.height = 48;
  c.resetTransform();
  c.clearRect(0, 0, width, 48);
  for (const [x, f] of [
    [n / 4, 1],
    [n / 4, -1],
    [n * 2.25, -1],
  ]) {
    c.setTransform(f, 0, 0, -1, x, 48);
    c.drawImage(cv, 0, 0, car.w, car.h, 0, 0, n, 48);
  }
}
function make() {
  const W0 = band.clientWidth,
    H0 = band.clientHeight;
  if (!W0 || !H0 || Math.abs(W0 - wide) < 2) return;
  wide = W0;
  const H = 1.7,
    W = (W0 / H0) * H,
    half = W / 2,
    px = Math.min(2600, Math.round(W0 * Math.min(2, devicePixelRatio || 1))),
    word = band.dataset.sign || '',
    pts = [
      [-half, 0],
      [half, 0],
      [half, H],
      [-half, H],
    ];
  car = new Cartoon(
    {
      W,
      half,
      H,
      tall: W < 8,
      sun: [-W * 0.27, 0.15],
      far: W * 0.82,
      open: [{ kind: 'name', word, pts, at: [-half, 0, W, H], y0: -9 }],
    },
    px,
    PICTURES,
  );
  find(car);
  for (const pane of car.panes)
    if (pane) {
      pane.sin = Math.sin(pane.id * 2.4);
      pane.cos = Math.cos(pane.id * 2.4);
    }
  cv.width = car.w;
  cv.height = car.h;
  ctx = cv.getContext('2d');
  img = ctx.createImageData(car.w, car.h);
  lead = car.A.getImageData(0, 0, car.w, car.h).data;
  car.art.width = car.art.height = 0;
  paint(0, 0, car.w, car.h);
  band.classList.add('set');
  const t = new Date(),
    at = t.getHours() + t.getMinutes() / 60,
    up = at > 5.5 && at < 20;
  spill.style.setProperty('--lean', (up ? clamp((at - 12.5) / 7, -1, 1) * 46 : -24).toFixed(1) + 'deg');
  spill.classList.toggle('moon', !up);
  spill.classList.add('set');
}
if (cv && cv.getContext) {
  make();
  let tm;
  addEventListener('resize', () => {
    clearTimeout(tm);
    tm = setTimeout(make, 160);
  });
  cv.addEventListener('click', (e) => {
    if (!car) return;
    const R = cv.getBoundingClientRect(),
      x = Math.floor(((e.clientX - R.left) / R.width) * car.w),
      y = Math.floor(((e.clientY - R.top) / R.height) * car.h),
      P = car.panes[car.ids[y * car.w + x]];
    if (!P) return;
    P.jar = ((P.jar ?? P.id) + 1) % JARS.length;
    P.c = JARS[P.jar];
    P.rgb = SHELF[P.c].slice();
    const { k, h, plan: p } = car,
      [a, b, c, d] = P.box;
    paint(
      Math.floor((a + p.half) * k) - 6,
      Math.floor(h - d * k) - 6,
      Math.ceil((c + p.half) * k) + 6,
      Math.ceil(h - b * k) + 6,
    );
  });
}
