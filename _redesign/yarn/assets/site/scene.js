// One strand of wool. It is knitted into everything here, from the name to the last sheep, and it can be pulled out again.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { V, mesh, sheet, Many } from './kit/geo.js';
import { Look } from './kit/look.js';
import { write } from './kit/strokes.js';
import { U, Strand, along } from './wool.js';
import { name, blanket, woolBall, chain, label, needle, hook, poms, wood } from './make.js';
import { kitten, penguin, sheep, moth, puppet, jumper, bomb, granny, hat, swatch } from './toys.js';
import { sounds } from './sound.js';
import words from './words.js';

const root = document.documentElement,
  cv = document.querySelector('.wool'),
  band = cv.dataset.wool === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  pinned = q.has('u'),
  phone = Math.min(innerWidth, innerHeight) < 560,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];
const look = new Look(cv, { still }),
  scene = new T.Scene(),
  FOV = 24,
  cam = new T.PerspectiveCamera(FOV, 1, 0.5, 260),
  rest = new T.PerspectiveCamera(FOV, 1, 0.5, 260),
  gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
if (soft && !still && !pinned) look.scale = 0.5;
look.samples = soft && !still && !pinned ? 0 : phone ? 2 : 4;
cv.addEventListener('webglcontextrestored', () => location.reload());
cv.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'drawn'));
const snd = sounds(),
  r = rng(4),
  parts = $$('.part'),
  plots = parts.map((p) => $('.plot', p)),
  LAST = band ? 0 : parts.length - 1,
  tall = !band && innerWidth < innerHeight * 0.95,
  Z = band ? 0.8 : tall ? 0.52 : 1; // Z: how big loose things are
const LEAN = band ? [40] : [28, 32, 38, tall ? 40 : 47, 26, 47].map((a) => a),
  GROUND = ['#1f7280', '#dc9c2a', '#86c3dc', '#96305c', '#6f7fbe', '#4f8240'],
  TRIM = ['#f3e4c4', '#d8321f', '#f7f0df', '#f6b52c', '#f3e4c4'],
  SEW = ['#f7ecd2', '#23407c', '#1b2f66', '#ffd9a0', '#fff3da', '#fff3da'];
let W = 0,
  H = 0,
  D = 50,
  stride = 42,
  pin = pinned ? +q.get('u') : null,
  u = 0,
  seen = -9,
  tops = [0],
  ready = false,
  built = false,
  sY = 0,
  idle = 0,
  shake = 0,
  movers = [],
  places = [],
  zb = [];
const w = { T, look, scene, cam, t: 0, snd };
const lin = (c) => new T.Color(c),
  UP = V(0, 1, 0),
  A = V(),
  B = V(),
  C = V(),
  X = V(),
  Q = [V(), V(), V(), V()],
  mouse = { x: 0, y: 0, px: 0, py: 0, on: false, at: V(0, 0, 0), sx: 0, sy: 0 };

/* the dye: one long yarn whose colour drifts */
const DYES = [
    ['#d8321f', '#e8543a', '#ea6f86', '#e0457b', '#f08a24', '#f6b52c', '#f3d9a4', '#ee7b53', '#d8321f'],
    ['#f6b52c', '#f3d9a4', '#ee7b9a', '#c93a78', '#e8543a', '#f08a24', '#f6b52c'],
    ['#f3ead6', '#f6c3cf', '#e0457b', '#d8321f', '#f6b52c', '#f3ead6'],
    ['#f08a24', '#d8321f', '#f3ead6', '#d8321f', '#f3ead6', '#f6b52c', '#f08a24'],
    ['#b8d86a', '#f6e27a', '#f6b52c', '#ee7b53', '#ea6f86', '#f3d9e8', '#b8d86a'],
  ].map((a) => a.map(lin)),
  _d = new T.Color();
let dyeing = 0,
  stripes = 0;
const dyeAt = (k, f, s = 0) => {
    const D = DYES[k];
    f = ((f % 1) + 1) % 1;
    if (s) f = (Math.floor(f * s) * 0.37) % 1;
    f *= D.length - 1;
    const i = Math.min(D.length - 2, Math.floor(f));
    return _d.copy(D[i]).lerp(D[i + 1], s ? 0 : smooth(0.1, 0.9, f - i));
  },
  dye = (f) => dyeAt(0, f);

/* light: a low window behind and to the left, with its bars */
const dir = V(-0.6, 0.62, -0.6).normalize(),
  sun = new T.DirectionalLight('#ffdeb0', 8.6),
  aim = new T.Object3D(),
  bars = new T.Group();
scene.add(sun, aim, bars);
sun.target = aim;
sun.castShadow = true;
const SM = phone ? 1024 : 2048;
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0006;
sun.shadow.radius = 2.4;
sun.shadow.normalBias = 0.03;
{
  look.sky();
  const s = look.skyU;
  s.uSun.value.copy(dir);
  s.uZen.value.set(0.62, 0.5, 0.42);
  s.uHor.value.set(1.15, 0.86, 0.62);
  s.uLow.value.set(0.3, 0.16, 0.13);
  s.uDisc.value.set(6, 5, 3);
  s.uGlow.value.set(1.6, 1.0, 0.5);
  s.uCloud.value.set(0, 1, 0, 0);
  scene.environment = look.envFor('room');
  scene.environmentIntensity = 0.85;
  const m = new T.MeshBasicMaterial({ color: '#000' });
  for (const [x, y, a, b] of [
    [-17, 0, 2.2, 90],
    [15, 0, 1.0, 90],
    [0, 17, 90, 1.0],
    [46, 0, 2.4, 90],
    [-48, 0, 1, 90],
    [0, -22, 90, 1.0],
    [0, 58, 90, 2.4],
  ]) {
    const o = mesh(new T.BoxGeometry(a, b, 0.3), m, { receive: false });
    o.position.set(x, y, 0);
    bars.add(o);
  }
}
const fill = new T.DirectionalLight('#ffe9d6', 0.8);
fill.position.set(12, 26, 40);
scene.add(fill);
look.U.uSunD.value.copy(dir);
look.U.uSunC.value.set(1, 0.82, 0.58);
Object.assign(look.lens, {
  exposure: 0.92,
  ao: [1.2, 1.1, 200],
  grain: 0.022,
  vignette: 0.9,
  sat: 1.08,
  glow: 0.7,
  high: [1.03, 1, 0.95],
  low: [0.96, 0.98, 1.05],
});

/* where things are: the ground, and the way from the page to it */
const hillAt = (x, z) => {
  if (band || !stride) return 0;
  const c = LAST * stride - (tall ? 6 : 7),
    k = tall ? 0.62 : 1,
    d = Math.hypot((x - (tall ? 1.5 : 9)) / ((tall ? 19 : 17.5) * k), (z - c + 3) / (12.5 * k));
  return d < 1 ? (tall ? 3.0 : 5.4) * (1 - smooth(0, 1, d)) : 0;
};
const stand = (c, z, lean, ox = 0, oy = 0) => {
  const p = (lean * Math.PI) / 180;
  c.position.set(ox, D * Math.cos(p) + oy, z + D * Math.sin(p));
  c.up.set(0, 1, 0);
  c.lookAt(ox * 0.3, 0, z);
  c.updateMatrixWorld();
  return c;
};
const ray = new T.Raycaster(),
  nd = new T.Vector2(),
  flat = new T.Plane(V(0, 1, 0), 0),
  under = (c, x, y, h = 0, out = V()) => {
    nd.set((x / W) * 2 - 1, 1 - (y / H) * 2);
    ray.setFromCamera(nd, c);
    flat.constant = -h;
    return ray.ray.intersectPlane(flat, out) || out.set(0, h, c.position.z - 90);
  },
  pxAt = (c, p) => H / 2 / Math.tan((FOV * Math.PI) / 360) / -A.copy(p).applyMatrix4(c.matrixWorldInverse).z,
  toScreen = (p, o) => {
    X.copy(p).project(cam);
    o.x = (X.x * 0.5 + 0.5) * W;
    o.y = (0.5 - X.y * 0.5) * H;
    return o;
  };
const m3 = (e, q, w0, h0) => {
  // the one flat map that takes a w0 by h0 rectangle to these four corners
  const [a, b, c, d] = q.map((p) => {
      X.copy(p).project(cam);
      return [(X.x * 0.5 + 0.5) * W, (0.5 - X.y * 0.5) * H];
    }),
    dx1 = b[0] - c[0],
    dx2 = d[0] - c[0],
    sx1 = a[0] - b[0] + c[0] - d[0],
    dy1 = b[1] - c[1],
    dy2 = d[1] - c[1],
    sy1 = a[1] - b[1] + c[1] - d[1],
    den = dx1 * dy2 - dx2 * dy1 || 1e-9,
    g = (sx1 * dy2 - dx2 * sy1) / den,
    h = (dx1 * sy1 - sx1 * dy1) / den;
  return `matrix3d(${[(b[0] - a[0] + g * b[0]) / w0, (b[1] - a[1] + g * b[1]) / w0, 0, g / w0, (d[0] - a[0] + h * d[0]) / h0, (d[1] - a[1] + h * d[1]) / h0, 0, h / h0, 0, 0, 1, 0, a[0], a[1], 0, 1].map((v) => v.toFixed(7)).join()})`;
};

const G = {},
  N = { value: 1e9 },
  floor = new T.Group();
let ground = {},
  word = null;
const table = () => {
  const n = 9,
    P = [];
  for (let i = 0; i < n; i++) {
    const m = wood(['#b98a62', '#c79a70', '#ad7f58'][i % 3], 0.25);
    m.map = m.map.clone();
    m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
    m.map.repeat.set(1, 1);
    m.map.offset.set(i * 0.37, i * 0.21);
    const o = mesh(new T.PlaneGeometry(11.6, 90).rotateX(-Math.PI / 2), m, { cast: false });
    o.position.set((i - (n - 1) / 2) * 11.8, 0, 0);
    floor.add(o);
  }
  const u0 = mesh(
    new T.PlaneGeometry(200, 120).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#1a0d08' }),
  );
  u0.position.y = -0.2;
  floor.add(u0);
  floor.position.y = -2.4;
  scene.add(floor);
};

function* make() {
  table();
  const w0 = band ? 2.2 : tall ? 1.55 : 2.5,
    c0 = w0 * 0.8,
    z0 = band ? -26 : -stride * 0.72,
    z1 = band ? 16 : LAST * stride + 26;
  const g1 = GROUND.map(lin),
    t1 = TRIM.map(lin),
    kd = new T.Color(),
    cut = band
      ? []
      : parts.map((_, i) =>
          i
            ? Math.max(
                under(stand(rest, i * stride, LEAN[i]), W / 2, H * 0.015).z - 1,
                under(stand(rest, (i - 1) * stride, LEAN[i - 1]), W / 2, H).z + 1,
              )
            : -1e9,
        ),
    stripe = (i, z, j) => {
      if (band)
        return kd.copy(
          g1[
            band
              ? document.body.classList.contains('lost')
                ? 3
                : document.body.classList.contains('post')
                  ? 4
                  : 0
              : 0
          ],
        );
      let k = LAST;
      while (k && z < cut[k]) k--;
      if (k < LAST) {
        const q = Math.floor((cut[k + 1] - z) / c0);
        if (q === 0 || q === 2) return t1[k];
        if (q === 1) return kd.copy(g1[k + 1]);
      }
      return kd.copy(g1[k]).multiplyScalar(0.96 + (0.08 * ((j * 7) % 3)) / 2);
    };
  const wide = band ? Math.max(46, (D * 1.15 * W) / H) : tall ? 27 : 60;
  yield* blanket(
    z0,
    z1,
    wide,
    { w: w0, c: c0, high: hillAt, detail: phone ? 0.75 : 1, colour: stripe, poke: true },
    ground,
  );
  scene.add(ground.g);
  ground.show(1e9, 1e9, -1e9);
  G.ball = woolBall(2.1 * Z, 0.13 * Z, (f) => dye(0.2 + f * 0.3), { sides: 4 });
  scene.add(G.ball);
  G.cat = kitten();
  G.cat.g.scale.setScalar(tall ? 0.56 : band ? 0.72 : 1.02);
  scene.add(G.cat.g);
  if (band) {
    yield;
    return;
  }
  const HN = tall
    ? { sx: 6.4, sy: 16.5, gap: 0.3, lead: 1.19, R: 0.84, w: 0.6, c: 0.47, cast: true, hairs: 5, seg: 9 }
    : {
        sx: 7,
        sy: 7,
        gap: 0.33,
        lead: 1.27,
        R: 0.74,
        w: 0.46,
        c: 0.37,
        cast: true,
        hairs: phone ? 6 : 8,
        seg: phone ? 9 : 10,
      };
  word = G.word = name(['PRANAV', 'GARG'], HN, dye, N);
  word.R = HN.R;
  scene.add(word.g);
  G.hat = hat();
  scene.add(G.hat.g);
  ropeStart();
  G.n1 = needle(8.5 * Z, 0.25 * Z);
  G.n2 = needle(8.5 * Z, 0.25 * Z, '#f6b52c');
  scene.add(G.n1, G.n2);
  G.big = needle(wide * 1.1, 0.62 * Z, '#d8321f');
  G.big2 = needle(26 * Z, 0.62 * Z, '#d8321f');
  scene.add(G.big, G.big2);
  yield;
  G.jumper = jumper(words.employer);
  yield;
  G.bomb = bomb();
  yield;
  G.tiles = [...'CATER'].map((c, i) => granny(c, i > 2));
  G.tiles.forEach((t) => scene.add(t.g));
  yield;
  G.fizz = penguin();
  G.fhat = hat('#25232e', '#ff5a1f', '#f4f0e6');
  G.fizz.body.add(G.fhat.g);
  G.fhat.g.position.set(0, 3.55, 0);
  G.fhat.g.scale.setScalar(0.8);
  G.fhat.g.visible = false;
  G.hook = hook(4.6, 0.17);
  scene.add(G.hook);
  yield;
  G.poms = poms(40);
  scene.add(G.poms);
  G.beaks = new T.InstancedMesh(
    new T.ConeGeometry(0.2, 0.5, 8).rotateX(Math.PI / 2),
    new T.MeshStandardMaterial({ color: '#f79a1e', roughness: 0.8 }),
    40,
  );
  G.beaks.count = 0;
  G.beaks.frustumCulled = false;
  scene.add(G.beaks);
  G.poms.count = 0;
  G.socks = [0, 1, 2].map(puppet);
  yield;
  G.swatch = swatch();
  G.moth = moth();
  G.moth.g.scale.setScalar(tall ? 0.55 : 0.95);
  scene.add(G.moth.g);
  G.darn = needle(4.6 * Z, 0.09 * Z, null);
  G.darn.children[0].material = new T.MeshStandardMaterial({
    metalness: 0.9,
    roughness: 0.3,
    color: '#dfe4ea',
  });
  scene.add(G.darn);
  yield;
  G.sheep = [0, 1, 2, 3].map((i) =>
    sheep(['#f6ead2', '#f3e2c0', '#4a4048', '#f6ead2'][i], i + 1, i === 3 ? 0.52 : 0),
  );
  G.sheep.forEach((s) => scene.add(s.g));
  G.daisy = poms(tall ? 22 : 34);
  scene.add(G.daisy);
  for (const t of [G.jumper, G.bomb, G.fizz, ...G.socks, G.swatch]) scene.add(t.g);
  yield;
}

/* laying it out: every block of the page has a place on the blanket */
const own = (o) => {
  o.userData.gone = true;
  scene.add(o);
  return o;
};
function lay() {
  if (!W || !H) return;
  BM.keep = null;
  for (const o of [...scene.children])
    if (o.userData.gone) {
      scene.remove(o);
      o.traverse((c) => {
        if (c.isInstancedMesh) c.dispose?.();
        else if (c.userData.mine) c.geometry.dispose();
      });
    }
  movers = [];
  places = [];
  G.sewn = [];
  zb = parts.map((_, i) => under(stand(rest, i * stride, LEAN[i]), W / 2, H).z);
  if (band) {
    zb = [under(stand(rest, 0, LEAN[0]), W / 2, H).z];
    return;
  }
  parts.forEach((part, i) => {
    const zc = i * stride,
      L = (LEAN[i] * Math.PI) / 180;
    stand(rest, zc, LEAN[i]);
    for (const e of $$('[data-on], .tag', part)) e.style.transform = 'none';
    const spot = (e, foot) => {
      const b = e.getBoundingClientRect(),
        p = under(rest, (b.left + b.right) / 2, foot ? b.bottom : (b.top + b.bottom) / 2).clone(),
        k = pxAt(rest, p);
      return { b, p, k, w: b.width / k, h: b.height / k };
    };
    $$('[data-on]', part).forEach((e, n) => {
      if (!e.offsetWidth) return;
      const { b, p, k } = spot(e),
        paper = e.dataset.on === 'paper',
        y = 0.26,
        c = under(rest, (b.left + b.right) / 2, (b.top + b.bottom) / 2, y).clone(),
        kk = pxAt(rest, c),
        ww = b.width / kk,
        d = b.height / kk / Math.cos(L),
        qd = [
          [b.left, b.top],
          [b.right, b.top],
          [b.right, b.bottom],
          [b.left, b.bottom],
        ].map(([x, z]) => under(rest, x, z, y).clone()),
        map = (u, v) => {
          const f = (k) => mix(mix(qd[0][k], qd[1][k], u), mix(qd[3][k], qd[2][k], u), v) - c[k];
          return [f('x'), f('z')];
        },
        g = own(
          paper
            ? leaflet(ww, d, map)
            : label(ww, d, {
                map,
                seed: i * 9 + n,
                thread: ['#d8321f', '#1f7280', '#e0457b', '#23407c'][(i + n) % 4],
              }),
        );
      g.position.set(c.x, y - 0.1, c.z);
      movers.push({ e, i, g, c, qd, w: ww, d, w0: b.width, h0: b.height, o: -1 });
    });
    for (const e of $$('[data-chain]', part)) {
      const { b, p, w, h } = spot(e),
        text = e.textContent.trim(),
        two = b.width / b.height < text.length * 0.42,
        cut = () => {
          // break at a space or at a capital inside a word, wherever the letters come out biggest
          const at = [],
            H = b.height;
          for (let j = 1; j < text.length && at.length < 6; j++) {
            if (text[j] === ' ') at.push({ index: j, 0: ' ' });
            else if (/[a-z][A-Z]/.test(text.slice(j - 1, j + 1))) at.push({ index: j, 0: '' });
          }
          let best = [text],
            top = 0;
          for (let m = 0; m < 1 << at.length; m++) {
            const out = [];
            let a = 0;
            at.forEach((q, j) => {
              if ((m >> j) & 1) {
                out.push(text.slice(a, q.index));
                a = q.index + q[0].length;
              }
            });
            out.push(text.slice(a));
            /* a piece of a word never shares its line with another word */ let bad = false,
              from = 0;
            for (const l of out) {
              const s = text.indexOf(l, from),
                e = s + l.length;
              from = e;
              if (l.includes(' ') && ((s > 0 && text[s - 1] !== ' ') || (e < text.length && text[e] !== ' ')))
                bad = true;
            }
            if (bad) continue;
            const box = write(out, { height: 1, gap: 0.3, lead: 1.42 }).box,
              s = Math.min(b.width / box.w, H / box.h);
            if (s > top * 1.06) {
              top = s;
              best = out;
            }
          }
          return best;
        },
        g = chain(two ? cut() : [text], w, h / Math.cos(L), {
          colour: () => lin(SEW[i]),
          w: 0.84 * Z,
          rise: (x, z) => hillAt(x + p.x - w / 2, z + p.z),
        });
      own(g.g);
      g.g.position.set(p.x - w / 2 + g.box.w / 2 + g.box.k * 0.06, 0.12, p.z);
      G.sewn.push({ g, i, z: p.z, d: g.box.h / 2 });
    }
    for (const e of $$('[data-put]', part)) {
      const kind = e.dataset.put,
        foot = ['sock', 'fizz'].includes(kind),
        o = spot(e, foot);
      o.i = i;
      o.kind = kind;
      places.push(o);
    }
    if (!i) {
      const e = $('[data-name]', part),
        { b, p, w, h } = spot(e),
        k = Math.min(w / (word.box.w + word.R * 2.1), h / Math.cos(L) / (word.box.h + word.R * 2.3));
      word.k = k;
      word.g.scale.setScalar(k);
      word.g.position.set(p.x, 0, p.z);
      word.g.updateMatrixWorld();
    }
  });
  const P = (k) => places.filter((p) => p.kind === k),
    put = (t, p, s, y = 0) => {
      t.g.scale.setScalar(s);
      t.g.position.set(p.p.x, y, p.p.z);
      t.home = t.g.position.clone();
      t.s = s;
      t.i = p.i;
    },
    cosL = (i) => Math.cos((LEAN[i] * Math.PI) / 180),
    sinL = (i) => Math.sin((LEAN[i] * Math.PI) / 180);
  {
    const p = P('jumper')[0];
    put(G.jumper, p, Math.min(p.w / 26, p.h / (17.6 * cosL(1))));
  }
  {
    const p = P('bomb')[0];
    put(G.bomb, p, Math.min(p.w / 13.2, p.h / (12.2 * cosL(2) + 4.2 * sinL(2))));
    G.bomb.g.position.z += p.h * 0.13;
    G.bomb.home.copy(G.bomb.g.position);
  }
  {
    const p = P('fizz')[0];
    put(G.fizz, p, Math.min(p.w / 3.6, p.h / (4.6 * sinL(2) + 2.6 * cosL(2))));
  }
  {
    const p = P('tiles')[0],
      s = Math.min(p.w / 23.4, p.h / (4.5 * cosL(2)));
    G.tiles.forEach((t, i) => {
      put(t, p, s);
      t.home.x = t.g.position.x = p.p.x + (i - 2) * 4.72 * s;
      t.home.z = t.g.position.z = p.p.z + [0.1, -0.18, 0.12, -0.1, 0.14][i] * s;
      t.g.rotation.y = t.ry = [0.05, -0.04, 0.03, 0.05, -0.06][i];
    });
  }
  P('sock').forEach((p, i) => {
    const t = G.socks[i],
      hh = [6.6, 7.4, 6.0][i];
    p.p.z -= 1.2;
    put(t, p, Math.min(p.w / 3.2, p.h / (hh * sinL(3) + 2.6 * cosL(3)), tall ? 0.8 : 2));
  });
  {
    const p = P('swatch')[0];
    put(G.swatch, p, Math.min(p.w / G.swatch.size[0], p.h / (G.swatch.size[1] * cosL(4))));
  }
  {
    const p = P('field')[0],
      Zc = LAST * stride,
      spots = tall
        ? [
            [-3.6, 0.4, 0.9],
            [2.4, -5.0, 0.5],
            [4.4, 0.8, -0.7],
            [-0.6, 4.6, 1.2],
          ]
        : [
            [-5.6, -0.5, 0.8],
            [8.2, -7.0, 0.35],
            [15.4, -2.2, -0.75],
            [5.4, 1.4, 1.1],
          ];
    G.sheep.forEach((s, i) => {
      const [x, z, a] = spots[i],
        k = tall ? 0.74 : [1.55, 1.2, 1.35, 1.6][i];
      s.g.position.set(x, hillAt(x, Zc + z) - 0.15, Zc + z);
      s.g.rotation.y = a;
      s.g.scale.setScalar(k);
      s.home = s.g.position.clone();
      s.i = LAST;
    });
  }
  {
    const Zc = LAST * stride,
      rr = rng(12),
      m = new T.Matrix4(),
      n = G.daisy.count;
    for (let i = 0; i < n; i++) {
      let x,
        z,
        k = 0;
      do {
        x = (rr() - 0.5) * (tall ? 13 : 40);
        z = Zc + (tall ? -15 + rr() * 20 : -12 + rr() * 20);
      } while (k++ < 30 && G.sheep.some((s) => Math.hypot(s.home.x - x, s.home.z - z) < 3.4 * s.g.scale.x));
      const q = (0.26 + rr() * 0.2) * (tall ? 0.8 : 1.15);
      m.makeScale(q, q * 0.8, q).setPosition(x, hillAt(x, z) + q * 0.35, z);
      G.daisy.setMatrixAt(i, m);
      G.daisy.setColorAt(i, lin(['#fff6e2', '#f6b52c', '#fff6e2', '#f08aa4'][i % 4]));
    }
    G.daisy.instanceMatrix.needsUpdate = G.daisy.instanceColor.needsUpdate = true;
  }
  trail();
  ropeLay();
  if (built) for (const t of all()) t.p = -1;
}
function leaflet(w, d, map) {
  const g = new T.Group(),
    s = sheet(24, 30, (u, v) => {
      const f = Math.abs(((v * 3) % 1) - 0.5) * 2,
        e = Math.exp(-Math.min(u, 1 - u) * w * 1.2);
      const p = map(u, v);
      return [p[0], 0.1 + 0.16 * e * e + 0.02 * Math.sin(u * 7 + v * 3), p[1]];
    }),
    m = mesh(s, new T.MeshStandardMaterial({ color: '#fbf4e4', roughness: 0.85, side: T.DoubleSide }));
  m.userData.mine = true;
  const cell = 0.3 * Math.max(0.6, Z),
    P = [];
  const n = Math.floor((d * 0.86) / cell),
    H = new Many(
      new T.PlaneGeometry(cell * 0.86, cell * 0.86).rotateX(-Math.PI / 2),
      new T.MeshStandardMaterial({ color: '#fff', roughness: 0.9 }),
      n * 2 + Math.ceil(w / cell) * 2,
      { shadow: false, colours: true },
    );
  const c = ['#d8321f', '#f3d9a4', '#1f7280'];
  let k = 0;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < 2; i++) {
      const p = map((cell * (0.95 + i)) / w, 0.07 + ((j + 0.5) * cell) / d),
        o = H.put(p[0], 0.135, p[1], 0, 0, 0, 1);
      H.tint(o, c[(i + j) % 2 ? 1 : j % 6 < 3 ? 0 : 2]);
    }
  }
  H.done();
  g.add(m, H.mesh); // the chart runs down its edge, and two needles hold it down
  const pin = needle(3.4 * Z, 0.1 * Z, '#d8321f');
  pin.position.set(w / 2 - 0.5, 0.12, -d / 2 + 0.3);
  pin.rotation.set(-1.25, 0, -0.7);
  g.add(pin);
  return g;
}

/* the way the ball goes. Between two places it draws something with its thread */
const PIX = [
  [
    [-1.5, 0.6],
    [-0.9, 0.95],
    [-1.02, 0.3],
    [-1.05, -0.2],
    [-1.05, -0.95],
    [-0.52, -0.55],
    [0, -0.62],
    [0.52, -0.55],
    [1.05, -0.95],
    [1.05, -0.2],
    [1.0, 0.35],
    [0.62, 0.82],
    [0, 0.98],
    [-0.55, 0.85],
    [-0.3, 0.45],
    [-0.02, 0.3],
    [0.05, 0.42],
    [-0.1, 0.45],
    [0.25, 0.62],
    [1.4, 0.55],
  ],
  [
    [-1.6, 0.3],
    [-1.35, -0.55],
    [-0.75, -0.02],
    [-0.2, 0.5],
    [0.45, 0.52],
    [1.1, 0.02],
    [0.45, -0.5],
    [-0.2, -0.48],
    [-0.75, 0.05],
    [-1.35, 0.62],
    [-1.2, 0.05],
    [-0.4, 0.9],
    [1.6, 0.75],
  ],
  [
    [-1.4, 0.8],
    [-0.62, 0.8],
    [-0.7, -0.4],
    [-0.72, -0.62],
    [0.62, -0.62],
    [0.62, -0.35],
    [1.08, -0.32],
    [1.08, 0.28],
    [0.6, 0.32],
    [0.5, 0.8],
    [-0.3, 0.85],
    [0.2, 1.02],
    [1.5, 0.85],
  ],
  [
    [-1.5, 0.7],
    [-0.62, 0.82],
    [-0.02, -0.95],
    [0.62, 0.85],
    [-0.95, -0.18],
    [0.98, -0.2],
    [-0.55, 0.95],
    [0.2, 1.1],
    [1.5, 0.8],
  ],
  [
    [-1.4, 0.9],
    [-0.1, 0.98],
    [-0.98, 0.1],
    [-1.02, -0.5],
    [-0.55, -0.86],
    [-0.08, -0.42],
    [0.42, -0.86],
    [1.0, -0.52],
    [0.92, 0.1],
    [0.02, 0.98],
    [0.6, 1.1],
    [1.4, 0.8],
  ],
];
let way = null,
  sRest = [0],
  thread = null,
  wayLen = 1;
const HOMES = tall
    ? [
        [0.8, 0.765],
        [0.8, 0.7],
        [0.9, 0.215],
        [0.88, 0.185],
        [0.93, 0.775],
        [0.6, 0.3],
      ]
    : [
        [0.905, 0.8],
        [0.25, 0.43],
        [0.455, 0.4],
        [0.6, 0.17],
        [0.95, 0.3],
        [0.6, 0.47],
      ],
  // the ways in and out, so that the thread keeps off the words
  INS = tall
    ? [
        [],
        [
          [0.5, 0.12],
          [0.5, 0.4],
        ],
        [[0.7, 0.05]],
        [[0.7, 0.06]],
        [
          [0.985, 0.3],
          [0.985, 0.6],
        ],
        [[0.4, 0.06]],
      ]
    : [
        [],
        [
          [0.47, 0],
          [0.42, 0.24],
        ],
        [
          [0.63, 0],
          [0.575, 0.27],
        ],
        [[0.55, 0.03]],
        [[0.95, 0]],
        [
          [0.62, 0],
          [0.61, 0.2],
        ],
      ],
  OUTS = tall
    ? [
        [[0.9, 1.04]],
        [
          [0.985, 0.76],
          [0.985, 1.03],
        ],
        [
          [0.985, 0.32],
          [0.99, 0.7],
          [0.95, 1.04],
        ],
        [
          [0.985, 0.3],
          [0.99, 0.7],
          [0.9, 1.04],
        ],
        [
          [0.985, 0.9],
          [0.9, 1.04],
        ],
        [],
      ]
    : [
        [[0.98, 1.06]],
        [
          [0.05, 0.46],
          [-0.02, 0.72],
          [0.06, 1.06],
        ],
        [
          [0.425, 0.62],
          [0.42, 0.86],
          [0.36, 1.07],
        ],
        [
          [0.96, 0.19],
          [0.99, 0.55],
          [0.94, 1.07],
        ],
        [
          [0.965, 0.7],
          [0.94, 1.07],
        ],
        [],
      ];
function trail() {
  const pts = [],
    marks = [];
  parts.forEach((_, i) => {
    const h = under(stand(rest, i * stride, LEAN[i]), HOMES[i][0] * W, HOMES[i][1] * H, 0).clone();
    const via = (l) =>
      l.forEach(([x, y]) => {
        stand(rest, i * stride, LEAN[i]);
        pts.push(under(rest, x * W, y * H, 0).clone());
      });
    if (i) {
      const z = (i - 0.5) * stride - (tall ? 2.6 : 1.5),
        s = tall ? 3.6 : 7.2,
        x = tall ? 0 : [4, -5, 3, -4, 2][i - 1],
        P = PIX[i - 1],
        flip = pts[pts.length - 1].x > 0 !== P[0][0] > 0 ? -1 : 1;
      for (const [a, b] of P) pts.push(V(x + a * s * flip, 0, z + b * s * 0.92));
      via(INS[i]);
    }
    marks.push(pts.length);
    pts.push(h);
    via(OUTS[i]);
  });
  const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
  c.arcLengthDivisions = 1500;
  const L = c.getLengths();
  wayLen = c.getLength();
  sRest = marks.map((m) => L[Math.round((m / (pts.length - 1)) * 1500)] / wayLen);
  const n = phone ? 1100 : 1700,
    P = new Float32Array((n + 1) * 3);
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, A);
    const rr = 0.15 * Z;
    P.set([A.x, hillAt(A.x, A.z) + rr * 0.7 + 0.05 * Math.sin(i * 0.7), A.z], i * 3);
  }
  way = { c, P, n };
  if (thread) scene.remove(thread.mesh);
  thread = new Strand(n, 0.16 * Z, { sides: 6, colour: (t) => dye(t * 3 + 0.1) });
  thread.lay(P);
  scene.add(thread.mesh);
}

/* the loose end. Pull it and the stitches come out, the last one first */
const RN = tall ? 56 : 74,
  rope = {
    p: new Float32Array(RN * 3),
    v: new Float32Array(RN * 3),
    a: 1,
    b: 1,
    a0: 1,
    b0: 1,
    peg: Math.round(RN * 0.45),
    held: false,
    to: V(),
    out: 0,
    rest: 0,
    went: 0,
    strand: null,
    quiet: 0,
  },
  tag = $('[data-pull]');
const lastAt = (o) =>
  word.K.where((N.value > 9e8 ? word.n : N.value) - 1, o).applyMatrix4(word.g.matrixWorld);
function ropeStart() {
  rope.strand = new Strand(phone ? 150 : 220, 0.165 * Z, { sides: 7, colour: (t) => dye(0.96 + t * 0.2) });
  scene.add(rope.strand.mesh);
}
function ropeLay() {
  if (!word) return;
  lastAt(A);
  const e = way.c.getPointAt(0, V()),
    k = tall ? 0.5 : 1,
    pts = tall
      ? [
          A.clone(),
          V(A.x + 0.5, 0.3, A.z + 1.4),
          V(A.x - 1.5, 0.15, A.z + 2.9),
          V(A.x - 4.2, 0.15, A.z + 2.6),
          V(A.x - 5.8, 0.15, A.z + 4.0),
          V(A.x - 3.6, 0.15, A.z + 5.2),
          V(A.x - 1.4, 0.15, e.z + 1.2),
          e.clone(),
        ]
      : [
          A.clone(),
          V(A.x + 1.5, 0.4, A.z + 0.4),
          V(A.x + 2.4, 0.2, A.z + 3.4),
          V(A.x - 0.5, 0.2, A.z + 5.0),
          V(A.x - 5, 0.2, A.z + 4.2),
          V(A.x - 7.5, 0.2, A.z + 6.2),
          V(A.x - 4.5, 0.2, A.z + 8.0),
          V(A.x - 1.5, 0.2, e.z + 0.6),
          e.clone(),
        ];
  const P = along(pts, RN - 1);
  rope.p.set(P);
  rope.v.set(P);
  rope.h = P;
  const L = P.len / (RN - 1);
  rope.a = rope.a0 = L * rope.peg * 1.002;
  rope.b = rope.b0 = L * (RN - 1 - rope.peg) * 1.002;
}
const RATIO = tall ? 170 : 150;
function pullOn(dt) {
  const { p, v, peg } = rope,
    n0 = word.n,
    live = u < 0.6;
  if (!live && !rope.rest && N.value > 9e8) return;
  const have = N.value > 9e8 ? n0 : N.value,
    g = -46 * dt * dt,
    steps = Math.max(1, Math.round(dt / 0.016));
  lastAt(B);
  const ex = way.P;
  for (let i = 1; i < RN - 1; i++) {
    const k = i * 3,
      low = p[k + 1] < 0.22 * Z,
      f = low ? 0.55 : 0.965;
    for (let a = 0; a < 3; a += 2) {
      const d = (p[k + a] - v[k + a]) * f;
      v[k + a] = p[k + a];
      p[k + a] += d;
    }
    const d = (p[k + 1] - v[k + 1]) * 0.96;
    v[k + 1] = p[k + 1];
    p[k + 1] += d + g;
  }
  if (!rope.held && rope.h && (!rope.out || rope.rest > 0.7)) {
    const e = Math.min(1, dt * (rope.out ? 1.1 : 1.5));
    for (let k = 3; k < RN * 3 - 3; k++) p[k] += (rope.h[k] - p[k]) * e;
  }
  let e0 = home.x + ballOff.x,
    e2 = home.z + ballOff.z,
    ey = 2.1 * Z * 0.5;
  if (u > 0.03) {
    e0 = ex[0];
    e2 = ex[2];
    ey = 0.15 * Z;
  }
  p[0] = B.x;
  p[1] = B.y + 0.1;
  p[2] = B.z;
  if (rope.held) {
    const k = peg * 3;
    p[k] += (rope.to.x - p[k]) * 0.6;
    p[k + 1] += (rope.to.y - p[k + 1]) * 0.6;
    p[k + 2] += (rope.to.z - p[k + 2]) * 0.6;
  }
  for (let it = 0; it < 26; it++) {
    for (let i = 0; i < RN - 1; i++) {
      const L = i < peg ? rope.a / peg : rope.b / (RN - 1 - peg),
        k = i * 3,
        dx = p[k + 3] - p[k],
        dy = p[k + 4] - p[k + 1],
        dz = p[k + 5] - p[k + 2],
        d = Math.hypot(dx, dy, dz) || 1e-6,
        m0 = i === 0 || (rope.held && i === peg) ? 0 : 1,
        m1 = i === RN - 2 || (rope.held && i + 1 === peg) ? 0 : 1;
      if (d < L || !(m0 + m1)) continue;
      const f = (d - L) / d / (m0 + m1);
      if (m0) {
        p[k] += dx * f;
        p[k + 1] += dy * f;
        p[k + 2] += dz * f;
      }
      if (m1) {
        p[k + 3] -= dx * f;
        p[k + 4] -= dy * f;
        p[k + 5] -= dz * f;
      }
    }
    p[(RN - 1) * 3] = e0;
    p[(RN - 1) * 3 + 1] = ey;
    p[(RN - 1) * 3 + 2] = e2;
    for (let i = 1; i < RN; i++) {
      const y = 0.16 * Z;
      if (p[i * 3 + 1] < y) p[i * 3 + 1] = y;
    }
  }
  if (rope.held) {
    let len = 0;
    const k = peg * 3,
      d = Math.hypot(rope.to.x - B.x, rope.to.y - B.y, rope.to.z - B.z),
      over = Math.max(0, d - rope.a * 0.985);
    if (over > 0 && have > 0) {
      const give = Math.min(over, dt * 60 * Z);
      rope.a += give * 1.0;
      rope.out += give;
      const take = ((give * RATIO) / Z) * 0.62;
      N.value = Math.max(0, have - take);
      rope.went += take;
      if (rope.went > 9) {
        rope.went = 0;
        snd.pop(Math.min(1, give));
      }
    }
    const d2 = Math.hypot(p[k] - e0, p[k + 2] - e2) - rope.b * 0.97;
    if (d2 > 0) {
      ballOff.x += ((p[k] - e0) / (d2 + rope.b)) * d2;
      ballOff.z += ((p[k + 2] - e2) / (d2 + rope.b)) * d2;
    }
    rope.rest = 0;
  } else if (N.value < 9e8) {
    rope.rest += dt;
    const back = smooth(0.7, 1.6, rope.rest);
    if (rope.rest > 0.7) {
      if (!rope.dyed) {
        rope.dyed = true;
        if (rope.out > 0) {
          dyeing = (dyeing + 1) % DYES.length;
          stripes = dyeing === 3 ? 26 : 0;
        }
      }
      const was = N.value,
        rate = Math.max(n0 / 4.2, 700) * back;
      N.value = Math.min(n0, N.value + rate * dt);
      for (let i = Math.floor(was); i < N.value; i++) word.K.tint(i, dyeAt(dyeing, word.frac(i), stripes));
      const left = n0 - N.value;
      rope.a = Math.max(
        rope.a0,
        rope.a - (rope.a - rope.a0) * Math.min(1, (rate * dt) / Math.max(1, left + rate * dt)),
      );
      clickT -= dt;
      if (clickT < 0) {
        clickT = 0.11;
        snd.click();
      }
      if (N.value >= n0) {
        N.value = 1e9;
        rope.rest = 0;
        rope.out = 0;
        rope.dyed = false;
      }
    }
  }
  if (!rope.held) {
    ballOff.x *= 1 - Math.min(1, dt * 0.8);
    ballOff.z *= 1 - Math.min(1, dt * 0.8);
  }
  const s = rope.strand,
    n = s.n,
    o = (pullOn.o ||= new Float32Array((n + 1) * 3)),
    slack = clamp((rope.a - ropeSpan()) / rope.a);
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * (RN - 1),
      k = Math.min(RN - 2, Math.floor(f)),
      t = f - k,
      a = Math.max(0, k - 1) * 3,
      b = k * 3,
      c = (k + 1) * 3,
      d = Math.min(RN - 1, k + 2) * 3;
    for (let j = 0; j < 3; j++) {
      const p0 = p[a + j],
        p1 = p[b + j],
        p2 = p[c + j],
        p3 = p[d + j];
      o[i * 3 + j] =
        0.5 *
        (2 * p1 +
          (p2 - p0) * t +
          (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
          (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
    }
    const curl =
      clamp(rope.out / (6 * Z)) * slack * (k < peg ? 1 : 0) * Math.min(1, f, Math.max(0, peg - f)) * 0.34 * Z;
    if (curl > 0.001) {
      const q = i * 0.95;
      o[i * 3] += Math.cos(q) * curl;
      o[i * 3 + 2] += Math.sin(q) * curl;
      o[i * 3 + 1] += (1 + Math.sin(q * 2)) * curl * 0.4;
    }
  }
  s.lay(o);
  word.show(N.value > 9e8 ? n0 : N.value);
}
const ropeSpan = () => {
  const p = rope.p;
  let s = 0;
  const k = rope.peg * 3;
  return Math.hypot(p[k] - p[0], p[k + 1] - p[1], p[k + 2] - p[2]);
};
let clickT = 0,
  auto = 0;
const home = V(),
  ballOff = { x: 0, z: 0 },
  ballP = V(),
  ballQ = new T.Quaternion(),
  tq = new T.Quaternion();

/* the studio: a fuse, a bang, and something odd */
const BM = { t: -1, kind: -1, n: 0, er: 0.5, erT: 0, hatT: 0, chicks: 0, v: [], paint: 0 };
function boom() {
  if (BM.t >= 0) return;
  BM.t = 0;
  BM.kind = (BM.kind + 1) % 4;
  if (still) {
    BM.t = 3;
    settleBang();
    return;
  }
  snd.fizz();
}
function settleBang() {
  BM.er = 1;
  G.fhat.g.visible = BM.kind === 1;
  if (BM.kind === 2) recolour(1);
  BM.t = -1;
  later();
}
const POP = ['#ff5a1f', '#f6b52c', '#f4f0e6', '#e0457b', '#2d8f97', '#7fc6a4'];
// what has words on it: nothing that flies out of the bomb may come down there
const keeps = (k) =>
  (BM.keep ||= [
    ...movers.filter((m) => m.i === 2).map((m) => [m.c.x, m.c.z, m.w / 2, m.d / 2]),
    [G.tiles[2].home.x, G.tiles[2].home.z, 11.9 * k, 2.5 * k],
    ...G.sewn.filter((s) => s.i === 2).map((s) => [s.g.g.position.x, s.z, s.g.box.w / 2, s.d + 0.3]),
  ]);
const lands = (h, a, e, up, q, s) => {
  let x = h.x,
    z = h.z,
    y = 3.2 * s,
    vx = Math.cos(a) * e * s,
    vz = Math.sin(a) * e * 0.8 * s,
    vy = up * s;
  for (let i = 0; i < 110; i++) {
    vy -= s;
    y += vy / 30;
    x += vx / 30;
    z += vz / 30;
    if (y < q) {
      y = q;
      vy = Math.abs(vy) > 2.4 * s ? -vy * 0.52 : 0;
      vx *= 0.84;
      vz *= 0.84;
    }
    if (y < q * 3.4)
      for (const [bx, bz, hw, hd] of keeps(s))
        if (Math.abs(x - bx) < hw + q + 0.5 * s && Math.abs(z - bz) < hd + q + 0.5 * s) return false;
  }
  return true;
};
function burst() {
  const s = G.bomb.s,
    h = G.bomb.home;
  BM.v = [];
  G.poms.count = 40;
  BM.chicks = BM.kind === 3 ? 1 : 0;
  for (let i = 0; i < 40; i++) {
    const q = (0.45 + r() * 0.55) * s * (BM.chicks ? 0.95 : 1);
    let a,
      e,
      up,
      n = 0;
    do {
      a = r() * TAU;
      e = (3 + r() * 11) * (n > 30 ? 0.4 : 1);
      up = 9 + r() * 15;
    } while (n++ < 60 && !lands(h, a, e, up, q, s));
    BM.v.push({
      p: V(h.x, 3.2 * s, h.z),
      v: V(Math.cos(a) * e * s, up * s, Math.sin(a) * e * 0.8 * s),
      r: q,
      q: new T.Quaternion(),
      life: 1,
      a: r() * TAU,
      t: r() * 3,
    });
    G.poms.setColorAt(i, lin(BM.chicks ? ['#ffd84a', '#ffe27a', '#fbc93a'][i % 3] : POP[i % 6]));
  }
  G.poms.instanceColor.needsUpdate = true;
  shake = 1;
  snd.bang();
  G.tiles.forEach((t, i) => {
    t.v = V((t.home.x - h.x) * 0.12, (9 + r() * 7) * s, 0);
    t.spin = (r() < 0.5 ? -1 : 1) * TAU * (1 + (i % 2));
    t.fly = 1e-3;
  });
  G.fizz.vy = 9 * s;
}
function recolour(k) {
  const a = BM.paint;
  BM.paint = k;
  const c1 = lin('#f2a4b8'),
    c2 = lin('#ffe27a'),
    c0 = lin(GROUND[2]),
    tmp = new T.Color();
  for (const p of ground.parts) {
    const zc = (p.z0 + p.z1) / 2 / stride;
    if (Math.abs(zc - 2) > 0.62) continue;
    for (let i = 0; i < p.K.n; i++) {
      const z = (p.a + Math.floor(i / ground.cols) + 0.5) * ground.c + ground.z0;
      if (Math.abs(z / stride - 2) > 0.42) continue;
      const f = clamp(k * 1.6 - Math.abs(p.K.O[i * 3] - G.bomb.home.x) / 40);
      p.K.tint(i, tmp.copy(c0).lerp(Math.floor(z / ground.c / 2) & 1 ? c1 : c2, f));
    }
  }
}
const M4 = new T.Matrix4(),
  S3 = V();
function studio(dt, on) {
  const b = G.bomb,
    s = b.S,
    k = b.s;
  if (BM.t >= 0) {
    BM.t += dt;
    const t = BM.t;
    if (t < 1.25) {
      b.fuse(1 - t / 1.25);
      s.shake = smooth(0.2, 1.2, t);
      s.squash = 0.16 * smooth(0.7, 1.2, t);
      G.fizz.S.flap = smooth(0.4, 1, t) * 0.7;
    } else if (!BM.done) {
      BM.done = true;
      burst();
      s.gone = 1;
      s.shake = s.squash = 0;
    }
    if (BM.done) {
      if (BM.kind === 0) BM.er = Math.min(1, BM.er + dt * 3);
      if (BM.kind === 1 && t > 2.0) {
        const f = clamp((t - 2) / 0.55);
        G.fhat.g.visible = true;
        G.fhat.g.position.y = 3.55 + 9 * (1 - f) ** 2 + (f >= 1 ? 0 : 0);
      }
      if (BM.kind === 2) recolour(clamp((t - 1.4) / 1.6));
      if (t > 4.6) {
        s.gone = 0;
        b.again(clamp((t - 4.6) / 2.4, 0.001, 1));
        b.fuse(clamp((t - 6.2) / 0.8));
        clickT -= dt;
        if (clickT < 0 && t < 7) {
          clickT = 0.13;
          snd.click();
        }
      }
      if (t > 7.2) {
        BM.t = -1;
        BM.done = false;
        b.grow(1);
        b.fuse(1);
      }
      G.fizz.S.flap *= 1 - Math.min(1, dt * 0.9);
    }
  }
  for (const [i, p] of BM.v.entries()) {
    p.v.y -= 30 * k * dt;
    p.p.addScaledVector(p.v, dt);
    p.t += dt;
    if (p.p.y < p.r) {
      p.p.y = p.r;
      if (p.v.y < -2) snd.pop(0.2);
      p.v.y = Math.abs(p.v.y) > 2.4 * k ? -p.v.y * 0.52 : 0;
      p.v.x *= 0.84;
      p.v.z *= 0.84;
      for (const [bx, bz, hw, hd] of keeps(k)) {
        const ax = p.p.x - bx,
          az = p.p.z - bz,
          ox = hw + p.r - Math.abs(ax),
          oz = hd + p.r - Math.abs(az);
        if (ox > 0 && oz > 0) {
          if (ox < oz) p.v.x += Math.sign(ax || 1) * 26 * k * dt * 4;
          else p.v.z += Math.sign(az || 1) * 26 * k * dt * 4;
        }
      }
      if (BM.chicks && p.t > 2.2 && r() < dt * 2.2) {
        p.a += (r() - 0.5) * 2.4;
        p.v.set(Math.sin(p.a) * 3.2 * k, 5.2 * k, Math.cos(p.a) * 3.2 * k);
      }
    }
    if (!BM.chicks) {
      A.set(p.v.z, 0, -p.v.x);
      const l = A.length();
      if (l > 0.01) p.q.premultiply(tq.setFromAxisAngle(A.divideScalar(l), (l * dt) / p.r));
    } else p.q.setFromAxisAngle(UP, p.a);
    const sc = p.r * on;
    G.poms.setMatrixAt(i, M4.compose(p.p, p.q, S3.setScalar(Math.max(0.001, sc))));
    if (BM.chicks) {
      A.set(0, 0.1, 0.95).applyQuaternion(p.q).multiplyScalar(p.r).add(p.p);
      G.beaks.setMatrixAt(i, M4.compose(A, p.q, S3.setScalar(Math.max(0.001, sc))));
    }
  }
  G.beaks.count = BM.chicks ? BM.v.length : 0;
  if (BM.v.length) {
    G.poms.instanceMatrix.needsUpdate = true;
    G.beaks.instanceMatrix.needsUpdate = true;
  }
  G.tiles.forEach((t, i) => {
    if (t.fly) {
      t.v.y -= 30 * k * dt;
      t.g.position.addScaledVector(t.v, dt);
      const f = clamp(t.g.position.y / (3 * k));
      if (t.g.position.y <= 0) {
        t.g.position.copy(t.home);
        t.g.rotation.set(0, t.ry + (r() - 0.5) * 0.1, 0);
        t.fly = 0;
        t.dent = 1;
      } else {
        t.fly += dt;
        t.g.rotation.x =
          t.spin * clamp((t.fly * 30 * k) / (2 * (t.vy0 ||= t.v.y + 1))) * 0 +
          t.spin * (1 - Math.exp(-t.fly * 2.2));
        if (t.v.y < 0 && t.g.position.y < 2.4 * k)
          t.g.rotation.x += (Math.round(t.g.rotation.x / TAU) * TAU - t.g.rotation.x) * Math.min(1, dt * 16);
        t.g.position.x += (t.home.x - t.g.position.x) * Math.min(1, dt * 1.5);
      }
    } else if (t.hop > 0) {
      t.hop -= dt * 1.8;
      t.g.position.y = Math.sin(Math.PI * clamp(1 - t.hop)) * 1.6 * k;
      if (t.hop <= 0) t.g.position.y = 0;
    } else t.vy0 = 0;
  });
  const f = G.fizz;
  if (f.vy) {
    f.vy -= 30 * k * dt;
    f.S.hop = Math.max(0, f.S.hop + (f.vy * dt) / f.s);
    if (f.S.hop === 0 && f.vy < 0) f.vy = Math.abs(f.vy) > 3 ? -f.vy * 0.3 : 0;
  }
  // the last two letters are still being made
  if (BM.er < 1 && !still && on > 0.9) {
    BM.er = Math.min(1, BM.er + dt / 13);
    if (BM.er >= 1) {
      BM.wait = 0;
      snd.boing();
      G.tiles.forEach((t, i) => (t.hop = 1 + i * 0.22));
      G.fizz.vy = 8 * k;
    }
  } else if (BM.er >= 1 && !still) {
    BM.wait = (BM.wait || 0) + dt;
    if (BM.wait > 16 && BM.t < 0) BM.er = 0;
  }
  const e = clamp(BM.er * 2),
    e2 = clamp(BM.er * 2 - 1);
  if (on > 0.98) {
    G.tiles[3].grow(0.12 + 0.88 * e);
    G.tiles[4].grow(e2);
  }
  const w0 = BM.er < 0.5 ? 3 : 4,
    T0 = G.tiles[w0],
    part = T0.parts.find((p) => (w0 === 3 ? 0.12 + 0.88 * e : e2) * T0.n < p.b) || T0.parts[1];
  part.K.where(clamp((w0 === 3 ? 0.12 + 0.88 * e : e2) * T0.n - part.a, 0, part.K.n - 1), A);
  T0.g.updateMatrixWorld();
  A.applyMatrix4(T0.g.matrixWorld);
  G.hook.visible = on > 0.5 && BM.er < 1;
  const st = Math.sin(w.t * 9);
  G.hook.position.copy(A).add(B.set(0.1, 0.2 + st * 0.3, 0).multiplyScalar(k));
  G.hook.scale.setScalar(k);
  G.hook.rotation.set(-0.35 + st * 0.06, w.t * 0, -0.72 + st * 0.05);
}

/* the moth, and the hole */
const MO = { p: V(), to: V(), t: 0, n: 0, mode: 'eat', cx: 8, cy: 8, darn: -1, a: 0 };
function darnIt() {
  if (MO.darn >= 0 || !G.swatch.eaten.size) return;
  MO.mode = 'off';
  MO.t = 0;
  MO.darn = 0;
  if (still) {
    while (G.swatch.darn(9));
    MO.darn = -1;
    later();
  }
}
function eatOne() {
  const s = G.swatch;
  let best = null,
    bd = 1e9;
  for (let j = 2; j < s.rows - 2; j++)
    for (let i = 2; i < s.cols - 2; i++) {
      const d = Math.hypot(i - MO.cx, (j - MO.cy) * 0.9) + ((i * 7 + j * 13) % 5) * 0.28;
      if (d < bd && !s.eaten.has(j * s.cols + (j & 1 ? s.cols - 1 - i : i))) {
        bd = d;
        best = [i, j];
      }
    }
  if (best) {
    s.eat(...best);
    s.spot(best[0], best[1], A);
    MO.to.copy(A).multiplyScalar(s.s).add(s.g.position);
    MO.to.y += 0.3 * s.s;
    MO.n++;
  }
}
function mothy(dt, on) {
  const m = G.moth,
    s = G.swatch;
  if (!on) {
    m.g.visible = G.darn.visible = false;
    return;
  }
  m.g.visible = true;
  MO.t += dt;
  if (MO.mode === 'eat') {
    if (MO.t > 0.55 && s.eaten.size < 26) {
      MO.t = 0;
      eatOne();
    }
    m.S.fly = 0;
  } else {
    if (MO.mode === 'off') {
      MO.to.set(
        s.home.x + (tall ? 4.2 : 6) * Math.sin(w.t * 0.9),
        (tall ? 3 : 5) + Math.sin(w.t * 2.3),
        s.home.z - 2 + 3 * Math.cos(w.t * 0.7),
      );
      if (MO.t > 7 && MO.darn < 0) {
        MO.mode = 'back';
        MO.cx = 4 + r() * (s.cols - 9);
        MO.cy = 4 + r() * (s.rows - 9);
      }
    } else {
      s.spot(Math.round(MO.cx), Math.round(MO.cy), A);
      MO.to.copy(A).multiplyScalar(s.s).add(s.g.position);
      MO.to.y += 0.5 * s.s;
      if (m.g.position.distanceTo(MO.to) < 0.5) {
        MO.mode = 'eat';
        MO.t = 0;
      }
    }
    m.S.fly = 1;
  }
  A.subVectors(MO.to, m.g.position);
  const far = A.length();
  m.g.position.addScaledVector(A, Math.min(1, dt * (m.S.fly ? 2.6 : 6)));
  if (far > 0.3) {
    const a = Math.atan2(A.x, A.z),
      d = Math.atan2(Math.sin(a - MO.a), Math.cos(a - MO.a));
    MO.a += d * Math.min(1, dt * 5);
  }
  m.g.rotation.y = MO.a;
  if (m.S.fly) m.g.position.y += Math.sin(w.t * 17) * dt * 3;
  G.darn.visible = MO.darn >= 0;
  if (MO.darn >= 0) {
    MO.darn += dt;
    clickT -= dt;
    if (clickT < 0) {
      clickT = 0.09;
      s.darn(1);
      snd.pop(0.1);
    }
    if (s.last != null) {
      s.where(s.last, A).multiplyScalar(s.s).add(s.g.position);
      G.darn.position.lerp(
        A.add(B.set(0, 0.3 + 0.5 * Math.abs(Math.sin(w.t * 16)), 0).multiplyScalar(s.s)),
        Math.min(1, dt * 20),
      );
      G.darn.rotation.set(0.9, 0, 0.9 + 0.3 * Math.sin(w.t * 16));
    }
    if (!s.eaten.size) {
      MO.darn = -1;
      snd.boing();
    }
  }
}

/* page and camera */
const measure = () => {
    tops = parts.map((p) => p.offsetTop);
  },
  where = () => {
    const y = scrollY;
    let i = 0;
    while (i < LAST && tops[i + 1] <= y) i++;
    return i >= LAST ? LAST : i + clamp((y - tops[i]) / (tops[i + 1] - tops[i]));
  };
const fit = () => {
  const a = cv.clientWidth,
    b = cv.clientHeight;
  if (!a || !b || (a === W && b === H)) return;
  const old = W;
  W = a;
  H = b;
  look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  cam.aspect = rest.aspect = W / H;
  cam.updateProjectionMatrix();
  rest.updateProjectionMatrix();
  const t = Math.tan((FOV * Math.PI) / 360),
    a1 = W / H;
  D = band
    ? 15 / 2 / t
    : tall
      ? Math.max(14.2 / 2 / t / a1, 24 / 2 / t)
      : Math.max(40 / 2 / t / a1, 21 / 2 / t);
  stride = band ? 40 : tall ? Math.max(40, (14.2 / a1) * 1.6) : 47;
  if (!band) {
    measure();
    if (word) lay();
  } else lay();
  if (old && !band && innerWidth < innerHeight * 0.95 !== tall) location.reload();
};
const ease = (f) => smooth(0.05, 0.95, f),
  edgeAt = (v) => {
    const k = Math.min(LAST, Math.floor(v)),
      f = v - k;
    return k >= LAST ? zb[LAST] + 4 : mix(zb[k] + 4, zb[k + 1] + 4, smooth(0.24, 0.99, f));
  };
function shoot(dt) {
  const k = Math.floor(u),
    f = ease(u - k),
    a = band ? 0 : (k + f) * stride,
    l = band ? LEAN[0] : mix(LEAN[k], LEAN[Math.min(LAST, k + 1)], f),
    e = still || pinned ? 1 : Math.min(1, dt * 3);
  mouse.sx += ((still ? 0 : mouse.px) - mouse.sx) * e;
  mouse.sy += ((still ? 0 : mouse.py) - mouse.sy) * e;
  if (!still) {
    if (Math.abs(mouse.px - mouse.sx) < 0.003) mouse.sx = mouse.px;
    if (Math.abs(mouse.py - mouse.sy) < 0.003) mouse.sy = mouse.py;
  }
  shake = shake > 0.002 ? shake * Math.exp(-dt * 4) : 0;
  const j = reduced ? 0 : shake;
  stand(
    cam,
    a,
    l + mouse.sy * 1.6,
    mouse.sx * 1.6 * Z + Math.sin(w.t * 60) * j * 0.3,
    Math.sin(w.t * 71) * j * 0.3,
  );
  w.zc = a;
  w.lean = l;
  look.lens.focus = D - 1 - 4.5 * Z * smooth(36, 47, l);
  fill.intensity = 0.7 + 1.7 * smooth(34, 47, l);
  fill.position.set(a * 0 + 12, 26, 40);
  look.lens.blur = mix(1.05, 0.62, smooth(34, 46, l)) * (tall ? mix(1, 0.55, smooth(26, 34, l)) : 1);
  const R = (tall ? Math.max(14.2, 14.2 / (W / H)) * 0.56 : 40 * 0.56) * (1 + smooth(34, 50, l) * 0.2),
    c = sun.shadow.camera;
  aim.position.set(0, 0, a - smooth(30, 50, l) * 3);
  sun.position.copy(dir).multiplyScalar(60).add(aim.position);
  bars.position.copy(dir).multiplyScalar(48).add(aim.position);
  bars.lookAt(aim.position);
  bars.scale.setScalar(tall ? 0.55 : 1);
  if (Math.abs(c.right - R) > 0.4) {
    Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 130 });
    c.updateProjectionMatrix();
  }
}

const all = () =>
  band ? [] : [G.jumper, G.bomb, ...G.tiles.slice(0, 3), G.fizz, ...G.socks, G.swatch, ...G.sheep];
function words3d() {
  const s = {};
  for (const m of movers) {
    const near = 1 - smooth(0.46, 0.6, Math.abs(u - m.i)),
      o = m.i === 0 ? near : near * clamp((edgeAt(u) - m.c.z - m.d / 2 + 2) / 3);
    m.g.visible = o > 0.01;
    if (Math.abs(o - m.o) > 0.004 || o < 0.01 !== m.o < 0.01) {
      m.o = o;
      m.e.style.setProperty('--o', o.toFixed(3));
      m.e.style.pointerEvents = o < 0.5 || Math.abs(u - m.i) > 0.4 ? 'none' : '';
    }
    if (o > 0.01) {
      const t = m3(m.e, m.qd, m.w0, m.h0);
      if (t !== m.was) {
        m.was = t;
        const pr = m.e.parentElement.closest('[data-on], .plot');
        m.e.style.transform = `translate(${-m.x0}px, ${-m.y0}px) ` + t;
      }
    }
  }
}
const homeOf = () => {
  for (const m of movers) {
    m.e.style.transform = 'none';
    const b = m.e.getBoundingClientRect();
    m.x0 = b.left;
    m.y0 = b.top;
    m.was = '';
  }
  if (tag) {
    tag.style.transform = 'none';
  }
};

/* one moment */
function tick(dt, blind) {
  w.t += dt;
  look.time += dt;
  U.uTime.value = w.t;
  if (scrollY !== sY) {
    sY = scrollY;
    idle = 0;
  } else idle += dt;
  const to = pin ?? (band ? 0 : where()),
    du = to - u;
  if (seen < -1 || still || Math.abs(du) < 2e-4) u = to;
  else
    u += clamp(
      du * Math.min(1, dt * 5),
      -Math.max(1.3, Math.abs(du) * 1.5) * dt,
      Math.max(1.3, Math.abs(du) * 1.5) * dt,
    );
  seen = u;
  shoot(dt);
  if (!built && !band) {
    if (!blind) draw();
    return;
  }
  const edge = band ? 1e9 : edgeAt(u),
    span = tall ? 26 : 32;
  if (ground.show) ground.show(edge, w.zc + span * 0.62 + 6, w.zc - span * (w.lean > 40 ? 1.5 : 0.95));
  floor.position.z = w.zc + 10;
  floor.visible = !band;
  if (!band) {
    needles(edge, dt);
    things(edge, dt);
    if (word) {
      word.g.visible = G.hat.g.visible = rope.strand.mesh.visible = u < 0.95;
      pullOn(dt);
      hatty(dt);
    }
    if (Math.abs(u - 2) < 0.75) studio(dt, 1 - smooth(0.5, 0.7, Math.abs(u - 2)));
    else {
      G.hook.visible = false;
      if (Math.abs(u - 2) > 0.9) {
        BM.v = [];
        G.poms.count = G.beaks.count = 0;
      }
    }
    mothy(dt, Math.abs(u - 4) < 0.6 && edge > G.swatch.home.z + 6);
  }
  rolling(dt);
  cat(dt);
  const p = mouse.at;
  U.uPoke.value.w +=
    ((mouse.on && !rope.held && !still ? 0.55 * Z : 0) - U.uPoke.value.w) * Math.min(1, dt * 9);
  if (mouse.on) {
    under(cam, mouse.x, mouse.y, 0, p);
    U.uPoke.value.x += (p.x - U.uPoke.value.x) * Math.min(1, dt * 14);
    U.uPoke.value.z += (p.z - U.uPoke.value.z) * Math.min(1, dt * 14);
  }
  if (!blind) draw();
}
function draw() {
  U.uSunV.value.copy(dir).transformDirection(cam.matrixWorldInverse);
  scene.updateMatrixWorld();
  if (!band) {
    words3d();
    tagAt();
    const k = Math.round(u);
    plots.forEach((p, i) => {
      const on = Math.abs(u - i) < 0.62;
      if (p._on !== on) {
        p._on = on;
        p.classList.toggle('on', on);
      }
    });
  }
  look.render(scene, cam);
  if (!root.classList.contains('drawn')) firstLight();
}
let shown = false;
const firstLight = () => {
  if (shown) return;
  shown = true;
  root.classList.add('drawn');
};
const tagP = { x: 0, y: 0 };
function tagAt() {
  if (!tag || u > 0.6) return;
  const k = rope.peg * 3;
  A.set(rope.p[k], rope.p[k + 1] + 0.2, rope.p[k + 2]);
  toScreen(A, tagP);
  const wd = tag.offsetWidth,
    x = clamp(tagP.x - 14, 8, W - wd - 8),
    y = Math.min(tagP.y - tag.offsetHeight / 2, H - tag.offsetHeight - 8);
  tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rope.held ? -4 : 2}deg)`;
  tag.style.pointerEvents = u < 0.3 ? '' : 'none';
}

/* the needles: the big ones carry the row being knitted, the small ones mend the name */
let was = 0;
function needles(edge, dt) {
  const c = ground.cols,
    n = clamp(ground.N, 0, ground.cols * ground.rows - 1),
    j = Math.floor(n / c),
    f = n / c - j,
    X0 = ((c - 1) / 2 - f * (c - 1)) * ground.w,
    z = ground.z0 + (j + 0.5) * ground.c,
    y = 0.5 * Z,
    vis = z < zb[LAST] + 3;
  G.big.visible = vis;
  const v = Math.abs(ground.N - was);
  was = ground.N;
  if (v > 0.5) {
    clickT -= dt;
    if (clickT < 0) {
      clickT = 0.12;
      snd.click();
    }
  }
  const wob = still || pinned ? 0 : Math.min(1, v / 6) * Math.sin(w.t * 24);
  G.big.position.set(-ground.cols * ground.w * 0.56, y + 0.25, z + 0.25 * ground.c);
  G.big.rotation.set(0, 0, -Math.PI / 2);
  G.big2.visible = vis;
  G.big2.position.set(X0, y + 0.4 + wob * 0.5, z + 0.2 * ground.c);
  G.big2.rotation.set(1.18 + wob * 0.05, 0, -0.62 + wob * 0.06);
  const on = (N.value < 9e8 && !rope.held && rope.rest > 0.5) || start > 0;
  G.n1.visible = G.n2.visible = on;
  if (on) {
    lastAt(A);
    const q = Math.sin(w.t * 26);
    G.n1.position.copy(A);
    G.n2.position.copy(A);
    G.n1.position.y += 0.35 * Z;
    G.n2.position.y += 0.5 * Z + q * 0.1;
    G.n1.rotation.set(1.0, 0, -0.62 + q * 0.07);
    G.n2.rotation.set(1.05 + q * 0.1, 0, 0.5 - q * 0.07);
  }
}
let start = 0;
/* the hat on the A: it falls off if there is no A */
const HT = { on: 1, y: 0, vy: 0, a: 0 };
function hatty(dt) {
  const L = word.letters[7],
    k = word.k,
    wdg = (N.value > 9e8 ? 1 : 0) || word.frac(Math.max(0, N.value - 1)) > 0.69;
  const y = -L.y * HNsy(),
    x = L.x * (word.box.w / (word.lw || word.box.w));
  HT.on += ((wdg ? 1 : 0) - HT.on) * Math.min(1, dt * (wdg ? 5 : 9));
  const g = G.hat.g,
    e = HT.on;
  A.copy((word.hatAt ||= hatSpot()))
    .multiplyScalar(k)
    .add(word.g.position);
  g.position.set(
    A.x + (1 - e) * 1.6 * k,
    A.y - (1 - e) * 0.55 * k + Math.sin(Math.PI * e) * 1.2 * k * (wdg ? 1 : 0),
    A.z + (1 - e) * 1.2 * k,
  );
  g.scale.setScalar(k * (tall ? 1.05 : 0.93));
  g.rotation.set(-1.02 - 0.18 * e, 0.15 + (1 - e) * 0.9, 0.2 - (1 - e) * 0.5);
}
const HNsy = () => 1,
  hatSpot = () => {
    let top = null;
    for (const [a, b] of word.parts)
      for (let i = a; i < b; i += 3) {
        word.K.where(i, B);
        const f = word.frac(i);
        if (f > 0.62 && f < 0.75 && (!top || B.z < top.z)) top = B.clone();
      }
    return V(top.x + 0.05, 0.62, top.z + (tall ? 2.5 : 1.75));
  };

/* everything else lying about */
let tipT = 0;
function things(edge, dt) {
  for (const t of all()) {
    const z = t.home.z,
      p = clamp((edge - z + 1.5) / clamp(zb[t.i] + 4.5 - z, 5, 15)),
      near = Math.abs(u - t.i) < 0.95;
    t.g.visible = near && p > 0;
    if (t.g.visible && !(t === G.bomb && BM.t >= 0) && !(t === G.swatch && p >= 1)) t.grow(p);
    if (t === G.swatch && p >= 1 && t.p !== 1) {
      t.grow(1);
      t.p = 1;
    }
    if (t !== G.swatch && t.p < 1) t.p = p;
    if (near && t.pose) t.pose(w.t + (t.i || 0), dt);
  }
  for (const t of G.tiles.slice(3)) t.g.visible = Math.abs(u - 2) < 0.8 && edge > t.home.z + 4;
  G.daisy.visible = Math.abs(u - LAST) < 0.5 && edge > LAST * stride + 8;
  for (const s of G.sewn) {
    const p = clamp((edge - s.z + s.d + 1) / (s.d * 2 + 12));
    s.g.g.visible = p > 0 && Math.abs(u - s.i) < 0.8;
    s.g.grow(p);
  }
  const wv = G.jumper.S,
    want = Math.abs(u - 1) < 0.22 ? 1 : 0;
  wv.wave +=
    ((want && (still || (w.t * 0.16) % 1 < 0.62 || wv.hold > 0) ? 1 : 0.04) - wv.wave) *
    Math.min(1, dt * 2.4);
  wv.hold = Math.max(0, (wv.hold || 0) - dt);
  if (still) wv.wave = 0.9;
  if (Math.abs(u - 3) < 0.6) {
    tipT -= dt;
    if (tipT < 0) {
      tipT = 1.6 + r() * 1.4;
      w.talker = w.over ?? Math.floor(r() * 3);
    }
    G.socks.forEach((s, i) => {
      const me = (w.over ?? w.talker) === i,
        o = me && !reduced ? Math.max(0, Math.sin(w.t * 13 + i)) * (0.6 + 0.4 * Math.sin(w.t * 3.1)) : 0,
        k = Math.min(1, dt * 14);
      s.S.say += ((still ? (i === 1 ? 0.8 : 0.12) : o) - s.S.say) * k;
      if (o > 0.6 && s.S.was <= 0.6) snd.talk(i);
      s.S.was = o;
      const lx = mouse.on ? clamp((mouse.at.x - s.g.position.x) * 0.06, -0.6, 0.6) : (w.talker - i) * 0.28;
      s.S.look += (lx - s.S.look) * Math.min(1, dt * 4);
      s.S.nod += ((me ? 1 : 0) - s.S.nod) * Math.min(1, dt * 3);
    });
  }
  if (Math.abs(u - LAST) < 0.7)
    for (const s of G.sheep)
      if (s.vy) {
        s.vy -= 30 * dt;
        s.S.hop = Math.max(0, s.S.hop + s.vy * dt);
        if (!s.S.hop && s.vy < 0) s.vy = 0;
      }
}

/* the ball. It gets smaller, since everything here is made from it */
const _v = V();
let sNow = 0;
function rolling(dt) {
  let R = (2.1 + 0.13) * Z;
  if (band) {
    const s = (W / H) * 7.6,
      x = still ? -s * 0.42 : -s * 0.1 + Math.sin(w.t * 0.22) * s * 0.72,
      z = 1.6 + Math.cos(w.t * 0.31) * 1.3;
    ballP.set(x, R - 0.1, still ? 1.4 : z);
  } else {
    const k = Math.min(LAST, Math.floor(u)),
      f = u - k,
      s1 = k >= LAST ? 1 : mix(sRest[k], sRest[k + 1], smooth(0.16, 0.99, f)),
      lim = edgeAt(u) - 4.2 * Z;
    let s0 = sRest[k];
    if (f > 0.02)
      while (s0 < s1 && way.P[Math.min(way.n, Math.round(s0 * way.n)) * 3 + 2] < lim) s0 += 0.0015;
    else s0 = s1;
    s0 = Math.min(s0, s1);
    if (still || pinned || (dt > 0.049 && soft)) sNow = s0;
    else sNow += clamp(s0 - sNow, -dt * 0.55, dt * 0.55);
    const s = sNow,
      e = mix(1, 0.4, clamp(u / LAST));
    G.ball.scale.setScalar(e);
    R *= e;
    way.c.getPointAt(clamp(s, 0, 1), A);
    if (!home.lengthSq()) way.c.getPointAt(0, home);
    const o = 1 - smooth(0, 0.1, u);
    A.x += ballOff.x * o;
    A.z += ballOff.z * o;
    ballP.set(A.x, hillAt(A.x, A.z) + R - 0.12 * Z, A.z);
    thread.show(s - (0.4 * R) / wayLen);
  }
  _v.subVectors(ballP, G.ball.position);
  const d = Math.hypot(_v.x, _v.z);
  if (d > 1e-4 && d < 60) {
    A.set(_v.z, 0, -_v.x).normalize();
    G.ball.quaternion.premultiply(tq.setFromAxisAngle(A, d / R));
  }
  G.ball.position.copy(ballP);
  w.ballV = d / Math.max(dt, 0.001);
  U.uDent.value.set(ballP.x, R * 0.8, ballP.z, 0.42 * Z);
}

/* the kitten */
const K9 = { v: 0, mode: 'sit', t: 0, hold: 0 };
function cat(dt) {
  const c = G.cat,
    g = c.g,
    S = c.S,
    k = g.scale.x;
  if (!c.set) {
    c.set = true;
    catHome(A);
    g.position.copy(A);
    g.rotation.y = A.w0 ?? -0.5;
  }
  K9.t += dt;
  catHome(A);
  const dx = A.x - g.position.x,
    dz = A.z - g.position.z,
    d = Math.hypot(dx, dz);
  if ((d > 1.6 * k || (K9.v > 0.5 && d > 0.3 * k)) && !still) {
    const s = clamp(d * 2.6, 3, d > 24 ? 90 : 34) * (band ? 0.4 : 1);
    K9.v += (s - K9.v) * Math.min(1, dt * 7);
    const a = Math.atan2(dx, dz),
      e = Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y));
    g.rotation.y += e * Math.min(1, dt * 9);
    g.position.x += (dx / d) * Math.min(d, K9.v * dt);
    g.position.z += (dz / d) * Math.min(d, K9.v * dt);
  } else {
    if (still) {
      g.position.x = A.x;
      g.position.z = A.z;
    }
    K9.v *= 1 - Math.min(1, dt * 8);
    const e = Math.atan2(Math.sin(A.w0 - g.rotation.y), Math.cos(A.w0 - g.rotation.y));
    g.rotation.y += e * (still ? 1 : Math.min(1, dt * 4));
  }
  const run = clamp(K9.v / 6);
  S.run += (run - S.run) * Math.min(1, dt * 9);
  S.sit += ((run > 0.15 ? 0 : 1) - S.sit) * Math.min(1, dt * 6);
  K9.vj = (K9.vj || 0) - 34 * dt;
  S.jump = Math.max(0, S.jump + K9.vj * dt);
  if (S.jump === 0) K9.vj = Math.max(0, K9.vj);
  g.position.y = hillAt(g.position.x, g.position.z) * 1;
  if (mouse.on && !still && Math.hypot(mouse.at.x - g.position.x, mouse.at.z - g.position.z) < 14 * Z)
    S.look.copy(mouse.at);
  else {
    S.look.copy(rope.held ? rope.to : ballP).sub(g.position);
    S.look.y = 0;
    S.look.normalize().multiplyScalar(run > 0.2 ? 1 : 0.42);
    S.look.z += run > 0.2 ? 0 : 0.95;
    S.look.multiplyScalar(6).add(g.position);
  }
  if (still) S.look.copy(g.position).add(B.set(-0.6, 0, 3));
  S.up = band ? 0.5 : 0.98 - 0.3 * smooth(34, 46, w.lean);
  c.pose(w.t, dt);
  snd.purr(K9.purr > 0 ? 0.5 : 0);
  K9.purr = Math.max(0, (K9.purr || 0) - dt);
  tangle();
  // left alone for a while, it pulls the end itself
  if (!still && !pinned && !band && u < 0.05 && built) {
    if (idle > 7 && !rope.held && N.value > 9e8 && !K9.pull && start <= 0) {
      K9.pull = 1;
      K9.pt = 0;
      rope.held = true;
      K9.vj = 9;
    }
    if (K9.pull) {
      K9.pt += dt;
      const t = K9.pt;
      rope.to.set(
        g.position.x - (tall ? 2.4 : 6) * smooth(0, 1.6, t) - 1,
        0.8 + 0.5 * Math.sin(t * 9),
        g.position.z + 1.4 * k + (tall ? 1.6 : 3.5) * smooth(0, 1.6, t),
      );
      if (t > 2.1 || idle < 1) {
        K9.pull = 0;
        if (!mouse.hold) rope.held = false;
        idle = 0;
      }
    }
  }
}
const CAT = tall
  ? [
      [0.4, 0.715, 0.5],
      [0.46, 0.7, 0.5],
      [0.9, 0.33, -0.4],
      [0.6, 0.18, 0.5],
      [0.62, 0.8, 0.4],
      [0.36, 0.26, 0.5],
    ]
  : [
      [0.555, 0.865, 0.42],
      [0.115, 0.395, 0.6],
      [0.345, 0.425, 0.6],
      [0.74, 0.165, -0.5],
      [0.945, 0.62, -0.25],
      [0.27, 0.6, 0.5],
    ];
function catHome(o) {
  if (band) {
    const s = (W / H) * 7.6;
    o.set(
      still ? s * 0.3 : ballP.x + (Math.cos(w.t * 0.22) > 0 ? -1 : 1) * 4.2,
      0,
      still ? 0.4 : ballP.z - 1.0,
    );
    o.w0 = still ? -0.5 : Math.atan2(ballP.x - o.x, ballP.z - o.z);
    return o;
  }
  const k = clamp(Math.round(u), 0, LAST),
    f = Math.abs(u - k);
  if (f < 0.16 || still) {
    stand(rest, k * stride, LEAN[k]);
    under(rest, CAT[k][0] * W, CAT[k][1] * H, 0, o);
    o.w0 = CAT[k][2];
  } else {
    const b = u > k ? -1 : 1;
    o.set(ballP.x - 4.5 * Z * Math.sign(ballP.x || 1), 0, Math.min(ballP.z - 3.5 * Z, edgeAt(u) - 5 * Z));
    o.w0 = 0;
  }
  return o;
}
let coil = null;
function tangle() {
  if (band) return;
  const near = 1 - smooth(0.12, 0.3, Math.abs(u - 4));
  if (near < 0.01) {
    if (coil) coil.mesh.visible = false;
    return;
  }
  if (!coil) {
    coil = new Strand(260, 0.15, { sides: 6, colour: (t) => dye(0.1 + t * 0.5) });
    const o = new Float32Array(261 * 3);
    for (let i = 0; i <= 260; i++) {
      const t = i / 260,
        a = t * TAU * 7.5,
        z = 1.5 * Math.sin(t * 5.2 + 0.3),
        R1 = 1.32 * Math.sqrt(Math.max(0.1, 1 - (z / 2.3) ** 2));
      o.set([Math.cos(a) * R1, Math.sin(a) * R1 * 0.97 + 0.1, z + Math.sin(a * 0.5) * 0.35], i * 3);
    }
    coil.lay(o);
    G.cat.g.children[0].add(coil.mesh);
  }
  coil.mesh.visible = true;
  coil.show(near * (K9.free ? 0 : 1));
}

/* hands */
const near = (x, y, p, rad) => {
    toScreen(p, tagP);
    return Math.hypot(tagP.x - x, tagP.y - y) < rad;
  },
  hold = (x, y) => {
    rope.held = mouse.hold = true;
    K9.pull = 0;
    idle = 0;
    start = 0;
    if (N.value > 9e8 && start > 0) N.value = word.n;
    cv.classList.add('held');
    drag(x, y);
  },
  drag = (x, y) => {
    under(cam, x, y, 1.1 * Z, rope.to);
    idle = 0;
    if (still) later();
  },
  drop = () => {
    if (!mouse.hold) return;
    mouse.hold = false;
    rope.held = false;
    rope.rest = 0;
    cv.classList.remove('held');
    if (still) {
      N.value = 1e9;
      rope.a = rope.a0;
      rope.out = 0;
      later();
    }
  };
function touch(x, y) {
  if (u < 0.4 && !band) {
    let best = 1e9;
    for (let i = 2; i < RN - 2; i += 2) {
      A.set(rope.p[i * 3], rope.p[i * 3 + 1], rope.p[i * 3 + 2]);
      toScreen(A, tagP);
      best = Math.min(best, Math.hypot(tagP.x - x, tagP.y - y));
    }
    lastAt(A);
    if (best < 30 || near(x, y, A, 46)) return 'rope';
  }
  A.copy(G.cat.g.position);
  A.y += 1.2 * G.cat.g.scale.x;
  if (near(x, y, A, 62 * (tall ? 0.8 : 1.1))) return 'cat';
  if (near(x, y, ballP, 56)) return 'ball';
  if (band) return '';
  const px = H / 2 / Math.tan((FOV * Math.PI) / 360) / D;
  if (Math.abs(u - 1) < 0.4 && near(x, y, G.jumper.home, 8 * G.jumper.s * px)) return 'jumper';
  if (Math.abs(u - 2) < 0.4) {
    A.copy(G.bomb.home);
    A.y += 3 * G.bomb.s;
    if (near(x, y, A, 4.4 * G.bomb.s * px)) return 'bomb';
    for (const t of G.tiles) if (near(x, y, t.home, 2.2 * t.s * px)) return t;
    A.copy(G.fizz.home);
    A.y += 2 * G.fizz.s;
    if (near(x, y, A, 2.2 * G.fizz.s * px)) return 'fizz';
  }
  if (Math.abs(u - 3) < 0.4)
    for (const [i, s] of G.socks.entries()) {
      A.copy(s.home);
      A.y += 4 * s.s;
      if (near(x, y, A, 3 * s.s * px)) return s;
    }
  if (Math.abs(u - 4) < 0.4 && near(x, y, G.moth.g.position, 60)) return 'moth';
  if (Math.abs(u - LAST) < 0.4)
    for (const s of G.sheep) {
      A.copy(s.home);
      A.y += 2 * s.g.scale.x;
      if (near(x, y, A, 2.4 * s.g.scale.x * px)) return s;
    }
  return '';
}
let PAT = 0;
function act(k) {
  if (still) {
    if (k === 'bomb') boom();
    return;
  }
  if (k === 'cat') {
    K9.vj = 13 * Z;
    K9.purr = 3;
    K9.free = !K9.free;
    snd.mew();
  }
  if (k === 'ball') {
    const a = r() * TAU;
    ballOff.x += Math.cos(a) * 3 * Z;
    ballOff.z += Math.sin(a) * 2 * Z;
    snd.boing();
    K9.vj = 8 * Z;
  }
  if (k === 'jumper') {
    PAT = (PAT + 1) % 4;
    const K = G.jumper.parts[0].K,
      a = lin(['#23407c', '#1f7a5c', '#7a2a6a', '#c3281a'][PAT]),
      n = lin('#23407c'),
      c = K.C,
      now = new T.Color();
    for (const p of G.jumper.parts)
      for (let i = 0; i < p.K.n; i++) {
        now.setRGB(p.K.C[i * 3], p.K.C[i * 3 + 1], p.K.C[i * 3 + 2]);
        if (Math.abs(now.r - n.r) + Math.abs(now.g - n.g) + Math.abs(now.b - n.b) < 0.02) p.K.tint(i, a);
      }
    G.jumper.S.hold = 4;
    G.jumper.parts.forEach((p) => {});
    snd.boing();
  }
  if (k === 'bomb') boom();
  if (k === 'fizz') {
    G.fizz.vy = 11 * G.fizz.s;
    G.fizz.S.flap = 1;
    G.fhat.g.visible = false;
    setTimeout(() => (G.fizz.S.flap = 0), 900);
    snd.boing();
  }
  if (k === 'moth') {
    MO.mode = 'off';
    MO.t = 0;
  }
  if (k?.g) {
    if (G.tiles.includes(k)) {
      k.hop = 1;
      snd.boing();
    } else if (G.sheep.includes(k)) {
      k.vy = 11;
      snd.baa();
    } else {
      w.talker = G.socks.indexOf(k);
      tipT = 3;
    }
  }
}
if (!band) {
  addEventListener(
    'pointermove',
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.px = (e.clientX / W) * 2 - 1;
      mouse.py = (e.clientY / H) * 2 - 1;
      mouse.on = e.pointerType === 'mouse';
      if (!built) return;
      if (mouse.hold) drag(e.clientX, e.clientY);
      else if (mouse.on && e.target === cv) cv.classList.toggle('near', !!touch(e.clientX, e.clientY));
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    mouse.on = false;
  });
  cv.addEventListener('pointerdown', (e) => {
    if (!built || e.button) return;
    idle = 0;
    const k = touch(e.clientX, e.clientY);
    if (k === 'rope') {
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
      hold(e.clientX, e.clientY);
    } else if (k) act(k);
  });
  cv.addEventListener(
    'touchstart',
    (e) => {
      if (built && e.touches.length === 1 && touch(e.touches[0].clientX, e.touches[0].clientY) === 'rope')
        e.preventDefault();
    },
    { passive: false },
  );
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, drop, { passive: true });
  let moved = 0;
  tag.addEventListener('pointerdown', (e) => {
    if (!built || e.button) return;
    moved = 0;
    tag.setPointerCapture(e.pointerId);
    hold(e.clientX, e.clientY);
  });
  tag.addEventListener('pointermove', (e) => {
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
  });
  tag.addEventListener('click', (e) => {
    if (moved > 8) {
      moved = 0;
      return;
    }
    if (!built || auto) return;
    if (still) {
      word.n && (N.value = word.n * 0.62);
      word.show(N.value);
      later();
      return;
    }
    auto = 1;
    const k = rope.peg * 3,
      a = V(rope.p[k], 1, rope.p[k + 2]),
      t0 = w.t;
    rope.held = mouse.hold = true;
    const go = () => {
      const t = w.t - t0;
      idle = 0;
      rope.to.set(
        a.x - (tall ? 5 : 21) * smooth(0, 1.5, t),
        1.3 * Z,
        a.z + (tall ? 5 * Math.sin(t * 2.1) : -5.5 * smooth(0, 0.5, t) + 2 * Math.sin(t * 2.1)),
      );
      if (t < 1.7) requestAnimationFrame(go);
      else {
        auto = 0;
        drop();
      }
    };
    go();
  });
  $$('[data-boom]').forEach((b) => (b.onclick = boom));
  $$('[data-darn]').forEach((b) => (b.onclick = darnIt));
  $$('[data-sound]').forEach(
    (b) =>
      (b.onclick = () => {
        const on = snd.toggle();
        b.setAttribute('aria-pressed', on);
        b.textContent = on ? 'Sound off' : 'Sound on';
      }),
  );
  $$('.says li').forEach((l, i) => {
    for (const k of ['pointerenter', 'focusin']) l.addEventListener(k, () => (w.over = i));
    for (const k of ['pointerleave', 'focusout']) l.addEventListener(k, () => (w.over = undefined));
  });
  document.addEventListener('focusin', (e) => {
    const i = parts.findIndex((p) => p.contains(e.target));
    if (i >= 0 && ready && Math.abs(where() - i) > 0.12 && e.target.matches(':focus-visible'))
      scrollTo({ top: tops[i], behavior: 'instant' });
  });
}

/* running it */
const run = (n) => {
  for (let i = 0; i < n; i++) tick(0.05, true);
  tick(0.016);
};
Object.assign(w, {
  run,
  tick,
  boom,
  darnIt,
  G,
  N,
  rope,
  act,
  hold,
  drag,
  drop,
  BM,
  MO,
  now: () => ({ u, edge: edgeAt(u), left: N.value, scale: look.scale }),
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
const fences = [];
const clear = () => {
  while (fences.length) {
    const s = gl.getSyncParameter(fences[0], gl.SYNC_STATUS);
    if (s !== gl.SIGNALED) break;
    gl.deleteSync(fences.shift());
  }
  return fences.length < 2;
};
const frame = (now) => {
  requestAnimationFrame(frame);
  if (document.hidden || !W || (band && scrollY > H + 30)) {
    last = now;
    return;
  }
  if (!clear()) return;
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  tick(Math.min(0.05, Math.max(0.001, raw)));
  fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0));
  gl.flush();
  adapt(raw);
};
let queued = 0,
  settle = 0;
const later = () => {
  cancelAnimationFrame(queued);
  queued = requestAnimationFrame(() => tick(0.016));
  clearTimeout(settle);
  settle = setTimeout(() => {
    if (!mouse.hold) run(12);
  }, 200);
};
const done = () => {
  lay();
  homeOf();
  built = true;
  ready = true;
  if (!band) {
    if (still || pinned) {
      for (let i = 0; i < 19; i++) eatOne();
      BM.er = still ? 0.86 : 0.7;
    }
  }
};
const go = () => {
  fit();
  const job = make();
  if (still || pinned) {
    cv.style.transition = 'none';
    while (!job.next().done);
    if (!band) measure();
    root.classList.add('lit');
    measure();
    done();
    seen = -9;
    run(+(q.get('warm') || (still ? 24 : 40)));
    console.info('tris', look.tris, 'calls', look.calls);
    document.title += ' ready';
    window.photograph = (at, warm = 20) => {
      pin = u = at;
      seen = -9;
      G.cat.set = false;
      scrollTo({ top: tops[Math.round(at)] ?? 0, behavior: 'instant' });
      run(warm);
      return [look.tris, look.calls];
    };
    if (!pinned) addEventListener('scroll', later, { passive: true });
    addEventListener('resize', () => {
      fit();
      homeOf();
      run(2);
    });
    return;
  }
  const next = () => {
    const d = job.next().done;
    if (!d) return setTimeout(next, 0);
    root.classList.add('lit');
    if (!band) measure();
    done();
    if (!band && !soft && scrollY < 40) {
      N.value = word.n * 0.88;
      rope.rest = 0.2;
      word.show(N.value);
    }
    last = performance.now();
    requestAnimationFrame(frame);
    addEventListener('resize', () => {
      fit();
      homeOf();
    });
  };
  next();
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
