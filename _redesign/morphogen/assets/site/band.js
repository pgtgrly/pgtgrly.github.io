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

const lowPower = document.documentElement.hasAttribute('data-low-power');
let grower = null,
  near = false,
  later = 0,
  wide = 0,
  tall = 0;

function start() {
  later = 0;
  if (!near || document.hidden || !x || typeof Worker !== 'function') return;
  const W = cv.clientWidth,
    H = cv.clientHeight;
  if (!W || !H || (W === wide && H === tall)) return;
  wide = W;
  tall = H;
  const w = Math.max(2, Math.min(lowPower ? 250 : 420, Math.round(W / 3.4))),
    h = Math.max(2, Math.round((w * H) / W)),
    k = Math.min(lowPower ? 1 : 2, devicePixelRatio || 1, (lowPower ? 920 : 1600) / W),
    X = Math.max(1, Math.floor(W * k)),
    Y = Math.max(1, Math.floor(H * k));
  grower?.terminate();
  grower = null;
  let worker;
  try {
    worker = new Worker('/assets/site/grow/stripe.js', { type: 'module' });
  } catch {
    return;
  }
  grower = worker;
  const done = () => {
    worker.terminate();
    if (worker === grower) grower = null;
  };
  worker.onerror = done;
  worker.onmessage = ({ data }) => {
    if (grower !== worker) return;
    if (cv.width !== X || cv.height !== Y) {
      cv.width = X;
      cv.height = Y;
    }
    x.putImageData(new ImageData(data.image, X, Y), 0, 0);
    if (data.done) {
      document.documentElement.classList.add('woven');
      done();
    } else
      requestAnimationFrame(() => {
        if (worker === grower) worker.postMessage({ t: 'reuse', image: data.image }, [data.image.buffer]);
      });
  };
  worker.postMessage({
    t: 'start',
    id: 'band',
    w,
    h,
    wave: coat.wave,
    C: coat.C,
    word,
    steps: 1500,
    still,
    X,
    Y,
    skin,
    mark,
    heart,
  });
}
function change() {
  const yes = document.hidden || !near;
  grower?.postMessage({ t: 'pause', yes });
  if (!yes) start();
}
document.addEventListener('visibilitychange', change);
new IntersectionObserver(
  ([entry]) => {
    near = entry.isIntersecting;
    change();
  },
  { rootMargin: '80px' },
).observe(cv);
new ResizeObserver(() => {
  clearTimeout(later);
  later = setTimeout(start, 200);
}).observe(cv);
