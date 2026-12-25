// An evening with the starlings. Scrolling makes it later; the birds do the writing.
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { flock, words, bombShape, tiles, N } from './flock.js';
import { place, hour } from './place.js';

const root = document.documentElement,
  canvas = document.querySelector('.sky'),
  band = canvas.dataset.sky === 'band',
  q = new URLSearchParams(location.search),
  pin = q.has('u') ? +q.get('u') : null,
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still');
const acts = [...document.querySelectorAll('.act')],
  LAST = 5;

function begin() {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: pin != null || still,
  });
  if (
    !gl ||
    !gl.getExtension('EXT_color_buffer_float') ||
    gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 9
  )
    throw 'no 3D here';
  gl.getExtension('EXT_float_blend');
  gl.getExtension('OES_texture_float_linear');
  const par = gl.getExtension('KHR_parallel_shader_compile'),
    all = [],
    make = (v, f) => {
      const p = gl.createProgram(),
        sh = [
          [gl.VERTEX_SHADER, v],
          [gl.FRAGMENT_SHADER, f],
        ].map(([t, s]) => {
          const x = gl.createShader(t);
          gl.shaderSource(x, s);
          gl.compileShader(x);
          gl.attachShader(p, x);
          return x;
        });
      gl.linkProgram(p);
      const o = { p, sh, u: {} };
      all.push(o);
      return o;
    };
  const finish = () => {
    for (const o of all) {
      if (!gl.getProgramParameter(o.p, gl.LINK_STATUS))
        throw o.sh.map((s) => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(o.p);
      const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(o.p, i).name;
        o.u[a.replace('[0]', '')] = gl.getUniformLocation(o.p, a);
      }
    }
  };
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );

  /* the eye. It stands on the bank and never moves; the lens is shifted so upright things stay upright */
  const w = {
    t: 0,
    u: 0,
    band,
    eye: [0, 3, 100],
    lens: [1, 0.414],
    hz: -0.36,
    D: 100,
    tall: false,
    box: [-1, 0, 1, 1],
    moonAt: [0.24, 0],
    mates: 3,
    thick: 0.55,
    form: 1,
    still: false,
    patient: 8,
    hawk: [0, 60, 0, 0],
    drops: Array.from({ length: 8 }, () => [0, 0, 0]),
    pale: 0,
    span: 0.74,
    fine: 0.0011,
  };
  let VW = 130,
    dpr = Math.min(devicePixelRatio || 1, 2),
    low = soft && pin == null && !still,
    scale = low ? 0.5 : 1;
  const see = () => {
      const a = canvas.clientWidth / canvas.clientHeight;
      w.tall = !band && a < 0.85;
      w.hz = band ? -0.98 : w.tall ? -0.5 : -0.36;
      w.moonAt = [w.tall ? 0.07 : 0.24, 0];
      w.D = 100 * Math.max(1, 78 / (82.8 * a));
      if (band) w.D = Math.max(55, 78 / (0.828 * a));
      w.lens = [0.414 * a, 0.414];
      w.eye = [0, band ? 0 : 3, w.D];
      VW = 2 * w.lens[0] * w.D;
      w.fine = Math.max(1.5, 1.25 * dpr * scale) / (canvas.height || 800);
    },
    up = (n) => w.eye[1] + (n - w.hz) * 0.414 * w.D; // the height, at the birds' distance, of a place on the screen
  const fit = () => {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return false;
    canvas.width = Math.round(W * dpr * scale);
    canvas.height = Math.round(H * dpr * scale);
    see();
    P?.size(canvas.width, canvas.height);
    boxes.length = 0;
    tops = acts.map((a) => a.getBoundingClientRect().top + scrollY);
    measure();
    return true;
  };
  // where the page leaves room for the sun and for the letters
  const measure = () => {
    const s = document.querySelector('.say.mid'),
      e = s?.querySelector('.row');
    if (!e) return;
    const W = canvas.clientWidth,
      H = innerHeight,
      R = s.getBoundingClientRect(),
      q = e.getBoundingClientRect(),
      top = parseFloat(getComputedStyle(s).top) || 0,
      k = w.lens[0] * w.D;
    row = [
      (((q.left + q.width / 2) / W) * 2 - 1) * k,
      up(1 - (2 * (top + q.top - R.top + q.height / 2)) / canvas.clientHeight),
      (q.width / W) * 2 * k,
    ];
    if (!w.tall) {
      room = null;
      return;
    }
    const y1 = top + s.firstElementChild.getBoundingClientRect().top - R.top - 14,
      y0 = 58,
      d = Math.min(W * 0.86, Math.max(90, y1 - y0)),
      n = 1 - (2 * ((y0 + y1) / 2)) / canvas.clientHeight;
    room = [(n - w.hz) * 0.414, (d / 1.235 / canvas.clientHeight) * 0.414];
  };
  let P,
    tops = [],
    shapeNow = '',
    room = null,
    row = [-30, 40, 58];
  const b = flock(gl, make);
  w.low = low;
  w.still = pin != null || still;
  see();
  const air = () => {
    b.lo = w.tall ? [-62, -5, -46] : [-Math.max(100, VW * 0.78), -5, -46];
    b.size = [-2 * b.lo[0], Math.max(92, up(1) + 16), 92];
  };
  air();

  /* what they draw at each stop */
  const sunAt = () => {
      const h = hour(2);
      h.on = 2;
      const a = tune(h);
      return [a.at[0] * w.D + w.eye[0], a.at[1] * w.D + w.eye[1], a.r * w.D];
    },
    tune = (h) => {
      if (w.tall) {
        h.lit *= mix(1, 0.26, smooth(2.7, 3.6, w.u));
        h.moon = mix(-0.12, 0.24, smooth(4.3, 5, w.u));
        h.at = [0, h.at[1] > 0 ? h.at[1] * 1.18 + 0.02 : h.at[1]];
        if (h.r > 0.1) h.r = Math.min(h.r, w.lens[0] * 0.71);
        if (room) {
          const k = clamp(1 - Math.abs(h.on - 2));
          h.at = [0, mix(h.at[1], room[0], k)];
          h.r = mix(h.r, room[1], k);
        }
      }
      return h;
    };
  const high = () => Math.min(0.76, 1 - (2 * 72) / canvas.clientHeight),
    SHAPES = {
      name: () =>
        w.tall
          ? words(['PRANAV', 'GARG'], { y: up(0.44), width: VW * 0.88, height: 20, weight: 0.22, lead: 1.4 })
          : words(['PRANAV', 'GARG'], {
              y: up((high() - 0.17) / 2),
              width: VW * 0.82,
              height: (up(high()) - up(-0.17)) / 2.34,
              weight: 0.2,
            }),
      free: () => ({ parts: [] }),
      roost: () => ({ parts: [] }),
      cat: () => studio('CAT'),
      cater: () => studio('CATER'),
      talks: () =>
        w.tall
          ? words('TALKS', { y: up(0.6), width: VW * 0.84, height: 15, weight: 0.22 })
          : words('TALKS', {
              x: VW * 0.19,
              y: up(high() - 0.24),
              width: VW * 0.46,
              height: 16,
              weight: 0.21,
            }),
      writing: () =>
        w.tall
          ? words('WRITING', { y: up(0.62), width: VW * 0.86, height: 15, weight: 0.23 })
          : words('WRITING', {
              x: -VW * 0.145,
              y: up(high() - 0.22),
              width: VW * 0.6,
              height: 15,
              weight: 0.21,
            }),
      typed: () =>
        words(typed.length > 9 && typed.includes(' ') ? typed.split(' ') : typed, {
          y: up(w.tall ? -0.1 : -0.2),
          width: VW * 0.84,
          height: 17,
          weight: 0.2,
        }),
      head: () => ({
        ...words(canvas.dataset.word, {
          x: -VW * (VW > 150 ? 0.2 : 0.1),
          y: up(0.08),
          width: VW * 0.5,
          height: up(0.35) - up(-0.2),
          weight: 0.22,
        }),
      }),
    },
    studio = (word) => {
      // the bomb stands in the sun, and the letters of the next game under the studio's name
      const [X, Y, wd] = row,
        size = wd / 5.56,
        T = tiles(word, { x: X - ((5 - word.length) / 2) * size * 1.14, y: Y, size, tight: true }),
        B = bombShape(...sunAt());
      for (const p of T.parts) {
        p.k *= 1.5;
        p.deep = 0.2;
      }
      return { ...B, parts: [...B.parts, ...T.parts], box: T.parts };
    };
  let typed = '';
  const PER = 0.052,
    set = (name) => {
      shapeNow = name;
      const s = SHAPES[name](),
        all = s.box || (w.tall && (name === 'talks' || name === 'writing')),
        per = all ? 0.001 : PER * (w.tall ? 0.5 : 1);
      if (name === 'roost') {
        b.draw([], { perches: P?.perches || [] });
        b.roost(P.tips, P.perches);
      } else
        b.draw(s.parts, {
          holes: s.holes || [],
          gap: s.gap || 1,
          per,
          eye: w.eye,
          box: s.box || true,
          depth: 2.4,
          max: all ? 1 : w.tall ? 0.955 : 0.9,
          perches: P?.perches || [],
        });
    };
  const homeAt = (at, roll) =>
    band
      ? VW < 90
        ? [VW * 0.12, up(canvas.dataset.word ? -0.62 : -0.3), -10]
        : [VW * 0.26, up(-0.14), -10]
      : w.tall
        ? [0, up(roll ? (at === 0 ? 0.02 : 0.82) : at === 5 ? -0.05 : 0.3), roll ? -20 : -4]
        : [
            [VW * 0.4, -0.28, -34],
            [VW * 0.13, 0.3, -4],
            [VW * 0.02, -0.5, -36],
            [-VW * 0.27, 0.1, -20],
            [VW * 0.29, 0.0, -20],
            [VW * 0.08, 0.25, -10],
          ][at].map((v, i) => (i === 1 ? up(v) : v));
  const KEYS = ['name', 'free', 'cat', 'talks', 'writing', 'roost'];

  /* where the visit has got to */
  const where = () => {
    if (band) return 0;
    if (pin != null) return pinned;
    let i = 0;
    const y = scrollY;
    while (i < acts.length - 1 && y >= tops[i + 1] - 1) i++;
    const k = clamp(
      (y - tops[i]) / Math.max(1, (i < acts.length - 1 ? tops[i + 1] : tops[i] + innerHeight) - tops[i]),
    );
    return Math.min(LAST, i + (reduced ? Math.round(k) : smooth(0.36, 1, k)));
  };
  let pinned = pin,
    u = -9,
    form = 1,
    roost = 0,
    bang = 0,
    bangAt = null,
    word = 'cat',
    typing = 0;
  const m = { x: 0, y: 0.2, on: 0, near: 0 },
    hawk = { p: [90, 70, -10], v: [0, 0, 0], on: 0, next: 21 },
    r = rng(77),
    geese = Array.from({ length: 11 }, (_, i) => [
      ((i + 1) >> 1) * 3.1,
      (i % 2 ? 1 : -1) * ((i + 1) >> 1) * 0.85,
      r(),
    ]);
  const drop = (x, z) => {
    w.drops.pop();
    w.drops.unshift([x, z, 0.01]);
  };
  let fish = 4;
  const settle = () => {
    const k = shapeNow === 'cater' ? 2 : Math.max(0, KEYS.indexOf(shapeNow));
    const loose = shapeNow === 'free' || shapeNow === 'roost';
    b.settle(loose, homeAt(k, loose ? 0 : 1), w.tall ? 0.5 : 1);
  };
  const ones = [];
  let wave = 0.4;
  function advance(dt) {
    w.t += dt;
    const go = where(),
      was = u;
    u = u < -1 || still || pin != null ? go : u + clamp((go - u) * Math.min(1, dt * 5), -dt * 2.2, dt * 2.2);
    w.u = u;
    const i = clamp(Math.floor(u), 0, LAST),
      k = u - i,
      at = k > 0.55 ? i + 1 : i;
    let want = band ? (canvas.dataset.word ? 'head' : 'free') : KEYS[at];
    if (at === 2 && !band) want = word;
    if (typed && at === typing) want = 'typed';
    else if (typed && at !== typing) typed = '';
    if (want !== shapeNow) set(want);
    form = band
      ? 1
      : want === 'free' || want === 'roost'
        ? 0
        : k > 0.55
          ? smooth(0.72, 0.95, k)
          : 1 - smooth(0.06, 0.22, k);
    if (bang > 0) {
      bang -= dt;
      form = Math.min(form, smooth(1.5, 0.2, bang) * (bang < 1.5 ? 1 : 0));
      if (bang <= 0) bangAt = null;
    }
    roost = want === 'roost' ? Math.min(1, roost + dt * (k > 0.55 ? 0 : 0.11)) : 0;
    w.pale += ((at === 2 ? 1 : 0) - w.pale) * Math.min(1, dt * 2);
    const hr = hour(band ? 0.35 : u);
    hr.on = band ? 9 : u;
    P.h = tune(hr);
    /* the falcon: yours while you move, its own bird when you don't */
    m.on = Math.max(0, m.on - dt);
    const T = w.t;
    let tx,
      ty,
      tz = 0,
      wantOn = 0;
    if (m.on > 0) {
      tx = m.x * w.lens[0] * w.D;
      ty = up(m.y);
      wantOn = 1;
      hawk.next = 7;
    } else {
      hawk.next -= dt;
      const s = 5.2 - hawk.next;
      if (hawk.next < 5.2 && hawk.next > 0 && !still) {
        const e = s / 5.2;
        tx = (hawk.side || 1) * mix(VW * 0.62, -VW * 0.62, e);
        ty = up(0.35) + Math.cos(e * 6) * 9 + Math.pow(Math.abs(e - 0.5) * 2, 2) * 22;
        wantOn = 1;
      } else {
        tx = hawk.p[0] + hawk.v[0];
        ty = up(1.5);
        if (hawk.next <= 0) {
          hawk.next = 15 + r() * 9;
          hawk.side = r() < 0.5 ? -1 : 1;
          hawk.p = [hawk.side * VW * 0.7, up(0.9), 4];
        }
      }
    }
    for (const [a, g] of [
      [0, tx],
      [1, ty],
      [2, tz],
    ]) {
      const f = clamp((g - hawk.p[a]) * 5, -80, 80);
      hawk.v[a] += (f - hawk.v[a]) * Math.min(1, dt * 6);
      hawk.p[a] += hawk.v[a] * dt;
    }
    hawk.on += (wantOn - hawk.on) * Math.min(1, dt * 4);
    w.hawk = [...hawk.p, hawk.on * (m.on > 0 ? 1 : 0.75)];
    const ty0 = up(0.35),
      H = band ? up(1) - 6 : up(0.84) - 13,
      low0 = 14,
      A = Math.min(40, VW * 0.3),
      roll = form > 0.2 && at !== 2;
    const base = homeAt(at, roll);
    const K = keepOut(at),
      in0 = K?.side ? K.edge + K.side * -14 : 0;
    const home = [
      [A * 0.6 * Math.sin(T * 0.19), 9 * Math.sin(T * 0.27 + 1), 13 * Math.cos(T * 0.16)],
      [A * Math.sin(T * 0.19 - 0.9), 12 * Math.sin(T * 0.23 + 2.4), 16 * Math.cos(T * 0.21 + 2)],
      [A * 0.95 * Math.cos(T * 0.15 + 2), 12 * Math.sin(T * 0.31), 16 * Math.sin(T * 0.18)],
    ].map((o) => [
      base[0] + o[0] * (band ? 0.5 : 1),
      clamp(base[1] + o[1] * (band ? 0.35 : 1), band ? 4 : low0, H),
      base[2] + o[2],
    ]);
    if (K?.side)
      for (const o of home) {
        const z = (w.D - o[2]) / w.D,
          x = o[0] / z;
        o[0] =
          (K.side < 0
            ? clamp(x, in0, Math.max(in0, VW * 0.5 - 12))
            : clamp(x, Math.min(in0, -VW * 0.5 + 12), in0)) * z;
      }
    // now and then one of them takes fright at nothing, and that is enough
    let start = null;
    if ((wave -= dt) < 0) {
      wave = 1.7 + r() * 1.5;
      const o = home[0],
        e = r() * 6.283;
      start = [o[0] + Math.cos(e) * A * 0.7, o[1] + Math.sin(e) * 9, o[2] + (r() - 0.5) * 14, 7];
    }
    b.step(dt, {
      start,
      form,
      roost: want === 'roost' ? Math.pow(roost, 1.3) * 1.02 : 0,
      hawk: w.hawk,
      bang: bangAt && bang > 2.35 ? [...bangAt, 1] : [0, 0, 0, 0],
      homes: home,
      funnel: P.funnel,
      keep: K,
      ceil: up(1 - (2 * (band ? 58 : 66)) / canvas.clientHeight),
      eye: w.eye,
      stream: 7,
      loose: 0.16,
    });
    fish -= dt;
    if (fish < 0) {
      fish = 3 + r() * 5;
      drop((r() - 0.5) * 40 * w.lens[0], w.D - 16 - r() * 40);
    }
    for (const d of w.drops) if (d[2]) d[2] += dt;
    w.form = form;
    {
      const g = at === 2 ? 0.1 : mix(0.5, 0.24, form);
      w.thick += (g - w.thick) * (still || w.still ? 1 : Math.min(1, dt * 3));
    }
    w.arm =
      (w.arm || 0) +
      ((m.near > 0.5 ? 2.5 + 0.32 * Math.sin(T * 9) : 0.05 * Math.sin(T * 0.8)) - (w.arm || 0)) *
        Math.min(1, dt * 7);
    w.tail =
      Math.sin(T * (m.near > 0.5 ? 15 : 4)) *
      (m.near > 0.5 ? 0.55 : 0.22) *
      (m.near > 0.5 ? 1 : smooth(0.2, 0.6, Math.sin(T * 0.4)));
    ones.length = 0;
    const hs = Math.hypot(...hawk.v),
      fast = clamp(1 - hs / 70);
    ones.push([...hawk.p, 0], [hawk.v[0] || 1, hawk.v[1], hawk.v[2], hawk.on > 0.02 ? 2.7 : 0]);
    if (!band && u > 2.8 && u < 4.9) {
      const g = ((T * 5.2) % 260) - 130;
      for (const [gx, gy, s] of geese)
        ones.push(
          [((g - gx) * w.D) / 100, up(0.78) + gy + Math.sin(T * 0.7) * 1.2, -30, 0],
          [6, 0.2, 0, 2.1 * smooth(2.8, 3.1, u)],
        );
    }
  }
  // the birds leave the words alone
  const boxes = [],
    keepOut = (i) => {
      if (band) return null;
      if (!boxes[i]) {
        const s = words3[i];
        if (!s) return null;
        const R = s.getBoundingClientRect(),
          T = parseFloat(getComputedStyle(s).top) || 0,
          X = canvas.clientWidth,
          Y = canvas.clientHeight;
        const x0 = (R.left / X) * 2 - 1,
          x1 = (R.right / X) * 2 - 1,
          y0 = 1 - ((T + R.height) / Y) * 2,
          y1 = 1 - (T / Y) * 2,
          k = w.lens[0] * w.D;
        const L = x0 * k - 9,
          Rt = x1 * k + 9,
          B = up(y0) - 8,
          Tp = up(y1) + 8,
          side = w.tall || i === 0 ? 0 : x0 + x1 < 0 ? -1 : 1,
          l = side < 0 ? -3 * VW : L,
          g = side > 0 ? 3 * VW : Rt,
          t = side ? up(4) : Tp;
        boxes[i] = Object.assign([(l + g) / 2, (B + t) / 2, (g - l) / 2, (t - B) / 2], {
          side,
          edge: side < 0 ? Rt : L,
        });
      }
      return boxes[i];
    };
  const paint = () => {
      if (w.still) w.patient = 8;
      P.draw(b, ones);
    },
    words3 = document.querySelectorAll('.say');
  const show = () => {
    words3.forEach((s, i) => {
      const o = still
          ? Math.abs(where() - i) < 0.5
            ? 1
            : 0
          : u < i
            ? smooth(-0.24, -0.06, u - i)
            : 1 - smooth(0.08, 0.2, u - i),
        v = o.toFixed(2);
      if (s.dataset.o !== v) {
        s.dataset.o = v;
        s.style.opacity = v;
        s.style.visibility = o < 0.02 ? 'hidden' : '';
      }
    });
    const dark = u > 2.5;
    if (root.classList.contains('late') !== dark) root.classList.toggle('late', dark);
  };

  /* hands */
  const aim = (e) => {
    const R = canvas.getBoundingClientRect();
    m.x = ((e.clientX - R.left) / R.width) * 2 - 1;
    m.y = 1 - ((e.clientY - R.top) / R.height) * 2;
    m.on = 2.6;
    if (P?.end) {
      const d = w.eye[2] - P.end[2],
        X = P.end[0] / d / w.lens[0],
        Y = (P.end[1] + 1.4 - w.eye[1]) / d / w.lens[1] + w.hz;
      m.near = Math.hypot(((m.x - X) * R.width) / R.height, m.y - Y) < 0.22 ? 1 : 0;
    }
  };
  const go = () => {
      const [X, Y, R] = sunAt(),
        px = m.x * w.lens[0] * w.D,
        py = up(m.y);
      if (Math.abs(u - 2) < 0.3 && Math.hypot(px - X, py - Y) < R * 1.2 && bang <= 0) fire();
      else if (m.y < w.hz) {
        const d = w.eye[1] / ((w.hz - m.y) * w.lens[1]);
        drop(m.x * w.lens[0] * d, w.D - d);
      }
    },
    fire = () => {
      const [X, Y, R] = sunAt();
      bangAt = [X - R * 0.1, Y - R * 0.12, 0];
      bang = 2.6;
      sound.boom();
      word = word === 'cat' ? 'cater' : 'cat';
      if (still) {
        bang = 0;
        set(word);
        settle();
        run(24);
      }
    };
  addEventListener('pointermove', aim, { passive: true });
  addEventListener(
    'pointerdown',
    (e) => {
      aim(e);
      if (!e.target.closest?.('a,button,input')) go();
    },
    { passive: true },
  );
  document.querySelector('[data-bang]')?.addEventListener('click', () => bang <= 0 && fire());
  document.querySelector('[data-ask]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = e.target.elements[0].value
      .toUpperCase()
      .replace(/[^A-Z0-9 .!&'+-]/g, '')
      .trim()
      .slice(0, 16);
    typed = v;
    typing = clamp(Math.round(u), 0, LAST);
    shapeNow = '';
    if (still) run(90);
  });

  /* the sound of them: wings, and talk among the reeds. Only when asked */
  const sound = (() => {
    let a,
      wings,
      chat,
      on = 0;
    const btn = document.querySelector('[data-sound]');
    const start = () => {
      a = new AudioContext();
      const n = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
        d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource();
      src.buffer = n;
      src.loop = true;
      const f = a.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 520;
      f.Q.value = 0.5;
      const t = a.createGain(),
        l = a.createOscillator(),
        lg = a.createGain();
      l.frequency.value = 11;
      lg.gain.value = 0.3;
      t.gain.value = 0.7;
      l.connect(lg).connect(t.gain);
      wings = a.createGain();
      wings.gain.value = 0;
      src.connect(f).connect(t).connect(wings).connect(a.destination);
      src.start();
      l.start();
      chat = a.createGain();
      chat.gain.value = 0;
      chat.connect(a.destination);
    };
    const chirp = () => {
      if (!on) return;
      const t = a.currentTime,
        o = a.createOscillator(),
        g = a.createGain(),
        f = 1900 + Math.random() * 3200;
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(
        f * (0.6 + Math.random() * 0.9),
        t + 0.07 + Math.random() * 0.1,
      );
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.06, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.16);
      o.connect(g).connect(chat);
      o.start();
      o.stop(t + 0.2);
    };
    btn?.addEventListener('click', () => {
      on = 1 - on;
      if (!a) start();
      a.resume();
      btn.setAttribute('aria-pressed', !!on);
      btn.textContent = on ? 'Quiet' : 'Listen';
    });
    return {
      tick(dt) {
        if (!a) return;
        const fright = hawk.on * Math.min(1, Math.hypot(...hawk.v) / 60);
        wings.gain.setTargetAtTime(
          on * (0.05 + 0.16 * fright + 0.05 * (1 - form)) * (1 - roost * 0.9),
          a.currentTime,
          0.2,
        );
        chat.gain.setTargetAtTime(on * (0.12 + roost), a.currentTime, 0.4);
        if (on && Math.random() < dt * (2 + roost * 34)) chirp();
      },
      boom() {
        if (!on) return;
        const t = a.currentTime,
          o = a.createOscillator(),
          g = a.createGain();
        o.frequency.setValueAtTime(110, t);
        o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        o.connect(g).connect(a.destination);
        o.start();
        o.stop(t + 0.9);
      },
    };
  })();

  const run = (n) => {
      for (let i = 0; i < n; i++) advance(0.05);
      paint();
      show();
    },
    STEP = 1 / 60;
  let last = 0,
    debt = 0,
    slow = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (document.hidden || (band && scrollY > canvas.clientHeight)) return;
    if (raw > 1 / 30) {
      advance(Math.min(raw, 0.05));
      debt = 0;
    } else {
      debt = Math.min(debt + raw, STEP * 3);
      while (debt >= STEP * 0.98) {
        advance(STEP);
        debt -= STEP;
      }
    }
    sound.tick(Math.min(raw, 0.1));
    paint();
    show();
    if (raw < 1.5) {
      slow = raw > 1 / 40 ? slow + Math.min(raw, 0.25) : Math.max(0, slow - raw * 0.6);
      if (slow > 1.4) {
        slow = -1;
        if (dpr * scale > 0.75) {
          scale *= 0.75;
          fit();
        } else if (b.count > N / 4) b.count /= 2;
      }
    }
  };
  const ready = () => {
    if (par && pin == null && all.some((o) => !gl.getProgramParameter(o.p, par.COMPLETION_STATUS_KHR)))
      return setTimeout(ready, 30);
    finish();
    if (!fit()) return;
    if (low) {
      b.count = N / 4;
      w.mates = 2;
      w.span = 1;
    }
    set(band ? (canvas.dataset.word ? 'head' : 'free') : KEYS[clamp(Math.round(where()), 0, LAST)]);
    settle();
    hawk.p = [VW * 0.7, up(1.3), 0];
    if (pin != null)
      scrollTo({ top: tops[clamp(Math.round(pin), 0, acts.length - 1)] + 4 || 0, behavior: 'instant' });
    run(still ? 30 : pin != null ? +(q.get('warm') || 20) : 6);
    if (pin != null) canvas.style.transition = 'none';
    root.classList.add('lit');
    document.fonts?.ready.then(fit);
    addEventListener('resize', () => {
      if (!canvas.clientWidth) return;
      const T = w.tall,
        d = w.D;
      fit();
      if (T !== w.tall || Math.abs(d - w.D) > 4) {
        air();
        const n = place(gl, make, w);
        for (const o of all) if (!Object.keys(o.u).length) o.u = null;
        relink();
        P = n;
        P.size(canvas.width, canvas.height);
      }
      shapeNow = '';
      if (still) run(20);
    });
    if (pin != null) {
      window.world = {
        run,
        w,
        b,
        gl,
        fire,
        aim: (x, y) => {
          m.x = x;
          m.y = y;
          m.on = 9;
        },
        type: (s) => {
          typed = s;
          typing = Math.round(u);
          shapeNow = '';
        },
      };
      window.photograph = (v, n = 40) => {
        pinned = v;
        roost = 0;
        u = -9;
        scrollTo({ top: tops[clamp(Math.round(v), 0, acts.length - 1)] + 4, behavior: 'instant' });
        set(KEYS[clamp(Math.round(v), 0, LAST)]);
        settle();
        run(n);
        return [0, 0];
      };
      document.title += ' ready';
      return;
    }
    if (still) {
      let z = 0,
        at = Math.round(where());
      addEventListener(
        'scroll',
        () => {
          cancelAnimationFrame(z);
          z = requestAnimationFrame(() => {
            const n = Math.round(where());
            if (n !== at) {
              at = n;
              set(KEYS[n]);
              settle();
              roost = 0;
              run(n === LAST ? 60 : 24);
            } else show();
          });
        },
        { passive: true },
      );
      return;
    }
    last = performance.now();
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => (last = performance.now()));
  };
  const relink = () => {
    for (const o of all)
      if (!o.u) {
        o.u = {};
        const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) {
          const a = gl.getActiveUniform(o.p, i).name;
          o.u[a.replace('[0]', '')] = gl.getUniformLocation(o.p, a);
        }
      }
  };
  P = place(gl, make, w);
  {
    const h0 = hour(0);
    h0.on = 0;
    P.h = tune(h0);
  }
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  ready();
}
const go = () => {
  if (!innerWidth || !innerHeight || !canvas.clientWidth)
    return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    console.info(
      'The birds could not start, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 1500),
    );
    root.classList.remove('js', 'lit');
  }
};
go();
