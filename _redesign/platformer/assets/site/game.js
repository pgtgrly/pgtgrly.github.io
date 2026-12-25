// The game. It plays itself along a route until you touch a key; then it is yours. Scrolling, playing and doing nothing all move the same small runner over the same drawing.
import * as T from './kit/three.min.js';
import { clamp, mix } from './kit/shape.js';
import { V } from './kit/geo.js';
import { Look } from './kit/look.js';
import { Drawing, U, STYLES, setStyle, TEXT, RUB, GREY, RED, BLUE, GOLD } from './pen.js';
import { makeDesk } from './desk.js';
import { makeLevel } from './level.js';
import { addZones } from './zones.js';
import { Route, Ledge } from './route.js';
import { Hero } from './hero.js';
import { apps } from './apps.js';

const smooth = (k) => k * k * (3 - 2 * k);
const root = document.documentElement,
  canvas = document.querySelector('.world'),
  band = canvas.hasAttribute('data-band'),
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  { sin, cos, abs, max, min, hypot, PI } = Math,
  TILT = 0.27;
let pin = q.has('u') ? +q.get('u') : null;

export async function start(fonts) {
  const look = new Look(canvas, { still }),
    gl = look.r.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    ),
    quick = soft && !still && pin == null;
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  if (quick) look.scale = 0.55;
  look.samples = quick ? 2 : 4;
  const tall = !band && innerWidth < innerHeight * 0.92,
    touch = matchMedia('(hover: none)').matches,
    scene = new T.Scene(),
    ink = new T.Scene(),
    cam = new T.PerspectiveCamera(24, 1, 8, 140);
  setStyle(0, clamp(+(q.get('style') ?? 0), 0, STYLES.length - 1));
  setStyle(1, 1);
  let style = +(q.get('style') ?? 0);
  const D = makeDesk(look, scene, { tall, soft: quick || tall });
  D.ink = ink;
  D.t = 0;
  D.dt = 0.016;
  D.hold = 1.7 * (tall ? 1.32 : 1.14);
  const L = makeLevel(D, scene, { tall, soft }),
    Z = (band || addZones(L, D, scene, { tall, soft }), L.zones),
    N = Z.length,
    hero = new Hero(look, scene, D, { still, size: tall ? 1.32 : 1.14 });
  hero.mesh.renderOrder = 2;
  for (const z of Z)
    for (const d of z.art)
      if (!d.m) {
        const m = d.mesh();
        m.renderOrder = z.i;
        ink.add(m);
      }
  const plan = () => {
    for (const z of Z) {
      const r = (z.route = new Route());
      band ? z.tour(r) : z.path?.(r);
      z.marks = { loop: 0, go: 0, end: r.t, ...r.marks };
      z.marks.splitL = r.marks?.split ?? z.marks.go;
    }
  };
  const lines = new Drawing({ max: 3000, seed: 9 }),
    rubs = new Drawing({ max: 160, seed: 3 }),
    marks = new Drawing({ max: 900, seed: 21 });
  rubs.boil = 0;
  for (const [d, o] of [
    [rubs, 50],
    [lines, 60],
    [marks, 61],
  ]) {
    const m = d.mesh();
    m.renderOrder = o;
    ink.add(m);
    d.t = 1e6;
  }
  const G = { look, scene, ink, cam, D, L, Z, hero, tall, still, touch, time: 0, rubs, marks, say: () => {} };

  /* the pencil in your hand */
  const pencil = new T.Group(),
    body = new T.Mesh(D.pencil(15.5), D.M);
  body.castShadow = body.receiveShadow = true;
  pencil.add(body);
  scene.add(pencil);
  const up = V(0, 1, 0),
    hold = new T.Quaternion().setFromUnitVectors(up, V(0.52, -0.5, 0.69).normalize()),
    lie = new T.Quaternion().setFromUnitVectors(up, V(0.985, -0.17, 0.02).normalize()),
    pq = lie.clone(),
    P = { x: 0, y: 0, z: 0, tx: 0, ty: 0, k: 0, on: 0, wob: 0, busy: 0 };

  /* the camera hangs over the desk and leans back a little */
  let W = 0,
    H = 0,
    vw = 20,
    dist = 40;
  const frames = Z.map((z) => ({ x: z.cx, y: z.cy, w: 1 })),
    eye = { x: 0, y: 0, w: 20 },
    inkRT = new T.WebGLRenderTarget(4, 4, {
      type: T.HalfFloatType,
      depthBuffer: false,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
      samples: 0,
    });
  U.uInk.value = inkRT.texture;
  const fit = () => {
    const w = band ? canvas.clientWidth : root.clientWidth || innerWidth,
      h = band ? canvas.clientHeight : canvas.clientHeight || innerHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    look.size(W, H, Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (W * H))));
    inkRT.setSize(look.W, look.H);
    inkRT.texture.generateMipmaps = true;
    const a = W / H;
    cam.aspect = a;
    for (const [i, z] of Z.entries()) {
      const e = band ? 1 : 1.04;
      frames[i].w = max(z.bw, z.bh * a) * e;
    }
    if (band) {
      frames[0].w = clamp(8.3 * a, 15, 46);
      frames[0].y = Z[0].top - 1.35;
    }
    cam.updateProjectionMatrix();
  };
  const aim = () => {
    vw = eye.w;
    const ft = Math.tan((cam.fov * PI) / 360);
    dist = vw / cam.aspect / 2 / ft;
    cam.position.set(eye.x, eye.y - sin(TILT) * dist, cos(TILT) * dist);
    cam.up.set(0, 1, 0);
    cam.lookAt(eye.x, eye.y, 0);
    cam.near = dist * 0.35;
    cam.far = dist * 2.2;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    U.uVP.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    U.uCm.value = vw / look.W;
    U.uRes.value.set(look.W, look.H);
    look.lens.focus = dist - 0.4;
  };
  const frameAt = (f) => {
    if (band) return frames[0];
    const i = clamp(Math.floor(f), 0, N - 1),
      a = frames[i],
      b = frames[min(N - 1, i + 1)],
      k = smooth(clamp((f - i - 0.18) / 0.64));
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k) * (1 + 0.1 * sin(k * PI)) };
  };
  Object.assign(look.lens, {
    blur: 0.95,
    exposure: 0.98,
    vignette: 0.55,
    ao: [1.1, 0.85, 90],
    sat: 1.1,
    glow: 0.5,
    grain: 0.022,
    warm: 0.0,
    high: [1.015, 1, 0.985],
    low: [0.98, 1, 1.03],
  });

  /* words: the page's own text, measured where the browser put it and written there by hand */
  const boxes = [];
  for (const b of L.boxes) {
    const el = document.querySelector(b.sel);
    if (!el) continue;
    el.style.width = b.w * 50 + 'px';
    el.style.setProperty('--fs', (b.fs || (tall ? 37 : 26)) + 'px');
    if (b.lh) el.style.lineHeight = b.lh * 50 + 'px';
    boxes.push({ ...b, el, key: '' });
  }
  // only what shows: the studio's other apps wait their turn, unseen
  const shows = ({ parentElement: e }) =>
    !e.closest('.one-by-one .app:not([data-on])') &&
    (e.checkVisibility?.({ visibilityProperty: true }) ?? true);
  const write = (some = boxes) => {
    for (const b of some) {
      b.el.style.transform = 'none';
      b.key = '';
      if (b.h) {
        let k = b.fs || (tall ? 37 : 26);
        while (b.el.offsetHeight > b.h * 50 && k > 17) b.el.style.setProperty('--fs', --k + 'px');
      }
      if (!b.d) {
        b.d = new Drawing({ seed: 40 + boxes.indexOf(b), max: b.el.querySelector('.apps') ? 9000 : 0 });
        b.d.boil = 0;
      }
      const d = b.d.clear();
      d.z = b.z;
      const base = b.el.getBoundingClientRect(),
        R = document.createRange(),
        walk = document.createTreeWalker(b.el, NodeFilter.SHOW_TEXT);
      b.w1 = base.width;
      b.h1 = base.height;
      b.words = [];
      const nodes = [];
      while (walk.nextNode())
        if (walk.currentNode.data.trim() && shows(walk.currentNode)) nodes.push(walk.currentNode);
      const X = (v) => b.x + (v - base.left) / 50,
        Y = (v) => b.y - (v - base.top) / 50;
      let order = 0;
      for (const n of nodes) {
        const P = n.parentElement,
          cs = getComputedStyle(P),
          fs = parseFloat(cs.fontSize),
          bold = +cs.fontWeight > 550,
          act = P.closest('a,button'),
          size = (fs * 0.6) / 50;
        let run = null;
        const under = () => {
          if (run && act) {
            d.clock = run.t;
            d.rule(run.x0, run.y - size * 0.3, run.x1, run.y - size * 0.3, {
              w: size * 0.085,
              ink: b.link ?? RED,
              kind: TEXT,
              wob: 0.02,
              press: 0.95,
              taper: 0.2,
            });
          }
          run = null;
        };
        for (const m of n.data.matchAll(/[^\s-]+-?|-/g)) {
          R.setStart(n, m.index);
          R.setEnd(n, m.index + m[0].length);
          const c = R.getClientRects()[0];
          if (!c) continue;
          const x0 = X(c.left),
            x1 = X(c.right),
            asc = (c.height - fs * 1.16) / 2 + fs * 0.86,
            y = Y(c.top + asc);
          if (run && abs(run.y - y) > 0.05) under();
          d.clock = order++ * 0.016 + (b.wait || 0) + (b.from || 0);
          d.speed = 220;
          const word = { x0, x1, y, size, s: m[0] };
          b.words.push(word);
          if (!b.own) d.text(m[0], x0, y, size, { w: size * (bold ? 0.165 : 0.115), ink: b.ink ?? GREY });
          run ? (run.x1 = x1) : (run = { x0, x1, y, t: d.clock });
        }
        under();
      }
      if (!b.m) {
        b.m = d.mesh();
        b.m.renderOrder = b.zone.i + 0.5;
        ink.add(b.m);
        b.zone.art.push(d);
      } else d.send();
      b.zone.onwords?.(b, G);
    }
  };
  // another app: its words are written where the last one's were
  apps.words = async () => {
    const some = boxes.filter((b) => b.el.querySelector('.apps'));
    for (const b of some) b.from = max(0, b.zone.seen || 0);
    write(some);
    if (still) settle();
  };
  // lay the real text exactly over the written text, through the same lens
  const v3 = V(),
    spot = (x, y, z) => {
      v3.set(x, y, z).project(cam);
      return [(v3.x * 0.5 + 0.5) * W, (0.5 - v3.y * 0.5) * H];
    };
  const over = (b, on) => {
    const el = b.el;
    if (!on) {
      if (b.key !== 'off') {
        b.key = 'off';
        el.style.transform = 'translate(-200vw,0) scale(.1)';
      }
      return;
    }
    const w = b.w1,
      h = b.h1,
      x0 = b.x,
      y0 = b.y,
      x1 = x0 + w / 50,
      y1 = y0 - h / 50,
      p = [spot(x0, y0, b.z), spot(x1, y0, b.z), spot(x1, y1, b.z), spot(x0, y1, b.z)],
      key = p.map((a) => a.map((v) => Math.round(v * 2)).join()).join();
    if (key === b.key) return;
    b.key = key;
    const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = p,
      d1x = bx - cx,
      d1y = by - cy,
      d2x = dx - cx,
      d2y = dy - cy,
      sx = ax - bx + cx - dx,
      sy = ay - by + cy - dy,
      den = d1x * d2y - d2x * d1y,
      g = (sx * d2y - d2x * sy) / den,
      k = (d1x * sy - sx * d1y) / den;
    el.style.transform = `matrix3d(${[(bx - ax + g * bx) / w, (by - ay + g * by) / w, 0, g / w, (dx - ax + k * dx) / h, (dy - ay + k * dy) / h, 0, k / h, 0, 0, 1, 0, ax, ay, 0, 1].map((v) => +v.toFixed(9)).join()})`;
  };

  /* where the page has been scrolled to, in zones */
  const stepOf = () => H * 1.3,
    where = () => (band ? 0 : clamp(scrollY / stepOf(), 0, N - 1));
  let f = 0,
    fc = 0,
    lastF = 0,
    touched = false,
    lastMove = 0;

  /* the runner */
  const A = {
      i: 0,
      t: 0,
      hop: null,
      mode: 'auto',
      last: -99,
      air: 0,
      jumpAt: -9,
      groundAt: -9,
      vx: 0,
      vy: 0,
      on: null,
      drop: 0,
      safe: [0, 0],
      ladder: null,
      rope: null,
      run: null,
      held: 0,
    },
    keys = { left: 0, right: 0, up: 0, down: 0 };
  G.A = A;
  for (const r of L.ropes) r.w = 0;
  const near = () => {
    const z = Z[A.i],
      r = z.route;
    let best = 1e9,
      bt = 0;
    for (let t = z.marks.loop; t < z.marks.end; t += 0.12) {
      const p = r.at(t);
      if (p.air || p.climb || p.swing != null) continue;
      const d = hypot(p.x - hero.x, p.y - hero.y);
      if (d < best) {
        best = d;
        bt = t;
      }
    }
    return bt;
  };
  const hop = (x, y, then, to) => {
    const h = max(0.6, 1.2 - abs(y - hero.y) * 0.1),
      y0 = hero.y,
      top = max(y0, y) + h,
      a = Math.sqrt(92 * (top - y0)),
      t1 = a / 46,
      t2 = Math.sqrt((2 * (top - y)) / 46);
    A.hop = {
      x0: hero.x,
      y0,
      x,
      y,
      a,
      D: max(t1 + t2, abs(x - hero.x) / 16),
      t: 0,
      k1: t1 / (t1 + t2),
      T: t1 + t2,
      then,
      to,
    };
  };
  G.hop = hop;
  const enter = (i, t) => {
    A.i = i;
    A.t = t;
    Z[i].enter?.(G);
  };
  const heroAuto = (dt) => {
    const z = Z[A.i],
      r = z.route,
      m = z.marks;
    let rate = 1,
      dir = 1;
    const k = Math.round(f),
      move = f - lastF;
    if (A.hop) {
      const h = A.hop;
      h.t += dt;
      const q = clamp(h.t / h.D),
        t = q * h.T;
      hero.x = mix(h.x0, h.x, q);
      hero.y = h.y0 + h.a * t - 23 * t * t;
      hero.pose = q < h.k1 ? 'up' : 'down';
      hero.face = Math.sign(h.x - h.x0) || hero.face;
      hero.v = 0;
      if (q >= 1) {
        A.hop = null;
        hero.sq = 0.8;
        h.then?.();
      }
      return;
    }
    if (A.run) {
      const u = A.run;
      u.x += u.dir * 6 * dt;
      const end = u.dir > 0 ? u.x >= u.l.x1 - 0.1 : u.x <= u.l.x0 + 0.1;
      hero.x = u.x;
      hero.y = u.l.at(u.x);
      hero.pose = 'run';
      hero.face = u.dir;
      hero.v = 6;
      hero.z = u.l.z;
      if (end || !u.l.on) {
        A.run = null;
        A.t = near();
        const p = r.at(A.t);
        hop(p.x, p.y);
      }
      return;
    }
    if (abs(k - A.i) > 1) {
      hero.shown = max(0, hero.shown - dt * 6);
      if (hero.shown <= 0) {
        enter(k, 0);
        hero.J = null;
      }
      hero.v = 0;
      return;
    }
    hero.shown = min(1, hero.shown + dt * 4);
    if (k > A.i) {
      if (A.t >= m.go && m.end > m.go && A.t < m.splitL) A.t += m.end - m.go;
      rate = clamp((r.t - A.t) / 1.1, 1.4, 8);
    } else if (k < A.i) {
      dir = -1;
      if (A.t > m.end && A.t - (m.end - m.go) < m.splitL) A.t -= m.end - m.go;
      rate = clamp(A.t / 1.1, 1.4, 8);
    } else {
      if (A.t > m.end) {
        if (A.t - (m.end - m.go) <= m.splitL) A.t -= m.end - m.go;
        else {
          dir = -1;
          rate = 3;
        }
      }
      rate += min(4, (abs(move) / max(dt, 0.001)) * 5);
      if (move < -0.0005 && A.t > m.go + 0.1) dir = -1;
      if (still) rate = 0;
    }
    A.t += dt * rate * dir;
    if (k === A.i && A.t >= m.end && dir > 0) {
      A.t = m.go + (A.t - m.end);
      z.again?.(G);
    }
    if (A.t >= r.t) {
      if (A.i < N - 1 && k > A.i) enter(A.i + 1, A.t - r.t);
      else A.t = r.t - 0.001;
    } else if (A.t < 0) {
      if (A.i > 0 && k < A.i) {
        const o = Z[A.i - 1].route.t;
        enter(A.i - 1, o - 0.001);
      } else A.t = 0;
    }
    const zz = Z[A.i],
      p = zz.route.at(A.t),
      leg = p.leg;
    hero.x = p.x;
    hero.y = p.y;
    if (A.leg !== leg) {
      if (A.leg && A.was === 'air' && !p.air) {
        hero.sq = 0.8;
        A.leg.on?.land?.(p.x, G);
      }
      A.leg = leg;
      if (dir > 0 && leg.cue) zz.cue?.(leg.cue, G);
    }
    A.was = p.air ? 'air' : '';
    hero.pose = p.pose;
    if (p.f) hero.face = p.f * (dir < 0 && p.v ? -1 : 1);
    hero.v = (p.v || 0) * rate * 0.7 + (p.v ? 1.5 * Math.sign(p.v) : 0);
    hero.swingA = p.swing || 0;
    if (p.on && !p.air) p.on.press?.(hero.x);
    if (p.rope) p.rope.a = p.swing;
  };
  // your turn: a small, forgiving platform game
  const RUN = 8.6,
    G1 = 46,
    G2 = 66,
    JUMP = 17.6;
  const heroPlay = (dt) => {
    const z = Z[A.i],
      want = keys.right - keys.left;
    hero.shown = min(1, hero.shown + dt * 4);
    if (A.hop) return heroAuto(dt);
    A.vx += clamp(want * RUN - A.vx, -dt * (want ? 74 : 60), dt * (want ? 74 : 60));
    if (want) hero.face = want;
    const now = G.time;
    const lad = L.ladders.find((l) => abs(l.x - hero.x) < 0.42 && hero.y > l.y0 - 0.3 && hero.y < l.y1 + 0.1);
    if (A.ladder) {
      const l = A.ladder;
      if (!lad || now - A.jumpAt < 0.05 || (want && !keys.up && !keys.down)) {
        A.ladder = null;
        A.vy = now - A.jumpAt < 0.05 ? JUMP * 0.7 : 0;
        A.jumpAt = -9;
      } else {
        hero.x += (l.x - hero.x) * min(1, dt * 16);
        hero.y += (keys.up - keys.down) * 5.2 * dt;
        hero.pose = 'climb';
        hero.v = (keys.up - keys.down) * 3;
        if (hero.y >= l.y1) {
          hero.y = l.y1;
          A.ladder = null;
          A.vy = 0;
        }
        if (hero.y <= l.y0) {
          hero.y = l.y0;
          A.ladder = null;
        }
        return;
      }
    } else if (
      lad &&
      ((keys.up && hero.y < lad.y1 - 0.2) || (keys.down && hero.y > lad.y0 + 0.3)) &&
      !want &&
      now - A.last < 9
    ) {
      if (keys.down || !A.on || lad.rope || abs(lad.x - hero.x) < 0.3) {
        A.ladder = lad;
        A.on = null;
        A.vx = A.vy = 0;
        return;
      }
    }
    const rope = L.ropes.find(
      (r) =>
        r.zone === z &&
        !A.on &&
        A.ropeOff < now &&
        hypot(r.x + sin(r.a) * r.L - hero.x, r.y - cos(r.a) * r.L - hero.y - r.hold) < 0.6,
    );
    if (A.rope) {
      const r = A.rope;
      r.w += (((-G1 * 0.75) / r.L) * sin(r.a) + (want * 5.5) / r.L) * dt;
      r.w *= 1 - dt * 0.25;
      r.a = clamp(r.a + r.w * dt, -1.25, 1.25);
      const h = r.hand(r.a);
      hero.x = h[0];
      hero.y = h[1];
      hero.pose = 'swing';
      hero.swingA = r.a;
      if (now - A.jumpAt < 0.1) {
        A.rope = null;
        A.ropeOff = now + 0.5;
        A.vx = cos(r.a) * r.w * r.L * 1.15;
        A.vy = sin(r.a) * r.w * r.L + JUMP * 0.55;
        A.jumpAt = -9;
      }
      return;
    }
    if (rope && A.vy < 6) {
      A.rope = rope;
      rope.a = clamp((hero.x - rope.x) / rope.L, -0.9, 0.9);
      rope.w = A.vx / rope.L;
      return;
    }
    if (now - A.jumpAt < 0.14 && now - A.groundAt < 0.11) {
      A.vy = JUMP;
      A.on = null;
      A.groundAt = A.jumpAt = -9;
      hero.sq = -0.5;
      G.puff?.(hero.x, hero.y);
    }
    if (!A.on) {
      A.vy -= (A.vy > 0 && A.held ? G1 : G2 * (A.vy > 0 ? 1.7 : 1)) * dt;
      A.vy = max(A.vy, -26);
    }
    const oy = hero.y;
    hero.x = clamp(hero.x + A.vx * dt, Z[0].cx - Z[0].bw * 0.47, Z[N - 1].cx + Z[N - 1].bw * 0.46);
    const all = (G.ledges ||= []);
    if (A.on) {
      const l = A.on;
      if (keys.down && !l.ground && now - A.downAt < 0.12) {
        A.on = null;
        A.drop = now + 0.22;
        A.dropped = l;
        A.vy = -3;
      } else if (l.has(hero.x)) {
        hero.y = l.at(hero.x);
      } else {
        const n = all
          .filter((o) => o !== l && o.has(hero.x) && abs(o.at(hero.x) - oy) < 0.5)
          .sort((a, b) => abs(a.at(hero.x) - oy) - abs(b.at(hero.x) - oy))[0];
        if (n) {
          A.on = n;
          hero.y = n.at(hero.x);
        } else {
          A.on = null;
          A.vy = 0;
        }
      }
    }
    if (!A.on) {
      hero.y += A.vy * dt;
      if (A.vy <= 0) {
        let best = null,
          by = -1e9;
        for (const l of all) {
          if (!l.has(hero.x) || (l === A.dropped && now < A.drop)) continue;
          const y = l.at(hero.x);
          if (oy >= y - 0.22 && hero.y <= y && y > by) {
            best = l;
            by = y;
          }
        }
        if (best) {
          hero.y = by;
          hero.sq = clamp(-A.vy / 18, 0.2, 1);
          A.on = best;
          A.vy = 0;
          best.land?.(hero.x, G);
        }
      }
    }
    if (A.on) {
      A.groundAt = now;
      A.on.press?.(hero.x);
      {
        const l = A.on;
        if (l.has(hero.x, -0.25)) A.safe = [hero.x, hero.y];
      }
      hero.z = A.on.z;
    }
    hero.v = A.vx;
    hero.pose = A.on
      ? abs(A.vx) > 0.7
        ? 'run'
        : keys.up
          ? 'look'
          : keys.down
            ? 'land'
            : 'idle'
      : A.vy > 1
        ? 'up'
        : 'down';
    // off the bottom of the page: the pencil draws something bouncy and nothing is lost
    if (hero.y < Z[A.i].floor) {
      G.net = { x: hero.x, y: Z[A.i].floor - 0.2, t: 0 };
      P.busy = 0.5;
      P.tx = hero.x + 0.8;
      P.ty = Z[A.i].floor - 0.2;
      A.vx = A.vy = 0;
      hop(A.safe[0], A.safe[1], () => {
        A.vy = 0;
        A.on = null;
      });
      help();
    }
    let best = A.i;
    for (const o of Z) if (abs(hero.x - o.cx) < abs(hero.x - Z[best].cx) - 1) best = o.i;
    if (best !== A.i) {
      A.i = best;
      Z[best].enter?.(G);
      A.t = 0;
    }
  };
  // fall twice from the same place and the pencil draws you a way across
  const falls = [];
  const help = () => {
    const [sx, sy] = A.safe,
      d = hero.face || 1;
    falls.push([sx, G.time]);
    if (falls.length > 6) falls.shift();
    if (falls.filter(([x, t]) => abs(x - sx) < 3.5 && G.time - t < 60).length < 2) return;
    let best = null,
      bs = 1e9;
    const r0 = Z[A.i].route;
    let t0 = 0,
      bd = 1e9;
    for (let t = 0; t < r0.t; t += 0.1) {
      const p = r0.at(t);
      if (!p.ground) continue;
      const e = hypot(p.x - sx, (p.y - sy) * 0.6);
      if (e < bd) {
        bd = e;
        t0 = t;
      }
    }
    for (const [zi, from, to] of [
      [A.i, t0, d > 0 ? r0.t : 0],
      [A.i + d, d > 0 ? 0 : Z[A.i + d]?.route.t, d > 0 ? Z[A.i + d]?.route.t : 0],
    ]) {
      const r = Z[zi]?.route;
      if (!r || (best && bs < 1.1)) continue;
      for (let t = from; d > 0 ? t < to : t > to; t += 0.1 * d) {
        const p = r.at(t);
        if (!p.ground) continue;
        const dx = (p.x - sx) * d,
          dy = abs(p.y - sy);
        if (dx < 2 || dx > 18) continue;
        const k = dy / dx + dx * 0.03;
        if (k < bs) {
          bs = k;
          best = [p.x, p.y + 0.03];
          if (dy / dx < 0.85) break;
        }
      }
    }
    if (!best) return;
    falls.length = 0;
    const n = 16,
      z0 = Z[A.i].z,
      line = { pts: [], a: 1, age: 0, z: z0, seed: 3 + (G.time % 9), ink: BLUE, make: 0 };
    const full = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n;
      return [
        mix(sx - d * 0.4, best[0], k),
        mix(sy, best[1], smooth(k)) - sin(k * PI) * 0.22 * min(1, 2 / (0.3 + abs(best[1] - sy))),
      ];
    });
    line.full = full;
    drawn.push(line);
    G.made = line;
  };
  const making = (dt) => {
    const m = G.made;
    if (!m) return;
    m.make += dt / 0.7;
    const k = min(m.full.length, 2 + Math.floor(m.make * m.full.length));
    m.pts = m.full.slice(0, k);
    const e = m.pts[k - 1];
    P.busy = 0.3;
    P.tx = e[0];
    P.ty = e[1];
    G.lines = 1;
    if (k >= m.full.length) {
      G.made = null;
      m.ledge = new Ledge(m.pts, { zone: Z[A.i], z: m.z, line: m });
      G.dirty = true;
    }
  };
  // while you play, the page scrolls along with you
  const fOf = (x) => {
    for (let i = 0; i < N - 1; i++) {
      const a = Z[i],
        b = Z[i + 1],
        l = a.cx + a.bw * 0.36,
        r = b.cx - b.bw * 0.36;
      if (x < l) return i;
      if (x < r) return i + (x - l) / (r - l);
    }
    return N - 1;
  };
  const follow = () => {
    const y = fOf(hero.x) * stepOf();
    if (abs(y - scrollY) > 1) {
      G.own = performance.now();
      scrollTo({ top: y, behavior: 'instant' });
    }
  };

  /* lines you draw are real: they hold him up, for a while */
  const drawn = [];
  const redraw = () => {
    lines.clear();
    for (const d of drawn)
      if (d.pts.length > 1) {
        lines.z = d.z;
        lines.line(d.pts, { w: 0.1, ink: d.ink, press: 1.2 * d.a, seed: d.seed });
        lines.line(
          d.pts.map(([a, b]) => [a + 0.03, b - 0.05]),
          { w: 0.05, ink: d.ink, press: 0.7 * d.a, seed: d.seed + 9 },
        );
      }
    lines.send();
  };
  const commit = (d) => {
    const pts = [];
    let lx = -1e9;
    const L0 = d.pts[0][0] <= d.pts[d.pts.length - 1][0] ? d.pts : [...d.pts].reverse();
    for (const p of L0)
      if (p[0] > lx + 0.04) {
        pts.push(p);
        lx = p[0];
      }
    if (pts.length < 2 || pts[pts.length - 1][0] - pts[0][0] < 0.7) return;
    d.ledge = new Ledge(pts, { zone: Z[A.i], z: d.z, line: d });
    G.dirty = true;
    if (A.mode === 'auto' && !A.hop && !A.run && !still) {
      const l = d.ledge,
        near0 = abs(l.x0 - hero.x) <= abs(l.x1 - hero.x),
        x = near0 ? l.x0 + 0.3 : l.x1 - 0.3;
      hop(x, l.at(x), () => {
        A.run = { l, x, dir: near0 ? 1 : -1 };
      });
    }
  };
  const ledgesNow = () => {
    const all = [];
    for (const z of Z) if (abs(z.i - A.i) <= 1) all.push(...z.ledges);
    for (const d of drawn) if (d.ledge) all.push(d.ledge);
    G.ledges = all;
  };

  /* the eraser comes for the drawing, and the pencil puts it back */
  const E = {
    g: D.eraser(),
    x: 0,
    y: 0,
    a: 0,
    z: 0,
    state: 'rest',
    t: 0,
    next: 9,
    face: new Drawing({ max: 120, seed: 31 }),
  };
  {
    const h = Z[0].eraserHome || [0, 0, 0];
    E.x = h[0];
    E.y = h[1];
    E.a = h[2];
    E.g.position.set(E.x, E.y, Z[0].z);
    E.g.rotation.z = E.a;
    E.g.visible = !!Z[0].eraserHome;
    const m = E.face.mesh();
    m.renderOrder = 70;
    E.face.mat.depthTest = false;
    ink.add(m);
    G.E = E;
  }
  const wounds = [];
  const eraser = (dt) => {
    const h = Z[0].eraserHome;
    if (!h || band) return;
    const active = A.i === 0 && f < 0.5;
    E.t += dt;
    if (E.state === 'rest') {
      E.next -= active ? dt : 0;
      if (E.next < 0 && !still) {
        const l = Z[0].letters[[9, 3, 7, 5, 8, 1][(E.n = (E.n || 0) + 1) % 6]];
        E.aim = [l.x + l.w * 0.55, l.y + l.h * 0.42];
        E.state = 'come';
        E.t = 0;
        E.from = [E.x, E.y, E.a];
      }
    }
    if (E.state === 'come') {
      const k = smooth(clamp(E.t / 1.5));
      E.x = mix(E.from[0], E.aim[0] - 1.4, k);
      E.y = mix(E.from[1], E.aim[1], k) + sin(k * PI) * 0.4;
      E.a = mix(E.from[2], 0.5, k);
      E.z = sin(k * PI) * 1.2;
      if (k >= 1) {
        E.state = 'rub';
        E.t = 0;
      }
    } else if (E.state === 'rub') {
      const k = E.t * 7.5;
      E.x = E.aim[0] + sin(k) * 1.25;
      E.y = E.aim[1] + E.t * 0.5 - 0.5;
      E.a = 0.5 + cos(k) * 0.1;
      E.z = 0;
      const p = [E.x - 1.1, E.y - 0.55];
      const w = wounds[wounds.length - 1];
      if (
        !w ||
        w.done ||
        hypot(w.pts[w.pts.length - 1][0] - p[0], w.pts[w.pts.length - 1][1] - p[1]) > 0.18
      ) {
        if (!w || w.done) wounds.push({ pts: [p], a: 1, heal: 0 });
        else w.pts.push(p);
      }
      if (Math.random() < dt * 22) G.crumb?.(p[0], p[1]);
      if (E.t > 2.1 || A.stomp) {
        A.stomp = 0;
        wounds.forEach((w) => {
          w.done = 1;
        });
        E.state = 'go';
        E.t = 0;
        E.from = [E.x, E.y, E.a];
        P.busy = 2.2;
      }
    } else if (E.state === 'go') {
      const k = smooth(clamp(E.t / 1.3));
      E.x = mix(E.from[0], h[0], k);
      E.y = mix(E.from[1], h[1], k);
      E.a = mix(E.from[2], h[2], k);
      E.z = sin(k * PI) * 1.0;
      if (k >= 1) {
        E.state = 'rest';
        E.next = 17;
      }
    }
    for (const w of wounds)
      if (w.done) {
        w.heal += dt / 1.9;
        const n = Math.floor(w.heal * w.pts.length);
        if (w.pts.length > n + 1 && P.busy > 0) {
          const p = w.pts[min(w.pts.length - 1, n)];
          P.tx = p[0] + sin(G.time * 34) * 0.22;
          P.ty = p[1] + cos(G.time * 29) * 0.3;
        }
      }
    while (wounds[0]?.heal > 1.02) wounds.shift();
    rubs.clear();
    for (const w of wounds) {
      rubs.z = Z[0].z;
      const n = Math.floor(clamp(w.heal) * w.pts.length),
        p = w.pts.slice(n);
      if (p.length > 1) rubs.line(p, { w: 0.95, kind: RUB, taper: 0, seed: 0, press: 0.97 });
    }
    rubs.send();
    E.g.position.set(E.x, E.y, Z[0].z + E.z);
    E.g.rotation.z = E.a;
    const d = E.face.clear(),
      c = cos(E.a),
      s = sin(E.a),
      at = (a, b) => [E.x + a * c - b * s, E.y + a * s + b * c];
    d.z = Z[0].z + E.z + 1.155;
    const mad = E.state === 'rub' || E.state === 'come';
    for (const k of [-1, 1]) {
      d.line([at(-1.5 + k * 0.26, 0.16), at(-1.5 + k * 0.26, 0.02)], { w: 0.12, taper: 0, press: 1.5 });
      d.line([at(-1.5 + k * 0.46, 0.5 - (mad ? 0 : 0.06)), at(-1.5 + k * 0.12, 0.34 + (mad ? 0 : 0.08))], {
        w: 0.07,
        taper: 0,
        press: 1.4,
      });
    }
    d.line([at(-1.74, -0.42), at(-1.62, -0.3), at(-1.38, -0.3), at(-1.26, -0.42)], {
      w: 0.07,
      taper: 0,
      press: 1.4,
    });
    d.t = 1e6;
    d.send();
  };

  /* the bomb: whatever it goes off next to is drawn another way from then on */
  let blast = null;
  G.bang = (x, y) => {
    if (blast) {
      setStyle(0, style);
    }
    style = (style + 1) % STYLES.length;
    setStyle(1, style);
    blast = { x, y, t: 0 };
    U.uBlast.value.set(x, y, 0, 1);
    G.shake = 1;
    const d = hypot(hero.x - x, hero.y - y);
    if (A.mode === 'play' && d < 4.5 && !A.hop) {
      A.vx = Math.sign(hero.x - x || 1) * 11;
      A.vy = 19;
      A.on = A.ladder = A.rope = null;
    }
  };
  const blasting = (dt) => {
    if (!blast) return;
    blast.t += dt;
    const k = blast.t / 1.5;
    U.uBlast.value.z = 46 * k * k * 0.7 + 24 * k;
    U.uBlast.value.w = clamp(1.2 - k);
    if (k >= 1) {
      setStyle(0, style);
      U.uBlast.value.set(0, 0, -1, 0);
      blast = null;
    }
  };
  G.style = () => style;
  G.setStyle = (i) => {
    style = i;
    setStyle(0, i);
  };

  /* the pointer is the pencil */
  const M = { x: 0, y: 0, in: 0, down: null, moved: -99 },
    ray = new T.Raycaster(),
    flat = (x, y, z) => {
      ray.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, cam);
      const o = ray.ray.origin,
        d = ray.ray.direction,
        k = (z - o.z) / d.z;
      return [o.x + d.x * k, o.y + d.y * k];
    };
  const hand = (dt) => {
    const z = Z[A.i].z;
    let on = 0,
      tx = P.x,
      ty = P.y,
      tz = 0;
    P.busy = max(0, P.busy - dt);
    if (P.busy > 0) {
      on = 1;
      tx = P.tx;
      ty = P.ty;
    } else if (M.in && G.time - M.moved < 4 && !M.overText) {
      [tx, ty] = flat(M.x, M.y, z);
      on = 1;
      tz = M.down?.d ? 0 : 0.5;
    }
    const rest = Z[Math.round(fc)].rest || [
      Z[Math.round(fc)].cx + vw * 0.16,
      Z[Math.round(fc)].cy - (vw / cam.aspect) * 0.5 + 0.7,
    ];
    if (!on) {
      [tx, ty] = rest;
    }
    const far = hypot(tx - P.x, ty - P.y),
      k = 1 - Math.exp(-dt * (on ? (M.down?.d ? 60 : 22) : 5));
    if (still) {
      P.x = tx;
      P.y = ty;
      P.k = on;
    }
    P.x += (tx - P.x) * k;
    P.y += (ty - P.y) * k;
    P.k += (on - P.k) * (1 - Math.exp(-dt * 9));
    P.z += ((on ? tz : 0.36 + min(3, far * 0.4)) - P.z) * (1 - Math.exp(-dt * 14));
    pq.copy(lie).slerp(hold, P.k);
    pencil.quaternion.copy(pq);
    pencil.position.set(P.x, P.y, z + P.z);
  };
  G.P = P;
  G.busy = (x, y, t = 0.4) => {
    P.busy = max(P.busy, t);
    P.tx = x;
    P.ty = y;
  };

  /* one step of the world */
  const net = (dt) => {
    marks.clear();
    const n = G.net;
    if (n) {
      n.t += dt;
      const k = n.t;
      marks.z = Z[A.i].z;
      const s = 0.5 * Math.exp(-k * 4) * cos(k * 22);
      marks.line(
        Array.from({ length: 13 }, (_, i) => {
          const u = (i / 12) * 2 - 1;
          return [n.x + u * 1.5, n.y - (1 - u * u) * s];
        }),
        { w: 0.1, press: clamp(1.6 - k) * 1.2, ink: RED, seed: 4 },
      );
      for (const u of [-1.5, 1.5])
        marks.line(
          [
            [n.x + u, n.y],
            [n.x + u * 1.12, n.y - 0.7],
          ],
          { w: 0.08, press: clamp(1.6 - k), seed: 4 },
        );
      if (k > 1.6) G.net = null;
    }
    for (const z of Z) if (abs(z.i - fc) < 1.05) z.marks2?.(marks, G);
    marks.send();
  };
  const tick = (dt, show = true) => {
    G.time += dt;
    D.t = still ? 3 : G.time;
    D.dt = dt;
    const t = G.time;
    look.time = t;
    U.uTime.value = still ? 3 : t;
    f = pin ?? where();
    if (reduced) f = Math.round(f);
    fc = still || pin != null ? f : fc + (f - fc) * (1 - Math.exp(-dt * 9));
    if (abs(f - fc) < 0.0004) fc = f;
    if (G.dirty || !G.ledges || G.at !== A.i) {
      G.dirty = false;
      G.at = A.i;
      ledgesNow();
    }
    for (const z of Z) {
      const on = abs(z.i - fc) < 1.05 || abs(z.i - A.i) < 1;
      z.seen ??= -1;
      if (abs(z.i - fc) < 0.62 && z.seen < 0) z.seen = 0;
      if (z.seen >= 0) z.seen += dt;
      if (on) z.tick?.(dt, G);
      for (const d of z.art) {
        d.m.visible = on;
        d.t = d.t0 != null ? d.t0 : still || (pin != null && t > 2.2 && !q.has('early')) ? 1e6 : z.seen;
      }
    }
    if (A.mode === 'play') {
      heroPlay(dt);
      if (t - A.last > 8 && !keys.left && !keys.right && !still) {
        A.mode = 'auto';
        A.t = near();
        const p = Z[A.i].route.at(A.t);
        if (hypot(p.x - hero.x, p.y - hero.y) > 0.3) hop(p.x, p.y);
      } else if (show) follow();
    } else heroAuto(dt);
    lastF = f;
    const z = Z[A.i];
    hero.tear = z.tear?.(hero.x) ?? (z.i === 0 ? 0 : 1);
    {
      const h = z.height ? z.height(hero.x, hero.y) : hero.x < Z[0].right || z.i > 0 ? z.z : 0.02;
      hero.z += (h - hero.z) * min(1, dt * 14);
    }
    hero.lift = hero.pose === 'up' || hero.pose === 'down' ? 1 : 0;
    const lp = M.in && G.time - M.moved < 5 ? flat(M.x, M.y, z.z) : [hero.x + hero.face * 3, hero.y + 1.3];
    hero.look2 = [clamp((lp[0] - hero.x) / 2.5, -1, 1), clamp((lp[1] - hero.y - 1.3) / 2.5, -1, 1)];
    hero.step(dt);
    for (const r of L.ropes)
      if (A.rope !== r && hero.pose !== 'swing') {
        r.w += ((-30 / r.L) * sin(r.a) - r.w * 0.9) * dt;
        r.a += r.w * dt;
      }
    eraser(dt);
    blasting(dt);
    making(dt);
    hand(dt);
    net(dt);
    for (const d of drawn) {
      d.age += dt;
      const a = d === M.down?.d ? 1 : clamp((26 - d.age) / 2);
      if (a !== d.a) {
        d.a = a;
        G.lines = 1;
      }
      if (a <= 0 && d.ledge) {
        d.ledge.on = false;
        G.dirty = true;
      }
    }
    while (drawn[0]?.a <= 0) drawn.shift();
    if (G.lines) {
      G.lines = 0;
      redraw();
    }
    if (show) draw(t);
  };
  const draw = (t) => {
    const e = frameAt(fc),
      s = (G.shake = max(0, (G.shake || 0) - 0.04)) * 0.22;
    eye.x = e.x + sin(t * 71) * s;
    eye.y = e.y + cos(t * 63) * s;
    eye.w = e.w;
    if (band) {
      const m = max(0, 13.2 - eye.w / 2);
      eye.x = clamp((G.bx = mix(G.bx ?? hero.x, hero.x, still ? 1 : 0.03)), -m, m);
    }
    if (A.mode === 'play' && !band) {
      const o = hero.x - eye.x,
        m = eye.w * 0.4;
      if (abs(o) > m) eye.x += o - Math.sign(o) * m;
    }
    aim();
    D.light(eye.x, eye.y, t, max(eye.w, eye.w / cam.aspect) * 0.6);
    hero.draw(still);
    hero.place();
    const r = look.r;
    r.setRenderTarget(inkRT);
    r.setClearColor(0, 0);
    r.clear();
    r.render(ink, cam);
    r.setClearColor(0, 1);
    r.setRenderTarget(null);
    const need = STYLES[style].a[3] > 0 || STYLES[style].b[0] > 0 || blast;
    if (!need && inkRT.texture.generateMipmaps) inkRT.texture.generateMipmaps = false;
    else if (need) inkRT.texture.generateMipmaps = true;
    look.render(scene, cam);
    if (!band) {
      const pale = style === 5 && fc < 0.5;
      if (pale !== G.pale) root.classList.toggle('pale', (G.pale = pale));
      const here = Math.round(fc);
      for (const b of boxes) {
        over(b, abs(b.zone.i - fc) < 0.62);
        if (b.here !== (b.zone.i === here)) {
          b.here = b.zone.i === here;
          b.el.classList.toggle('here', b.here);
        }
      }
    }
  };

  /* hands and keys */
  const wake = () => {
      touched = true;
      lastMove = G.time;
    },
    take = () => {
      wake();
      A.last = G.time;
      if (A.mode !== 'play') {
        A.mode = 'play';
        A.vx = 0;
        A.vy = 0;
        A.on = null;
        A.hop = null;
        A.run = null;
        A.ropeOff = 0;
        A.downAt = -9;
        hero.pose = 'idle';
        root.classList.add('playing');
      }
    };
  const KEY = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
      a: 'left',
      d: 'right',
      w: 'up',
      s: 'down',
      ' ': 'jump',
    },
    press = (k, down) => {
      if (still) return;
      if (down) take();
      A.last = G.time;
      if (k === 'jump' || k === 'up') {
        if (down && !A.held) {
          const lad =
            k === 'up' &&
            L.ladders.some((l) => abs(l.x - hero.x) < 0.42 && hero.y > l.y0 - 0.3 && hero.y < l.y1 - 0.2);
          if (!lad) A.jumpAt = G.time;
        }
        A.held = down ? 1 : 0;
        if (k === 'up') keys.up = down ? 1 : 0;
      } else {
        if (k === 'down' && down && !keys.down) A.downAt = G.time;
        keys[k] = down ? 1 : 0;
      }
    };
  if (!band) {
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = KEY[e.key.length === 1 ? e.key.toLowerCase() : e.key],
        on = e.target.closest?.('a,button');
      if (!k || still || (e.key === ' ' && (on || A.mode !== 'play'))) return;
      if ((k === 'up' || k === 'down') && A.mode !== 'play') return;
      if (e.key.length === 1 && e.key !== ' ' && A.mode !== 'play' && (k === 'up' || k === 'down')) return;
      e.preventDefault();
      if (!e.repeat) press(k, true);
    });
    addEventListener('keyup', (e) => {
      const k = KEY[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (k) press(k, false);
    });
    addEventListener('blur', () => {
      for (const k in keys) keys[k] = 0;
      A.held = 0;
    });
    const pad = document.querySelector('.pad');
    if (pad && touch && !still) {
      pad.hidden = false;
      for (const b of pad.children) {
        const k = b.dataset.key,
          go = (d) => (e) => {
            e.preventDefault();
            if (d)
              try {
                b.setPointerCapture(e.pointerId);
              } catch {}
            b.classList.toggle('on', d);
            press(k, d);
          };
        b.addEventListener('pointerdown', go(true));
        for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
          b.addEventListener(n, go(false));
        b.addEventListener('contextmenu', (e) => e.preventDefault());
      }
    }
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      wake();
      const p = flat(e.clientX, e.clientY, Z[A.i].z);
      M.in = 1;
      M.x = e.clientX;
      M.y = e.clientY;
      M.moved = G.time;
      M.down = { id: e.pointerId, x: e.clientX, y: e.clientY, p };
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    });
    addEventListener(
      'pointermove',
      (e) => {
        const list = e.getCoalescedEvents?.() || [],
          L0 = list.length ? list : [e];
        M.x = e.clientX;
        M.y = e.clientY;
        M.in = 1;
        M.moved = G.time;
        M.overText = !!e.target.closest?.('.box,.top,.pad');
        if (!M.down || e.pointerId !== M.down.id || still) return;
        const m = M.down;
        if (!m.d && hypot(e.clientX - m.x, e.clientY - m.y) > 7) {
          const z = Z[A.i];
          m.d = {
            pts: [m.p],
            a: 1,
            age: 0,
            z: z.z,
            seed: 1 + drawn.length * 3.3 + (G.time % 7),
            ink: [GREY, RED, BLUE, GOLD][(G.count = (G.count || 0) + 1) % 4],
          };
          drawn.push(m.d);
          if (drawn.length > 7) {
            drawn[0].age = 99;
          }
        }
        if (m.d) {
          for (const c of L0) {
            const p = flat(c.clientX, c.clientY, m.d.z),
              l = m.d.pts[m.d.pts.length - 1];
            if (hypot(p[0] - l[0], p[1] - l[1]) > 0.16 && m.d.pts.length < 220) m.d.pts.push(p);
          }
          G.lines = 1;
        }
      },
      { passive: true },
    );
    const lift = (e) => {
      const m = M.down;
      if (!m || e.pointerId !== m.id) return;
      M.down = null;
      if (m.d) commit(m.d);
      else if (e.type === 'pointerup') {
        const p = flat(e.clientX, e.clientY, hero.z),
          z = Z[A.i];
        if (hypot(p[0] - hero.x, p[1] - hero.y - 0.8) < 1.1) {
          if (A.mode === 'auto' && !A.hop && !A.run && !still) hop(hero.x + 0.01, hero.y);
          G.poke = G.time;
        } else if (z.i === 0 && hypot(p[0] - E.x, p[1] - E.y) < 1.8) {
          if (E.state === 'rest') E.next = -1;
        } else z.tap?.(p[0], p[1], G);
      }
      if (e.pointerType !== 'mouse') M.in = 0;
    };
    addEventListener('pointerup', lift);
    addEventListener('pointercancel', lift);
    document.documentElement.addEventListener('pointerleave', () => {
      M.in = 0;
    });
    addEventListener(
      'wheel',
      () => {
        wake();
        if (A.mode === 'play') {
          A.last = -99;
        }
      },
      { passive: true },
    );
    addEventListener(
      'touchmove',
      (e) => {
        if (!e.target.closest?.('.pad') && A.mode === 'play' && !M.down?.d) A.last = -99;
      },
      { passive: true },
    );
    document.addEventListener('focusin', (e) => {
      const b = boxes.find((b) => b.el.contains(e.target));
      if (b && b.zone.i !== Math.round(where())) {
        scrollTo({ top: b.zone.i * stepOf(), behavior: 'instant' });
        if (still) later();
      }
    });
    document.addEventListener('click', (e) => {
      const b = e.target.closest?.('[data-do]'),
        a = e.target.closest?.('a[href="#top"]');
      if (a) {
        e.preventDefault();
        glide(0);
      }
      if (b) {
        wake();
        for (const z of Z) z.act?.(b.dataset.do, G);
        if (still) settle();
      }
    });
  }
  let gl0 = 0;
  const glide = (i) => {
    cancelAnimationFrame(gl0);
    const a = scrollY,
      y = i * stepOf(),
      T0 = performance.now(),
      D1 = still ? 1 : 900 + (260 * abs(y - a)) / stepOf();
    const g = (n) => {
      const k = clamp((n - T0) / D1);
      scrollTo({ top: mix(a, y, smooth(k)), behavior: 'instant' });
      if (k < 1) gl0 = requestAnimationFrame(g);
    };
    gl0 = requestAnimationFrame(g);
  };
  G.glide = glide;

  G.step = (dt) => tick(dt, false);
  /* clocks */
  let last = 0,
    slow = 0;
  const adapt = (raw) => {
      if (raw > 1.5 || document.hidden) return;
      raw = min(raw, 0.5);
      slow = raw > 1 / 38 ? slow + raw : max(0, slow - raw * 0.5);
      if (slow > 1.4 && look.scale > 0.5) {
        slow = -1;
        look.scale = max(0.5, look.scale * 0.82);
        if (look.scale < 0.75) look.samples = 2;
        fit();
      }
    },
    seenBand = () => !(band && scrollY > H + 40);
  const frame = (now) => {
      const raw = Math.max(0, now - last) / 1000;
      last = now;
      if (seenBand()) {
        let dt = clamp(raw, 0.001, 0.1);
        while (dt > 0.034) {
          tick(0.034, false);
          dt -= 0.034;
        }
        tick(max(dt, 0.001));
        adapt(raw);
      }
      requestAnimationFrame(frame);
    },
    run = (n) => {
      for (let i = 0; i < n; i++) tick(0.05, i === n - 1);
    },
    settle = () => run(1);
  let queued = 0;
  const later = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => run(2));
  };
  const wrap = () => {
    for (const b of boxes) {
      const w = document.createTreeWalker(b.el, NodeFilter.SHOW_TEXT),
        T0 = [];
      while (w.nextNode()) if (w.currentNode.data.trim()) T0.push(w.currentNode);
      for (const n of T0) {
        const s = document.createElement('span');
        s.className = 'pr';
        n.replaceWith(s);
        s.append(n);
      }
    }
  };
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 900))]);
  root.classList.add('set');
  fit();
  if (!band) {
    write();
    wrap();
  }
  plan();
  if (still && pin == null) for (const z of Z) z.settle?.(G);
  const place = (i) => {
    A.i = i;
    const z = Z[i];
    A.t = z.route.marks?.pose ?? z.marks.go;
    A.hop = A.run = null;
    hero.J = null;
    hero.shown = 1;
  };
  if (pin != null) {
    fc = f = pin;
    place(Math.round(pin));
    if (q.has('early')) A.t = 0;
    for (const z of Z) if (abs(z.i - pin) < 1.1) z.settle?.(G);
    run(+(q.get('warm') || 40));
    root.classList.add('lit');
    window.world = { run, G, A, hero, bang: () => G.bang(hero.x, hero.y) };
    window.photograph = (u, n = 20) => {
      pin = u;
      fc = f = u;
      place(Math.round(u));
      for (const z of Z) if (abs(z.i - u) < 1.1) z.settle?.(G);
      run(n);
      return [look.tris, look.calls];
    };
    document.title += ' ready';
  } else if (still) {
    const show = () => {
      const i = Math.round(where());
      if (i !== A.i || !hero.J) place(i);
      run(3);
    };
    fc = where();
    place(band ? 0 : Math.round(fc));
    run(3);
    root.classList.add('lit');
    window.world = { run, G, A, hero };
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(queued);
        queued = requestAnimationFrame(show);
      },
      { passive: true },
    );
  } else {
    fc = where();
    const i = Math.round(fc);
    if (i) place(i);
    tick(0.016);
    root.classList.add('lit');
    last = performance.now();
    requestAnimationFrame(frame);
    window.world = { run, G, A, hero, keys, press };
  }
  addEventListener('resize', () => {
    if (!band && innerWidth < innerHeight * 0.92 !== tall) return location.reload();
    const s = where();
    fit();
    if (still || pin != null) later();
    else if (W) tick(0.001);
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });
}
