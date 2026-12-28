/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The strip of coat at the top of the blog, the posts and the 404 page: the same reaction on a flat sheet, painted without WebGL.
const cv = document.querySelector('.hide'),
  x = cv.getContext('2d'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  word = cv.dataset.say || null,
  hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));

// skin, mark, and the paler middle some marks have; then how the pattern grows (see grow/sheet.js)
const ZEBRA = { skin: '#faf6ec', mark: '#120c0c', wave: 15, C: { C: 0.03, lines: 0.6 } },
  CHAMELEON = { skin: '#00c296', mark: '#053a30', heart: '#8cf0d6', wave: 13, C: { C: 0.02, lines: 0 } },
  LEOPARD = { skin: '#de943e', mark: '#140c08', heart: '#965418', wave: 13, C: { C: 0.4, lines: 0 } };
const coat = word === 'BLOG' ? ZEBRA : word ? CHAMELEON : LEOPARD,
  skin = hex(coat.skin),
  mark = hex(coat.mark),
  heart = coat.heart && hex(coat.heart);

let grower = null,
  next = 0, // a frame that is waiting to be painted
  sheet = null,
  pixels = null,
  wide = 0;

const lowPower = document.documentElement.hasAttribute('data-low-power');
function start() {
  const W = cv.clientWidth,
    H = cv.clientHeight;
  if (!W || !H) return;
  wide = innerWidth;
  const w = Math.min(lowPower ? 250 : 420, Math.round(W / 3.4)),
    k = Math.min(lowPower ? 1 : 2, devicePixelRatio || 1, (lowPower ? 920 : 1600) / W);
  cv.width = W * k;
  cv.height = H * k;
  if (next) cancelAnimationFrame(next);
  next = 0;
  pixels = sheet = null;
  grower?.terminate();
  grower = new Worker('/assets/site/grow.js', { type: 'module' });
  grower.onmessage = ({ data }) => {
    if (data.done) {
      grower.terminate();
      grower = null;
    }
    sheet = data;
    next ||= requestAnimationFrame(paint);
  };
  const h = Math.round((w * H) / W);
  grower.postMessage({ t: 'flat', id: 'band', w, h, wave: coat.wave, C: coat.C, word, steps: 1500, still });
}
const ramp = (v, from) => Math.min(1, Math.max(0, (v - from) / 12));
function paint() {
  next = 0;
  const { a, w, h } = sheet,
    { width: X, height: Y } = cv,
    im = (pixels ??= x.createImageData(X, Y)),
    d = im.data;
  for (let y = 0, i = 0; y < Y; y++) {
    const v = Math.min(h - 1.001, (y / Y) * h),
      y0 = v | 0,
      fy = v - y0,
      A = y0 * w,
      B = Math.min(h - 1, y0 + 1) * w;
    for (let q = 0; q < X; q++, i += 4) {
      const u = Math.min(w - 1.001, (q / X) * w),
        x0 = u | 0,
        fx = u - x0,
        s =
          (a[A + x0] * (1 - fx) + a[A + x0 + 1] * fx) * (1 - fy) +
          (a[B + x0] * (1 - fx) + a[B + x0 + 1] * fx) * fy,
        hair = (((q * 73) ^ (y * 151)) & 31) * 0.35 - 5,
        dark = ramp(s + hair * 0.5, 142),
        pale = heart ? ramp(s + hair, 196) : 0;
      for (let c = 0; c < 3; c++) {
        let z = skin[c] + (mark[c] - skin[c]) * dark;
        if (heart) z += (heart[c] - z) * pale;
        d[i + c] = z + hair * (1 - dark);
      }
      d[i + 3] = 255;
    }
  }
  x.putImageData(im, 0, 0);
  if (sheet.done) pixels = sheet = null;
}
start();
let later = 0;
addEventListener('resize', () => {
  if (innerWidth === wide) return;
  clearTimeout(later);
  later = setTimeout(start, 200);
});
