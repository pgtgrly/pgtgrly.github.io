// The strip of coat at the top of the blog, the posts and the 404 page. The same reaction, on a flat sheet, painted without WebGL.
const cv = document.querySelector('.hide'),
  say = cv.dataset.say,
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  x = cv.getContext('2d'),
  stripes = say === 'BLOG';
let g = null,
  w = 0,
  h = 0,
  W = 0,
  H = 0;
const [skin, mark, rose] = stripes
  ? [[250, 246, 236], [18, 12, 12], null]
  : say
    ? [
        [0, 194, 150],
        [5, 58, 48],
        [140, 240, 214],
      ]
    : [
        [222, 148, 62],
        [20, 12, 8],
        [150, 84, 26],
      ];
function start() {
  W = cv.clientWidth;
  H = cv.clientHeight;
  if (!W || !H) return;
  w = Math.min(420, Math.round(W / 3.4));
  h = Math.round((w * H) / W);
  const k = Math.min(2, Math.min(1600, W * (devicePixelRatio || 1)) / W);
  cv.width = W * k;
  cv.height = H * k;
  try {
    g?.terminate();
    g = new Worker('/assets/site/grow.js', { type: 'module' });
  } catch {
    return;
  }
  g.onmessage = ({ data: m }) => paint(m.a);
  g.onerror = (e) => console.info(e.message);
  g.postMessage({
    t: 'flat',
    id: 'band',
    w,
    h,
    wave: stripes ? 15 : 13,
    C: stripes ? { C: 0.03, lines: 0.6 } : say ? { C: 0.02, lines: 0 } : { C: 0.4, lines: 0 },
    word: say || null,
    steps: 1500,
    still: calm,
  });
}
function paint(a) {
  const X = cv.width,
    Y = cv.height,
    im = x.createImageData(X, Y),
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
        n = (((q * 73) ^ (y * 151)) & 31) * 0.35 - 5,
        k = Math.min(1, Math.max(0, (s + n * 0.5 - 142) / 12)),
        e = rose ? Math.min(1, Math.max(0, (s + n - 196) / 12)) : 0;
      for (let c = 0; c < 3; c++) {
        let z = skin[c] + (mark[c] - skin[c]) * k;
        if (rose) z += (rose[c] - z) * e;
        d[i + c] = z + n * (1 - k);
      }
      d[i + 3] = 255;
    }
  }
  x.putImageData(im, 0, 0);
}
start();
let was = innerWidth,
  wait;
addEventListener('resize', () => {
  if (innerWidth === was && W) return;
  was = innerWidth;
  clearTimeout(wait);
  wait = setTimeout(start, 200);
});
