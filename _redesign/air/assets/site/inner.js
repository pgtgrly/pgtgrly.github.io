/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: a strip of the same air along the top, with one warm thing in it.
const c = document.querySelector('.strip canvas'),
  body = document.body,
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const able = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!g;
  } catch {
    return false;
  }
};
async function begin() {
  const [G, { Air }, { PLATE }, T] = await Promise.all([
    import('./air/gl.js'),
    import('./air/flow.js'),
    import('./air/lens.js'),
    import('./air/things.js'),
  ]);
  const gl = G.open(c),
    { soft, Program, WHOLE, cover, clamp, mix } = G,
    air = new Air(),
    plate = new Program(WHOLE, PLATE),
    grain = T.grain(),
    DT = soft ? 1 / 30 : 1 / 60,
    hand = { x: 0, y: 0, tx: 0, ty: 0, on: 0, seen: false },
    calm = new Float32Array(24);
  let W,
    H,
    V,
    thing,
    box,
    palm,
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
    V = Math.min(devicePixelRatio || 1, 2, Math.sqrt((soft ? 9e5 : 5e6) / (W * H)));
    c.width = Math.round(W * V);
    c.height = Math.round(H * V);
    if (thing) gl.deleteTexture(thing);
    const h = H * (word ? 0.56 : 0.6),
      w = word ? Math.min(W * 0.86, h * (word.length * 0.95)) : (h * 200) / 120,
      x = word ? (W - w) / 2 : W < 700 ? (W - w) / 2 : W * 0.56,
      y = H - h - H * (word ? 0.1 : 0.04);
    box = [x, y, x + w, y + h];
    thing = T.load(word ? T.name([word], 0.12)(w * 1.5, h * 1.5) : T.desk(w * 1.5, h * 1.5));
    const s = clamp(H * 0.62, 130, 300);
    hand.w = s * 0.6;
    hand.h = s;
    palm ||= T.load(T.hand(240, 400));
    const n = document.querySelector('.inner .nav').getBoundingClientRect(),
      y0 = scrollY;
    calm.set([n.left, n.top + y0, n.right, n.bottom + y0]);
  };
  const step = (dt) => {
    t += dt;
    const e = 1 - Math.exp(-dt * 14),
      px = hand.x,
      py = hand.y;
    hand.x = mix(hand.x, hand.tx, e);
    hand.y = mix(hand.y, hand.ty, e);
    hand.on = clamp(hand.on + (hand.seen ? dt * 3 : -dt * 3));
    air.hand = [clamp((hand.x - px) / dt, -900, 900), clamp((hand.y - py) / dt, -900, 900)];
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
    if (hand.on > 0.02) {
      const x = hand.x - hand.w * T.TIP[0],
        y = hand.y - hand.h * T.TIP[1];
      list.push([palm, [x, y, x + hand.w, y + hand.h], hand.on, 1, 0, 1]);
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
  const el = c.parentElement,
    reach = (e) => {
      const b = el.getBoundingClientRect();
      hand.tx = e.clientX - b.left;
      hand.ty = e.clientY - b.top;
      if (!hand.seen && hand.on < 0.02) {
        hand.x = hand.tx;
        hand.y = hand.ty;
      }
      hand.seen = true;
    };
  el.addEventListener('pointermove', reach);
  el.addEventListener('pointerleave', () => {
    hand.seen = false;
  });
  el.addEventListener('pointerdown', (e) => {
    reach(e);
    air.hits.push({ x: hand.tx, y: hand.ty, r: 9, a: 3.2 });
  });
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    const gap = Math.max(0, now - last);
    if (document.hidden || scrollY > H) {
      last = now;
      return;
    }
    if (gap < DT * 900) return;
    last = now;
    for (let i = 0, n = Math.min(3, Math.max(1, Math.round(gap / 1000 / DT))); i < (soft ? 1 : n); i++)
      step(DT);
    draw();
  });
}
if (able()) {
  document.documentElement.classList.add('wired');
  begin().catch((e) => {
    document.documentElement.classList.remove('wired');
    reportError(e); // the site's telemetry listens for it
  });
}
