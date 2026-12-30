/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An isometric kingdom. Scrolling goes round its islands and builds them, and you are in charge of it.
import { compileScene } from './linking.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { T, U, Eye, sea, measured, touched, hex, VIEW } from './kingdom/engine.js';
import { build } from './kingdom/land.js';
import { views, AT } from './kingdom/map.js';
import { Life } from './kingdom/life.js';
import { apps } from './apps.js';
import { onRestart } from './reader.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const root = document.documentElement,
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still') || reduced,
  canvas = document.querySelector('.realm'),
  band = canvas.dataset.realm === 'band',
  phone = Math.min(innerWidth, innerHeight) < 560,
  narrow = innerWidth < innerHeight * 0.9 && !band,
  KEY = 'kingdom.built',
  $ = (s) => [...document.querySelectorAll(s)];
let pin = q.has('u') ? +q.get('u') : null,
  W = 0,
  H = 0,
  u = 0,
  tops = [],
  now = 0,
  fast = 0,
  slow = 0,
  scale = band ? 0.8 : 1,
  last = 0,
  frame = 0,
  soft = false,
  here = -1;

/* the hours of the day, one for each island: light, shade, deep water, shallows, foam, how much night */
const hour = (...a) => a.map((v) => (typeof v === 'string' ? hex(v) : v)),
  HOURS = [
    hour([1.07, 1.02, 0.93], [0.6, 0.6, 0.86], '#0d6e96', '#4cc4be', '#f2fffb', 0),
    hour([1.1, 1.0, 0.88], [0.62, 0.5, 0.72], '#0c6789', '#49bdb4', '#fff6e6', 0),
    hour([1.13, 0.97, 0.78], [0.56, 0.5, 0.78], '#17588c', '#5bb9b4', '#fff0d8', 0.12),
    hour([1.03, 0.86, 0.92], [0.47, 0.46, 0.8], '#243f7d', '#6f8ecb', '#f6e6f4', 0.5),
    hour([0.74, 0.8, 1.08], [0.36, 0.4, 0.74], '#13306e', '#2f6fae', '#c4d6ff', 1),
  ];
function hourAt(u) {
  const i = clamp(Math.floor(u), 0, 3),
    k = smooth(0.3, 0.75, u - i),
    a = HOURS[i],
    b = HOURS[i + 1],
    m = (p, r) => p.map((v, j) => mix(v, r[j], k));
  [U.uLight, U.uShade, U.uDeep, U.uShoal, U.uFoam].forEach((x, j) => x.value.set(...m(a[j], b[j])));
  U.uNight.value = band ? +(canvas.dataset.night || 0) : mix(a[5], b[5], k);
}
/* where to stand: middle of the picture, how much of the kingdom fits in half its height, and how far to push it aside for the words */
const STAND = views(narrow);

const eye = new Eye(canvas, phone);
soft = eye.soft;
if (soft && pin == null && !q.has('still')) {
  if (!still) scale = 0.56;
  eye.budget = 650000;
}
canvas.addEventListener('webglcontextlost', () => canvas.classList.add('wait'));
const scene = new T.Scene(),
  talks = $('[data-ship]').map((l) => l.textContent),
  land = build(narrow, canvas.dataset.lost != null, talks.length ? talks : ['', '', '']);
land.at = AT;
scene.add(sea);
measured();
land.bridges();
touched();
for (const i of land.isles) scene.add(i.done());
const beam = new T.Mesh(
  (() => {
    const g = new T.BufferGeometry(),
      P = [],
      A = [];
    for (const s of [-1, 1]) {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n - 0.5) * 0.34,
          b = ((i + 1) / n - 0.5) * 0.34;
        P.push(
          0,
          0,
          0,
          Math.sin(a) * 46 * s,
          -3,
          Math.cos(a) * 46 * s,
          Math.sin(b) * 46 * s,
          -3,
          Math.cos(b) * 46 * s,
        );
        A.push(1, 0, 0, 1, 0, 0, 1, 0, 0);
        A.splice(-9, 9, 1, 0, 0);
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    const k = new Float32Array(P.length / 3).map((_, i) => (i % 3 ? 0 : 1));
    g.setAttribute('k', new T.BufferAttribute(k, 1));
    return g;
  })(),
  new T.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader:
      'attribute float k;varying float K;void main(){K=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform float uNight;varying float K;void main(){gl_FragColor=vec4(vec3(1.,.86,.55)*K*(.22+.5*uNight),1.);}',
  }),
);
beam.layers.set(1);
eye.cam.layers.enable(1);
scene.add(beam);

const sound = band ? null : new Sound(plan);
const w = {
  say: (name, o) => sound?.play(name, o),
  phone: phone || band,
  narrow,
  beam,
  shake: 0,
  flash: 0,
  end: 0,
  pointer: null,
  lift: [], // how far each ship's flags are out, and how far they should be
  want: [],
  age: (i) => U.uT.value - U.uBorn.value[i],
  born(x, z) {
    let b = 0,
      m = 9;
    for (let i = 0; i < 4; i++) {
      const d = Math.hypot(x - AT[i].x, z - AT[i].z) / AT[i].r;
      if (d < m) {
        m = d;
        b = i;
      }
    }
    return w.age(b);
  }, // how many seconds of building the island under (x, z) has had
  calm(x, z, y) {
    const X = x - view.x,
      Z = z - view.z,
      a = (Math.abs(X - Z) * 0.707) / ((view.half * W) / H),
      b = Math.abs(y * 0.866 - (X + Z) * 0.3536) / view.half;
    return smooth(0.86, 1.08, Math.max(narrow ? a * 0.55 : a, b));
  }, // clouds keep to the edges of the picture
  save: band
    ? null
    : (l) => {
        try {
          localStorage.setItem(KEY, JSON.stringify(l));
        } catch {}
      },
};
const life = new Life(scene, land, w),
  view = { x: 0, z: 0, half: 20, shape: 1, wide: 50, deep: 80, p: new T.Vector3() };
if (!band)
  try {
    const l = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(l) && l.length) {
      life.mine = l
        .filter((b) => Array.isArray(b) && b.length === 5 && b.every(Number.isFinite))
        .slice(-70)
        .map(([x, z, n, isle, y]) => ({ x, z, n: clamp(n, 0, 4), land: !!isle, y, t: still ? -20 : 0.8 }));
      life.regrow = true;
    }
  } catch {}
if (life.regrow) {
  const { stamp, lamp } = await import('./kingdom/engine.js');
  for (const b of life.mine) {
    if (b.land)
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
          if (Math.abs(i) + Math.abs(j) < 4)
            stamp(
              b.x + i - 0.5,
              b.z + j - 0.5,
              b.x + i + 0.5,
              b.z + j + 0.5,
              Math.abs(i) + Math.abs(j) > 2 ? 0.5 : 1,
              true,
            );
    if (b.n) {
      stamp(b.x - 1, b.z - 1, b.x + 1, b.z + 1, b.y + 1.2);
      lamp(b.x + 1.6, b.z + 1.6, 4, 0.8);
    }
  }
  measured();
  life.rebuild();
}

/* the page */
const stops = $('.stop');
const resumePlace = !band && pin === null ? onRestart(() => u) : null;
let fits = [];
const ROOM = [0.695, 0.47, 0.425, 0.345, 0.655]; // how much of a tall phone each stop leaves above its words. A shorter phone leaves less, so there the island is drawn smaller and higher
function measure() {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  if (narrow)
    fits = stops.map((s, i) => {
      const c = s.querySelector('.copy'),
        st = getComputedStyle(c),
        top =
          st.position === 'sticky'
            ? innerHeight - parseFloat(st.bottom) - c.offsetHeight
            : c.getBoundingClientRect().top - s.getBoundingClientRect().top;
      return clamp(top / H / ROOM[i], 0.5, 1);
    });
  const y = scrollY;
  tops = stops.map((s) => {
    const r = s.getBoundingClientRect();
    return r.top + y + Math.max(0, r.height - innerHeight) / 2;
  });
  eye.size(W, H, Math.min(devicePixelRatio || 1, still ? 2 : phone ? 2 : 1.75) * scale);
}
function where() {
  if (pin != null) return pin;
  if (band || !tops.length) return +(canvas.dataset.at || 0);
  const y = scrollY;
  let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i++;
  return i >= tops.length - 1 ? tops.length - 1 : i + clamp((y - tops[i]) / (tops[i + 1] - tops[i]));
}
function stand(dt) {
  const i = clamp(Math.floor(u), 0, STAND.length - 2),
    f = u - i,
    k = smooth(0.06, 0.62, f),
    a = STAND[i],
    b = STAND[i + 1],
    m = a.map((v, j) => mix(v, b[j], k)),
    hop = Math.sin(clamp((f - 0.06) / 0.56) * Math.PI) * (i === 2 ? 5 : 2.5) * (i < 3 ? 1 : 0);
  let half = m[2] + hop;
  if (!narrow && !band) half *= Math.max(1, 1.56 / (W / H));
  if (band) half = +(canvas.dataset.half || 9);
  if (narrow) {
    // Leave the V, as well as the first tower, on screen on tall phones.
    const opening = i === 0 ? 1 - k : 0;
    half *= Math.max(1, (0.455 + 0.094 * opening) / (W / H));
    m[0] += 0.38 * opening;
    m[1] -= 0.38 * opening;
  }
  const room = fits.length ? mix(fits[i], fits[i + 1], k) : 1;
  half /= room;
  view.x = m[0] + (1 - room) * half * 1.414;
  view.z = m[1] + (1 - room) * half * 1.414;
  if (!narrow && !band) {
    const side = [0, -0.5, 1, -1, 0],
      over = clamp(520 / W - 0.36, 0, 0.3),
      tight = over * mix(side[i], side[i + 1], k),
      up = i ? 0 : over * (1 - k);
    half *= 1 + Math.abs(tight) * 0.7 + up * 1.4;
    view.x += up * half * 1.3;
    view.z += up * half * 1.3;
    view.x += ((tight * half * W) / H) * 0.8;
    view.z -= ((tight * half * W) / H) * 0.8;
  }
  view.half = half; // a small window: the words take more of it, so the island steps aside
  if (band) {
    const [x, z, side] = canvas.dataset.spot.split(',').map(Number),
      k = (W / H > 1.4 ? ((half * W) / H) * side : 0) / Math.SQRT2;
    view.x = x - k;
    view.z = z + k;
  }
  const a2 = (view.shape = W / H);
  view.wide = half * a2 * Math.SQRT2 + 7;
  view.deep = half * 2 * Math.SQRT2 + 26;
  view.p.set(view.x, 0, view.z);
  const j = w.shake * half * 0.02;
  eye.half = half;
  eye.to
    .set(view.x, 1, view.z)
    .addScaledVector(VIEW.r, still ? 0 : j * Math.sin(now * 51))
    .addScaledVector(VIEW.u, still ? 0 : j * Math.sin(now * 43));
  if (!still && !band)
    eye.to
      .addScaledVector(VIEW.r, 0.35 * Math.sin(now * 0.21))
      .addScaledVector(VIEW.u, 0.25 * Math.sin(now * 0.17));
  w.end = smooth(3.3, 3.9, u);
  w.shake *= Math.exp(-dt * 3.2);
  eye.aim();
}
/* the building: an island's age is set by how far you have scrolled towards it, and only ever goes up. the city builds itself as you arrive */
const DONE = 3.4,
  ages = [0, 0, 0, 0];
function grow(dt) {
  for (let i = 0; i < 4; i++) {
    let a = ages[i];
    if (still || band || pin != null) a = 30;
    else if (a < DONE) {
      if (i === 0) a += dt * 1.35;
      else {
        const p = clamp((u - i + 0.74) / 0.66),
          goal = p * DONE;
        if (goal > a) a = Math.min(goal, a + dt * 5);
        if ((p > 0.15 && u - i < 0.6) || p >= 1) a += dt * (p >= 1 ? 2 : 0.4);
      }
    } else a += dt;
    ages[i] = a;
    U.uBorn.value[i] = U.uT.value - a;
    land.isles[i].group.visible =
      Math.abs(AT[i].x - AT[i].z - (view.x - view.z)) < view.wide + AT[i].r * 2.1 &&
      Math.abs(AT[i].x + AT[i].z - (view.x + view.z)) < view.deep + AT[i].r * 2;
  }
}
function step(dt, real = dt) {
  now += dt;
  U.uT.value = now + 30;
  life.t = now + 30 - dt;
  stand(dt);
  hourAt(u);
  if (w.flash > 0.01) {
    U.uLight.value.addScalar(w.flash * 0.16);
    U.uShade.value.addScalar(w.flash * 0.2);
    w.flash *= Math.exp(-dt * 7);
  }
  grow(real);
  w.want.forEach((v, i) => (w.lift[i] = mix(w.lift[i] ?? 0, v, Math.min(1, dt * 6))));
  if (Math.abs(u - 1) < 0.2 && !life.bomb.lit && !life.bomb.away && w.age(1) > DONE && !w.rung && !still) {
    w.wait = (w.wait || 0) + dt;
    if (w.wait > 7) {
      w.rung = true;
      life.light();
    }
  }
  life.tick(dt, view);
  if (!band) carry();
  if (pin === null && !still && !band) meet();
}
/* the dragon comes by himself once, close to you, the first time you go from one island to the next */
let met = false,
  been = null;
function meet() {
  const f = u - Math.floor(u),
    going = been !== null && Math.abs(u - been) > 0.0005;
  been = u;
  if (!met && going && f > 0.35 && f < 0.85) met = life.visit();
}

const boards = $('[data-cloud]');
function carry() {
  const l = [];
  for (const b of boards) {
    const r = b.getBoundingClientRect();
    if (r.bottom < -80 || r.top > H + 80 || !r.width) continue;
    b.k = still ? 1 : clamp((b.k ?? 0) + 0.035);
    l.push({ x: r.left, y: r.top, w: r.width, h: r.height, k: smooth(0, 1, b.k) });
  }
  life.carry(l, eye, W, H, now);
}

/* A tap wakes the king, launches lanterns or calls the pair on the quay. On open ground it builds, and anywhere else, sea or walls, it calls the dragon. */
const spotAt = (x, y) => eye.spot(x, y);
function act(p, x, y) {
  const [bx, by, bz] = land.spots.bomb,
    [X, Y] = eye.on(bx, by + 2.4, bz),
    unit = H / 2 / view.half; // one tile on the screen
  if (w.age(1) > 2) {
    if (life.duo.tapped(x, y, unit, eye)) return;
    if (Math.hypot(x - X, y - Y) < (life.bomb.away ? 4.3 : 2.8) * unit)
      return life.bomb.away ? life.ripple() : life.light();
  }
  if (!p) return;
  if (land.spots.king && Math.hypot(p.x - land.spots.king[0], p.z - land.spots.king[2]) < 3 && p.y > 4) {
    life.kingT = life.t + 4;
    life.say('king', ...[0, 2].map((i) => land.spots.king[i]));
    life.dust(...land.spots.king, 14, hex('#ffc93c'));
    return;
  }
  if (U.uNight.value > 0.85) {
    life.say('lantern', p.x, p.z);
    for (let i = 0; i < 9; i++)
      life.lanterns.push({
        x: p.x + (life.r() - 0.5) * 5,
        y: p.y + 0.5 + life.r(),
        z: p.z + (life.r() - 0.5) * 5,
        s: 0.4 + life.r() * 0.25,
        k: life.r() * 9,
        t: 0,
      });
  }
  if (!life.build(p)) life.strike(p);
}
if (!band) {
  addEventListener('click', (e) => {
    if (
      e.target.closest('a, button, label, input, .copy p, .copy li, .copy h2, .copy h3') ||
      getSelection()?.toString()
    )
      return;
    act(spotAt(e.clientX, e.clientY), e.clientX, e.clientY);
    after();
  });
  function after() {
    if (!still) return;
    redraw();
  }
  $('[data-light]').forEach((b) =>
    b.addEventListener('click', () => {
      // A second tap can arrive before the next paint.
      swap(apps);
      life.light();
      after();
    }),
  );
  $('[data-ship]').forEach((l) => {
    const i = +l.dataset.ship;
    for (const [e, v] of [
      ['focusin', 1],
      ['focusout', 0],
    ])
      l.addEventListener(e, () => {
        if (v && !w.want[i]) w.say('ship');
        w.want[i] = v;
      });
  });
  life.crest.still = still;
  life.crest.live = pin === null && !still;
  const action = document.querySelector('[data-light]');
  function rename({ app }) {
    if (!action || !app) return;
    action.textContent = app.spell?.length
      ? 'Light the bomb'
      : ({ attract: 'Pull the carts', orbit: 'Swing the moons', pour: 'Make it rain' }[app.motion] ??
        'Shake the blocks');
  }
  function swap({ app }) {
    const game = !!app?.spell?.length;
    if (!app || life.crest.app === (game ? null : app)) return;
    life.show(app, game);
    if (still || pin !== null) redraw();
  }
  if (apps.app) {
    rename(apps);
    if (!apps.app.spell?.length) life.show(apps.app, false);
  }
  apps.on(rename);
  apps.onFrame(swap);
}

/* the clock */
const shown = () => {
  const r = canvas.getBoundingClientRect();
  return !document.hidden && r.bottom > 0 && r.top < innerHeight;
};
function paint() {
  eye.draw(scene, still || !(frame++ % (band ? 4 : slow > 0 ? 2 : 1)));
}
function loop(t) {
  pending = 0;
  if (!shown()) {
    last = 0;
    return;
  }
  schedule();
  const gap = last ? t - last : 16;
  last = t;
  u = where();
  if (Math.round(u) !== here) sound?.mood((here = Math.round(u)));
  step(Math.min(gap, 60) / 1000, Math.min(gap, 400) / 1000);
  paint();
  if (gap < 1500 && now > 3) {
    if (gap > 26) {
      slow++;
      fast = 0;
    } else {
      fast++;
      if (fast > 90) slow = 0;
    }
    if (slow > 22 && scale > 0.45) {
      scale *= 0.82;
      slow = 1;
      measure();
      paint(); // a new size empties the canvas
    }
  }
}
let pending = 0,
  repaint = 0;
function redraw() {
  if (repaint || document.hidden) return;
  repaint = requestAnimationFrame(() => {
    repaint = 0;
    u = where();
    step(0.05);
    paint();
  });
}
function schedule() {
  if (!pending && !document.hidden && shown()) pending = requestAnimationFrame(loop);
}
function resume() {
  if (!shown()) {
    cancelAnimationFrame(pending);
    cancelAnimationFrame(repaint);
    pending = repaint = last = 0;
    return;
  }
  if (still || pin != null) redraw();
  else schedule();
}
function again() {
  if (!band && pin == null && narrow !== innerWidth < innerHeight * 0.9) return startOver();
  measure();
  if (still || pin != null) {
    u = where();
    step(0);
  }
  paint();
} // a picture that stands still has to be drawn again whenever its size changes, or it goes blank
if (eye.r.getContext().getExtension('KHR_parallel_shader_compile')) await compileScene(eye.r, scene, eye.cam);
addEventListener('resize', again);
addEventListener('load', again);
document.fonts?.ready.then(again);
measure();
resumePlace?.((at) => {
  const page = clamp(at, 0, tops.length - 1),
    nearest = Math.round(page);
  show(Math.abs(page - nearest) < 0.22 ? nearest : page);
});
u = where();
if (still || pin != null) {
  const warm = still ? 1 : +(q.get('warm') || 60);
  u = where();
  if (pin != null) show(pin);
  for (let i = 0; i < warm; i++) step(0.05);
  if (still) {
    measured();
    touched();
  }
  paint();
  if (still && pin == null && !band) addEventListener('scroll', redraw, { passive: true });
} else schedule();
if (band) addEventListener('scroll', resume, { passive: true });
document.addEventListener('visibilitychange', resume);
root.classList.add('lit');
if (pin != null || still) document.title += ' ready';
function show(v) {
  const i = Math.min(tops.length - 1, Math.floor(v));
  scrollTo({ top: mix(tops[i], tops[Math.min(tops.length - 1, i + 1)], v - i), behavior: 'instant' });
}
window.world = {
  run(n) {
    for (let i = 0; i < n; i++) step(0.05);
    paint();
  },
  life,
  w,
  eye,
};
window.photograph = (v, warm = 40) => {
  pin = v;
  u = v;
  show(v);
  for (let i = 0; i < warm; i++) step(0.05);
  paint();
  return [eye.r.info.render.triangles, eye.r.info.render.calls];
};
