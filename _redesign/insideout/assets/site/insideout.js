// One ball, two sides. Scroll and it turns itself inside out, through itself; the page that was printed on the inside is now outside.
import { stage, m3, m4, unit, cross, sub, LAMP } from './stage.js';
import { point, shapeAt } from './turn.js';
import { pagePrint, nameArt, bombArt, boomArt } from './prints.js';
import { rustle } from './rustle.js';
const { PI, sin, cos, tan, min, max, hypot, floor, exp, atan2, abs, round, sqrt } = Math,
  root = document.documentElement,
  $ = (s) => document.querySelector(s),
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still'),
  pin = q.has('u') ? +q.get('u') : null;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  mix = (a, b, f) => a + (b - a) * f,
  mixv = (a, b, f) => a.map((v, i) => mix(v, b[i], f)),
  ease = (x) => {
    x = clamp(x);
    return x * x * x * (x * (x * 6 - 15) + 10);
  },
  step = (a, b, x) => ease((x - a) / (b - a));
const hex = (h) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const SATIN = 0,
  FOIL = 1,
  RUBBER = 2,
  VELVET = 3,
  LINEN = 4,
  NET = 5,
  PRINT = 6;
const CLOTHS = [
  {
    kind: SATIN,
    col: hex('#c4121c'),
    col2: hex('#f6ead6'),
    wall: hex('#e9d3c4'),
    floor: hex('#d9b9a6'),
    key: 2.5,
  },
  {
    kind: FOIL,
    col: hex('#e6e3dc'),
    col2: hex('#ffffff'),
    wall: hex('#2450b8'),
    floor: hex('#122a78'),
    key: 2.6,
    card: 1,
  },
  {
    kind: RUBBER,
    col: hex('#15161a'),
    col2: hex('#2c2e34'),
    wall: hex('#efe9dc'),
    floor: hex('#d8cfbd'),
    key: 2.6,
    disc: 1,
  },
  {
    kind: VELVET,
    col: hex('#0b4a35'),
    col2: hex('#5fc79a'),
    wall: hex('#e2a9a4'),
    floor: hex('#c98580'),
    key: 2.7,
  },
  {
    kind: LINEN,
    col: hex('#f3ead8'),
    col2: hex('#1f4fa8'),
    wall: hex('#f0b429'),
    floor: hex('#dd9312'),
    key: 2.3,
  },
  {
    kind: NET,
    col: hex('#f3dfe6'),
    col2: hex('#ffffff'),
    wall: hex('#2a1238'),
    floor: hex('#170a24'),
    key: 2.6,
  },
];
const BOOM = {
    kind: PRINT,
    col: hex('#f2430f'),
    col2: hex('#ffc02e'),
    wall: hex('#15161a'),
    floor: hex('#0b0b0e'),
    key: 2.7,
    disc: 0,
  },
  LINING = { ...CLOTHS[0], kind: SATIN, col: hex('#e8b04a'), wall: CLOTHS[0].wall },
  LAST = 5,
  FAR = 5.4,
  ORANGE = hex('#ff5a1f'),
  IVORY = hex('#f4f0e6');
// every turn is watched from somewhere else: over the top, from the side, from inside it, from below
const TURNS = [
    { tip: 1.22, spin: 1.7 },
    { tip: 0.42, spin: -1.5 },
    { tip: 0.62, spin: 2.5, zoom: 1.16 },
    { tip: -0.5, spin: 1.3 },
    { tip: 0.8, spin: 2.4 },
  ],
  SHOW = { tip: 0.85, spin: 2 },
  tipAt = (t, v = SHOW) =>
    m3.mul(m3.x(-PI / 2 + mix(0.2, v.tip, step(0, 0.42, t) * step(1, 0.66, t))), m3.z(v.spin * ease(t)));
try {
  begin();
} catch (e) {
  plain(e);
}
function plain(e) {
  root.classList.remove('js', 'lit');
  document.title = document.title.replace(/ ready$/, '') + ' ready';
  console.info('The ball could not start, so the page is showing its words alone.', e.message || e);
}

async function begin() {
  const canvas = $('.stage'),
    band = canvas.hasAttribute('data-band');
  if (!root.classList.contains('js')) root.classList.add('js');
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: pin != null,
  });
  if (!gl) return plain('no 3D here');
  const who = gl.getExtension('WEBGL_debug_renderer_info'),
    soft =
      /swiftshader|llvmpipe|software/i.test(who ? gl.getParameter(who.UNMASKED_RENDERER_WEBGL) : '') &&
      pin == null;
  let S;
  try {
    S = stage(gl, soft || band);
  } catch (e) {
    return plain(e);
  }
  const leaves = [...document.querySelectorAll('.leaf')],
    acts = [...document.querySelectorAll('.act')],
    live = !calm && !still,
    sound = rustle($('[data-sound]')),
    note = $('.note'),
    touch = matchMedia('(hover: none)').matches;
  let W = 1,
    H = 1,
    dpr = 1,
    scale = soft ? 0.5 : 1,
    R = 300,
    tall = false,
    short = false,
    tops = [0],
    u = 0,
    time = 0,
    turnNow = 0,
    seen = { r: 300, up: 0, side: 0 },
    shown = -2,
    blown = false;
  /* prints */
  const blank = S.none,
    pages = CLOTHS.map(() => null),
    boomPage = [null],
    art = { name: null, bomb: null, boom: null };
  let stale = true;
  const paint = () => {
    if (!stale || band) return;
    stale = false;
    const box = canvas.getBoundingClientRect();
    art.name = S.picture(
      nameArt(
        '#f6ead6',
        tall ? clamp((1.02 / 0.628) * Math.asin(min(1, (0.94 * W) / 2 / R)) - 1.02, 0, 0.8) : 1,
      ),
      art.name,
    );
    art.bomb = S.picture(bombArt(tall), art.bomb);
    art.boom = S.picture(boomArt(tall), art.boom);
    const d = min(2, devicePixelRatio || 1) * (soft ? 0.8 : 1);
    leaves.forEach((l, i) => {
      l.classList.remove('blown');
      pages[i] = S.picture(pagePrint(l, W, H, d, box), pages[i]);
    });
    leaves[2].classList.add('blown');
    boomPage[0] = S.picture(pagePrint(leaves[2], W, H, d, box), boomPage[0]);
    leaves[2].classList.toggle('blown', blown);
  };
  /* the window on to it */
  const fit = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return false;
    if (w !== W || h !== H) stale = true;
    W = w;
    H = h;
    tall = !band && W < H * 0.8;
    short = !band && H < 560 && W > H;
    root.classList.toggle('short', short);
    R = band
      ? H * 0.355
      : tall
        ? min(W * 0.8, H * 0.4)
        : short
          ? min(W * 0.24, H * 0.41)
          : min(H * 0.47, W * 0.43);
    root.style.setProperty('--ball', R + 'px');
    dpr = min(devicePixelRatio || 1, 2) * scale;
    const cw = max(2, round(W * dpr)),
      ch = max(2, round(H * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    S.size(cw, ch);
    leaves.forEach((l, i) => {
      const v = viewOf(i);
      l.style.setProperty('--ball', v.r + 'px');
      l.style.setProperty('--dy', (-v.up * H) / 2 + 'px');
    });
    const y = scrollY;
    tops = acts.map((a) => a.getBoundingClientRect().top + y);
    return true;
  };
  const viewOf = (k) => {
      const bomb = k === 2 || k === 'boom',
        side = short ? 0.47 : 0;
      return bomb
        ? { r: R * 0.84, up: short ? -0.17 : tall ? -0.03 : -0.135, side }
        : { r: R, up: band ? -0.1 : short ? -0.08 : 0, side };
    },
    printOf = (k) => {
      const v = viewOf(k),
        l = lensFor(v.r);
      return m4.mul(m4.lens(l[0], l[1], 0.5, 40, v.up, v.side), m4.look([0, 0, FAR], [0, 0, 0], [0, 1, 0]));
    };
  const lensFor = (r) => {
    const k = ((1 / sqrt(FAR * FAR - 1)) * (H / 2)) / r;
    return [(k * W) / H, k];
  };
  const where = () => {
    if (band) return clamp(scrollY / max(1, min(root.scrollHeight - innerHeight, canvas.clientHeight * 1.1)));
    const y = scrollY + 1;
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const n = tops[i + 1];
    return n ? i + clamp((y - 1 - tops[i]) / (n - tops[i])) : i;
  };
  /* what the hand does */
  const spin = [0, 0],
    dspin = [0, 0],
    dent = [0, 0, 0],
    dentTo = [0, 0, 0];
  let down = null,
    wob = 0,
    dwob = 0,
    lastTurn = 0,
    idle = 9;
  const hand = { on: false, t: 0, to: 0, v: 0, a: 0, b: 0, hold: false, done: null };
  let intro = live && pin == null && !band ? 0 : 1,
    inside = 0,
    insideTo = 0,
    bang = null,
    sew = 0,
    sewTo = 0,
    look = [0, 0],
    away = 0,
    lon = 0,
    held = null,
    still_ = 0,
    peek = 0;
  const at_ = [0, 0],
    lean = [0, 0];
  const drive = (a, b, from, to, secs, done) =>
    Object.assign(hand, { on: true, a, b, t: from, to, v: (to - from) / secs, done, from: u });
  const setBlown = (v) => {
    blown = v;
    leaves[2].classList.toggle('blown', v);
    $('[data-bang]').textContent = v ? 'Put it back' : 'Set it off';
  };
  const clothOf = (i) => (i === 2 && blown ? 'boom' : i),
    C = (k) => (k === 'boom' ? BOOM : k === 'lining' ? LINING : CLOTHS[k]);
  /* fuse */
  const fuseN = 40,
    fuseR = 9,
    path = (f) => [
      0.1 + 0.3 * f + 0.1 * sin(f * 4),
      0.985 + 0.3 * sin(f * 2.3) * (1 - 0.25 * f),
      0.02 + 0.1 * sin(f * 5),
    ],
    rope = (() => {
      const p = [],
        n = [],
        ix = [];
      for (let i = 0; i <= fuseN; i++) {
        const f = i / fuseN,
          c = path(f),
          d = unit(sub(path(f + 0.01), path(f - 0.01))),
          a = unit(cross(d, [0, 0, 1])),
          b = cross(d, a);
        for (let j = 0; j <= fuseR; j++) {
          const g = (j / fuseR) * 2 * PI,
            v = a.map((x, k) => x * cos(g) + b[k] * sin(g));
          p.push(...c.map((x, k) => x + v[k] * 0.03));
          n.push(...v);
        }
      }
      for (let i = 0; i < fuseN; i++)
        for (let j = 0; j < fuseR; j++) {
          const a = i * (fuseR + 1) + j,
            b = a + fuseR + 1;
          ix.push(a, a + 1, b, b, a + 1, b + 1);
        }
      return S.solid(p, n, ix);
    })();
  const lathe = (prof) => {
    const p = [],
      n = [],
      ix = [],
      M = 28;
    prof.forEach(([r, y], i) => {
      const a = prof[max(0, i - 1)],
        b = prof[min(prof.length - 1, i + 1)],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      for (let j = 0; j <= M; j++) {
        const g = (j / M) * 2 * PI;
        p.push(r * cos(g), y, r * sin(g));
        n.push((cos(g) * (b[1] - a[1])) / l, -(b[0] - a[0]) / l, (sin(g) * (b[1] - a[1])) / l);
      }
    });
    for (let i = 0; i < prof.length - 1; i++)
      for (let j = 0; j < M; j++) {
        const a = i * (M + 1) + j,
          b = a + M + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    return S.solid(p, n, ix);
  };
  const cap = lathe([
      [0, 0.97],
      [0.17, 0.97],
      [0.19, 0.985],
      [0.19, 1.055],
      [0.175, 1.075],
      [0.05, 1.08],
      [0, 1.08],
    ]),
    needle = lathe([
      [0, 0],
      [0.004, 0.02],
      [0.011, 0.12],
      [0.013, 0.3],
      [0.011, 0.34],
      [0, 0.345],
    ]);
  const star = (() => {
    const p = [],
      n = [],
      ix = [];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * PI,
        dx = cos(a),
        dy = sin(a),
        o = p.length / 3;
      for (const [s, w, z] of [
        [-1, -1, 1],
        [1, -1, 1],
        [1, 1, 1],
        [-1, 1, 1],
      ]) {
        p.push(dx * s * 0.15 - dy * w * 0.032, dy * s * 0.15 + dx * w * 0.032, 0.012 * z + k * 0.002);
        n.push(0, 0, 1);
      }
      ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return S.solid(p, n, ix);
  })();
  const sparks = [];
  let sparkInk = [1, 0.6, 0.2];
  const burst = (n, at, sp, ink) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 2 * PI,
        b = Math.random() * 2 - 1,
        r = sqrt(1 - b * b),
        v = sp * (0.4 + Math.random());
      sparks.push({ p: [...at], v: [r * cos(a) * v, b * v, r * sin(a) * v], a: 1, d: 0.8 + Math.random() });
    }
    if (ink) sparkInk = ink;
  };
  const curve = (f) => {
    const phi = f * 2 * PI;
    return [phi, 1.22 * sin(2 * phi + 0.5) * sin(phi * 0.5)];
  };
  const stir = (p, tip, size, sh) => {
      let v = [
        p[0] * sh[0] * (1 + sh[2] * p[2] * p[2]),
        p[1] * sh[0] * (1 + sh[2] * p[2] * p[2]),
        p[2] * sh[1],
      ];
      return m3.on(spinM(), m3.on(tip, v)).map((x) => x * size);
    },
    spinM = () => m3.mul(m3.x(spin[0]), m3.y(spin[1]));
  function step_(dt) {
    // everything that moves
    time += dt;
    const k = (v) => 1 - exp(-dt * v);
    for (let i = 0; i < 2; i++) lean[i] += (at_[i] - lean[i]) * k(3.5);
    if (live) u = where();
    else u = round(where());
    if (pin != null && pinned != null) u = pinned;
    if (intro < 1) {
      intro = min(1, intro + dt / 2.3);
      if (scrollY > 40) intro = 1;
    }
    if (hand.on) {
      if (!down) hand.t += hand.v * dt * (hand.ease ? hand.ease(hand.t) : 1);
      if ((hand.v > 0 && hand.t >= hand.to) || (hand.v < 0 && hand.t <= hand.to)) {
        hand.t = hand.to;
        hand.on = false;
        hand.done?.();
        hand.done = null;
      }
      if (abs(u - hand.from) > 0.12 && !insideTo) {
        hand.on = false;
        hand.done?.();
        hand.done = null;
      }
    }
    if (bang) {
      bang.t += dt;
      if (bang.t < 1.25) {
        burst(2, fuseTip(), 0.5, [1, 0.55, 0.15]);
      } else if (!bang.gone) {
        bang.gone = true;
        sound.bang();
        burst(170, [0, 0, 0.6], 3.4, [1, 0.5, 0.12]);
        dwob += 5;
        drive(2, 'boom', 0.06, 1, 3.4, () => {
          setBlown(true);
          bang = null;
          hand.after = true;
        });
        hand.ease = (t) => 1.9 - 1.5 * step(0.1, 0.8, t);
      }
    }
    for (const s of sparks) {
      s.a -= dt * s.d;
      s.v[1] -= dt * 1.6;
      s.p = s.p.map((x, i) => x + s.v[i] * dt);
    }
    for (let i = sparks.length; i--;) if (sparks[i].a <= 0) sparks.splice(i, 1);
    const sewing = sew > 0 && sew < 1 && sewTo && turnNow === 0 && held;
    if (sewing) {
      const p = m3.on(held, point(0, ...curve(sew)).p),
        g = atan2(p[0], p[2]);
      lon += atan2(sin(g - lon), cos(g - lon));
      idle = 9;
    }
    idle += dt;
    tease(dt);
    if (!down) {
      for (let i = 0; i < 2; i++) {
        const home = i && sewing ? -lon : i && resting() ? round(spin[1] / (2 * PI)) * 2 * PI : 0,
          back = resting() ? (idle > 0.9 ? 9 : 0) : i ? 0 : 3;
        dspin[i] += (home - spin[i]) * back * dt;
        dspin[i] *= exp(-dt * (back ? 4.2 : 1.1));
        spin[i] += dspin[i] * dt;
        if (abs(spin[i] - home) < 0.0004 && abs(dspin[i]) < 0.002 && resting() && !sewing) {
          spin[i] = 0;
          dspin[i] = 0;
        }
      }
    }
    for (let i = 0; i < 3; i++) dent[i] += (dentTo[i] - dent[i]) * k(i < 2 ? 14 : 9);
    const v = abs(turnNow - lastTurn) / max(dt, 0.001);
    lastTurn = turnNow;
    const speed = v + hypot(...dspin) * 0.25;
    dwob += -wob * 60 * dt;
    dwob *= exp(-dt * 3.2);
    wob += dwob * dt;
    wob = clamp(wob, -1, 1);
    away += (min(1, v * 1.5) - away) * k(5);
    sound.step(min(1, speed * 1.3), face().kind);
    if (!live) wob = dwob = away = 0;
    inside += (insideTo - inside) * k(1.6);
    if (abs(inside - insideTo) < 0.002) inside = insideTo;
    if (sew !== sewTo) {
      const was = floor(sew * 60);
      sew = sewTo > sew ? min(sewTo, sew + dt / 4.2) : max(sewTo, sew - dt * 1.4);
      if (floor(sew * 60) !== was) sound.stitch();
      if (sew === 1)
        say('One thread, sewn all the way round. Scroll, and look for the place where it breaks.');
    }
  }
  const tease = (dt) => {
    still_ =
      live &&
      pin == null &&
      !band &&
      u < 0.02 &&
      intro >= 1 &&
      !hand.on &&
      !insideTo &&
      !down &&
      !sew &&
      idle > 0.9
        ? still_ + dt
        : 0;
    const c = (still_ - 2.6) % 14;
    peek = still_ > 2.6 && c < 5 ? 0.24 * sin((PI * c) / 5) ** 2 : peek > 0.002 ? peek * exp(-dt * 5) : 0;
  };
  const resting = () => !hand.on && turnNow === 0 && !insideTo,
    face = () => C(clothOf(min(LAST, round(u)))),
    fuseTip = () => path(max(0.02, 1 - (bang ? min(1, bang.t / 1.25) : 0)));
  function act() {
    if (band) return { a: 0, b: 1, t: u };
    if (hand.on || insideTo) return { a: hand.a, b: hand.b, t: hand.t };
    if (intro < 1) return { a: 'lining', b: 0, t: mix(0.5, 1, 1 - (1 - intro) ** 2.2) };
    const i = min(LAST, floor(u + 1e-4)),
      f = u - i;
    if (i === LAST) return { a: LAST, b: LAST, t: 0 };
    let t = step(0.1, 0.93, f);
    t = mix(clamp((f - 0.1) / 0.83), t, 0.55);
    if (i === 0) t = max(t, peek);
    return { a: clothOf(i), b: clothOf(i + 1), t: t < 4e-4 ? 0 : t > 0.9996 ? 1 : t };
  }
  const artOf = (k) =>
      k === 0 && !band ? [art.name, 0.55] : k === 2 ? [art.bomb, 0.35] : k === 'boom' ? [art.boom, 0] : null,
    pageOf = (k) => (k === 'boom' ? boomPage[0] : typeof k === 'number' ? pages[k] : null);
  function show() {
    let { a, b, t } = act();
    const way = typeof a === 'number' && b === a + 1 ? TURNS[a] : SHOW;
    if (t === 1) {
      a = b;
      t = 0;
    }
    turnNow = t;
    const A = C(a),
      B = C(b),
      m = step(0, 1, t),
      mid = sin(PI * t) ** 2,
      tip = tipAt(t, way),
      [sx_, sz_, far_] = shapeAt(t),
      sh = [sx_, sz_, 0],
      tipA = (held = tipAt(0, way)),
      tipB = tipAt(1, way),
      f = step(0.12, 0.88, t),
      w = mixv(A.wall, B.wall, f),
      fl = mixv(A.floor, B.floor, f),
      at = hypot(...spin) + (down && !down.tap ? 1 : 0);
    const flat = t === 0 && at < 0.002 && intro >= 1 && inside < 0.02 && abs(dent[2]) < 0.02 && !hand.on,
      on = t === 0 && (typeof a === 'number' ? a : 2); // the browser's own letters when nothing moves, the print when it does
    const want = band
      ? -1
      : short
        ? hand.on || insideTo || inside > 0.02 || intro < 1
          ? -1
          : t < 0.03 && typeof a === 'number'
            ? a
            : t < 0.03
              ? 2
              : t > 0.97
                ? typeof b === 'number'
                  ? b
                  : 2
                : -1
        : flat
          ? on
          : -1;
    if (want !== shown) {
      shown = want;
      leaves.forEach((l, i) => l.classList.toggle('on', i === want));
    }
    const near_ = min(LAST, round(u));
    if (root.dataset.at !== String(near_)) {
      root.dataset.at = near_;
    }
    const size = 1,
      zoom =
        ((tall ? mix(1, 0.66, step(0, 0.3, t) * step(1, 0.74, t)) : 1) * mix(1, 1.02, mid)) / max(1, far_),
      va = viewOf(a),
      vb = viewOf(b),
      vf = step(0.1, 0.9, t),
      r_ = mix(va.r, vb.r, vf) * zoom * mix(1, way.zoom || 1, step(0.1, 0.45, t) * step(0.9, 0.6, t)),
      up = mix(va.up, vb.up, vf),
      side = va.side,
      l0 = lensFor(r_),
      it = max(ease(inside), way.dive ? 1 : 0),
      eyeO = [0, 0, FAR],
      down_ = den,
      ax = (z) => stir([0, 0, z], tip, size, sh),
      deep = it > 0 ? ax(down_ + sin(time * 0.23) * 0.02) : eyeO,
      fw = unit(sub(ax(-1), ax(1))),
      rt = unit(cross(fw, [0, 1, 0.02])),
      uu = cross(rt, fw),
      ly = inside > 0.01 ? look[1] : 0,
      lp = inside > 0.01 ? look[0] : 0,
      face_ = fw.map((v, i) => v * cos(ly) * cos(lp) + rt[i] * sin(ly) * cos(lp) + uu[i] * sin(lp)),
      eye = mixv(eyeO, deep, it),
      tgt =
        it > 0
          ? mixv(
              [0, 0, 0],
              deep.map((v, i) => v + face_[i]),
              it,
            )
          : [0, 0, 0],
      wide_ = max(0.85, (0.85 * H) / W),
      tn = [mix(l0[0], (wide_ * W) / H, it), mix(l0[1], wide_, it)],
      shake = bang?.gone ? exp(-(bang.t - 1.25) * 3.4) * 0.05 : 0;
    eye[0] += sin(time * 71) * shake;
    eye[1] += cos(time * 63) * shake;
    const grey = [0.2126, 0.7152, 0.0722].reduce((s, k, i) => s + (k * (w[i] + fl[i])) / 2, 0),
      tone = it > 0.4 ? 'deep' : grey > 0.2 ? 'dark' : 'light';
    if (root.dataset.ink !== tone) root.dataset.ink = tone;
    seen = { r: r_, up, side };
    const view = m4.look(eye, tgt, [0, 1, 0]),
      VP = m4.mul(m4.lens(tn[0], tn[1], it > 0.3 ? 0.02 : 0.5, 40, up * (1 - it), side * (1 - it)), view),
      aa = artOf(a),
      ab = artOf(b),
      pa = pageOf(a),
      pb = pageOf(b),
      disc = mix(A.disc ?? 0, B.disc ?? 0, step(0.3, 0.8, t)),
      blowing = a === 2 && b === 'boom',
      solids = [];
    const cloak = 1;
    if ((a === 2 && !band && t < 0.2) || (b === 2 && t > 0.86)) {
      const grow = b === 2 && t > 0 ? step(0.86, 1, t) : blowing ? 0 : step(0.14, 0, t);
      if (grow > 0.01) {
        const sm = spinM(),
          g = [...sm.slice(0, 3), 0, ...sm.slice(3, 6), 0, ...sm.slice(6, 9), 0, 0, 0, 0, 1],
          sc = [grow, 0, 0, 0, 0, grow, 0, 0, 0, 0, grow, 0, 0, (1 - grow) * 0.9, 0, 1],
          M = m4.mul(g, sc);
        solids.push({ mesh: cap, at: M, ink: hex('#1b1c21'), stuff: [0.3, 0] });
        const burn = bang ? min(1, bang.t / 1.25) : 0,
          n = rope.n;
        rope.n = max(0, floor(fuseN * (1 - burn))) * fuseR * 6;
        solids.push({
          mesh: { v: rope.v, n: rope.n },
          at: M,
          ink: hex('#d9cba6'),
          stuff: [0.8, 0],
          twist: 90,
        });
        rope.n = n;
        const tip_ = fuseTip(),
          z = time * (bang ? 9 : 0.9),
          sz = 1 + 0.1 * sin(time * 9);
        solids.push({
          mesh: star,
          at: m4.mul(
            M,
            m4.mul(
              [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...tip_, 1],
              [cos(z) * sz, sin(z) * sz, 0, 0, -sin(z) * sz, cos(z) * sz, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1],
            ),
          ),
          ink: IVORY.map((v) => v * 2.2),
          stuff: [0, -1],
        });
      }
    }
    if ((sew > 0 && sew < 1) || (sew === 1 && live && sewTo)) {
      const h = sew < 1 ? sew : (time * 0.045) % 1,
        [phi, tau] = curve(h),
        o = point(t, phi, tau),
        [p2, t2] = curve(h + 0.004),
        o2 = point(t, p2, t2),
        sg = t === 0 || (t < 0.5 && false) ? -1 : 1,
        P = stir(o.p, tip, size, sh),
        P2 = stir(o2.p, tip, size, sh),
        d = unit(sub(P2, P)),
        eyeD = unit(sub(eye, P));
      let n = stir(o.n, tip, 1, [1, 1, 0]);
      if (n[0] * eyeD[0] + n[1] * eyeD[1] + n[2] * eyeD[2] < 0) n = n.map((v) => -v);
      const up = unit(d.map((v, i) => v + n[i] * 0.35)),
        x = unit(cross(up, n)),
        z = cross(x, up),
        c = P.map((v, i) => v + n[i] * 0.012);
      solids.push({
        mesh: needle,
        at: [...x, 0, ...up, 0, ...z, 0, ...c, 1],
        ink: [0.75, 0.76, 0.8],
        stuff: [0.18, 1],
      });
    }
    S.draw(
      {
        lamp: unit(
          LAMP.map(
            (v, i) =>
              v +
              (i < 2
                ? lean[i] * [0.26, 0.18][i] +
                  (live && pin == null ? [0.09 * sin(time * 0.43), 0.05 * sin(time * 0.31 + 1)][i] : 0)
                : 0),
          ),
        ),
        turn: t,
        tip,
        spin: spinM(),
        shape: sh,
        dent,
        wob: [
          0.012 * wob + 0.006 * away,
          0.01 * wob * abs(wob) + 0.003 * away + (live ? 0.0012 * mid : 0),
          0,
          0,
        ],
        time,
        size,
        restA: tipA,
        restB: tipB,
        VP,
        view,
        tan: tn,
        eye,
        wall: w,
        floor: fl,
        key: mix(A.key, B.key, f),
        card: mix(A.card || 0, B.card || 0, f),
        solid: 1 - 0.75 * step(0.55, 0.95, a === 5 ? 1 : b === 5 ? t : 0),
        down: 1,
        shift: [side * (1 - it), up * (1 - it)],
        disc: [FAR / (FAR + 2.2), 0, tall ? 1.3 : 1.5, disc],
        discCol: ORANGE,
        ring: IVORY,
        page: [pa || blank, pb || blank],
        pages: [pa && !flat && !short ? 1 : 0, pb && t > 0 && !short ? 1 : 0],
        art: [aa?.[0] || blank, ab?.[0] || blank],
        arts: [aa ? 1 : 0, ab ? 1 : 0],
        raise: [aa?.[1] || 0, ab?.[1] || 0],
        print: [printOf(a), printOf(b)],
        hush: [step(0.14, 0, t), a === b && t < 0.5 ? step(0.14, 0, t) : step(0.86, 1, t)],
        kind: [A.kind, B.kind],
        col: [...A.col, ...B.col],
        col2: [...A.col2, ...B.col2],
        loose: [b === 5 && a === 4 ? step(0.18, 0.72, t) : 0, 0],
        mid,
        sew: sew ? sew : 0,
        near: step(0.6, 1, it),
        thread: 1 / (dpr * 1.5),
        far: FAR,
        holes: A.kind === 5 || B.kind === 5,
        solids,
        sparks: sparks.flatMap((s) => [...s.p, s.a]),
        sparkInk,
        still: !live,
      },
      canvas.width,
      canvas.height,
    );
  }
  /* pointer */
  const ray = (e) => {
      const b = canvas.getBoundingClientRect();
      return [
        (e.clientX - b.left - (W / 2) * (1 + seen.side)) / seen.r,
        -(e.clientY - b.top - (H / 2) * (1 - seen.up)) / seen.r,
      ];
    },
    free = (e) => !e.target.closest('a, button, input, .top, .knobs');
  if (!band && live) {
    addEventListener('pointerdown', (e) => {
      if (e.button || !free(e)) return;
      const p = ray(e);
      if (hypot(...p) > 1.25 && !insideTo) return;
      if (e.pointerType === 'mouse' && e.target.closest('.leaf p, .leaf h2, .leaf h3, .leaf li')) return;
      down = { x: e.clientX, y: e.clientY, tap: true, id: e.pointerId };
      dentTo[0] = p[0];
      dentTo[1] = p[1];
      dentTo[2] = 0.2;
      idle = 0;
      sound.poke(face().kind);
    });
    addEventListener(
      'pointermove',
      (e) => {
        const p = ray(e);
        if (e.pointerType === 'mouse') {
          at_[0] = clamp((e.clientX / W) * 2 - 1, -1, 1);
          at_[1] = clamp(1 - (e.clientY / H) * 2, -1, 1);
        }
        if (down && e.pointerId === down.id) {
          const dx = e.clientX - down.x,
            dy = e.clientY - down.y;
          if (down.tap && hypot(dx, dy) < 5) return;
          down.tap = false;
          down.x = e.clientX;
          down.y = e.clientY;
          idle = 0;
          if (insideTo) {
            look[1] -= dx * 0.005;
            look[0] = clamp(look[0] + dy * 0.004, -1.3, 1.3);
            return;
          }
          spin[1] += dx / R;
          dspin[1] = mix(dspin[1], (dx / R) * 60, 0.4);
          if (e.pointerType === 'mouse') {
            spin[0] = clamp(spin[0] + dy / R, -1.3, 1.3);
            dspin[0] = mix(dspin[0], (dy / R) * 60, 0.4);
          }
          dentTo[2] = 0.06;
        } else if (e.pointerType === 'mouse') {
          const r = hypot(...p);
          dentTo[0] = p[0];
          dentTo[1] = p[1];
          dentTo[2] = r < 1.02 && r > 0.74 ? 0.05 : 0;
        }
      },
      { passive: true },
    );
    const up = () => {
      if (!down) return;
      if (down.tap) {
        dwob += 4;
      }
      down = null;
      idle = 0;
      dentTo[2] = 0;
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    addEventListener('blur', up);
  }
  addEventListener('focusin', (e) => {
    const i = leaves.findIndex((l) => l.contains(e.target));
    if (i >= 0 && abs(u - i) > 0.05 && !band) scrollTo({ top: tops[i] + (i ? 1 : 0), behavior: 'instant' });
  });
  const say = (s) => {
    if (note) {
      note.textContent = s;
      clearTimeout(say.t);
      say.t = setTimeout(() => {
        note.textContent = '';
      }, 9000);
    }
  };
  if (!band) {
    $('[data-sew]').addEventListener('click', (e) => {
      sewTo = sewTo ? 0 : 1;
      e.currentTarget.setAttribute('aria-pressed', !!sewTo);
      e.currentTarget.textContent = sewTo ? 'Pull the thread out' : 'Check it';
      say(sewTo ? 'Sewing one thread right round the ball.' : '');
      if (!live) {
        sew = sewTo;
        say(sew ? 'One thread, sewn all the way round.' : '');
        tick(0);
      }
    });
    $('[data-inside]').addEventListener('click', (e) => {
      const i = min(LAST, floor(u + 0.02)),
        was = act();
      insideTo = insideTo ? 0 : 1;
      e.currentTarget.setAttribute('aria-pressed', !!insideTo);
      e.currentTarget.textContent = insideTo ? 'Come out' : 'Go inside';
      if (insideTo) {
        const a = i === LAST ? 5 : clothOf(i),
          b = i === LAST ? 5 : clothOf(i + 1);
        hand.ease = null;
        drive(a, b, was.a === a ? was.t : 0, 0.3, live ? 2.6 : 0.01);
        look = [0, 0];
        say('This is the inside, partway through the turn. Drag to look round.');
      } else {
        hand.ease = null;
        say('');
        drive(hand.a, hand.b, hand.t, 0, live ? -3 * -1 : 0.01);
        hand.v = -hand.t / (live ? 3 : 0.01);
      }
      if (!live) {
        inside = insideTo;
        hand.t = hand.to;
        tick(0);
      }
    });
    $('[data-turn]')?.addEventListener('click', () => {
      hand.ease = null;
      if (!live) {
        hand.on = !hand.on;
        Object.assign(hand, { a: 5, b: 5, t: 0.5, v: 0, from: u });
        tick(0);
        return;
      }
      drive(5, 5, 0.001, 1, 11);
      say('Press and hold to stop it halfway.');
    });
    $('[data-bang]').addEventListener('click', () => {
      if (bang || hand.on) return;
      if (!live) {
        setBlown(!blown);
        tick(0);
        return;
      }
      if (blown) {
        hand.ease = null;
        drive('boom', 2, 0.001, 1, 3, () => setBlown(false));
        return;
      }
      bang = { t: 0 };
      sound.fuse();
    });
  }
  let den = 0.45,
    pinned = pin,
    last = 0,
    lag = 0,
    good = 0;
  const tick = (dt, see = true) => {
    step_(dt);
    if (see) {
      paint();
      show();
    }
  };
  const frame = (now) => {
    requestAnimationFrame(frame);
    const raw = max(0, now - last) / 1000;
    last = now;
    if (document.hidden || (band && scrollY > canvas.offsetTop + H + 60) || !W) return;
    tick(clamp(raw, 0.001, soft ? 0.2 : 0.06));
    if (raw < 1.5) {
      if (raw > 0.028) {
        lag++;
        good = 0;
      } else {
        good++;
        lag = max(0, lag - 0.5);
      }
      if (lag > 16 && scale > (soft ? 0.3 : 0.5)) {
        scale = max(soft ? 0.3 : 0.5, scale * 0.82);
        lag = 0;
        fit();
      } else if (good > 700 && scale < 1 && !soft) {
        scale = min(1, scale * 1.12);
        good = 0;
        fit();
      }
    }
  };
  await S.ready().catch((e) => {
    throw plain(e);
  });
  if (!fit())
    await new Promise((go) => {
      const o = new ResizeObserver(() => {
        if (fit()) {
          o.disconnect();
          go();
        }
      });
      o.observe(canvas);
    });
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 400))]);
  addEventListener('resize', () => {
    fit();
    if (!live || pin != null) tick(0);
  });
  if (!live)
    addEventListener(
      'scroll',
      () => {
        if (pin == null) requestAnimationFrame(() => tick(0));
      },
      { passive: true },
    );
  root.classList.add('lit');
  tick(0.001);
  if (pin == null) {
    if (live) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
    if (still) document.title += ' ready';
    return;
  }
  const run = (n = 1) => {
    for (let i = 0; i < n; i++) tick(0.05, i === n - 1);
    return S.tris();
  };
  window.world = {
    run,
    tick,
    S,
    hand,
    get u() {
      return u;
    },
    set u(v) {
      pinned = v;
    },
    spin,
    dent,
    get blown() {
      return blown;
    },
    setBlown,
    sewn(v) {
      sew = sewTo = v;
    },
    enter(v, a = 0, b = 1, t = 0.3, z = 0.45, y = 0, p = 0) {
      inside = insideTo = v;
      Object.assign(hand, { on: false, a, b, t });
      den = z;
      look = [p, y];
    },
    drive,
    bangNow() {
      bang = { t: 0 };
    },
    R: () => R,
    point,
    tipAt,
    shapeAt,
    lamp(x, y) {
      at_[0] = lean[0] = x;
      at_[1] = lean[1] = y;
    },
  };
  window.photograph = (v, warm = 8) => {
    pinned = v;
    hand.on = false;
    spin[0] = spin[1] = dspin[0] = dspin[1] = 0;
    const i = min(LAST, round(v));
    scrollTo({ top: tops[i] + (i ? 1 : 0), behavior: 'instant' });
    return run(max(1, warm));
  };
  photograph(pin, +(q.get('warm') || 6));
  setTimeout(() => {
    document.title += ' ready';
  }, 60);
}
