/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall of a studio where old pictures are cleaned. The page is the wall: while there is something to read, a picture and its words move together.
import * as T from './kit/three.min.js';
import { Clock } from './clock.js';
import { apps } from './apps.js';
import { inscription } from './still.js';
import { start } from './kit/world.js';
import { clamp, mix, smooth, rng, noise, TAU } from './kit/shape.js';
import { V } from './kit/geo.js';
import { Easel, HAND, FINE } from './easel.js';
import { Panel, frame, U } from './panel.js';
import { still, room } from './still.js';
import { church } from './church.js';
import { rack, LETTERS } from './rack.js';
import { Hand, Shelf, Fly, Bits } from './hand.js';
import { wall, back } from './wall.js';
import { loaded } from './faces.js';
await loaded;

const q = new URLSearchParams(location.search),
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  TALL = innerWidth < innerHeight * 0.9,
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  PIN = q.has('u'),
  FULL = q.has('fine') || q.has('still'),
  RIM = 1.33,
  ease = (k) => k * k * k * (k * (k * 6 - 15) + 10);
const P0 = TALL
  ? { still: [0, 0, 14.7], church: [0, -46, 13.2], rack: [0, -92, 8.6], back: [0, -134, 9.4] }
  : { still: [0, 0, 10], church: [4, -19.5, 12.2], rack: [-4, -38, 9.6], back: [3, -56, 9.2] };
let mode = 0;
const LAMP = [1, 0, 0, 0],
  at = { i: 0, k: 0, x: 0, y: 0, h: 14, s: 0 };

/* where the camera is: one place for every stop, and the way between them */
const labels = () => $$('.stop').map((s) => $('.label', s));
let list = null;
function where(w) {
  const { W, H } = w,
    a = W / H,
    tall = a < 0.9,
    bar = $('.shelf')?.offsetHeight || 0,
    L = (list ||= labels()),
    still = P0.still,
    sw = still[2] * (TALL ? 0.6667 : 1.6),
    fit = (x0, x1, h, cy, side, f) => {
      const cw = x1 - x0,
        w1 = cw / (1 - f - 0.03),
        hh = Math.max(w1 / a, h / (1 - (bar + 26) / H)),
        ww = hh * a;
      return { x: (x0 + x1) / 2 - ((side * f) / 2) * ww, y: cy - (bar / 2 / H) * hh, h: hh };
    };
  // The frame tracks its label. Pause both as the centre of the label
  // passes the middle of the viewport, then release them together.
  // Reserve space for the restored detail above a phone label.
  const dock = tall ? Math.max(0, (H - L[2].offsetHeight) / 2 - bar - 12) : 0;
  const R = L.map((l, i) => {
      if (!l) return null;
      const b = l.getBoundingClientRect();
      const y = (H - b.height) / 2 + (i === 2 ? dock : 0) - b.top + (l.shift || 0);
      const p = Math.abs(y) / H;
      const shift =
        calm || b.height > H * 0.78 || l.contains(document.activeElement)
          ? 0
          : Math.sign(y) * Math.min(Math.abs(y), H * 0.27) * (1 - smooth(0.3, 0.83, p));
      b.y += shift - (l.shift || 0) - (i === 2 ? dock : 0);
      if ((l.shift || 0) !== shift) {
        l.style.translate = '0 ' + shift + 'px';
        l.shift = shift;
      }
      return b;
    }),
    side = L.map((l) => (l?.closest('.right') ? -1 : 1)),
    frac = R.map((r, i) => (!r ? 0 : tall ? 0 : (side[i] > 0 ? r.right : W - r.left) / W)),
    out = [];
  const full = (p, A, i) => {
      const w1 = p[2] * A + RIM * 2;
      return tall
        ? low(p[0] - w1 / 2 - 0.12, p[0] + w1 / 2 + 0.12, p[1] - p[2] / 2 - RIM, i)
        : fit(p[0] - w1 / 2 - 0.35, p[0] + w1 / 2 + 0.35, p[2] + RIM * 2 + 0.7, p[1], side[i], frac[i]);
    },
    low = (x0, x1, bottom, i) => {
      const h = (x1 - x0) / a,
        l = (R[i].height / H) * h;
      return { x: (x0 + x1) / 2, y: bottom - h * 0.045 - l / 2, h };
    };
  if (tall) {
    const w1 = sw + 1.5,
      h = w1 / a;
    out.push({
      x: 0,
      y: -still[2] / 2 - RIM + h * (0.5 - (bar + 74) / H),
      h: Math.max(h, (still[2] + RIM * 2) / (1 - (bar + 130) / H)),
    });
    out[0].y = -still[2] / 2 - RIM + out[0].h * (0.5 - (bar + 70) / H);
    const b = -still[2] / 2 - RIM;
    out.push(low(-1.5, 6.3, b, 1), low(-6.3, 2.2, b, 2));
  } else {
    const h = Math.max((still[2] + RIM * 2 + 0.5) / (1 - (bar + 14) / H), (sw + RIM * 2 + 0.7) / a);
    out.push({ x: 0, y: (-bar / 2 / H) * h, h });
    out.push(fit(-9.6, -1.7, 6.1, -1.05, side[1], frac[1]), fit(1.15, 9.6, 6.6, -0.85, side[2], frac[2]));
  }
  out.push(full(P0.church, 0.782, 3), full(P0.rack, 1.261, 4), full(P0.back, TALL ? 1.12 : 1.5, 5));
  if (calm && tall)
    [
      [P0.still, TALL ? 0.6667 : 1.6],
      [P0.still, TALL ? 0.6667 : 1.6],
      [P0.church, 0.782],
      [P0.rack, 1.261],
      [P0.back, TALL ? 1.12 : 1.5],
    ].forEach(([p, A], i) => {
      const h = (p[2] * A + RIM * 2 + 0.24) / a;
      out[i + 1] = { x: p[0], y: p[1] + p[2] / 2 + RIM + h * (74 / H - 0.5), h };
    });
  // Rotating the phone changes the wall in view, not the painting
  // already in its frame. Put the original detail beside its caption.
  if (TALL && !tall) {
    out[1] = fit(-1.5, 5.9, 7, -0.42, side[1], frac[1]);
    out[2] = fit(-5.37, 2.57, 6.1, -0.26, side[2], frac[2]);
    for (const i of [1, 2]) out[i].y += (out[i].h * 27) / H;
  }
  if (tall && R[2]) {
    const bottom = (H - R[2].height) / 2 + dock;
    const avail = Math.max(75, bottom - 74);
    // Keep the clock, or the blocks and fuse, midway between menu and label.
    const h = Math.max(7.95 / a, ((avail < 126 ? 5.93 : 5.65) * H) / avail);
    out[2] = { x: TALL ? -1.4 : 5.37, y: (TALL ? -0.26 : -0.85) + h * ((bottom + 68) / 2 / H - 0.5), h };
  }
  const s = R.map((r, i) => (r ? (H / 2 - r.top - r.height / 2) / H : scrollY / H)),
    e = R.map((r) => (r ? 0.5 + r.height / 2 / H + 0.03 : 0.08)),
    pose = (i, s) => ({ x: out[i].x, y: out[i].y - s * out[i].h, h: out[i].h });
  if (calm) {
    let n = 0;
    s.forEach((v, i) => {
      if (Math.abs(v) < Math.abs(s[n])) n = i;
    });
    Object.assign(at, out[n], { i: n, k: 0, s: 0 });
    return at;
  }
  let i = s.length - 1;
  while (i > 0 && s[i] < -e[i]) i--;
  if (s[i] <= e[i] || i === s.length - 1) {
    Object.assign(at, pose(i, i ? s[i] : Math.max(0, s[0])), { i, k: 0, s: s[i] });
    return at;
  }
  const t = clamp((s[i] - e[i]) / Math.max(0.01, s[i] - e[i] - s[i + 1] - e[i + 1])),
    k = ease(t),
    A = pose(i, s[i]),
    B = pose(i + 1, s[i + 1]);
  Object.assign(at, {
    x: mix(A.x, B.x, k),
    y: mix(A.y, B.y, k),
    h: Math.exp(mix(Math.log(A.h), Math.log(B.h), k)) * (1 + 0.1 * Math.sin(k * Math.PI)),
    i,
    k,
    s: 0,
  });
  return at;
}

/* what the four lamps do to the room */
const LIGHT = [
  { sun: [1, 0.9, 0.76], k: 3.3, env: 1, sat: 1 },
  { sun: [1, 0.74, 0.46], k: 0.55, env: 0.22, sat: 1 },
  { sun: [0.3, 0.16, 1], k: 0.62, env: 0.1, sat: 1 },
  { sun: [1, 1, 1], k: 1.5, env: 0.7, sat: 0 },
];
const lampAt = V(-5, 8, 11),
  aim = V();
function lamps(w, dt) {
  const e = w.still ? 1 : 1 - Math.exp(-dt * 5);
  let s = 0;
  for (let i = 0; i < 4; i++) {
    LAMP[i] += ((i === mode ? 1 : 0) - LAMP[i]) * e;
    s += LAMP[i];
  }
  U.uMode.value.set(...LAMP.map((v) => v / s));
  const sun = [0, 0, 0];
  let k = 0,
    env = 0,
    sat = 0;
  LIGHT.forEach((l, i) => {
    const f = LAMP[i] / s;
    l.sun.forEach((v, j) => (sun[j] += v * f));
    k += l.k * f;
    env += l.env * f;
    sat += l.sat * f;
  });
  w.sun.color.setRGB(...sun);
  w.sun.intensity = k;
  w.scene.environmentIntensity = env;
  w.look.lens.sat = sat;
  U.uT.value = w.still ? 12 : w.t;
  const h = at.h,
    r = LAMP[1] / s,
    m = w.mouse,
    ang = w.t * 0.23 + 2.4;
  aim.set(w.P.x - h * 0.42, w.P.y + h * 0.55, h * 0.82);
  if (r > 0.01) {
    const on = !w.still && m.on && m.idle < 4,
      X = on
        ? w.P.x + ((m.x / w.W - 0.5) * h * w.W) / w.H
        : w.P.x + (w.still ? -0.62 : Math.cos(ang) * 0.55) * h * Math.min(1.6, w.W / w.H),
      Y = on ? w.P.y - (m.y / w.H - 0.5) * h : w.P.y + (w.still ? 0.34 : Math.sin(ang * 1.3) * 0.42) * h;
    aim.lerp(V(X, Y, h * 0.13), r);
  }
  lampAt.lerp(aim, w.still ? 1 : 1 - Math.exp(-dt * 9));
  U.uLamp.value.copy(lampAt);
}

/* paintings, made while you watch */
const gone = (S) =>
  S.traverse((o) => {
    o.geometry?.dispose();
    o.shadow?.dispose();
    const m = o.material;
    if (m) {
      m.map?.dispose();
      m.dispose?.();
    }
  });
const see = (E, S, w, h, o = {}) => {
  const W = Math.round(h * S.A);
  return E.look_at(S.scene, S.cam, {
    W,
    H: h,
    sun: S.sun,
    from: S.from || [-0.62, 0.66, 0.52],
    key: w.soft && !FULL ? 3 : w.phone ? 8 : 16,
    dome: w.soft && !FULL ? 2 : w.phone ? 5 : 10,
    lit: S.lit,
    ...(S.soft ? { soft: S.soft } : {}),
    ...(S.power ? { power: S.power } : {}),
    ...(S.fill ? { fill: S.fill, fillC: S.fillC } : {}),
    ...o,
  });
};
function* paintIt(w, p, S, { px, seed = 1, live = true, refH = 800, layers = HAND }) {
  const E = w.easel,
    view = [0, 0, S.A, 1],
    ref = yield* see(
      E,
      S,
      w,
      w.soft && !FULL ? Math.min(428, refH) : w.phone && !FULL ? Math.min(680, refH) : refH,
    ),
    c = E.sheet(view, Math.round(px * S.A), px);
  p.u.uYears.value = live ? 0 : 1;
  if (live) {
    E.dry(c, 0, false);
    p.wear(c);
    p.on = true;
  }
  let laid = 0;
  const strokes = yield* E.decide(ref, view, layers, seed, {
    each: function* (s) {
      yield* E.put(c, s);
      if (live) {
        E.dry(c, 0, false);
        p.wear(c);
        if (++laid === 2) document.documentElement.classList.add('painted');
      }
    },
  });
  p.n = c.n;
  if (live) p.ageing = { c, t: 0, n: 0 };
  else {
    E.dry(c);
    p.wear(c);
  }
  p.on = true;
  // Only the church and letter rack keep this sitting for the infrared sketch.
  if (seed === 1) {
    ref.tex.dispose();
    ref.form.dispose();
    return { strokes };
  }
  return { ref, strokes };
}
function* closer(w, S, strokes, rect, px, seed) {
  // the same hand, nearer: the big strokes again, then smaller ones only a close look would find
  const E = w.easel,
    full = S.cam.win,
    [X0, Y0, , Y1] = full,
    H = Y1 - Y0,
    win = [X0 + rect[0] * H, Y0 + rect[1] * H, X0 + rect[2] * H, Y0 + rect[3] * H],
    A = (rect[2] - rect[0]) / (rect[3] - rect[1]);
  S.cam.win = win;
  S.cam.updateProjectionMatrix();
  const ref = yield* see(E, { ...S, A }, w, w.soft && !FULL ? 405 : w.phone && !FULL ? 720 : 900);
  S.cam.win = full;
  S.cam.updateProjectionMatrix();
  const c = E.sheet(rect, Math.round(px * A), px);
  yield* E.put(c, strokes);
  yield;
  const f = yield* E.decide(ref, rect, FINE, seed);
  yield* E.put(c, f);
  E.dry(c);
  ref.tex.dispose();
  ref.form.dispose();
  return c;
}
const sheetOf = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  return t;
};
// what ultraviolet finds: somebody has mended this, and a cat has walked over it while it was wet
const mends = (A, seed, paws, patches = []) =>
  sheetOf(Math.round(900 * A), 900, (x, W, H) => {
    const r = rng(seed);
    x.fillStyle = '#000';
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    const blot = (cx, cy, a, b, c) => {
      x.fillStyle = c;
      x.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = (i / 40) * TAU,
          k =
            1 +
            0.22 * noise(Math.cos(t) * 1.6 + cx, Math.sin(t) * 1.6 + cy, seed) +
            0.08 * noise(Math.cos(t) * 6, Math.sin(t) * 6, cx);
        x.lineTo(cx * H + Math.cos(t) * a * H * k, H - cy * H + Math.sin(t) * b * H * k);
      }
      x.fill();
    };
    for (let i = 0; i < 26; i++)
      blot(
        r() * A,
        r(),
        0.006 + r() * r() * 0.035,
        0.005 + r() * 0.014,
        r() < 0.5 ? 'rgb(150,0,0)' : 'rgb(0,190,0)',
      );
    for (const [cx, cy, a, b] of patches) blot(cx, cy, a, b, 'rgb(0,220,0)');
    for (const [x0, y0, x1, y1, n, s] of paws)
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          a = Math.atan2(y1 - y0, x1 - x0) + 0.25 * Math.sin(t * 5),
          o = (i % 2 ? 1 : -1) * s * 0.85,
          cx = mix(x0, x1, t) - Math.sin(a) * o,
          cy = mix(y0, y1, t) + Math.cos(a) * o + 0.03 * Math.sin(t * 6);
        x.save();
        x.translate(cx * H, H - cy * H);
        x.rotate(Math.PI / 2 - a);
        x.scale(s * H, s * H);
        x.fillStyle = 'rgb(255,0,0)';
        x.beginPath();
        x.moveTo(0, -0.1);
        x.bezierCurveTo(0.3, -0.12, 0.55, 0.3, 0.42, 0.48);
        x.bezierCurveTo(0.3, 0.62, 0.14, 0.46, 0, 0.5);
        x.bezierCurveTo(-0.14, 0.46, -0.3, 0.62, -0.42, 0.48);
        x.bezierCurveTo(-0.55, 0.3, -0.3, -0.12, 0, -0.1);
        x.fill();
        for (const [u, v, w] of [
          [-0.52, -0.18, -0.45],
          [-0.2, -0.52, -0.12],
          [0.2, -0.52, 0.12],
          [0.52, -0.18, 0.45],
        ]) {
          x.beginPath();
          x.ellipse(u, v, 0.155, 0.225, w, 0, 7);
          x.fill();
        }
        x.restore();
      }
  });

/* the way a swab goes over something when nobody is holding it. Painting heights, one long line */
const rows = (x0, y0, x1, y1, r, bow = 0.03, slope = 0, back = 0) => {
  const P = [],
    n = Math.max(1, Math.round((y1 - y0) / (r * 1.45)));
  for (let j = 0; j < n; j++) {
    const y = y1 - ((j + 0.5) / n) * (y1 - y0),
      f = j % 2,
      X = x1 - back * smooth(0.25, 1, (y - y0) / (y1 - y0));
    for (let i = 0; i <= 14; i++) {
      const t = f ? 1 - i / 14 : i / 14,
        e = 0.045 * noise(j * 3.1, f ? 4 : 9, 2);
      P.push([mix(x0 + e, X + e * 1.6, t), y + bow * Math.sin(t * Math.PI) + slope * (t - 0.5)]);
    }
  }
  return P;
};
const rounds = (cx, cy, a, b, n = 2.4) =>
  Array.from({ length: 34 }, (_, i) => {
    const t = i / 33,
      k = 1 - t * 0.75;
    return [cx + Math.cos(t * n * TAU) * a * k, cy + Math.sin(t * n * TAU) * b * k];
  });

const plan = {
  bounds: () => ({
    top: $('.shelf .top').getBoundingClientRect().bottom + 4,
    bottom: $('.shelf').getBoundingClientRect().top - 5,
  }),
  sway: 0,
  shift: 0,
  shadow: 2048,
  near: 1,
  far: 260,
  sunFar: 80,
  seed: 5,
  settle: 30,
  lens: { grain: 0.02 },
  sky: {
    extra:
      'c=vec3(.030,.021,.013)+vec3(.10,.065,.035)*smoothstep(.2,1.,d.y);{vec2 w=d.zy/max(-d.x,.05);if(d.x<-.2){vec2 g=abs(fract(w*vec2(1.6,1.3))-.5);float k=step(abs(w.x-.25),.75)*step(abs(w.y-.75),.62)*step(max(g.x,g.y),.455);c+=vec3(7.,7.6,8.4)*k;}}c+=vec3(1.6,1.1,.6)*pow(max(dot(d,normalize(vec3(.8,.25,.55))),0.),30.);',
  },
  routes: [{ keys: [[0, [0, 0, 30], [0, 0, 0], 26, 0.04, 1, 14]] }],
  light: [
    [
      0,
      {
        sun: [328, 42],
        sunC: [1, 0.9, 0.76],
        sunI: 3.3,
        env: 1,
        fog: [0, 0, 0, 0],
        ao: [0.45, 0.7, 120],
        sat: 1,
        vignette: 0.75,
        bloom: 0.7,
      },
    ],
  ],
  band: { u: 0, all: true },
  camera(w, P, A, u, dt, pose) {
    let f = 1;
    if (w.band) {
      at.x = 0;
      at.h = w.strip.h;
      at.y = w.strip.y;
    } else {
      where(w);
      if (w.W < w.H * 0.9) f = u < 0.5 ? 1 : mix(1.2, 1.7, smooth(0.55, 0.9, u));
    }
    const d = at.h / 2 / (Math.tan((13 * Math.PI) / 180) * f);
    P.set(at.x, at.y, d);
    A.set(at.x, at.y, 0);
    pose[9] = Math.max(8, at.h * 0.62 * Math.max(1, w.W / w.H));
  },
  tick(w, dt, u) {
    lamps(w, dt);
    w.live?.(dt, u);
  },
  tap(w, ray) {
    w.poke?.(ray);
  },
  *build(w) {
    const { look, scene } = w,
      band = !!w.band || w.canvas.dataset.world === 'band';
    T.PerspectiveCamera.prototype.clearViewOffset.call(w.cam);
    w.cam.setViewOffset = function () {
      this.updateProjectionMatrix();
    };
    w.room = room(look);
    w.easel = new Easel(w);
    w.pre.push(() => {
      look.lens.exposure = 1;
    });
    if (band) return yield* strip(w);
    const A = TALL ? 9.8 / 14.7 : 1.6,
      pan = (id, A, o = {}) => {
        const [x, y, H] = P0[id],
          p = new Panel(w, { A, H, x, y, z: 0.02 });
        p.group.add(frame(A * H, H, { shell: 1, fine: w.phone ? 0.075 : 0.042, ...o }));
        scene.add(p.group);
        p.u.tA.value = GROUND();
        p.id = id;
        return p;
      },
      a = pan('still', A, { shell: TALL ? 1 : 2 }),
      b = pan('church', 0.782),
      c = pan('rack', 1.261);
    w.panels = [a, b, c];
    scene.add(wall(0, TALL ? -68 : -28, TALL ? 60 : 90, TALL ? 230 : 110));
    {
      const [x, y, H] = P0.back,
        g = back(H * (TALL ? 1.12 : 1.5), H);
      g.position.set(x, y, 0);
      scene.add(g);
    }
    const shelf = new Shelf($('.pile'), w.still),
      hand = new Hand(w, shelf),
      fly = new Fly(w),
      bits = new Bits(w);
    Object.assign(w, { hand, shelf, fly, bits });
    hand.hide(true);
    life(w, a, b, c);
    chalk(w);
    let sizing;
    addEventListener('resize', () => {
      clearTimeout(sizing);
      sizing = setTimeout(chalk, 60, w);
    });
    yield -1;
    yield 'open';

    yield* paintGallery(w, A);
  },
};

// Keep the models and brush marks out of the camera and resize callbacks.
// They are only needed until the last close-up has been painted.
function* paintGallery(w, A) {
  const {
    panels: [a, b, c],
    fly,
  } = w;
  const big = w.soft && !FULL ? 0.61 : w.phone ? 0.76 : 1;
  /* the first one comes first; after that, whichever is nearest to where you are looking */
  const S = yield* still(w, { tall: TALL }),
    one = yield* paintIt(w, a, S, {
      px: w.soft && !FULL ? 760 : w.phone ? 1000 : 1200,
      live: !w.still && !PIN,
    }),
    proj = ([x, y, z]) => {
      const [ex, ey, ez] = S.cam.position.toArray(),
        f = ez / (ez - z);
      return [(ex + (x - ex) * f - S.win[0]) / S.H, (ey + (y - ey) * f - S.win[1]) / S.H];
    };
  w.spots = {
    bomb: proj([S.hit.bomb[0], S.hit.bomb[1], S.hit.bomb[2]]),
    spark: proj(S.hit.spark),
    phone: proj(TALL ? [3.35, 1.8, -7] : [4.3, 1.8, -3.2]),
    late: S.hit.late.map(proj), // the letters that were painted out
  };
  for (const p of w.spots.late) p[1] += 0.02;
  a.u.tM.value = mends(
    A,
    5,
    TALL ? [[0.06, 0.3, 0.6, 0.92, 9, 0.034]] : [[0.3, 0.1, 1.52, 0.86, 12, 0.04]],
    w.spots.late.map((p) => [...p, 0.062 * S.hit.block, 0.062 * S.hit.block]),
  );
  w.done = true;
  document.documentElement.classList.add('painted', ...(PIN || w.still ? ['now'] : []));
  yield 99;
  fly.land(...a.toWall(TALL ? 0.5 : 1.2, TALL ? 0.335 : 0.82));
  const near = TALL
      ? [
          [0.225, 0.23, 0.667, 0.83],
          [0, 0.22, 0.47, 0.66],
        ]
      : [
          [0, 0.0, 0.66, 0.8],
          [0.88, 0.02, 1.6, 0.88],
        ],
    jobs = [
      {
        u: 1,
        g: (function* () {
          a.near1 = yield* closer(w, S, one.strokes, near[0], Math.round((TALL ? 1300 : 1500) * big), 11);
        })(),
      },
      {
        u: 2,
        g: (function* () {
          a.near2 = yield* closer(w, S, one.strokes, near[1], Math.round((TALL ? 1300 : 1500) * big), 12);
          const late = w.spots.late;
          if (!late.length) return;
          S.er.visible = true;
          const m = 0.085,
            [x0, y0] = late[0],
            rect = [x0 - m, y0 - m, late.at(-1)[0] + m, y0 + m];
          a.under = yield* closer(w, S, one.strokes, rect, 420, 13);
          S.er.visible = false;
          a.u.tA3.value = a.under.col;
          a.u.tN3.value = a.under.nor;
          a.u.uR3.value.copy(a.under.view);
          w.found = true;
          if (w.reveal) a.u.uFl.value = 1;
        })(),
      },
      {
        u: 3,
        g: (function* () {
          const C = church(w);
          yield;
          const o = yield* paintIt(w, b, C, {
            px: Math.round(1300 * big),
            seed: 2,
            live: false,
            refH: 1000,
          });
          b.u.tI.value = w.easel.sketch(
            o.ref,
            sheetOf(700, 895, (x, W, H) => {
              x.strokeStyle = '#a00';
              x.lineWidth = 1.6;
              const vx = 0.39 * W,
                vy = H * 0.8;
              for (let i = 0; i < 26; i++) {
                const t = (i / 26) * TAU;
                x.beginPath();
                x.moveTo(vx, vy);
                x.lineTo(vx + Math.cos(t) * 1500, vy + Math.sin(t) * 1500);
                x.stroke();
              }
              x.beginPath();
              x.moveTo(0, vy);
              x.lineTo(W, vy);
              x.stroke();
            }),
          );
          b.u.tM.value = mends(0.782, 8, [[0.1, 0.06, 0.7, 0.2, 6, 0.03]]);
          gone(C.scene);
        })(),
      },
      {
        u: 4,
        g: (function* () {
          const C = rack(w);
          yield;
          const o = yield* paintIt(w, c, C, { px: Math.round(1150 * big), seed: 3, live: false });
          c.u.tI.value = w.easel.sketch(
            o.ref,
            sheetOf(900, 714, (x, W, H) => {
              x.strokeStyle = '#900';
              x.lineWidth = 1.5;
              for (let i = 0; i < 13; i++) {
                x.beginPath();
                x.moveTo((i / 12) * W, 0);
                x.lineTo((i / 12) * W, H);
                x.moveTo(0, (i / 12) * W);
                x.lineTo(W, (i / 12) * W);
                x.stroke();
              }
            }),
          );
          c.u.tM.value = mends(1.261, 9, [[1.18, 0.92, 0.1, 0.3, 9, 0.042]]);
          gone(C.scene);
        })(),
      },
      {
        u: 0,
        late: true,
        g: (function* () {
          const F = yield* still(w, { tall: TALL, first: true }),
            ref = yield* see(w.easel, F, w, w.soft && !FULL ? 440 : w.phone && !FULL ? 528 : 700, {
              key: 3,
              dome: 3,
              read: false,
            });
          a.u.tI.value = w.easel.sketch(ref);
          gone(F.scene);
        })(),
      },
    ];
  if (q.has('make'))
    for (let i = jobs.length; i--;) if (!q.get('make').includes(jobs[i].u)) jobs.splice(i, 1);
  while (jobs.length) {
    const i = at.k > 0.4 ? at.i + 1 : at.i,
      cost = (j) => (j.late && mode !== 3 ? 9 : 0) + Math.abs(j.u - i) - (j.late && mode === 3 ? 9 : 0);
    let j = jobs[0];
    for (const o of jobs) if (cost(o) < cost(j)) j = o;
    const r = j.g.next();
    if (r.done) {
      jobs.splice(jobs.indexOf(j), 1);
      if (w.still && !PIN) w.run(1);
    }
    yield r.value;
  }
  w.easel.finish();
  gone(S.scene);
}
// the written name sits where the carved one is going to be
function chalk(w) {
  const h = $('.hero h1'),
    y0 = scrollY;
  if (!h || y0 > 9) return;
  where(w);
  const px = w.H / at.h,
    wy = TALL ? -2.37 - 2.8 : -3.72;
  h.style.setProperty('--y', (w.H / 2 - (wy - at.y) * px).toFixed(1) + 'px');
  const c = document.createElement('canvas').getContext('2d');
  c.font = '600 100px ' + getComputedStyle(h).fontFamily;
  const s =
    (((TALL ? 8.0 : 14.4) * px) / c.measureText(TALL ? inscription.split(' ')[0] : inscription).width) * 100;
  h.style.setProperty('--s', s.toFixed(1) + 'px');
  h.style.setProperty('--l', TALL ? ((2.1 * px) / s).toFixed(3) : 1);
}
let ground = null;
const GROUND = () => {
  if (!ground) {
    ground = new T.DataTexture(new Uint8Array([88, 61, 40, 120]), 1, 1);
    ground.needsUpdate = true;
  }
  return ground;
};

/* everything that goes on once the pictures are up */
function life(w, a, b, c) {
  const { hand, shelf, fly, bits } = w,
    all = [a, b, c],
    plane = new T.Plane(V(0, 0, 1), 0),
    size = () => (TALL ? 0.0125 : 0.014) * at.h,
    SX = V();
  let boom = -1,
    blown = false,
    buzz = 3,
    recede = -1,
    hot = -1;
  const on = (x, y) =>
      all.find(
        (p) => p.on && Math.abs(x - p.x) < (p.A * p.H) / 2 - 0.02 && Math.abs(y - p.y) < p.H / 2 - 0.02,
      ),
    box = (p) => [
      Math.max(at.x - ((at.h * w.W) / w.H) * 0.46, p.x - (p.A * p.H) / 2 + 0.4),
      Math.max(at.y - at.h * 0.38, p.y - p.H / 2 + 0.4),
      Math.min(at.x + ((at.h * w.W) / w.H) * 0.46, p.x + (p.A * p.H) / 2 - 0.4),
      Math.min(at.y + at.h * 0.46, p.y + p.H / 2 - 0.4),
    ];
  // paths for the hand that works when yours does not. Each is walked once
  const mk = (p, P, r, k = 0.62) => {
    let l = 0;
    const L = [0];
    for (let i = 1; i < P.length; i++)
      L.push((l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])));
    return {
      p,
      P,
      L,
      l,
      r,
      k,
      d: 0,
      at(d) {
        let i = 1;
        while (i < L.length - 1 && L[i] < d) i++;
        const t = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1));
        return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)];
      },
    };
  };
  const letters = LETTERS.flatMap(([x, y, W, H]) => {
    const cx = (x + 5.8) / 9.2,
      cy = (y + 4.6) / 9.2;
    return rows(
      cx - W / 18.4 + 0.03,
      cy - H / 18.4 + 0.02,
      cx + W / 18.4 - 0.03,
      cy + H / 18.4 - 0.02,
      0.055,
      0.01,
    );
  });
  const make = () =>
    TALL
      ? [
          mk(a, rows(0.07, 0.04, 0.62, 0.86, 0.068, 0.02, 0.02, 0.24), 0.068),
          mk(a, rows(0.3, 0.28, 0.62, 0.72, 0.045, 0.015), 0.045),
          mk(a, rows(0.05, 0.3, 0.44, 0.62, 0.045, 0.015), 0.045),
          mk(b, [...rows(0.1, 0.05, 0.7, 0.4, 0.055, 0.02), ...rounds(0.42, 0.66, 0.24, 0.22, 3.2)], 0.058),
          mk(c, letters, 0.058),
          null,
        ]
      : [
          mk(a, rows(0.1, 0.05, 1.5, 0.88, 0.076, 0.035, 0.03, 0.6), 0.076),
          mk(a, rows(0.04, 0.1, 0.52, 0.66, 0.045, 0.02), 0.045),
          mk(a, rows(1.02, 0.12, 1.55, 0.68, 0.045, 0.02), 0.045),
          mk(b, [...rows(0.1, 0.05, 0.7, 0.4, 0.055, 0.02), ...rounds(0.42, 0.66, 0.24, 0.22, 3.2)], 0.058),
          mk(c, letters, 0.058),
          null,
        ];
  let paths = make();
  const rubAll = (q, to = 1) => {
    let d = q.d;
    const st = q.r * 0.8;
    while (d < q.l * to) {
      const A = q.at(d),
        B = q.at(Math.min(q.l, d + st));
      hand.dirt += q.p.rub(...A, ...B, q.r, q.k, 0.4) / 0.17;
      if (hand.dirt > 1) {
        shelf.drop(hand.dirt);
        hand.dirt = 0;
      }
      d += st;
    }
    q.d = q.l;
    q.p.update(0);
  };
  w.clean = (i) => paths[i] && rubAll(paths[i]);
  const clock = new Clock(a, TALL);
  const button = $('.bang'),
    hint = $('[data-repair]');
  const fuse = button?.textContent,
    faded = hint?.textContent;
  function change(app) {
    boom = -1;
    clock.put(app);
    if (button) button.textContent = clock.present ? 'Wind the clock.' : fuse;
    if (hint) hint.textContent = clock.present ? 'Look for the gold leaf.' : faded;
  }
  change(apps.app);
  apps.onFrame(({ app }) => {
    change(app);
    if (w.still) w.run(0);
  });
  function wind() {
    clock.wind();
    if (w.still) w.run(0);
  }
  const swing = (p) => {
      p.sw ||= { a: 0, v: 0 };
      return p.sw;
    },
    crack = () => {
      if (boom >= 0) return;
      w.reveal = true;
      if (w.still) {
        if (w.found) a.u.uFl.value = 1;
        again();
      } else boom = 0;
    };
  let away = false;
  w.live = (dt, u) => {
    if (scrollY > 50 !== away) {
      away = !away;
      document.documentElement.classList.toggle('away', away);
    }
    const s = size(),
      i = at.k > 0.5 ? at.i + 1 : at.i,
      q = paths[Math.min(5, i)],
      still = w.still;
    fly.g.scale.setScalar(TALL ? 0.8 : 0.62);
    shelf.update(dt);
    bits.update(dt);
    // years go by, right after the last stroke
    if (a.ageing) {
      const g = a.ageing;
      g.t += dt / 1.9;
      const k = smooth(0, 1, g.t);
      a.u.uYears.value = k;
      const st = Math.min(8, Math.floor(k * 8.01));
      if (st !== g.n) {
        g.n = st;
        w.easel.dry(g.c, st / 8, st === 8);
      }
      if (g.t >= 1) a.ageing = null;
    }
    if (recede >= 0) {
      recede += dt / 2.6;
      for (const p of all) p.u.uOld.value = smooth(0, 1, recede);
      if (recede >= 1) {
        recede = -1;
        for (const p of all) {
          p.est.fill(0);
          p.reset();
          p.u.uOld.value = 0;
        }
        paths = make();
        if (still) w.clean(0);
      }
    }
    // closer sheets fade in when you are close
    const zoom = smooth(13, 9.5, at.h * (TALL ? 0.62 : 1)),
      pick = at.x < a.x === !TALL ? a.near1 : a.near2,
      U2 = a.u;
    if (pick && pick !== a.cur && U2.uK2.value < 0.02) {
      a.cur = pick;
      U2.tA2.value = pick.col;
      U2.tN2.value = pick.nor;
      U2.uR2.value.copy(pick.view);
    }
    const want = a.cur && a.cur === pick && at.y > -14 ? zoom : 0;
    U2.uK2.value += (want - U2.uK2.value) * (still ? 1 : 1 - Math.exp(-dt * 7));
    // the swab
    const ready = w.done && !a.ageing && recede < 0;
    hand.hide(still || !ready || i > 4);
    if (ready && !still) {
      if (q && q.p.on && q.d < q.l) {
        const v = q.p === a && i === 0 ? 2.5 : 2.2;
        q.d = Math.min(q.l, q.d + (hand.away > 0 ? 0 : dt * v * (0.65 + 0.35 * Math.sin(w.t * 7))));
        const [x, y] = q.p.toWall(...q.at(q.d));
        hand.move(
          dt,
          x,
          y,
          false,
          s,
          (x0, y0, x1, y1) => q.p.rub(...q.p.toPaint(x0, y0), ...q.p.toPaint(x1, y1), q.r * 0.95, q.k) / 0.17,
          20,
        );
      } else {
        const p = q?.p || a,
          x = Math.min(at.x + ((at.h * w.W) / w.H) * 0.5 - s * 9, p.x + (p.A * p.H) / 2 - s * 6),
          y = Math.max(at.y - at.h * 0.2, p.y - p.H * 0.42);
        hand.move(dt, x + Math.sin(w.t * 0.9) * s * 1.2, y + Math.cos(w.t * 1.3) * s * 0.8, true, s, null, 5);
      }
    }
    // the fly
    if (!still && ready) {
      const p = on(at.x, at.y) || (i < 3 ? a : i === 3 ? b : c);
      if (p.on && i < 5) fly.update(dt, w.t, box(p), hand.mesh.visible ? hand.pos : null, s * 3.2);
    }
    // the phone buzzes; a letter lights up when you point at its post; the bomb does what bombs do
    let g = 0,
      gx = 0,
      gy = 0,
      gs = 0.1,
      gc = [0.5, 0.9, 1];
    if (w.spots && !still) {
      buzz -= dt;
      if (buzz < 0 && buzz > -1.5) {
        g = 0.55 * Math.pow(Math.max(0, Math.sin(-buzz * 21)), 0.5) * (1 - -buzz / 1.5);
        [gx, gy] = w.spots.phone;
        gs = 0.11;
        gc = [1, 0.55, 0.65];
      }
      if (buzz < -1.5) buzz = 7 + w.rand() * 6;
    }
    if (boom >= 0 && w.spots) {
      boom += dt;
      const [fx, fy] = w.spots.spark,
        [wx, wy] = a.toWall(fx, fy),
        [bx, by] = a.toWall(...w.spots.bomb);
      if (boom < 1.5) {
        g = 1.1 + 0.5 * Math.sin(boom * 60) + boom;
        gx = fx;
        gy = fy;
        gs = 0.07 + boom * 0.06;
        gc = [2.6, 1.5, 0.5];
        if (!still) for (let n = 0; n < 2; n++) bits.fire(wx, wy, 0.8);
      } else {
        if (!blown) {
          blown = true;
          const r = w.rand;
          for (let n = 0; n < 60; n++) bits.fire(bx, by, 3.2);
          if (w.found)
            for (const p of w.spots.late)
              for (let n = 0; n < 34; n++) {
                const [x, y] = a.toWall(p[0] + (r() - 0.5) * 0.1, p[1] + (r() - 0.5) * 0.1);
                bits.chip(
                  x,
                  y,
                  new T.Color(['#6b5a3c', '#8d7a55', '#4a3a24', '#3a2a18'][(r() * 4) | 0]),
                  1.2,
                );
              }
          swing(a).v = 1.1;
          w.shake = 0.8;
        }
        const t = boom - 1.5;
        g = 9 * Math.exp(-t * 6);
        [gx, gy] = w.spots.bomb;
        gs = 0.5;
        gc = [3, 1.7, 0.7];
        a.u.uSoot.value = 1.5 * smooth(0, 0.1, t) * smooth(7, 1.2, t);
        if (w.found) a.u.uFl.value = Math.max(a.u.uFl.value, smooth(0.05, 1.1, t));
        if (t > 7) {
          boom = -1;
          blown = false;
          a.u.uSoot.value = 0;
        }
      }
    }
    a.u.uGl.value.set(g, gs);
    a.u.uGp.value.set(gx, gy);
    a.u.uGc.value.set(...gc);
    {
      const l = LETTERS[hot] || LETTERS[0],
        G = c.u.uGl.value;
      G.x += ((hot >= 0 ? 0.55 : 0) - G.x) * (still ? 1 : 1 - Math.exp(-dt * 9));
      G.y = 0.17;
      if (hot >= 0) c.u.uGp.value.set((l[0] + 5.8) / 9.2, (l[1] + 4.6) / 9.2);
      c.u.uGc.value.set(1.5, 1.15, 0.7);
    }
    for (const p of all) {
      const S = swing(p);
      S.v += (-S.a * 30 - S.v * 1.1) * dt;
      S.a += S.v * dt;
      p.group.rotation.z = S.a * 0.045;
      const y = Math.abs(p.y - at.y) < p.H + at.h * 1.2;
      p.group.visible = y;
      if (p.jobs.length || y) p.update(dt);
    }
  };
  if (w.still || PIN) {
    const go = w.live,
      did = new Set();
    w.live = (dt, u) => {
      if (w.done)
        paths.forEach((q, n) => {
          if (q && !did.has(n) && q.p.on && Math.abs(n - at.i) < 1.6) {
            did.add(n);
            rubAll(q);
          }
        });
      go(dt, u);
    };
  }
  w.poke = (r) => {
    if (!w.done) return;
    r.intersectPlane(plane, SX);
    const p = on(SX.x, SX.y);
    if (p) {
      const [x, y] = p.toPaint(SX.x, SX.y);
      if (p === a && clock.hit(x, y)) return wind();
      if (
        p === a &&
        !clock.present &&
        w.spots &&
        Math.hypot(x - w.spots.bomb[0], y - w.spots.bomb[1]) < (TALL ? 0.1 : 0.13) &&
        boom < 0
      )
        return crack();
      for (let i = 0; i < 3; i++)
        hand.dirt += p.rub(x - 0.03, y + (i - 1) * 0.03, x + 0.03, y + (i - 1) * 0.03, 0.055, 0.6) / 0.1;
      if (hand.dirt > 1) {
        shelf.drop(1);
        hand.dirt = 0;
      }
    } else
      for (const p of all)
        if (Math.abs(SX.x - p.x) < (p.A * p.H) / 2 + RIM && Math.abs(SX.y - p.y) < p.H / 2 + RIM)
          swing(p).v += (SX.x > p.x ? -1 : 1) * 0.7;
  };
  const again = () => {
    if (w.still) w.run(2);
  };
  $$('.lamps button').forEach((B, i) =>
    B.addEventListener('click', () => {
      mode = i;
      $$('.lamps button').forEach((o, j) => o.setAttribute('aria-pressed', String(i === j)));
      again();
    }),
  );
  $('.brown')?.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
    setTimeout(() => {
      recede = 0;
    }, 700);
  });
  button?.addEventListener('click', () => {
    if (clock.present) return wind();
    if (!w.spots) {
      w.reveal = true;
      return;
    }
    const y = w.H / 2 - ((a.toWall(...w.spots.bomb)[1] - at.y) / at.h) * w.H;
    if (y < 90) scrollBy({ top: y - w.H * 0.34, behavior: calm ? 'instant' : 'smooth' });
    crack();
  });
  $$('[data-letter]').forEach((l) => {
    const n = +l.dataset.letter,
      set = (v) => () => {
        hot = v;
        again();
      };
    l.addEventListener('focusin', set(n));
    l.addEventListener('focusout', set(-1));
  });
}

/* inner pages: the ledge again, with another word cut in it */
function* strip(w) {
  const word = w.word || inscription.split(' ')[0],
    a = w.W / w.H,
    half = Math.min(8, Math.max(word.length * 0.78 + 0.9, Math.min(8, 2.25 * a))),
    h = (half * 2) / a,
    y1 = -2.75 + h - 0,
    size = 1.66,
    win = [-half, -2.75, half, y1],
    A = (half * 2) / h,
    H = h;
  w.strip = { h: H, y: -Math.min(1.16, H * 0.19) };
  {
    const e = $('.index h1, .lost h1'),
      chalked = () => {
        const px = w.H / H;
        if (e) {
          e.style.setProperty('--y', (w.H / 2 - (-H / 2 + 1.55 - w.strip.y) * px).toFixed(1) + 'px');
          e.style.setProperty('--s', (1.98 * px).toFixed(1) + 'px');
        }
      };
    chalked();
    let sizing;
    addEventListener('resize', () => {
      clearTimeout(sizing);
      sizing = setTimeout(chalked, 60);
    });
  }
  const p = new Panel(w, { A, H, x: 0, y: 0, z: 0.02 });
  w.scene.add(p.group);
  w.shelf = new Shelf(null, true);
  p.u.tA.value = GROUND();
  p.group.add(frame(A * H, H, { shell: 0, fine: 0.05, W: 1.1 }));
  if (!PIN) yield 'open';
  const S = yield* still(w, { win, words: [{ s: word, size, y: -1.4, gap: 0.06 }] }),
    cheap = w.soft && !FULL;
  yield* paintIt(w, p, S, {
    px: cheap ? 420 : w.phone ? 760 : 700,
    live: !w.still && !PIN,
    refH: cheap ? 300 : 620,
  });
  w.done = true;
  document.documentElement.classList.add('painted', ...(PIN || w.still ? ['now'] : []));
  p.u.tM.value = mends(A, 5, [[0.2, 0.1, A - 0.2, 0.8, Math.round(6 * A), 0.06]]);
  const hand = new Hand(w, { drop() {} }),
    P = rows(0.1 * A, 0.05, 0.9 * A, 0.86, 0.13, 0.02);
  let d = 0,
    l = 0;
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push((l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])));
  const at1 = (d) => {
    let i = 1;
    while (i < L.length - 1 && L[i] < d) i++;
    const t = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1));
    return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)];
  };
  const all = () => {
    while (d < l) {
      p.rub(...at1(d), ...at1(Math.min(l, d + 0.1)), 0.115, 0.62, 0.4);
      d += 0.1;
    }
    while (p.jobs.length) p.update(0);
  };
  hand.hide(true);
  if (w.still || PIN) all();
  w.live = (dt) => {
    const s = 0.02 * H;
    if (p.ageing) {
      const g = p.ageing;
      g.t += dt / 1.6;
      const k = smooth(0, 1, g.t),
        st = Math.min(6, Math.floor(k * 6.01));
      p.u.uYears.value = k;
      if (st !== g.n) {
        g.n = st;
        w.easel.dry(g.c, st / 6, st === 6);
      }
      if (g.t >= 1) p.ageing = null;
    }
    if (!w.still && !PIN && !p.ageing) {
      hand.hide(false);
      const rub = (r, k) => (x0, y0, x1, y1) => p.rub(...p.toPaint(x0, y0), ...p.toPaint(x1, y1), r, k) / 0.4;
      if (d < l) {
        d = Math.min(l, d + dt * 2.2);
        const [x, y] = p.toWall(...at1(d));
        hand.move(dt, x, y, false, s, rub(0.115, 0.62), 20);
      } else hand.move(dt, half * 0.8 + Math.sin(w.t) * s, -H * 0.2, true, s, null, 5);
    }
    p.update(dt);
  };
  gone(S.scene);
  w.easel.finish();
  if (PIN) yield 'open';
  else if (w.still) w.run(1);
}
start(plan);
