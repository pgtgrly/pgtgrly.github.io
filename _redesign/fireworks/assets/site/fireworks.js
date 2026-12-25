// Tonight's display. This file holds where we stand, the programme (scroll, keys, links) and your hands on the firing board.
import { clamp, mix, smooth } from './kit/shape.js';
import { Sky } from './sky.js';
import { PLACE, bend } from './city.js';
import { LAND, HERE } from './land.js';
import { pieces, gather } from './crowd.js';
import { Show, letter, wide } from './show.js';
import words3, { tiles as LETTERS } from './words.js';
import { Bang } from './bang.js';

const root = document.documentElement,
  canvas = document.querySelector('.night'),
  band = canvas.dataset.night === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still');
let pin = q.has('u') ? +q.get('u') : null;
// how long each line of the programme has been burning when a still picture is taken of it
const BEST = [2.6, 5.5, 3.6, 4.4, 3.2, 6.2],
  RAD = Math.PI / 180;

export function start() {
  if (still || pin != null) root.classList.add('fixed');
  const probe = document.createElement('canvas').getContext('webgl2'),
    info = probe.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER),
    );
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  const fixed = still || pin != null,
    phone = Math.min(innerWidth, innerHeight) < 560,
    bang = new Bang(),
    sky = new Sky(canvas, { soft: soft && !fixed, still: fixed, rich: !phone }),
    show = new Show(sky, bang, { mult: soft && !fixed ? 0.55 : phone ? 0.8 : 1, still: fixed });
  show.drip = soft && !fixed ? 0.22 : phone ? 0.6 : 1;
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  const words = [...document.querySelectorAll('.words')],
    N = band ? 1 : words.length,
    fuse = document.querySelector('.fuse'),
    stops = fuse ? [...fuse.querySelectorAll('a')] : [],
    spark = document.querySelector('.spark');
  show.band = band;
  show.titles = [...document.querySelectorAll('[data-title]')].map((a) => {
    const t = a.textContent.toUpperCase().replace(/[’']/g, ''),
      hit = /RUBY API|PYTHON|EXTENSIONS|CHAPTER 1|PREFACE/.exec(t);
    return hit
      ? hit[0]
      : t
          .split(/[^A-Z0-9]+/)
          .filter((w) => w.length < 10)
          .sort((a, b) => b.length - a.length)[0] || 'NEW';
  });
  let W = 0,
    H = 0,
    L = {},
    cur = -1,
    speed = 0,
    before = 0,
    shown = 0,
    clock = 0,
    train = -900,
    last = 0,
    slow = 0,
    idle = 0,
    lastY = -1,
    touching = false;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, k: 0 };

  /* the six places we stand. yaw turns right, pitch looks up, f is the lens, sx and sy shift the picture, ink says where it must be dark enough to read */
  function places() {
    const a = W / H,
      tall = (L.tall = !band && a < 1.12),
      S = PLACE.sign,
      d = tall ? 118 : 122,
      y1 = 46 * RAD;
    L.a = a;
    if (band)
      return [
        {
          eye: [0, 12, -9],
          yaw: 0,
          pitch: 0,
          f: Math.max(2.3, a * 1.05),
          sx: 0,
          sy: -0.62,
          ink: [0.85, 0.5, 1, 1],
          side: [0, 0, 0],
          reach: [330, 190],
        },
      ];
    return [
      {
        eye: [0, tall ? 11.1 : 10.9, -13.6],
        yaw: 0,
        pitch: 0,
        f: tall ? a * 3.67 : Math.max(2.05, a * 1.3),
        sx: 0,
        sy: tall ? -0.06 : -0.24,
        ink: tall ? [0.3, 0.12, 0.5, 1.05] : [0.34, 0.42, 0.82, 1.05],
        side: [0, 0, 0],
        reach: [330, 190],
      },
      {
        eye: [S[0] - Math.sin(y1) * d, 1.3, S[1] - Math.cos(y1) * d],
        yaw: 46,
        pitch: 0,
        f: tall ? a * 4.6 : Math.max(1.75, (2.0 * a) / 1.6),
        sx: tall ? 0 : 0.42,
        sy: tall ? -0.02 : 0.06,
        ink: tall ? [0.22, 0.1, 0.34, 1] : [0.12, -0.09, 0.02, 1],
        side: tall ? [0, 0, 0] : [0.02, -0.22, 1],
        reach: [170, 120],
      },
      {
        eye: [-34, 214, 40],
        yaw: 14,
        pitch: tall ? -7 : -8,
        f: tall ? a * 2.9 : Math.max(1.55, a * 1.0),
        sx: 0,
        sy: tall ? 0.16 : 0.1,
        ink: tall ? [0.26, 0.1, 0.5, 1] : [0.28, 0.28, 0.72, 1],
        side: [0, 0, 0],
        reach: [400, 200],
      },
      {
        eye: [118, 455, 520],
        yaw: 8,
        pitch: tall ? -80 : -76,
        f: tall ? a * 3.3 : Math.max(1.7, a * 1.08),
        sx: 0,
        sy: tall ? 0.22 : 0.16,
        ink: tall ? [0.24, 0.02, 0.46, 1] : [0.26, 0.22, 0.7, 1],
        side: [0, 0, 0],
        reach: [400, 210],
      },
      {
        eye: [PLACE.barge[0] - PLACE.barge[2] + 2.6, 3.95, PLACE.barge[1] + 0.15],
        yaw: 84,
        pitch: tall ? 9 : 8,
        f: tall ? a * 2.15 : Math.max(1.15, a * 0.78),
        sx: 0,
        sy: tall ? -0.02 : -0.14,
        ink: tall ? [0.15, 0.18, 0.5, 1] : [0.15, 0.4, 0.76, 1],
        side: [0, 0, 0],
        reach: [330, 190],
      },
      {
        eye: [HERE.x, LAND + HERE.eye, HERE.z],
        yaw: 9,
        pitch: 0,
        f: tall ? Math.min(a * 2.6, 1.45) : Math.max(1.2, Math.min(a, 1.95) * 0.84),
        sx: 0,
        sy: tall ? -0.2 : -0.27,
        ink: tall ? [0.24, 0.2, 0.56, 1.05] : [0.24, 0.46, 0.8, 1.05],
        side: [0, 0, 0],
        reach: [330, 190],
      },
    ];
  }
  // how we get from each to the next: two points in the air to bend the flight round
  const VIA = [
    [
      [4, 10.4, 12],
      [70, 1.7, 70],
    ],
    [
      [70, 2.4, 50],
      [-22, 120, 10],
    ],
    [
      [-10, 330, 110],
      [70, 480, 330],
    ],
    [
      [170, 330, 590],
      [-150, 16, 318],
    ],
    [
      [-74, 44, 262],
      [-86, 19, 24],
    ],
  ];
  const axes = (yaw, pitch, roll = 0) => {
    const [cy, sy, cp, sp, cr, sr] = [
        Math.cos(yaw),
        Math.sin(yaw),
        Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(roll),
        Math.sin(roll),
      ],
      R = [cy, 0, -sy],
      U = [-sy * sp, cp, -cy * sp],
      F = [sy * cp, sp, cy * cp];
    return new Float32Array([
      ...R.map((v, i) => v * cr + U[i] * sr),
      ...U.map((v, i) => v * cr - R[i] * sr),
      ...F,
    ]);
  };
  function look(v) {
    const i = clamp(Math.floor(v), 0, Math.max(0, N - 2)),
      k = N > 1 ? clamp(v - i) : 0,
      e = k * k * k * (k * (6 * k - 15) + 10),
      A = L.at[i],
      B = L.at[i + 1] || A,
      via = VIA[i],
      q = 1 - e,
      turn = smooth(0, 1, e),
      m = (p, t = e) => (Array.isArray(A[p]) ? A[p].map((c, j) => mix(c, B[p][j], t)) : mix(A[p], B[p], t)),
      t = clock,
      sway = fixed ? 0 : 1,
      high = clamp(sky.eye[1] / 200, 0.12, 1.6);
    const eye =
      band || !k
        ? [...A.eye]
        : A.eye.map(
            (c, j) =>
              q * q * q * c + 3 * q * q * e * via[0][j] + 3 * q * e * e * via[1][j] + e * e * e * B.eye[j],
          );
    eye[0] += (Math.sin(t * 0.13) * 1.2 + mouse.sx * 3) * high * sway;
    eye[1] = Math.max(
      1,
      eye[1] + (Math.sin(t * 0.19) * 0.5 - mouse.sy * 1.2) * high * sway * (eye[1] < 5 ? 0.25 : 1),
    );
    eye[2] += Math.cos(t * 0.11) * 0.9 * high * sway;
    const lean = Math.sin(k * Math.PI) ** 2 * clamp((B.yaw - A.yaw) / 60, -1, 1) * 0.16,
      spin = Math.round(v) === 3 ? Math.sin(t * 0.05) * 0.05 * sway : 0;
    sky.eye = eye;
    sky.axes = axes(
      m('yaw', turn) * RAD + (mouse.sx * 0.035 + Math.sin(t * 0.07) * 0.006) * sway + spin,
      m('pitch', turn) * RAD - mouse.sy * 0.02 * sway,
      -lean,
    );
    const f = m('f');
    sky.lens = [f / L.a, f, m('sx'), m('sy')];
    sky.ink = m('ink');
    sky.side = m('side');
    sky.reach = m('reach');
    sky.quiet = band
      ? 1
      : 1 - 0.62 * (1 - clamp(Math.abs(v - 1) * 1.6)) - 0.35 * (1 - clamp(Math.abs(v - 3) * 1.6));
    {
      const S = [0.2, 0.4, 0.7, 0.5, 1, 1],
        a = clamp(Math.floor(v), 0, 5),
        b = Math.min(5, a + 1);
      sky.shade = band ? 0.4 : mix(S[a], S[b], clamp(v - a));
      sky.calm = 1 - 0.5 * smooth(4.4, 5, v);
      const up = band ? 0 : smooth(0.12, 0.55, v) * (1 - smooth(1.7, 2.3, v));
      if (up !== look.up) {
        look.up = up;
        if (show.board) sky.boards(show.backs(up));
      }
    }
    sky.veil = [show.ceiling ?? 9, 0.92 * clamp(1 - v * 1.4)];
  }
  // the stage at a stop: a plane in front of us that the shells break on. Its foot is where the picture stops being dark for the words
  function stage(i) {
    const p = L.at[i],
      { a, tall } = L,
      A = axes(p.yaw * RAD, p.pitch * RAD),
      r = [A[0], A[1], A[2]],
      u = [A[3], A[4], A[5]],
      n = [A[6], A[7], A[8]],
      put = (d, foot, up = u) => {
        const X = (-p.sx * a * d) / p.f,
          Y = ((foot - p.sy) * d) / p.f;
        Object.assign(show, {
          stage: { d, r, u: up, n, o: p.eye.map((c, j) => c + n[j] * d + r[j] * X + up[j] * Y) },
          half: (a * d) / p.f,
          top: ((1 - foot) * d) / p.f,
        });
      };
    if (i === 0) {
      put(345, -0.9);
      show.stage.o = [0, 0, 330];
      show.top = ((1 - p.sy) * 345) / p.f + p.eye[1];
    }
    if (i === 1) {
      const d = Math.hypot(PLACE.sign[0] - p.eye[0], PLACE.sign[1] - p.eye[2]);
      put(d, 0);
      show.stage.o = [PLACE.sign[0], 0, PLACE.sign[1]];
      show.top = ((0.9 - p.sy) * d) / p.f;
    }
    if (i === 2) put(205, tall ? -0.12 : -0.42);
    if (i === 3) put(270, tall ? 0 : -0.34);
    if (i === 4) {
      put(190, tall ? -0.05 : -0.3, [0, 1, 0]);
      const T = PLACE.tubes.filter((t) => t[3] && t[0] - p.eye[0] > 6 && t[0] - p.eye[0] < 26);
      show.stage.launch = (_, r) => T[(r() * T.length) | 0].slice(0, 3);
    }
    if (i === 5) {
      put(210, tall ? -0.1 : -0.35, [0, 1, 0]);
      const W = [
        p.eye[0] + n[0] * 176,
        p.eye[1] + (((tall ? 0.92 : 0.84) - p.sy) * 176) / p.f,
        p.eye[2] + n[2] * 176,
      ];
      show.stage.willow = W;
    }
  }
  function plan() {
    L.at = places();
    const { a, tall } = L,
      p = L.at[0];
    if (!band) sky.film.axes = axes(L.at[5].yaw * RAD, 0);
    // the words decide where the picture must be dark. If there are more of them than there is water, they are set a little smaller
    if (!band)
      words.forEach((e, i) => {
        const q = L.at[i];
        e.style.fontSize = '';
        if (i === 1) {
          const h = e.offsetHeight;
          if (!tall) q.sy = clamp((2 * h) / H - 0.97, 0.06, 0.26);
          const room = (H * (1 + q.sy)) / 2 - 8;
          if (h > room)
            e.style.fontSize =
              (parseFloat(getComputedStyle(e).fontSize) * Math.max(0.76, (room / h) * 1.01)).toFixed(2) +
              'px';
        }
        const T = Math.min(0.45, (2 * e.offsetHeight) / H - 1);
        q.ink = [q.ink[0], Math.min(q.ink[1], -T - 0.13), Math.min(q.ink[2], 0.02 - T), q.ink[3]];
      });
    show.tall = tall;
    show.setStage = stage;
    const cue = Math.max(0, show.cue);
    stage(Math.min(cue, L.at.length - 1));
    // the frame: as wide as the picture allows
    const dist = PLACE.name[1] - p.eye[2],
      hn = (a * dist) / p.f,
      tn = ((1 - p.sy) * dist) / p.f,
      word = band
        ? (document.querySelector('.inner h1')?.textContent || 'Blog')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .join(' ')
            .toUpperCase()
            .replace(/[^A-Z0-9 .!:'-]/g, '')
            .slice(0, 14) || 'BLOG'
        : '',
      lines = band ? [word] : tall ? ['PRANAV', 'GARG'] : ['PRANAV GARG'],
      gap = tall ? 0.26 : 0.24,
      sx = band ? 1 : tall ? 0.74 : 0.7,
      w = { sx, gap, lead: tall ? hn * 0.15 : 0, x: PLACE.name[0], z: PLACE.name[1] };
    let hs = lines.map((s) => (2 * hn * (tall ? 0.78 : band ? 0.72 : 0.86)) / wide(s, gap, sx));
    const max = band ? tn * 0.43 : tall ? tn * 0.5 : tn * 0.42,
      sum = hs.reduce((p, c) => p + c, 0);
    if (sum > max) hs = hs.map((h) => (h * max) / sum);
    const all = hs.reduce((p, c) => p + c, 0) + w.lead * (lines.length - 1),
      base = p.eye[1] + tn * (band ? 0.2 : tall ? 0.1 : 0.05);
    w.heights = hs;
    w.top = base + all;
    w.half = Math.max(...lines.map((s, i) => (wide(s, gap, sx) * hs[i]) / 2));
    const unit = hs[0] / 24;
    w.rows = tall || band ? 2 : 3;
    w.fat = hs[0] * (tall ? 0.06 : 0.046);
    w.step = Math.max(0.3, 0.95 * unit);
    show.fire1 = clamp(unit, 0.35, 1.3);
    show.thick = hs[0] * (tall ? 0.024 : 0.017);
    show.frame(lines, w);
    show.ceiling = p.sy + ((w.top - p.eye[1]) * p.f) / dist;
    show.roof = band ? 0 : p.eye[1] + ((w.top - p.eye[1]) * 344) / dist;
    if (!band) {
      const q = L.at[1],
        d = Math.hypot(PLACE.sign[0] - q.eye[0], PLACE.sign[1] - q.eye[2]),
        h1 = (a * d) / q.f,
        v = (d / q.f) * (tall ? 1 : (1 - q.sy) / 0.94),
        name = words3.studio.name; // the studio's sign, and where its letters go up
      const cut = name.lastIndexOf(' '),
        b = {
          lines: cut > 0 ? [name.slice(0, cut), name.slice(cut + 1)] : [name],
          ...(tall
            ? { w: h1 * 1.7, max: v * 0.125, gap: v * 0.05, R: Math.min(h1 * 0.44, v * 0.15), foot: v * 0.06 }
            : { w: h1 * 1.02, max: v * 0.15, gap: v * 0.05, R: v * 0.188, foot: v * 0.08 }),
        };
      const n = Math.max(3, LETTERS.length),
        s = tall ? Math.min((h1 * 1.72) / (n * 1.1), v * 0.13) : Math.min((h1 * 0.74) / (n * 1.1), v * 0.18),
        x = tall ? 0 : -h1 * 0.955;
      show.sign(b);
      b.tiles = {
        s,
        w: clamp((((s * q.f) / d) * H) / 80, 0.8, 2),
        x: (i) => x + (i - (n - 1) / 2) * s * 1.1,
        y: tall ? b.y + b.R + s * 0.95 : v * 0.27,
        F: tall ? b.R * 1.2 : v * 0.32,
        fx: tall ? h1 * 0.69 : x + s * n * 0.32,
        fy: tall ? b.y + b.R * 0.1 : v * 0.63,
      };
      show.board.tiles = b.tiles;
      look.up = null;
    }
  }
  const fit = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return false;
    const dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.6);
    sky.size(W, H, dpr);
    sky.px = Math.max(0.8, sky.H / 860);
    plan();
    look(shown);
    return true;
  };
  const step = () => {
      const a = document.querySelectorAll('.cue');
      return a[1] ? a[1].offsetTop - a[0].offsetTop : innerHeight;
    },
    where = () => (band ? 0 : clamp(pin ?? scrollY / step(), 0, N - 1));
  const settle = (dt) => {
    if (scrollY !== lastY || touching) {
      lastY = scrollY;
      idle = 0;
      return;
    }
    idle += dt;
    const v = scrollY / step();
    if (idle > 0.3 && Math.abs(v - Math.round(v)) > 0.004 && Math.round(v) < N) {
      idle = 0;
      go(Math.round(v));
    }
  };
  function turn(i) {
    cur = i;
    words.forEach((e, k) => e.classList.toggle('here', k === i));
    stops.forEach((e, k) =>
      k === i ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'),
    );
    if (fixed) show.enter(i);
  }
  function tick(dt, blind) {
    clock += dt;
    if (!fixed && !band) settle(dt);
    const pos = where();
    if (fixed) shown = pos;
    else {
      speed +=
        (clamp((pos - shown) * 3.4, -1.1 - Math.max(0, shown - pos - 1), 1.1 + Math.max(0, pos - shown - 1)) -
          speed) *
        Math.min(1, dt * 7);
      shown += speed * dt;
      if (Math.abs(pos - shown) < 0.0015 && Math.abs(speed) < 0.01) {
        shown = pos;
        speed = 0;
      }
    }
    const i = Math.round(shown);
    if (i !== cur) turn(i);
    if (cur !== show.cue && Math.abs(pos - cur) < 0.4 && Math.abs(pos - before) < 1.5 * Math.max(dt, 0.016))
      show.enter(cur);
    before = pos;
    show.step(dt);
    if (!fixed && !band) {
      const m = Math.floor(Date.now() / 60000);
      if (tick.m && m !== tick.m) {
        show.fire('crossette', 0, show.top * 0.86, { size: 0.8, c0: [1, 0.87, 0.66] });
      }
      tick.m = m;
    }
    for (const k of ['x', 'y']) mouse['s' + k] += (mouse[k] - mouse['s' + k]) * Math.min(1, dt * 2.2);
    look(shown);
    mouse.k += ((mouse.on ? 1 : 0) - mouse.k) * Math.min(1, dt * 7);
    sky.near = [mouse.wx || 0, mouse.wy || 0, mouse.k];
    sky.when = [
      band ? 0.3 : 0.22 * clamp(1 - shown / 3),
      clock,
      show.power,
      clamp(0.5 + 0.1 * Math.sin(clock * 0.05) + Math.min(0.12, clock * 0.001)),
    ];
    sky.flash = [show.boom * 0.5, show.boom * 0.46, show.boom * 0.4];
    sky.wind = 5 + 2.2 * Math.sin(clock * 0.07);
    sky.cheer = show.now - (show.cheered ?? -99);
    train += dt * 17;
    if (train > PLACE.bridge.L + 40) train = -160 - 500 * ((clock * 7.7) % 1);
    sky.dir = PLACE.bridge.f;
    sky.train = fixed ? 330 : train;
    if (blind) return;
    trail();
    burn(dt);
    show.shine();
    show.drift(sky.eye, sky.axes);
    sky.draw(show.live);
    bang.burn(show.lit ? 1 : 0);
  }
  // from the glass into the world: the point under x, y that is d metres ahead, or where that line meets the stage
  const line = (x, y) => {
      const A = sky.axes,
        l = sky.lens,
        X = ((x / W) * 2 - 1 - l[2]) / l[0],
        Y = (1 - (y / H) * 2 - l[3]) / l[1];
      return [0, 1, 2].map((i) => A[i] * X + A[3 + i] * Y + A[6 + i]);
    },
    ahead = (x, y, d) => line(x, y).map((v, i) => sky.eye[i] + v * d);
  const plane = (x, y, S = show.stage, z = 0) => {
    const v = line(x, y),
      n = S.n,
      up = S.u,
      m = [S.r[1] * up[2] - S.r[2] * up[1], S.r[2] * up[0] - S.r[0] * up[2], S.r[0] * up[1] - S.r[1] * up[0]],
      o = S.o.map((c, i) => c + n[i] * z - sky.eye[i]),
      dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      t = dot(o, m) / dot(v, m),
      p = v.map((c, i) => c * t - o[i]);
    return [dot(p, S.r), dot(p, up), t];
  };
  const FRAME = { o: [PLACE.name[0], 0, PLACE.name[1]], r: [1, 0, 0], u: [0, 1, 0], n: [0, 0, 1] };
  /* the fuse along the top burns as far as you have come, and sheds real sparks */
  let hot = null;
  function burn(dt) {
    if (!fuse || band) return;
    const k = N > 1 ? shown / (N - 1) : 0;
    fuse.style.setProperty('--u', k.toFixed(4));
    if (!spark) return;
    const r = spark.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      p = ahead(x, y, 40);
    if (!hot || hot.end < show.now + 1.5 || !show.live.includes(hot)) {
      hot = show.gerb(...p, {
        spread: 1.5,
        speed: 2.6,
        life: 0.8,
        n: 150 / show.drip,
        secs: 1e4,
        gain: 0.55,
        T: 2900,
      });
      hot.end = show.now + 60;
      hot.tag = 'fuse';
      hot.u[18] = 3;
    }
    const U = sky.axes;
    hot.u.set(p);
    hot.u.set([U[0] * 0.25 + U[3] * 0.3, U[1] * 0.25 + U[4] * 0.3, U[2] * 0.25 + U[5] * 0.3], 24);
  }
  // is this the river? (x, z) where the line from the eye meets the water
  const river = (x, y) => {
    const v = line(x, y);
    if (v[1] > -0.012) return null;
    const t = -sky.eye[1] / v[1],
      q = [sky.eye[0] + v[0] * t, sky.eye[2] + v[2] * t];
    return q[1] > bend(q[0]) + 2 && q[1] < bend(q[0]) + 555 && Math.hypot(...v) * t < 700 ? q : null;
  };

  let gl0 = 0;
  const go = (i) => {
    i = clamp(i, 0, N - 1);
    const y = i * step();
    if (reduced) return scrollTo(0, y);
    cancelAnimationFrame(gl0);
    const a = scrollY,
      t0 = performance.now();
    root.classList.add('free');
    const f = (n) => {
      const k = clamp((n - t0) / 700);
      scrollTo({ top: mix(a, y, k * k * (3 - 2 * k)), behavior: 'instant' });
      if (k < 1) gl0 = requestAnimationFrame(f);
      else setTimeout(() => root.classList.remove('free'), 60);
    };
    gl0 = requestAnimationFrame(f);
  };
  const run = (n) => {
    for (let i = 0; i < n; i++) tick(0.05, i < n - 1);
  };
  // a still is a photograph: begin the cue afresh and stop at its best moment. After you do something, let that burn for a moment instead
  const still0 = (v, secs) => {
    show.clear();
    hot = null;
    ink = [];
    shown = v;
    cur = -1;
    clock = 20 + v * 9;
    run(Math.round((secs ?? BEST[Math.round(v)] ?? 3) / 0.05));
  };
  let queued = 0;
  const soon = (secs = 1.9) => {
      if (still) {
        cancelAnimationFrame(queued);
        queued = requestAnimationFrame(() => run(Math.round(secs / 0.05)));
      }
    },
    hush = () => {
      if (still) {
        show.live = show.live.filter((s) => s.tag === 'name');
        show.todo = [];
      }
    };

  /* your hands on the board */
  let drag = null,
    ink = [];
  const ROW = 98;
  function trail() {
    if (ink.length > 1) {
      const u =
        trail.s && show.live.includes(trail.s)
          ? trail.s
          : (trail.s = show.add({
              kind: 12,
              at: trail.S.o,
              ax: trail.S.r,
              up: trail.S.u,
              n: 2,
              segs: 2,
              X: [ROW, 0, 0, 0],
              shut: 2.2,
              gain: 2.6,
              wide: 2.2,
              end: 9e9,
            }));
      u.u[20] = u.n = ink.length;
      u.u[27] = show.now;
      if (trail.new) {
        sky.points(ROW, ink);
        trail.new = false;
      }
      if (show.now - ink.at(-1)[3] > 6) {
        u.end = 0;
        ink = [];
      }
    }
  }
  const draw = (x, y, first) => {
    if ((first && !ink.length) || !trail.S) {
      const A = sky.axes,
        c = (i) => [A[i], A[i + 1], A[i + 2]];
      trail.S = { o: ahead(W / 2, H / 2, 60), r: c(0), u: c(3), n: c(6) };
      trail.s = null;
    }
    const p = plane(x, y, trail.S),
      l = ink.at(-1);
    if (!first && l && Math.hypot(p[0] - l[0], p[1] - l[1]) < 0.3) return;
    if (ink.length > 1000) ink.splice(0, 200);
    ink.push([p[0], p[1], first ? 1 : 0, show.now]);
    trail.new = true;
    if (ink.length % 2)
      show.add({
        kind: 0,
        stuff: 1,
        at: ahead(x, y, 60),
        v: [0, 0.4, 0],
        speed: 9,
        drag: 4.5,
        g: 5,
        n: 16,
        segs: 3,
        life: 0.55,
        shut: 0.14,
        X: [0, 0, 0, 0.6],
        T: 3000,
        gain: 0.8,
        wide: 1,
      });
  };
  const tap = (x, y) => {
    show.busy = show.now + 3;
    hush();
    const w = river(x, y),
      over = w && y > H * 0.5;
    if (over) {
      sky.touch = [...w, clock];
      show.splash(...w);
    } else {
      const p = plane(x, y),
        n = (tap.n = (tap.n || 0) + 1),
        kind = show.kind || ['peony', 'crossette', 'willow', 'ring', 'chrysanthemum', 'palm'][n % 6];
      show.fire(
        kind === 'crackle' ? 'peony' : kind,
        clamp(p[0], -show.half * 1.2, show.half * 1.2),
        clamp(p[1], show.cue ? show.top * 0.12 : show.roof + (show.top - show.roof) * 0.42, show.top),
        {
          rise: 0.55,
          crackle: kind === 'crackle' || n % 4 === 0,
          size: L.tall ? (show.cue ? 0.7 : 0.5) : 0.95,
        },
      );
    }
    soon(1.9);
  };
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
  });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') {
        mouse.x = (e.clientX / W) * 2 - 1;
        mouse.y = (e.clientY / H) * 2 - 1;
      }
      const p = plane(e.clientX, e.clientY, FRAME);
      mouse.wx = p[0];
      mouse.wy = p[1];
      mouse.on = show.lit && show.name && p[1] > show.name.y0 - 6 && p[1] < show.name.top + 6;
      if (!drag || e.pointerId !== drag.id || still) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (
        !drag.on &&
        Math.hypot(dx, dy) > 9 &&
        !river(drag.x, drag.y) &&
        (e.pointerType === 'mouse' || Math.abs(dx) > Math.abs(dy))
      ) {
        drag.on = true;
        show.busy = show.now + 4;
        canvas.setPointerCapture?.(e.pointerId);
        draw(drag.x, drag.y, true);
      }
      if (drag.on) {
        const l = e.getCoalescedEvents?.() || [];
        for (const c of l.length ? l : [e]) draw(c.clientX, c.clientY);
      }
    },
    { passive: true },
  );
  addEventListener('pointerup', (e) => {
    if (
      drag &&
      e.pointerId === drag.id &&
      !drag.on &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9 &&
      !band
    )
      tap(e.clientX, e.clientY);
    drag = null;
  });
  addEventListener('pointercancel', () => {
    drag = null;
  });
  document.addEventListener('pointerleave', () => {
    mouse.on = false;
  });
  addEventListener(
    'touchstart',
    () => {
      touching = true;
    },
    { passive: true },
  );
  for (const k of ['touchend', 'touchcancel'])
    addEventListener(
      k,
      (e) => {
        touching = e.touches.length > 0;
        idle = 0;
      },
      { passive: true },
    );
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || band) return;
    if (e.target.closest?.('input')) return;
    const link = e.target.closest?.('a,button');
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      return go(cur + (e.key === 'ArrowRight' ? 1 : -1));
    }
    if (e.key === ' ' && (link || !show.word.s)) return;
    if (e.key.length === 1 && (letter(e.key.toUpperCase()) || e.key === ' ')) {
      e.preventDefault();
      if (still) {
        typed = (typed + e.key).slice(-12);
        hush();
        show.whole(typed);
        return soon(2.4);
      }
      show.busy = show.now + 4.5;
      show.key(e.key);
    }
  });
  let typed = '';
  document.addEventListener('submit', (e) => {
    if (!e.target.matches('.write')) return;
    e.preventDefault();
    const i = e.target.querySelector('input');
    if (!i.value.trim()) return i.focus();
    hush();
    show.busy = show.now + 5;
    show.whole(i.value);
    if (phone) i.blur();
    i.select?.();
    soon(2.4);
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-do]'),
      a = e.target.closest?.('a[href^="#"]');
    if (a && !band) {
      const i = words.findIndex((w) => w.closest('.cue').id === a.hash.slice(1));
      if (i >= 0) {
        e.preventDefault();
        go(i);
      }
    }
    if (!b) return;
    const d = b.dataset.do;
    hush();
    if (d === 'light') {
      show.busy = show.now + 7;
      show.go = 0;
      show.signs();
      show.salute((p) => show.jumble(p), show.plot());
      soon(3.4);
    }
    if (d === 'take') {
      show.take();
      soon(0.6);
    }
    if (d === 'wait' && show.waiting) {
      show.waiting[0] = show.now;
      soon(2);
    }
    if (d === 'shell') {
      show.kind = b.dataset.kind;
      b.parentElement.querySelectorAll('[data-kind]').forEach((o) => o.setAttribute('aria-pressed', o === b));
      show.busy = show.now + 3;
      for (let i = 0; i < 3; i++)
        show.later(
          i * 0.35,
          () =>
            show.fire(
              show.kind === 'crackle' ? 'peony' : show.kind,
              (i - 1) * show.half * 0.5,
              show.top * [0.66, 0.8, 0.62][i],
              { rise: 0.6, size: L.tall ? 0.8 : 1.05, crackle: show.kind === 'crackle' },
            ),
          true,
        );
      soon(2.6);
    }
    if (d === 'sound')
      bang.toggle().then((on) =>
        document.querySelectorAll('[data-do=sound]').forEach((s) => {
          s.setAttribute('aria-pressed', on);
          s.textContent = on ? 'Sound is on' : 'Turn the sound on';
        }),
      );
  });
  const point = (e) => {
    const a = e.target.closest?.('[data-talk],[data-title]');
    if (!a || point.a === a) {
      if (!a) point.a = null;
      return;
    }
    point.a = a;
    const list = [...document.querySelectorAll(a.dataset.talk != null ? '[data-talk]' : '[data-title]')],
      i = list.indexOf(a);
    hush();
    show.live = show.live.filter((s) => s.u[11] !== 5);
    show.todo = show.todo.filter((j) => j.t > show.now + 1e3);
    const id = cur;
    show.cue = -9;
    show.enter(id);
    show.todo = [];
    a.dataset.talk != null ? show.talk(i) : show.title(i);
    show.later(5.5, () => {
      point.a = null;
      show.cue = -9;
      show.enter(id);
    });
    soon(2.6);
  };
  document.addEventListener('pointerover', point);
  document.addEventListener('focusin', (e) => {
    const i = words.findIndex((s) => s.contains(e.target));
    if (i < 0) return;
    if (i !== Math.round(where())) {
      scrollTo({ top: i * step(), behavior: 'instant' });
      return;
    }
    if (e.target.matches(':focus-visible')) point(e);
  });

  const adapt = (raw) => {
    if (raw > 1.5 || document.hidden) return;
    raw = Math.min(raw, 0.5);
    slow = raw > 1 / 38 ? slow + raw : Math.max(0, slow - raw * 0.5);
    if (slow > 1.4 && sky.scale > 0.5) {
      slow = -1;
      sky.scale = Math.max(0.5, sky.scale * 0.82);
      show.drip *= 0.75;
      show.mult = Math.max(0.45, show.mult * 0.88);
      fit();
    }
  };
  const frame = (now) => {
    const raw = Math.max(0.001, (now - last) / 1000);
    last = now;
    if (!(band && scrollY > H + 40)) {
      const n = raw > 0.07 && raw < 1.5 ? Math.min(3, Math.round(raw / 0.05)) : 1;
      for (let i = 0; i < n - 1; i++) {
        show.step(0.05);
        clock += 0.05;
      }
      adapt(raw);
      tick(Math.min(0.05, raw));
    }
    requestAnimationFrame(frame);
  };
  if (!fit()) return addEventListener('resize', () => start(), { once: true });
  const wake = () => root.classList.add('lit');
  if (pin != null) {
    still0(pin, q.has('at') ? +q.get('at') : null);
    wake();
    document.title += ' ready';
    window.photograph = (v, warm, secs) => {
      pin = v;
      still0(v, secs ?? (warm > 100 ? warm / 20 : null));
      return [Math.round(sky.tris), sky.calls];
    };
  } else if (still) {
    still0(where());
    wake();
    let was = cur;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(queued);
        queued = requestAnimationFrame(() => {
          const i = Math.round(where());
          if (i !== was) {
            was = i;
            still0(i);
          }
        });
      },
      { passive: true },
    );
  } else {
    shown = where();
    for (let i = 0; i < 23; i++) tick(0.05, true);
    tick(0.016);
    wake();
    last = performance.now();
    requestAnimationFrame(frame);
  }
  // the people we stand among at the end are cut to shape while you are still at the first stop
  if (!band) {
    const { out } = gather();
    if (pin != null) {
      const more = () => {
        if (sky.met) return;
        for (const m of pieces()) sky.folk(m, out);
        sky.folk(null);
      };
      const p = window.photograph;
      window.photograph = (v, ...a) => {
        if (v > 4) more();
        return p(v, ...a);
      };
      if (pin > 4) {
        more();
        still0(pin, q.has('at') ? +q.get('at') : null);
      }
    } else
      setTimeout(
        () => {
          try {
            const w = new Worker(new URL('./people.js', import.meta.url), { type: 'module' });
            w.onmessage = (e) => {
              sky.folk(e.data, out);
              if (e.data) return;
              w.terminate();
              if (still && shown > 4) still0(shown);
            };
            w.onerror = () => w.terminate();
          } catch {
            /* the plain ones will do */
          }
        },
        where() > 3 ? 0 : 2500,
      );
  }
  window.world = { run, show, sky, tap, still0, tick };
  addEventListener('resize', () => {
    if (!canvas.clientWidth) return;
    const w0 = W,
      h0 = H;
    fit();
    if (fixed) still0(shown);
    else {
      if (show.cue === 0 && (w0 !== W || Math.abs(h0 - H) > 120)) {
        show.out();
        show.live = show.live.filter((s) => s.tag !== 'name');
        show.lances();
      }
      tick(0.001);
    }
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    if (bang.on) document.hidden ? bang.c?.suspend() : bang.c?.resume();
  });
}
