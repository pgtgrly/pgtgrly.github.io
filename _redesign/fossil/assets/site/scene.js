// A dig as long as the page, seen from straight above. One pixel of the page is one unit; the ground, the finds and the paper tags all share it.
import * as T from './kit/three.min.js';
import { V, paint, at, join } from './kit/geo.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { Ground, NS, NT, pass, target, noisePicture } from './fossil/ground.js';
import { skin, tall, cast, heights, reach, light, Dust } from './fossil/look.js';
import {
  K,
  long,
  ammonite,
  trilobite,
  lampshell,
  urchin,
  sharkTooth,
  fern,
  fish,
  vertebra,
} from './fossil/bones.js';
import { name } from './fossil/name.js';
import { Rig, Walker } from './fossil/walker.js';
import * as made from './fossil/tools.js';
import { sounds } from './fossil/sound.js';

const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  canvas = $('.world'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  any = Math.random,
  PI = Math.PI;
const r = new T.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: true,
  premultipliedAlpha: true,
  powerPreference: 'high-performance',
});
r.autoClear = false;
r.outputColorSpace = T.LinearSRGBColorSpace;
r.toneMapping = T.NoToneMapping;
r.setClearColor(0, 0);
const gl = r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
  );
canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
canvas.addEventListener('webglcontextrestored', () => location.reload());

/* ---- the layers, from the top down ---- */
const lin = (h) => {
    const c = new T.Color(h);
    return new T.Vector3(c.r, c.g, c.b);
  },
  layers = [
    {
      sand: '#cf9f66',
      earth: '#4e2c1a',
      rock: '#452717',
      sandy: 5.4,
      dirt: 6,
      rough: 1.15,
      cover: 6.5,
      slab: 0.1,
    }, // desert
    {
      sand: '#c9965c',
      earth: '#5a3220',
      rock: '#4d2a1a',
      sandy: 6.5,
      dirt: 9,
      rough: 0.9,
      cover: 15,
      slab: 0.2,
    }, // the studio
    {
      sand: '#d9cdb4',
      earth: '#93a5ab',
      rock: '#7d959e',
      sandy: 5.5,
      dirt: 6,
      rough: 0.6,
      cover: 14,
      slab: 0.3,
    }, // blue clay, the game
    { sand: '#cf8250', earth: '#6b2c1b', rock: '#552216', sandy: 7, dirt: 9, rough: 1, cover: 19, slab: 0.3 }, // red beds, the big one
    {
      sand: '#ada18d',
      earth: '#7a7265',
      rock: '#86806f',
      sandy: 3.4,
      dirt: 2.4,
      rough: 0.55,
      cover: 9,
      slab: 1,
    }, // shale, forest and pond
    {
      sand: '#e0cfa6',
      earth: '#4d5a58',
      rock: '#566462',
      sandy: 6,
      dirt: 5,
      rough: 0.9,
      cover: 15,
      slab: 0.5,
    },
  ]; // sea bed
while (layers.length < NS) layers.push(layers[5]);
const each = (f) => layers.map(f),
  grain = each((l) => lin(l.sand).toArray());
const land = {
  uNz: { value: null },
  uPage: { value: new T.Vector2(1, 1) },
  uCell: { value: 2 },
  uStep: { value: Array.from({ length: NS }, () => new T.Vector4(0, 0, 1, 0)) },
  uTag: { value: Array.from({ length: NT }, () => new T.Vector4()) },
  uTagA: { value: Array.from({ length: NT }, () => new T.Vector4(1, 0, 0, 0)) },
  u_sandy: { value: each((l) => l.sandy) },
  u_earth: { value: each((l) => l.dirt) },
  u_rough: { value: each((l) => l.rough) },
  u_cover: { value: each((l) => l.cover) },
};
const u = {
  ...land,
  uT: { value: 0 },
  uBend: { value: new T.Vector2() },
  uSun: { value: V(-0.6, 0.5, 0.5).normalize() },
  uSunC: { value: V(3, 2.6, 2) },
  uS: { value: null },
  uB: { value: null },
  uH: { value: null },
  uReach: { value: null },
  uMask: { value: null },
  uG0: { value: null },
  uG1: { value: null },
  uView: { value: new T.Vector2() },
  uBase: { value: 0 },
  uPix: { value: new T.Vector2(1, 1) },
  uGrid: { value: new T.Vector4(100, 320, 100, 320) },
  uFlash: { value: 0 },
  uBoom: { value: new T.Vector4() },
  cSand: { value: [] },
  cEarth: { value: [] },
  cRock: { value: [] },
  uSlab: { value: V() },
  uNear: { value: [new T.Vector4(), new T.Vector4()] },
  uTop: { value: new T.Vector2() },
  uTags: { value: new T.Vector2() },
};
const hues = ['sand', 'earth', 'rock'].map((k) => each((l) => lin(l[k])));
const onGround = skin(u, 0),
  over = skin(u, 1),
  mTall = tall(u),
  mCast = cast(u),
  mHeights = heights(u),
  mLight = light(u),
  mReach = reach(u, soft ? 9 : 14),
  scene = new T.Scene(),
  air = new T.Scene(),
  cam = new T.OrthographicCamera(0, 1, 0, -1, 1, 2400),
  whole = new T.OrthographicCamera(0, 1, 0, -1, 1, 2400);
cam.position.z = whole.position.z = 1200;
const lying = new T.Group(),
  loose = new T.Group();
scene.add(lying, loose);
const dust = new Dust(u, soft ? 700 : 1500);
air.add(dust.mesh);
const say = sounds();
const lite = soft && !pinned && !q.has('still'); // no graphics card
let W = 0,
  H = 0,
  D = 0,
  CH = 0,
  y0 = 0,
  y = 0,
  pr = 1,
  scale = lite ? (still ? 0.7 : 0.5) : 1,
  t = 0,
  G = null,
  ready = false,
  small = false,
  tops = [],
  opens = [],
  G2 = null,
  Hm = null,
  Rm = null,
  mask = null,
  up = 1;
const page = (el) => {
    const b = el.getBoundingClientRect();
    return {
      x: b.left + b.width / 2,
      y: b.top + scrollY + b.height / 2,
      w: el.offsetWidth,
      h: el.offsetHeight,
    };
  },
  layerAt = (py) => {
    let k = 0;
    for (let i = 1; i < tops.length; i++) if (py > tops[i]) k = i;
    return k;
  };
const put = (g, x, py, z = 0, group = lying) => {
  const m = new T.Mesh(g, group === lying ? onGround : over);
  m.position.set(x, -py, z);
  m.frustumCulled = true;
  group.add(m);
  return m;
};

/* ---- laying it all out ---- */
const cache = {};
let bom = null,
  word = null,
  big = null,
  shells = [],
  tagged = [],
  lettersAt = null;
const quiet = new Rig(onGround, 1),
  awake = new Rig(over, 7);
lying.add(quiet.g);
loose.add(awake.g);
function layout() {
  W = root.clientWidth;
  H = innerHeight;
  if (!W || !H) return false;
  small = W < 760;
  land.u_rough.value[0] = small ? 0.55 : 1;
  D = Math.max(H, Math.ceil(document.body.scrollHeight));
  const cell = Math.max(small ? 1.6 : 2, D / Math.min(4096, r.capabilities.maxTextureSize));
  land.uPage.value.set(W, D);
  land.uCell.value = cell;
  whole.right = W;
  whole.bottom = -D;
  whole.updateProjectionMatrix();
  tops = $$('.stop, .ledge').map((e) => e.getBoundingClientRect().top + scrollY);
  land.uStep.value.forEach((s, i) => {
    const v = tops[i + 1];
    v == null
      ? s.set(0, 0, 1, 0)
      : s.set((tops[i + 1] = v + (small ? 26 : 34)), small ? 44 : 58, small ? 17 : 23, 0);
  });
  opens = tops.map((_, i) => opens[i] ?? -1e4);
  tagged = $$('.tag')
    .filter((e) => e.offsetWidth)
    .slice(0, NT)
    .map((e) => ({
      el: e,
      a: ((parseFloat(getComputedStyle(e).getPropertyValue('--a')) || 0) * PI) / 180,
      ...page(e),
    }));
  land.uTag.value.forEach((v, i) => {
    const g = tagged[i];
    g ? v.set(g.x, g.y, g.w / 2, g.h / 2) : v.set(0, 0, 0, 0);
  });
  land.uTagA.value.forEach((v, i) => {
    const a = tagged[i]?.a || 0;
    v.set(Math.cos(a), Math.sin(a), 0, 0);
  });
  const cw = small ? W / 2 : W / Math.max(3, Math.round(W / 330));
  u.uGrid.value.set(cw * 0.5 + (small ? 8 : 0), cw, small ? 60 : 47, cw);
  for (const m of [...lying.children, ...loose.children])
    if (m.isMesh) {
      m.parent.remove(m);
      if (!m.userData.keep) m.geometry.dispose();
    }
  fill();
  if (!G || G.W !== W || G.D !== D || G.cell !== cell) {
    G?.dispose();
    G = new Ground(r, W, D, cell, land);
    u.uB.value = G.B.texture;
    bake();
    G.begin();
  } else bake();
  size();
  return true;
}
const bake = () => G.bake(lyingScene, whole, mTall),
  lyingScene = scene;
const spotOf = (k) => {
    const e = $(`[data-find="${k}"]`);
    return e && e.offsetWidth ? page(e) : null;
  },
  hole = (g) => {
    const c = Math.cos(g.a),
      s = Math.sin(g.a),
      x = -g.w / 2 + 19;
    return [g.x + c * x, -(g.y + s * x)];
  };
const tie = (g, x, py, slack, up = 0) => {
  if (!g) return;
  let a = hole(g);
  if (up) {
    const b = [a[0] + 3, -(g.y - g.h / 2 - 12)];
    put(made.cord(a, b, 0.03, 5), 0, 0);
    a = b;
  }
  put(made.cord(a, [x, -py], slack, 5), 0, 0);
};
const clear = (x, py, R) =>
  !tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + R && Math.abs(a.y - py) < a.h / 2 + R) &&
  !['bomb'].some((k) => {
    const s = spotOf(k);
    return Math.hypot(s.x - x, s.y - py) < Math.min(s.w, s.h) * 0.5 + R;
  });
function fill() {
  const o = rng(12),
    nm = spotOf('name'),
    T0 = tagged[0];
  {
    const fit = Math.min(nm.h, nm.w * (small ? 1.28 : 0.56)),
      n = name(small ? nm.w - 6 : Math.min(nm.w, fit * 2.12), fit, { small });
    put(n.geometry, nm.x, nm.y, small ? 3 : 0);
    land.u_sandy.value[0] = small ? 4 : clamp(fit * 0.011, 3, 6);
    lettersAt = { ...n, x: nm.x, y: nm.y, h: fit };
    const L = lettersAt.x - (small ? nm.w : Math.min(nm.w, fit * 2.12)) / 2;
    const by = nm.y + fit / 2;
    if (!small) {
      {
        const x = T0.x + T0.w / 2 + 160;
        if (x < W - 170) put(at(made.scale(10, 25), 0, 0, 0, 0, 0, 0.02), x, H - 118, 11);
      }
      put(at(made.hat(), 0, 0, 0, 0, 0, 0.5, 0.98), W + 12, H - 214);
      {
        const roomy = nm.x - Math.min(nm.w, fit * 2.12) / 2 > 70;
        put(
          at(made.bucket(layers[0].sand), 0, 0, 0, 0, 0, 2.3, 0.92),
          roomy ? 12 : 60,
          roomy ? H * 0.53 : nm.y - fit / 2 - 100,
        );
      }
      for (const x of [W * 0.5, W - 130, W * 0.3])
        if (clear(x, tops[1] + 112, 100)) {
          put(at(made.sieve(), 0, 0, 0, 0, 0, 0.3), x, tops[1] + 112);
          break;
        }
    } else {
      put(at(made.scale(8, 17), 0, 0, 0, 0, 0, -0.03, 0.8), W * 0.5, nm.y + fit / 2 + 34, 9);
      put(at(made.hat(), 0, 0, 0, 0, 0, 0.5, 0.52), W - 6, nm.y - fit / 2 - 26);
    }
    if (T0) {
      const h = hole(T0),
        px = small ? h[0] + 14 : h[0] - 26,
        pyy = small ? T0.y - T0.h / 2 - 22 : -h[1] - 74;
      tie(T0, px, pyy, small ? 0.08 : 0.3);
      put(at(made.peg(), 0, 0, 0, 0, 0, 0, 0.9), px, pyy);
    }
  }
  {
    const g = u.uGrid.value;
    for (let x = g.x; x < W + 20; x += g.y)
      for (let py = g.z; py < D; py += g.w)
        if (
          (Math.round(x / g.y) + Math.round(py / g.w)) % 2 === 0 &&
          !tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + 16 && Math.abs(a.y - py) < a.h / 2 + 16) &&
          py > 90
        )
          put(at(made.peg(), 0, 0, 0, 0, 0, o() * 2, small ? 0.75 : 1), x, py);
  }
  {
    const s = spotOf('bomb'),
      R = Math.min(s.w, s.h) * 0.29,
      S = made.studio();
    const g = { x: s.x, y: s.y, R, n: bom?.n || 0, t: -1, gone: 0 };
    g.badge = put(at(S.badge, 0, 0, 0, 0.05, -0.07, 0, R * 0.98), s.x, s.y, 5);
    g.body = put(at(S.body, 0, 0, 0, 0, 0, 0, R * 0.5), s.x - R * 0.13, s.y + R * 0.13, R * 0.3);
    g.star = put(
      at(S.star, 0, 0, 0, 0, 0, 0, R * 0.5),
      s.x - R * 0.13 + S.end.x * R * 0.5,
      s.y + R * 0.13 - S.end.y * R * 0.5,
      R * 0.3 + 2,
      loose,
    );
    bom = g;
    {
      const a = tagged.find((a) => a.el.classList.contains('about'));
      if (!small) tie(a, s.x + R * 1.3, s.y + R * 0.9, 0.15);
      else if (a) {
        const h = hole(a),
          px = h[0] + 12,
          py = a.y - a.h / 2 - 15;
        tie(a, px, py, 0.08);
        put(at(made.peg(), 0, 0, 0, 0, 0, 0, 0.7), px, py);
      }
    }
  }
  {
    const s = spotOf('word'),
      a = Math.min(s.w / 6.5, s.h * 0.37, 112),
      up = s.y - s.h * 0.14,
      ts = [...'CATER'].map((c, i) => {
        const m = put(at(made.tile(c, i < 3), 0, 0, 0, 0, 0, 0, a), 0, 0, 0);
        m.c = c;
        m.home =
          i < 3
            ? [
                s.x + (i - 1) * a * 1.1 - s.w * 0.2,
                up + (i - 1) * 7,
                3,
                0.05 * (i - 1) + 0.03,
                (i - 1) * 0.06,
              ]
            : i === 3
              ? [s.x + s.w * 0.2, up - s.h * 0.03, -a * 0.1, -0.16, 0.34]
              : [s.x + s.w * 0.39, up + s.h * 0.16, -a * 0.12, 0.2, -0.42];
        return m;
      });
    if (word) loose.remove(word.g);
    const F = made.fizz(),
      f = a * 0.56,
      g = new T.Group(),
      part = (q, x, yy) => {
        const m = new T.Mesh(q, over);
        m.position.set(x, yy, 0);
        g.add(m);
        return m;
      };
    word = {
      s,
      a,
      up,
      f,
      g,
      tiles: ts,
      spell: word?.spell || 'CAT',
      t: word?.t || 0,
      wait: 0,
      nth: word?.nth || 0,
      at: [s.x - s.w * (small ? 0.33 : 0.3), s.y + s.h * 0.43],
    };
    for (const m of ts) pose(m, spotFor(m));
    word.fizz = part(at(F.body, 0, -0.9, 0, 0, 0, 0, f), 0, 0);
    word.wings = [-1, 1].map((q) => {
      const m = part(at(F.wing.clone(), 0, 0, 0, 0, 0, 0, f), q * f * 0.42, f * 0.42);
      m.position.z = -3;
      m.side = q;
      return m;
    });
    g.position.set(word.at[0], -word.at[1], f * 0.5);
    loose.add(g);
  }
  {
    const s = spotOf('walker'),
      L = Math.min(s.w * (small ? 1.24 : 0.98), s.h * 1.24, 1040),
      x = s.x + L * (small ? 0.05 : -0.1),
      py = s.y + s.h * 0.02;
    if (!big || !big.lie || Math.abs(big.L - L) > 1 || Math.abs(big.x - x) > 1 || Math.abs(big.y + py) > 1) {
      big = new Walker(L, x, -py);
      big.state = 'lying';
      big.fresh = 1;
    }
    big.s = s;
    big.path0 = null;
    still0();
    const b = tagged.find((a) => a.el.classList.contains('small'));
    if (b) {
      const h = hole(b);
      tie(b, h[0] - 60, -h[1] - 80, 0.3);
    }
    if (!small) put(at(made.trowel(), 0, 0, 0, 0, 0, 2.5, 0.9), s.x + s.w * 0.4, s.y - s.h * 0.42, 2);
  }
  {
    const s = spotOf('amber');
    if (s) {
      const R = Math.min(s.w, s.h) * 0.42,
        A = made.amber(R);
      put(join([A.drop, A.bug]), s.x, s.y, R * 0.12).tap = 'amber';
    }
  }
  {
    const s = spotOf('fern'),
      e = spotOf('fish'),
      L = s.h * 0.92;
    put(at(fern(L, 2), 0, 0, 0, 0, 0, 0.1), s.x - s.w * 0.06, s.y + L * 0.5, 0.1);
    put(at(fern(L * 0.72, 5), 0, 0, 0, 0, 0, -0.62), s.x - s.w * 0.12, s.y + L * 0.46, 0.2);
    put(at(fern(L * 0.5, 8), 0, 0, 0, 0, 0, 0.95), s.x + s.w * 0.1, s.y + L * 0.42, 0);
    const F = Math.min(e.w * 1.05, e.h * 3);
    put(at(fish(F), 0, 0, 0, 0, 0, -0.12), e.x, e.y, 1.5);
    put(at(fish(F * 0.46, '#4a3626'), 0, 0, 0, 0, 0, PI + 0.34), e.x - F * 0.34, e.y + F * 0.2, 1.2);
  }
  {
    shells = $$('[data-find="shell"]').map((el, i) => {
      const s = page(el),
        R = Math.min(s.w, s.h) * 0.47,
        P = [
          () => paint(ammonite(R, { ribs: 38 }), '#a8744a', K.shell, 0.55),
          () => paint(at(trilobite(R * 1.42), 0, 0, 0, 0, 0, -0.3), '#4b4038', K.bone, 0.4),
          () => paint(at(lampshell(R * 1.95), 0, R * 0.1, 0, 0, 0, 0.2), '#c9a582', K.shell, 0.5),
          () => paint(at(sharkTooth(R * 1.7), 0, 0, 0, 0, 0, 0.25), '#5d5650', K.bone, 0.6),
          () => paint(at(urchin(R * 1.85), 0, 0, 0, 0, 0, 0.4), '#cdb491', K.bone, 0.2),
        ][i % 5];
      const m = put(P(), s.x, s.y, i === 0 ? R * 0.1 : 1);
      m.tap = 'shell';
      m.R = R;
      m.i = i;
      tie(
        tagged.find((a) => a.el === el.nextElementSibling),
        s.x - R * 0.3,
        s.y + R * 0.55,
        0.1,
      );
      return m;
    });
    const o2 = rng(4);
    for (let i = 0; i < (small ? 9 : 20); i++) {
      const x = o2() * W,
        py = tops[5] + 90 + o2() * (D - tops[5] - 130),
        R = 9 + o2() * 17;
      if (
        tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + R && Math.abs(a.y - py) < a.h / 2 + R) ||
        shells.some((s) => Math.hypot(s.position.x - x, s.position.y + py) < s.R + R + 14)
      )
        continue;
      const k = i % 3;
      put(
        k
          ? paint(
              at(
                k > 1 ? lampshell(R * 1.8) : ammonite(R, { turns: 2.6, ribs: 24, sides: 9 }),
                0,
                0,
                0,
                0,
                0,
                o2() * 6,
              ),
              k > 1 ? '#b59a78' : '#94704e',
              K.shell,
              0.4,
            )
          : paint(
              at(ammonite(R * 0.8, { turns: 2.4, ribs: 20, sides: 9 }), 0, 0, 0, 0, 0, o2() * 6),
              '#7f6a4e',
              K.shell,
              0.5,
            ),
        x,
        py,
        0,
      );
    }
  }
  // little things nobody has found yet, under the packed earth
  const hide = (g, x, py, z = -2) => {
    if (!tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + 14 && Math.abs(a.y - py) < a.h / 2 + 14))
      put(g, x, py, z);
  };
  hide(at(made.toyAuto(21), 0, 0, 0, 0, 0, 0.7), W * 0.47, mix(tops[1], tops[2], 0.87), -9);
  hide(made.coin(13), W * 0.9, mix(tops[1], tops[2], 0.2), 1);
  hide(made.coin(11), W * 0.55, mix(tops[2], tops[3], 0.9), 1);
  hide(at(made.gem(15), 0, 0, 0, 0, 0, 0.4), W * 0.72, mix(tops[4], tops[5], 0.93), 0);
  hide(at(made.toyAuto(17), 0, 0, 0, 0, 0, 2.4), W * 0.16, mix(tops[3], tops[4], 0.82), -7);
  for (let i = 0; i < 26; i++) {
    const x = o() * W,
      k = 1 + Math.floor(o() * 3),
      py = mix(tops[k] + 50, tops[k + 1] - 40, o());
    hide(
      paint(
        at(
          i % 3 ? long(26 + o() * 34, 4 + o() * 3, i, 1.6) : at(vertebra(), 0, 0, 0, 0, 0, 0, 9 + o() * 6),
          0,
          0,
          0,
          0,
          0,
          o() * 6,
        ),
        '#cdb488',
        K.bone,
        0.15,
      ),
      x,
      py,
      0,
    );
  }
}
const still0 = () => {
  quiet.clear();
  if (big.state === 'lying') {
    big.lie = 1;
    big.draw(quiet, 0, 0);
  }
  quiet.done();
  big.marks = big.state === 'lying' ? big.pts.map((p) => ({ x: p.x, y: -p.y, on: 0 })) : [];
};
const spotFor = (m) => {
    const w = word,
      k = w.spell.indexOf(m.c);
    return w.spell === 'CAT' ? m.home : [w.s.x + (k - 2) * w.a * 1.09, w.up, 6, 0, (k - 2) * 0.012];
  },
  pose = (m, p) => {
    m.position.set(p[0], -p[1], p[2]);
    m.rotation.set(p[3], p[3] * 0.6, p[4]);
    m.scale.setScalar(1);
  };

/* ---- size of the pictures ---- */
function size() {
  CH = Math.min(D, Math.ceil(H * (lite ? 1.06 : 1.2)));
  pr = clamp(Math.max(devicePixelRatio || 1, small ? 1 : 1.35), 1, 2) * scale;
  if (pinned || (still && !lite)) pr = Math.max(pr, 1.5);
  r.setPixelRatio(pr);
  r.setSize(W, CH, false);
  canvas.style.width = W + 'px';
  canvas.style.height = CH + 'px';
  const w = canvas.width,
    h = canvas.height;
  for (const x of [G2, Hm, Rm, mask]) x?.dispose();
  G2 = new T.WebGLRenderTarget(w, h, {
    count: 2,
    type: T.HalfFloatType,
    format: T.RGBAFormat,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthBuffer: true,
    generateMipmaps: false,
  });
  G2.textures[1].type = T.UnsignedByteType;
  const cut = lite ? 3 : 2;
  Hm = target(Math.round(W / cut), Math.round(CH / cut), {
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  });
  mask = new T.WebGLRenderTarget(Math.round(W * 0.75), Math.round(CH * 0.75), {
    depthBuffer: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });
  u.uG0.value = G2.textures[0];
  u.uG1.value = G2.textures[1];
  u.uH.value = Hm.texture;
  Rm = target(Hm.width, Hm.height);
  u.uReach.value = Rm.texture;
  u.uMask.value = mask.texture;
  u.uPix.value.setScalar(pr);
  cam.right = W;
}

/* ---- hands ---- */
const hand = {
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
    on: 0,
    down: 0,
    held: 0,
    blow: 0,
    moved: 0,
    idle: 9,
    tool: 'brush',
    bend: V(),
    lift: 0,
    over: false,
    touch: false,
  },
  tools = { brush: null, trowel: null, blower: null };
function makeTools() {
  for (const k in tools) {
    const m = new T.Mesh(made[k](), over);
    m.userData.keep = true;
    m.visible = false;
    m.frustumCulled = false;
    tools[k] = m;
    air.children.includes(m);
  }
}
const puff = (x, py, n, sp, k = layerAt(py), size = 14, z = 6) => {
    for (let i = 0; i < n; i++) {
      const a = any() * TAU,
        s = sp * (0.3 + any());
      dust.add(
        x + Math.cos(a) * 6,
        -py + Math.sin(a) * 6,
        z,
        Math.cos(a) * s,
        Math.sin(a) * s,
        10 + any() * 26,
        size * (0.6 + any()),
        0.8 + any() * 1.1,
        grain[k],
        1,
      );
    }
  },
  spray = (x, py, dx, dyy, n, sp, k = layerAt(py), big = 1) => {
    for (let i = 0; i < n; i++) {
      const a = Math.atan2(dyy, dx) + (any() - 0.5) * 1.5,
        s = sp * (0.25 + any() * 0.9),
        g = grain[k],
        b = 0.7 + any() * 0.5;
      dust.add(
        x + (any() - 0.5) * 26,
        -py + (any() - 0.5) * 26,
        3 + any() * 8,
        Math.cos(a) * s,
        -Math.sin(a) * s,
        60 + any() * 170,
        (0.55 + any() * any() * 1.7) * big,
        0.5 + any() * 0.7,
        [g[0] * b, g[1] * b, g[2] * b],
      );
    }
  };
const inTag = (x, py) =>
  tagged.some((a) => {
    const d = [x - a.x, py - a.y];
    return Math.abs(d[0]) < a.w / 2 && Math.abs(d[1]) < a.h / 2;
  });
function strike(mode, x, py, dx, dyy, R, f, dig) {
  G.seed = Math.floor(any() * 90);
  G.touch(mode, x, py, dx, dyy, R, f, dig);
  if (big?.state === 'lying') {
    for (const m of big.marks) if (!m.on && Math.hypot(m.x - x, m.y - py) < R * 0.95) m.on = 1;
  }
}
const freed = () => (big.marks.length ? big.marks.reduce((s, m) => s + m.on, 0) / big.marks.length : 0);
function work(dt) {
  const h = hand,
    R = small ? 21 : 27;
  h.idle += dt;
  const mx = h.x - h.px,
    my = h.y - h.py,
    l = Math.hypot(mx, my);
  h.vx = mix(h.vx, mx / dt, 0.35);
  h.vy = mix(h.vy, my / dt, 0.35);
  if (h.down) h.held += dt;
  if (h.down && !h.moved && h.held > 0.24 && !h.over) {
    if (!h.blow) {
      say.blow(true);
      h.blow = 0.01;
    }
    h.blow += dt;
    const B = Math.min(small ? 62 : 86, 34 + h.blow * 60);
    if (h.blow < 3) {
      strike(2, h.x, h.y, 0, 1, B, 0.34 * Math.min(1, dt * 40));
      if (any() < dt * 34) puff(h.x + (any() - 0.5) * B, h.y + (any() - 0.5) * B, 2, 120);
      if (any() < dt * 50) spray(h.x, h.y, any() - 0.5, any() - 0.5, 5, 260);
    } else say.blow(false);
  } else if (l > 0.6 && h.on && !h.over) {
    const dig = h.down && !h.touch,
      n = Math.min(soft ? 5 : 9, Math.ceil(l / (R * 0.5)));
    for (let i = 1; i <= n; i++) {
      const k = i / n,
        x = mix(h.px, h.x, k),
        py = mix(h.py, h.y, k);
      strike(dig ? 1 : 0, x, py, mx, my, dig ? R * 0.92 : R, dig ? 0.85 : clamp(0.35 + l / 90, 0, 0.8), 3.4);
    }
    const sp = Math.min(520, l / dt);
    if (any() < 0.8) spray(h.x, h.y, mx, my, dig ? 6 : Math.ceil(l / 14), sp * 0.6, undefined, dig ? 1.9 : 1);
    if (l > 6 && any() < 0.35) puff(h.x, h.y, 1, 40);
    if (dig && any() < dt * 9) say.dig();
  }
  say.brush((l / dt) * (h.over || !h.on ? 0 : 1), h.down);
  h.px = h.x;
  h.py = h.y;
  // the tool in your hand
  const kind = h.blow ? 'blower' : h.down && !h.touch && !h.over ? 'trowel' : 'brush',
    show = h.on && !h.over && (h.touch ? h.down : h.idle < 14);
  h.lift = mix(h.lift, show ? 1 : 0, 1 - Math.exp(-dt * 11));
  h.bend.x = mix(h.bend.x, clamp(-h.vx * 0.035, -30, 30), 1 - Math.exp(-dt * 16));
  h.bend.y = mix(h.bend.y, clamp(-h.vy * 0.035, -30, 30), 1 - Math.exp(-dt * 16));
  for (const k in tools) {
    const m = tools[k];
    if (!m) continue;
    m.visible = k === kind && h.lift > 0.03;
    if (!m.visible) continue;
    const s = (small ? 0.62 : 0.84) * (0.7 + 0.3 * h.lift),
      sw = clamp(h.vx * 0.0004, -0.3, 0.3),
      a = -2.44 + sw;
    m.position.set(h.x, -h.y, 14 + (1 - h.lift) * 50 + (h.idle > 0.3 ? 7 : 0));
    m.scale.setScalar(s * h.lift);
    if (k === 'blower') m.scale.x *= 1 - 0.16 * Math.abs(Math.sin(h.blow * 9)) * (h.blow < 3 ? 1 : 0);
    m.rotation.set(0, 0, a);
    const c = Math.cos(-a),
      n = Math.sin(-a);
    u.uBend.value.set(h.bend.x, -h.bend.y);
  }
  root.classList.toggle('brushing', !!show && !h.touch);
}
const free = (e) => !e.target.closest?.('a, button, input, label, .tag');
addEventListener(
  'pointermove',
  (e) => {
    const h = hand;
    h.touch = e.pointerType !== 'mouse';
    const x = e.clientX,
      py = e.clientY + scrollY;
    if (!h.on || h.idle > 1.2) {
      h.px = x;
      h.py = py;
    }
    h.x = x;
    h.y = py;
    h.on = 1;
    h.idle = 0;
    h.over = !free(e);
    if (h.down && Math.hypot(x - h.sx, py - h.sy) > 9) h.moved = 1;
    wake();
  },
  { passive: true },
);
addEventListener('pointerdown', (e) => {
  if (e.button) return;
  const h = hand;
  h.touch = e.pointerType !== 'mouse';
  h.x = h.px = h.sx = e.clientX;
  h.y = h.py = h.sy = e.clientY + scrollY;
  h.over = !free(e);
  h.on = 1;
  h.down = h.over ? 0 : 1;
  h.held = 0;
  h.moved = 0;
  h.idle = 0;
  wake();
});
for (const k of ['pointerup', 'pointercancel'])
  addEventListener(k, (e) => {
    const h = hand;
    if (h.down && !h.moved && h.held < 0.24 && k === 'pointerup') tap(h.x, h.y);
    if (h.blow) say.blow(false);
    h.down = 0;
    h.blow = 0;
    if (h.touch) h.on = 0;
  });
document.addEventListener('pointerleave', () => {
  hand.on = 0;
});
addEventListener('contextmenu', (e) => {
  if (e.target.closest?.('.spot')) e.preventDefault();
});
function tap(x, py) {
  if (!bom.gone && Math.hypot(x - bom.x, py - bom.y) < bom.R * 1.5) return setOff();
  {
    const m = word.tiles.find((m) => Math.hypot(m.position.x - x, m.position.y + py) < word.a * 0.6);
    if (m) return word.spell === 'CAT' ? cater() : m.fly || fly(m, spotFor(m), 0.8, 90, 1);
  }
  if (Math.hypot(word.g.position.x - x, word.g.position.y + py) < word.f * 1.2) {
    word.hop = 1.4;
    say.knock(4);
    return;
  }
  for (const s of shells) if (Math.hypot(s.position.x - x, s.position.y + py) < s.R) return hop(s);
  if (big.state === 'lying' && big.pts.some((p) => Math.hypot(p.x - x, p.y + py) < 26)) {
    big.twitch = 0.5;
    for (const m of big.marks) if (Math.hypot(m.x - x, m.y - py) < 60) m.on = 1;
    say.rattle();
  }
  strike(2, x, py, 0, 1, 40, 0.7);
  puff(x, py, 4, 60);
  spray(x, py, 0, -1, 14, 200);
}

/* ---- things that move by themselves ---- */
const hops = [],
  todo = [],
  later = (s, f) => todo.push([s, f]);
let lost = false;

function hop(m, far = 1) {
  if (m.busy) return;
  m.busy = true;
  m.t0 = 0;
  m.p0 = m.position.clone();
  m.r0 = m.rotation.z;
  loose.add(m);
  m.material = over;
  hops.push(m);
  m.far = far;
  lost = true;
  say.knock(m.i || 0);
  puff(m.position.x, -m.position.y, 6, 90);
}
function hopping(dt) {
  for (let i = hops.length - 1; i >= 0; i--) {
    const m = hops[i];
    m.t0 += dt;
    const k = clamp(m.t0 / 1.05),
      w = m.t0 > 1.05 ? Math.exp(-(m.t0 - 1.05) * 6) : 1;
    m.position.z =
      m.p0.z + Math.sin(PI * k) * 95 * m.far + (k === 1 ? Math.abs(Math.sin((m.t0 - 1.05) * 16)) * 9 * w : 0);
    m.rotation.z = m.r0 + smooth(0, 1, k) * TAU * (m.i % 2 ? -1 : 1);
    const s = 1 + Math.sin(PI * k) * 0.2;
    m.scale.setScalar(s);
    if (k === 1 && !m.hit) {
      m.hit = 1;
      strike(2, m.position.x, -m.position.y, 0, 1, m.R * 1.35, 0.55);
      puff(m.position.x, -m.position.y, 9, 150);
      say.step(0.8);
    }
    if (m.t0 > 1.7) {
      m.hit = 0;
      m.busy = false;
      m.position.copy(m.p0);
      m.rotation.z = m.r0;
      m.scale.setScalar(1);
      m.material = onGround;
      lying.add(m);
      hops.splice(i, 1);
      lost = true;
    }
  }
}
const press = (k, on) => $$(`[data-do="${k}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
// the letters. CAT lies there; E and R turn up if you wait; the bomb throws all five and they land as another word
const SPELL = ['REACT', 'TRACE', 'CRATE', 'CARET', 'CATER'];
function fly(m, to, dur, high, turns = 0, away = null, wait = 0) {
  m.fly = {
    t: -wait,
    dur,
    high,
    turns,
    to,
    from: [m.position.x, -m.position.y, m.position.z, m.rotation.x, m.rotation.z],
    via: away,
  };
  loose.add(m);
  m.material = over;
  lost = true;
}
function respell(w, f) {
  word.spell = w;
  for (const m of word.tiles) {
    m.fly = null;
    if (still) {
      pose(m, spotFor(m));
      lost = true;
    } else f(m, spotFor(m), word.tiles.indexOf(m));
  }
}
function cater() {
  if (word.spell !== 'CAT' || word.tiles.some((m) => m.fly) || bom.t >= 0) return;
  respell('CATER', (m, p, i) => fly(m, p, 1, i > 2 ? 110 : 40, 0, null, i * 0.09));
  word.t = 14;
  word.wait = 0;
  word.hop = 2.2;
  say.win();
}
function scatter(c, slow) {
  const w = word;
  respell(SPELL[w.nth++ % 5], (m, p, i) => {
    const dx = m.position.x - c.x,
      dyy = -m.position.y - c.y,
      l = Math.hypot(dx, dyy) || 1,
      far = small ? 150 : 330;
    fly(
      m,
      p,
      slow ? 5.2 + i * 0.15 : 2.1 + i * 0.22,
      slow ? 150 : 330 + any() * 160,
      slow ? 1 : 2 + (i % 3),
      [
        clamp(m.position.x + (dx / l) * far + (any() - 0.5) * far, 40, W - 40),
        clamp(-m.position.y + (dyy / l) * far * 0.5, w.s.y - H * 0.45, w.s.y + H * 0.35),
      ],
    );
  });
  w.t = 19;
  w.toss = 0;
}
function game(dt) {
  const w = word;
  for (const m of w.tiles) {
    const f = m.fly;
    if (!f) continue;
    f.t += dt;
    const k = clamp(f.t / f.dur),
      e = f.via ? k : smooth(0, 1, k),
      a = f.from,
      b = f.to,
      v = f.via,
      z = 4 * f.high * k * (1 - k);
    const q = (i) =>
      v ? (1 - e) * (1 - e) * a[i] + 2 * e * (1 - e) * v[i] + e * e * b[i] : mix(a[i], b[i], e);
    m.position.set(q(0), -q(1), mix(a[2], b[2], k) + z);
    m.rotation.set(
      mix(a[3], b[3], k) + Math.sin(k * PI) * f.turns * 0.9,
      mix(a[3] * 0.6, b[3] * 0.6, k) + Math.sin(k * PI) * f.turns * 0.5,
      mix(a[4], b[4], k) + (1 - k) * f.turns * TAU,
    );
    m.scale.setScalar(1 + z / 640);
    if (k === 1) {
      m.fly = null;
      pose(m, b);
      m.material = onGround;
      lying.add(m);
      lost = true;
      const x = m.position.x,
        py = -m.position.y;
      for (let i = 0; i < 6; i++) strike(4, x, py, 0, 1, w.a * 0.95, 1, 12);
      puff(x, py, f.high > 200 ? 9 : 3, f.high > 200 ? 170 : 70);
      say.step(f.high > 200 ? 0.9 : 0.5);
      if (f.high > 200) shake = Math.max(shake, 0.14);
      if (!w.tiles.some((m) => m.fly) && v) {
        w.hop = 2.2;
        say.win();
      }
    }
  }
  if (w.spell !== 'CAT' && !still) {
    w.t -= dt;
    if (w.t < 0 && !w.tiles.some((m) => m.fly))
      respell('CAT', (m, p, i) => fly(m, p, 0.9, i > 2 ? 80 : 26, 0, null, i * 0.07));
  }
  const seen = (w.g.visible = Math.abs(w.s.y - y - H / 2) < H);
  if (!still && Math.abs(w.s.y - y - H * 0.6) < H * 0.45 && w.spell === 'CAT' && !bom.gone && bom.t < 0) {
    w.wait += dt;
    if (w.wait > 5.5) cater();
  } else if (w.spell !== 'CAT') w.wait = 0;
  // Fizz makes an angel in the dust
  w.hop = Math.max(0, (w.hop || 0) - dt);
  if (w.toss != null) {
    w.toss += dt / 2.2;
    if (w.toss > 1) {
      w.toss = null;
      puff(w.at[0], w.at[1], 8, 130);
      say.knock(4);
    }
  }
  if (seen) {
    const T0 = w.toss,
      j = T0 != null,
      a = 0.75 + 0.62 * Math.sin(t * (w.hop || j ? 11 : 2.6)),
      z = w.f * 0.5 + Math.abs(Math.sin(t * 8)) * 40 * Math.min(1, w.hop) + (j ? 4 * 300 * T0 * (1 - T0) : 0);
    w.g.position.set(
      w.at[0] + (j ? Math.sin(T0 * PI) * W * (small ? 0.12 : 0.1) : 0),
      -w.at[1] + (j ? Math.sin(T0 * PI) * 60 : 0),
      z,
    );
    w.g.scale.setScalar(1 + (j ? 1.7 * T0 * (1 - T0) : 0));
    w.g.rotation.z = Math.sin(t * 0.8) * 0.05 + (j ? smooth(0, 1, T0) * TAU * 2 : 0);
    for (const m of w.wings) {
      m.rotation.z = m.side * a;
      if (!still && any() < dt * 9 && !w.hop && !j) {
        const L = w.f * 0.8;
        G.touch(
          2,
          w.g.position.x + m.position.x + Math.sin(m.rotation.z) * L,
          -(w.g.position.y + m.position.y - Math.cos(m.rotation.z) * L),
          0,
          1,
          w.f * 0.34,
          0.22,
        );
      }
    }
  }
}
function route(k) {
  const s = big.s,
    L = big.L,
    x = big.x,
    Y = big.y,
    R = W + L * 0.75;
  if (small)
    return [
      [x, Y],
      [x + L * 0.18, Y - L * 0.02],
      [x + L * 0.36, Y - L * 0.24],
      [x + L * 0.2, Y - L * 0.56],
      [x - L * 0.1, Y - L * 0.72],
      [-L * 0.3, Y - L * 0.78],
      [-L * 0.95, Y - L * 0.8],
    ];
  return [
    [x, Y],
    [x + L * 0.2, Y + L * 0.01],
    [x + L * 0.42, Y - L * 0.14],
    [x + L * 0.34, Y - L * 0.46],
    [x + L * 0.02, Y - L * 0.5],
    [x - L * 0.12, Y - L * 0.26],
    [x + L * 0.1, Y + L * 0.02],
    [x + L * 0.5, Y + L * 0.1],
    [R, Y + L * 0.06],
    [R + L * 0.4, Y + L * 0.06],
  ];
}
function rise() {
  if (big.state !== 'lying') return;
  big.state = 'rising';
  big.t = 0;
  big.route(route());
  quiet.clear();
  quiet.done();
  lost = true;
  say.rattle();
  big.onStep = (p, a, j) => {
    const R = big.L * 0.058;
    if (p.x < -40 || p.x > W + 40) return;
    strike(3, p.x, -p.y, Math.cos(a), -Math.sin(a), R, 0.95);
    puff(p.x, -p.y, 3, 60, undefined, 11);
    say.step(1);
  };
}
const kids = [];
function hatch(x, py) {
  const n = small ? 4 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.3,
      L = (small ? 130 : 186) * (0.85 + any() * 0.3),
      k = new Walker(L, x, -py, a),
      c = Math.cos(a),
      s = Math.sin(a),
      wig = (any() - 0.5) * 300;
    k.route([
      [x - c * 6, -py - s * 6],
      [x + c * 130, -py + s * 130],
      [x + c * 380 - s * wig, -py + s * 380 + c * wig],
      [x + c * 760, -py + s * 760],
      [x + c * (W + 500), -py + s * (W + 500)],
    ]);
    k.lie = 0;
    k.fat = 2;
    k.t = -i * 0.12;
    k.speed = 210 + any() * 90;
    k.onStep = (p, a2) => {
      if (Math.abs(-p.y - y - H / 2) < H * 0.7 && !inTag(p.x, -p.y))
        G.touch(3, p.x, -p.y, Math.cos(a2), -Math.sin(a2), L * 0.08, 0.8);
    };
    kids.push(k);
  }
}
function animals(dt) {
  awake.clear();
  const b = big;
  b.twitch = Math.max(0, (b.twitch || 0) - dt);
  if (b.state === 'lying') {
    if (freed() > 0.5) {
      later(0.3, rise);
      b.marks = [];
    }
  } else {
    b.t += dt;
    if (b.state === 'rising') {
      b.lie = smooth(1.5, 0.15, b.t * 0.72);
      b.shake = smooth(1.75, 2.0, b.t) * smooth(3.3, 2.9, b.t);
      b.jaw = smooth(2.6, 3, b.t) * smooth(4.1, 3.7, b.t);
      if (b.shake > 0.2 && any() < dt * 46) {
        const p = b.pts[Math.floor(any() * 19)];
        spray(p.x, -p.y, any() - 0.5, any() - 0.5, 10, 420, undefined, 1.5);
        puff(p.x, -p.y, 2, 130);
      }
      if (b.shake > 0.3 && !b.rat) {
        b.rat = 1;
        say.rattle();
      }
      if (b.t > 3.5) {
        b.state = 'walking';
        b.rat = 0;
      }
    } else if (b.state === 'walking') {
      b.lie = 0;
      b.shake = 0;
      b.jaw = Math.max(0, Math.sin(t * 0.9) - 0.8) * 3 * smooth(3, 5, b.t);
      const v = b.L * 0.19 * smooth(3.5, 4.5, b.t);
      b.d += v * dt;
      b.turn = Math.sin(t * 0.5) * 0.35;
      if (b.d > b.len - b.L * 0.2) {
        b.state = 'gone';
        b.t = 0;
      }
    } else if (b.state === 'gone' && b.t > 26 && Math.abs(b.s.y - y - H / 2) > H) {
      big.state = 'lying';
      big.path = null;
      still0();
      lost = true;
      opens[3] = -1e4;
      G.touch(5, b.s.x, b.s.y, 0, 1, b.L * 0.5, 1, 14);
    }
    if (b.state === 'rising' || b.state === 'walking') b.draw(awake, t, t);
  }
  for (let i = kids.length - 1; i >= 0; i--) {
    const k = kids[i];
    k.t += dt;
    if (k.t < 0) continue;
    k.d += k.speed * dt * smooth(0, 0.4, k.t);
    k.jaw = 0.4 + 0.4 * Math.sin(t * 7 + i);
    k.turn = Math.sin(t * 3 + i) * 0.3;
    if (k.d > k.len - 40) {
      kids.splice(i, 1);
      continue;
    }
    k.draw(awake, t, t * 2 + i);
  }
  awake.done();
}

/* ---- the studio's bomb: small games, strange consequences, a different one each time ---- */
function setOff() {
  if (still) {
    if (bom.gone) bom.gone = 0.01;
    else bang();
    return;
  }
  if (bom.t >= 0 || bom.gone > 0) return;
  bom.t = 0;
  say.fuse();
}
const rain = [];
function bang() {
  const b = bom,
    n = b.n++ % 4,
    R = small ? 150 : 235;
  b.t = -1;
  b.gone = 6.5;
  say.boom();
  for (const m of [b.badge, b.body]) lying.remove(m);
  b.star.visible = false;
  lost = true;
  u.uBoom.value.set(b.x, b.y, R * 1.1, 0);
  u.uFlash.value = 1;
  for (let i = 0; i < 5; i++) strike(4, b.x, b.y, 0, 1, R * (0.5 + i * 0.16), 0.8, 5);
  for (let i = 0; i < (soft ? 160 : 420); i++) {
    const a = any() * TAU,
      s = 120 + any() * 720,
      g = i % 3 ? grain[1] : lin(layers[1].earth).toArray();
    dust.add(
      b.x + Math.cos(a) * 30,
      -b.y + Math.sin(a) * 30,
      10,
      Math.cos(a) * s,
      Math.sin(a) * s,
      120 + any() * 420,
      0.8 + any() * any() * 5,
      0.8 + any() * 1.1,
      g,
    );
  }
  puff(b.x, b.y, 46, 420, 1, 34);
  shake = 1;
  scatter(b, n === 1);
  if (n === 0) {
    later(0.5, () => hatch(b.x, b.y));
  }
  if (n === 1) {
    up = -1;
    for (let i = 0; i < 9; i++)
      later(i * 0.5, () => {
        for (let j = 0; j < 26; j++) {
          const x = any() * W,
            py = y + any() * H,
            k = layerAt(py);
          dust.add(
            x,
            -py,
            2,
            (any() - 0.5) * 30,
            40 + any() * 60,
            60 + any() * 90,
            0.8 + any() * 2,
            2.4,
            grain[k],
          );
        }
      });
    later(5.4, () => {
      up = 1;
      for (let i = 0; i < 46; i++)
        later(0.35 + any() * 0.9, () => {
          const x = any() * W,
            py = y + any() * H;
          if (!inTag(x, py)) G.touch(5, x, py, 0, 1, Math.max(W, H) / 13, 1, 2 + any() * 5);
        });
    });
  }
  if (n === 2)
    for (let i = 0; i < (small ? 26 : 54); i++)
      later(0.3 + any() * 2.6, () => {
        const x = any() * W,
          py = y + any() * H;
        if (inTag(x, py)) return;
        const m = new T.Mesh(
          (cache['b' + (i % 5)] ??= paint(
            i % 5 < 3 ? long(44 + (i % 5) * 16, 8, 30 + i, 2) : at(vertebra(), 0, 0, 0, 0, 0, 0, 17),
            '#dcc79c',
            K.bone,
            0.2,
          )),
          over,
        );
        m.userData.keep = true;
        m.position.set(x, -py, 620);
        m.rotation.set(any() * 6, any() * 6, any() * 6);
        m.v = 0;
        m.age = 0;
        m.w = [any() * 5, any() * 5, any() * 5];
        loose.add(m);
        rain.push(m);
      });
  if (n === 3) {
    wobble = 0.001;
    shells.forEach((s, i) => later(i * 0.1, () => hop(s)));
    big.state === 'lying' ? later(0.8, rise) : 0;
  }
}
let shake = 0,
  wobble = 0;
function studio(dt) {
  if (wobble) {
    wobble += dt;
    u.uBoom.value.set(bom.x, bom.y, 200, wobble > 6 ? (wobble = 0) : wobble);
  }

  const b = bom,
    s = b.star,
    seen = Math.abs(b.y - y - H / 2) < H;
  s.visible = seen && !b.gone;
  if (seen && !b.gone) {
    s.rotation.z = -t * 0.5 - (b.t > 0 ? b.t * b.t * 9 : 0);
    const lit = b.t >= 0;
    s.scale.setScalar(1 + (lit ? 0.3 * any() : 0.06 * Math.sin(t * 4)));
    if (lit) {
      const f = 1 - b.t / 1.9,
        x = s.position.x,
        py = -s.position.y;
      u.uBoom.value.set(x, py, 70 + any() * 40, 0);
      u.uFlash.value = 0.35 + any() * 0.3;
      for (let i = 0; i < 3; i++)
        dust.add(
          x,
          -py,
          10,
          (any() - 0.5) * 330,
          (any() - 0.5) * 330,
          any() * 260,
          0.8 + any() * 1.6,
          0.35 + any() * 0.3,
          [3, 1.5, 0.4],
        );
      b.t += dt;
      b.body.rotation.z = Math.sin(t * 60) * 0.02 * b.t;
      if (b.t > 1.9) bang();
    }
  }
  if (b.t < 0) u.uFlash.value *= Math.exp(-dt * 6);
  shake *= Math.exp(-dt * 4);
  if (b.gone > 0) {
    b.gone -= dt;
    if (b.gone <= 0) {
      b.gone = 0;
      for (const m of [b.badge, b.body]) lying.add(m);
      lost = true;
      puff(b.x, b.y, 14, 160);
      strike(2, b.x, b.y, 0, 1, b.R * 1.6, 0.6);
      say.step(1);
    }
  }
  for (let i = rain.length - 1; i >= 0; i--) {
    const m = rain[i];
    m.age += dt;
    if (m.position.z > 7 || m.v > 0) {
      m.v -= 1500 * dt;
      m.position.z += m.v * dt;
      m.rotation.x += m.w[0] * dt;
      m.rotation.y += m.w[1] * dt;
      m.rotation.z += m.w[2] * dt;
      if (m.position.z < 7 && m.v < 0) {
        if (m.v < -260) {
          puff(m.position.x, -m.position.y, 2, 80);
          G.touch(2, m.position.x, -m.position.y, 0, 1, 26, 0.6);
          if (any() < 0.4) say.knock(Math.floor(any() * 5));
        }
        m.v = m.v < -260 ? -m.v * 0.28 : 0;
        m.position.z = 7;
        m.rotation.x = m.rotation.y = 0;
      }
    }
    if (m.age > 11) m.position.z -= dt * 7;
    if (m.age > 14.5) {
      loose.remove(m);
      rain.splice(i, 1);
    }
  }
}

/* ---- a scarab with its ball, and the wind ---- */
let bug = null;
function beetle(dt) {
  const S = small ? 8 : 10.5;
  if (!bug) {
    const m = made.scarab(S),
      mk = (g) => {
        const q = new T.Mesh(g, over);
        q.frustumCulled = false;
        q.userData.keep = true;
        return q;
      };
    bug = {
      g: new T.Group(),
      body: mk(m.body),
      ball: mk(m.ball),
      legs: [],
      x: -40,
      y: 60,
      a: -0.3,
      n: 0,
      v: 0,
      aim: null,
    };
    bug.g.add(bug.body);
    m.legs.forEach((l, i) => {
      for (const q of [1, -1]) {
        const k = mk(q > 0 ? l : l.clone().applyMatrix4(new T.Matrix4().makeScale(-1, 1, 1)));
        k.position.y = (1 - i) * S * 0.5;
        bug.g.add(k);
        bug.legs.push([k, q, i]);
      }
    });
    bug.ball.matrixAutoUpdate = false;
    bug.roll = new T.Quaternion();
    loose.add(bug.g, bug.ball);
  }
  const b = bug,
    bad = (x, py) => inTag(x, py) || tops.some((e, i) => i && Math.abs(e - py) < 60);
  if (b.y < y - 160 || b.y > y + H + 160) {
    b.y = y + H * (0.25 + any() * 0.5);
    b.x = any() < 0.5 ? -40 : W + 40;
    b.a = b.x < 0 ? 0 : PI;
    b.aim = null;
  }
  if (!b.aim || Math.hypot(b.aim[0] - b.x, b.aim[1] - b.y) < 40)
    for (let i = 0; i < 12; i++) {
      b.aim = [W * (0.06 + any() * 0.88), y + H * (0.1 + any() * 0.8)];
      if (![0.25, 0.5, 0.75, 1].some((k) => bad(mix(b.x, b.aim[0], k), mix(b.y, b.aim[1], k)))) break;
    }
  const near = hand.on && !hand.over && Math.hypot(hand.x - b.x, hand.y - b.y) < 80,
    w = Math.atan2(-(b.aim[1] - b.y), b.aim[0] - b.x),
    away = near ? Math.atan2(-(b.y - hand.y), b.x - hand.x) : w;
  b.a +=
    Math.atan2(Math.sin(away - b.a), Math.cos(away - b.a)) * Math.min(1, dt * (near ? 7 : 1.6)) +
    Math.sin(t * 3.1) * dt * 0.5;
  b.v = mix(b.v, still ? 0 : near ? 150 : Math.sin(t * 0.37) > 0.93 ? 0 : 27, 1 - Math.exp(-dt * 5));
  const d = b.v * dt;
  b.x += Math.cos(b.a) * d;
  b.y -= Math.sin(b.a) * d;
  b.n += d;
  b.g.position.set(b.x, -b.y, 2);
  b.g.rotation.z = b.a + PI / 2;
  const R = S * 1.15,
    bx = b.x + Math.cos(b.a) * S * 2.35,
    by = b.y - Math.sin(b.a) * S * 2.35;
  b.roll.premultiply(new T.Quaternion().setFromAxisAngle(V(-Math.sin(b.a), Math.cos(b.a), 0), d / R));
  b.ball.matrix.makeRotationFromQuaternion(b.roll).setPosition(bx, -by, R);
  for (const [k, q, i] of b.legs) k.rotation.z = Math.sin(b.n * 0.55 + (i + (q > 0)) * PI) * 0.3;
  b.g.visible = b.ball.visible = b.y > y - 60 && b.y < y + H + 60;
  if ((b.left = (b.left || 0) + d) > 5 && !inTag(bx, by)) {
    b.left = 0;
    G.touch(2, bx, by, 0, 1, S * 0.95, 0.34);
  }
}
let gust = 6,
  sweepT = -1;
function wind(dt) {
  if (still) return;
  gust -= dt;
  if (gust < 0) {
    gust = 7 + any() * 9;
    sweepT = 0;
  }
  if (sweepT >= 0) {
    sweepT += dt;
    const f = sweepT / 2.2;
    if (f > 1) sweepT = -1;
    else
      for (let i = 0; i < (soft ? 1 : 3); i++) {
        const x = f * (W + 300) - 150 + (any() - 0.5) * 200,
          py = y + any() * H,
          k = layerAt(py),
          big = any() < 0.12;
        dust.add(
          x,
          -py,
          3 + any() * 12,
          260 + any() * 240,
          (any() - 0.5) * 50,
          any() * 30,
          big ? 26 : 0.6 + any() * 0.7,
          1 + any() * 0.6,
          grain[k],
          big ? 1 : 0,
        );
      }
  }
}

/* ---- every frame ---- */
function sun() {
  const c = still || (pinned && !q.has('sun')) ? 0.0 : (1 - Math.cos((t / 150) * PI)) / 2,
    a = mix(2.42, 1.02, c),
    e = mix(0.43, 0.66, Math.sin(PI * c));
  u.uSun.value.set(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e));
  const w = Math.sin(PI * c);
  u.uSunC.value.set(mix(2.95, 3.0, w), mix(2.42, 2.72, w), mix(1.74, 2.2, w));
}
function tick(dt, real = dt) {
  t += dt;
  u.uT.value = t;
  y = scrollY;
  for (let i = todo.length - 1; i >= 0; i--) {
    todo[i][0] -= dt;
    if (todo[i][0] < 0) todo.splice(i, 1)[0][1]();
  }
  sun();
  const O = G.u.uOpen.value;
  for (let i = 0; i < tops.length; i++) {
    const seen = tops[i] < y + H * 0.74;
    if (opens[i] < -1e3 && seen) opens[i] = -160;
    if (opens[i] > -1e3 && opens[i] < 1e5) {
      const v = (W + 700) / (i ? 0.95 : 1.15);
      opens[i] += Math.min(280, v * real);
      const f = opens[i];
      if (f < W + 160 && !still) {
        const a = Math.max(y, tops[i]),
          b = Math.min(y + H, tops[i + 1] ?? D);
        if (b > a)
          for (let j = 0; j < (soft ? 3 : 9); j++) {
            const py = mix(a, b, any()),
              big = any() < 0.16;
            dust.add(
              f - any() * 90,
              -py,
              4 + any() * 20,
              300 + any() * 420,
              (any() - 0.5) * 160,
              any() * 120,
              big ? 30 : 0.7 + any() * 1.4,
              0.5 + any() * 0.7,
              grain[i],
              big ? 1 : 0,
            );
          }
      }
      if (f > W + 1100) opens[i] = 1e6;
    }
    O[i] = opens[i];
  }
  G.u.uUp.value = up;
  work(dt);
  hopping(dt);
  game(dt);
  animals(dt);
  studio(dt);
  wind(dt);
  beetle(dt);
  if (lost) {
    lost = false;
    bake();
  }
  y0 = clamp(Math.round(y - (CH - H) / 2), 0, Math.max(0, D - CH));
  G.settle(real, y0 - 60, y0 + CH + 60, soft ? 2 : 3);
  dust.step(dt, up);
}
const parts = {
  height: () => pass(r, mHeights, Hm),
  finds: () => {
    for (const k in tools) if (tools[k] && tools[k].parent !== loose) loose.add(tools[k]);
    r.setRenderTarget(G2);
    r.setClearColor(0, 0);
    r.clear();
    r.render(scene, cam);
  },
  shadows: () => {
    lying.visible = false;
    scene.overrideMaterial = mCast;
    r.setRenderTarget(mask);
    r.clear();
    r.render(scene, cam);
    scene.overrideMaterial = null;
    lying.visible = true;
  },
  reach: () => pass(r, mReach, Rm),
  light: () => pass(r, mLight, null),
  dust: () => r.render(air, cam),
};
function draw() {
  const jx = shake > 0.01 ? (any() - 0.5) * 14 * shake : 0;
  y0 = clamp(Math.round(scrollY - (CH - H) / 2), 0, Math.max(0, D - CH));
  cam.top = -y0;
  cam.bottom = -(y0 + CH);
  cam.left = 0;
  cam.right = W;
  cam.updateProjectionMatrix();
  u.uView.value.set(y0, CH);
  {
    let z = 0;
    for (const s of land.uStep.value) if (s.y && s.x < y0 + CH / 2) z -= s.y;
    u.uBase.value = z;
    let k0 = 0,
      top = 0,
      n = 0;
    land.uStep.value.forEach((s, i) => {
      if (!s.y) return;
      if (s.x + s.z * 1.3 < y0) {
        k0 = i + 1;
        top -= s.y;
      } else if (s.x - s.z * 1.3 < y0 + CH && n < 2) u.uNear.value[n++].copy(s);
    });
    while (n < 2) u.uNear.value[n++].set(0, 0, 1, 0);
    u.uTop.value.set(top - z, k0);
    for (let i = 0; i < 3; i++) {
      const k = Math.min(NS - 1, k0 + i);
      u.cSand.value[i] = hues[0][k];
      u.cEarth.value[i] = hues[1][k];
      u.cRock.value[i] = hues[2][k];
      u.uSlab.value.setComponent(i, layers[k].slab);
    }
    let lo = NT,
      hi = 0;
    tagged.forEach((g, i) => {
      if (g.y + g.h / 2 + 40 > y0 && g.y - g.h / 2 - 40 < y0 + CH) {
        lo = Math.min(lo, i);
        hi = Math.max(hi, i + 1);
      }
    });
    u.uTags.value.set(lo, hi);
  }
  u.uS.value = G.S[0].texture;
  for (const k in parts) parts[k]();
  canvas.style.transform = `translate(${jx}px,${y0 + jx * 0.6}px)`;
  if (still || pinned || soft) gl.finish();
}
const DO = {
  bomb: setOff,
  sound: () => press('sound', say.toggle()),
  wake: () => {
    if (big.state === 'gone' || (still && big.state !== 'lying')) {
      big.state = 'lying';
      big.path = null;
      still0();
      lost = true;
      if (still) return awake.clear();
    }
    if (big.state !== 'lying') return;
    if (still) {
      rise();
      for (let i = 0; i < 100; i++) tick(0.034);
      return;
    }
    const P = [...big.pts.slice(0, 19).reverse(), ...big.pts.slice(19)].map((p) => [p.x, -p.y]);
    P.forEach((p, i) =>
      later(i * 0.035, () => {
        const n = P[Math.min(P.length - 1, i + 1)];
        strike(0, p[0], p[1], n[0] - p[0] || 1, n[1] - p[1], big.L * 0.085, 0.8);
        spray(p[0], p[1], 1, any() - 0.5, 4, 240);
        if (i % 6 === 0) puff(p[0], p[1], 1, 60);
      }),
    );
  },
  clear: () => {
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 12; i++)
        later(i * 0.06 + j * 0.02, () => {
          const x = ((i + 0.5) / 12) * W,
            py = y + ((j + 0.5) / 9) * H;
          if (!inTag(x, py)) {
            G.seed = i * 3 + j;
            G.touch(0, x, py, 1, 0.15, Math.max(W / 14, H / 11), 0.7);
            G.touch(0, x + W / 24, py, 1, -0.15, Math.max(W / 14, H / 11), 0.7);
            if (any() < 0.5) spray(x, py, 1, 0, 5, 340);
            if (any() < 0.2) puff(x, py, 1, 90);
          }
        });
  },
  bury: () => {
    const k = layerAt(y + H / 2);
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 8; i++)
        later(any() * 0.9, () => {
          const x = ((i + any()) / 8) * W,
            py = y + ((j + any()) / 6) * H;
          if (!inTag(x, py)) {
            G.touch(5, x, py, 0, 1, Math.max(W, H) / 15, 1, 6 + any() * 7);
            spray(x, py, any() - 0.5, any() - 0.5, 5, 90);
          }
        });
    if (big.state === 'gone') {
      big.state = 'lying';
      big.path = null;
      still0();
      lost = true;
    } else
      big.marks.forEach((m) => {
        m.on = 0;
      });
  },
};
for (const b of $$('[data-do]'))
  b.addEventListener('click', () => {
    DO[b.dataset.do]?.();
    wake();
    if (still) {
      for (let i = 0; i < 60; i++) tick(0.03);
      draw();
    }
  });

/* ---- running ---- */
let last = 0,
  slow = 0,
  fast = 0,
  asleep = true;
function loop(now) {
  if (document.hidden) {
    asleep = true;
    return;
  }
  requestAnimationFrame(loop);
  const gap = Math.max(0, now - last);
  last = now;
  const dt = clamp(gap / 1000, 0.001, 0.034);
  if (gap < 1500 && ready) {
    if (gap > 40) {
      slow++;
      fast = 0;
    } else {
      fast++;
      if (fast > 90) slow = Math.max(0, slow - 1);
    }
    if (slow > 24 && scale > 0.42) {
      scale *= 0.84;
      slow = 0;
      size();
    }
  }
  tick(dt, clamp(gap / 1000, 0.001, 0.13));
  draw();
  done();
}
function wake() {
  if (still) {
    for (let i = 0; i < 2; i++) tick(0.03);
    draw();
    return;
  }
  if (asleep && !pinned) {
    asleep = false;
    last = performance.now();
    requestAnimationFrame(loop);
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
  else say.hush();
});
let wait = 0;
const again = () => {
  clearTimeout(wait);
  wait = setTimeout(() => {
    if (
      Math.abs(document.body.scrollHeight - D) < 2 &&
      root.clientWidth === W &&
      (small || innerHeight === H)
    )
      return;
    if (layout()) {
      if (still || pinned) for (let i = 0; i < 40; i++) tick(0.03);
      draw();
    }
  }, 160);
};
addEventListener('resize', again);
addEventListener(
  'scroll',
  () => {
    if (still) wake();
  },
  { passive: true },
);
const done = () => {
  if (!ready) {
    ready = true;
    if (pinned) document.title += ' ready';
  }
};
const stops = $$('.stop');
window.world = {
  r,
  parts,
  T,
  fit() {
    layout();
    G.begin();
    this.run(40);
  },
  scene,
  u,
  hand,
  DO,
  strike,
  tap,
  rise,
  later,
  shells,
  hop,
  get G() {
    return G;
  },
  get big() {
    return big;
  },
  get bom() {
    return bom;
  },
  get word() {
    return word;
  },
  step(n, s = 0.034) {
    for (let i = 0; i < n; i++) tick(s);
  },
  run(n) {
    this.step(n);
    draw();
  },
};
window.photograph = (v, warm = 40) => {
  const i = Math.floor(v),
    a = stops[Math.min(i, stops.length - 1)],
    b = stops[Math.min(i + 1, stops.length - 1)],
    m = (e) => {
      const c = e.getBoundingClientRect();
      return e === stops[0] ? 0 : c.top + scrollY + c.height / 2 - H / 2;
    };
  scrollTo({ top: mix(m(a), m(b), v - i), behavior: 'instant' });
  window.world.run(warm);
  r.info.autoReset = false;
  r.info.reset();
  draw();
  const n = r.info.render.triangles + ' tris ' + r.info.render.calls + ' calls';
  r.info.autoReset = true;
  return n;
};
root.classList.add('lit');
await document.fonts?.ready;
land.uNz.value = noisePicture(r);
makeTools();
layout();
if (still) {
  opens = opens.map(() => 1e6);
  for (let i = 0; i < 6; i++) {
    G.u.uOpen.value.fill(500);
  }
  pass(r, G.mSettle, G.S[1]);
  for (const s of [...G.S]) {
    G.u.uS.value = s.texture;
  }
  land.u_cover.value.fill(0);
  G.begin();
  for (let i = 0; i < (lite ? 6 : 40); i++) G.settle(0.001, 0, D, 2);
  tick(0.02);
  draw();
} else {
  tick(0.016);
  draw();
}
if (pinned) {
  photograph(+q.get('u'), +(q.get('warm') || 45));
  done();
} else if (still) done();
else wake();
addEventListener('load', again);
