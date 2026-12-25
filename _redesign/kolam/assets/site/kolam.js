// One line of flour. Scrolling lets it run on: it leaves the last G of the name, goes round everything there is to read, and by
// morning it has gone round all of it. The window is the eye of whoever is looking; words lie still on the stone when it holds still.
import { T, V, painted, mesh, Many, diya, tall, WICKS, Flames, Air, rng, TAU } from './things.js';
import { Look, Floor, Eye, LAMPS, THINGS } from './floor.js';
import { Flour, Line, pinch, strip } from './flour.js';
import { thread, base, arrange, widths } from './thread.js';
import * as K from './knot.js';
import yard from './yard.js';
import creatures from './creatures.js';
import sound from './sound.js';

const Q = new URLSearchParams(location.search),
  root = document.documentElement,
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = Q.has('still') || reduced,
  canvas = document.querySelector('.floor'),
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, k) => a + (b - a) * k,
  ease = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  raw = (c) => {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  };
const pin = Q.has('u') ? +Q.get('u') : null,
  quiet = pin != null || still;
const POWDER = {
    white: '#fffaf0',
    yellow: '#f9b800',
    orange: '#ff6a00',
    red: '#d4102f',
    pink: '#f0187a',
    violet: '#7a2bd0',
    blue: '#1746d6',
    green: '#1a9436',
    sky: '#c4e8ff',
    navy: '#1c2f7a',
    black: '#14120f',
  },
  WHITE = raw(POWDER.white);

const look = new Look(canvas, { still }),
  floor = new Floor(look, { still }),
  eye = new Eye(),
  scene = new T.Scene(),
  flour = new Flour(look),
  F = floor.u,
  time = F.uT;
look.mBlur = look.mat(
  'uniform sampler2D tH;void main(){gl_FragColor=vec4(texture2D(tH,vUv).rgb,0.);}',
  look.U,
);
look.mFinal.fragmentShader = look.mFinal.fragmentShader.replace('.0045', '.0012'); // no lens blur here, so skip that work
look.lens = {
  ...look.lens,
  blur: 0,
  ao: [0.05, 0.9, 9],
  fog: [0, 0, 0, 0],
  vignette: 0.55,
  sat: 1.04,
  grain: 0.018,
  exposure: 1,
};
look.sky({});
canvas.addEventListener('webglcontextlost', () => canvas.classList.add('wait'));
canvas.addEventListener('webglcontextrestored', () => location.reload());
const gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  slowCard = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
if (slowCard && !quiet) {
  look.scale = 0.5;
  look.samples = 0;
}

/* light */
const sun = new T.DirectionalLight('#fff', 0),
  aim = new T.Object3D();
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.002;
sun.target = aim;
const sky = new T.HemisphereLight('#5a78c8', '#0a0806', 0.3),
  near = Array.from({ length: 3 }, () => new T.PointLight('#ff9a45', 0, 0, 2));
scene.add(sun, aim, sky, ...near);
const HOURS = [
  // how the morning goes. zen, hor, dawn: the sky; amb: what it puts on the floor; sun: colour; up: how high it stands; door: light from the open door
  [
    0,
    {
      zen: [0.005, 0.009, 0.024],
      hor: [0.012, 0.02, 0.044],
      dawn: [0, 0, 0],
      amb: [0.046, 0.057, 0.088],
      sun: [0, 0, 0],
      up: 5,
      stars: 1,
      shine: 7,
      door: 0.85,
      exp: 1,
    },
  ],
  [
    0.36,
    {
      zen: [0.014, 0.028, 0.085],
      hor: [0.05, 0.08, 0.17],
      dawn: [0.05, 0.025, 0.04],
      amb: [0.07, 0.088, 0.138],
      sun: [0, 0, 0],
      up: 5,
      stars: 0.6,
      shine: 4,
      door: 0.7,
      exp: 1,
    },
  ],
  [
    0.56,
    {
      zen: [0.05, 0.1, 0.24],
      hor: [0.22, 0.22, 0.32],
      dawn: [0.55, 0.22, 0.16],
      amb: [0.17, 0.19, 0.27],
      sun: [0, 0, 0],
      up: 7,
      stars: 0,
      shine: 2,
      door: 0.35,
      exp: 1,
    },
  ],
  [
    0.7,
    {
      zen: [0.12, 0.2, 0.4],
      hor: [0.5, 0.4, 0.4],
      dawn: [1.1, 0.5, 0.2],
      amb: [0.2, 0.21, 0.27],
      sun: [6.4, 2.3, 0.62],
      up: 7.5,
      stars: 0,
      shine: 1.3,
      door: 0.1,
      exp: 0.95,
    },
  ],
  [
    1,
    {
      zen: [0.22, 0.36, 0.62],
      hor: [0.7, 0.66, 0.62],
      dawn: [1.1, 0.7, 0.35],
      amb: [0.16, 0.21, 0.35],
      sun: [17.5, 8.4, 2.9],
      up: 13,
      stars: 0,
      shine: 1,
      door: 0,
      exp: 0.97,
    },
  ],
];
const now = {};
function hour(u) {
  let i = 0;
  while (i < HOURS.length - 2 && u > HOURS[i + 1][0]) i++;
  const [a, A] = HOURS[i],
    [b, B] = HOURS[i + 1],
    k = ease(a, b, u);
  for (const n in A)
    now[n] = Array.isArray(A[n]) ? A[n].map((v, j) => mix(v, B[n][j], k)) : mix(A[n], B[n], k);
}

/* the way round. Every place has a number, which is also what ?u= takes; the ones with a half have no words */
const WAY = [
  ['name', 0, 0.22, 1],
  ['work', 1, 0.42, 1.2],
  ['draw', 2, 0.42, 1.2],
  ['talks', 3, 0.42, 1],
  ['sw', 3.5, 0.1, 1.05],
  ['studio', 4, 0.5, 1],
  ['nw', 4.5, 0.1, 1],
  ['writing', 5, 0.42, 1.05],
  ['ne', 5.5, 0.1, 1.7],
  ['all', 5.85, 0.3, 0.55],
  ['end', 6, 0.2, 0],
].map(([id, u, rest, go]) => ({ id, u, rest, go })); // rest, go: how much scrolling, in windows, to stay there and to get to the next
{
  let y = 0;
  for (const n of WAY) {
    n.y = y;
    y += n.rest;
    n.y1 = y;
    y += n.go;
  }
}
const LONG = WAY.at(-1).y1,
  LAST = WAY.length - 1;
const uOf = (y) => {
    for (let i = 0; i < LAST; i++) {
      const n = WAY[i],
        m = WAY[i + 1];
      if (y <= n.y1) return n.u;
      if (y < m.y) return n.u + ((m.u - n.u) * (y - n.y1)) / n.go;
    }
    return 6;
  },
  yOf = (u) => {
    for (let i = 0; i < LAST; i++) {
      const n = WAY[i],
        m = WAY[i + 1];
      if (u <= n.u + 1e-6) return i ? n.y + n.rest * 0.5 : 0;
      if (u < m.u - 1e-6) return n.y1 + (n.go * (u - n.u)) / (m.u - n.u);
    }
    return LONG;
  };
const HOUR = [
    [0, 0],
    [2, 0.2],
    [3, 0.34],
    [4, 0.44],
    [5, 0.52],
    [5.5, 0.56],
    [5.85, 0.62],
    [6, 1],
  ],
  hourOf = (u) => {
    let i = 0;
    while (i < HOUR.length - 2 && u > HOUR[i + 1][0]) i++;
    const [a, x] = HOUR[i],
      [b, y] = HOUR[i + 1];
    return mix(x, y, clamp((u - a) / (b - a)));
  };

/* the page, measured */
let W = 0,
  H = 0,
  U = 0.07,
  u = 0,
  us = 0,
  ppm = 600,
  plan = null,
  maker = null,
  tiles = [];
const lamps = [],
  every = [],
  taps = [],
  solids = [],
  small = () => W < H * 0.85,
  view = { x: 0, z: 0, w: 2, h: 1.3, low: 0, turn: 0 };
const air = new Air(5200, time),
  puff = new Air(700, time, true);
scene.add(air.pts, puff.pts);
// how many mornings this browser has seen here: a new day counts, and so does washing the floor
const day = new Date().toDateString();
let mornings = 1;
const keep = () => {
  try {
    localStorage.setItem('kolam', JSON.stringify([mornings, day]));
  } catch {}
};
try {
  const [n, d] = JSON.parse(localStorage.getItem('kolam')) || [0, ''];
  mornings = Math.max(1, (n | 0) + (d === day ? 0 : 1));
} catch {}
if (!quiet) keep();

/* lamps. One catches when the line comes by, and they go out again one after another when it gets light */
const diyas = new Many(diya(), painted({ vary: 0.14 }), 110),
  flames = new Flames(130, time),
  stand = mesh(tall(), painted({}));
scene.add(diyas.mesh, flames.mesh, stand);
function lamp(x, z, { r = 0.05, turn = 0, lit = 1, kind = 'clay', power = 1, at = null, by = null } = {}) {
  const id = lamps.length,
    l = { x, z, r, turn, k: 0, want: 0, start: lit, at, by, kind, seed: (id * 0.37) % 1, power };
  lamps.push(l);
  solids.push(kind === 'clay' ? [x, r * 0.2, z, r * 0.9] : [x, 0.015, z, r * 0.28]);
  return l;
}
const tipOf = (l) =>
  l.kind === 'clay'
    ? [l.x + Math.sin(l.turn) * 1.24 * l.r, 0.55 * l.r, l.z + Math.cos(l.turn) * 1.24 * l.r]
    : [l.x, l.r * 0.86, l.z];
// the floor works out the light of the nearest few lamps properly; under all the others lies a pool of light like this
const pools = (() => {
  const n = 90,
    g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage),
    u = { uAmb: F.uAmb, uLc: F.uLc };
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('iP', a);
  g.instanceCount = 0;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.DstColorFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'attribute vec4 iP;varying vec2 vP;varying float vK;void main(){vP=position.xz*1.3;vK=iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(iP.x+vP.x,.003,iP.z+vP.y,1.);}',
      fragmentShader:
        'varying vec2 vP;varying float vK;uniform vec3 uAmb,uLc;void main(){float d=dot(vP,vP)+.0064,e=smoothstep(.65,.3,length(vP));gl_FragColor=vec4(uLc*vK*(.82*.08/sqrt(d)+.16)/(d+.018)/(uAmb*1.9)*e,1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 1;
  scene.add(m);
  return {
    begin() {
      this.i = 0;
    },
    add(x, z, k) {
      if (this.i < n && k > 0.002) a.array.set([x, 0, z, k], this.i++ * 4);
    },
    end() {
      g.instanceCount = this.i;
      a.needsUpdate = true;
      m.visible = this.i > 0;
    },
  };
})();
// words written in flour lie where the light is best: a soft oblong of it on each, while it is night
const beams = (() => {
  const n = 12,
    g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage),
    u = { uK: { value: 0 }, uC: { value: new T.Vector3(1, 0.9, 0.6) } };
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('iR', a);
  g.instanceCount = 0;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.DstColorFactor,
      blendDst: T.OneFactor,
      vertexShader:
        'attribute vec4 iR;varying vec2 vP,vH;void main(){vH=iR.zw;vP=position.xz*2.*(iR.zw+.12);gl_Position=projectionMatrix*viewMatrix*vec4(iR.x+vP.x,.0025,iR.y+vP.y,1.);}',
      fragmentShader:
        'varying vec2 vP,vH;uniform float uK;uniform vec3 uC;void main(){float d=length(max(abs(vP)-vH+.02,0.));gl_FragColor=vec4(uC*uK*pow(smoothstep(.13,0.,d),1.6),1.);}',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 2;
  scene.add(m);
  return {
    list: [],
    u,
    add(r) {
      this.list.push(r);
    },
    clear() {
      this.list.length = 0;
    },
    set(k) {
      const L = this.list.slice(0, n);
      L.forEach((r, i) => a.array.set([r.x, r.z, r.w / 2, r.h / 2], i * 4));
      g.instanceCount = L.length;
      a.needsUpdate = true;
      u.uK.value = k;
      m.visible = k > 0.01 && L.length > 0;
    },
  };
})();
function when(l) {
  let best = 1e9,
    m = 0;
  for (const p of plan.parts)
    if (p.geo)
      for (let i = 0; i < p.geo.n; i += 6) {
        const d = Math.hypot(p.m[i * 2] - l.x, p.m[i * 2 + 1] - l.z);
        if (d < best) {
          best = d;
          m = p.m0 + p.geo.L[i];
        }
      }
  for (const p of plan.parts)
    if (p.m0 < m)
      for (let i = 0; i < p.geo.n; i += 6)
        if (p.m0 + p.geo.L[i] < m && Math.hypot(p.m[i * 2] - l.x, p.m[i * 2 + 1] - l.z) < best + 0.16)
          return p.m0 + p.geo.L[i];
  return m;
}
// somebody walks ahead and lights them: a good way before the line comes by, and round the next stop as soon as it sets out
function early(l) {
  let m = Math.max(0, when(l) - 20 * U);
  WAY.forEach((n, j) => {
    const c = plan.cells[WAY[j + 1]?.id];
    if (
      n.legs?.length &&
      c &&
      Math.abs(l.x - c.x * U) < c.w * U * 0.56 &&
      Math.abs(l.z - c.z * U) < c.h * U * 0.56
    )
      m = Math.min(m, n.legs[0].m0 + 0.1 + l.seed * 0.6);
  });
  return m;
}
function drawLamps(dt) {
  diyas.clear();
  flames.begin();
  let asked = 0;
  const list = [],
    reach = view.w * (0.62 + view.low * 1.7),
    late = ease(0.7, 0.84, w.u);
  for (const [id, l] of lamps.entries()) {
    if (!l.start && !l.told && us > 5.5) {
      l.start = 1;
      l.by = 0;
    }
    if (l.start && !l.told) {
      if (l.at != null) {
        l.at -= dt;
        if (l.at <= 0 || quiet) l.told = 1;
      } else if (plan.done && (l.by != null || quiet || asked++ < 3)) {
        l.by ??= early(l);
        if (line.drawn >= l.by - 0.02) l.told = 1;
      }
      if (l.told) {
        l.want = 1;
        w.sound?.light();
        if (quiet) l.k = 1;
      }
    }
    if (l.told === 1 && l.want && w.u > 0.74 + l.seed * 0.13) {
      l.want = 0;
      l.told = 3;
      if (quiet) l.k = 0;
      else smoke(l);
    } else if (l.told === 3 && w.u < 0.7) {
      l.want = l.told = 1;
      if (quiet) l.k = 1;
    }
    l.k += (l.want - l.k) * (still ? 1 : Math.min(1, dt * (l.want ? 3 : 9)));
    if (Math.hypot(l.x - view.x, l.z - view.z) > reach + 0.4) continue;
    const fl =
        0.9 + 0.1 * Math.sin(time.value * 9.7 + l.seed * 50) * Math.sin(time.value * 6.1 + l.seed * 90),
      t = tipOf(l),
      dim = (1 - late * 0.85) * (l.by == null || l.by > 0 ? 1 : 1 + 1.2 * ease(5.6, 5.85, us));
    if (l.kind === 'clay') {
      diyas.put(l.x, 0, l.z, 0, l.turn, 0, l.r);
      flames.add(...t, l.r * 1.25, l.k, l.seed);
      list.push([t[0], t[1] + 0.035, t[2], l.k * fl * 0.115 * l.power * dim, l]);
    } else {
      const h = l.r;
      for (const [i, q] of WICKS.entries())
        flames.add(l.x + q[0] * h, q[1] * h, l.z + q[2] * h, h * 0.15, l.k, (l.seed + i * 0.19) % 1);
      list.push([l.x, h * 0.92, l.z + 0.02, l.k * fl * 0.42 * l.power * dim, l]);
    }
  }
  diyas.done();
  flames.end();
  if (w.spark) list.push(w.spark);
  const lit = fall.u.uK.value * view.low * (1 - late);
  if (lit > 0.02) {
    const a = fall.u.uAt.value;
    list.push([a.x, 0.075, a.z + 0.01, 0.07 * lit * (0.92 + 0.08 * Math.sin(time.value * 23))]);
  }
  const by = (l) => Math.hypot(l[0] - view.x, l[2] - view.z) / (l[3] + 0.02);
  list.sort((p, q) => by(p) - by(q));
  for (let i = 0; i < LAMPS; i++) {
    const l = list[i];
    l
      ? F.uLp.value[i].set(
          l[0],
          l[1],
          l[2],
          l[3] * (l[4] ? (l[4].near = Math.min(1, (l[4].near ?? 0) + (still || quiet ? 1 : dt * 4))) : 1),
        )
      : F.uLp.value[i].set(0, 1, 0, 0);
  }
  pools.begin();
  for (let i = 0; i < list.length; i++) {
    const l = list[i],
      q = l[4];
    if (!q) continue;
    if (i >= LAMPS) q.near = Math.max(0, (q.near ?? 0) - (still || quiet ? 1 : dt * 4));
    if (q.near < 1) pools.add(l[0], l[2], l[3] * (1 - q.near) * 0.62);
  }
  pools.end();
  beams.set(BEAM * (1 - ease(0.62, 0.78, w.u)));
  for (let i = 0; i < near.length; i++) {
    const l = list[i];
    near[i].intensity = l ? l[3] * 1.5 : 0;
    if (l) near[i].position.set(l[0], l[1] + 0.02, l[2]);
  }
  w.lights = list;
  const far = (s) => Math.hypot(s[0] - view.x, s[2] - view.z) - s[3] * 2,
    sol = solids
      .filter((s) => far(s) < reach)
      .concat(w.movers || [])
      .sort((a, b) => far(a) - far(b));
  for (let i = 0; i < THINGS; i++) sol[i] ? F.uTh.value[i].set(...sol[i]) : F.uTh.value[i].set(0, 0, 0, 0);
}

/* a place on the way: where its words are, and the work done there besides the line. A job knows how much of itself is done */
class Place {
  constructor(id) {
    this.id = id;
    this.el = $(`[data-at="${id}"]`);
    this.frame = this.el && $('.frame', this.el);
    this.jobs = [];
    this.z = 0;
  }
  lay() {
    const c = plan.cells[this.id];
    this.x = c.x * U;
    this.y = c.z * U;
    this.w = c.w * U;
    this.h = c.h * U;
    this.S = W / this.w;
    this.jobs = [];
    this.seen = false;
  }
  // where something on the page lies on the floor, in metres
  box(e) {
    const r = (typeof e === 'string' ? $(e, this.el) : e).getBoundingClientRect(),
      S = this.S,
      x = this.x + (r.left + r.width / 2 - W / 2) / S,
      z = this.y + (r.top + r.height / 2 - H / 2) / S;
    return { x, z, gz: z, w: r.width / S, h: r.height / S, l: r.left, t: r.top, pw: r.width, ph: r.height };
  }
  start(job) {
    job.t = 0;
    job.done = 0;
    this.jobs.push(job);
    return job;
  }
  run(dt, all) {
    for (const j of this.jobs) {
      if (j.over) continue;
      j.t += dt;
      const k = all ? 1 : clamp((j.t - (j.wait || 0)) / (j.time || 0.001));
      if (k <= 0) continue;
      flour.to(j.take);
      j.go(j.done, k, this);
      flour.send();
      j.done = k;
      if (k >= 1) {
        j.over = true;
        j.end?.();
      }
    }
    if (this.jobs.length > 40) this.jobs = this.jobs.filter((j) => !j.over);
  }
}
const places = WAY.filter((n) => n.id !== 'all').map((n) => new Place(n.id)),
  on = (id) => places.find((p) => p.id === id);
const line1 = (l, o = {}) => ({
  ...o,
  line: l,
  go(a, b) {
    l.pour(flour, a * l.len, b * l.len);
  },
});
const dots = (list, size, o = {}) => {
  const r = rng(4);
  return {
    ...o,
    go(a, b) {
      const n = list.length;
      for (let i = Math.floor(a * n + 1e-6); i < Math.floor(b * n + 1e-6); i++)
        pinch(flour, list[i][0], list[i][1], size, o.c || WHITE, o.n || 70, r);
    },
  };
};
const shake = (pic, o = {}) => {
  let seed = o.seed || 1;
  return {
    ...o,
    go(a, b) {
      const n = b - a > 0.9 ? 7 : 1;
      for (let i = 0; i < n; i++) flour.shake(pic, n > 1 ? 0.6 : clamp((b - a) * 4.5), seed++, o.loose || 1);
    },
    end() {
      pic.tex.dispose();
      o.end?.();
    },
  };
};
// a stencil: draw on it in metres, where things are on the floor
function stencil(r, f, k = 0.75) {
  const s = Math.min(flour.fineAt(r.x, r.z) * 620 * k, 1900 / Math.max(r.w, r.h)),
    c = document.createElement('canvas');
  c.width = Math.max(2, Math.ceil(r.w * s));
  c.height = Math.max(2, Math.ceil(r.h * s));
  const x = c.getContext('2d');
  x.setTransform(
    c.width / r.w,
    0,
    0,
    c.height / r.h,
    ((r.w / 2 - r.x) * c.width) / r.w,
    ((r.h / 2 - r.z) * c.height) / r.h,
  );
  f(x);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.NoColorSpace;
  t.premultiplyAlpha = true;
  t.generateMipmaps = false;
  t.minFilter = T.LinearFilter;
  return { tex: t, x: r.x, z: r.z, w: r.w, h: r.h };
}
/* one figure: dots, then the line round them, then the colour inside it. g is dots and bonds; unit is the gap between dots, in metres */
function figure(
  p,
  g,
  cx,
  cz,
  unit,
  {
    fill = null,
    time: tm = 4,
    wait = 0,
    w: thick = 0.15,
    seed = 3,
    c = raw(POWDER.white),
    spots = true,
    lone = false,
  } = {},
) {
  const at = (x, y) => [cx + x * unit, cz - y * unit],
    path = new Path2D(),
    lines = K.draw(g, { lone }).map((L, k) => {
      const q = [];
      for (let i = 0; i < L.pts.length; i += 2) q.push(...at(L.pts[i], L.pts[i + 1]));
      for (let i = 0; i < q.length; i += 2) i ? path.lineTo(q[i], q[i + 1]) : path.moveTo(q[i], q[i + 1]);
      path.closePath();
      return new Line(q, { w: unit * thick, seed: seed + k, wob: unit * 0.013, c });
    }),
    D = g.dots.map((d) => at(...d)),
    xs = D.map((d) => d[0]),
    zs = D.map((d) => d[1]),
    x1 = Math.min(...xs) - unit * 0.6,
    x2 = Math.max(...xs) + unit * 0.6,
    z1 = Math.min(...zs) - unit * 0.6,
    z2 = Math.max(...zs) + unit * 0.6,
    r = { x: (x1 + x2) / 2, z: (z1 + z2) / 2, w: x2 - x1, h: z2 - z1, x1, x2, z1, z2 };
  if (fill)
    p.start(
      shake(
        stencil(r, (x) => {
          x.fillStyle = fill(x, r);
          x.fill(path, 'evenodd');
          x.globalCompositeOperation = 'destination-out';
          x.lineWidth = unit * thick * 0.75;
          x.stroke(path);
        }),
        { wait: wait + tm * 0.22, time: tm * 0.7, seed: seed * 7 },
      ),
    );
  if (spots) p.start(dots(D, unit * 0.1, { wait, time: Math.min(0.7, tm * 0.2) }));
  const total = lines.reduce((a, l) => a + l.len, 0);
  let t = wait + Math.min(0.5, tm * 0.12);
  const span = tm * 0.88;
  for (const l of lines) {
    const d = (span * l.len) / total;
    p.start(line1(l, { wait: t, time: d, seed: 9 }));
    t += d;
  }
  return { ...r, lines, D, path, tip: lines[0] };
}
const radial =
    (...cs) =>
    (x, r) => {
      const G = x.createRadialGradient(r.x, r.z, 0, r.x, r.z, Math.max(r.w, r.h) * 0.5);
      cs.forEach((c, i) => G.addColorStop(i / Math.max(1, cs.length - 1), POWDER[c] || c));
      return G;
    },
  across =
    (...cs) =>
    (x, r) => {
      const G = x.createLinearGradient(r.x1, r.z1, r.x2, r.z2);
      cs.forEach((c, i) => G.addColorStop(i / Math.max(1, cs.length - 1), POWDER[c] || c));
      return G;
    };
// words, written through a stencil in the page's own type, exactly where the page puts them
const pen = document.createElement('canvas').getContext('2d');
function letters(p, el, { c = POWDER.white, wait = 0.2, time: tm = 1.6 } = {}) {
  const cs = getComputedStyle(el),
    font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
    rows = [];
  pen.font = font;
  const m = pen.measureText('Hg'),
    A = m.fontBoundingBoxAscent,
    D = m.fontBoundingBoxDescent,
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());)
    for (const w of n.data.matchAll(/\S+/g)) {
      const R = document.createRange();
      R.setStart(n, w.index);
      R.setEnd(n, w.index + w[0].length);
      const q = R.getBoundingClientRect(),
        last = rows.at(-1);
      if (last && Math.abs(last.t - q.top) < q.height * 0.4) {
        last.s += ' ' + w[0];
        last.r = q.right;
      } else rows.push({ s: w[0], l: q.left, r: q.right, t: q.top, h: q.height });
    }
  const b = p.box(el),
    pad = 0.03,
    r = { x: b.x, z: b.z, w: b.w + pad * 2, h: b.h + pad * 2 };
  p.start(
    shake(
      stencil(
        r,
        (x) => {
          x.translate(p.x, p.y);
          x.scale(1 / p.S, 1 / p.S);
          x.font = font;
          x.letterSpacing = cs.letterSpacing;
          x.fillStyle = c;
          for (const q of rows) x.fillText(q.s, q.l - W / 2, q.t - H / 2 + (q.h * A) / (A + D));
        },
        1,
      ),
      { wait, time: tm, loose: 0.22 },
    ),
  );
  el.classList.add('flour');
  if (!beams.list.some((q) => q.el === el)) beams.add({ x: b.x, z: b.z, w: b.w, h: b.h, el });
}

/* the one line */
const BEAM = +(Q.get('beam') ?? 2.6),
  line = { drawn: 0, want: 0, tip: [0, 0], speed: 0, len: 1 },
  PETALS = ['yellow', 'orange', 'pink', 'red', 'violet'].map((c) => raw(POWDER[c]));
// turn one more part of the plan into something that can be poured
function ready(p) {
  if (p.geo) return;
  const m = (p.m = new Float32Array(p.pts.length * 2));
  p.pts.forEach((q, i) => {
    m[i * 2] = q[0] * U;
    m[i * 2 + 1] = q[1] * U;
  });
  const i = plan.parts.indexOf(p),
    before = plan.parts[i - 1];
  if (before) ready(before);
  p.m0 = before ? before.m1 : 0;
  p.geo = strip(m, p.m0);
  p.len0 = p.len;
  p.len = p.geo.L[p.geo.n - 1];
  p.m1 = p.m0 + p.len;
  line.len = p.m1;
  p.at = 0;
  if (p.chain) {
    const v = [],
      c = [],
      n = p.loops.length;
    p.ends = [];
    let box = p.geo.box;
    p.loops.forEach((l, k) => {
      const q = l.poly.map((a) => [a[0] * U, a[1] * U]),
        cx = q.reduce((a, b) => a + b[0], 0) / q.length,
        cz = q.reduce((a, b) => a + b[1], 0) / q.length,
        C = PETALS[(k + (p.id === 'rim' ? k * 2 : i)) % (p.id === 'rim' ? 3 : 5)],
        s = q.map((a) => [cx + (a[0] - cx) * 0.84, cz + (a[1] - cz) * 0.84]);
      if (q.length)
        for (let j = 0; j < s.length; j++) {
          const a = s[j],
            b = s[(j + 1) % s.length];
          v.push(cx, cz, ...a, ...b);
          c.push(...C, ...C, ...C);
        }
      p.ends.push([l.s * p.len, v.length / 2]);
    });
    const g = (p.petals = new T.BufferGeometry());
    g.boundingSphere = new T.Sphere();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 2));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3));
    p.done = 0;
  } else p.D = p.g.dots.map((d) => [(p.cx + d[0]) * U, (p.cz - d[1]) * U]);
}
const find = (L, v) => {
  let a = 0,
    b = L.length - 1;
  while (a < b) {
    const m = (a + b) >> 1;
    L[m] < v ? (a = m + 1) : (b = m);
  }
  return a;
};
// the dots come first, everywhere, before any line: that is how it is done
const layDots = (p, n = 1e9) => {
  p.laid ??= 0;
  if (p.laid >= p.D.length) return 0;
  const rr = rng(p.laid + 4),
    to = Math.min(p.D.length, p.laid + n),
    did = to - p.laid;
  flour.to();
  for (; p.laid < to; p.laid++) pinch(flour, ...p.D[p.laid], U * 0.1, WHITE, 60, rr);
  flour.send();
  return did;
};
function sowDots() {
  let n = quiet ? 1e9 : slowCard ? 30 : 70;
  for (const p of plan.parts) if (p.D && n > 0) n -= layDots(p, n);
}
// let it run on to a certain length, in metres from where it began
function pourLine(to) {
  to = Math.min(to, line.len);
  if (to <= line.drawn + 1e-5) return;
  const from = line.drawn,
    fast = to - from > 12 || quiet;
  for (const [i, p] of plan.parts.entries()) {
    if (!p.geo || p.m1 <= from || p.m0 >= to) continue;
    const a = Math.max(0, from - p.m0),
      b = Math.min(p.len, to - p.m0),
      i0 = p.at,
      i1 = b >= p.len - 1e-4 ? p.geo.n - 1 : Math.max(i0, find(p.geo.L, b) - 1);
    if (!p.begun) {
      p.begun = true;
      if (!p.chain) {
        const e = p.id === 'name' ? null : yardPlan.fill(p);
        const X = p.D.map((d) => d[0]),
          Z = p.D.map((d) => d[1]),
          k = U * 0.6;
        if (e || p.fill) {
          p.path = new Path2D();
          for (let i = 0; i < p.m.length; i += 2)
            i ? p.path.lineTo(p.m[i], p.m[i + 1]) : p.path.moveTo(p.m[0], p.m[1]);
          p.path.closePath();
          const x1 = Math.min(...X) - k,
            x2 = Math.max(...X) + k,
            z1 = Math.min(...Z) - k,
            z2 = Math.max(...Z) + k,
            r = { x: (x1 + x2) / 2, z: (z1 + z2) / 2, w: x2 - x1, h: z2 - z1, x1, x2, z1, z2 };
          p.pic = stencil(
            r,
            (x) => {
              (e || p.fill)(x, r, p.path);
              x.globalCompositeOperation = 'destination-out';
              x.lineWidth = U * 0.1;
              x.stroke(p.path);
            },
            0.7,
          );
        }
        layDots(p);
      }
    }
    if (p.chain) {
      let k = p.done;
      while (k < p.ends.length && p.ends[k][0] <= b + 1e-4) k++;
      if (k > p.done) {
        const v0 = p.done ? p.ends[p.done - 1][1] : 0;
        flour.tint(p.petals, v0, p.ends[k - 1][1], p.geo.box);
        flour.to();
        const rr = rng(k);
        for (let j = p.done; j < k; j++)
          pinch(flour, p.dots[j][0] * U, p.dots[j][1] * U, U * 0.085, WHITE, 50, rr);
        flour.send();
        p.done = k;
      }
    }
    if (p.steps) {
      let any = false;
      while (p.step < p.steps.length && p.steps[p.step].s <= b) {
        const q = p.steps[p.step++];
        if (!any) {
          flour.to();
          any = true;
        }
        yardPlan.foot(q.x, q.z, q.d, q.left);
      }
      if (any) flour.send();
    }
    if (i1 > i0) {
      let box = p.geo.box;
      if (i1 - i0 < 900) {
        box = [1e9, 1e9, -1e9, -1e9];
        for (let i = i0; i <= i1; i++) {
          const x = p.m[i * 2],
            z = p.m[i * 2 + 1];
          if (x < box[0]) box[0] = x;
          if (x > box[2]) box[2] = x;
          if (z < box[1]) box[1] = z;
          if (z > box[3]) box[3] = z;
        }
      }
      if (p.pic) {
        flour.brush(p.geo.g, i0, i1, box, p.pic, U * 0.98, i);
        if (b >= p.len - 1e-4) {
          for (const s of [1, 2]) flour.shake(p.pic, 0.5, i + s, 0.8);
          p.pic.tex.dispose();
          p.pic = null;
        }
      }
      flour.run(p.geo.g, i0, i1, box, { w: U * 0.052, seed: 2.7 });
      p.at = i1;
      line.tip = [p.m[i1 * 2], p.m[i1 * 2 + 1]];
    }
  }
  line.drawn = to;
  w.sound?.pour(Math.min(0.4, to - from));
}
// how far it should have got, and what the eye follows, on the way from one place to the next
function legs() {
  let at = 1;
  WAY.forEach((n, j) => {
    n.end = 0;
    const next = WAY[j + 1];
    if (!next || !plan.done) return;
    const L = [];
    if (n.id !== 'all')
      while (at < plan.parts.length) {
        const p = plan.parts[at++];
        L.push(p);
        if (p.id === next.id || p.id === 'rim') break;
      }
    n.legs = L;
    n.focus = null;
    if (!L.length) return;
    const top = L.at(-1),
      way = L.slice(0, -1),
      sum = way.reduce((a, p) => a + (p.chain ? 1.5 + p.len0 : 7), 0),
      t0 = 0.03,
      t1 = n.id === 'ne' ? 0.3 : 0.47;
    let t = t0;
    for (const p of way) {
      p.t0 = t;
      t += ((p.chain ? 1.5 + p.len0 : 7) / sum) * (t1 - t0);
      p.t1 = t;
    }
    top.t0 = t1;
    top.t1 = n.id === 'ne' ? 0.97 : 0.985;
    const P = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120,
        p = way.find((p) => t < p.t1) || way.at(-1);
      if (p.chain) {
        const q = p.base(clamp((t - p.t0) / (p.t1 - p.t0)) * p.len0);
        P.push([q[0] * U, q[1] * U]);
      } else {
        /* over the hand, more or less, while it goes round the pattern */ const k = Math.round(
          clamp((t - p.t0) / (p.t1 - p.t0)) * (p.pts.length - 1),
        );
        P.push([mix(p.cx * U, p.m[k * 2], 0.8), mix(p.cz * U, p.m[k * 2 + 1], 0.8)]);
      }
    }
    P.forEach((q, i) => {
      const p = way.find((p) => i / 120 < p.t1) || way.at(-1),
        I = plan.parts.indexOf(p),
        C = [plan.parts[I - 1], p, plan.parts[I + 1]].filter((p) => p.g && p.id !== 'name');
      let b = null,
        m = 1e9;
      for (const p of C) {
        const d = Math.hypot(p.cx * U - q[0], p.cz * U - q[1]);
        if (d < m) {
          m = d;
          b = p;
        }
      }
      const k = Math.min(m * 0.5, 2.3 * U) / (m || 1);
      q[0] += (b.cx * U - q[0]) * k;
      q[1] += (b.cz * U - q[1]) * k;
    });
    n.focus = P.map((_, i) => {
      let x = 0,
        z = 0,
        k = 0;
      for (let j = -13; j <= 13; j++) {
        const q = P[clamp(i + j, 0, 120)],
          g = 1 - Math.abs(j) / 14;
        x += q[0] * g;
        z += q[1] * g;
        k += g;
      }
      return [x / k, z / k];
    });
  });
  WAY[0].from = plan.parts[1].m0 + plan.parts[1].len * 0.62;
}
function wanted(j, t) {
  const n = WAY[j];
  if (!plan.done) return line.len;
  if (!n.legs?.length) return j ? line.len : 0;
  let m = n.legs[0].m0;
  for (const p of n.legs) m = p.m0 + p.len * clamp((t - p.t0) / (p.t1 - p.t0));
  if (n.legs.length > 1)
    for (const p of n.legs) if (t >= p.t0) m = p.m0 + p.len * clamp((t - p.t0) / (p.t1 - p.t0));
  return j ? m : Math.max(m, WAY[0].from);
}

/* where the eye is */
const frameOf = (id) => {
  const c = plan.cells[id];
  if (c) return { x: c.x * U, z: c.z * U, w: c.w * U };
  if (id === 'end') return w.home;
  const [ex, ez] = plan.half,
    a = W / H;
  return { x: 0, z: 0, w: Math.max(2 * (ez + 2.3) * U, (2 * (ex + 2.3) * U) / a) * a };
};
const where = (u) => {
  let j = 0;
  while (j < LAST - 1 && u >= WAY[j + 1].u - 1e-6) j++;
  const n = WAY[j],
    m = WAY[j + 1];
  return u >= 6 - 1e-6 ? [LAST - 1, 1] : [j, clamp((u - n.u) / (m.u - n.u))];
};
function look1(j, t, o) {
  const n = WAY[j],
    a = frameOf(n.id),
    b = frameOf(WAY[j + 1].id);
  if (!n.focus) {
    const k = ease(0, 1, t);
    o.x = mix(a.x, b.x, k);
    o.z = mix(a.z, b.z, k);
    o.w = Math.exp(mix(Math.log(a.w), Math.log(b.w), k));
    o.low = o.turn = 0;
    return;
  }
  const rise = n.id === 'ne',
    q = t * 120,
    i = Math.min(119, q | 0),
    f = [0, 1].map((k) => mix(n.focus[i][k], n.focus[i + 1][k], q - i)),
    k0 = ease(0, rise ? 0.13 : 0.24, t),
    k1 = rise ? ease(0.2, 0.94, t) : ease(0.52, 0.92, t),
    near = plan.FW * U * (small() ? 0.98 : 0.6);
  o.x = mix(mix(a.x, f[0], k0), b.x, k1);
  o.z = mix(mix(a.z, f[1], k0), b.z, k1);
  o.w = Math.exp(mix(mix(Math.log(a.w), Math.log(near), k0), Math.log(b.w), k1));
  o.low = k0 * (1 - (rise ? ease(0.24, 0.72, t) : k1));
  const d = n.focus[Math.min(120, i + 12)][0] - n.focus[Math.max(0, i - 12)][0];
  o.turn =
    (0.4 * clamp(f[0] / (plan.cells.work.x * U), -1, 1) * mix(0.35, 1, ease(-plan.NH * U * 0.6, 0, f[1])) -
      clamp(d / (U * 8), -1, 1) * 0.22) *
    o.low;
  // wherever the flour is falling, it falls in the picture
  {
    const q = near2(wanted(j, t)),
      h = (o.w * H) / W,
      X = o.w * 0.27,
      A = h * 0.42,
      B = h * 0.3,
      dx = q[0] - o.x,
      dz = q[1] - o.z,
      k = Math.min(1, o.low * 1.4);
    o.x += (dx - clamp(dx, -X, X)) * k;
    o.z += (dz - clamp(dz, -A, B)) * k;
  }
}
// about where the line has got to at a certain length, without every little turn of it
function near2(m) {
  const p = plan.parts.find((p) => m <= p.m1) || plan.parts.at(-1);
  let x = 0,
    z = 0;
  for (let i = -4; i <= 4; i++) {
    const j = find(p.geo.L, clamp(m - p.m0 + i * U * 1.6, 0, p.len));
    x += p.m[j * 2];
    z += p.m[j * 2 + 1];
  }
  return [x / 9, z / 9];
}
function words() {
  for (const p of places) {
    const f = p.frame;
    if (!f) continue;
    const n = WAY.findIndex((n) => n.id === p.id),
      [j, t] = w.at,
      a = n === j ? 1 - ease(0.015, n ? 0.11 : 0.13, t) : n === j + 1 ? ease(0.84, 0.975, t) : 0,
      k = p.id === 'end' ? 1 : p.w / view.w,
      x = p.id === 'end' ? 0 : ((p.x - view.x) / view.w) * W,
      y = p.id === 'end' ? 0 : ((p.y - view.z) / view.w) * W,
      s = a > 0 ? `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(4)})` : '';
    if (p.said !== s + a) {
      p.said = s + a;
      f.style.transform = s;
      f.style.opacity = a;
      f.classList.toggle('here', a > 0.6);
    }
  }
}

export const w = {
  T,
  scene,
  look,
  floor,
  flour,
  flames,
  eye,
  view,
  F,
  time,
  now,
  places,
  lamps,
  solids,
  movers: [],
  every,
  taps,
  air,
  puff,
  line,
  foot: 0,
  at: [0, 0],
  u: 0,
  get mornings() {
    return mornings;
  },
  tomorrow() {
    mornings++;
    keep();
    scrollTo({ top: 0, behavior: 'instant' });
    us = 0;
    layout(true);
    w.poke();
  },
  POWDER,
  K,
  Line,
  pinch,
  stand,
  tipOf,
  line1,
  dots,
  shake,
  stencil,
  figure,
  radial,
  across,
  letters,
  lamp,
  raw,
  clamp,
  mix,
  ease,
  small,
  still,
  quiet,
  reduced,
  slowCard,
  $,
  $$,
  on,
  get plan() {
    return plan;
  },
  get U() {
    return U;
  },
  get W() {
    return W;
  },
  get H() {
    return H;
  },
  get here() {
    return u;
  },
  go: (u) => scrollTo({ top: yOf(u) * H, behavior: 'instant' }),
  poke: () => {
    if (still)
      requestAnimationFrame(() => {
        tick(0.05);
        draw();
      });
  },
};
const outer = Array.from({ length: 4 }, () => floor.patch());
scene.add(...outer);
w.sound = sound(w);
const yardPlan = yard(w),
  life = creatures(w);

/* lay it all out again whenever the page changes size */
function build(p) {
  if (!plan.done) {
    const r = maker.next();
    if (r.done) {
      plan.done = true;
      for (const q of plan.parts) ready(q);
      legs();
    }
  }
  if (p === 'all') while (!plan.done) build();
}
function layout(first) {
  W = root.clientWidth;
  H = innerHeight;
  if (!W || !H) return;
  const tall = small(),
    o = base(W, H, tall),
    css = root.style;
  U = tall ? 0.046 : 0.07;
  for (const p of plan?.parts || []) {
    p.geo?.g.dispose();
    p.petals?.dispose();
    p.pic?.tex.dispose();
  }
  root.classList.toggle('tall', tall);
  root.classList.toggle('flat', o.flat);
  root.classList.toggle('short', tall && H < 700);
  css.setProperty('--p', o.p + 'px');
  css.setProperty('--bowls', $$('.bowls button').length);
  const top = o.flat ? 50 : 74;
  css.setProperty('--head', top + 'px');
  // how much room the words want, then a place for each, then the line round them
  const lie = (e, q, h) =>
      Object.assign($(e).style, {
        left: W / 2 + (q.x - q.w / 2) * o.p + 'px',
        top: H / 2 + (q.z - (q.h || 0) / 2) * o.p + 'px',
        width: q.w * o.p + 'px',
        height: h ? q.h * o.p + 'px' : '',
      }),
    wide = widths(o),
    fit = (e, w, most) => {
      const el = $(e),
        cs = getComputedStyle(el);
      pen.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
      el.style.fontSize =
        Math.min(
          most * o.p,
          ...el.textContent
            .trim()
            .split(/\s+/)
            .map((t) => ((w * o.p) / pen.measureText(t).width) * 95),
        ) + 'px';
    },
    tallness = (e, w) => {
      lie(e, { x: 0, z: 0, w });
      return $(e).offsetHeight;
    };
  if (!o.flat) {
    fit('.studio h2', wide.studio, tall ? 1.12 : 0.92);
    if (tall) fit('.draw h2', o.FW - 2.3, 1.02);
  } else for (const e of ['.studio h2', '.draw h2']) $(e).style.fontSize = '';
  const need = {
      work: tallness('.work .say', wide.work),
      talk: tallness('.talks h2', wide.talk),
      studio: tallness('.studio .say', wide.studio),
      leaf: tallness('.leaf', wide.leaf),
      blog: tallness('.writing h2', wide.blog),
      draw: tallness('.draw .say', wide.draw),
      bowls: tallness('.bowls', tall ? o.FW - 0.6 : wide.draw),
    },
    foot = $('.top .say').offsetHeight + (tall ? 118 : o.flat ? 18 : 46);
  arrange(o, need);
  lie('.work .say', { x: 0, z: 0, w: wide.work, h: need.work / o.p });
  lie('.talks h2', o.talk);
  o.plates.forEach((q, i) => {
    const s = `.plate:nth-child(${i + 1})`;
    lie(s, { x: q.x, z: q.z, w: q.r * 2, h: q.r * 2 });
    $(s).style.fontSize = clamp(q.r * o.p * (tall ? 0.136 : 0.101), 15.2, 24) + 'px';
  });
  lie('.mark', { x: o.mark.x, z: o.mark.z, w: o.mark.r * 2, h: o.mark.r * 2 }, true);
  lie('.studio .say', o.say);
  lie('.writing h2', o.blog);
  lie('.leaf', o.leaf, true);
  if (tall) {
    lie('.draw .say', { ...o.drawn.say, h: need.draw / o.p });
    lie('.bowls', { ...o.drawn.bowls, h: need.bowls / o.p });
  } else {
    const e = o.FW / 2 - 0.55 - wide.draw / 2;
    lie('.draw .say', { x: -e, z: 0, w: wide.draw, h: need.draw / o.p });
    lie('.bowls', { x: e, z: 0, w: wide.draw, h: need.bowls / o.p });
  }
  lie('.field', { x: 0, z: o.drawn.z, w: o.M, h: o.M }, true);
  const pitch =
    Math.floor(
      (tall
        ? Math.min((W * 0.955) / 17.05, (H - top - foot) / 17.3)
        : Math.min((W * 0.93) / 28.9, (H - top - foot) / 13.25, 78)) * 2,
    ) / 2;
  css.setProperty('--n', pitch + 'px');
  $('.name').style.height = pitch * (tall ? 17.2 : 13.2) + 'px';
  w.need = need;
  maker = thread(o, { pitch, top, seed: mornings });
  plan = maker.next().value;
  for (const p of plan.parts) ready(p);
  const {
      NW,
      NH,
      FW,
      FH,
      half: [ex, ez],
    } = plan,
    cell = o.p / U;
  for (const n of WAY) {
    const e = $(`[data-at="${n.id}"]`);
    if (e) e.style.height = 0;
  }
  const doc = $('.way');
  doc.style.height = LONG * H + H + 'px';
  for (const p of places)
    if (p.el) {
      const n = WAY.find((n) => n.id === p.id);
      p.el.style.top = (n.y + n.rest * 0.5) * H * (n.y ? 1 : 0) + 'px';
    }
  // sheets of floor. As sharp as the window shows them, within reason
  flour.drop();
  for (const t of tiles) scene.remove(t.mesh);
  const by = 1.7,
    X = [-ex - 3.6, -NW / 2 - FW - by, -NW / 2, NW / 2, NW / 2 + FW + by, ex + 3.6],
    Z = [-ez - 3.4, -NH / 2 - FH - by, -NH / 2, NH / 2, NH / 2 + FH + by, ez + 3.4],
    dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.3),
    cut = [],
    full = still ? 1.1 : dpr;
  let sum = 0;
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const x = ((X[i] + X[i + 1]) / 2) * U,
        z = ((Z[j] + Z[j + 1]) / 2) * U,
        wd = (X[i + 1] - X[i]) * U,
        hd = (Z[j + 1] - Z[j]) * U,
        mid = i === 2 && j === 2,
        edge = !(i % 4) || !(j % 4),
        tpm = edge ? 560 : (mid ? W / (NW * U) : cell) * full;
      cut.push([x, z, wd, hd, tpm]);
      sum += wd * hd * tpm * tpm;
    }
  const most = (slowCard && !quiet ? 9 : tall ? 13 : 25) * 1e6,
    f = Math.min(1, Math.sqrt(most / sum));
  tiles = cut.map(([x, z, wd, hd, tpm]) => {
    const t = flour.tile(x, z, wd, hd, tpm * f);
    t.mesh = floor.patch();
    t.mesh.lay(x, z, wd + 0.001, hd + 0.001, t);
    t.mesh.u.uR.value.set(x, z, wd / 2, hd / 2);
    scene.add(t.mesh);
    return t;
  });
  {
    const a = X[5] * U,
      b = Z[5] * U,
      m = 14;
    outer[0].lay(0, -b - m / 2, a * 2 + m * 2, m, null);
    outer[1].lay(0, b + m / 2, a * 2 + m * 2, m, null);
    outer[2].lay(-a - m / 2, 0, m, b * 2, null);
    outer[3].lay(a + m / 2, 0, m, b * 2, null);
  }
  look.size(W, H, Math.min(devicePixelRatio || 1, tall ? 2 : 1.75));
  F.uSlab.value.set(tall ? 0.6 : 0.98, tall ? 0.4 : 0.62, 0.1, 0.2);
  F.uDoor.value.set(0, (-NH * U) / 2, 1, 0);
  lamps.length = 0;
  solids.length = 0;
  beams.clear();
  line.drawn = 0;
  for (const p of places)
    if (p.frame) {
      p.frame.style.transform = '';
      p.said = null;
    }
  for (const p of places) if (p.id !== 'end') p.lay(); // the last picture: back at the name, a little further off, the links on the bare stone under it
  {
    const e = $('.end .say'),
      n = plan.parts[0],
      z = Math.max(...n.pts.map((q) => q[1])) + 0.55,
      hw = tall ? NW * 1.24 : Math.max(NW * 1.42, (NH * 1.42 * W) / H),
      S = W / hw,
      high = e.offsetHeight,
      room = (NH / 2 + (FH - 2 * plan.Z) / 2 - z) * S,
      y = H / 2 + z * S + (tall ? 10 : Math.max(0, (room - high) / 2));
    e.style.top = y + 'px';
    const lift = tall ? -3.4 : -1.75;
    e.style.top = y - lift * S + 'px';
    w.home = {
      x: 0,
      z: lift * U,
      w: hw * U,
      room,
      high,
      words: {
        a: ((y - H / 2) / S) * U - 0.02,
        b: ((y + high - H / 2) / S) * U + 0.05,
        w: (e.firstElementChild.offsetWidth / 2 / S) * U + 0.08,
      },
    };
  }
  yardPlan.first(on('name'));
  if (!first || quiet) build('all');
  after = false;
  if (plan.done) finish();
  w.at = where(u);
  look1(...w.at, view);
}
let after = false;
function finish() {
  after = true;
  yardPlan.rest();
}

function light() {
  const h = (w.u = hourOf(us));
  hour(h);
  const a = (now.up * Math.PI) / 180,
    r = 2.35,
    d = F.uSunD.value.set(Math.sin(r) * Math.cos(a), Math.sin(a), Math.cos(r) * Math.cos(a));
  for (const [n, k] of [
    ['uZen', 'zen'],
    ['uHor', 'hor'],
    ['uDawn', 'dawn'],
    ['uSunC', 'sun'],
    ['uAmb', 'amb'],
  ])
    F[n].value.set(...now[k]);
  F.uStars.value = now.stars;
  F.uShine.value = now.shine * (1 + 0.5 * view.low);
  F.uWet.value = 1 - 0.45 * ease(0.7, 1, h);
  F.uLift.value = mix(2.8, 1.05, ease(0.42, 0.78, h));
  F.uDoor.value.z = plan.NW * U * 0.46;
  F.uDoor.value.w = Math.max(
    now.door * (1 - ease(0.5, 1.4, us)),
    0.8 * ease(5.66, 5.84, us) * (1 - ease(5.88, 5.97, us)),
  );
  look.lens.exposure = now.exp * (1 + 0.22 * view.low * (1 - ease(0.6, 0.8, h)));
  look.lens.sat = 1.04 + 0.16 * ease(0.62, 0.9, h);
  look.lens.vignette = 0.55 - 0.3 * ease(0.6, 0.9, h);
  sky.intensity = 1 + 1.2 * ease(0.7, 1, h);
  sky.color.setRGB(...now.amb).multiplyScalar(6);
  sky.groundColor.setRGB(0.3, 0.28, 0.25).multiplyScalar(now.amb[0] * 4);
  sun.color.setRGB(...now.sun);
  sun.intensity = 2.4;
  sun.shadow.autoUpdate = now.sun[0] > 0.001;
  aim.position.set(view.x, 0, view.z);
  const m = Math.max(0.8, Math.ceil(Math.hypot(view.w, view.h) * 0.56 * 2) / 2),
    s = sun.shadow.camera;
  sun.position
    .copy(d)
    .multiplyScalar(3 + m * 1.2)
    .add(aim.position);
  aim.updateMatrixWorld();
  if (s.right !== m) {
    Object.assign(s, { left: -m, right: m, top: m, bottom: -m, near: 0.3, far: 6 + m * 2.4 });
    s.updateProjectionMatrix();
  }
  air.u.uL.value.set(
    0.35 + now.amb[0] + now.sun[0] * 0.35,
    0.28 + now.amb[1] + now.sun[1] * 0.35,
    0.22 + now.amb[2] + now.sun[2] * 0.35,
  );
  puff.u.uL.value.copy(air.u.uL.value);
}

/* flour falling to where the line has got to. Nobody is seen holding it */
const fall = (() => {
  const g = new T.PlaneGeometry(1, 1).translate(0, 0.46, 0),
    m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: T.DoubleSide,
      premultipliedAlpha: true,
      uniforms: {
        uT: time,
        uK: { value: 0 },
        uL: { value: new T.Vector3(1, 0.8, 0.6) },
        uSize: { value: new T.Vector4(0.2, 0.5, 0, 1) },
        uAt: { value: new T.Vector3() },
      },
      vertexShader:
        'varying vec2 vM;uniform vec4 uSize;uniform vec3 uAt;void main(){vM=position.xy*uSize.xy;vec3 r=vec3(cos(uSize.z),0.,-sin(uSize.z));gl_Position=projectionMatrix*viewMatrix*vec4(uAt+vec3(0.,vM.y,0.)+r*vM.x,1.);}',
      fragmentShader: `varying vec2 vM;uniform float uT,uK;uniform vec3 uL;uniform vec4 uSize;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
void main(){float S=uSize.w,y=vM.y/S,x=vM.x/S+(sin(uT*2.3+y*7.)*.4+sin(uT*5.7+y*19.)*.2)*.012*y;float drop=sqrt(max(.62-y,0.)),v=drop*3.2-uT*2.6;
/* the thread itself, in clots and streaks, breaking up as it falls and spreading where it lands */
float hw=.0036+.0030*n(vec2(1.,v*9.))+.0045*smoothstep(.10,.0,y)+.012*exp(-max(y,0.)*95.),e=abs(x)/hw,st=n(vec2(x*520.,v*11.))*.55+n(vec2(x*1300.,v*31.))*.45;float a=smoothstep(1.,.25,e)*(.35+.9*smoothstep(.25,.7,st+.25*(1.-e)));
/* grains that left it, each a spark while it is in the light */
float g=0.;for(int i=0;i<2;i++){float s=.0034+float(i)*.0023;vec2 q=vec2(x/s,v*(.115/s)+float(i)*7.),c=floor(q);float r=h(c+float(i)*31.),far=exp(-abs(x)/(.009+.028*exp(-y*16.)));if(r<far*.62){vec2 o=fract(q)-.2-.6*vec2(h(c+3.),h(c+9.));g+=smoothstep(.26,.05,length(o*vec2(1.,.55)))*(.4+.6*h(c+17.));}}
/* and the dust, that hangs where the light is */
float w=.020+.050*exp(-max(y,0.)*13.),d=exp(-x*x/(w*w))*(.30+.95*n(vec2(x*26.+uT*.21,y*19.-uT*.35))*n(vec2(x*61.-uT*.3,y*47.-uT*.6)+5.)*2.)*(.18+.82*exp(-y*7.));
/* where it meets the stone it is a small heap seen from above, not an edge */
float up=smoothstep(.56,.12,y)*exp(-y*2.2),foot=smoothstep(1.,.35,length(vec2(x/(.018+w*.8),min(y,0.)/.030)));a*=smoothstep(-.004,.002,y);g*=smoothstep(-.014,.004,y);gl_FragColor=vec4(uL*(a*.62+g*.72+d*foot*.30)*up,min(1.,a*.70+g*.4+d*foot*.10)*up)*uK;}`,
    }),
    o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 6;
  scene.add(o);
  o.u = m.uniforms;
  return o;
})();
const glowAt = (x, y, z) => {
  const c = [
    now.amb[0] * 1.6 + now.sun[0] * 0.5,
    now.amb[1] * 1.6 + now.sun[1] * 0.5,
    now.amb[2] * 1.6 + now.sun[2] * 0.5,
  ];
  for (const l of (w.lights || []).slice(0, LAMPS)) {
    const k = (l[3] / ((l[0] - x) ** 2 + (l[1] - y) ** 2 + (l[2] - z) ** 2 + 0.018)) * 0.8;
    c[0] += k;
    c[1] += k * 0.56;
    c[2] += k * 0.2;
  }
  return c;
};
function pouring(dt) {
  const u = fall.u,
    on = line.pouring || hand.on;
  u.uK.value += ((on ? 1 : 0) - u.uK.value) * Math.min(1, dt * (on ? 9 : 5));
  fall.visible = u.uK.value > 0.01;
  if (!fall.visible) return;
  const [x, z] = hand.on ? [hand.x, hand.z] : line.tip,
    s = clamp(view.w / 0.9, 0.7, 2.6);
  u.uAt.value.set(x, 0.003, z);
  u.uSize.value.set(0.26 * s, 0.6 * s, view.turn, s);
  u.uL.value.set(...glowAt(x, 0.06, z).map((v, i) => v * 0.55 + [0.5, 0.4, 0.26][i] * view.low));
  const n = still ? 0 : 5;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      v = 0.04 + Math.random() * 0.16;
    air.add(
      time.value,
      0.1 + Math.random() * 0.12,
      x,
      0.003,
      z,
      Math.cos(a) * v,
      0.15 + Math.random() * 0.35,
      Math.sin(a) * v,
      1,
      0.97,
      0.9,
    );
  }
  if (Math.random() < dt * 14)
    puff.add(
      time.value,
      0.9 + Math.random() * 0.6,
      x,
      0.012,
      z,
      (Math.random() - 0.5) * 0.08,
      0.05 + Math.random() * 0.05,
      (Math.random() - 0.5) * 0.08 - 0.02,
      0.8,
      0.76,
      0.7,
      0,
    );
}
// flour dust that hangs in the light of the lamps
function dust(dt) {
  if (still || w.u > 0.8) return;
  const L = w.lights || [];
  if (!L.length || Math.random() > dt * (26 + 60 * view.low)) return;
  const l = L[(Math.random() * Math.min(4, L.length)) | 0],
    a = Math.random() * TAU,
    d = 0.03 + Math.random() * 0.16;
  if (l[3] < 0.02) return;
  const k = Math.min(2.4, 0.05 / (d * d + 0.012));
  air.add(
    time.value,
    1.6 + Math.random() * 1.6,
    l[0] + Math.cos(a) * d,
    0.02 + Math.random() * 0.13,
    l[2] + Math.sin(a) * d,
    (Math.random() - 0.5) * 0.03,
    0.012 + Math.random() * 0.03,
    (Math.random() - 0.5) * 0.03,
    k,
    k * 0.66,
    k * 0.34,
    0,
  );
}

/* the hand. Press and drag anywhere on the floor and flour runs out */
const hand = { down: false, on: false, x: 0, z: 0, px: 0, py: 0 };
w.hand = hand;
const place = (e, o = hand) => {
  eye.under((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2, o);
  return o;
};
function pourTo(x, z) {
  const l = new Line([hand.lx, hand.lz, x, z], { closed: false, w: U * 0.14, seed: (hand.seed += 1.7) });
  if (l.len < 0.002) return;
  flour.to();
  l.pour(flour, 0, l.len);
  w.sound?.pour(l.len);
  hand.lx = x;
  hand.lz = z;
}
addEventListener('pointerdown', (e) => {
  if (e.button || e.target.closest?.('a, button')) return;
  place(e);
  hand.down = true;
  hand.moved = 0;
  hand.sx = e.clientX;
  hand.sy = e.clientY;
  hand.ax = hand.x;
  hand.az = hand.z;
  hand.touch = e.pointerType === 'touch';
  hand.words = !!e.target.closest?.('p, h2, li');
  hand.field = w.field?.near(hand.x, hand.z);
  hand.id = e.pointerId;
  if (!hand.words && !hand.touch) root.classList.add('pouring');
});
addEventListener(
  'pointermove',
  (e) => {
    if (hand.down && e.pointerId !== hand.id) return;
    place(e);
    hand.idle = 0;
    if (!hand.down) return;
    hand.moved = Math.max(hand.moved, Math.hypot(e.clientX - hand.sx, e.clientY - hand.sy));
    if (!hand.on) {
      if (hand.moved < 6 || hand.words) return;
      hand.on = true;
      hand.seed = 1;
      hand.lx = hand.ax;
      hand.lz = hand.az;
      if (hand.field) w.field.begin(hand.ax, hand.az);
    }
    if (hand.field) w.field.go(hand.x, hand.z);
    else
      for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
        const o = place(q, {});
        pourTo(o.x, o.z);
      }
    w.poke();
  },
  { passive: true },
);
const lift = (e, tapped) => {
  if (e.pointerId !== hand.id || !hand.down) return;
  root.classList.remove('pouring');
  if (hand.on) {
    if (hand.field) w.field.end();
  } else if (tapped && hand.moved < 9) {
    const x = hand.x,
      z = hand.z;
    for (const f of taps) if (f(x, z)) break;
    w.poke();
  }
  hand.down = hand.on = false;
};
addEventListener('pointerup', (e) => lift(e, true));
addEventListener('pointercancel', (e) => lift(e, false));
taps.push((x, z) => {
  let best = null,
    m = Math.max(0.05, 30 / ppm);
  for (const l of lamps) {
    const t = tipOf(l),
      d =
        Math.min(Math.hypot(l.x - x, l.z - z), Math.hypot(t[0] - x, l.z - t[1] * 0.72 - z)) -
        (l.kind === 'clay' ? 0 : 0.05);
    if (d < m) {
      m = d;
      best = l;
    }
  }
  if (!best) return false;
  best.want = best.want > 0.5 ? 0 : 1;
  best.told = 2;
  if (best.want) w.sound?.light();
  else smoke(best);
  return true;
});
function smoke(l) {
  const t = tipOf(l);
  for (let i = 0; i < 14; i++)
    puff.add(
      time.value + i * 0.05,
      1.5,
      t[0],
      t[1] + 0.02,
      t[2],
      (Math.random() - 0.5) * 0.05,
      0.16 + Math.random() * 0.08,
      (Math.random() - 0.5) * 0.04 - 0.02,
      0.5,
      0.5,
      0.55,
      0,
    );
}
w.smoke = smoke;

/* every frame */
let last = 0,
  idle = 0;
function follow(dt) {
  if (!plan.done) {
    if (quiet || us > 0.02) build('all');
    else build();
    if (plan.done && !after) finish();
  }
  if (plan.done && !after) finish();
  if (after) sowDots();
  const [j, t] = (w.at = where(us));
  let to = plan.done ? wanted(j, t) : line.len;
  if (quiet) {
    pourLine(to);
    line.pouring = pin != null && t > 0.02 && t < 0.98 && line.drawn < line.len - 0.01;
    return;
  }
  // nobody has to scroll for a pattern to be finished, once it is begun and in sight
  const p = plan.parts.find((p) => p.m0 <= line.drawn + 1e-4 && p.m1 > line.drawn + 1e-3);
  if (p && !p.chain && (t > 0.7 || p.id !== WAY[j + 1]?.id) && line.drawn > p.m0 + 0.01)
    to = Math.max(to, p.m1);
  const gap = to - line.drawn;
  line.pouring = gap > 0.004;
  if (gap > 0)
    pourLine(
      line.drawn +
        Math.min(
          gap,
          Math.max(gap * (1 - Math.exp(-dt * 2.6)), dt * (line.drawn < plan.parts[0].len ? 7 : 1.1)),
        ),
    );
}
function tick(dt) {
  time.value += dt;
  u = uOf(clamp(scrollY / H, 0, LONG));
  if (still) u = WAY.reduce((a, n) => (Math.abs(n.u - u) < Math.abs(a - u) && n.id !== 'all' ? n.u : a), 0);
  if (pin != null && w.held != null) u = w.held;
  us = quiet || Math.abs(u - us) < 2e-4 ? u : us + (u - us) * (1 - Math.exp(-dt * 7));
  follow(dt);
  look1(...w.at, view);
  if (w.jolt > 0) {
    w.jolt = Math.max(0, w.jolt - dt * 2.2);
    const k = w.jolt * w.jolt * view.w * 0.012;
    view.x += Math.sin(time.value * 71) * k;
    view.z += Math.sin(time.value * 57 + 1) * k;
  }
  view.h = (view.w * H) / W;
  ppm = W / view.w;
  eye.see(view.x, view.z, view.w, view.h, view.low, view.turn);
  F.uEye.value.copy(eye.cam.position);
  light();
  F.uTexel.value = view.w / look.W;
  words();
  const k = look.H / H,
    px = clamp(ppm * 0.0024, 1.2, 5) * k;
  air.u.uPx.value = px;
  puff.u.uPx.value = Math.min(ppm, 1400) * 0.1 * k;
  look.lens.ao[0] = 0.05 * Math.max(1, view.w / 2.4);
  look.lens.ao[2] = eye.up * 3.6;
  const c = Math.hypot(view.w, view.h) * (0.5 + view.low * 1.7);
  for (const t of tiles) {
    const dx = Math.max(0, Math.abs(t.x - view.x) - t.w / 2),
      dz = Math.max(0, Math.abs(t.z - view.z) - t.h / 2);
    t.mesh.visible = Math.hypot(dx, dz) < c;
  }
  for (const p of places) {
    const n = WAY.findIndex((n) => n.id === p.id);
    if (
      (!p.seen && after && (n === w.at[0] || (n === w.at[0] + 1 && w.at[1] > 0.74))) ||
      (!p.seen && n === 0)
    )
      p.seen = true;
    if (p.seen || (quiet && n <= w.at[0])) p.run(dt, quiet && !p.live);
  }
  pouring(dt);
  dust(dt);
  if (hand.down && hand.on && !hand.field)
    place({ clientX: hand.cx ?? hand.sx, clientY: hand.cy ?? hand.sy }, {});
  for (const f of every) f(dt);
  life(dt);
  drawLamps(dt);
  air.send();
  puff.send();
  for (const t of tiles)
    if (t.mesh.visible) {
      const l = Math.max(0, Math.log2(t.tpm * F.uTexel.value) - 0.1);
      t.mesh.u.uLod.value = l;
      const near = l === 0 && view.low < 0.01;
      flour.sharp(t, near);
      if (t.dirty && !near) flour.shrink(t);
    }
}
const draw = () => {
  look.time = time.value;
  look.render(scene, eye.cam);
};
function go(n) {
  for (let i = 0; i < n; i++) tick(0.05);
}
window.world = {
  run: (n) => {
    go(n);
    draw();
  },
  state: w,
};
window.photograph = (v, warm = 0) => {
  w.held = v;
  scrollTo(0, yOf(v) * H);
  go(1 + Math.min(warm, 4));
  draw();
  return look.tris + ',' + look.calls;
};
/* keep it smooth: draw fewer pixels when frames come slowly, more again when there is time */
let sum = 0,
  count = 0,
  calm = 0;
const STEPS = [1, 0.84, 0.7, 0.58, 0.48, 0.4];
let step = slowCard ? 4 : 0;
function pace(ms) {
  if (ms > 1500) return;
  sum += ms;
  if (++count < 24) return;
  const m = sum / count;
  sum = count = 0;
  if (m > 27 && step < STEPS.length - 1) {
    step++;
    calm = 0;
  } else if (m < 13 && step > (slowCard ? 3 : 0) && ++calm > 14) {
    step--;
    calm = -40;
  } else return;
  look.scale = STEPS[step];
  look.samples = step > 2 ? 0 : 4;
  look.size(W, H, look.dpr);
}
function frame(t) {
  requestAnimationFrame(frame);
  if (document.hidden || !W) {
    last = t;
    return;
  }
  const ms = Math.max(0, t - last);
  last = t;
  pace(ms);
  tick(clamp(ms / 1000, 0, 0.05));
  draw();
}
// a link inside words that are not on show brings the eye to them
document.addEventListener('focusin', (e) => {
  const el = e.target.closest?.('[data-at]');
  if (!el || !e.target.matches(':focus-visible')) return;
  const n = WAY.find((n) => n.id === el.dataset.at);
  if (n && Math.abs(u - n.u) > 0.02) {
    w.go(n.u);
    w.poke();
  }
});
const begin = () => {
  layout(true);
  if (!W || !H) return addEventListener('resize', begin, { once: true });
  if (pin != null) {
    w.held = pin;
    scrollTo(0, yOf(pin) * H);
  }
  us = u = uOf(scrollY / H);
  if (!quiet) pourLine(line.len * 0.42);
  tick(0.05);
  draw();
  root.classList.add('lit');
  let to = 0;
  addEventListener('resize', () => {
    clearTimeout(to);
    to = setTimeout(() => {
      if (root.clientWidth === W && Math.abs(innerHeight - H) < 130 && small()) return;
      const at = u;
      layout(false);
      if (at) scrollTo(0, yOf(at) * H);
      tick(0);
      draw();
    }, 140);
  });
  if (quiet) {
    if (still)
      addEventListener(
        'scroll',
        () =>
          requestAnimationFrame(() => {
            tick(0);
            draw();
          }),
        { passive: true },
      );
    setTimeout(() => {
      document.title += ' ready';
    }, 60);
  } else {
    last = performance.now();
    requestAnimationFrame(frame);
  }
};
begin();
