// Walking through it. Scrolling goes along the path, keys go anywhere, dragging looks around.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { Type } from './type.js';
import { place, ground, INK, shore, ROW } from './place.js';

const root = document.documentElement,
  canvas = document.querySelector('.page'),
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('still'),
  $ = (s) => document.querySelector(s),
  acts = [...document.querySelectorAll('.act')],
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const DAY = {
    paper: '#ffd8cb',
    ink: ['#3b0d3f', '#1d3fd1', '#d92b14', '#a85a00', '#2f78b5', '#8d4a7c', '#e0430b', '#3b0d3f'],
  },
  NIGHT = {
    paper: '#1a0a2e',
    ink: ['#ffc9bd', '#8fa6ff', '#ff7a5c', '#ffc04a', '#a9dcff', '#cfb6e6', '#ff7a30', '#ffc9bd'],
  };
/* the walk: stops, and the way from each to the next. eye: how high you are. v: the angle of view, h: half the angle that must fit across */
const STOPS = [
  { p: [-2, 66], q: [-2, 64], eye: 6.2, look: [-1, 13.0, -8], v: 31, h: 20.5, near: 1 },
  {
    p: [1, -36],
    q: [4.6, -43],
    eye: 3.4,
    look: [4.2, 7.6, -60],
    look2: [8.4, 7.2, -60],
    v: 46,
    h: 17,
    tall: [
      [8, 9.6, -60],
      [10.4, 8.4, -60],
    ],
  },
  {
    p: [24, -145],
    q: [27, -146],
    eye: 4.6,
    look: [60, 9.5, -147],
    v: 44,
    h: 21,
    tall: [
      [62, 8.5, -152],
      [70, 9, -143],
    ],
  },
  {
    p: [-8, -190],
    q: [-8.8, -190.7],
    eye: 9.6,
    look: [-34.6, 32.4, -207],
    v: 41,
    h: 25,
    tall: [[-34.6, 24, -212.5]],
  },
  { p: [19, -204], q: [20.5, -204.3], eye: 3.4, look: [140, 13.5, -219], v: 40, h: 19 },
];
const LEGS = [
  [
    [-2, 64],
    [-14, 40],
    [-32, 14],
    [-38, -10],
    [-36, -24],
    [-22, -35],
    [-8, -37],
    [1, -36],
  ],
  [
    [4.6, -43],
    [0.6, -56],
    [1, -75],
    [-1, -95],
    [1, -110],
    [5, -121],
    [14, -133],
    [24, -145],
  ],
  [
    [27, -146],
    [16, -162],
    [4, -180],
    [-8, -190],
  ],
  [
    [-8.8, -190.7],
    [8, -198],
    [19, -204],
  ],
].map(
  (L) =>
    new T.CatmullRomCurve3(
      L.map(([x, z]) => V(x, 0, z)),
      false,
      'centripetal',
    ),
);
const CAT = [
    [7.6, 37],
    [2.4, -50],
    [47, -146.8],
    [-19.6, -200.9],
    [32.5, -200.5],
  ],
  FACES = [null, null, 1.35, null, 1.3];

const NIGHTFALL = (s) => smooth(1.46, 1.86, s) * (1 - smooth(3.35, 3.8, s));

function begin() {
  const box = document.createElement('textarea'),
    plain = (v) =>
      typeof v === 'string' ? ((box.innerHTML = v), box.value) : Array.isArray(v) ? v.map(plain) : v,
    words = Object.fromEntries(
      Object.entries(JSON.parse($('#typed').textContent)).map(([k, v]) => [k, plain(v)]),
    ),
    kind = new Type(canvas, { day: DAY, night: NIGHT, keep: PIN }),
    W = place(words),
    cam = new T.PerspectiveCamera(30, 1.6, 0.3, 900),
    U = W.U,
    C = kind.U,
    r = rng(5),
    w = {
      t: 0,
      u: +(Q.get('u') || 0),
      W,
      kind,
      free: V(),
      yaw: 0,
      pitch: 0,
      vy: 0,
      vp: 0,
      zoom: 1,
      keys: {},
      force: { night: null, rain: null },
      front: 0,
      rain: 0,
      bang: 99,
      bangs: 0,
      lit: -1,
      rings: [],
      said: [],
      odd: -1,
      mouse: [-9, -9],
    };
  cam.layers.enable(1);
  kind.texts(W.pages.map((p) => p.text));
  const gl = kind.r.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : 7937),
    );
  acts.forEach((a) => {
    const h = document.createElement('div');
    h.className = 'hold';
    h.append(...a.childNodes);
    a.append(h);
  });
  root.classList.add('lit');
  if (PIN || still) root.classList.add('now');
  let vw = 0,
    vh = 0,
    dpr = 1,
    tall = false,
    tops = [],
    fine = 1;
  const size = () => {
      vw = canvas.clientWidth || innerWidth;
      vh = canvas.clientHeight || innerHeight;
      tall = vw / vh < 0.9;
      dpr = Math.min(devicePixelRatio || 1, 3);
      fit();
    },
    fit = () => {
      const cw = (tall ? vw / 84 : clamp(vw / 218, 5.6, 9)) * w.zoom * fine;
      kind.size(vw, vh, dpr, vw / cw);
    },
    measure = () => {
      tops = acts.map((a) => {
        const b = a.getBoundingClientRect();
        return [b.top + scrollY, b.height];
      });
    };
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
  let at = [0, 0, 0];

  const eye = V(),
    dir = V(),
    d2 = V(),
    tmp = V(),
    tmp2 = V(),
    pos = V();
  const lookOf = (i, h) => {
    const s = STOPS[i],
      a = tall && s.tall ? s.tall[0] : s.look,
      b = tall && s.tall ? s.tall[1] || a : s.look2 || a;
    return tmp2.set(mix(a[0], b[0], h), mix(a[1], b[1], h), mix(a[2], b[2], h));
  };
  function stand() {
    const [i, h, x] = at,
      s = STOPS[i],
      n = STOPS[i + 1] || s,
      k = x * x * (3 - 2 * x);
    let v = s.v,
      hh = s.h,
      high = s.eye;
    if (x > 0 && LEGS[i]) {
      LEGS[i].getPointAt(clamp(k), pos);
      LEGS[i].getPointAt(clamp(k + 0.1), tmp);
      high =
        mix(s.eye, n.eye, smooth(0.6, 1, x)) +
        (mix(3.2, 3.2, x) - mix(s.eye, n.eye, smooth(0.6, 1, x))) * smooth(0, 0.3, x) * smooth(1, 0.7, x);
      v = mix(mix(s.v, 52, smooth(0, 0.3, x)), n.v, smooth(0.65, 1, x));
      hh = mix(mix(s.h, 24, smooth(0, 0.3, x)), n.h, smooth(0.65, 1, x));
    } else {
      pos.set(mix(s.p[0], s.q[0], h), 0, mix(s.p[1], s.q[1], h));
    }
    pos.y = ground(pos.x, pos.z) + high;
    if (x > 0 && LEGS[i]) {
      let g = 0;
      for (const o of [-1, 0, 1]) {
        LEGS[i].getPointAt(clamp(k + o * 0.03), tmp2);
        g += ground(tmp2.x, tmp2.z) / 3;
      }
      pos.y = g + high;
    }
    dir.copy(lookOf(i, h)).sub(pos).normalize();
    if (x > 0 && LEGS[i]) {
      tmp.y = Math.max(ground(tmp.x, tmp.z) + 4.2, pos.y - 1.6);
      d2.copy(tmp).sub(pos).normalize();
      const b = lookOf(i + 1, 0)
        .clone()
        .sub(pos)
        .normalize();
      const a = dir.clone();
      dir
        .copy(a)
        .lerp(d2, smooth(0, 0.28, x))
        .lerp(b, smooth(0.62, 1, x))
        .normalize();
    }
    // off on your own
    const f = w.free;
    eye.copy(pos).add(f);
    if (f.lengthSq() > 0.01) {
      for (const b of W.walls) {
        tmp.copy(eye).applyMatrix4(b.m);
        if (Math.abs(tmp.x) < b.W && Math.abs(tmp.z) < b.D) {
          const px = b.W - Math.abs(tmp.x),
            pz = b.D - Math.abs(tmp.z);
          if (px < pz) tmp.x = Math.sign(tmp.x) * b.W;
          else tmp.z = Math.sign(tmp.z) * b.D;
          tmp.applyMatrix4(b.m.clone().invert());
          f.x += tmp.x - eye.x;
          f.z += tmp.z - eye.z;
          eye.x = tmp.x;
          eye.z = tmp.z;
        }
      }
      eye.x = Math.min(eye.x, shore(eye.z) + 1);
      eye.y = Math.max(ground(eye.x, eye.z), 0.2) + mix(high, 3, clamp(f.length() / 6));
    }
    let yaw = Math.atan2(-dir.x, -dir.z) + w.yaw + (still ? 0 : Math.sin(w.t * 0.23) * 0.006),
      pitch = Math.asin(clamp(dir.y, -1, 1)) + w.pitch;
    pitch = clamp(pitch, -1.2, 1.3);
    w.dirYaw = yaw;
    cam.position.copy(eye);
    cam.rotation.set(pitch, yaw, 0, 'YXZ');
    const asp = vw / vh,
      need = 2 * Math.atan(Math.tan(hh / 57.3) / asp) * 57.3;
    cam.fov = Math.min(88, Math.max(v, need));
    cam.aspect = (kind.cols * kind.cw) / (kind.rows * kind.ch);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    cam.getWorldDirection(dir);
    // the closer the wall, the bigger the type
    let near = 99;
    for (const b of W.walls) {
      tmp.copy(eye).applyMatrix4(b.m);
      d2.copy(dir).transformDirection(b.m);
      let t0 = 0,
        t1 = 99;
      for (const [o, d, e] of [
        [tmp.x, d2.x, b.W - 0.9],
        [tmp.z, d2.z, b.D - 0.9],
      ]) {
        if (Math.abs(d) < 1e-5) {
          if (Math.abs(o) > e) t1 = -1;
          continue;
        }
        const a = (-e - o) / d,
          c = (e - o) / d;
        t0 = Math.max(t0, Math.min(a, c));
        t1 = Math.min(t1, Math.max(a, c));
      }
      if (t1 > t0 && t0 > 0) near = Math.min(near, t0);
    }
    const want = near < 6.5 ? 2 : near < 11 ? 1.5 : 1;
    if (want !== w.zoom && w.t - (w.zt || -9) > 0.5) {
      w.zoom = want;
      w.zt = w.t;
      fit();
      cam.aspect = (kind.cols * kind.cw) / (kind.rows * kind.ch);
      cam.updateProjectionMatrix();
    }
  }
  const proj = (p, m) => {
    tmp.copy(p);
    if (m) tmp.applyMatrix4(m);
    tmp.applyMatrix4(cam.matrixWorldInverse);
    if (tmp.z > -0.4) return null;
    tmp.applyMatrix4(cam.projectionMatrix);
    return [(tmp.x * 0.5 + 0.5) * kind.cols, (0.5 - tmp.y * 0.5) * kind.rows];
  };
  // give every wall in view its lines, set to the width it has right now
  function typeset() {
    W.pages.forEach((p, i) => {
      const s = C.uSlot.value[i];
      if (!p.corners) {
        if (kind.pages[i].width < 0) kind.wrap(i, 96);
        s.set(i === 47 ? 0 : 0, 0, 96, 0);
        return;
      }
      let x0 = 1e9,
        x1 = -1e9,
        y0 = 1e9,
        any = 0;
      for (const c of p.corners) {
        const q = proj(c, p.node?.matrixWorld);
        if (!q) {
          x0 = Math.min(x0, 0);
          x1 = Math.max(x1, kind.cols);
          y0 = Math.min(y0, 0);
          continue;
        }
        any++;
        x0 = Math.min(x0, q[0]);
        x1 = Math.max(x1, q[0]);
        y0 = Math.min(y0, q[1]);
      }
      if (!any || x1 < 0 || x0 > kind.cols) return;
      x0 = clamp(x0, 0, kind.cols);
      x1 = clamp(x1, 0, kind.cols);
      const n = Math.max(3, Math.floor(x1 - x0 - 1.6));
      s.set(Math.round(x0 + 0.6), Math.round(Math.max(y0, -0.5) + 0.8), n, 0);
      kind.wrap(i, Math.min(250, Math.max(8, n)));
      s.z = Math.max(8, n);
    });
    {
      const S = proj(V().copy(eye).addScaledVector(U.uSun.value, 300)),
        s = C.uSlot.value[47];
      if (S) s.set(Math.round(S[0]) - 48, Math.round(S[1]) - 20, 96, 0);
    }
  }

  const say = (o, s, ink = 2, up = 4) => {
    w.said = w.said.filter((q) => q.o !== o);
    w.said.push({ o, s, ink, up, t: w.t });
  };
  const ring = (x, y, k = 1) => {
    w.rings.push({ x: x * dpr, y: (vh - y) * dpr, t: w.t, k });
    if (w.rings.length > 4) w.rings.shift();
  };
  const ringAt = (p, k) => {
    const q = proj(p);
    if (q) ring((q[0] * kind.cw) / dpr, (q[1] * kind.ch) / dpr, k);
  };
  const cat = { p: V(CAT[0][0], 0, CAT[0][1]), a: 1, v: 0, sit: 1, hop: 9 };
  function boom() {
    w.lit = -1;
    w.bang = 0;
    w.bangs++;
    w.odd = (w.bangs - 1) % 3;
    w.oddAt = w.t;
    w.long = !w.long;
    w.flip = w.t + 16;
    W.tiles.forEach((g, k) => {
      const u = g.userData;
      if (u.y < 40) {
        u.f = 2.1 + k * 0.3;
        u.vy = 15 + r() * 11;
        u.vx = u.hx * 0.8 + (r() - 0.5) * 5;
        u.spin = (r() - 0.5) * 14;
      }
    });
    w.fizzHop = 0;
    const q = proj(W.bang.g.position),
      g = C.uBangP.value;
    q
      ? g.set(
          clamp(q[0], 0, kind.cols) * kind.cw,
          (kind.rows - clamp(q[1], 0, kind.rows)) * kind.ch + C.uH.value,
        )
      : g.set(kind.X / 2, kind.Y * 0.4);
  }
  const words0 = C.tText.value,
    meow = (() => {
      const a = words0.image.data,
        b = new Uint8Array(a.length),
        m = 'meow ',
        o = [...m].map((c) => (c === ' ' ? 0 : c.charCodeAt(0) - 32));
      let k = 0;
      for (let i = 0; i < a.length; i++) {
        b[i] = a[i] === 0 ? 0 : o[k++ % 4];
        if (a[i] === 0) k = 0;
      }
      const t = new T.DataTexture(b, words0.image.width, words0.image.height, T.RedFormat);
      t.needsUpdate = true;
      return t;
    })();

  function advance(dt) {
    w.t += dt;
    const K = w.keys,
      f = w.free,
      go = (K.w ? 1 : 0) - (K.s ? 1 : 0),
      side = (K.d ? 1 : 0) - (K.a ? 1 : 0),
      turn = (K.left ? 1 : 0) - (K.right ? 1 : 0);
    w.yaw += (turn * 1.5 + w.vy) * dt;
    w.pitch = clamp(w.pitch + w.vp * dt, -0.9, 0.9);
    const e = Math.exp(-dt * 4);
    if (!w.drag) {
      w.vy *= e;
      w.vp *= e;
    }
    if (go || side) {
      const s = Math.sin(w.dirYaw),
        c = Math.cos(w.dirYaw),
        v = dt * 9;
      f.x += (-s * go + c * side) * v;
      f.z += (-c * go - s * side) * v;
    }
    if (w.home) {
      const k = Math.exp(-dt * 3.2);
      f.multiplyScalar(k);
      w.yaw *= k;
      w.pitch *= k;
      if (f.length() + Math.abs(w.yaw) + Math.abs(w.pitch) < 0.02) w.home = false;
    }
    const [i, h, x] = at,
      s = i + x;
    const autoN = NIGHTFALL(s),
      autoR = smooth(0.95, 1.0, s) * smooth(1.55, 1.35, s) * (i === 1 ? smooth(0.45, 0.9, h + x * 3) : 1),
      tn = w.force.night ?? autoN,
      tr = w.force.rain ?? autoR;
    w.front =
      w.force.night == null && Math.abs(tn - w.front) < 0.25
        ? tn
        : w.front + clamp(tn - w.front, -dt * 0.45, dt * 0.45);
    w.rain += clamp(tr - w.rain, -dt * 0.8, dt * 0.8);
    const dark = w.front > 0.5;
    if (dark !== w.dark) {
      w.dark = dark;
      root.classList.toggle('night', dark);
    }
    w.bang += dt;
    if (w.lit >= 0) {
      w.lit += dt;
      if (w.lit > 1.9) boom();
    }
    const odd = w.t - (w.oddAt ?? -99);
    C.tText.value = w.odd === 0 && odd > 1.6 && odd < 17 ? meow : words0;
    w.floaty = w.odd === 1 && odd > 1.6 ? smooth(1.6, 5, odd) * smooth(20, 15, odd) : 0;
    w.starry = w.odd === 2 && odd > 2 && odd < 18;
    // the word: letters drop in, get called back up, or are blown off the hill
    {
      const n = w.long ? 5 : 3;
      if (i === 3 && w.t > (w.flip ??= w.t + 5)) {
        w.flip = w.t + 8;
        if (w.lit < 0) {
          w.long = !w.long;
          w.fizzHop = 0;
        }
      }
      w.fizzHop = (w.fizzHop ?? 9) + dt;
      w.tight = mix(w.tight ?? 1, w.long ? (tall ? 0.87 : 0.83) : 1, 1 - Math.exp(-dt * 5));
      w.fx = mix(w.fx ?? ROW.gap, (ROW.gap * (n - 1)) / 2, 1 - Math.exp(-dt * 5));
      for (const g of W.tiles) {
        const u = g.userData,
          k = u.k,
          on = k < 3 || w.long;
        if (u.f > 0) {
          u.f -= dt;
          u.vy -= 24 * dt;
          u.y += u.vy * dt;
          u.ox += u.vx * dt;
          u.rot += u.spin * dt;
          if (u.f <= 0) {
            u.y = on ? 26 + k * 7 : 70;
            u.vy = u.ox = u.rot = 0;
            u.hx = (k - (n - 1) / 2) * ROW.gap;
          }
          continue;
        }
        u.hx =
          u.y > 45
            ? (k - 2) * ROW.gap
            : mix(u.hx, (Math.min(k, on ? 9 : 2.6) - (n - 1) / 2) * ROW.gap, 1 - Math.exp(-dt * 5));
        if (on) {
          u.vy -= 46 * dt;
          u.y += u.vy * dt;
          if (u.y > 45) u.y = 45;
          if (u.y < 0) {
            u.y = 0;
            if (u.vy < -9) {
              if (i === 3) ringAt(g.position, 0.8);
              w.landed = k;
            }
            u.vy = u.vy < -4 ? -u.vy * 0.27 : 0;
            if (k === 4 && w.landed === 4) {
              w.landed = -1;
              if (i === 3) say(W.fizz, 'CATER!', INK.gold, 6);
            }
          }
        } else {
          u.vy = Math.min(60, u.vy + 40 * dt);
          u.y = Math.min(70, u.y + u.vy * dt);
        }
      }
    }
    // the cat is always a little ahead of you
    {
      const leg = LEGS[i];
      let tx, tz;
      if (x > 0.08 && x < 0.9 && leg) {
        const kk = x * x * (3 - 2 * x);
        leg.getPointAt(clamp(kk + 0.16), tmp);
        tx = tmp.x + 1.6;
        tz = tmp.z;
      } else {
        const c = CAT[x >= 0.9 ? i + 1 : i];
        [tx, tz] = c;
      }
      const dx = tx - cat.p.x,
        dz = tz - cat.p.z,
        d = Math.hypot(dx, dz),
        v = clamp(d * 1.4, 0, 26) * (d > 0.25 ? 1 : 0);
      cat.v = mix(cat.v, v, 1 - Math.exp(-dt * 5));
      if (d > 0.25) {
        cat.p.x += (dx / d) * Math.min(d, cat.v * dt);
        cat.p.z += (dz / d) * Math.min(d, cat.v * dt);
      }
      const to =
          d > 0.8
            ? Math.atan2(dx, dz)
            : (FACES[x >= 0.9 ? i + 1 : i] ?? Math.atan2(eye.x - cat.p.x, eye.z - cat.p.z) - 0.95),
        da = Math.atan2(Math.sin(to - cat.a), Math.cos(to - cat.a));
      cat.a += da * (1 - Math.exp(-dt * 6));
      cat.sit = mix(cat.sit, d > 0.8 ? 0 : 1, 1 - Math.exp(-dt * 5));
      cat.hop += dt;
    }
    for (const g of W.name) g.userData.hop += dt;
    for (const g of W.sheep) {
      const u = g.userData;
      u.hop += dt;
      if ((u.next ?? 0) < w.t) {
        u.next = w.t + 3 + r() * 6;
        u.go = r() > 0.5 ? 1.3 : 0;
        u.ta = u.a + (r() - 0.5) * 2;
      }
      if (u.go) {
        u.a += (u.ta - u.a) * dt;
        const nx = u.x + Math.sin(u.a) * u.go * dt,
          nz = u.z + Math.cos(u.a) * u.go * dt;
        if (Math.hypot(nx - 5, nz - 28) < 30 && nz > 12) {
          u.x = nx;
          u.z = nz;
        } else u.ta = u.a + 2;
      }
    }
    w.rings = w.rings.filter((q) => w.t - q.t < 1.6);
    w.said = w.said.filter((q) => w.t - q.t < 2.2);
    w.scare = Math.max(0, (w.scare || 0) - dt * 0.25);
  }
  function dress() {
    const [i, h, x] = at,
      s = i + x,
      dawn = smooth(3.3, 3.75, s);
    U.uT.value = C.uTime.value = w.t;
    U.uEye.value.copy(eye);
    C.uFront.value = w.front;
    U.uDark.value = w.front > 0.5 ? 1 : 0;
    C.uRain.value = w.starry ? 0.5 : w.rain;
    U.uCover.value = 0.42 + w.rain * 0.9;
    U.uWind.value = 1 + w.rain;
    U.uWarm.value = dawn;
    U.uSun.value.set(...(dawn > 0 ? [1, 0.085, -0.1] : [0.42, 0.4, -0.82])).normalize();
    if (dawn === 0 && s > 0.5) U.uSun.value.set(0.55, 0.62, 0.45).normalize();
    U.uMoon.value.set(...(s > 2.4 ? [-0.3, 0.6, -0.74] : [0.78, 0.3, 0.1])).normalize();
    C.uLamp.value = w.mouse[0] > -1 ? 1 : 0;
    for (const g of W.name) {
      const u = g.userData,
        k = clamp(u.hop / 1.1),
        j = Math.sin(k * Math.PI) * 6 * (u.hop < 1.1 ? 1 : 0);
      g.position.copy(u.home);
      g.position.y +=
        j + (u.hop > 1.1 ? Math.abs(Math.sin((u.hop - 1.1) * 9)) * 1.1 * Math.exp(-(u.hop - 1.1) * 4) : 0);
      g.rotation.y = u.hop < 1.1 ? k * TAU : 0;
    }
    // the bay
    const beam = w.t * 0.55,
      B = W.beam;
    B.rotation.set(0, 0, 0);
    B.rotation.y = -beam;
    B.visible = w.front > 0.3 && s > 1.5 && s < 2.5;
    U.uBeam.value.set(W.LH.x, 25.6, W.LH.z, 1);
    const L = U.uLamps.value;
    W.boats.forEach((g, k) => {
      const u = g.userData;
      g.position.set(
        u.x + Math.sin(w.t * 0.09 + u.ph) * 2.5,
        0.1 + Math.sin(w.t * 1.1 + u.ph) * 0.35,
        u.z + Math.cos(w.t * 0.07 + u.ph) * 1.2,
      );
      g.rotation.set(
        Math.sin(w.t * 0.8 + u.ph) * 0.04,
        -Math.PI / 2 + (k - 1) * 0.16,
        Math.sin(w.t * 0.9 + u.ph) * 0.05,
      );
      const a = Math.atan2(g.position.z - W.LH.z, g.position.x - W.LH.x),
        da = Math.atan2(Math.sin(a - beam), Math.cos(a - beam));
      u.find = Math.max(u.find * 0.985, Math.exp(-da * da * 40));
      L[k].set(g.position.x - 4, 7.5, g.position.z + 1, 0.9 + u.find * 2.2);
    });
    L[3].set(W.LH.x, 27, W.LH.z, 1.6);
    const bp = W.bang.g.position;
    W.bang.star.getWorldPosition(tmp);
    L[4].set(tmp.x, tmp.y, tmp.z, 9 + 2 * Math.sin(w.t * 17) + (w.lit > 0 ? w.lit * 1.6 : 0));
    L[5].set(1, 11, -72, 0.55);
    L[6].set(1, 11, -100, 0.55);
    L[7].set(12, 9, -136, 1.1);
    {
      const q = (w.t * 0.055) % 1,
        up = Math.sin(q * Math.PI),
        X = s > 2.9;
      W.whale.position.set(X ? 92 : 86, -4.6 + up * 5.4, X ? -226 + q * 26 : -128 - q * 20);
      W.whale.rotation.set(-Math.cos(q * Math.PI) * 0.22, X ? 0.1 : 3.0, 0);
      W.whale.spout.visible = up > 0.72;
      W.whale.spout.scale.set(1, 0.3 + (up - 0.72) * 2.8, 1);
      if (w.breach) {
        const k = (w.t - w.breach) / 2.6;
        if (k < 1) {
          W.whale.position.y = -5 + Math.sin(k * Math.PI) * 19;
          W.whale.rotation.x = -1 + k * 2;
        } else w.breach = 0;
      }
    }
    // the word
    {
      const c = Math.cos(ROW.a),
        n = Math.sin(ROW.a),
        put = (g, d, y, f = 0) => {
          d = d * (w.tight ?? 1) + (tall ? 0.1 : 1.5);
          const x = ROW.x + c * d + n * f,
            z = ROW.z - n * d + c * f;
          g.position.set(x, ground(x, z) + y, z);
        },
        long = w.long && w.bang > 5;
      W.tiles.forEach((g, k) => {
        const u = g.userData,
          hop = long && u.f <= 0 && u.y < 0.5 ? Math.max(0, Math.sin(w.t * 4 - k * 0.8)) * 0.5 : 0;
        g.visible = u.y < 45;
        g.scale.setScalar(w.tight ?? 1);
        put(g, u.hx + u.ox, (ROW.s / 2) * (w.tight ?? 1) - 0.25 + u.y + hop);
        g.rotation.set(
          -0.14,
          ROW.a + Math.sin(w.t * 0.7 + k) * 0.05,
          u.rot + Math.sin(w.t * 0.9 + k * 2) * 0.025,
        );
      });
      const F = W.fizz,
        h = w.fizzHop,
        big = w.bang < 2.4,
        up = big
          ? Math.sin(clamp(w.bang / 1.7) * Math.PI) * 9
          : h < 1.6
            ? Math.abs(Math.sin(h * 6)) * 1.3
            : 0;
      put(F, w.fx, up + ROW.s * (w.tight ?? 1) - 0.25, 0.1);
      F.rotation.set(
        big && w.bang < 1.7 ? (w.bang / 1.7) * -TAU : 0,
        ROW.a - 0.3 + Math.sin(w.t * 0.8) * 0.25,
        Math.sin(w.t * 6) * (up && !big ? 0.12 : 0.02),
      );
    }
    W.bang.star.rotation.z = w.t * (w.lit > 0 ? 9 : 0.7);
    W.bang.star.scale.setScalar(1 + 0.1 * Math.sin(w.t * 9) + (w.lit > 0 ? w.lit * 0.5 : 0));
    const sw = w.lit > 0 ? 1 + w.lit * 0.06 * (1 + Math.sin(w.t * 30)) : 1;
    W.bang.g.scale.setScalar(sw);
    {
      const g = W.cat,
        wk = cat.v * 0.55,
        y = Math.max(
          ground(cat.p.x, cat.p.z),
          cat.p.x > 26 && cat.p.x < 52 && Math.abs(cat.p.z + 147) < 2 ? 1.6 : -9,
        ),
        hop = cat.hop < 0.7 ? Math.sin((cat.hop / 0.7) * Math.PI) * 3 : 0,
        q = cat.sit;
      g.position.set(cat.p.x, y + hop, cat.p.z);
      g.rotation.y = cat.a;
      g.body.rotation.x = -q * 0.62;
      g.body.position.set(0, -q * 0.1, q * 0.1);
      g.legs.forEach((l, k) => {
        const back = k > 1;
        l.rotation.x = back
          ? q * -1.25
          : Math.sin(w.t * 11 + (k % 2) * Math.PI) * 0.7 * clamp(wk * 0.3) * (1 - q);
        if (back)
          l.rotation.x += Math.sin(w.t * 11 + (k % 2 ? 0 : Math.PI)) * 0.7 * clamp(wk * 0.3) * (1 - q);
        l.position.y = back ? mix(1.5, 0.75, q) : mix(1.5, 1.9, q);
        l.scale.y = back ? 1 : mix(1, 1.25, q);
      });
      g.tail.position.y = mix(1.95, 0.9, q);
      g.tail.rotation.set(q * -0.5, Math.sin(w.t * 1.8) * 0.5, Math.sin(w.t * 2.2) * 0.35);
    }
    for (const g of W.sheep) {
      const u = g.userData,
        hop = u.hop < 0.6 ? Math.sin((u.hop / 0.6) * Math.PI) * 2.6 : 0,
        fl = w.floaty * (9 + 5 * Math.sin(w.t * 0.5 + u.ph));
      g.position.set(u.x, ground(u.x, u.z) + hop + fl, u.z);
      if (w.floaty && s > 1.6)
        g.position.set(
          eye.x + dir.x * 40 + Math.cos(u.ph * 5) * 22,
          eye.y + fl - 2 + (u.ph % 3) * 4,
          eye.z + dir.z * 40 + Math.sin(u.ph * 5) * 14,
        );
      g.rotation.set(0, u.a + w.floaty * w.t * 0.3, w.floaty * 0.3);
      const hd = u.go ? 0.5 : 0;
      g.legs.forEach((l, k) => {
        l.rotation.x = Math.sin(w.t * 6 + (k === 0 || k === 3 ? 0 : Math.PI)) * hd;
      });
    }
    {
      const c = s < 0.75 ? [10, 26, -10, 1] : s < 1.7 ? [6, 24, -110, 1] : [62, 13, -190, 1.1];
      W.birds.forEach((g, k) => {
        const u = g.userData,
          a = w.t * 0.32 + u.ph * 0.16 + (k % 2) * 0.4,
          R = (u.r + (w.scare || 0) * 40) * c[3],
          y = c[1] + u.h + Math.sin(w.t * 0.6 + u.ph) * 1.5 + (w.scare || 0) * 14;
        g.position.set(c[0] + Math.cos(a) * R, y, c[2] + Math.sin(a) * R * 0.7);
        g.rotation.set(0, -a, 0.25);
        const fl = Math.sin(w.t * 9 + u.ph) * 0.75;
        g.w[0].rotation.z = -fl;
        g.w[1].rotation.z = fl;
        g.visible = !(w.front > 0.7 && s < 2.6);
      });
    }
    W.scene.updateMatrixWorld(true);
  }
  function screen() {
    const m = C.uMouse.value;
    m.set((w.mouse[0] * dpr) / kind.cw, kind.rows - (w.mouse[1] * dpr) / kind.ch, 0);
    C.uBang.value = w.bang;
    for (let i = 0; i < 4; i++) {
      const q = w.rings[i],
        s = C.uRing.value[i];
      if (!q) {
        s.w = 0;
        continue;
      }
      const t = w.t - q.t;
      s.set(q.x, q.y, t * kind.Y * 0.75, q.k * Math.exp(-t * 2.6) * 1.6);
    }
    // the letters step aside for the words you came for
    let n = 0;
    const [i, , x] = at,
      cx = dpr / kind.cw,
      cy = dpr / kind.ch;
    acts.forEach((a, j) => {
      const on =
        (w.bang < 4.6 ? 0 : 1) *
        (j === i ? 1 - smooth(0.02, 0.3, x) : j === i + 1 ? smooth(0.68, 0.98, x) : 0);
      a.style.setProperty('--on', smooth(0.45, 0.9, on).toFixed(3));
      a.classList.toggle('off', on < 0.02);
      if (on > 0.02)
        for (const e of a.querySelectorAll('.note')) {
          if (n > 6) break;
          const b = e.getBoundingClientRect();
          if (b.bottom < 0 || b.top > vh) continue;
          C.uHole.value[n].set(b.left * cx - 1.5, b.top * cy - 0.8, b.right * cx + 1.5, b.bottom * cy + 0.8);
          C.uHoleA.value[n++] = on;
        }
    });
    {
      const b = $('.top').getBoundingClientRect();
      C.uHole.value[n].set(-9, -9, kind.cols + 9, b.bottom * cy + 0.2);
      C.uHoleA.value[n++] = 1;
    }
    for (; n < 8; n++) C.uHoleA.value[n] = 0;
    const list = [];
    for (const q of w.said) {
      const p = proj(tmp2.copy(q.o.position).add(V(0, q.up, 0)));
      if (p) list.push({ x: p[0], y: p[1] - (w.t - q.t) * 2.4, s: q.s, ink: q.ink });
    }
    if (list.length || w.shown) kind.shout(list);
    w.shown = list.length;
    C.uTime.value = w.t;
  }
  const draw = () => {
    stand();
    dress();
    typeset();
    screen();
    W.shadow(kind.r, eye, dir, w.front);
    kind.draw(W.scene, cam);
  };
  Object.assign(w, { draw, boom, cat, proj, cam, say });

  /* touching things */
  const ray = new T.Raycaster();
  ray.layers.enable(1);
  const act = {
    letter: (g) => {
      g.userData.hop = 0;
    },
    sheep: (g) => {
      g.userData.hop = 0;
      say(g, 'baa', INK.main);
    },
    cat: () => {
      cat.hop = 0;
      say(W.cat, 'meow', INK.red, 6);
    },
    tile: (g) => {
      say(g, 'pop', INK.gold, 5);
    },
    fizz: (g) => say(g, 'CAT or CATER?', INK.main, 8),
    boat: (g) => {
      say(g, 'ahoy', INK.main, 17);
    },
    whale: () => {
      w.breach = w.t;
    },
    bomb: () => {
      if (w.lit < 0 && w.bang > 6) {
        w.lit = 0;
        say(W.bang.g, '* * * * *', INK.orange, 20);
        if (still) {
          w.lit = -1;
        }
      }
    },
  };
  const hit = (x, y) => {
    ray.setFromCamera(new T.Vector2((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam);
    const n = at[0] + at[2],
      far = { bomb: n > 2.3, boat: n > 0.9 && n < 2.6, whale: n > 1.2, tile: n > 2.3, fizz: n > 2.3 },
      h = ray.intersectObjects(W.hot, false).find((q) => far[q.object.userData.hot[0]] !== false);
    return h && h.object.userData.hot;
  };
  w.hit = hit;
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: 0 };
    w.drag = true;
    w.home = false;
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  let hov = 0;
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') w.mouse = [e.clientX, e.clientY];
      if (!down) {
        if (e.target === canvas && performance.now() - hov > 120 && e.pointerType === 'mouse') {
          hov = performance.now();
          canvas.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : 'grab';
        }
        return;
      }
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y;
      down.x = e.clientX;
      down.y = e.clientY;
      down.far += Math.abs(dx) + Math.abs(dy);
      const k = (cam.fov / 57.3 / vh) * 1.3;
      w.yaw += dx * k;
      w.vy = mix(w.vy, dx * k * 50, 0.3);
      if (e.pointerType === 'mouse') {
        w.pitch = clamp(w.pitch + dy * k, -0.9, 0.9);
      }
      if (still) requestAnimationFrame(draw);
    },
    { passive: true },
  );
  const up = (e) => {
    if (down && e.type === 'pointerup' && down.far < 8 && performance.now() - down.t < 700) {
      ring(down.x0, down.y0);
      const h = hit(down.x0, down.y0);
      if (h) act[h[0]](h[1]);
      else {
        w.scare = 1;
        ray.setFromCamera(new T.Vector2((down.x0 / vw) * 2 - 1, 1 - (down.y0 / vh) * 2), cam);
        const o = ray.ray,
          t = -o.origin.y / o.direction.y;
        if (t > 0 && t < 400) {
          const x = o.origin.x + o.direction.x * t,
            z = o.origin.z + o.direction.z * t;
          if (x > shore(z)) {
            U.uRip.value.set(x, z, 0, 1.4);
            w.rip = w.t;
          }
        }
      }
      if (still) {
        for (let i = 0; i < 6; i++) advance(0.05);
        draw();
      }
    }
    down = null;
    w.drag = false;
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  document.addEventListener('pointerleave', () => {
    w.mouse = [-9, -9];
  });
  const map = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowLeft: 'left', ArrowRight: 'right' };
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !map[e.code]) return;
    w.keys[map[e.code]] = 1;
    w.home = false;
    if (still) {
      advance(0.08);
      draw();
    }
  });
  addEventListener('keyup', (e) => {
    if (map[e.code]) w.keys[map[e.code]] = 0;
  });
  addEventListener('blur', () => {
    w.keys = {};
  });
  const nb = $('[data-night]'),
    rb = $('[data-rain]'),
    label = () => {
      nb.textContent = (w.force.night ?? (w.front > 0.5 ? 1 : 0)) ? 'Make it day' : 'Make it night';
      rb.textContent = (w.force.rain ?? (w.rain > 0.5 ? 1 : 0)) ? 'Stop the rain' : 'Make it rain';
    };
  nb.hidden = rb.hidden = false;
  nb.onclick = () => {
    w.force.night = (w.force.night ?? (w.front > 0.5 ? 1 : 0)) ? 0 : 1;
    label();
    if (still) {
      w.front = w.force.night;
      advance(0.01);
      draw();
    }
  };
  rb.onclick = () => {
    w.force.rain = (w.force.rain ?? (w.rain > 0.5 ? 1 : 0)) ? 0 : 1;
    label();
    if (still) {
      w.rain = w.force.rain;
      draw();
    }
  };
  const fz = $('[data-fuse]');
  if (fz && !still) {
    fz.hidden = false;
    fz.onclick = () => act.bomb();
  }

  size();
  measure();
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight) return;
    size();
    measure();
    draw();
  });
  if (soft && !PIN && !still) ((fine = 1.35), fit());
  w.run = (n) => {
    for (let i = 0; i < n; i++) {
      stand();
      advance(0.05);
    }
    draw();
    label();
  };
  const jump = () => {
    w.front = w.force.night ?? NIGHTFALL(at[0] + at[2]);
    cat.p.set(CAT[at[0]][0], 0, CAT[at[0]][1]);
  };
  if (PIN) {
    window.world = w;
    w.to = (u) => {
      const i = Math.min(acts.length - 1, Math.floor(u)),
        f = u - i,
        [a, h] = tops[i],
        hold = Math.max(1, h - innerHeight);
      at = f < 0.5 ? [i, f * 2, 0] : [i, 1, (f - 0.5) * 2];
      scrollTo({
        top: a + (f < 0.5 ? hold * f * 2 : hold + (h - hold) * (f - 0.5) * 2),
        behavior: 'instant',
      });
      jump();
      w.zt = -9;
    };
    window.photograph = (u, n = 20) => {
      w.to(u);
      w.run(n);
      return [kind.tris, kind.cols + 'x' + kind.rows];
    };
    window.photograph(w.u, +(Q.get('warm') || 10));
    document.title += ' ready';
    return;
  }
  at = where();
  jump();
  w.run(6);
  if (kind.broken) throw 'the letters would not compile';
  if (still) {
    let q = 0;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(q);
        q = requestAnimationFrame(() => {
          at = where();
          at = [at[2] > 0.5 ? at[0] + 1 : at[0], at[2] > 0 ? (at[2] > 0.5 ? 0 : 1) : at[1], 0];
          w.free.set(0, 0, 0);
          w.yaw = w.pitch = 0;
          jump();
          w.run(3);
        });
      },
      { passive: true },
    );
    if (Q.has('still')) document.title += ' ready';
    return;
  }
  addEventListener(
    'scroll',
    () => {
      w.home = true;
    },
    { passive: true },
  );
  let last = performance.now(),
    slow = 0,
    sm = at;
  const loop = (t) => {
    requestAnimationFrame(loop);
    const raw = Math.max(0, t - last) / 1000;
    last = t;
    if (document.hidden) return;
    const g = where(),
      a = sm[0] * 2 + sm[1] + sm[2],
      b = g[0] * 2 + g[1] + g[2],
      n = a + (b - a) * (1 - Math.exp(-raw * 7)),
      i = Math.min(acts.length - 1, Math.floor(n / 2)),
      f = n - i * 2;
    sm = [i, Math.min(1, f), Math.max(0, f - 1)];
    at = sm;
    const dt = clamp(raw, 0.001, 0.1);
    advance(dt);
    if (w.rip) {
      const q = U.uRip.value;
      q.z = w.t - w.rip;
      q.w = 1.4 * Math.exp(-q.z * 0.9);
      if (q.z > 6) {
        w.rip = 0;
        q.w = 0;
      }
    }
    draw();
    if (Math.floor(w.t * 2) !== w.lb) {
      w.lb = Math.floor(w.t * 2);
      label();
    }
    if (raw < 1.5) {
      slow = raw > 1 / 34 ? slow + raw : Math.max(0, slow - raw * 0.5);
      if (slow > 1.6 && fine < 1.7) {
        fine *= 1.18;
        slow = -1;
        fit();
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
      'The place would not start, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 1500),
    );
    if (PIN) document.title += ' ready';
    root.classList.remove('lit');
    document.querySelectorAll('.hold').forEach((h) => h.replaceWith(...h.childNodes));
  }
};
go();
