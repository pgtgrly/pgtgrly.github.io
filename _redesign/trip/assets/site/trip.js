// A sunlit room that slowly stops behaving. Scrolling is how far in you are; what you look at gets stranger, and calms when you look away.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { furnish, face } from './room.js';
import { bounce, HW, HT, ZB, ZF, SUN } from './light.js';
import { U, skin, speckle, BEHIND } from './skin.js';
import { trails } from './trail.js';
import { noises } from './sound.js';

const root = document.documentElement,
  q = new URLSearchParams(location.search),
  slow = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still'),
  pin = q.has('u') ? +q.get('u') : null,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  KEEP = 'trip-calm';
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'),
      ok =
        gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!ok;
  } catch {
    return false;
  }
};
const plain = (e) => {
  if (e) console.error(e);
  root.classList.remove('js', 'lit');
  if (pin != null) document.title += ' ready';
};
const sized = () =>
  new Promise((go) => {
    const f = () => {
      if (innerWidth && innerHeight) {
        removeEventListener('resize', f);
        go();
      }
    };
    addEventListener('resize', f);
    f();
  });
if (able()) {
  await sized();
  try {
    start();
  } catch (e) {
    plain(e);
  }
} else plain();

function start() {
  const canvas = document.querySelector('.stage'),
    $ = (s) => document.querySelector(s),
    acts = [...document.querySelectorAll('.act')],
    leaves = acts.map((a) => a.querySelector('.leaf')),
    LAST = acts.length - 1;
  const look = new Look(canvas, { still: still || pin != null }),
    tr = trails(look),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(40, 1, 0.05, 40),
    sunCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 14);
  const gl = look.r.getContext(),
    card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
    ),
    phone = Math.min(innerWidth, innerHeight) < 560;
  look.samples = soft ? 0 : 4;
  let quality = pin != null || still ? 1 : soft ? 0.42 : 1;
  Object.assign(look.lens, {
    exposure: 1.85,
    blur: 0.045,
    grain: 0.012,
    warm: 0.2,
    vignette: 0.75,
    glow: 0.8,
    sat: 1.06,
    ao: [0.42, 1.15, 12],
    low: [0.97, 0.99, 1.03],
    high: [1.02, 1, 0.97],
  });
  /* build */
  let tall = null,
    B,
    meshes = [],
    mis = {},
    real = {},
    tris = 0;
  const dark = [],
    sunT = new T.WebGLRenderTarget(phone ? 1024 : 2048, phone ? 1024 : 2048, {
      depthBuffer: true,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
    });
  sunT.depthTexture = new T.DepthTexture(sunT.width, sunT.height, T.UnsignedIntType);
  sunT.depthTexture.compareFunction = 515;
  sunT.depthTexture.minFilter = sunT.depthTexture.magFilter = T.LinearFilter;
  U.uSunT.value = sunT.depthTexture;
  U.uNz.value = speckle();
  U.uFaceT.value = face(phone ? 112 : 160);
  const behind = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { ...U, uAsp: { value: 1.6 } },
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.99999,1.);}',
      fragmentShader: BEHIND,
      depthWrite: false,
      depthTest: false,
    }),
  );
  behind.frustumCulled = false;
  behind.renderOrder = -10;
  const TINT = {
    tile0: [0.8, 0.46, 0.07],
    tile1: [0.88, 0.84, 0.74],
    tile2: [0.8, 0.46, 0.07],
    tile3: [0.88, 0.84, 0.74],
    tile4: [0.8, 0.46, 0.07],
  };
  function build() {
    tall = innerWidth / innerHeight < 0.9;
    for (const m of meshes) {
      scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
      m.lit.dark.dispose();
    }
    meshes = [];
    mis = {};
    real = {};
    for (const k of ['uField', 'uLetters', 'uR', 'uG', 'uB']) U[k].value?.dispose();
    B = furnish(tall);
    const P = B.plan;
    scene.add(behind);
    const add = (name, g, mat, own) => {
      const m = new T.Mesh(g, skin(mat, { mis: (mis[name] ||= new T.Matrix4()), tint: TINT[name], own }));
      m.lit = m.material;
      m.frustumCulled = false;
      m.name = name;
      m.casts = mat !== 'out' && mat !== 'tea';
      scene.add(m);
      meshes.push(m);
      (real[name] ||= []).push(m);
      return m;
    };
    for (const [name, t] of Object.entries(B.things))
      for (const mat in t) if (mat !== 'solo') add(name, t[mat], mat, 1);
    {
      const n = B.leaves.length,
        g = B.leaf,
        a = new Float32Array(n * 4),
        im = new T.InstancedMesh(g, skin('leaf'), n),
        M = new T.Matrix4(),
        X = V(),
        Y = V(),
        Z = V();
      B.leaves.forEach((l, i) => {
        Z.copy(l.d).normalize();
        X.crossVectors(l.up, Z).normalize();
        Y.crossVectors(Z, X);
        M.makeBasis(X.multiplyScalar(l.s), Y.multiplyScalar(l.s), Z.clone().multiplyScalar(l.s)).setPosition(
          l.p,
        );
        im.setMatrixAt(i, M);
        a.set([l.birth, l.seed, l.s, 0], i * 4);
      });
      g.setAttribute('aLeaf', new T.InstancedBufferAttribute(a, 4));
      im.lit = im.material;
      im.frustumCulled = false;
      im.casts = true;
      im.name = 'leaves';
      scene.add(im);
      meshes.push(im);
    }
    U.uField.value = B.field;
    U.uLetters.value = B.letters;
    [U.uR.value, U.uG.value, U.uB.value] = bounce(B.boxes, 112);
    U.uRug.value.set(...P.rug);
    U.uPic.value.set(...P.picture);
    U.uYaw.value = P.chair[2];
    const [tx, tz] = P.table,
      [cx, cz, yaw] = P.chair,
      at = (x, z) =>
        V(cx + Math.cos(yaw) * x + Math.sin(yaw) * z, cz - Math.sin(yaw) * x + Math.cos(yaw) * z, 0.035);
    [0, 1, 2].forEach((i) => {
      const a = (i / 3) * TAU + 0.5;
      U.uObs.value[i].set(tx + Math.cos(a) * 0.37, tz + Math.sin(a) * 0.37, 0.045);
    });
    U.uObs.value[3].copy(at(-0.34, 0.34));
    U.uObs.value[4].copy(at(0.34, 0.34));
    U.uObs.value[5].set(P.pot[0], P.pot[1], 0.13);
    setWord();
    dirty = true;
  }
  /* the shadows, drawn from the sun; only again when something that casts one has changed */
  let dirty = true;
  function shade() {
    dirty = false;
    const c = V(0, 1.3, 0.3),
      d = V(...SUN);
    sunCam.position.copy(c).addScaledVector(d, -6);
    sunCam.lookAt(c);
    sunCam.updateMatrixWorld();
    const inv = sunCam.matrixWorldInverse,
      lo = V(9, 9, 9),
      hi = V(-9, -9, -9),
      p = V();
    for (const x of [-HW - 0.2, HW])
      for (const y of [0, HT])
        for (const z of [ZB, 1.9]) {
          p.set(x, y, z).applyMatrix4(inv);
          lo.min(p);
          hi.max(p);
        }
    sunCam.left = lo.x;
    sunCam.right = hi.x;
    sunCam.bottom = lo.y;
    sunCam.top = hi.y;
    sunCam.updateProjectionMatrix();
    U.uSunM.value.multiplyMatrices(sunCam.projectionMatrix, inv);
    const was = meshes.map((m) => m.visible);
    for (const m of meshes) {
      m.material = m.lit.dark;
      if (!m.casts) m.visible = false;
    }
    behind.visible = false;
    look.r.setRenderTarget(sunT);
    look.r.clear();
    look.r.render(scene, sunCam);
    look.r.setRenderTarget(null);
    meshes.forEach((m, i) => {
      m.material = m.lit;
      m.visible = was[i];
    });
    behind.visible = true;
  }

  const M0 = new T.Matrix4();
  /* the word on the shelf: CAT and a lamp, or CATER and a penguin */
  let word = 0,
    wk = 0;
  const show = (n, on) => {
      for (const m of real[n] || []) m.visible = on;
    },
    place = (n, x, y, z, ry = 0, s = 1, rz = 0) => {
      for (const m of real[n] || []) {
        m.position.set(x, y, z);
        m.rotation.set(0, ry, rz);
        m.scale.setScalar(s);
        m.updateMatrixWorld();
      }
    };
  function setWord() {
    const P = B.plan;
    for (let i = 0; i < 5; i++) {
      const [x, y, z, r] = P.tileAt(i);
      place('tile' + i, x, y, z, r);
      show('tile' + i, i < 3 || wk > 0.02);
      if (i > 2) place('tile' + i, x, y - P.tile * 0.5 * (1 - wk), z, r, Math.max(0.01, wk));
    }
    show('lamp', wk < 0.98);
    show('fizz', wk > 0.02);
    place('fizz', P.lampAt[0], P.shelf, P.lampAt[2] + 0.02, -0.12, Math.max(0.01, wk));
    mis.lamp
      .copy(M0.makeTranslation(P.lampAt[0], P.shelf, P.lampAt[2]))
      .multiply(M0.makeScale(1 - wk * 0.99, 1 - wk * 0.99, 1 - wk * 0.99))
      .multiply(M0.makeTranslation(-P.lampAt[0], -P.shelf, -P.lampAt[2]));
    U.uLit.value = 1 - wk;
    U.uLamp.value.set(...P.lampAt, 1);
    const b = !bang || bang.t < 1.1 || bang.t > 6.6;
    show('bomb', b);
    show('star', b);
    place('star', ...P.spark);
    for (const [n, k] of [
      ['hour', 0],
      ['min', 1],
      ['sec', 2],
    ])
      place(n, ...P.clock);
    dirty = true;
  }

  /* how the room is at each stop. s: how strange. The rest is which parts of it give way */
  const Z0 = {
    s: 0.05,
    ink: 0,
    breath: 0.01,
    swim: 0,
    twist: 0,
    long: 0,
    curl: 0,
    round: 0,
    climb: 0,
    grow: 0,
    pour: 0,
    lace: 0,
    trail: 0,
    puff: 0.15,
    sea: 0,
    end: 0,
    warm: 1,
    big: 0,
    up: 0,
  };
  const STATE = [
    Z0,
    {
      ...Z0,
      s: 0.5,
      ink: 0.35,
      breath: 0.055,
      swim: 0.018,
      climb: 0.78,
      grow: 0.42,
      pour: 0.45,
      trail: 0.55,
      puff: 1,
    },
    {
      ...Z0,
      s: 0.56,
      ink: 0.5,
      breath: 0.05,
      swim: 0.02,
      climb: 0.85,
      grow: 0.6,
      pour: 0.8,
      trail: 0.6,
      puff: 1,
      sea: 0.0,
    },
    {
      ...Z0,
      s: 0.5,
      ink: 0.45,
      breath: 0.045,
      swim: 0.015,
      climb: 0.8,
      grow: 0.7,
      pour: 0.9,
      trail: 0.5,
      puff: 0.8,
    },
    {
      ...Z0,
      s: 1,
      ink: 1,
      breath: 0.09,
      swim: 0.04,
      twist: 0.035,
      long: 0.42,
      curl: 0.3,
      climb: 1,
      grow: 1,
      pour: 1,
      lace: 0.8,
      trail: 0.9,
      puff: 1.2,
      big: 1,
    },
    { ...Z0, s: 0.07, breath: 0.012, grow: 0.34, puff: 0.3, sea: 1, end: 1, up: 1 },
  ];
  // six inks for each stop, picked so that they shout in colour and stay close in brightness
  const INKS = [
    ['#8c9468', '#a89a4e', '#7f9a86', '#b98a4a', '#94a06a', '#a98f6a'],
    ['#d9722a', '#8f9b3c', '#2f9a8a', '#e08f2c', '#5f9e6a', '#d86a4c'],
    ['#e0647e', '#c98f2e', '#3f9c98', '#e8803a', '#7f9f4a', '#d9609a'],
    ['#4f9fc4', '#e08a34', '#6aa06a', '#e2704e', '#3f9fa8', '#d99a3c'],
    ['#ea5a7c', '#ee8a28', '#2aa39c', '#d86ab0', '#93a636', '#f0704a'],
    ['#93a06c', '#c08a52', '#7c9c94', '#c0846a', '#a0a05e', '#8a98a0'],
  ].map((L) =>
    L.map((h) => {
      const c = new T.Color(h);
      return V(c.r, c.g, c.b);
    }),
  );
  const NOW = { ...Z0 };
  let u = 0,
    time = 0,
    calm =
      slow ||
      (() => {
        try {
          return localStorage.getItem(KEEP) === '1';
        } catch {
          return false;
        }
      })(),
    calmK = calm ? 1 : 0,
    stay = 0,
    live = !still && !slow;
  function mood() {
    const i = Math.min(LAST, Math.floor(u)),
      j = Math.min(LAST, i + 1),
      f = u - i;
    for (const k in Z0) NOW[k] = mix(STATE[i][k], STATE[j][k], smooth(0.12, 0.92, f));
    if (i === 4) {
      const d = Math.sin(Math.PI * smooth(0.04, 0.96, f));
      const m = smooth(0.42, 0.98, f);
      for (const k in Z0) NOW[k] = mix(STATE[4][k], STATE[5][k], m);
      NOW.round = d;
      NOW.twist += 0.16 * d;
      NOW.long += 1.1 * d;
      NOW.curl *= 1 - smooth(0, 0.4, f);
      NOW.lace = Math.max(NOW.lace, 0.8 * d);
      NOW.up = smooth(0.6, 0.9, f);
      NOW.end = smooth(0.5, 0.8, f);
      NOW.sea = smooth(0.55, 0.85, f);
    }
    const g = 1 - calmK;
    stay = u < 0.5 ? stay : 0;
    NOW.s = (NOW.s + (1 - NOW.end) * smooth(4, 45, stay) * 0.16) * mix(1, 0.16, calmK);
    for (const k of [
      'ink',
      'twist',
      'long',
      'curl',
      'round',
      'lace',
      'trail',
      'swim',
      'climb',
      'pour',
      'big',
      'puff',
    ])
      NOW[k] *= g;
    NOW.breath = mix(NOW.breath, 0.012, calmK);
    NOW.grow *= mix(1, 0.55, calmK);
    U.uS.value = NOW.s;
    U.uInk.value = NOW.ink;
    U.uBreath.value = NOW.breath;
    U.uSwim.value = NOW.swim;
    U.uTwist.value = NOW.twist * (0.75 + 0.25 * Math.sin(time * 0.23));
    U.uLong.value = NOW.long;
    U.uCurl.value = NOW.curl;
    U.uRound.value = NOW.round;
    U.uClimb.value = NOW.climb;
    if (Math.abs(U.uGrow.value - NOW.grow) > 0.012 || (NOW.grow === 0 && U.uGrow.value > 0)) {
      U.uGrow.value = NOW.grow;
      dirty = true;
    }
    U.uPour.value = NOW.pour;
    U.uLace.value = NOW.lace;
    U.uPuff.value = NOW.puff;
    U.uSea.value = NOW.sea;
    U.uEnd.value = NOW.end;
    tr.u.uGain.value = still ? 0 : NOW.trail;
    const a = INKS[i],
      b = INKS[j],
      e = smooth(0.2, 0.8, f);
    for (let k = 0; k < 6; k++) U.uPal.value[k].copy(a[k]).lerp(b[k], e);
  }

  /* where the camera stands. sx, sy slide the picture sideways or up, to leave the words their place */
  const VIEW = [
    {
      d: [[0.04, 1.42, 3.15], [0.02, 1.32, -2.4], 41.5, 0, 0.045],
      p: [[0.02, 1.46, 3.0], [0.02, 1.46, -2.4], 47, 0, 0.13],
    },
    {
      d: [[-0.35, 1.5, 1.75], [0.62, 0.52, -1.0], 48, 0.2, 0],
      p: [[-0.1, 1.65, 1.7], [0.3, 0.5, -0.9], 54, 0, 0.22],
    },
    {
      d: [[0.62, 1.45, 0.3], [-2.3, 1.28, -1.12], 47, -0.42, 0],
      p: [[0.3, 1.5, 0.05], [-2.3, 1.52, -0.88], 74, 0, 0.2],
    },
    {
      d: [[-0.3, 1.22, 1.2], [-0.02, 0.74, -2.3], 40, 0.385, 0],
      p: [[-0.1, 1.12, 1.95], [-0.13, 0.56, -2.3], 45, 0, 0.21],
    },
    { d: [[0.0, 1.3, 2.75], [0, 2.1, -2.4], 62, -0.3, 0], p: [[0, 1.34, 2.75], [0, 2.1, -2.4], 66, 0, 0.16] },
    {
      d: [[0.04, 1.42, 3.15], [0.02, 1.32, -2.4], 41.5, 0, 0.045],
      p: [[0.02, 1.46, 3.0], [0.02, 1.46, -2.4], 47, 0, 0.13],
    },
  ];
  const P0 = V(),
    P1 = V(),
    L0 = V(),
    L1 = V();
  let W = 0,
    H = 0,
    tops = [],
    lean = [0, 0];
  function aim() {
    const i = Math.min(LAST, Math.floor(u)),
      j = Math.min(LAST, i + 1),
      e = smooth(0.06, 0.94, u - i),
      k = tall ? 'p' : 'd',
      a = VIEW[i][k],
      b = VIEW[j][k],
      n = (x, y) => mix(x, y, e);
    P0.set(...a[0]).lerp(P1.set(...b[0]), e);
    L0.set(...a[1]).lerp(L1.set(...b[1]), e);
    const wide = W / H;
    let fov = n(a[2], b[2]);
    if (!tall && wide < 1.55)
      fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 1.55) / wide) * 180) / Math.PI;
    if (tall && wide < 0.46)
      fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 0.46) / wide) * 180) / Math.PI;
    P0.x += lean[0] * 0.1;
    P0.y += lean[1] * 0.05;
    if (i === 4) P0.z -= 1.2 * Math.sin(Math.PI * smooth(0, 1, u - 4)) * (1 - calmK);
    if (bang && calmK < 0.5) {
      const k = smooth(0.9, 2.4, bang.t) * (1 - smooth(4.6, 6.5, bang.t));
      P0.lerp(P1.set(tall ? 0.1 : 0.28, 1.75, tall ? 5.2 : 3.75), k);
      L0.lerp(P1.set(tall ? 0.1 : 0.28, 1.42, -0.85), k);
    }
    cam.fov = fov;
    cam.aspect = wide;
    cam.position.copy(P0);
    cam.up.set(0, 1, 0);
    cam.lookAt(L0);
    const sx = n(a[3], b[3]) * W * 0.5,
      sy = n(a[4], b[4]) * H;
    cam.setViewOffset(W, H, -sx, sy, W, H);
    cam.updateMatrixWorld();
    U.uEye.value.copy(cam.position);
    look.lens.focus = P0.distanceTo(L0);
  }

  /* what someone looks at */
  const hot = U.uHot.value,
    eye = { on: false, t: -99, p: V(), x: 0.5, y: 0.5, name: '' };
  const RAY = V(),
    N3 = V();
  function seen(cx, cy) {
    N3.set((cx / W) * 2 - 1, 1 - (cy / H) * 2, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize();
    const o = cam.position,
      d = N3;
    let t = 1e9,
      name = 'wall';
    const pl = [
      [(d.x > 0 ? HW : -HW) - o.x, d.x],
      [(d.y > 0 ? HT : 0) - o.y, d.y],
      [(d.z > 0 ? ZF : ZB) - o.z, d.z],
    ];
    pl.forEach(([a, b], i) => {
      const k = a / (b || 1e-6);
      if (k > 0 && k < t) {
        t = k;
        name = i === 1 ? (d.y > 0 ? 'ceiling' : 'floor') : i === 0 && d.x > 0 ? 'right' : 'wall';
      }
    });
    for (const b of B.boxes) {
      let t0 = 0,
        t1 = t;
      for (let k = 0; k < 3; k++) {
        const v = d.getComponent(k) || 1e-6,
          p = o.getComponent(k);
        let a = (b.min[k] - p) / v,
          c = (b.max[k] - p) / v;
        if (a > c) [a, c] = [c, a];
        t0 = Math.max(t0, a);
        t1 = Math.min(t1, c);
      }
      if (t0 < t1 && t0 > 0.01) {
        t = t0;
        name = b.name;
      }
    }
    RAY.copy(o).addScaledVector(d, t);
    if (
      name === 'right' &&
      Math.abs(HW + RAY.z - ZB - B.plan.picture[0]) < 0.5 &&
      Math.abs(RAY.y - B.plan.picture[1]) < 0.36
    )
      name = 'picture';
    return name;
  }
  let slot = 0;
  function gaze(dt) {
    const looking = eye.on || time - eye.t < 2.6;
    let p = eye.p,
      want = looking ? 1 : 0,
      r = 1.6;
    if (!looking && live && !calm) {
      p = P1.set(Math.sin(time * 0.11) * 1.5, 1.5 + 0.8 * Math.sin(time * 0.17 + 1), ZB + 0.02);
      want = 0.42 * smooth(3, 9, time);
      r = 3;
    }
    if (hot[slot].w > 0.02 && hot[slot].distanceTo4(p) > 0.7) {
      let b = 0;
      for (let i = 1; i < 4; i++) if (hot[i].w < hot[b].w) b = i;
      slot = b;
      hot[slot].x = p.x;
      hot[slot].y = p.y;
      hot[slot].z = p.z;
      if (hot[slot].w > 0.3) hot[slot].w = 0.3;
    } else {
      const k = 1 - Math.exp(-dt * 5),
        h = hot[slot];
      if (h.w < 0.02) {
        h.x = p.x;
        h.y = p.y;
        h.z = p.z;
      }
      h.x = mix(h.x, p.x, k);
      h.y = mix(h.y, p.y, k);
      h.z = mix(h.z, p.z, k);
    }
    for (let i = 0; i < 4; i++) {
      const to = i === slot ? want * mix(0.85, 0.1, calmK) * (NOW.end ? 0.8 : 1) : 0;
      hot[i].w += (to - hot[i].w) * (1 - Math.exp(-dt / (to > hot[i].w ? r : 1.9)));
    }
    tr.u.uAt.value.x += (eye.x - tr.u.uAt.value.x) * (1 - Math.exp(-dt * 3));
    tr.u.uAt.value.y += (1 - eye.y - tr.u.uAt.value.y) * (1 - Math.exp(-dt * 3));
  }
  T.Vector4.prototype.distanceTo4 = function (p) {
    return Math.hypot(this.x - p.x, this.y - p.y, this.z - p.z);
  };

  /* the faces in the curtains: one for each talk, and one that only listens */
  const talks = [...document.querySelectorAll('.talks li')],
    SPOT = [
      [-2.01, 1.52, 0.34],
      [-0.6, 1.7, 0.4],
      [-0.42, 0.84, 0.34],
      [-2.02, 0.66, 0.27],
    ];
  let says = -1,
    sayT = 0;
  talks.forEach((l, i) => {
    const on = () => {
        says = i;
        sayT = 0;
      },
      off = () => {
        if (says === i) says = -1;
      };
    l.addEventListener('pointerenter', on);
    l.addEventListener('pointerleave', off);
    l.addEventListener('focusin', on);
    l.addEventListener('focusout', off);
  });
  const amt = [0, 0, 0, 0],
    turn = [
      [0, 0],
      [0, 0],
      [0, 0],
      [0, 0],
    ];
  function curtains(dt) {
    sayT += dt;
    const base = smooth(0.9, 1.8, u) * (1 - smooth(3.9, 4.7, u)) * (1 - calmK);
    SPOT.forEach(([z, y, s], i) => {
      let h = 0;
      for (const v of hot) h += v.w * Math.exp(-((v.x + HW) ** 2 + (v.y - y) ** 2 + (v.z - z) ** 2) * 2.2);
      const to = clamp(
        base * (0.8 + 0.12 * Math.sin(time * 0.37 + i * 1.9)) + h * 0.75 + (says === i ? 0.3 : 0),
        0,
        1.1,
      );
      amt[i] = live ? amt[i] + (to - amt[i]) * (1 - Math.exp(-dt * 1.6)) : to;
      U.uFace.value[i].set(z, y + 0.02 * Math.sin(time * 0.5 + i), s, amt[i]);
      const look = eye.on ? eye.p : cam.position,
        dx = clamp((z - look.z) * -0.55 + (says === i ? 0.4 : 0), -0.8, 0.8),
        dy = clamp((look.y - y) * 0.4, -0.5, 0.5),
        k = 1 - Math.exp(-dt * 2.2);
      turn[i][0] += (dx - turn[i][0]) * k;
      turn[i][1] += (dy - turn[i][1]) * k;
      const say =
          says === i
            ? 0.35 + 0.5 * Math.abs(Math.sin(sayT * 5.1) * Math.sin(sayT * 2.3 + 1))
            : i === 3
              ? 0
              : 0.1 + 0.16 * Math.max(0, Math.sin(time * 0.8 + i * 2.1)),
        blink = Math.pow(Math.max(0, Math.sin(time * 0.53 + i * 1.7)), 60);
      U.uTurn.value[i].set(turn[i][0], turn[i][1], say, blink);
    });
  }

  /* the bomb: a fuse, then the room goes round through itself and comes back spelled differently */
  let bang = null;
  const bangB = $('[data-bang]');
  bangB?.addEventListener('click', () => {
    if (bang) return;
    bang = { t: 0 };
    sound.fuse();
    if (!live) {
      bang = { t: 9 };
      swap();
      bang = null;
      draw();
    }
  });
  const swap = () => {
    word = word ? 0 : 1;
    if (!live) wk = word;
    setWord();
    bangB.textContent = word ? 'Light it again' : 'Light the bomb';
  };
  function boom(dt) {
    if (!bang) {
      U.uOut.value = 0;
      return;
    }
    const w = bang.t;
    bang.t += dt;
    const t = bang.t;
    const P = B.plan;
    if (w < 1.1 && t >= 1.1) {
      sound.whoomp();
      show('bomb', false);
      show('star', false);
      dirty = true;
    }
    if (w < 3.3 && t >= 3.3) swap();
    if (w < 6.7 && t >= 6.7) {
      bang = null;
      setWord();
      U.uOut.value = 0;
      return;
    }
    const a = smooth(1.1, 3.0, t),
      b = smooth(4.3, 6.2, t),
      full = calmK > 0.5 ? 0.22 : 1;
    U.uOut.value = full < 1 ? Math.PI * full * Math.sin(Math.PI * smooth(1.1, 5.2, t)) : Math.PI * (a + b);
    U.uHub.value.set(tall ? 0.1 : 0.28, 1.42, -0.85, 1.36);
  }

  /* the small things that move */
  const M1 = new T.Matrix4(),
    about = (m, x, y, z, s, dy = 0, r = 0, dx = 0, dz = 0) => {
      m.makeTranslation(-x, -y, -z);
      M1.makeScale(s, s, s);
      m.premultiply(M1);
      if (r) {
        M1.makeRotationZ(r);
        m.premultiply(M1);
      }
      M1.makeTranslation(x + dx, y + dy, z + dz);
      m.premultiply(M1);
    };
  let cupBig = 0,
    spin = 0,
    clockAt = 34680;
  function things(dt) {
    const P = B.plan,
      [tx, tz] = P.table,
      [cx, cz] = P.chair;
    cupBig +=
      ((eye.name === 'cup' && (eye.on || time - eye.t < 2.6) && !calm ? 1 : 0) - cupBig) *
      (1 - Math.exp(-dt * 1.1));
    const big = 1 + 1.6 * cupBig + 2.4 * NOW.big;
    about(mis.cup, tx + 0.24, 0.43, tz + 0.1, big);
    const up = NOW.up;
    if (up > 0) {
      {
        const to = tall ? [0.8, P.shelf, ZB + 0.13] : [HW, 0.8, -0.62];
        mis.chair.makeTranslation(-cx, 0, -cz);
        if (tall) {
          const s = mix(1, 0.15, up);
          mis.chair.premultiply(M1.makeScale(s, s, s));
        } else mis.chair.premultiply(M1.makeRotationZ((Math.PI / 2) * up));
        mis.chair.premultiply(M1.makeTranslation(mix(cx, to[0], up), mix(0, to[1], up), mix(cz, to[2], up)));
      }
    } else about(mis.chair, cx, 0, cz, 1 - 0.25 * NOW.big, 0.0);
    clockAt += dt * (NOW.end > 0.5 ? -1 : 1 + 90 * NOW.s * NOW.s);
    const h = clockAt / 3600;
    for (const [n, a] of [
      ['hour', h / 12],
      ['min', h],
      ['sec', Math.floor(clockAt) / 60],
    ])
      for (const m of real[n]) {
        m.rotation.z = -a * TAU;
        m.updateMatrixWorld();
      }
    const f = bang ? smooth(0, 1.1, bang.t) : 0;
    if (real.star) {
      const s = B.plan.spark,
        k = 1 + 0.25 * Math.sin(time * 3.1) + 1.2 * f;
      place('star', s[0] - f * 0.1, s[1] - f * 0.07, s[2], 0, k, time * 0.5);
    }
    if (wk !== word) {
      wk =
        Math.abs(word - wk) < 0.01
          ? word
          : wk + Math.sign(word - wk) * Math.min(Math.abs(word - wk), dt * 1.5);
      setWord();
    }
    if (word)
      place(
        'fizz',
        P.lampAt[0],
        P.shelf + 0.012 * Math.abs(Math.sin(time * 2.2)) * (live ? 1 : 0),
        P.lampAt[2] + 0.02,
        -0.12 + 0.35 * Math.sin(time * 0.7) * (live ? 1 : 0),
        Math.max(0.01, smooth(0, 1, wk)),
      );
  }

  /* sound, and the colour it makes on the wall */
  const sound = noises($('[data-sound]'), (n) => {
    const P = B.plan,
      r = U.uRing.value,
      i = ring++ % 6;
    r[i].set(P.radio, P.shelf + 0.1, time, n % 6);
  });
  let ring = 0;

  /* where the reader is */
  let pinned = pin || 0;
  const where = () => {
    if (pin != null) return pinned;
    const y = scrollY;
    let i = 0;
    while (i < LAST && y >= tops[i + 1] - 1) i++;
    if (i >= LAST) return LAST;
    return i + smooth(0.3, 1, (y - tops[i]) / (tops[i + 1] - tops[i]));
  };
  function fit() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    if (innerWidth / innerHeight < 0.9 !== tall) build();
    look.scale = quality;
    look.size(W, H, Math.min(devicePixelRatio, phone ? 1.75 : 1.6, Math.sqrt(2.7e6 / (W * H))));
    tr.size();
    behind.material.uniforms.uAsp.value = W / H;
    tops = acts.map((a) => a.offsetTop);
    tops[LAST] = Math.min(tops[LAST], root.scrollHeight - innerHeight);
  }
  function words(at) {
    const i = Math.round(at),
      d = Math.abs(at - i);
    leaves.forEach((l, k) => {
      const o = k === i ? 1 - smooth(0.2, 0.34, d) : 0;
      l.classList.toggle('on', o > 0.02);
      l.style.opacity = o.toFixed(3);
    });
  }
  let since = 0,
    wasU = null,
    rush = 0;
  function draw() {
    const dt = Math.max(since, 0.001);
    tr.u.uDt.value = dt;
    since = 0;
    {
      const v = wasU == null ? 0 : Math.abs(u - wasU) / dt,
        to = Math.max(
          0.8 * smooth(0.01, 0.16, v),
          bang ? 0.85 * smooth(1.0, 1.3, bang.t) * (1 - smooth(5.6, 6.5, bang.t)) : 0,
        );
      rush = live ? (to > rush ? mix(rush, to, 1 - Math.exp(-dt * 12)) : Math.max(to, rush - dt * 0.5)) : 0;
      wasU = u;
      tr.k.uStick.value = rush;
    }
    if (!live) tr.clear();
    mood();
    aim();
    if (dirty) shade();
    U.uT.value = time;
    look.time = time;
    look.render(scene, cam);
  }
  function tick(dt, shown = true) {
    time += dt;
    stay += dt;
    const go = where();
    if (pin != null || !live) u = go;
    else {
      if (Math.abs(go - u) > 1.35) {
        u = go - Math.sign(go - u) * 0.6;
        tr.g.uEase.value = 1;
      }
      const m = clamp(Math.abs(go - u) * 0.8, 0.3, 0.42) * dt;
      u += clamp((go - u) * (1 - Math.exp(-dt * 6)), -m, m);
      if (Math.abs(go - u) < 0.0008) u = go;
    }
    calmK += ((calm ? 1 : 0) - calmK) * (live ? 1 - Math.exp(-dt * 1.5) : 1);
    if (Math.abs(calmK - (calm ? 1 : 0)) < 0.002) calmK = calm ? 1 : 0;
    U.uFlow.value += dt * mix(0.02, 0.2, smooth(0, 1, NOW.s));
    U.uRun.value += dt * 0.3 * smooth(0.08, 0.9, NOW.s);
    since += dt;
    tr.g.uEase.value = Math.max(0, tr.g.uEase.value - dt * 0.8);
    tr.u.uBeat.value += dt * 0.42;
    lean[0] += ((eye.x - 0.5) * (eye.on ? 1 : 0) - lean[0]) * (1 - Math.exp(-dt * 2));
    lean[1] += ((0.5 - eye.y) * (eye.on ? 1 : 0) - lean[1]) * (1 - Math.exp(-dt * 2));
    mood();
    aim();
    gaze(dt);
    curtains(dt);
    boom(dt);
    things(dt);
    words(go);
    sound.at(NOW.s, u, calmK);
    if (shown) draw();
  }

  /* hands */
  const point = (e, on) => {
    eye.x = e.clientX / W;
    eye.y = e.clientY / H;
    eye.on = on;
    eye.t = time;
    eye.name = seen(e.clientX, e.clientY);
    eye.p.copy(RAY);
  };
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      point(e, !e.target.closest?.('.leaf.on, .top, .knobs'));
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    eye.on = false;
  });
  canvas.addEventListener('click', (e) => {
    point(e, eye.on);
    poke(eye.name);
  });
  function poke(name) {
    const p = RAY;
    sound.touch(name);
    const r = U.uRing.value,
      X =
        Math.abs(p.z - ZB) < 0.3
          ? [p.x, p.y]
          : p.x > HW - 0.3
            ? [HW + p.z - ZB, p.y]
            : p.x < -HW + 0.3
              ? [-HW - p.z + ZB, p.y]
              : null;
    if (X && live) r[ring++ % 6].set(X[0], X[1], time, ring % 6);
    if (name === 'bomb') bangB.click();
    if (!live) draw();
  }
  const calmB = $('[data-calm]'),
    calmed = () => {
      calmB.setAttribute('aria-pressed', calm);
      calmB.textContent = calm ? 'Let it go' : 'Calm it down';
    };
  calmed();
  calmB.addEventListener('click', () => {
    calm = !calm;
    calmed();
    try {
      localStorage.setItem(KEEP, calm ? '1' : '0');
    } catch {}
    if (slow) {
      live = !calm;
      if (live) {
        last = performance.now();
        requestAnimationFrame(frame);
      } else {
        calmK = 1;
        draw();
      }
    }
  });
  addEventListener('focusin', (e) => {
    const l = e.target.closest?.('.leaf');
    if (!l || pin != null) return;
    const i = leaves.indexOf(l);
    if (i >= 0 && Math.abs(where() - i) > 0.02) scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: 'instant' });
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    const i = acts.findIndex((s) => '#' + s.id === a.getAttribute('href'));
    if (i < 0) return;
    e.preventDefault();
    scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: 'instant' });
    if (a.classList.contains('skip')) {
      const f = leaves[i];
      f.tabIndex = -1;
      f.focus({ preventScroll: true });
    }
  });

  let last = 0,
    lag = 0,
    good = 0;
  function frame(now) {
    if (!live) return;
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (document.hidden) {
      requestAnimationFrame(frame);
      return;
    }
    let left = Math.min(raw, 0.25);
    while (left > 0.05) {
      tick(0.05, false);
      left -= 0.05;
    }
    tick(Math.max(left, 0.001));
    if (raw < 1.5) {
      if (raw > 0.03) {
        lag++;
        good = 0;
      } else {
        good++;
        lag = Math.max(0, lag - 0.5);
      }
      if (lag > 14 && quality > (soft ? 0.3 : 0.5)) {
        quality = Math.max(soft ? 0.3 : 0.5, quality * 0.84);
        lag = 0;
        fit();
      } else if (good > 600 && quality < 1 && !soft) {
        quality = Math.min(1, quality * 1.12);
        good = 0;
        fit();
      }
    }
    requestAnimationFrame(frame);
  }
  build();
  fit();
  u = where();
  addEventListener('resize', () => {
    fit();
    if (!live) tick(0.001);
  });
  addEventListener(
    'scroll',
    () => {
      if (!live && pin == null) requestAnimationFrame(() => tick(0.001));
    },
    { passive: true },
  );
  root.classList.add('lit');
  if (slow) root.classList.add('slow');
  if (pin == null) {
    tick(0.016);
    if (live) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
    return;
  }
  const run = (n) => {
    for (let i = 0; i < n; i++) tick(0.05, i === n - 1);
    return [look.tris, look.calls];
  };
  window.world = {
    run,
    tick,
    tr,
    U,
    NOW,
    eye,
    seen,
    poke,
    look,
    meshes,
    VIEW,
    STATE,
    get B() {
      return B;
    },
    go(v) {
      pinned = v;
    },
    resize() {
      look.size(W, H, 1);
      tr.size();
    },
    look_at(x, y) {
      point({ clientX: x * W, clientY: y * H }, true);
    },
    set(k, v) {
      ({
        calm: () => {
          calm = v;
          calmK = v ? 1 : 0;
        },
        word: () => {
          if (word !== v) swap();
        },
        says: () => {
          says = v;
        },
      })[k]();
    },
    bang() {
      bangB.click();
    },
  };
  window.photograph = (at, n = 20) => {
    pinned = u = at;
    const i = Math.min(LAST, Math.round(at));
    scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: 'instant' });
    tr.clear();
    return run(n);
  };
  document.fonts?.ready.then(() => {
    fit();
    photograph(pinned, +(q.get('warm') || 40));
    setTimeout(() => {
      document.title += ' ready';
    }, 60);
  });
}
