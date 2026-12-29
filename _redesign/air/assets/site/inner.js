/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: a strip of the same air along the top, with one warm thing in it.
import { whileVisible } from './visible.js';
import { surface } from './surface.js';
import { prepared } from './linking.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');
const c = document.querySelector('.strip canvas'),
  body = document.body,
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
async function begin() {
  const [G, { Air }, { PLATE }, T] = await Promise.all([
    import('./air/gl.js'),
    import('./air/flow.js'),
    import('./air/lens.js'),
    import('./air/things.js'),
  ]);
  const gl = G.open(c),
    { soft, Program, WHOLE, cover, clamp } = G,
    air = new Air(),
    plate = new Program(WHOLE, PLATE),
    grain = T.grain(),
    DT = soft ? 1 / 30 : 1 / 60,
    calm = new Float32Array(24);
  await prepared(gl);
  let W,
    H,
    V,
    thing,
    box,
    t = 0,
    last = 0,
    key = '';
  const word = body.classList.contains('lost')
    ? document.querySelector('[data-title]').textContent.trim()
    : body.classList.contains('index')
      ? document.querySelector('.nav a[href="/blog/"]').textContent.trim().toUpperCase()
      : '';
  const shape = () => {
    const b = c.parentElement.getBoundingClientRect();
    if (b.width < 2 || b.height < 2 || key === (key = b.width + 'x' + b.height)) return;
    W = b.width;
    H = b.height;
    const page = clamp(Math.sqrt((W * H) / 1.3e6), 0.5, 1.4),
      k = page * (soft ? 1.7 : 1);
    air.skin = 3 * page;
    air.size(W, H, [3.6 * k, 1.75 * k, 3.4 * k]);
    V = Math.min(
      devicePixelRatio || 1,
      lowPower ? 1 : 2,
      Math.sqrt((lowPower ? 5e5 : soft ? 9e5 : 2e6) / (W * H)),
    );
    c.width = Math.round(W * V);
    c.height = Math.round(H * V);
    if (thing) gl.deleteTexture(thing);
    const h = H * (word ? 0.56 : 0.6),
      w = word ? Math.min(W * 0.86, h * (word.length * 0.95)) : (h * 200) / 120,
      x = word ? (W - w) / 2 : W < 700 ? (W - w) / 2 : W * 0.56,
      y = H - h - H * (word ? 0.1 : 0.04);
    box = [x, y, x + w, y + h];
    thing = T.load(word ? T.name([word], 0.12)(w * 1.5, h * 1.5) : T.desk(w * 1.5, h * 1.5));
    const n = document.querySelector('.inner .nav').getBoundingClientRect(),
      y0 = scrollY;
    calm.set([n.left, n.top + y0, n.right, n.bottom + y0]);
  };
  const step = (dt) => {
    t += dt;
    const list = [[thing, box, 1, 1]],
      P = [];
    if (!word) {
      const w = box[2] - box[0],
        h = box[3] - box[1];
      P.push({
        x: box[0] + w * (0.825 + Math.sin(t * 1.3) * 0.03),
        y: box[1] + h * 0.47,
        r: w * 0.05,
        t: 1.15,
        heat: 0.12,
        vx: Math.sin(t * 0.9) * 24,
        vy: -46,
        push: 0.1,
      });
    }
    air.things(list);
    air.points = P;
    air.step(dt, soft ? 12 : 22);
  };
  const draw = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, c.width, c.height);
    gl.disable(gl.BLEND);
    plate.use({
      uT: air.t[0].t[0],
      uS: air.s[0].t[0],
      uK: air.h[0].t[0],
      uFine: soft ? 0 : 1,
      uGrain: grain,
      uR: [W, H],
      uRes: [c.width, c.height],
      uFilter: 1,
      uAngle: 0.62 + Math.sin(t * 0.11) * 0.1,
      uGain: 1,
      uOn: 1,
      uCalm: calm,
    });
    cover();
  };
  shape();
  for (let i = 0; i < (still ? 110 : 24); i++) step(1 / 30);
  draw();
  document.documentElement.classList.add('lit');
  let timer;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      shape();
      for (let i = 0; i < 24; i++) step(1 / 30);
      draw();
    }, 150);
  });
  if (still) return;
  const el = c.parentElement;
  el.addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    const b = el.getBoundingClientRect();
    air.hits.push({ x: e.clientX - b.left, y: e.clientY - b.top, r: 9, a: 3.2 });
  });
  whileVisible(
    (now) => {
      const gap = Math.max(0, now - last);
      if (gap < DT * 900) return;
      last = now;
      for (let i = 0, n = Math.min(3, Math.max(1, Math.round(gap / 1000 / DT))); i < (soft ? 1 : n); i++)
        step(DT);
      draw();
    },
    {
      target: c,
      resume(time) {
        last = time;
      },
    },
  );
}
if (await surface(c, { depth: false, colour: 'float' })) {
  document.documentElement.classList.add('wired');
  begin().catch((e) => {
    document.documentElement.classList.remove('wired');
    reportError(e); // the site's telemetry listens for it
  });
}
