// The page: where the panels are, when they are drawn, what the reader's hand is doing, and what follows from it.
import { letter } from './font.js';
import * as sound from './sound.js';

const D = document,
  root = D.documentElement,
  $ = (q, e = D) => e.querySelector(q),
  $$ = (q, e = D) => [...e.querySelectorAll(q)],
  Q = new URLSearchParams(location.search),
  reduce = matchMedia('(prefers-reduced-motion: reduce)'),
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const box = $('.comic'),
  canvas = $('.press'),
  status = $('[role=status]'),
  pinned = Q.has('u') || Q.has('still');
let held = reduce.matches || Q.has('still');
const S = {
  fuse: 'lit',
  word: 'CAT',
  needle: false,
  boom: false,
  burn: 1,
  woke: false,
  hand: null,
  sound: (n) => {
    if (!held) sound.play(n);
  },
};
const mark = () => {
  const c = root.classList;
  c.toggle('out', S.fuse === 'out');
  c.toggle('boom', S.boom);
  c.toggle('calm', S.fuse === 'out' && !S.boom);
  c.toggle('found', S.needle);
  c.toggle('cater', S.word === 'CATER');
};
S.tell = () => {
  mark();
  layout();
  redraw();
};
S.spell = (w) => {
  if (S.word === w) return;
  S.word = w;
  S.since = 0;
  mark();
  views.forEach((v) => {
    if (v.name === 'finale') v.fresh = false;
  });
};
Object.defineProperty(S, 'still', { get: () => held });
mark();

/* paper for the whole page */
{
  const c = D.createElement('canvas'),
    n = (c.width = c.height = 240),
    x = c.getContext('2d'),
    im = x.createImageData(n, n);
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = [...Array(576)].map(r),
    sm = (u, v) => {
      const i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j,
        q = (p, o) => g[((p + 24) % 24) + ((o + 24) % 24) * 24];
      return (
        (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b
      );
    };
  for (let y = 0; y < n; y++)
    for (let X = 0; X < n; X++) {
      const k = (X + y * n) * 4,
        v = (sm(X / 10, y / 10) - 0.5) * 9 + (r() - 0.5) * 9,
        fl = r() > 0.9985 ? -44 : 0;
      im.data[k] = 235 + v + fl;
      im.data[k + 1] = 226 + v + fl;
      im.data[k + 2] = 204 + v * 1.1 + fl;
      im.data[k + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  root.style.setProperty('--paper', `url(${c.toDataURL()})`);
}

let press,
  T,
  ray,
  V2,
  views = [],
  says = [],
  oy = 0,
  W = 0,
  H = 0,
  CH = 0,
  sc = 1,
  dirty = true,
  slow = 0;
const rnd = (i) => (((Math.sin(i * 91.7) * 43758.5) % 1) + 1) % 1,
  near = (v, pad = 0) => v.y + v.h > oy - pad && v.y < oy + CH + pad,
  seen = (v) => v.y + v.h > scrollY + 20 && v.y < scrollY + H - 20;
const cutOf = (e, k) =>
  (e.dataset.cut || '0,0 0,0 0,0 0,0').split(' ').map((q) => q.split(',').map((n) => +n * k));
function layout() {
  if (!press) return;
  const b = box.getBoundingClientRect(),
    X = b.left + scrollX,
    Y = b.top + scrollY,
    r = (e) => {
      const q = e.getBoundingClientRect();
      return { x: q.left + scrollX - X, y: q.top + scrollY - Y, w: q.width, h: q.height };
    },
    k = clamp(W / 1280, 0.42, 1.1);
  for (const [n, v] of views.entries()) {
    const q = r(v.el),
      wins = $$('.win', v.el);
    Object.assign(v, q);
    v.m = Math.round((+v.el.dataset.m || 26) * clamp(k, 0.6, 1));
    const one = (e, i) => {
      const p =
          e === v.el
            ? { x: 0, y: 0, w: q.w, h: q.h }
            : ((z) => ({ x: z.x - q.x, y: z.y - q.y, w: z.w, h: z.h }))(r(e)),
        c = cutOf(e, k),
        j = (o) => (S.boom ? (rnd(n * 17 + i * 5 + o) - 0.5) * 15 * k : 0);
      return [
        [p.x + c[0][0] + j(0), p.y + c[0][1] + j(1)],
        [p.x + p.w + c[1][0] + j(2), p.y + c[1][1] + j(3)],
        [p.x + p.w + c[2][0] + j(4), p.y + p.h + c[2][1] + j(5)],
        [p.x + c[3][0] + j(6), p.y + p.h + c[3][1] + j(7)],
      ];
    };
    v.polys = wins.length ? wins.map(one) : [one(v.el, 0)];
    const c2 = wins.map((w) => {
      const z = r(w);
      return [(z.x - q.x) / q.w, (z.x - q.x + z.w) / q.w];
    });
    v.gut = c2.slice(1).map((z, i) => (z[0] + c2[i][1]) / 2);
    v.mids = c2.map((z) => (z[0] + z[1]) / 2);
    v.fresh = false;
  }
  says = $$('[data-say]')
    .filter((e) => e.offsetParent && e.dataset.say !== 'none')
    .map((e, i) => ({
      e,
      ...r(e),
      mode: { say: 0, cap: 1, burst: 2 }[e.dataset.say],
      col: (e.dataset.col || '0,0,0').split(',').map(Number),
      seed: i * 3.1,
      view: views.find((v) => v.el.contains(e)),
      m: e.dataset.say === 'cap' ? 5 : 8,
    }));
  dirty = true;
}
function size() {
  W = root.clientWidth || innerWidth;
  H = innerHeight;
  if (!W || !H || !press) return;
  const top = Math.round(H * 0.3);
  CH = Math.min(H + top * 2, box.offsetHeight);
  press.size(box.offsetWidth, CH, sc);
  canvas.style.width = box.offsetWidth + 'px';
  canvas.style.height = CH + 'px';
  layout();
  anchor(true);
  views.forEach((v) => {
    v.fresh = false;
  });
}
function anchor(force) {
  const y = scrollY,
    max = box.offsetHeight - CH;
  if (!force && (y >= oy || oy <= 0) && (y + H <= oy + CH || oy >= max)) return false;
  oy = Math.round(clamp(y - (CH - H) / 2, 0, Math.max(0, max)));
  canvas.style.transform = `translateY(${oy}px)`;
  dirty = true;
  return true;
}

/* where the reader's hand is, as the panels see it */
const last = { t: 0 };
S.point = (v) => {
  const p = S.hand;
  if (!p || !v.w) return null;
  const x = p.x + scrollX - v.x - box.offsetLeft,
    y = p.y + scrollY - v.y;
  if (x < -20 || y < -20 || x > v.w + 20 || y > v.h + 20) return null;
  ray.setFromCamera(V2.set((x / v.w) * 2 - 1, 1 - (y / v.h) * 2), v.cam);
  const o = ray.ray.origin,
    d = ray.ray.direction,
    k = (0.3 - o.z) / d.z;
  return o.clone().addScaledVector(d, k);
};
const pv = () => (S._v ||= new T.Vector3()),
  page = (v, w) => {
    const q = pv().copy(w).project(v.cam);
    return [v.x + (q.x * 0.5 + 0.5) * v.w, v.y + (0.5 - q.y * 0.5) * v.h];
  };
S.gaze = (v, o, k = 1) => {
  const p = S.hand;
  if (!p || !v.w) {
    const t = v.t || 0;
    return { x: 0.55 * Math.sin(t * 0.6) * k, y: 0.15 * Math.sin(t * 0.43 + 1) };
  }
  const e = o.matrixWorld.elements,
    q = page(v, { x: e[12], y: e[13] + 1.05 * o.scale.y, z: e[14] + 0.3, isVector3: true }),
    dx = p.x + scrollX - box.offsetLeft - q[0],
    dy = q[1] - (p.y + scrollY),
    l = Math.hypot(dx, dy) + 1,
    r = Math.min(1, l / 170);
  return { x: clamp((dx / l) * r * 1.05, -1, 1) * k, y: clamp((dy / l) * r * 1.05, -1, 1) * k };
};

const DT = 1 / 12;
let burnOf = () =>
  S.fuse === 'out'
    ? 0.7
    : S.boom
      ? 0.06
      : clamp(1 - (scrollY / Math.max(1, box.offsetHeight - H)) * 0.85, 0.1, 1);
const fit = (v) => {
  const k = v.w + 'x' + v.h + (v.gut || '');
  if (v.fitted === k) return false;
  v.fitted = k;
  v.fit(v.w, v.h);
  return true;
};
function step(v) {
  fit(v);
  v.age = Math.min(3, v.age + DT);
  v.t += DT;
  const n = v.polys.length,
    q = clamp(v.age / 1.25);
  v.stage = q;
  if (v.name === 'cater') v.base = v.polys.map((_, i) => clamp(v.age / 1.1 - i * 0.14));
  else v.stages = n > 1 ? v.polys.map((_, i) => clamp(v.age / 1.1 - i * 0.16)) : null;
  S.burn = burnOf();
  v.step(DT, S, v.t);
}
function draw(v) {
  if (fit(v)) {
    if (v.name === 'cater' && held) v.skip(S);
    step0(v);
  }
  press.draw(v);
  v.fresh = true;
  dirty = true;
}
const step0 = (v) => {
  const a = v.age,
    t = v.t;
  step(v);
  v.age = a;
  v.t = t;
};
function make(v) {
  if (v.scene) return;
  v.make(v);
  v.seed = views.indexOf(v) * 7.3;
  v.t = 0;
  v.age = 0;
  v.stage = 0;
  v.polys ||= [];
}
function settle(v, n = 26) {
  make(v);
  fit(v);
  if (v.name === 'cater' && (held || pinned)) v.skip(S);
  for (let i = 0; i < n; i++) {
    v.age = 3;
    step(v);
  }
}
const redraw = () => {
  for (const v of views) v.fresh = false;
  dirty = true;
};
function compose() {
  press.begin(0, oy);
  for (const v of views) if (v.tex && near(v, v.m)) press.lay(v);
  for (const b of says) {
    if (b.y + b.h < oy - 60 || b.y > oy + CH + 60) continue;
    const v = b.view,
      on = !v || (v.scene && (v.age > 0.75 || held));
    if (b.on !== on) {
      b.on = on;
      b.e.classList.toggle('on', on);
    }
    if (!on) continue;
    let tail = null,
      m = b.m;
    const f = b.e.dataset.from;
    if (f && v?.anchor?.[f]) {
      const [px, py] = page(v, v.anchor[f]()),
        cx = b.x + b.w / 2,
        cy = b.y + b.h / 2,
        dx = px - cx,
        dy = py - cy,
        l = Math.hypot(dx, dy),
        go = Math.max(0, l - 40 * clamp(v.w / 700, 0.5, 1.4));
      tail = [(dx / l) * go, (dy / l) * go, 1, Math.min(b.w, b.h) * 0.17];
      m = Math.max(m, Math.abs(tail[0]) - b.w / 2 + 12, Math.abs(tail[1]) - b.h / 2 + 12);
    } else if (b.e.dataset.link !== undefined) {
      const p = says[says.indexOf(b) - 1];
      if (p) {
        tail = [
          p.x + p.w * 0.5 - b.x - b.w / 2,
          p.y + p.h * 0.5 - b.y - b.h / 2,
          1,
          Math.min(b.w, b.h) * 0.12,
        ];
        m = Math.max(m, Math.abs(tail[0]), Math.abs(tail[1]));
      }
    }
    b.tail = tail;
    b.mm = m;
  }
  for (const b of says) if (b.on && b.e.dataset.link !== undefined && b.tail) press.say({ ...b, m: b.mm });
  for (const b of says)
    if (b.on && b.y + b.h > oy - 60 && b.y < oy + CH + 60)
      press.say(b.e.dataset.link !== undefined ? { ...b, tail: null } : { ...b, m: b.mm });
  dirty = false;
}

/* the clock: things move on twos, the paper moves with the page */
let was = 0,
  beat = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (D.hidden || !press || pinned) return;
  const gap = Math.max(0, now - was);
  was = now;
  if (gap < 1500) slow = slow * 0.95 + gap * 0.05;
  anchor();
  if (held) {
    for (const v of views)
      if (v.scene && near(v) && !v.fresh) {
        if (v.age < 3) settle(v);
        draw(v);
      }
    if (dirty) compose();
    return;
  }
  if (now - beat >= 82) {
    beat = now - Math.min(20, now - beat - 82);
    if (slow > 46 && sc > 0.75 && now > 6000) {
      sc = Math.max(0.72, sc * 0.82);
      slow = 20;
      size();
    }
    for (const v of views) {
      if (!v.scene || !near(v)) continue;
      if (seen(v)) {
        if (!v.age) S.sound('scratch');
        step(v);
        draw(v);
      } else if (!v.fresh) draw(v);
    }
    if (S.hand?.touch && now - last.t > 2600) S.hand = null;
  }
  if (dirty) compose();
}

/* choices, and what follows from them */
S.choose = (f) => {
  if (f === S.fuse) return;
  S.fuse = f;
  S.woke = true;
  if (f === 'out') {
    S.spell('CAT');
    views.find((v) => v.name === 'studio')?.pinch?.();
    S.sound('pff');
    setTimeout(() => S.sound('pff'), 400);
    status.textContent = 'The fuse is out. It stays CAT.';
  } else {
    S.boom = false;
    S.sound('fuse');
    status.textContent = 'The fuse is lit. CAT becomes CATER.';
  }
  S.tell();
  if (held) again();
};
S.quake = () => {
  S.boom = true;
  status.textContent = 'Boom.';
  if (!held) {
    box.classList.remove('quake');
    void box.offsetWidth;
    box.classList.add('quake');
  }
};
const again = () => {
  for (const v of views)
    if (v.scene) {
      settle(v, 30);
      v.fresh = false;
    }
  dirty = true;
};
D.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset.do;
  if (d === 'fuse') S.choose(S.fuse === 'out' ? 'lit' : 'out');
  if (d === 'again') {
    scrollTo({ top: 0, behavior: held ? 'auto' : 'smooth' });
    setTimeout(
      () =>
        views.forEach((v) => {
          v.age = 0;
        }),
      held ? 0 : 500,
    );
    if (held) redraw();
  }
  if (b.dataset.ink) {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    press?.U.uInk.value.setComponent(+b.dataset.ink, on ? 1 : 0);
    redraw();
  }
  if (b.classList.contains('sound')) {
    const on = sound.toggle();
    b.setAttribute('aria-pressed', on);
  }
});
const at = (e) => {
  last.t = performance.now();
  S.hand = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
};
let down = null;
addEventListener('pointermove', at, { passive: true });
addEventListener(
  'pointerdown',
  (e) => {
    at(e);
    down = [e.clientX, e.clientY];
  },
  { passive: true },
);
root.addEventListener('pointerleave', () => {
  S.hand = null;
});
addEventListener('click', (e) => {
  const el = e.target.closest('[data-scene]');
  if (
    !el ||
    e.target.closest('a,button,h2,.say a') ||
    (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9)
  )
    return;
  const v = views.find((q) => q.el === el);
  if (!v?.scene) return;
  const x = e.clientX + scrollX - v.x - box.offsetLeft,
    y = e.clientY + scrollY - v.y;
  ray.setFromCamera(V2.set((x / v.w) * 2 - 1, 1 - (y / v.h) * 2), v.cam);
  v.scene.updateMatrixWorld(true);
  v.tap?.(ray, S);
  if (held) {
    settle(v, 14);
    v.fresh = false;
    dirty = true;
  }
});
$$('.list a').forEach((a) =>
  a.addEventListener('pointerenter', () => {
    const v = views.find((q) => q.name === 'mail');
    if (v?.scene && !held) v.tap(null, { sound: S.sound });
  }),
);

/* start */
const probe = () => {
  if (Q.has('nogl')) return false;
  try {
    const g = D.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!g) return false;
    g.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function start() {
  const F = letter().catch((e) => console.info('system letters', e.message));
  if (!probe()) {
    root.classList.add('flat');
    await F;
    ready();
    return;
  }
  const late = setTimeout(() => root.classList.add('late'), 3500);
  try {
    const [t, ink, sc0] = await Promise.all([
      import('./kit/three.min.js'),
      import('./ink.js'),
      import('./scenes.js'),
    ]);
    T = t;
    ray = new T.Raycaster();
    V2 = new T.Vector2();
    press = new ink.Press(canvas);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      root.classList.add('flat');
      root.classList.remove('inked');
      press = null;
    });
    const small = Math.min(innerWidth, innerHeight) < 600;
    sc = Math.min(devicePixelRatio || 1, small ? 2 : 1.6);
    if (small) press.U.uPitch.value = 3.6;
    await F;
    views = $$('[data-scene]').map((el) => ({
      el,
      name: el.dataset.scene,
      make: sc0.SCENES[el.dataset.scene],
      polys: [],
      age: 0,
      t: 0,
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      m: 0,
    }));
    root.classList.add('inked');
    size();
    clearTimeout(late);
    root.classList.remove('late');
    if (pinned || held) {
      await photograph(+(Q.get('u') || 0), +(Q.get('warm') || 26));
      if (Q.has('still') && !Q.has('u')) {
        scrollTo(0, 0);
      }
    }
    ready();
    new ResizeObserver(() => {
      if (
        Math.abs((root.clientWidth || 0) - W) > 1 ||
        Math.abs(box.offsetHeight - (size.h || 0)) > 1 ||
        innerHeight > H * 1.02
      ) {
        size.h = box.offsetHeight;
        size();
        if (pinned) shoot();
      }
    }).observe(box);
    addEventListener('resize', () => {
      if (root.clientWidth !== W || innerHeight > H * 1.02) {
        size();
        if (pinned) shoot();
      }
    });
    D.fonts.ready.then(() => {
      layout();
    });
    requestAnimationFrame(frame);
    for (const v of [...views].sort((a, b) => Math.abs(a.y - scrollY) - Math.abs(b.y - scrollY))) {
      await wait(pinned ? 0 : 60);
      make(v);
      v.fresh = false;
    }
  } catch (e) {
    console.info('flat page:', e.message);
    root.classList.add('flat');
    root.classList.remove('inked');
    press = null;
    ready();
  }
}
const ready = () => {
  if (!/ ready$/.test(D.title) && Q.has('u')) D.title += ' ready';
  root.classList.add('set');
};
function shoot() {
  press.tris = press.calls = 0;
  for (const v of views) if (v.scene && near(v)) draw(v);
  compose();
  return [press.tris, press.calls];
}
async function photograph(u, warm = 26) {
  if (!press) {
    const e = $(`[data-stop="${Math.round(u)}"]`);
    e?.scrollIntoView();
    return [0, 0];
  }
  await D.fonts.ready;
  const es = $$('[data-stop]'),
    a = es[Math.floor(clamp(u, 0, es.length - 1))],
    b = es[Math.min(es.length - 1, Math.floor(u) + 1)],
    top = (e) => e.getBoundingClientRect().top + scrollY - Math.max(0, (H - e.offsetHeight) / 2),
    f = u % 1;
  if (Q.has('u') || u) scrollTo({ top: top(a) * (1 - f) + top(b) * f, behavior: 'instant' });
  layout();
  anchor(true);
  for (const v of views)
    if (near(v)) {
      S.woke ||= v.name !== 'splash' || u > 0;
      settle(v, Math.min(60, Math.max(8, warm)));
    }
  return shoot();
}
window.photograph = photograph;
window.world = {
  run(n) {
    for (let i = 0; i < Math.ceil(n * 0.6); i++)
      for (const v of views)
        if (v.scene && near(v)) {
          v.age = 3;
          step(v);
        }
    if (press) shoot();
  },
  S,
  views,
  get says() {
    return says;
  },
};
reduce.addEventListener?.('change', () => {
  held = reduce.matches;
  redraw();
});
start();
