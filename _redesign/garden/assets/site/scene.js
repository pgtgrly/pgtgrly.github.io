/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A garden of sand, seen from above. Scrolling walks down it, a wide rake goes ahead of you, and the year turns: with the garden, and with every line you rake yourself.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { V, Many, mesh, at, box, can } from './kit/geo.js';
import { Look, stuff } from './kit/look.js';
import { motes, Sparks } from './kit/nature.js';
import { Sand, grain } from './sand.js';
import {
  surfaces,
  slab,
  boulderish,
  tufts,
  trees,
  Litter,
  wideRake,
  handRake,
  HALF,
  paper,
  tiles,
  mark,
  veranda,
  tea,
} from './things.js';
import { Cat, Heron, Frog, fizz } from './creatures.js';
import { letter, fold } from './raking.js';
import { sounds } from './sound.js';

const root = document.documentElement,
  cv = document.querySelector('.sand'),
  band = cv.dataset.sand === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  phone = Math.min(innerWidth, innerHeight) < 560,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];
const look = new Look(cv, { still }),
  scene = new T.Scene(),
  FOV = 25,
  cam = new T.PerspectiveCamera(FOV, 1, 0.5, 160),
  rest = new T.PerspectiveCamera(FOV, 1, 0.5, 160),
  gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
if (soft && !still && !pinned) look.scale = 0.5;
look.samples = soft && !still && !pinned ? 0 : phone ? 2 : 4;
cv.addEventListener('webglcontextrestored', () => location.reload());
const sand = new Sand(look, { soft }),
  snd = sounds(),
  r = rng(9),
  mouse = { x: 0, y: 0, px: 0, py: 0, on: false, near: false };
const { Pond } = band ? {} : await import('./pond.js');
const w = {
  T,
  look,
  sunC: V(5, 5, 4),
  deep: 11,
  hx: 1e4,
  hz: 1e4,
  scene,
  cam,
  sand,
  phone,
  still,
  soft,
  mouse,
  sound: snd,
  t: 0,
  zc: 0,
  span: 16,
  wind: { value: 0 },
  time: { value: 0 },
  uLeaf: { value: 0 },
  uBloom: { value: 1 },
  quiet: () => false,
  lift: () => 0,
};
const parts = $$('.part'),
  plots = parts.map((p) => $('.plot', p)),
  LAST = Math.max(0, parts.length - 1);
// how far the camera leans at each stop, and the time of year there
const LEAN = [25, 31, 29, 33, 28, 35],
  SEASON = [0, 0.85, 1.5, 2.36, 3.62, 4.0],
  at7 = (a, u) => {
    const i = clamp(Math.floor(u), 0, a.length - 1),
      j = Math.min(i + 1, a.length - 1);
    return mix(a[i], a[j], smooth(0.12, 0.88, u - i));
  };
let W = 0,
  H = 0,
  PX = 90,
  D = 20,
  stride = 13,
  pin = pinned ? +q.get('u') : null,
  u = 0,
  seen = -9,
  front = -1e9,
  fv = 0,
  extra = 0,
  extraAt = 0,
  extraU = 0,
  sit = 0,
  sitting = false,
  sitY = 0,
  shake = 0,
  flash = 0,
  year = 0,
  snowWas = 0,
  movers = [],
  shapes = [],
  quiets = [],
  isles = [],
  built = false,
  ready = false,
  arrived = {},
  idle = 0;

/* the light of each season: [time of year, how high the sun is, its colour and strength, the sky above, the sky low down, how much light comes from the sky, exposure] */
const LIGHT = [
  [0, 27, [1, 0.86, 0.69], 5.6, [0.26, 0.4, 0.66], [0.84, 0.8, 0.76], 0.62, 1.0],
  [0.9, 36, [1, 0.92, 0.78], 5.4, [0.2, 0.38, 0.68], [0.8, 0.84, 0.84], 0.66, 0.96],
  [1.6, 31, [1, 0.88, 0.68], 5.6, [0.24, 0.38, 0.62], [0.88, 0.82, 0.7], 0.6, 0.97],
  [2.35, 22, [1, 0.74, 0.46], 6.6, [0.3, 0.38, 0.58], [0.95, 0.76, 0.56], 0.58, 1.0],
  [3.2, 19, [1, 0.84, 0.7], 4.6, [0.36, 0.48, 0.7], [0.76, 0.8, 0.9], 0.8, 0.92],
  [3.7, 23, [1, 0.86, 0.7], 5.0, [0.3, 0.44, 0.68], [0.82, 0.82, 0.84], 0.72, 0.97],
  [4, 27, [1, 0.86, 0.69], 5.6, [0.26, 0.4, 0.66], [0.84, 0.8, 0.76], 0.62, 1.0],
];
const AZ = (219 * Math.PI) / 180,
  dir = V(),
  sun = new T.DirectionalLight('#fff', 5),
  aim = new T.Object3D(),
  SM = phone ? 1024 : 2048;
scene.add(sun, aim);
sun.target = aim;
sun.castShadow = true;
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0004;
sun.shadow.radius = 2;
const light = (s) => {
  let i = 0;
  while (i < LIGHT.length - 2 && s > LIGHT[i + 1][0]) i++;
  const a = LIGHT[i],
    b = LIGHT[i + 1],
    k = clamp((s - a[0]) / (b[0] - a[0]));
  return a.map((v, j) => (Array.isArray(v) ? v.map((x, n) => mix(x, b[j][n], k)) : mix(v, b[j], k)));
};
scene.add(look.sky());
look.dome.visible = false;
function hour(s) {
  const L = light(s),
    el = (L[1] * Math.PI) / 180,
    S = look.skyU,
    set = (l) => {
      S.uZen.value.set(...l[4]);
      S.uHor.value.set(...l[5]);
      S.uLow.value.set(0.42, 0.36, 0.28);
      S.uGlow.value.set(l[2][0] * 0.8, l[2][1] * 0.55, l[2][2] * 0.35);
      S.uDisc.value.set(9, 7.5, 5.5);
      S.uCloud.value.set(0.42, 1.1, 0.004, 0.85);
      S.uCloudC.value.set(1.1, 1.02, 0.94);
      S.uCloudD.value.set(...l[5].map((v) => v * 0.72));
    };
  dir.set(Math.sin(AZ) * Math.cos(el), Math.sin(el), Math.cos(AZ) * Math.cos(el));
  S.uSun.value.copy(dir);
  S.uTime.value = w.t;
  const key = Math.round(s * 5) % 20;
  if (w.key !== key && !w.spin) {
    w.key = key;
    set(light(key / 5));
    scene.environment = look.envFor(key);
  }
  set(L);
  scene.environmentIntensity = L[6];
  sun.color.setRGB(...L[2]);
  sun.intensity = L[3];
  look.U.uSunD.value.copy(dir);
  look.U.uSunC.value.set(...L[2]);
  sand.u.uSunH.value.copy(dir);
  w.ex = L[7];
  w.lightNow = L;
}

/* the camera */
const stand = (c, z, lean, ox = 0, oz = 0) => {
  const p = (lean * Math.PI) / 180;
  c.position.set(ox, D * Math.cos(p), z + D * Math.sin(p) + oz);
  c.up.set(0, 1, 0);
  c.lookAt(ox * 0.25, 0, z);
  c.updateMatrixWorld();
};
const ray = new T.Raycaster(),
  nd = new T.Vector2(),
  flat = new T.Plane(V(0, 1, 0), 0),
  under = (c, x, y, h = 0, out = V()) => {
    nd.set((x / W) * 2 - 1, 1 - (y / H) * 2);
    ray.setFromCamera(nd, c);
    flat.constant = -h;
    return ray.ray.intersectPlane(flat, out) || out.set(0, h, c.position.z - 60);
  },
  A0 = V(),
  pxAt = (c, p) =>
    H / 2 / Math.tan((c.fov * Math.PI) / 360) / -A0.copy(p).applyMatrix4(c.matrixWorldInverse).z;

/* what stands in the garden */
const S = surfaces(w),
  pond = (w.pond = Pond ? new Pond(w, S) : null),
  still0 = new T.Group(),
  ground = new T.Mesh(new T.PlaneGeometry(90, 150).rotateX(-Math.PI / 2), sand.skin(grain(look)));
ground.receiveShadow = true;
ground.frustumCulled = false;
scene.add(ground, still0);
const rake = handRake(S);
scene.add(rake);
const hand = { x: 0, z: 0, tx: 0, tz: 0, a: 0, y: 0, down: false, lift: 0, len: 0, part: -1 };
let big = null,
  petals = null,
  fallen = null,
  grove = null,
  snowfall = null,
  wall = null,
  smoke = null,
  steam = null,
  spark = null,
  cat = null;
const mossUp = (x, z) => {
  let h = 0;
  for (const [a, b, c, d] of isles) {
    const X = (x - a) / c,
      Z = (z - b) / d,
      l = Math.hypot(X, Z);
    if (l < 1) h = Math.max(h, 0.02 + 0.3 * (1 - Math.exp((l - 1) * Math.min(c, d) * 2.2)));
  }
  return h;
};
w.moss = mossUp;
w.lift = (x, z) => pond?.lift(x, z) ?? mossUp(x, z);
w.quiet = (x, z) => {
  for (const [a, b, c, d] of quiets) if (Math.abs(x - a) < c && Math.abs(z - b) < d) return true;
  return false;
};

/* stones: [across, down, half width, height, half depth, how deep it stands, seed], in their own patch of moss or straight in the sand */
const ROCKS = {
  three: {
    size: [4.6, 3.2],
    moss: [[-0.25, 0.0, 1.62, 0.98]],
    stones: [
      [-0.62, -0.18, 0.6, 1.02, 0.5, 0.42, 3],
      [0.42, 0.1, 0.74, 0.46, 0.54, 0.16, 8],
      [-1.42, 0.42, 0.3, 0.24, 0.26, 0.16, 5],
      [1.92, 0.62, 0.36, 0.25, 0.3, 0.06, 12],
    ],
  },
  moss: {
    size: [4.4, 3.2],
    moss: [[0.1, 0, 1.75, 1.05]],
    stones: [
      [0.35, -0.15, 0.62, 0.5, 0.48, 0.26, 14],
      [-0.62, 0.28, 0.34, 0.26, 0.3, 0.2, 4],
    ],
  },
  last: {
    size: [4.2, 3.2],
    moss: [[-0.1, 0.1, 1.7, 1.02]],
    stones: [
      [-0.45, -0.1, 0.78, 0.62, 0.56, 0.26, 25],
      [0.62, 0.28, 0.42, 0.32, 0.38, 0.2, 11],
    ],
  },
};
const rocks = new Map();
let fauna = {};

function lay() {
  if (!W || !H) return;
  for (const c of [...still0.children]) {
    still0.remove(c);
    c.traverse((o) => {
      if (o.geometry && o.userData.mine) o.geometry.dispose();
    });
  }
  movers = [];
  shapes = [];
  quiets = [];
  isles = [];
  fauna = {};
  const own = (g, m) => {
    const o = mesh(g, m);
    o.userData.mine = true;
    return o;
  };
  const stoneAt = (kind, cx, cz, k) => {
    const R = ROCKS[kind],
      g = new T.Group();
    for (const [x, z, a, b] of R.moss) {
      isles.push([cx + x * k, cz + z * k, a * k, b * k]);
      shapes.push([cx + x * k, cz + z * k, a * k, b * k, 4, 0, 0, 0]);
    }
    R.stones.forEach(([x, z, a, h, b, y, seed], i) => {
      const X = cx + x * k,
        Z = cz + z * k,
        m = own(boulderish(seed, a * k, h * k, b * k, 0), S.granite);
      m.position.set(X, y * k, Z);
      m.rotation.y = seed;
      g.add(m);
      quiets.push([X, Z, a * k * 0.8, b * k * 0.8]);
      if (mossUp(X, Z) < 0.05) shapes.push([X, Z, a * k * 0.97, b * k * 0.97, 3, 0, seed, 0]);
    });
    still0.add(g);
    return g;
  };
  if (band) {
    const zc = 0;
    stand(rest, zc, 34);
    const wide = under(rest, W, H / 2).x,
      k = phone ? 0.95 : 1.15;
    stoneAt('three', wide * 0.46, -0.1, k);
    stoneAt('moss', -wide * 0.62, 0.5, k * 0.8);
    const st = under(rest, W * 0.3, H * 0.4);
    shapes.push([st.x, st.z, 0.34, 0.28, 3, 0, 0, 0]);
    const m = own(boulderish(9, 0.36, 0.26, 0.3), S.granite);
    m.position.set(st.x, 0.06, st.z);
    still0.add(m);
  }
  parts.forEach((part, i) => {
    const zc = i * stride;
    stand(rest, zc, LEAN[i]);
    const un = (x, y, h) => under(rest, x, y, h),
      els = $$('.raked, [data-on]', part);
    for (const e of els) {
      e.style.transform = '';
    }
    const box4 = (e, h = 0) => {
      const b = e.getBoundingClientRect(),
        c = un((b.left + b.right) / 2, (b.top + b.bottom) / 2, h).clone(),
        l = un(b.left, (b.top + b.bottom) / 2, h).x,
        rr = un(b.right, (b.top + b.bottom) / 2, h).x,
        t = un((b.left + b.right) / 2, b.top, h).z,
        bt = un((b.left + b.right) / 2, b.bottom, h).z;
      return { b, c, w: rr - l, d: bt - t, z: (t + bt) / 2, x: (l + rr) / 2, t, bt };
    };
    const move = (e, c, b, a = 0) => {
      if (a) e.style.transform = `rotate(${a}rad)`;
      movers.push({
        e,
        i,
        P: c.clone(),
        x: (b.left + b.right) / 2,
        y: (b.top + b.bottom) / 2,
        s: pxAt(rest, c),
        a,
        was: '',
      });
    };
    for (const e of $$('.raked', part)) {
      const { b, c } = box4(e),
        name = e.classList.contains('name'),
        narrow = W < H,
        L = letter(e.dataset.rake ? e.dataset.rake.split('|') : fold(e.textContent.trim(), 3), {
          gap: name ? 0.2 : 0.22,
          lead: name ? 1.26 : 1.36,
        }),
        sx = Math.min(b.width / L.w, name ? 1e9 : b.height / (L.h + L.low)),
        sy = name ? Math.min(sx * (narrow ? 1.75 : 1.12), b.height / (L.h + 0.2)) : sx,
        wt = (name ? 0.092 : e.dataset.rake ? 0.094 : 0.108) * Math.min(sx, sy),
        y0 = name || narrow ? wt : (b.height - sy * (L.h + L.low)) * 0.5;
      if (name) w.name = { sx, sy, L, b };
      for (const s of L.strokes)
        for (let k = 1; k < s.length; k++) {
          const p0 = un(
              b.left + wt + s[k - 1][0] * sx * (1 - (2 * wt) / (L.w * sx)),
              b.top + y0 + s[k - 1][1] * sy,
            ).clone(),
            p1 = un(b.left + wt + s[k][0] * sx * (1 - (2 * wt) / (L.w * sx)), b.top + y0 + s[k][1] * sy);
          shapes.push([p0.x, p0.z, p1.x, p1.z, 0, wt / pxAt(rest, p0), 0, 0]);
        }
      if (!name) {
        const o = box4(e);
        quiets.push([
          o.x - o.w / 2 + (((L.w * sx) / b.width) * o.w) / 2,
          o.z,
          (((L.w * sx) / b.width) * o.w) / 2 + 0.1,
          o.d / 2 + 0.1,
        ]);
      }
      move(e, c, b);
    }
    for (const e of $$('.rock', part)) {
      if (!e.offsetWidth) continue;
      const o = box4(e),
        R = ROCKS[e.dataset.rock],
        k = Math.min(o.w / R.size[0], o.d / R.size[1], 1.5);
      stoneAt(e.dataset.rock, o.x, o.z, k);
      fauna[e.dataset.rock] = [o.x, o.z, k];
    }
    $$('[data-on]', part).forEach((e, n) => {
      if (!e.offsetWidth) return;
      const on = e.dataset.on;
      if (on === 'sand') {
        const o = box4(e),
          p = 0.24;
        shapes.push([o.x, o.z, o.w / 2 + p, o.d / 2 + p, 1, 0.3, 0, 0]);
        quiets.push([o.x, o.z, o.w / 2 + 0.1, o.d / 2 + 0.1]);
        move(e, o.c, o.b);
      }
      if (on === 'slab') {
        const h = e.closest('nav') ? 0.11 : 0.17,
          o = box4(e, h),
          m = own(slab(o.w, o.d, h, i * 7 + n + 1), S.slate);
        m.position.set(o.x, 0, o.z);
        still0.add(m);
        shapes.push([o.x, o.z, o.w / 2, o.d / 2, 2, 0.12, 0, 0]);
        quiets.push([o.x, o.z, o.w / 2, o.d / 2]);
        move(e, o.c, o.b);
      }
      if (on === 'paper') {
        const o = box4(e, 0.05),
          a = [-0.022, 0.016, -0.012, 0.026, -0.018, 0.03][n % 6],
          g = paper(
            w,
            S,
            o.w,
            o.d,
            ['#f3ead6', '#e9c9c0', '#d7dcc2', '#f0dca8', '#cfdadd', '#f3ead6'][n % 6],
            n + 1,
          );
        g.traverse((x) => (x.userData.mine = true));
        g.position.set(o.x, 0, o.z);
        g.rotation.y = -a;
        still0.add(g);
        quiets.push([o.x, o.z, o.w / 2, o.d / 2]);
        move(e, o.c, o.b, a);
        (fauna.paper ||= []).push(g);
      }
      if (on === 'wood') {
        const o = box4(e, 0.6),
          b0 = un(W / 2, o.b.top - Math.min(34, H * 0.04), 0.6).z;
        fauna.wood = b0;
        quiets.push([0, b0 + 4, 40, 4.1]);
        shapes.push([0, b0 + 4.02, 40, 4, 1, 0.02, 0, 0]);
        move(e, o.c, o.b);
      }
    });
    const pd = $('[data-pond]', part);
    if (pd && pond) {
      const o = box4(pd),
        keep = [];
      for (const e of $$('.raked, [data-on="sand"]', part)) {
        const b = box4(e),
          q = e.matches('.raked') ? 0.34 : 0.4;
        keep.push([b.x, b.z, b.w / 2 + q, b.d / 2 + q]);
      }
      pond.plan({ tall: W < H, L: [o.x, o.z, o.w, o.d], keep, right: w.span / 2 });
      pond.lay(isles, shapes, quiets);
    }
    const mk = $('[data-mark]', part);
    if (mk) {
      const o = box4(mk);
      fauna.mark = [o.x, o.z, (Math.min(o.w, o.d * 0.97) / 2) * 0.9];
      shapes.push([o.x, o.z, fauna.mark[2], fauna.mark[2], 3, 0, 0, 0]);
      quiets.push([o.x, o.z, fauna.mark[2] * 0.9, fauna.mark[2] * 0.9]);
    }
    const tl = $('[data-tiles]', part);
    if (tl) {
      const o = box4(tl);
      fauna.tiles = [o.x, o.z, o.w, o.d];
      quiets.push([o.x, o.z, o.w / 2, 0.7]);
    }
  });
  if (isles.length) {
    const m = tufts(w, isles);
    m.userData.mine = true;
    still0.add(m);
  }
  const z0 = -stride * 0.8,
    len = band ? 24 : stride * (LAST + 1.7);
  sand.map(shapes, sand.wide, band ? -12 : z0, len, 0.55);
  place3d();
}
let marked = null,
  word = null,
  bird = null,
  frog = null,
  cup = null,
  deck = null,
  pet = null;
function place3d() {
  // things that are made once and only moved when the page changes shape
  if (!built || band) return;
  if (fauna.mark) {
    const [x, z, R] = fauna.mark;
    if (!marked || Math.abs(marked.R / R - 1) > 0.02) {
      if (marked) scene.remove(marked.g);
      marked = mark(w, S, R);
      marked.t = -1;
      scene.add(marked.g);
    }
    marked.g.position.set(x, 0, z);
  }
  if (pond.F) {
    pond.build();
    scene.add(pond.g);
    const [x, z] = pond.where.heron;
    if (!bird) {
      bird = w.bird = new Heron(w, 0, 0, 0);
      bird.ang = 1.75;
      scene.add(bird.g);
      bird.busy = () =>
        Math.abs(u - 1) > 0.6 ||
        (pond.near &&
          w.t - pond.near.t < 1.5 &&
          Math.hypot(pond.near.x - bird.home.x, pond.near.z - bird.home.z) < 1.6);
      bird.hit = (X, Z) => {
        pond.drop(X, Z, 0.034);
        pond.scare(X, Z);
        pond.spray(X, Z, 26);
        snd.plop();
      };
      bird.landed = (X, Z) => {
        pond.drop(X, Z, 0.022);
        pond.spray(X, Z, 12);
      };
    }
    bird.home.set(x, pond.floor(x, z), z);
  }
  const home = fauna.moss || (pond.F && [...pond.mid, pond.k]);
  if (home) {
    const [x, z, k] = home,
      at = (a, b) => [x + a * k, mossUp(x + a * k, z + b * k) + 0.02, z + b * k];
    const s = fauna.moss ? [at(-1.05, 0.15), at(1.05, 0.35), at(0.1, 0.72), at(-0.3, -0.6)] : pond.seats();
    if (!frog) {
      frog = new Frog(w, s);
      scene.add(frog.mesh);
    }
    frog.spots = s;
    frog.p.set(...s[0]);
  }
  if (fauna.tiles) {
    const [x, z, tw, td] = fauna.tiles,
      s = Math.min(tw / 7.0, 1.12, td / 1.5);
    if (!word || Math.abs(word.s / s - 1) > 0.02) {
      if (word) word.all.forEach((t) => scene.remove(t));
      word = { s, all: tiles(s), f: word?.f || fizz(), er: word?.er };
      word.all.forEach((t) => scene.add(t));
      scene.add(word.f);
      word.f.scale.setScalar(s * 1.28);
      word.x = x - tw / 2 + s * 0.62;
      word.z = z;
      letters(word);
    }
    word.x = x - tw / 2 + s * 0.62;
    word.z = z;
  }
  if (fauna.wood != null) {
    if (!deck) {
      deck = veranda(w, S, 0, 34, 9);
      scene.add(deck);
      cup = tea(S);
      scene.add(cup);
      pet = w.pet = new Cat(w);
      scene.add(pet.mesh);
    }
    deck.position.z = fauna.wood;
    const right = under(rest, W * (W < H ? 0.8 : 0.82), 0, 0.6).x;
    pet.sleep(right * 0.86, 0.62, fauna.wood + (W < H ? 0.72 : 1.22));
    cup.position.set(right * 0.86 - (W < H ? 1.6 : 2.2), 0.6, fauna.wood + (W < H ? 0.5 : 1.32));
    cup.scale.setScalar(1.15);
  }
}

/* the year */
const near = (s, a, b, c, d) => smooth(a, b, s) * (1 - smooth(c, d, s));
function season(dt) {
  const base = band ? +(cv.dataset.season || 0) : at7(SEASON, u);
  if (Math.abs(u - extraU) > 0.5) {
    const to = Math.round(extra / 4) * 4;
    extraAt = to;
  }
  extra += (extraAt - extra) * Math.min(1, dt * (hand.down ? 2.5 : 1.6));
  const s = (((base + extra + leap(dt)) % 4) + 4) % 4;
  year = s;
  const U = sand.u;
  w.uBloom.value = Math.max(1 - smooth(0.35, 0.72, s), smooth(3.72, 3.98, s));
  w.uLeaf.value = near(s, 0.42, 0.95, 2.45, 2.95);
  U.uSeas.value = s;
  const sn = 0.46 * near(s, 2.92, 3.22, 3.45, 3.86);
  if (sn > snowWas + 0.004) {
    sand.settle?.(clamp((sn - snowWas) * 5));
    snowWas = sn;
  } else if (sn < snowWas) snowWas = sn;
  U.uSnow.value = sn;
  w.fallP = Math.max(
    near(s, 0.02, 0.3, 0.75, 1.25),
    0.42 * (1 - smooth(0, 0.3, s)),
    0.42 * smooth(3.85, 4, s),
  );
  w.fallL = near(s, 1.95, 2.35, 2.95, 3.35);
  w.snowing = near(s, 2.8, 3.05, 3.3, 3.55);
  hour(s);
}

/* a bang throws the year forward: winter comes at once, stays for a visitor, and then the rest of the year goes by in a few breaths */
let leapT = -1;
const leap = (dt) => {
  if (still) return w.cold ? 0.9 : 0;
  if (leapT < 0) return 0;
  leapT += dt * (Math.abs(u - 3) > 0.6 ? 4 : 1);
  w.spin = leapT > 7.8 && leapT < 12.4;
  if (leapT > 12.6) {
    leapT = -1;
    return 0;
  }
  return smooth(0.1, 1.9, leapT) * 0.9 + smooth(7.7, 12.5, leapT) * 3.1;
};

/* the hand rake follows your pointer; every bit of the way is a line in the sand */
const hp = V();
const grab = (x, y) => {
  under(cam, x, y, 0, hp);
  return hp;
};
function raking(dt) {
  const h = hand;
  h.lift += ((h.down ? 0 : 1) - h.lift) * Math.min(1, dt * 9);
  let dx = h.tx - h.x,
    dz = h.tz - h.z,
    l = Math.hypot(dx, dz);
  const v = l / Math.max(dt, 0.001);
  if (h.down && l > 0.02) {
    const n = Math.max(1, Math.ceil(l / 0.16));
    const a = Math.atan2(dx, dz);
    let e = a - h.a;
    e = Math.atan2(Math.sin(e), Math.cos(e));
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      e -= e * Math.min(1, (l / n) * 3);
      h.a = a - e;
      sand.mark(
        h.x + dx * k,
        h.z + dz * k,
        a,
        l / n + 0.05,
        HALF * Math.max(0.3, Math.abs(Math.cos(e))),
        0,
        0.97,
        r(),
      );
    }
    petals?.push(h.tx, h.tz, (dx / l) * 2.2, (dz / l) * 2.2, 0.62);
    fallen?.push(h.tx, h.tz, (dx / l) * 2.2, (dz / l) * 2.2, 0.62);
    frog?.scare(h.tx, h.tz);
    if (cat) cat.scare(h.tx, h.tz);
    if (bird && Math.hypot(h.tx - bird.home.x, h.tz - bird.home.z) < 1.3) bird.fly();
    if (pond?.inside(h.tx, h.tz)) pond.trail(h.tx, h.tz);
    h.x = h.tx;
    h.z = h.tz;
    h.len += l;
    extraAt += l * 0.03;
    extraU = u;
    snd.rake(Math.min(5, v));
    idle = 0;
  } else snd.rake(0);
  rake.position.set(h.x, 0.055 + h.lift * (h.held ? 0.12 : -0.03), h.z);
  rake.rotation.set(0, h.a, 0);
  rake.visible = !band && !sitting;
}

/* the stone that is not a stone */
function boom() {
  if (still) {
    w.cold = !w.cold;
    run(30);
    return;
  }
  if (marked && marked.t < 0 && leapT < 0) {
    marked.t = 0;
    marked.done = false;
    snd.knock();
  }
}
function bang(dt) {
  const m = marked;
  if (!m) return;
  const vis = Math.abs(m.g.position.z - w.zc) < 13;
  m.g.visible = vis;
  if (!vis) return;
  const here = Math.abs(u - 3) < 0.3;
  if (here) {
    arrived.bomb = (arrived.bomb || 0) + dt;
    if (arrived.bomb > 4.5 && !arrived.gone && !still && !pinned) {
      arrived.gone = true;
      boom();
    }
  }
  const hum = 0.5 + 0.5 * Math.sin(w.t * 2.3);
  m.cm.emissiveIntensity = hum * hum * 0.12;
  m.sm.emissiveIntensity = 0.05;
  const B = m.B,
    R = m.R;
  if (m.t < 0) return;
  const was = m.t;
  m.t += dt;
  const t = m.t,
    X = m.g.position.x,
    Z = m.g.position.z;
  if (t < 1.25) {
    const k = t / 1.25;
    B.position.copy(m.rest).add(A0.set(Math.sin(t * 71) * 0.03 * k, 0, Math.cos(t * 63) * 0.03 * k));
    m.cm.emissiveIntensity = 1 + 22 * k * k;
    m.sm.emissiveIntensity = 7 * k;
    const s = m.star.position;
    for (let i = 0; i < 3; i++)
      spark.add(
        X + s.x + (r() - 0.5) * 0.2,
        0.2,
        Z + s.z + (r() - 0.5) * 0.2,
        (r() - 0.5) * 3,
        1.5 + r() * 3,
        (r() - 0.5) * 3,
        0.3 + r() * 0.4,
        0.022 + r() * 0.02,
        6,
        3 + r() * 2,
        0.8,
      );
  }
  if (was < 1.25 && t >= 1.25) {
    flash = 1.15;
    shake = 1;
    snd.bang();
    for (const l of m.L) {
      const d = Math.hypot(l.x + R * 0.1, l.z - R * 0.1) || 0.1,
        k = 5.5 * (0.4 + r()) * (1.25 - Math.min(1, d / R) * 0.5);
      l.vx = ((l.x + R * 0.1) / d) * k;
      l.vz = ((l.z - R * 0.1) / d) * k;
      l.vy = 1.6 + r() * 4.6;
      l.free = 1;
    }
    for (let i = 0; i < 70; i++) {
      const a = r() * TAU,
        s = 1 + r() * 3.4,
        g = 0.16 + r() * 0.2;
      smoke.add(
        X - R * 0.1 + Math.cos(a) * 0.4,
        0.3 + r() * 0.5,
        Z + R * 0.1 + Math.sin(a) * 0.4,
        Math.cos(a) * s,
        0.6 + r() * 2.2,
        Math.sin(a) * s,
        1.2 + r() * 1.8,
        0.35 + r() * 0.7,
        g * 1.3,
        g * 1.15,
        g,
      );
    }
    for (let i = 0; i < 90; i++) {
      const a = r() * TAU,
        s = 2 + r() * 8;
      spark.add(
        X - R * 0.1,
        0.6,
        Z + R * 0.1,
        Math.cos(a) * s,
        1 + r() * 5,
        Math.sin(a) * s,
        0.4 + r() * 0.7,
        0.02 + r() * 0.03,
        7,
        2.6 + r() * 2,
        0.5,
      );
    }
    m.up = 6.2;
    m.y = 0;
    m.ring = R * 1.02;
    if (frog) frog.go();
    if (cat) cat.hurry = 3.2;
    leapT = 0;
    word?.hit(X, Z);
  }
  if (t >= 1.25) {
    m.cm.emissiveIntensity = Math.max(0.6, 26 * Math.exp(-(t - 1.25) * 2));
    m.up -= 15 * dt;
    m.y = Math.max(0, m.y + m.up * dt);
    if (m.y <= 0 && m.up < 0) {
      m.up = m.up < -2 ? -m.up * 0.28 : 0;
      if (m.up) shake = Math.max(shake, 0.3);
    }
    B.position.set(m.rest.x, m.rest.y + m.y, m.rest.z);
    B.rotation.y = m.y * 0.5;
    B.rotation.z = m.y * 0.12;
    if (m.ring < R * 2.05) {
      m.ring += dt * R * 1.5;
      sand.mark(X, Z, 0, Math.max(R, m.ring), m.ring + 0.1, 2, 0.96, 0);
    }
    let moving = false;
    for (const l of m.L)
      if (l.free) {
        moving = true;
        const back = smooth(10.6, 14.4, t - l.ph * 0.12);
        if (back <= 0) {
          const f = Math.exp(-dt * (l.y > 0.1 ? 1.4 : 6));
          l.vx *= f;
          l.vz *= f;
          l.vy -= 6 * dt;
          if (l.vy < -1.1) l.vy = -1.1;
          l.x += l.vx * dt + (l.y > 0.1 ? Math.sin(w.t * 4 + l.ph) * dt * 0.5 : 0);
          l.z += l.vz * dt;
          l.y = Math.max(l.hy, l.y + l.vy * dt);
          l.ry += dt * (l.y > l.hy ? 4 : 0);
          l.free = l.y > l.hy + 0.01 ? 1 : 0.001;
        } else {
          const k = Math.min(1, dt * (1 + back * 5)),
            d = Math.hypot(l.hx - l.x, l.hz - l.z);
          l.x += (l.hx - l.x) * k + (l.hz - l.z) * k * 0.5;
          l.z += (l.hz - l.z) * k - (l.hx - l.x) * k * 0.5;
          l.y = l.hy + Math.min(0.5, d * 0.35) * (0.6 + 0.4 * Math.sin(w.t * 5 + l.ph));
          l.ry += dt * 5 * clamp(d);
          if (d < 0.03) {
            l.x = l.hx;
            l.z = l.hz;
            l.y = l.hy;
            l.free = 0;
          }
        }
      }
    m.lay();
    if (!moving && t > 14) {
      m.t = -1;
      B.position.copy(m.rest);
      B.rotation.set(0, 0, 0);
    }
  }
}

/* CAT, laid out in front of the stone. The bang tosses the letters about; the winter it brings is good for one thing: a penguin can slide in with the other two */
function letters(g) {
  const { s, all } = g;
  g.er = g.er ?? (still || pinned);
  g.at = (i) => g.x + s * 1.1 * i;
  g.y = s * 0.21 + 0.03;
  for (const [i, T_] of all.entries())
    Object.assign(T_.userData, { t: 9, h: 0, n: 0, on: i < 3 || g.er, out: false });
  g.hop = (i, h, n, wait = 0) => Object.assign(all[i].userData, { t: -wait, h, n, on: true });
  g.hit = (X, Z) => {
    g.f.userData.go = -1;
    all.forEach((T_, i) => {
      if (!T_.userData.on) return;
      const d = Math.hypot(g.at(i) - X, g.z - Z),
        wait = 0.05 + d * 0.035;
      g.hop(i, 1.5 + r() * 1.3, r() < 0.5 ? 1 : 2, wait);
      if (i > 2) T_.userData.out = true;
    });
  };
  return g;
}
function spell(dt) {
  const g = word;
  if (!g) return;
  const vis = Math.abs(g.z - w.zc) < 13;
  if (!vis) {
    g.all.forEach((t) => (t.visible = false));
    g.f.visible = false;
    if (Math.abs(g.z - w.zc) > 15 && leapT < 0 && !still && !pinned)
      for (const i of [3, 4]) Object.assign(g.all[i].userData, { on: false, out: false });
    return;
  }
  const { s, z, f: F } = g,
    edge = w.span * 0.5 + s * 3,
    T0 = still
      ? w.cold === false
        ? -1
        : 6.4
      : pinned && leapT < 0 && marked?.t < 0 && !arrived.gone
        ? 6.4
        : leapT,
    HX = g.at(4) + s * 0.5,
    come = smooth(2.3, 4.5, T0),
    dx = edge * 1.25 * (1 - come) * (1 - come),
    stood = smooth(4.7, 5.3, T0) * (1 - smooth(7.7, 8.1, T0)),
    turn = smooth(7.5, 7.9, T0),
    gone = Math.max(0, T0 - 8.0),
    out = gone * gone * 9,
    here = T0 > 2.3 && out < edge * 1.6,
    cheer = T0 > 5 && T0 < 7.3 ? Math.abs(Math.sin((T0 - 5) * 7)) : 0,
    slide = (here && T0 < 4.5) || (gone > 0 && here);
  g.all.forEach((T_, i) => {
    const d = T_.userData,
      late = i > 2;
    if (late) {
      if (still) d.on = w.cold !== false;
      else if (leapT > 2.3 && !d.out && !d.on && here) d.on = true;
    }
    d.t += dt;
    const life = Math.sqrt((8 * d.h) / 14),
      f = clamp(d.t / Math.max(0.01, life)),
      was = d.n > 0 || d.h > 0;
    let X = g.at(i),
      y = g.y,
      rx = 0,
      rz = 0;
    if (was && d.t > 0) {
      y += 4 * d.h * f * (1 - f);
      rx = f * d.n * TAU;
      if (d.out) {
        X += d.t * d.t * 6 + d.t * 7;
        rz = -d.t * 3;
        if (X > g.x + edge * 2) {
          d.on = d.out = false;
          d.h = d.n = 0;
        }
      } else if (f >= 1) {
        d.h = d.n = 0;
        snd.click();
        sand.mark(X, z, Math.PI / 2, 0.02, s * 0.62, 4, 0.6, 0);
        for (let n = 0; n < 7; n++) {
          const a = r() * TAU;
          smoke.add(
            X,
            0.1,
            z,
            Math.cos(a) * 1.6,
            0.4 + r() * 0.6,
            Math.sin(a) * 1.6,
            0.4 + r() * 0.4,
            0.06 + r() * 0.1,
            ...(w.snowing > 0.2 ? [0.9, 0.95, 1] : [0.78, 0.66, 0.5]),
          );
        }
      }
    }
    const riding = late && !still && T0 > 2.3 && T0 < 4.5 && !d.out;
    if (riding) X += dx;
    T_.visible = d.on;
    T_.position.set(X, y, z);
    T_.rotation.set(rx, [0.03, -0.04, 0.02, -0.02, 0.035][i], rz);
  });
  F.visible = here;
  if (!here) return;
  if (slide && !still) {
    const X = HX + dx + out;
    sand.mark(X + s * 0.2, z, Math.PI / 2, 0.3, s * 0.42, 4, 0.6, 0);
    if (r() < 0.85)
      smoke.add(
        X + s * (gone ? -0.6 : 1),
        0.15,
        z + (r() - 0.5) * s,
        (gone ? -1 : 1) * (1 + r() * 2),
        0.6 + r() * 1.4,
        (r() - 0.5) * 1.4,
        0.5 + r() * 0.4,
        0.05 + r() * 0.1,
        0.86,
        0.92,
        1,
      );
  }
  if (come >= 1 && !g.rang) {
    g.rang = true;
    snd.click();
    g.hop(2, 0.16, 0);
    g.hop(1, 0.12, 0, 0.07);
    g.hop(0, 0.08, 0, 0.14);
  }
  if (T0 < 3 && T0 > 0) g.rang = false;
  F.position.set(HX + dx + out + s * mix(0.92, 0.78, stood), 0.02 + cheer * 0.1 * s * stood, z);
  F.userData.pose(stood, 0.35 + 0.65 * cheer + 0.1 * Math.sin(w.t * 2.2));
  F.rotation.y += turn * Math.PI;
}

/* the cat crosses now and then */
function stroll(dt) {
  if (!cat) return;
  if (
    band &&
    !still &&
    cat.mode === 'away' &&
    document.body.classList.contains('lost') &&
    (idle += dt) > 2.5
  ) {
    idle = -40;
    const s = w.span / 2 + 1.4;
    cat.walk([
      [s, 2.2],
      [s * 0.35, 1.7, 1.5],
      [-s * 0.2, 2.1],
      [-s * 0.6, 1.9, 1],
      [-s - 1, 2.4],
    ]);
  }
  cat.step(dt);
  if (cat.mode === 'away' && !still && !band) {
    idle += dt;
    if (idle > 9 && u < LAST - 0.3) {
      idle = -26;
      route(false);
    }
  }
}
function route(from) {
  if (from !== 'hero' && pond?.made && pond.g.visible) {
    if (Math.abs(u - 1) < 0.4) cat.walk(pond.way(r() < 0.5));
    return;
  }
  const s = w.span / 2 + 1.2,
    z = w.zc,
    y = W < H ? [3.2, 2.2, 3.6] : [1.4, 2.6, 3.1];
  cat.walk(
    from === 'hero'
      ? HERO()
      : r() < 0.5
        ? [
            [s, z + y[0]],
            [s * 0.4, z + y[1], 1.8],
            [-s * 0.3, z + y[2]],
            [-s - 1, z + y[0]],
          ]
        : [
            [-s, z + y[2]],
            [-s * 0.2, z + y[1], 1.8],
            [s * 0.5, z + y[2]],
            [s + 1, z + y[0]],
          ],
    from === 'hero' ? (still || pinned ? (W < H ? 3.4 : 5.6) : 0) : 0,
  );
}
const HERO = () => {
  stand(rest, 0, LEAN[0]);
  return (
    W < H
      ? [
          [1.12, 0.585],
          [0.86, 0.6],
          [0.62, 0.565],
          [0.36, 0.575, 1.6],
          [0.1, 0.6],
          [-0.18, 0.56],
        ]
      : [
          [1.07, 0.93],
          [0.8, 0.893],
          [0.64, 0.862],
          [0.52, 0.8],
          [0.43, 0.7, 2.2],
          [0.31, 0.585],
          [0.12, 0.53],
          [-0.08, 0.47],
        ]
  ).map(([x, y, k]) => {
    const p = under(rest, x * W, y * H);
    return [p.x, p.z, k];
  });
};

/* one moment */
function tick(dt, blind) {
  w.t += dt;
  look.time += dt;
  w.wind.value = w.time.value = w.t;
  const to = pin ?? where();
  u = seen < -1 || still || pinned ? to : u + (to - u) * Math.min(1, dt * 14);
  if (Math.abs(to - u) > 1.5) u = to;
  seen = u;
  w.zc = u * stride;
  season(dt);
  if (band) w.zc = 0;
  const lean = band ? 34 : at7(LEAN, u),
    P = mouse;
  shake *= Math.exp(-dt * 3.2);
  flash *= Math.exp(-dt * 7);
  const sx = still ? 0 : 0.1 * P.px * (mouse.on ? 1 : 0),
    ox = (w.ox = (w.ox || 0) + (sx - (w.ox || 0)) * Math.min(1, dt * 3)),
    j = still ? 0 : shake * 0.1;
  stand(cam, w.zc, lean, ox + Math.sin(w.t * 61) * j, Math.sin(w.t * 53) * j);
  cam.fov = FOV;
  look.lens.focus = D;
  look.lens.blur = 0.42;
  look.lens.fog[3] = 0;
  sit += ((sitting ? 1 : 0) - sit) * (still ? 1 : Math.min(1, dt * 2.6));
  if (sit < 0.002) sit = 0;
  if (sit > 0.998) sit = 1;
  look.dome.visible = sit > 0.02;
  sand.u.uFar.value = sit > 0.3 ? w.zc - 11.4 : -1e4;
  if (wall) wall.visible = sit > 0.02;
  if (sit) low(smooth(0, 1, sit));
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  if (!band) {
    const end = under(rest2(), W / 2, H).z + 1.5;
    if (still || pinned) front = 1e9;
    else if (front < 1e8) {
      const top = w.zc - 7.6;
      if (front < top) front = top;
      const want = Math.max(0, end - front);
      fv += (Math.min(16, want * 5 + 1.5) * (want > 0 ? 1 : 0) - fv) * Math.min(1, dt * 7);
      const was = front;
      front += Math.min(want, fv * dt);
      if (front > was) {
        petals?.sweep(was, front);
        fallen?.sweep(was, front);
      }
      if (front >= (LAST + 0.5) * stride) front = 1e9;
    }
  } else front = 1e9;
  if (big) {
    big.visible = front < w.zc + 8 && sit < 0.1;
    big.position.set(0, 0, Math.min(front, 1e6));
  }
  sand.u.uFront.value.set(Math.min(front, 1e6), clamp(fv * 0.03) * 0.13 + (front < 1e8 ? 0.03 : 0), 0, 0);
  sand.move(w.zc, front);
  raking(dt);
  bang(dt);
  spell(dt);
  stroll(dt);
  if (pond?.made) {
    const up_ = bird?.up;
    w.hx = up_ ? 1e4 : bird.home.x;
    w.hz = bird.home.z;
    pond.step(dt);
    bird.prey = pond.prey(bird.home);
    snd.brook(pond.g.visible ? 1 - smooth(0.35, 0.95, Math.abs(u - 1)) : 0);
  }
  sand.step(dt);
  petals?.step(dt, w.fallP);
  fallen?.step(dt, w.fallL);
  if (bird) {
    bird.g.visible = Math.abs(bird.home.z - w.zc) < 16;
    if (bird.g.visible) bird.step(dt);
  }
  if (frog) {
    frog.mesh.visible = Math.abs(frog.p.z - w.zc) < 12;
    if (frog.mesh.visible) frog.step(dt);
  }
  if (pet) {
    const v = (deck.visible = cup.visible = Math.abs(fauna.wood - w.zc) < 12 || sit > 0.02);
    if (sit > 0.02 && u < LAST - 0.2) {
      deck.position.z = w.zc + 5.0;
    } else deck.position.z = fauna.wood;
    cup.visible = Math.abs(fauna.wood - w.zc) < 12;
    pet.mesh.visible = cup.visible;
    if (cup.visible) {
      pet.step(dt);
      if (!still && r() < dt * 7)
        steam.add(
          cup.position.x + (r() - 0.5) * 0.2,
          1.0,
          cup.position.z + (r() - 0.5) * 0.2,
          0.05,
          0.28 + r() * 0.2,
          -0.05,
          2 + r(),
          0.1 + r() * 0.14,
          1,
          0.98,
          0.94,
        );
    }
  }
  for (const g of fauna.paper || []) {
    const gu = g.userData.u.uGust,
      k = Math.max(0, Math.sin(w.t * 0.7 - g.position.x * 0.35) - 0.72) * 3;
    gu.value = still ? 0.05 : k * k;
  }
  if (grove)
    for (const o of grove.userData.all) {
      o.visible = o.userData.far ? sit > 0.02 : Math.abs(o.position.z - w.zc) < 24;
      const [, a, b] = o.children;
      a.visible = w.uLeaf.value > 0.01;
      b.visible = w.uBloom.value > 0.01;
      const c = o.userData.n;
      if (c) {
        a.count = (2.2 * c[0] * w.uLeaf.value) | 0;
        b.count = (c[1] * w.uBloom.value) | 0;
      }
      o.rotation.z = o.userData.z + (still ? 0 : 0.006 * Math.sin(w.t * 0.9 + o.position.x));
    }
  if (snowfall) {
    snowfall.visible = w.snowing > 0.02;
    snowfall.userData.u.uA.value = w.snowing;
  }
  ground.position.set(0, 0, w.zc - 30);
  const rad = band ? 9 : Math.max(8.5, w.span * 0.62 + (sit > 0.1 ? 4 : 0)),
    c = sun.shadow.camera;
  aim.position.set(0, 0, w.zc + (sit > 0.1 ? -4 : 0));
  sun.position.copy(dir).multiplyScalar(34).add(aim.position);
  if (c.right !== rad) {
    Object.assign(c, { left: -rad, right: rad, top: rad, bottom: -rad, near: 1, far: 66 });
    c.updateProjectionMatrix();
  }
  sun.shadow.normalBias = rad * 0.001;
  look.lens.exposure = w.ex * EXPO;
  look.lens.haze = clamp(flash);
  if (w.view) {
    const v = w.view;
    cam.position.set(v[0], v[1], v[2]);
    cam.lookAt(v[3], v[4], v[5]);
    cam.fov = v[6];
    look.lens.focus = Math.hypot(v[0] - v[3], v[1] - v[4], v[2] - v[5]);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  if (blind) return;
  scene.updateMatrixWorld();
  look.render(scene, cam);
  words();
  if (!w.drawn) {
    w.drawn = true;
    root.classList.add('drawn');
  }
}
const EXPO = 0.86,
  rest2 = () => {
    stand(rest, w.zc, band ? 34 : at7(LEAN, u));
    return rest;
  };
const qa = new T.Quaternion(),
  qb = new T.Quaternion(),
  pb = V();
function low(k) {
  qa.copy(cam.quaternion);
  pb.set(w.span * 0.02, 2.15, w.zc + 8.4);
  const p0 = cam.position.clone();
  cam.position.copy(pb);
  cam.lookAt(-0.3, -0.35, w.zc - 9);
  qb.copy(cam.quaternion);
  cam.position.lerpVectors(p0, pb, k);
  cam.quaternion.slerpQuaternions(qa, qb, k);
  cam.fov = mix(FOV, W < H ? 52 : 36, k);
  look.lens.focus = mix(D, 8.4, k);
  look.lens.blur = mix(0.42, 0.24, k);
  look.lens.fog = [0.86, 0.79, 0.7, 0.0045 * k];
  look.lens.fogFall = 0.1;
  look.lens.fogSky = 60;
}
Object.assign(look.lens, {
  ao: [0.55, 1.0, 90],
  grain: 0.028,
  vignette: 0.8,
  sat: 1.06,
  glow: 0.8,
  high: [1.02, 1, 0.97],
  low: [0.98, 0.99, 1.03],
});

/* the page's own words, held to the ground they stand on */
function words() {
  const sat = sit > 0.04;
  root.classList.toggle('sat', sat);
  plots.forEach((p, i) => {
    const on = !sat && Math.abs(u - i) < 0.96;
    if (p.on !== on) {
      p.on = on;
      p.classList.toggle('on', on);
    }
  });
  if (sat) return;
  for (const m of movers) {
    if (!plots[m.i].on) continue;
    A0.copy(m.P).project(cam);
    const x = (A0.x * 0.5 + 0.5) * W,
      y = (0.5 - A0.y * 0.5) * H,
      s = pxAt(cam, m.P) / m.s;
    let dx = x - m.x,
      dy = y - m.y,
      k = s;
    if (Math.abs(k - 1) < 0.004) {
      k = 1;
      const d = devicePixelRatio;
      dx = Math.round(dx * d) / d;
      dy = Math.round(dy * d) / d;
    }
    const tr =
      Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01 && k === 1
        ? m.a
          ? `rotate(${m.a}rad)`
          : 'none'
        : `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)${m.a ? ` rotate(${m.a}rad)` : ''}${k === 1 ? '' : ` scale(${k.toFixed(4)})`}`;
    if (tr !== m.was) m.e.style.transform = m.was = tr;
  }
}

/* where the page is */
let tops = [];
const measure = () => {
    const y = scrollY;
    tops = parts.map((p) => p.getBoundingClientRect().top + y);
  },
  where = () => {
    if (!tops.length) return 0;
    const y = Math.max(0, scrollY);
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const h = (tops[i + 1] ?? tops[i] + innerHeight) - tops[i];
    return Math.min(LAST, i + (y - tops[i]) / h);
  };
const fit = () => {
  const a = cv.clientWidth,
    b = cv.clientHeight;
  if (!a || !b) return;
  const same = a === W && b === H;
  W = a;
  H = b;
  look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  cam.aspect = rest.aspect = W / H;
  rest.updateProjectionMatrix();
  measure();
  if (same && shapes.length) return;
  const bh = band ? Math.max(4.4, H / 100) : 0;
  PX = band ? H / bh : Math.min(H / 9.6, W / (W < H ? 5.7 : 13));
  D = H / PX / 2 / Math.tan((FOV * Math.PI) / 360);
  stride = band ? 13 : (1.18 * (plots[0]?.clientHeight || H)) / PX / Math.cos((31 * Math.PI) / 180);
  w.span = (W / PX) * 1.22;
  const deep = (H / PX) * 1.62 + 1.2,
    wide = Math.max(9, (W / PX) * 1.34);
  sand.size(wide, deep, phone ? 0.0125 : 0.0105);
  w.size = [wide, deep];
  w.deep = H / PX / Math.cos((31 * Math.PI) / 180);
  if (snowfall) snowfall.userData.u.uBox.value.set(wide, 12, deep * 1.3);
  lay();
};

/* making it: what the first picture needs, then the rest a piece at a time */
function* make() {
  fit();
  petals = new Litter(w, 'petal', phone ? 130 : 260);
  petals.m.mesh.frustumCulled = false;
  scene.add(petals.m.mesh);
  if (!band) {
    big = wideRake(S, w.span * 1.1);
    scene.add(big);
  }
  cat = new Cat(w);
  scene.add(cat.mesh);
  smoke = new Sparks(w, 420, { glow: false, gravity: 0.25, drag: 1.6, soft: 0.95, shape: 'a*=.5;' });
  steam = new Sparks(w, 40, { glow: false, gravity: 0.1, drag: 0.5, soft: 1, shape: 'a*=.13;' });
  spark = new Sparks(w, 300, { glow: true, gravity: -7, drag: 0.8, stretch: 0.02 });
  scene.add(smoke.mesh, steam.mesh, spark.mesh);
  for (const m of [smoke, steam, spark]) m.mesh.frustumCulled = false;
  yield;
  const el = (s) => (light(s)[1] * Math.PI) / 180,
    shadeAt = (i, x, z, h = 5.4) => {
      const e = 1 / Math.tan(el(SEASON[i]));
      return [x + Math.sin(AZ) * h * e, -4, i * stride + z + Math.cos(AZ) * h * e];
    },
    X = w.span / 2,
    list = band ? [[...shadeAt(0, X * 0.2, 1.4), 0.4, 1.35, 0.3]] : [];
  if (!band)
    for (let i = 0; i <= LAST; i++) {
      const [x, y, z] = shadeAt(i, (W < H ? 0.3 : 0.55) * X, W < H ? 2.5 : 1.8);
      list.push([x, y, z, i * 1.3, 1.35, 0.3]);
    }
  const n = list.length;
  if (!band) list.push([-9, 0, 0, 0.3, 1.15], [0, 0, 0, 2.2, 1.35], [8.5, 0, 0, 4, 1.2]);
  grove = trees(w, S, list);
  grove.userData.all.forEach((o, i) => {
    o.userData.z = 0;
    o.userData.far = i >= n;
  });
  scene.add(grove);
  yield;
  if (band) {
    built = true;
    return;
  }
  fallen = new Litter(w, 'leaf', phone ? 170 : 330);
  fallen.m.mesh.frustumCulled = false;
  scene.add(fallen.m.mesh);
  snowfall = motes(w, {
    n: phone ? 260 : 620,
    box: [w.size[0], 12, w.size[1] * 1.3],
    size: [0.018, 0.05],
    fall: [0.25, -1.05, 0.1],
    drift: 0.5,
    color: [0.95, 0.97, 1],
    alpha: 1,
    glow: false,
    follow: false,
  });
  snowfall.visible = false;
  scene.add(snowfall);
  snowfall.onBeforeRender = () => snowfall.userData.u.uMid.value.set(0, 5, w.zc);
  yield;
  {
    const g = (wall = new T.Group()),
      clay = stuff(
        w.look.tile({
          size: 512,
          bump: 0.7,
          height: 'h=.004*tf(p,5.)+.001*tf(p+.2,60.);id=vec3(tf(p+.5,4.),tn(p*120.,120.),0.);',
          colour: 'c=mix(vec3(.46,.31,.16),vec3(.66,.49,.29),id.x);c*=.9+.2*id.y;rough=.95;',
        }),
        {
          map: 'tri',
          scale: 0.22,
          vary: 0.25,
          key: 'clay',
          extra:
            'c*=mix(vec3(.50,.52,.48),vec3(1.25,1.18,1.05),smoothstep(.0,1.9,W.y+(wn(W*vec3(.9,.3,.9))-.5)*1.6));c*=.8+.35*wn(vec3(W.x*2.2,W.y*.25,0.));',
        },
      );
    g.add(mesh(at(box(70, 2.5, 0.5, 0.03), 0, 1.25, 0), clay));
    g.add(mesh(at(box(70, 0.1, 1.5, 0.02), 0, 2.55, 0), S.bar));
    const tile = new Many(at(can(0.215, 0.2, 1.1, 12), 0, 0, 0, Math.PI / 2 - 0.42), S.boulder, 150);
    for (let i = 0; i < 150; i++) tile.put((i - 75) * 0.44, 2.86, 0.45);
    g.add(tile.done().mesh);
    g.add(mesh(at(can(0.17, 0.17, 70, 12), 0, 3.12, 0, 0, 0, Math.PI / 2), S.boulder));
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * 2.5 + Math.sin(i * 5) * 0.9,
        a = 1.0 + 0.6 * Math.abs(Math.sin(i * 3.7)),
        b = mesh(boulderish(i + 30, a * 1.25, a, a * 0.95), S.bush);
      b.position.set(x, a * 0.35, 1.5 + Math.sin(i * 2.3) * 0.5);
      g.add(b);
    }
    g.visible = false;
    scene.add(g);
  }
  yield;
  built = true;
  place3d();
}

/* talking to it */
addEventListener(
  'pointermove',
  (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY + (band ? scrollY : 0);
    mouse.px = (e.clientX / W) * 2 - 1;
    mouse.py = (e.clientY / H) * 2 - 1;
    mouse.on = e.pointerType === 'mouse';
    if (!ready || sitting) return;
    if (hand.held) {
      const p = grab(mouse.x, mouse.y);
      hand.tx = p.x;
      hand.tz = p.z;
      if (still) later();
    } else if (pond?.made && Math.abs(u - 1) < 0.5) {
      const p = grab(mouse.x, mouse.y),
        wet = pond.inside(p.x, p.z);
      if (hand.wet) {
        if (wet) pond.trail(p.x, p.z);
        if (still) later();
      }
      if (wet && (mouse.on || hand.wet)) {
        pond.near ||= {};
        pond.near.x = p.x;
        pond.near.z = p.z;
        pond.near.t = w.t;
      }
      if (mouse.on && Math.hypot(p.x - bird.home.x, p.z + 0.45 - bird.home.z) < 0.55) bird.fly();
    }
  },
  { passive: true },
);
cv.addEventListener('mousedown', (e) => e.preventDefault());
cv.addEventListener('pointerdown', (e) => {
  if (!ready || e.button || sitting) return;
  const p = grab(e.clientX, e.clientY + (band ? scrollY : 0)).clone();
  if (marked && Math.hypot(p.x - marked.g.position.x + 0.3, p.z - marked.g.position.z) < marked.R * 0.75)
    return boom();
  if (word && Math.abs(p.z - word.z) < word.s && Math.abs(p.x - word.x - word.s * 2.4) < word.s * 3.6) {
    const i = clamp(Math.round((p.x - word.x) / word.s / 1.1), 0, 4);
    if (!still && word.all[i].userData.on && !word.all[i].userData.out) word.hop(i, 0.9, 1);
    return;
  }
  if (pet && cup.visible && Math.hypot(p.x - pet.p.x, p.z - pet.p.z) < 1.2) return snd.bell();
  if (pond?.inside(p.x, p.z)) {
    hand.wet = true;
    pond.last = [p.x, p.z];
    touch(p.x, p.z);
    return;
  }
  hand.held = hand.down = true;
  hand.x = hand.tx = p.x;
  hand.z = hand.tz = p.z;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {}
  cv.classList.add('held');
});
for (const k of ['pointerup', 'pointercancel'])
  addEventListener(
    k,
    () => {
      hand.held = hand.down = hand.wet = false;
      cv.classList.remove('held');
    },
    { passive: true },
  );
const touch = (x, z) => {
  pond.tap(x, z);
  if (still) run(44);
};
$$('[data-tap]').forEach((b) => (b.onclick = () => pond?.made && touch(...pond.open())));
$$('[data-boom]').forEach((b) => (b.onclick = () => boom()));
$$('[data-sound]').forEach(
  (b) =>
    (b.onclick = () => {
      const on = snd.toggle();
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? 'Sound off' : 'Sound on';
      if (on) snd.bell();
    }),
);
const up = $('[data-up]');
let from = null;
const seat = (on) => {
  if (sitting === on) return;
  sitting = on;
  sitY = scrollY;
  up.hidden = !on;
  if (on) {
    up.focus({ preventScroll: true });
    const z = w.zc;
    wall.position.z = z - 14.6;
    const far = grove.userData.all.filter((o) => o.userData.far);
    far.forEach((o, i) => o.position.set([-8.5, 0.8, 9.5][i], -0.3, z - 17 - [0, 1.6, 0.5][i]));
  } else if (from) {
    from.focus({ preventScroll: true });
    from = null;
  }
  if (still) {
    run(3);
  }
};
$$('[data-sit]').forEach(
  (b) =>
    (b.onclick = () => {
      from = b;
      seat(true);
    }),
);
if (up) up.onclick = () => seat(false);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sitting) seat(false);
});
addEventListener(
  'scroll',
  () => {
    if (sitting && Math.abs(scrollY - sitY) > 60) {
      from = null;
      seat(false);
    }
  },
  { passive: true },
);
document.addEventListener('focusin', (e) => {
  const i = parts.findIndex((p) => p.contains(e.target));
  if (i >= 0 && ready && Math.abs(where() - i) > 0.12 && e.target.matches(':focus-visible'))
    scrollTo({ top: tops[i], behavior: 'instant' });
});

/* running it */
const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05, true);
  tick(0.016);
};
Object.assign(w, {
  run,
  boom,
  seat,
  hand,
  turn: (v) => {
    extra = extraAt = v - at7(SEASON, u);
    extraU = u;
  },
  now: () => ({ u, year, front, scale: look.scale, raked: hand.len }),
});
window.world = w;
let last = 0,
  slow = 0;
const adapt = (raw) => {
  if (still || document.hidden || raw > 1.5) return;
  slow = raw > 1 / 36 ? slow + Math.min(raw, 0.5) : Math.max(0, slow - raw * 0.5);
  if (slow > 1.4 && look.scale > 0.4) {
    slow = -1;
    look.scale = Math.max(0.4, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
    look.size(W, H, look.dpr);
  }
};
const frame = (now) => {
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  if (!document.hidden && W && !(band && scrollY > H + 30)) {
    tick(Math.min(0.05, Math.max(0.001, raw)));
    adapt(raw);
  }
  requestAnimationFrame(frame);
};
let queued = 0,
  settle = 0;
const later = () => {
  cancelAnimationFrame(queued);
  queued = requestAnimationFrame(() => {
    tick(0.016);
  });
  clearTimeout(settle);
  settle = setTimeout(() => {
    if (!hand.held && !sitting) run(24);
  }, 220);
}; // a still page takes on the season of the place it has stopped at
const show = () => {
    root.classList.add('lit');
    W = 0;
    ready = true;
    fit();
  },
  start = () => {
    hand.x = hand.tx = band ? 99 : w.span * (W < H ? 0.16 : 0.05);
    hand.z = hand.tz = band ? 0 : W < H ? 2.0 : 3.6;
    hand.a = band ? 0 : -0.9;
    if (!band && w.name) {
      const p = under((stand(rest, 0, LEAN[0]), rest), W * (W < H ? 0.62 : 0.565), H * (W < H ? 0.6 : 0.935));
      hand.a = W < H ? -0.9 : 1.1;
      hand.x = hand.tx = p.x;
      hand.z = hand.tz = p.z;
    }
    front = (-H / PX) * 0.62;
  };
const go = () => {
  root.classList.add('lit');
  const job = make();
  job.next();
  show();
  start();
  if (pinned || still) {
    cv.style.transition = 'none';
    while (!job.next().done);
    place3d();
    if (pinned) {
      u = pin;
      seen = -9;
    }
    if (!band && (pin ?? 0) < 0.5) route('hero');
    run(+(q.get('warm') || (still ? 30 : 40)));
    console.info('tris', look.tris, 'calls', look.calls);
    document.title += ' ready';
    window.photograph = (at, warm = 20) => {
      pin = u = at;
      seen = -9;
      sand.z0 = null;
      if (!band) scrollTo({ top: tops[Math.round(at)] ?? 0, behavior: 'instant' });
      run(warm);
      return [look.tris, look.calls];
    };
    if (!pinned) {
      addEventListener('scroll', later, { passive: true });
    }
    addEventListener('resize', () => {
      fit();
      run(2);
    });
    if (pinned) {
      pin = u;
    }
    return;
  }
  hour(0);
  w.key = null;
  last = performance.now();
  requestAnimationFrame(frame);
  addEventListener('resize', fit);
  const next = () => {
    const d = job.next().done;
    look.warm(scene, cam);
    if (!d) setTimeout(next, 60);
    else {
      place3d();
      if (!band && scrollY < 40)
        setTimeout(() => {
          if (u < 0.4) {
            idle = -30;
            route('hero');
            cat.way.length && 0;
          }
        }, 1500);
    }
  };
  setTimeout(next, 80);
};
if (cv.clientWidth && cv.clientHeight) go();
else {
  const o = new ResizeObserver(() => {
    if (cv.clientWidth && cv.clientHeight) {
      o.disconnect();
      go();
    }
  });
  o.observe(cv);
}
