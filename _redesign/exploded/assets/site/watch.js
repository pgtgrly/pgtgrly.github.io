// Taking a watch apart by scrolling, and putting it back.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth as ease, rng, TAU } from './kit/shape.js';
import { Look, GLSL } from './kit/look.js';
import { build, SAY } from './parts.js';
import { STUDIO, swing, finish, Sweep } from './finish.js';

const root = document.documentElement,
  canvas = document.querySelector('.watch'),
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || Q.has('still'),
  $ = (s) => document.querySelector(s),
  acts = [...document.querySelectorAll('.act')],
  deg = Math.PI / 180,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* where the watch is at each stop. yaw 0 is face on, 180 is the back. w and h: how many millimetres must fit. f and b: how far the front and the back are opened */
const WIDE = [
  [
    {
      yaw: -12,
      pitch: -11,
      roll: -2,
      t: [0, -1.5, 3.4],
      w: 44.5,
      h: 27.6,
      f: 0,
      b: 0,
      g: 0,
      q: 0,
      d: 0,
      s: 0,
      o: 1,
      x: 0.178,
      y: -0.02,
      blur: 0.5,
      v: 26,
      e: 1,
      al: 90,
      gh: 24,
      gk: 0.6,
      gr: 0,
    },
    { yaw: -22, pitch: 4, roll: -8, t: [0, 0, 3], w: 62, h: 42, f: 0.05, x: 0.19 },
  ],
  [
    {
      yaw: -50,
      pitch: 24,
      roll: -24,
      t: [0, -2, 2],
      w: 140,
      h: 79,
      f: 1,
      b: 1,
      s: 1,
      x: 0.165,
      y: -0.02,
      blur: 0.15,
      v: 34,
      e: 0.54,
      al: 16,
      gh: 38,
      gr: 0.3,
      n: 0,
    },
    { yaw: -62, pitch: 25, roll: -27, t: [0, -2, 2], w: 138, h: 78, x: 0.15 },
  ],
  [
    {
      yaw: 140,
      pitch: 18,
      roll: 14,
      t: [0, 0, -9],
      w: 64,
      h: 38,
      f: 1,
      b: 1,
      g: 1,
      d: 1,
      o: 0,
      s: 1,
      x: -0.06,
      y: 0.01,
      blur: 0.22,
      v: 34,
      e: 0.68,
      al: 16,
      gh: 27,
      gr: 0.3,
    },
    { yaw: 148, pitch: 20, t: [0, 0, -10], w: 61, h: 36 },
  ],
  [
    {
      yaw: 150,
      pitch: 16,
      roll: 10,
      t: [-3.2, -6.4, -21],
      w: 22.5,
      h: 12.8,
      f: 1,
      b: 1,
      g: 1,
      q: 1,
      x: -0.17,
      y: 0.0,
      blur: 0.32,
      v: 32,
      e: 0.6,
      gh: 13,
    },
    { yaw: 163, pitch: 12, t: [-3.2, -6.4, -21.5], w: 21.5, h: 12.2 },
  ],
  [
    {
      yaw: -16,
      pitch: 7,
      roll: 0,
      t: [1.5, -32.2, 15.6],
      w: 25,
      h: 14.6,
      f: 1,
      b: 0,
      g: 0,
      q: 0,
      d: 0,
      s: 1,
      o: 1,
      x: 0.165,
      y: 0,
      blur: 0.17,
      v: 32,
      e: 0.42,
      al: 90,
      gh: 20,
      gr: 0,
      n: 1,
    },
    { yaw: 3, pitch: 3, t: [1.5, -32.2, 15.6], w: 24.6, h: 14.4 },
  ],
  [
    {
      yaw: 194,
      pitch: 10,
      roll: 4,
      t: [0, 0, -4],
      w: 62,
      h: 44,
      f: 0,
      b: 0,
      s: 0,
      n: 0,
      x: 0.15,
      y: 0.02,
      blur: 0.3,
      v: 26,
      e: 1,
      al: 90,
      gh: 26,
      gr: 0,
    },
  ],
];
const TALL = [
  [
    {
      yaw: -9,
      pitch: -9,
      roll: -3,
      t: [0, -1.5, 3],
      w: 25.4,
      h: 40,
      f: 0,
      b: 0,
      g: 0,
      q: 0,
      d: 0,
      s: 1,
      o: 1,
      x: 0,
      y: 0.075,
      blur: 0.4,
      v: 26,
      e: 1,
      al: 90,
      gh: 24,
      gk: 0.6,
      gr: 0,
    },
    { yaw: -18, pitch: 4, roll: -10, t: [0, 0, 3], w: 44, h: 60, f: 0.05, s: 1 },
  ],
  [
    {
      yaw: -42,
      pitch: 50,
      roll: -26,
      t: [0, 0, 4],
      w: 60,
      h: 138,
      f: 1,
      b: 1,
      s: 1,
      x: 0.02,
      y: -0.09,
      blur: 0.15,
      v: 34,
      e: 0.4,
      al: 26,
      gh: 36,
      gr: 0.3,
      n: 0,
    },
    { yaw: -54, pitch: 54, roll: -30, t: [0, 0, 4], w: 60, h: 138 },
  ],
  [
    {
      yaw: 146,
      pitch: 34,
      roll: 24,
      t: [0, 0, -7],
      w: 38,
      h: 66,
      f: 1,
      b: 1,
      g: 1,
      d: 1,
      o: 0,
      s: 1,
      x: 0.03,
      y: 0.05,
      blur: 0.22,
      v: 34,
      e: 0.55,
      al: 22,
      gh: 26,
      gr: 0.3,
    },
    { yaw: 152, pitch: 36, t: [0, 0, -8], w: 37, h: 64 },
  ],
  [
    {
      yaw: 150,
      pitch: 16,
      roll: 10,
      t: [-3.2, -6.4, -21],
      w: 13.5,
      h: 27,
      f: 1,
      b: 1,
      g: 1,
      q: 1,
      x: 0,
      y: -0.24,
      blur: 0.32,
      v: 32,
      e: 0.6,
      gh: 13,
    },
    { yaw: 163, pitch: 12, t: [-3.2, -6.4, -21.5], w: 13, h: 26 },
  ],
  [
    {
      yaw: -14,
      pitch: 6,
      roll: 0,
      t: [1.0, -44.8, 15.6],
      w: 13.7,
      h: 27,
      f: 1,
      b: 0,
      g: 0,
      q: 0,
      d: 0,
      s: 1,
      o: 1.65,
      x: 0,
      y: -0.055,
      blur: 0.17,
      v: 32,
      e: 0.52,
      al: 90,
      gh: 20,
      gr: 0,
      n: 1,
    },
    { yaw: 1, pitch: 3, t: [1.5, -44.8, 15.6], w: 13.9, h: 26.8 },
  ],
  [
    {
      yaw: 190,
      pitch: 8,
      roll: 4,
      t: [0, 0, -4],
      w: 48,
      h: 80,
      f: 0,
      b: 0,
      s: 0,
      n: 0,
      x: 0.0,
      y: 0.14,
      blur: 0.3,
      v: 26,
      e: 1,
      al: 90,
      gh: 26,
      gr: 0,
    },
  ],
];
[
  [0.37, -0.32],
  [-0.4, -0.38],
  [-0.42, -0.02],
  [-0.02, -0.4],
  [0.45, 0.4],
  [0.4, -0.38],
].forEach((l, i) => {
  WIDE[i][0].l = l;
});
[
  [0.34, 0.3],
  [0.38, -0.03],
  [-0.38, -0.1],
  [0.36, -0.44],
  [-0.38, -0.18],
  [-0.36, 0.22],
].forEach((l, i) => {
  TALL[i][0].l = l;
});
for (const L of [WIDE, TALL]) {
  let prev = {};
  for (const s of L) for (let i = 0; i < s.length; i++) prev = s[i] = { ...prev, ...s[i] };
}

function begin() {
  if (!document.createElement('canvas').getContext('webgl2')) throw 'no WebGL 2';
  const w = {
      WIDE,
      TALL,
      t: 0,
      u: +(Q.get('u') || 0),
      drag: { x: 0, y: 0, vx: 0, vy: 0, on: null },
      pick: null,
      picked: 0,
      bang: -99,
      bangs: 0,
      lit: -1,
      mouse: [0, 0],
      sparks: [],
      odd: 0,
    },
    r = rng(7);
  const look = new Look(canvas, { still }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(20, 1.6, 5, 3000),
    gl = look.r,
    card = gl.getContext().getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getContext().getParameter(card ? card.UNMASKED_RENDERER_WEBGL : 7937),
    );
  if (PIN) {
    gl.preserve = true;
  }
  look.sky({ head: STUDIO, extra: 'c=studio(d,.05);' });
  scene.environment = look.envFor('studio');
  scene.environmentIntensity = 0.88;
  // white paper, lit from the upper left: cool where the light arrives, warmer where it leaves
  const back = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){vec2 q=v*.5;float k=length((q-vec2(-.20,.16))*vec2(.95,1.15));vec3 c=mix(vec3(1.16,1.175,1.20),vec3(.60,.605,.63),smoothstep(.0,.95,k));c*=mix(vec3(.985,1.,1.03),vec3(1.05,1.,.93),smoothstep(-.6,.7,q.x*.8-q.y));gl_FragColor=vec4(c,1.);}',
    }),
  );
  back.frustumCulled = false;
  back.renderOrder = -20;
  scene.add(back);
  const sweep = new Sweep(gl);
  scene.add(sweep.mesh);
  const key = new T.DirectionalLight(new T.Color(1, 0.985, 0.96), 1.9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 3.2;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  scene.add(key, key.target);
  // photographs keep their whites: straight up to there, then a soft shoulder
  look.mFinal = look.mat(
    GLSL.NOISE +
      `uniform sampler2D tC,tB,tA,tG,tR;uniform vec4 uGrade,uTone,uLens;uniform float uTime,uFlash,uAspect;uniform vec2 uPx;void main(){vec2 q=vUv-.5;vec4 b=texture2D(tB,vUv);vec3 c=mix(texture2D(tC,vUv).rgb,b.rgb,b.a)*uLens.w;c+=texture2D(tG,vUv).rgb*.05*uTone.y;vec3 h=.66+.34*(1.-exp(-(c-.66)*2.1));c=mix(c,h,step(.66,c));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uTone.x);c=mix(c,mix(vec3(1.,.18,.02),vec3(1.),smoothstep(.35,.9,uFlash)),uFlash);c=pow(max(c,0.),vec3(1./2.2));c+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*uGrade.x;gl_FragColor=vec4(c,1.);}`,
    look.U,
  );
  const lens = look.lens;
  Object.assign(lens, { exposure: 1, grain: 0.01, glow: 0.25, sat: 1.06, vignette: 0 });
  const { parts, group } = build(innerWidth < 800 ? 0.7 : 1);
  scene.add(group);
  const hidden = [back, sweep.mesh, ...parts.filter((p) => p.glass).map((p) => p.mesh)];
  gl.shadowMap.autoUpdate = false;
  w.parts = parts;
  w.look = look;
  const by = (k) => parts.find((p) => p.kind === k),
    lettersP = parts.filter((p) => p.swap),
    bombP = by('bomb'),
    lettersDiscP = by('letters'),
    fizz = by('fizz');
  document.querySelectorAll('[data-count]').forEach((e) => {
    e.textContent = parts.length - 1;
  });
  // each part leaves in its turn: outside first
  for (const s of [1, -1]) {
    const L = parts.filter((p) => p.front === s > 0).sort((a, b) => Math.abs(b.E) - Math.abs(a.E)),
      far = Math.abs(L[0].E);
    for (const p of L) p.lag = 1 - Math.abs(p.E) / far;
  }
  for (const p of parts) {
    const a = r() * TAU,
      b = r() * 2 - 1,
      k = Math.sqrt(1 - b * b),
      v = 28 + r() * 78;
    p.fly = [Math.cos(a) * k * v, Math.sin(a) * k * v, b * v * 0.8];
    p.tw = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    p.tv = 3 + r() * 12;
    p.slot = p.home.clone();
  }
  const loose = parts
    .filter((p) => p.kind === 'screw' || p.backscrew)
    .sort(() => r() - 0.5)
    .slice(0, 7);
  for (const p of loose) p.looseAt = null;
  /* sizes */
  let vw = 0,
    vh = 0,
    dpr = 1,
    tall = false,
    tops = [];
  const size = () => {
    vw = canvas.clientWidth || innerWidth;
    vh = canvas.clientHeight || innerHeight;
    tall = vw / vh < 0.9;
    dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.75);
    look.size(vw, vh, dpr);
    sweep.size(look.W, look.H);
    cam.aspect = vw / vh;
    cam.updateProjectionMatrix();
  };
  if (soft && !PIN && !still) look.scale = 0.5;
  acts.forEach((a) => {
    const h = document.createElement('div');
    h.className = 'hold';
    h.append(...a.childNodes);
    a.append(h);
  });
  root.classList.add('lit');
  if (PIN || still) root.classList.add('now');
  const measure = () => {
    tops = acts.map((a) => {
      const b = a.getBoundingClientRect();
      return [b.top + scrollY, b.height];
    });
  };
  // scroll place -> stop number, with a whole part that says how far through the stop
  const where = () => {
    const y = scrollY,
      H = innerHeight;
    for (let i = 0; i < acts.length; i++) {
      const [a, h] = tops[i],
        hold = Math.max(1, h - H);
      if (y < a + hold) return [i, clamp((y - a) / hold), 0];
      if (y < a + h) return [i, 1, clamp((y - a - hold) / Math.min(H, h))];
    }
    return [acts.length - 1, 1, 0];
  };
  const lerpPose = (a, b, k) => {
    const o = {};
    for (const q in a)
      o[q] = Array.isArray(a[q]) ? a[q].map((v, i) => mix(v, b[q][i], k)) : mix(a[q], b[q], k);
    return o;
  };
  let P = null,
    at = [0, 0, 0];
  const pose = () => {
    const L = tall ? TALL : WIDE,
      [i, h, x] = at,
      s = L[i],
      a = s.length > 1 ? lerpPose(s[0], s[1], h) : s[0];
    return x > 0 && L[i + 1] ? lerpPose(s[s.length - 1], L[i + 1][0], x * x * (3 - 2 * x)) : a;
  };

  /* time: the real one */
  const frozen = PIN || Q.has('still'),
    clock = () => {
      if (frozen) return 10 * 3600 + 8 * 60 + 36.4 + w.t;
      const d = new Date();
      return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
    };
  let back_ = 0;
  const beatOf = (t) => {
    const b = t * 5,
      f = b - Math.floor(b);
    return (Math.floor(b) + ease(0, 0.28, f)) / 5;
  };
  const angle = {
    second: (t) => (-beatOf(t) / 60) * TAU,
    minute: (t) => (-beatOf(t) / 3600) * TAU,
    hour: (t) => (-t / 43200) * TAU,
    hourwheel: (t) => (-t / 43200) * TAU,
    minutewheel: (t) => (t / 10800) * TAU,
    center: (t) => (-beatOf(t) / 3600) * TAU,
    third: (t) => (beatOf(t) / 450) * TAU,
    escape: (t) => (beatOf(t) / 6) * TAU,
    barrel: (t) => (t / 23400) * TAU,
    fork: (t) => (Math.floor(t * 5) % 2 ? 1 : -1) * mix(-1, 1, ease(0, 0.2, (t * 5) % 1)) * 0.085,
    balance: (t) => Math.sin(t * 5 * Math.PI) * 2.3,
    rotor: () => w.rotor || 0,
    rotorball: () => (w.rotor || 0) * 0.5,
    word: () => (w.word || 0) * 27 * deg,
    more: () => mix(-2.05, 0, w.word || 0),
  };
  const G = new T.Matrix4(),
    Gi = new T.Matrix4(),
    q0 = new T.Quaternion(),
    q1 = new T.Quaternion(),
    Eu = new T.Euler(),
    tmp = V(),
    tmp2 = V(),
    Z = V(0, 0, 1),
    right = V(),
    up = V(),
    fwd = V();
  function advance(dt) {
    w.t += dt;
    const D = w.drag;
    if (!D.on) {
      D.x += D.vx * dt;
      D.y += D.vy * dt;
      const k = Math.exp(-dt * 1.7);
      D.vx *= k;
      D.vy *= k;
      const h = 1 - Math.exp(-dt * 0.55);
      if (!w.pick) {
        D.x -= D.x * h;
        D.y -= D.y * h;
      }
    }
    w.rotor = (w.rotor || 0.5) + (Math.sin(w.t * 0.5) * 0.12 + D.vx * 0.5) * dt * 2;
    const cyc = w.t % 13;
    const sb = w.t - w.bang;
    if (w.bangs && sb > 9 && w.lit < 0 && !w.pick) {
      const q = bombP.mesh.getObjectByName('star');
      if (!q.visible) {
        q.visible = true;
        q.material = cold;
      }
    }
    w.word =
      w.bangs && sb < 24
        ? Math.max(ease(2.4, 4.6, sb) * (1 - ease(22, 23.6, sb)), 0)
        : ease(4.2, 6.2, cyc) * (1 - ease(11, 12.6, cyc));
    w.picked = clamp(w.picked + (w.pick && !w.shut ? dt : -dt) / 0.85);
    if (w.picked === 0 && w.shut) {
      w.pick = null;
      w.shut = false;
      root.classList.remove('picked');
    }
    if (w.lit >= 0) {
      w.lit += dt;
      if (w.lit > 0.3) fizzle();
      if (w.lit > 3.1) boom();
    }
    if (w.bangs && w.odd === 1)
      back_ -= dt * 61 * ease(0, 1, w.t - w.bang - 4) * (1 - ease(15, 17, w.t - w.bang));
    else if (back_) back_ -= back_ * Math.min(1, dt * 1.5);
    for (let i = w.sparks.length; i--;) {
      const s = w.sparks[i];
      s.l -= dt / s.life;
      if (s.l < 0) w.sparks.splice(i, 1);
      else {
        s.v.y -= 60 * dt * s.g;
        s.v.multiplyScalar(Math.exp(-dt * 2));
        s.p.addScaledVector(s.v, dt);
      }
    }
  }
  // the fuse: the star burns down, throwing sparks
  function fizzle() {
    const o = bombP.mesh,
      H = w.dist ? w.dist * 0.5 * Math.tan((cam.fov * deg) / 2) * 2 : 20;
    tmp.copy(bombP.end).applyMatrix4(o.matrixWorld);
    for (let i = 0; i < 6; i++) {
      const a = r() * TAU,
        b = r() * TAU,
        v = H * (0.08 + r() * 0.5);
      w.sparks.push({
        p: tmp.clone(),
        v: V(Math.cos(a) * Math.cos(b) * v, Math.sin(a) * v + H * 0.1, Math.sin(b) * v),
        l: 1,
        life: 0.18 + r() * 0.5,
        g: H / 110,
      });
    }
    const st = o.getObjectByName('star');
    st.material = r() > 0.5 ? hot : hot2;
  }
  const hot = finish('hot', { color: [1, 0.4, 0.05], rough: 0.6, metal: 0, glow: [3, 0.9, 0.12] }),
    hot2 = finish('hot2', { color: [1, 0.5, 0.1], rough: 0.6, metal: 0, glow: [3, 1.7, 0.5] }),
    cold = bombP.mesh.getObjectByName('star').material;
  function boom() {
    w.lit = -1;
    w.bang = w.t;
    w.bangs++;
    w.odd = (w.bangs - 1) % 3;
    const p = loose[(w.bangs - 1) % loose.length];
    const n = loose.filter((q) => q.looseAt).length;
    p.looseAt = [n];
    w.shut = true;
    if (w.odd === 2) {
      const L = lettersP.map((q) => q.slot.clone()),
        o = L.map((_, i) => (i * 7 + 3) % L.length);
      lettersP.forEach((q, i) => q.home.copy(L[o[i]]));
      w.mess = w.t;
    }
    bombP.mesh.getObjectByName('star').visible = false;
    ticker.boom();
    say();
    setTimeout(() => {}, 0);
    const tag = $('.tag');
    tag.hidden = true;
  }
  function place() {
    P = pose();
    const D = w.drag,
      m = w.mouse,
      idle = Math.sin(w.t * 0.35) * 0.9,
      T0 = clock() + back_;
    Eu.set(
      (P.pitch + D.y * 40 + m[1] * 2.2) * deg,
      (P.yaw + D.x * 90 + m[0] * 3.5 + idle) * deg,
      P.roll * deg,
      'ZXY',
    );
    group.quaternion.setFromEuler(Eu);
    group.updateMatrix();
    cam.fov = P.v;
    const aspect = vw / vh,
      half = Math.tan((cam.fov * deg) / 2),
      dist = Math.max(P.w / aspect, P.h) / 2 / half;
    tmp.set(P.t[0], P.t[1], P.t[2]).applyQuaternion(group.quaternion);
    const H = dist * half * 2;
    cam.position.set(tmp.x - P.x * H * aspect, tmp.y - P.y * H, tmp.z + dist);
    cam.quaternion.identity();
    cam.near = Math.max(1, dist * 0.2);
    cam.far = dist * 6;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    w.H = H;
    w.dist = dist;
    const since = w.t - w.bang,
      out = since < 9 ? (1 - Math.exp(-since * 3.4)) * (1 - ease(2.7, 5.6, since)) : 0;
    w.out = out;
    group.updateMatrixWorld();
    Gi.copy(group.matrixWorld).invert();
    if (w.mess && w.t - w.mess > 13) {
      lettersP.forEach((q, i) => {
        const k = clamp((w.t - w.mess - 13 - i * 0.35) * 1.2);
        q.home.lerp(q.slot, k * 0.3);
      });
      if (w.t - w.mess > 19) {
        w.mess = 0;
        lettersP.forEach((q) => q.home.copy(q.slot));
      }
    }
    for (const p of parts) {
      const k = p.front ? P.f : P.b,
        e = ease(0, 1, clamp(k * 1.45 - p.lag * 0.45)),
        o = p.mesh;
      const hang = p.hang ? P.o : 1;
      o.position.set(
        p.home.x + p.out[0] * e * hang,
        p.home.y + p.out[1] * e * hang + (p.strap || 0) * P.s * 110,
        p.home.z +
          p.E * e * P.e -
          (p.E < -37 ? P.g * 190 * e : 0) +
          (p.E > -14 && !p.strap ? P.q * 190 * e : 0) +
          (p.E > 14 ? P.d * 900 * e : 0),
      );
      if ((p.out[0] > 8 || p.kind === 'bomb') && !p.front) o.position.x += P.d * 160 * e;
      if (p.kind === 'bomb' && P.n > 0) {
        const h = lettersDiscP.mesh.position;
        o.position.lerp(tmp.set(h.x + 3.9, h.y - 3.1, h.z + 3.4 + Math.sin(w.t * 0.9) * 0.12), P.n);
      }
      if (p.strap) o.visible = P.s < 0.97;
      if (p.kind === 'timing') {
        o.position.x += p.away[0] * 1.6 * e * 0;
      }
      if (p.orbit) {
        const a = p.orbit[1] + angle.rotorball();
        o.position.x = Math.cos(a) * p.orbit[0];
        o.position.y = Math.sin(a) * p.orbit[0];
        o.rotation.set(0, 0, 0);
      } else o.rotation.set(0, 0, p.turn ? angle[p.turn](T0) : 0);
      if (p.kind === 'stone' && p.about) {
        /* moves with the fork */ const a = angle.fork(T0),
          x = p.home.x - p.about[0],
          y = p.home.y - p.about[1];
        o.position.x = p.about[0] + x * Math.cos(a) - y * Math.sin(a);
        o.position.y = p.about[1] + x * Math.sin(a) + y * Math.cos(a);
        o.rotation.z = a;
      }
      o.scale.setScalar(p.kind === 'bomb' ? 1 + (P.n || 0) * 0.42 : 1);
      if (out > 0.001) {
        const s = (P.w / 150) * (0.4 + 0.6 * clamp(P.w / 90));
        o.position.x += p.fly[0] * out * s;
        o.position.y += p.fly[1] * out * s;
        o.position.z += p.fly[2] * out * s;
        q0.setFromAxisAngle(p.tw, p.tv * out);
        o.quaternion.premultiply(q0);
      }
      if (p.looseAt && since > 2.6) {
        const f = ease(2.7, 5.6, since) * (p === loose[(w.bangs - 1) % loose.length] ? 1 : 1),
          n = p.looseAt[0];
        tmp
          .set(
            cam.position.x + H * aspect * P.l[0] * 0.9,
            cam.position.y + H * (P.l[1] * 0.9 + n * 0.05),
            cam.position.z - dist * 0.9,
          )
          .applyMatrix4(Gi);
        o.position.lerp(tmp, f);
        q0.setFromEuler(Eu.set(w.t * 0.4 + n, w.t * 0.3, 0.5));
        o.quaternion.slerp(q0, f);
        o.scale.setScalar(mix(1, clamp(H / 46, 0.6, 3), f));
      } else if (p.looseAt && w.bangs > 1) {
        /* the older ones stay where they are */ const n = p.looseAt[0];
        if (p !== loose[(w.bangs - 1) % loose.length]) {
          tmp
            .set(
              cam.position.x + H * aspect * P.l[0] * 0.9,
              cam.position.y + H * (P.l[1] * 0.9 + n * 0.05),
              cam.position.z - dist * 0.9,
            )
            .applyMatrix4(Gi);
          o.position.lerp(tmp, 1);
          o.scale.setScalar(clamp(H / 46, 0.6, 3));
        }
      }
      if (p === w.pick && w.picked > 0) {
        const k2 = ease(0, 1, w.picked),
          z = dist * 0.5,
          S = z * half * 2,
          want = ((S * (tall ? 0.15 : 0.2)) / p.r) * (p.r > 12 ? 1.25 : 1);
        tmp.set(
          cam.position.x + (tall ? 0 : S * aspect * (w.leftward ? -0.24 : -0.1)),
          cam.position.y + S * (tall ? 0.06 : w.leftward ? 0.06 : 0.02),
          cam.position.z - z,
        );
        q1.setFromEuler(Eu.set(0.35 + Math.sin(w.t * 0.7) * 0.15 + D.y, w.t * 0.75 + D.x * 2.4, 0.12));
        tmp2.copy(p.c).multiplyScalar(want).applyQuaternion(q1);
        tmp.sub(tmp2).applyMatrix4(Gi);
        q0.copy(group.quaternion).invert().multiply(q1);
        o.position.lerp(tmp, k2);
        o.quaternion.slerp(q0, k2);
        o.scale.setScalar(mix(1, want, k2));
      }
    }
    swing.value = angle.balance(T0);
    const hs = by('hairspring');
    hs.mesh.rotation.z = 0;
    group.updateMatrixWorld(true);
    // sun and shadow box follow the picture
    const R = Math.max(P.w, P.h * 1.2) * 0.62 + 6;
    key.target.position.copy(cam.position).add(tmp.set(P.x * H * aspect, P.y * H, -dist));
    key.position.copy(key.target.position).add(
      tmp
        .set(-0.55, 0.95, 1.05)
        .normalize()
        .multiplyScalar(R * 2.4),
    );
    const sc = key.shadow.camera;
    sc.left = sc.bottom = -R;
    sc.right = sc.top = R;
    sc.near = R * 0.4;
    sc.far = R * 5;
    sc.updateProjectionMatrix();
    key.target.updateMatrixWorld();
    const fk = w.pick ? ease(0, 1, w.picked) : 0;
    let f = dist;
    if (at[0] === 0 && !tall) f = dist * 0.995;
    lens.focus = mix(f, dist * 0.5, fk);
    lens.blur = mix(P.blur * 2.1, 1.7, fk);
    lens.ao = [mix(1.6, 7, clamp(P.w / 180)), 1.25, dist * 5];
    lens.haze = since < 1 ? Math.max(0, 1 - since * 2.2) ** 1.5 : 0;
    lens.exposure = 1;
    drawSparks();
    const A = P.al * deg;
    w.aim = key.target.position;
    w.R = R;
  }
  const sg = new T.BufferGeometry(),
    sp = new Float32Array(900),
    sc_ = new Float32Array(300);
  sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  sg.setAttribute('l', new T.BufferAttribute(sc_, 1));
  const spk = new T.Points(
    sg,
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { uS: { value: 8 } },
      vertexShader:
        'attribute float l;varying float vL;uniform float uS;void main(){vL=l;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uS*l;}',
      fragmentShader:
        'varying float vL;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>.9)discard;gl_FragColor=vec4(mix(vec3(1.,.12,.01),vec3(1.8,.85,.14),vL),1.);}',
    }),
  );
  spk.frustumCulled = false;
  spk.renderOrder = 30;
  scene.add(spk);
  function drawSparks() {
    const n = Math.min(300, w.sparks.length);
    for (let i = 0; i < n; i++) {
      const s = w.sparks[i];
      sp[i * 3] = s.p.x;
      sp[i * 3 + 1] = s.p.y;
      sp[i * 3 + 2] = s.p.z;
      sc_[i] = s.l;
    }
    sg.setDrawRange(0, n);
    sg.attributes.position.needsUpdate = sg.attributes.l.needsUpdate = true;
    spk.visible = n > 0;
    spk.material.uniforms.uS.value = look.H * 0.011;
  }

  /* thin lines from the words to the parts */
  const svg = $('.lines'),
    NS = 'http://www.w3.org/2000/svg',
    notes = acts.flatMap((a, i) =>
      [...a.querySelectorAll('[data-to]')].map((el) => {
        const g = document.createElementNS(NS, 'g'),
          l = document.createElementNS(NS, 'path'),
          c = document.createElementNS(NS, 'circle');
        g.setAttribute('class', 'n');
        c.setAttribute('r', 3);
        g.append(l, c);
        svg.append(g);
        return { el, i, g, l, c, p: by(el.dataset.to) };
      }),
    ),
    tagG = (() => {
      const g = document.createElementNS(NS, 'g'),
        l = document.createElementNS(NS, 'path');
      g.append(l);
      svg.append(g);
      return { g, l };
    })();
  const onScreen = (p) => {
    tmp.copy(p.c);
    const far = p.r * 0.62;
    if (p.r > 1.2 && p.kind !== 'bomb') tmp.x += p.kind === 'minute' ? 0 : 0;
    if (p.kind === 'minute') tmp.set(0, 9, 0.1);
    else if (p.kind === 'letters') tmp.set(-3.2, -0.6, 0.14);
    else if (p.kind === 'balance') tmp.set(0, 3.8, 0);
    else if (['center', 'third', 'fourth', 'mainspring'].includes(p.kind))
      tmp.set(0, far * 1.4, 0).applyAxisAngle(Z, -p.mesh.rotation.z);
    tmp.applyMatrix4(p.mesh.matrixWorld).project(cam);
    return [(tmp.x * 0.5 + 0.5) * vw, (0.5 - tmp.y * 0.5) * vh];
  };
  const wire = (r, x, y, l) => {
    const left = x > r.right,
      inside = tall || (x >= r.left && x <= r.right),
      sy = r.top + 17;
    let d;
    if (inside) {
      const below = y > r.bottom,
        y0 = below ? r.bottom + 8 : r.top - 8;
      d = `M${clamp(x, r.left + 6, r.right - 30)} ${y0}L${x} ${y}`;
    } else {
      const x0 = left ? r.right + 10 : r.left - 12,
        x1 = x0 + (left ? 1 : -1) * Math.min(34, Math.abs(x - x0) * 0.4);
      d = `M${x0} ${sy}L${x1} ${sy}L${x} ${y}`;
    }
    l.setAttribute('d', d);
  };
  const textW = (el) => {
    const R = document.createRange();
    R.selectNodeContents(el.querySelector('h2') || el);
    const a = R.getBoundingClientRect(),
      b = el.getBoundingClientRect();
    return { left: b.left, right: Math.min(b.right, a.right), top: b.top, bottom: b.bottom };
  };
  function words() {
    const [i, , x] = at;
    acts.forEach((a, j) => {
      const on = j === i ? 1 - ease(0.02, 0.32, x) : j === i + 1 ? ease(0.62, 0.97, x) : 0;
      a.style.setProperty('--on', (w.out > 0.02 ? 0 : on).toFixed(3));
      a.classList.toggle('off', on < 0.02);
      a.on = on;
    });
    for (const n of notes) {
      const on = w.out > 0.02 ? 0 : acts[n.i].on * (1 - w.picked);
      n.g.style.opacity = on;
      if (on < 0.02) {
        n.g.style.display = 'none';
        continue;
      }
      n.g.style.display = '';
      const [x, y] = onScreen(n.p);
      if (tall && !n.el.classList.contains('a')) {
        n.g.style.display = 'none';
        continue;
      }
      wire(tall ? n.el.getBoundingClientRect() : textW(n.el), x, y, n.l);
      n.c.setAttribute('cx', x);
      n.c.setAttribute('cy', y);
    }
    const tag = $('.tag'),
      t = w.pick && !tag.hidden && w.picked > 0.5;
    tagG.g.style.opacity = t ? (w.picked - 0.5) * 2 : 0;
    if (t) {
      const p = w.pick;
      tmp.copy(p.c).applyMatrix4(p.mesh.matrixWorld).project(cam);
      const cx = (tmp.x * 0.5 + 0.5) * vw,
        cy = (0.5 - tmp.y * 0.5) * vh,
        r = textW(tag),
        R = vh * (tall ? 0.16 : 0.21),
        tx = tall ? cx : r.left - 12,
        ty = tall ? r.top - 8 : r.top + 17,
        a = Math.atan2(ty - cy, tx - cx);
      wire(r, cx + Math.cos(a) * R, cy + Math.sin(a) * R, tagG.l);
    }
  }
  /* looking at one part */
  const say = () => {
      const p = w.pick;
      if (!p) return;
      const isB = p === bombP,
        s = isB
          ? ['Not a watch part', 'It came with the watch. The fuse looks like the asterisk from a cron job.']
          : SAY[p.kind] || ['A part', ''];
      $('[data-name]').textContent = p.c && p.kind === 'letter' ? 'The letter ' + letterOf(p) : s[0];
      $('[data-say]').textContent = p.looseAt
        ? 'This one was left over. The watch seems fine without it.'
        : s[1];
    },
    letterOf = (p) => 'PRANAVGARG'[lettersP.indexOf(p)];
  const pick = (p) => {
      if (w.t - w.bang < 6 && w.bangs) return;
      if (p === bombP && at[0] === 4 && at[2] < 0.5) {
        /* he is already in the hand, beside the letters */ if (w.lit < 0) {
          const q = p.mesh.getObjectByName('star');
          q.visible = true;
          q.material = cold;
          w.lit = 0;
          if (still) settle();
        }
        return;
      }
      w.pick = p;
      w.shut = false;
      w.lit = p === bombP ? 0 : -1;
      w.drag.x = w.drag.y = w.drag.vx = w.drag.vy = 0;
      if (p === bombP) {
        const q = p.mesh.getObjectByName('star');
        q.visible = true;
        q.material = cold;
      }
      w.leftward = at[0] !== 3;
      $('.tag').classList.toggle('left', w.leftward);
      $('.tag').hidden = false;
      root.classList.add('picked');
      say();
      if (still) settle();
    },
    shut = () => {
      if (!w.pick) return;
      w.shut = true;
      w.lit = -1;
      $('.tag').hidden = true;
      if (still) settle();
    };
  const settle = () => {
    for (let i = 0; i < 30; i++) advance(0.04);
    draw();
  };
  const go = (d) => {
    const i = w.pick ? parts.indexOf(w.pick) : 0;
    w.picked = 0;
    pick(parts[(i + d + parts.length) % parts.length]);
  };
  $('[data-prev]').onclick = () => go(-1);
  $('[data-next]').onclick = () => go(1);
  $('[data-shut]').onclick = shut;
  const fuse = $('[data-fuse]');
  fuse.hidden = false;
  fuse.onclick = () => pick(bombP);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') shut();
  });
  const ray = new T.Raycaster(),
    hit = (x, y) => {
      ray.setFromCamera(new T.Vector2((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam);
      let best = null,
        bd = 1e9;
      for (const p of parts) {
        if (p.glass && w.pick !== p) continue;
        const h = ray.intersectObject(p.mesh, true)[0];
        if (h && h.distance < bd) {
          bd = h.distance;
          best = p;
        }
      }
      if (!best) {
        let m = 26;
        for (const p of parts)
          if (!p.glass && p.r < 3.2) {
            tmp.copy(p.c).applyMatrix4(p.mesh.matrixWorld).project(cam);
            const d = Math.hypot((tmp.x * 0.5 + 0.5) * vw - x, (0.5 - tmp.y * 0.5) * vh - y);
            if (d < m) {
              m = d;
              best = p;
            }
          }
      }
      return best;
    };
  w.hit = hit;
  w.choose = pick;
  w.boom = boom;
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 };
    w.drag.on = { x: e.clientX, y: e.clientY };
    w.drag.vx = w.drag.vy = 0;
    canvas.classList.add('grabbing');
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  let hov = 0;
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') w.mouse = [(e.clientX / vw) * 2 - 1, (e.clientY / vh) * 2 - 1];
      const D = w.drag;
      if (D.on) {
        const dx = (e.clientX - D.on.x) / vh,
          dy = (e.clientY - D.on.y) / vh;
        down.far += Math.abs(dx) + Math.abs(dy);
        D.on = { x: e.clientX, y: e.clientY };
        D.x += dx * 1.5;
        D.vx = mix(D.vx, dx * 60, 0.3);
        if (e.pointerType === 'mouse') {
          if (w.pick) {
            D.y += dy * 1.4;
          } else scrollBy({ top: dy * vh * 2.2, behavior: 'instant' });
        }
        if (still) requestAnimationFrame(draw);
      } else if (e.target === canvas && e.pointerType === 'mouse' && !soft && performance.now() - hov > 90) {
        hov = performance.now();
        canvas.classList.toggle('over', !!hit(e.clientX, e.clientY));
      }
    },
    { passive: true },
  );
  const free = (e) => {
    if (down && e.type === 'pointerup' && down.far < 0.02 && performance.now() - down.t < 700) {
      const p = hit(down.x, down.y);
      if (p && p !== w.pick) pick(p);
      else shut();
    }
    down = null;
    w.drag.on = null;
    canvas.classList.remove('grabbing');
  };
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, free);
  /* ticking, if asked */
  const ticker = {
      on: false,
      last: 0,
      start() {
        this.a ||= new (window.AudioContext || window.webkitAudioContext)();
        this.a.resume();
        this.on = true;
      },
      click(f, v, len = 0.02) {
        const a = this.a,
          t = a.currentTime,
          n = (this.n ||= (() => {
            const b = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate),
              d = b.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            return b;
          })()),
          s = a.createBufferSource(),
          b = a.createBiquadFilter(),
          g = a.createGain();
        s.buffer = n;
        b.type = 'bandpass';
        b.frequency.value = f;
        b.Q.value = 5;
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + len);
        s.connect(b);
        b.connect(g);
        g.connect(a.destination);
        s.start(t);
        s.stop(t + len + 0.02);
      },
      step(t) {
        if (!this.on) return;
        const b = Math.floor(t * 5);
        if (b !== this.last) {
          this.last = b;
          this.click(b % 2 ? 4200 : 3500, 0.5);
        }
      },
      boom() {
        if (this.on) {
          this.click(90, 6, 0.5);
          this.click(400, 2, 0.3);
        }
      },
    },
    knob = $('[data-tick]');
  if (!still) {
    knob.hidden = false;
    if (matchMedia('(max-width: 52rem)').matches) $('[data-act=dial] .a').append(knob);
    knob.onclick = () => {
      ticker.on ? (ticker.on = false) : ticker.start();
      knob.textContent = ticker.on ? 'Turn off the ticking' : 'Turn on the ticking';
    };
  }

  const draw = () => {
    place();
    look.time = w.t;
    words();
    gl.shadowMap.needsUpdate = true;
    spk.visible = false;
    const fk = w.pick ? 1 - ease(0, 1, w.picked) * 0.7 : 1;
    sweep.update(
      scene,
      cam,
      hidden,
      w.aim,
      P.al * deg,
      P.gh,
      w.R,
      P.gk * fk,
      look.scale > 0.6 ? P.gr * fk : 0,
    );
    drawSparks();
    look.render(scene, cam);
  };
  size();
  measure();
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight) return;
    size();
    measure();
    draw();
  });
  w.run = (n) => {
    for (let i = 0; i < n; i++) advance(0.05);
    draw();
  };
  if (PIN) {
    window.world = w;
    const to = (u) => {
      const i = Math.min(acts.length - 1, Math.floor(u)),
        f = u - i,
        [a, h] = tops[i],
        hold = Math.max(1, h - innerHeight);
      at = f < 0.5 ? [i, f * 2, 0] : [i, 1, (f - 0.5) * 2];
      w.u = u;
      scrollTo({
        top: a + (f < 0.5 ? hold * f * 2 : hold + (h - hold) * (f - 0.5) * 2),
        behavior: 'instant',
      });
    };
    w.to = to;
    window.photograph = (u, n = 20) => {
      to(u);
      w.run(n);
      return [look.tris, look.calls];
    };
    window.photograph(w.u, +(Q.get('warm') || 10));
    document.title += ' ready';
    console.info('parts', parts.length);
    return;
  }
  at = where();
  w.run(4);
  if (still) {
    let q = 0;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(q);
        q = requestAnimationFrame(() => {
          at = where();
          at = [at[2] > 0.5 ? at[0] + 1 : at[0], at[2] > 0 ? (at[2] > 0.5 ? 0 : 1) : at[1], 0];
          draw();
        });
      },
      { passive: true },
    );
    document.title += Q.has('still') ? ' ready' : '';
    return;
  }
  let last = performance.now(),
    slow = 0,
    sm = at;
  const loop = (t) => {
    requestAnimationFrame(loop);
    const raw = Math.max(0, t - last) / 1000;
    last = t;
    if (document.hidden) return;
    const dt = clamp(raw, 0.001, 0.1),
      g = where(),
      a = sm[0] * 2 + sm[1] + sm[2],
      b = g[0] * 2 + g[1] + g[2],
      n = a + (b - a) * (1 - Math.exp(-raw * 9)),
      i = Math.min(acts.length - 1, Math.floor(n / 2)),
      f = n - i * 2;
    sm = [i, Math.min(1, f), Math.max(0, f - 1)];
    at = sm;
    advance(dt);
    draw();
    ticker.step(clock());
    if (raw < 1.5) {
      slow = raw > 1 / 34 ? slow + raw : Math.max(0, slow - raw * 0.5);
      if (slow > 1.4 && look.scale > 0.42) {
        look.scale = Math.max(0.42, look.scale * 0.8);
        sweep.size(vw * dpr * look.scale, vh * dpr * look.scale);
        if (look.scale < 0.7) look.samples = 2;
        slow = -1;
        look.size(vw, vh, dpr);
      }
    }
  };
  requestAnimationFrame(loop);
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
}
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    console.info(
      'The watch would not start, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 1500),
    );
    if (PIN) document.title += ' ready';
    root.classList.remove('lit');
    document.querySelectorAll('.hold').forEach((h) => h.replaceWith(...h.childNodes));
  }
};
go();
