// A table of zoetropes. The page samples each disc only when its strobe flashes and holds that picture until the next flash, so what you see
// is worked out, not animated: the plaster never changes, only the disc turns. (Nothing on the page flickers; the light level stays the same.)
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { V, paint, painted, mesh, can, ball, at, join } from './kit/geo.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { DISCS, RC, RT, HIGH, platter, rimTexture, table } from './discs.js';

const root = document.documentElement,
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still') || calm,
  pin = q.has('u') ? +q.get('u') : null,
  canvas = document.querySelector('.stage'),
  $ = (s) => document.querySelector(s);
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
const plain = (why) => {
  root.classList.remove('js', 'lit');
  if (why) console.info('The table could not be built here, so the page is showing its words alone.', why);
};
if (able()) {
  await sized();
  try {
    start();
  } catch (e) {
    plain(e);
  }
} else plain();

function start() {
  const ND = DISCS.length,
    SEC = TAU / ND,
    phone = Math.min(innerWidth, innerHeight) < 560,
    fine = phone ? 1.35 : 1,
    look = new Look(canvas, { still }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(26, 1, 0.5, 400),
    tab = new T.Group();
  scene.add(tab);
  const gl = look.r.getContext(),
    card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  if (soft && !still && pin == null) look.scale = 0.42;
  look.samples = soft && !still ? 0 : phone ? 2 : 4;
  canvas.addEventListener('webglcontextlost', () => canvas.classList.add('wait'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  /* what the eye keeps: each picture is laid over a little of the ones before it, so a disc at the wrong speed really smears */
  const S = () => ({ value: null }),
    mAcc = look.mat(
      'uniform sampler2D tN,tO;uniform float uA;void main(){gl_FragColor=mix(texture2D(tO,vUv),texture2D(tN,vUv),uA);}',
      { tN: S(), tO: S(), uA: { value: 1 } },
    ),
    mShow = look.mat('uniform sampler2D tN;void main(){gl_FragColor=vec4(texture2D(tN,vUv).rgb,1.);}', {
      tN: S(),
    }),
    blit = look.blit.bind(look);
  let cur,
    eye = [],
    ei = 0,
    keep = 1;
  look.blit = (m, to) => blit(m, m === look.mFinal && !to ? cur : to);
  const draw = () => {
    if (!eye[0]) return;
    look.render(scene, cam);
    mAcc.uniforms.tN.value = cur.texture;
    mAcc.uniforms.tO.value = eye[ei].texture;
    mAcc.uniforms.uA.value = keep;
    blit(mAcc, eye[1 - ei]);
    ei = 1 - ei;
    mShow.uniforms.tN.value = eye[ei].texture;
    blit(mShow, null);
  };

  /* the studio: a sweep of coloured paper, a big soft box high on the left, a strip light on the right, a kicker behind */
  const B = { value: new T.Color('#ffc21f') },
    paper = new T.Mesh(
      new T.SphereGeometry(60, 32, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { uC: B, uAt: { value: new T.Vector2(0.5, 0.62) }, uPx: look.px },
        vertexShader: 'void main(){gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}',
        fragmentShader:
          'uniform vec3 uC;uniform vec2 uAt,uPx;void main(){vec2 p=gl_FragCoord.xy*uPx-uAt;float d=length(p*vec2(1.15,1.));gl_FragColor=vec4(uC*mix(2.5,1.35,smoothstep(0.,.95,d)),1.);}',
      }),
    );
  paper.frustumCulled = false;
  paper.renderOrder = -5;
  scene.add(paper);
  {
    const s = new T.Scene(),
      M = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }),
      add = (w, h, c, i, p) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), M(c, i));
        m.position.set(...p);
        m.lookAt(0, 0, 0);
        s.add(m);
      };
    s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), M('#fff3e2', 0.52)));
    add(14, 12, '#ffffff', 7, [-13, 15, 9]);
    add(3.5, 18, '#e8f1ff', 5, [18, 7, 6]);
    add(18, 4, '#fff0dc', 5, [0, 12, -20]);
    const f = new T.Mesh(new T.CircleGeometry(28, 24), M('#d8c3a8', 0.35));
    f.rotation.x = Math.PI / 2;
    f.position.y = -6;
    s.add(f);
    const pm = new T.PMREMGenerator(look.r);
    scene.environment = pm.fromScene(s, 0.03, 0.1, 100).texture;
    scene.environmentIntensity = 0.62;
    pm.dispose();
  }
  const sun = new T.DirectionalLight('#fff6e8', 3.1),
    aim = new T.Object3D();
  sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 3.2;
  sun.target = aim;
  scene.add(sun, aim);
  const rimL = new T.DirectionalLight('#dfe9ff', 0.75);
  rimL.position.set(9, 6, -8);
  scene.add(rimL);

  /* plaster: a little chalky, a little uneven, with the odd speck */
  const head =
      'float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)\nreturn mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}',
    frag =
      'float g1=n3(vO*6.),g2=n3(vO*38.),g3=n3(vO*90.);diffuseColor.rgb*=.93+.09*g1+.07*(g2-.5)+.05*(g3-.5);diffuseColor.rgb*=1.-.16*smoothstep(.86,.95,g2)*step(.6,g3);pr=clamp(pr+.14*(g2-.5)+.08*(g1-.5),.05,1.);',
    plaster = painted({ head, frag, key: 'plaster' }),
    thin = painted({ head, frag, side: T.DoubleSide, key: 'thin' });

  const board = mesh(table(), plaster, { cast: false });
  tab.add(board);
  {
    const L = [];
    for (let i = 0; i < 9; i++)
      L.push(paint(at(can(0.16, 0.16, 0.62, 24), 0, 0.3 + i * 0.6, 0), i % 2 ? '#f6efe0' : '#e8391f', 0.4));
    L.push(
      paint(at(can(0.75, 0.85, 0.3, 40), 0, 0.1, 0), '#f6efe0', 0.5),
      paint(at(ball(0.52, 32, 24), 0, 5.9, 0), '#fff6df', 0.4, 0, 2.2),
    );
    tab.add(mesh(join(L), plaster));
  }
  const inv = (m, k) => {
      for (let i = 1; i < k; i++) if ((i * m) % k === 1) return i;
      return 1;
    },
    mod = (a, n) => ((a % n) + n) % n;
  const discs = DISCS.map((d, i) => {
    const g = new T.Group(),
      spin = new T.Group(),
      p = platter(d),
      a = i * SEC,
      step = (TAU * d.m) / d.k,
      w = inv(d.m, d.k);
    g.position.set(RC * Math.sin(a), 0, RC * Math.cos(a));
    g.rotation.y = a;
    const rim = new T.MeshPhysicalMaterial({ map: rimTexture(d), roughness: 0.55 });
    spin.add(mesh(p.top, plaster), mesh(p.rim, rim));
    g.add(spin);
    for (const s of d.still?.() || []) g.add(mesh(s, plaster));
    tab.add(g);
    const o = {
      d,
      i,
      g,
      spin,
      step,
      slots: [],
      ang: 0,
      shown: 0,
      v: still ? 0 : 1,
      want: 1,
      clock: i * 0.17,
      made: false,
      grow: 0,
      fling: -1,
      hold: null,
      pose: (f) => mod(-f * w, d.k),
    };
    o.place = (slot) => {
      const piv = new T.Group();
      piv.rotation.y = (slot * TAU) / d.k;
      const hinge = new T.Group();
      hinge.position.set(0, d.lean[1], d.lean[0]);
      piv.add(hinge);
      spin.add(piv);
      o.slots[slot] = { hinge, r: rng(slot * 77 + 5)() };
      return hinge;
    };
    return o;
  });
  // which place holds pose f: the one that's f flashes behind the front
  const fill = (o, f, list) => {
    let slot = 0;
    for (let s = 0; s < o.d.k; s++) if (o.pose(s) === f) slot = s;
    const g = join(list);
    g.translate(0, -o.d.lean[1], -o.d.lean[0]);
    const m = mesh(g, o.d.both ? thin : plaster);
    o.place(slot).add(m);
  };

  /* the sculptor works in the background, the front disc first */
  let worker = null,
    jobs = new Map(),
    id = 0;
  try {
    worker = new Worker(new URL('./sculpt.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      jobs.get(data.id)?.(data.m);
      jobs.delete(data.id);
    };
    worker.onerror = () => {
      const old = jobs;
      worker = null;
      jobs = new Map();
      for (const [, r] of old) r.redo?.();
    };
  } catch {
    worker = null;
  }
  const sculpt = (name, args) =>
      new Promise((done) => {
        const here = () => import('./sculpt.js').then((m) => done(m.sculpt(name, args)));
        if (!worker) return here();
        const r = (m) => done(m);
        r.redo = here;
        jobs.set(++id, r);
        worker.postMessage({ id, name, args });
      }),
    breathe = () => new Promise((r) => setTimeout(r, 0));
  async function build(o) {
    if (o.made) return o.made;
    return (o.made = (async () => {
      let t0 = performance.now();
      const go = async (it) => {
        let v;
        for (;;) {
          const r = it.next(v);
          if (r.done) return;
          v = r.value?.then ? await r.value : undefined;
          if (performance.now() - t0 > 9) {
            await breathe();
            t0 = performance.now();
          }
        }
      };
      await go(o.d.slots((f, list) => fill(o, f, list), sculpt, fine));
      if (o.d.odd) await go(o.d.odd((g) => o.spin.add(mesh(g, o.d.both ? thin : plaster)), sculpt, fine));
      o.ready = true;
      if (pin == null) look.warm(scene, cam);
      fresh = true;
    })());
  }

  /* where the camera stands for each stop: far enough back that the disc fits between the menu and the table's edge */
  const SHOT = [
      { pitch: 12, fov: 26, w: 4.6, wp: 4.35, z: 3.3, top: 3.02, tz: 2.9 },
      { pitch: 17, fov: 20, w: 6.4, wp: 4.0, z: 3.4, top: 2.3, tz: 2 },
      { pitch: 17, fov: 20, w: 6.2, wp: 3.7, z: 3.2, top: 4.4, tz: 0 },
      { pitch: 16, fov: 20, w: 6.4, wp: 4.0, z: 3.4, top: 2.55, tz: 2.6 },
      { pitch: 33, fov: 22, w: 7.6, wp: 5.4, z: 2, top: 2.0, tz: -2.4 },
      { pitch: 37, fov: 26, w: 33, wp: 31, z: -RC, top: 2.6, tz: -RC - 10 },
    ],
    panels = [...document.querySelectorAll('.edge')],
    LAST = panels.length - 1;
  let W = 0,
    H = 0,
    TOP = 0,
    tops = [],
    shots = [],
    u = 0,
    fresh = true;
  const p0 = V(),
    p1 = V(),
    acts = [...document.querySelectorAll('.act')];
  function stand(s, out) {
    const b = (s.pitch * Math.PI) / 180,
      d = s.d;
    cam.fov = s.fov;
    cam.aspect = W / H;
    cam.position.set(s.x || 0, s.y + d * Math.sin(b), RC + s.z + d * Math.cos(b));
    cam.up.set(0, 1, 0);
    cam.lookAt(s.lx || 0, s.y, RC + s.z);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    const y = p0.set(0, 0, RT).project(cam).y;
    cam.projectionMatrix.elements[9] -= 1 - 2 * s.e - y;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    return s;
  } // the lens slides up or down, so upright things stay upright
  const px = (v, o = {}) => {
    v.project(cam);
    o.x = (v.x * 0.5 + 0.5) * W;
    o.y = (0.5 - v.y * 0.5) * H + TOP;
    return o;
  };

  /* the words go round the table's edge: every word knows its place on it and is laid there, in perspective */
  const split = (el) => {
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 3) {
        if (!n.data.trim()) continue;
        const f = document.createDocumentFragment();
        for (const w of n.data.split(/(\s+)/)) {
          if (!w) continue;
          if (/^\s+$/.test(w)) {
            f.append(' ');
            continue;
          }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = w;
          f.append(s);
        }
        n.replaceWith(f);
      } else if (n.matches?.('a, button, .k')) n.classList.add('w');
      else if (n.nodeType === 1) split(n);
    }
  };
  panels.forEach(split);
  const words = panels.map((p) => [...p.querySelectorAll('.w')].map((el) => ({ el }))),
    was = panels.map(() => '');
  const wall = (f, y, v = p0) => v.set(RT * Math.sin(f), y, RT * Math.cos(f));
  function lay() {
    panels.forEach((p, i) => {
      p.style.transform = 'none';
      stand(shots[i]);
      const o = px(wall(0, 0)),
        ox = px(wall(0.01, 0)).x,
        k = (ox - o.x) / 0.01;
      let ky = 0;
      for (const w of words[i]) w.el.style.transform = '';
      const R = words[i].map((w) => w.el.getBoundingClientRect());
      words[i].forEach((w, n) => {
        const r = R[n],
          cx = r.left + r.width / 2,
          cy = r.top + r.height / 2;
        let y = (o.y - cy) / 60;
        for (let t = 0; t < 7; t++) {
          const a = px(wall(0, y)).y,
            b = px(wall(0, y - 0.01)).y;
          y += ((a - cy) / ((b - a) / 0.01)) * 1;
        }
        const a = px(wall(0, y)),
          e = px(wall(0.002, y)),
          g = px(wall(0, y - 0.02));
        w.kx = (e.x - a.x) / 0.002;
        w.ky = (g.y - a.y) / 0.02;
        w.f = (cx - W / 2) / w.kx;
        w.y = y;
        w.cx = cx;
        w.cy = cy;
      });
      was[i] = '';
    });
  }
  function bend(u) {
    panels.forEach((p, i) => {
      const off = (i - u) * (i === LAST || u > LAST - 1 ? SEC : SEC),
        on = Math.abs(i - u) < 0.62;
      if (!on) {
        if (was[i] !== 'off') {
          was[i] = 'off';
          p.style.transform = '';
          p.classList.remove('on');
        }
        return;
      }
      if (was[i] !== 'on') {
        was[i] = 'on';
        p.style.transform = 'none';
        p.classList.add('on');
      }
      p.style.opacity = 1 - smooth(0.3, 0.6, Math.abs(i - u));
      for (const w of words[i]) {
        const f = w.f + off,
          a = px(wall(f, w.y)),
          e = px(wall(f + 0.004, w.y)),
          g = px(wall(f, w.y - 0.02));
        w.el.style.transform = `matrix(${((e.x - a.x) / 0.004 / w.kx).toFixed(4)},${((e.y - a.y) / 0.004 / w.kx).toFixed(4)},${((g.x - a.x) / 0.02 / w.ky).toFixed(4)},${((g.y - a.y) / 0.02 / w.ky).toFixed(4)},${(a.x - w.cx).toFixed(2)},${(a.y - w.cy).toFixed(2)})`;
      }
    });
  }

  function fit() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    TOP = canvas.offsetTop;
    if (!W || !H) return;
    look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
    for (const t of [cur, ...eye]) t?.dispose();
    const mk = () => new T.WebGLRenderTarget(look.W, look.H, { type: T.HalfFloatType, depthBuffer: false });
    cur = mk();
    eye = [mk(), mk()];
    keep = 1;
    const y = scrollY,
      tall = W / H < 0.9;
    tops = acts.map((a) => a.getBoundingClientRect().top + y);
    shots = SHOT.map((s, i) => {
      const e = (panels[i].offsetTop - TOP) / H,
        o = { ...s, y: s.top * 0.4, e, d: 10 },
        w = tall ? s.wp : s.w,
        t = (Math.tan((s.fov * Math.PI) / 360) * W) / H;
      let lo = w / 2 / t,
        hi = 90;
      const roof = tall ? 0.07 : i === LAST ? 0.08 : 0.035;
      for (let n = 0; n < 24; n++) {
        o.d = n ? (lo + hi) / 2 : lo;
        stand(o);
        const a = 0.5 - p0.set(0, s.top, RC + s.tz).project(cam).y / 2,
          ok = a > roof;
        if (!n && ok) break;
        if (!n) continue;
        ok ? (hi = o.d) : (lo = o.d);
      }
      if (tall) o.y += 0;
      return o;
    });
    lay();
    fresh = true;
  }

  /* where the reader is: hold each disc a while, then turn the table */
  const where = () => {
    if (pin != null) return pinned;
    const y = scrollY;
    let i = 0;
    while (i < acts.length - 1 && y >= tops[i + 1] - 1) i++;
    if (i >= LAST) return LAST;
    const k = clamp((y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
    return calm ? Math.round(i + k) : i + smooth(0.42, 0.98, k);
  };
  let pinned = pin || 0;
  const S1 = {},
    shoot = (u) => {
      const i = Math.min(LAST - 1, Math.floor(u)),
        k = u - i,
        a = shots[i],
        b = shots[i + 1],
        e = k * k * (3 - 2 * k);
      for (const n of ['pitch', 'fov', 'z', 'y', 'e']) S1[n] = mix(a[n], b[n], e);
      S1.d = Math.exp(mix(Math.log(a.d), Math.log(b.d), e)) * (1 + 0.16 * Math.sin(k * Math.PI));
      const m = still ? 0 : S1.d * 0.035;
      S1.x = sway.x * m;
      S1.y += -sway.y * m * 0.35;
      S1.lx = S1.x * 0.1;
      stand(S1);
      S1.u = u;
      look.lens.focus = S1.d - mix(0.2, 0, e);
    };
  const sway = { x: 0, y: 0, tx: 0, ty: 0 };
  look.lens = {
    ...look.lens,
    blur: phone ? 0.5 : 0.8,
    exposure: 1.04,
    vignette: 0.35,
    sat: 1.12,
    glow: 0.7,
    grain: 0.02,
    ao: [0.5, 1.25, 60],
    fog: [0, 0, 0, 0],
  };

  /* the strobe */
  let strobe = true,
    target = 1,
    front = discs[0],
    held = null,
    live = !still,
    time = 0,
    told = '';
  const flashes = [];
  const spinTo = (o, a) => {
    o.shown = a;
    o.spin.rotation.y = a;
  };
  function turn(o, dt) {
    const F = o.d.F,
      isFront = o === front || u > LAST - 0.5;
    let hit = false;
    if (held && held.o === o) {
      o.v = 0;
      o.hold = null;
    } else if (o.hold != null) {
      o.v *= Math.exp(-dt * 6);
      let e = o.hold - o.ang;
      e -= Math.round(e / TAU) * TAU;
      o.ang += e * (1 - Math.exp(-dt * 5));
    } else {
      const want = isFront ? target : 1;
      o.v += (want - o.v) * (1 - Math.exp(-dt * (Math.abs(o.v) > Math.abs(want) + 0.2 ? 0.85 : 1.5)));
      if (Math.abs(o.v - want) < 0.012) o.v = want;
    }
    o.ang += o.v * o.step * F * dt;
    o.clock += dt * F;
    const loose = !strobe || (held && held.o === o) || o.hold != null || Math.abs(o.v) < 0.3;
    let to = o.ang;
    if (o.clock >= 1) {
      o.clock %= 1;
      hit = true;
      const place = TAU / o.d.k;
      if (strobe && !loose) {
        to -= o.clock * o.v * o.step;
        if (Math.abs(o.v - Math.round(o.v)) < 0.06) {
          const e = to - Math.round(to / place) * place,
            k = Math.abs(e) < 0.01 ? 1 : 0.4;
          o.ang -= e * k;
          to -= e * k;
        }
      }
    }
    if (loose || hit) {
      if (Math.abs(o.shown - to) > 1e-4) {
        spinTo(o, to);
        fresh = true;
      }
    }
    if (o.ready && o.grow < 1) {
      o.grow = still ? 1 : Math.min(1, o.grow + dt * 1.6);
      fresh = true;
    }
    const lean = clamp((Math.abs(o.v) - 1.15) * 0.13, 0, 0.42),
      t = o.fling >= 0 ? (o.fling += dt) : -1;
    if (lean !== o.leaned || t >= 0 || o.grow !== o.grown) {
      o.leaned = lean;
      o.grown = o.grow;
      fresh = true;
      for (const s of o.slots) {
        if (!s) continue;
        const h = s.hinge,
          b = o.grow < 1 ? clamp(o.grow * 2 - s.r) : 1,
          k = b * b * (3 - 2 * b) * (1 + 0.22 * Math.sin(b * Math.PI));
        h.scale.setScalar(Math.max(0.001, k));
        let y = o.d.lean[1],
          z = o.d.lean[0],
          rx = lean,
          rz = 0;
        if (t >= 0) {
          const go = clamp((t - s.r * 0.18) / 1.15),
            back = smooth(1.7 + s.r * 0.5, 2.5 + s.r * 0.5, t),
            l = go * (1 - back);
          y += (2.7 * go * (1.02 - go) * 2 * (1 - back) + 1.2 * Math.sin(back * Math.PI)) * (0.7 + 0.5 * s.r);
          z += 3.4 * l * (0.7 + 0.5 * s.r);
          rx += (5.5 + 4 * s.r) * l;
          rz = 2 * (s.r - 0.5) * l;
        }
        h.position.set(0, y, z);
        h.rotation.set(rx, 0, rz);
      }
      if (t > 3.3) {
        o.fling = -1;
      }
    }
    if (hit && o === front) sound.tick(o);
    return hit;
  }
  const fling = (o) => {
    if (o.fling < 0 && o.ready) {
      o.fling = 0;
      sound.bang();
    }
  };
  function wrong(o) {
    return clamp(
      Math.abs(o.v - Math.round(o.v)) * 5 + (Math.round(o.v) === 0 && Math.abs(o.v) > 0.04 ? 1 : 0),
    );
  }

  function tick(dt, show = true) {
    time += dt;
    const go = where();
    const before = u;
    u = still || pin != null ? go : u + (go - u) * (1 - Math.exp(-dt * 9));
    if (Math.abs(go - u) < 2e-4) u = go;
    front = discs[Math.round(u) % ND];
    const du = u - before;
    if (Math.abs(du) > 1e-5) {
      fresh = true;
      if (!still && pin == null && strobe) front.v += du * 5.5;
    }
    sway.x += (sway.tx - sway.x) * (1 - Math.exp(-dt * 3));
    sway.y += (sway.ty - sway.y) * (1 - Math.exp(-dt * 3));
    if (Math.abs(sway.tx - sway.x) + Math.abs(sway.ty - sway.y) > 0.004) fresh = true;
    if (live)
      for (const o of discs) {
        const near = Math.abs(((o.i - u + ND * 1.5) % ND) - ND / 2);
        o.g.visible = near < 1.6 || u > LAST - 0.95 || u < 0.9 || !phone;
        turn(o, dt);
        if (Math.abs(o.v) > 4.6 && o === front && strobe) {
          fling(o);
          o.v = Math.sign(o.v) * 1.6;
        }
      }
    else
      for (const o of discs)
        if (o.ready && o.grow < 1) {
          live = true;
          turn(o, 1);
          o.ang = 0;
          spinTo(o, 0);
          live = false;
        }
    const ex = wrong(front),
      blur =
        live && (!strobe ? Math.abs(front.v) > 0.05 && o_hold(front) : ex > 0.02 && Math.abs(front.v) > 0.3);
    if (blur) fresh = true;
    keep = !live
      ? 1
      : !strobe && blur
        ? 1 - Math.exp(-dt / 0.075)
        : blur
          ? mix(1, 1 - Math.exp(-dt * front.d.F * 0.55), ex)
          : 1;
    say();
    if (!show || !fresh || !W) return false;
    fresh = false;
    const k = clamp(u, 0, LAST);
    tab.rotation.y = -k * SEC;
    paperFor(k);
    shoot(k);
    bend(k);
    const far = k > LAST - 1 ? smooth(LAST - 1, LAST, k) : 0,
      r = mix(5.6, 17, far),
      sc = sun.shadow.camera;
    aim.position.set(0, 0, mix(RC, 0, far));
    sun.position
      .set(-6 + sway.x * 5, 11, 7.5)
      .multiplyScalar(2.1)
      .add(aim.position);
    if (sc.right !== r) {
      Object.assign(sc, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 60 });
      sc.updateProjectionMatrix();
    }
    scene.updateMatrixWorld();
    draw();
    return true;
  }
  const o_hold = (o) => o.hold == null && !(held && held.o === o),
    paperFor = (u) => {
      const i = Math.floor(u),
        k = smooth(0.25, 0.75, u - i);
      B.value.set(DISCS[i % ND].back).lerp(C2.set(DISCS[(i + 1) % ND].back), k);
      const s = Math.round(u);
      if (root.dataset.stop !== '' + s) root.dataset.stop = s;
    },
    C2 = new T.Color();

  /* the little sign by the slider */
  const sign = $('[data-say]'),
    knob = $('[data-speed]'),
    lamp = $('[data-strobe]');
  const say = () => {
    const v = front.v,
      t = !live
        ? calm && !q.has('still')
          ? 'Stopped'
          : 'Just right'
        : held
          ? 'In your hand'
          : front.hold != null
            ? 'Stopped'
            : !strobe
              ? 'Lamp on'
              : Math.abs(v) < 0.06
                ? 'Stopped'
                : v < -0.06
                  ? Math.abs(v + 1) < 0.05
                    ? 'Backwards'
                    : 'Turning back'
                  : Math.abs(v - 1) < 0.05
                    ? 'Just right'
                    : Math.abs(v - 2) < 0.05
                      ? 'Double speed'
                      : v < 1
                        ? 'Too slow'
                        : 'Too fast';
    if (t !== told && sign) {
      told = t;
      sign.textContent = t;
    }
  };
  knob?.addEventListener('input', () => {
    let v = +knob.value / 100;
    for (const n of [-1, 0, 1, 2, 3]) if (Math.abs(v - n) < 0.09) v = n;
    target = v;
    for (const o of discs) o.hold = null;
    if (!live) wake();
  });
  lamp?.addEventListener('click', () => {
    strobe = !strobe;
    lamp.setAttribute('aria-pressed', strobe);
    lamp.textContent = strobe ? 'Strobe on' : 'Strobe off';
    fresh = true;
    if (!live) wake();
  });
  const wake = () => {
    if (live || pin != null || q.has('still')) return;
    live = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }; // someone who asked for less motion can still set a disc going
  for (const b of document.querySelectorAll('[data-hold]'))
    b.addEventListener('click', () => {
      const o = discs[+b.dataset.disc];
      if (o.hold != null && o.at === b) {
        o.hold = null;
        o.at = null;
      } else {
        const f = +b.dataset.hold;
        let s = 0;
        for (let i = 0; i < o.d.k; i++) if (o.pose(i) === f) s = i;
        o.hold = (-s * TAU) / o.d.k;
        o.at = b;
        if (!live) {
          o.ang = o.hold;
          spinTo(o, o.ang);
          fresh = true;
          tick(0.016);
        }
      }
    });
  $('[data-off]')?.addEventListener('click', () => {
    const o = discs[2];
    if (!live) wake();
    fling(o);
  });

  /* a hand on the disc */
  addEventListener(
    'pointermove',
    (e) => {
      sway.tx = (e.clientX / W) * 2 - 1;
      sway.ty = (e.clientY / H) * 2 - 1;
      if (!held || e.pointerId !== held.id) return;
      const dx = e.clientX - held.x,
        t = performance.now(),
        da = dx / held.k;
      held.x = e.clientX;
      held.v = mix(held.v, da / Math.max(0.004, (t - held.t) / 1000), 0.45);
      held.t = t;
      for (const o of held.all) o.ang += da;
      if (!live) {
        for (const o of held.all) spinTo(o, o.ang);
        fresh = true;
        tick(0.016);
      }
    },
    { passive: true },
  );
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !front.ready) return;
    const all = u > LAST - 0.5 ? discs : [front];
    p0.set(0, HIGH, RC + 3.6);
    const a = px(p0).x;
    p1.set(0.1, HIGH, RC + 3.6);
    held = {
      o: front,
      all,
      id: e.pointerId,
      x: e.clientX,
      t: performance.now(),
      v: 0,
      k: Math.max(30, Math.abs(px(p1).x - a) * 10 * 3.6),
    };
    for (const o of all) {
      o.hold = null;
      o.v = 0;
    }
    canvas.setPointerCapture?.(e.pointerId);
    canvas.classList.add('grab');
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    const v = performance.now() - held.t > 90 ? 0 : held.v;
    for (const o of held.all) o.v = clamp(v / (o.step * o.d.F), -6, 6);
    held = null;
    canvas.classList.remove('grab');
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  addEventListener('focusin', (e) => {
    const p = e.target.closest?.('.edge');
    if (!p) return;
    const i = panels.indexOf(p);
    if (i >= 0 && Math.abs(where() - i) > 0.3 && pin == null)
      scrollTo({ top: tops[i] + 2, behavior: calm ? 'instant' : 'smooth' });
  });
  for (const a of document.querySelectorAll('a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const i = acts.findIndex(
        (x) => '#' + x.id === a.getAttribute('href') || (a.getAttribute('href') === '#top' && x === acts[0]),
      );
      if (i < 0) return;
      e.preventDefault();
      scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: calm ? 'instant' : 'smooth' });
      if (i) {
        acts[i].tabIndex = -1;
        acts[i].focus({ preventScroll: true });
      }
    });

  const sound = (() => {
    let ac,
      out,
      hum,
      on = false;
    const b = $('[data-sound]');
    b?.addEventListener('click', () => {
      on = !on;
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? 'Sound on' : 'Sound off';
      if (on && !ac) {
        ac = new AudioContext();
        out = ac.createGain();
        out.gain.value = 0.5;
        out.connect(ac.destination);
        hum = ac.createOscillator();
        const g = ac.createGain(),
          f = ac.createBiquadFilter();
        hum.type = 'sawtooth';
        hum.frequency.value = 40;
        f.type = 'lowpass';
        f.frequency.value = 160;
        g.gain.value = 0.12;
        hum.connect(f).connect(g).connect(out);
        hum.start();
      }
      on ? ac.resume() : ac?.suspend();
    });
    const click = (f, l, g) => {
      if (!on) return;
      const n = ac.createBufferSource(),
        c = ac.createBuffer(1, ac.sampleRate * l, ac.sampleRate),
        d = c.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 5);
      n.buffer = c;
      const q = ac.createBiquadFilter(),
        a = ac.createGain();
      q.type = 'bandpass';
      q.frequency.value = f;
      q.Q.value = 3;
      a.gain.value = g;
      n.connect(q).connect(a).connect(out);
      n.start();
    };
    return {
      tick(o) {
        if (on) {
          click(o.flashN++ % 2 ? 2100 : 1700, 0.03, 0.5);
          hum.frequency.setTargetAtTime(26 + 22 * Math.abs(o.v), ac.currentTime, 0.08);
        }
      },
      bang() {
        click(180, 0.5, 3);
        click(900, 0.25, 1.2);
      },
    };
  })();
  for (const o of discs) o.flashN = 0;

  /* frames */
  let last = 0,
    slow = 0,
    busy = 0;
  function frame(now) {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (document.hidden) {
      requestAnimationFrame(frame);
      return;
    }
    const drew = tick(Math.min(raw, 0.05));
    busy = drew ? busy + 1 : 0;
    if (busy > 3 && raw < 1.5) {
      if (raw > 1 / 38) slow += Math.min(raw, 0.5);
      else slow = Math.max(0, slow - raw * 0.5);
      if (slow > 1.2 && look.scale > 0.42) {
        slow = -0.8;
        look.scale = Math.max(0.42, look.scale * 0.8);
        if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
        fit();
      }
    }
    requestAnimationFrame(frame);
  }
  const run = (n) => {
      for (let i = 0; i < n; i++) {
        fresh = true;
        tick(0.05, n - i < 7);
      }
    },
    open = () => {
      root.classList.add('lit');
    };
  fit();
  addEventListener('resize', () => {
    fit();
    if (!live) {
      fresh = true;
      tick(0.016);
    }
  });
  document.fonts?.ready.then(() => {
    lay();
    fresh = true;
    if (!live && discs[0].ready) tick(0.016);
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });
  if (still) {
    knob && (knob.value = calm && !q.has('still') ? 0 : 100);
    if (calm) target = 0;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(start.z);
        start.z = requestAnimationFrame(() => {
          if (!live) {
            fresh = true;
            tick(0.016);
          }
        });
      },
      { passive: true },
    );
  }
  (async () => {
    const first = Math.round(clamp(where(), 0, LAST)) % ND;
    u = where();
    await build(discs[first]);
    if (pin == null) {
      fresh = true;
      tick(0.016);
      open();
      if (live) {
        last = performance.now();
        requestAnimationFrame(frame);
      }
      for (const k of [1, ND - 1, 2, 3]) {
        await build(discs[(first + k) % ND]);
        if (!live) {
          fresh = true;
          tick(0.5);
          tick(0.5);
        }
      }
      worker?.terminate();
      return;
    }
    await Promise.all(discs.map(build));
    if (still) for (const o of discs) o.grow = 0;
    open();
    canvas.style.transition = 'none';
    const settle = (n) => {
      for (const o of discs) {
        o.grow = 1;
        o.grown = -1;
      }
      run(n);
    };
    window.world = {
      run,
      discs,
      look,
      scene,
      cam,
      sun,
      fling: (i) => fling(discs[i]),
      set: (o) => {
        if ('v' in o) {
          target = o.v;
        }
        if ('strobe' in o) strobe = o.strobe;
      },
      hold: (i, f) => {
        const o = discs[i];
        let s = 0;
        for (let j = 0; j < o.d.k; j++) if (o.pose(j) === f) s = j;
        o.hold = (-s * TAU) / o.d.k;
      },
    };
    window.photograph = (at, n = 20) => {
      pinned = u = at;
      if (!q.has('bare')) scrollTo({ top: tops[Math.min(LAST, Math.round(at))] + 2, behavior: 'instant' });
      settle(n);
      return [look.tris, look.calls];
    };
    settle(+(q.get('warm') || 20));
    console.info('tris', look.tris, 'calls', look.calls, 'made in', Math.round(performance.now()));
    document.title += ' ready';
  })().catch(plain);
}
