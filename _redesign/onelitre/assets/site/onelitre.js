// A long plaster wall and three litres of colour. This file looks after the camera, the light and the visitor;
// ledger.js looks after the colour, and places.js knows what stands where.
import { clamp, mix, smooth } from './kit/shape.js';
import words from './words.js';
import { open } from './gpu.js';
import { QUAD, CASTV, CASTIN, CAST, SKIN, NAMES } from './plaster.js';
import { GRAIN, DROPV, DROPIN, DROP, SURF, SHADE, LIGHT, BLUR, FINISH } from './light.js';
import { chart, mixed } from './pigment.js';
import { Ledger, N } from './ledger.js';
import { PLACES } from './places.js';

const root = document.documentElement,
  canvas = document.querySelector('.wall'),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = q.has('u'),
  still = reduced || q.has('still'),
  inner = canvas.dataset.word !== undefined,
  acts = inner ? [canvas] : $('[data-place]'),
  world = (window.world = {});
const sum = (a) => a[0] + a[1] + a[2];

function begin() {
  const G = open(canvas, pin);
  if (!G) throw 'no 3D here';
  const { gl, set, full, onto } = G;
  const P = {
    cast: G.prog(CASTV, CAST, CASTIN),
    skin: G.prog(QUAD, SKIN),
    names: G.prog(QUAD, NAMES),
    grain: G.prog(QUAD, GRAIN),
    drop: G.prog(DROPV, DROP, DROPIN),
    surf: G.prog(QUAD, SURF),
    shade: G.prog(QUAD, SHADE),
    light: G.prog(QUAD, LIGHT),
    blur: G.prog(QUAD, BLUR),
    finish: G.prog(QUAD, FINISH),
  };
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  const cast = G.many(1800, 7),
    rain = G.many(N, 2),
    pig = chart(),
    tC = G.image(pig.n, pig.n, pig.a),
    table = G.table(256, 4),
    led = new Ledger();
  let grain = null,
    T = {},
    W = 0,
    H = 0,
    w = 0,
    h = 0,
    U = 1,
    A = 1.6,
    tall = false,
    scale = still || pin ? 1 : soft ? 0.5 : 1,
    tops = [],
    tallness = [],
    places = [],
    res = 700,
    t = 0,
    scroll0 = 0,
    made = '';

  /* the wall: cast every stretch, and find out what each thing on it measures */
  const build = (i) => {
    if (places[i]) return;
    const a = acts[i],
      box = a.getBoundingClientRect(),
      el = inner
        ? { word: canvas.dataset.word }
        : {
            rules: $('[data-rule]', a).map((e) => {
              const r = e.getBoundingClientRect();
              return [r.left / U, r.right / U, (r.bottom - box.top) / U];
            }),
          },
      p = (places[i] = PLACES[inner ? 'band' : a.dataset.place](A, tallness[i], tall, words, el));
    p.y0 = tops[i];
    p.off = led.things.length - 1;
    for (const g of p.gutters) led.gutters.push({ ...g, y: g.y + p.y0 });
    for (const o of p.holds) led.add({ ...o, place: i, y0: p.y0, after: o.after ? o.after + p.off : 0 });
    p.pic = p.drawing(Math.min(1100, 1500 / A));
    measure(p, i);
    // what it has to be able to hold, so that a full thing is really full
    const was = led.things.slice(1).map((t) => t.aim.slice());
    for (const f of [2, 1, 0]) {
      led.aims((o) => (o.place === i ? (f === 2 ? (o.lit ?? o.want) : f ? o.want : o.own) : null));
      for (const o of led.things)
        if (o?.place === i && (f || !o.spare || !sum(o.own)))
          o.cap = !f && sum(o.own) && !sum(o.want) ? sum(o.aim) || o.cap : Math.max(o.cap, sum(o.aim));
    }
    p.done?.((n) => led.things[p.off + n]);
    led.things.slice(1).forEach((t, n) => (t.aim = was[n]));
  };
  const pressed = (p, rx) => {
      const cw = Math.round(A * rx),
        ch = Math.round(p.H * rx),
        a = G.target(cw, ch, { sharp: true }),
        d = p.data;
      for (let i = 14; i < d.length; i += 28) if (d[i] > 0) d[i] += p.off;
      if (p.pic && !p.sdf) p.sdf = G.image(p.pic.w, p.pic.h, p.pic.data);
      onto(a);
      set(P.cast, { uSize: [A, p.H], tG: p.sdf || tC, uGa: p.pic?.box || [0, 0, 1, 1], uPlain: 1 });
      cast(d, d.length / 28);
      return a;
    },
    skin = (p, a, bare = 1, b = G.target(a.w, a.h, { sharp: true }), k = 0, n = 1) => {
      onto(b);
      set(P.skin, { tA: a, uU: A / a.w, uBare: bare, uSeed: places.indexOf(p) });
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, Math.floor((a.h * k) / n), a.w, Math.ceil(a.h / n) + 1);
      full();
      gl.disable(gl.SCISSOR_TEST);
      if (k > n - 2) a.drop();
      return b;
    },
    bake = (p, rx, bare) => skin(p, pressed(p, rx), bare);
  const RES = 330;
  function measure(p, i) {
    const r = RES,
      a = bake(p, r, 0),
      b = G.target(a.w, a.h, { byte: true, sharp: true }),
      px = new Uint8Array(a.w * a.h * 4);
    onto(b);
    set(P.names, { tA: a });
    full();
    gl.readPixels(0, 0, a.w, a.h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    a.drop();
    b.drop();
    const { w, h } = b,
      M = new Map(),
      map = (p.map = new Uint16Array(w * h));
    p.mw = w;
    p.mh = h;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const k = y * w + x,
          id = (map[k] = px[k * 4] + px[k * 4 + 1] * 256);
        if (!id) continue;
        let m = M.get(id);
        if (!m)
          M.set(
            id,
            (m = {
              rows: new Float32Array(h),
              sx: new Float32Array(h),
              l: new Int32Array(h).fill(1e9),
              r: new Int32Array(h).fill(-1),
              n: 0,
            }),
          );
        m.rows[y]++;
        m.sx[y] += x;
        m.n++;
        if (x < m.l[y]) m.l[y] = x;
        if (x > m.r[y]) m.r[y] = x;
      }
    p.holds.forEach((_, n) => {
      const o = led.things[p.off + n + 1],
        m = M.get(o.id);
      o.seen = !!m;
      if (!m) {
        Object.assign(o, {
          x: A / 2,
          ox: A / 2,
          top: 0.5,
          bottom: 0.5,
          fall: 0.5,
          w: 0.1,
          x0: 0,
          x1: A,
          cap: 0,
          own: [0, 0, 0],
          want: [0, 0, 0],
          lit: undefined,
          spare: 0,
          area: 0,
          level: () => 0.5,
          at: () => 0.5,
        });
        return;
      }
      const R = m.rows;
      let a = 0,
        b = h - 1;
      while (!R[a]) a++;
      while (!R[b]) b--;
      // where a stream falls in, and where it runs out
      const row = Math.min(b, a + 2);
      let xs = 0,
        c = 0;
      for (let x = m.l[row]; x <= m.r[row]; x++)
        if (map[row * w + x] === o.id) {
          xs += x;
          c++;
        } else if (c > 3) break;
        else {
          xs = 0;
          c = 0;
        }
      let X = Math.round(xs / Math.max(1, c)),
        f = row;
      while (f < b && map[(f + 1) * w + X] === o.id) f++;
      const lo = Math.max(a, b - 2);
      let bx = m.sx[lo] / Math.max(1, R[lo]);
      if (o.calm) {
        bx = w * 0.72;
      }
      const cum = new Float32Array(h + 1);
      for (let y = h - 1; y >= 0; y--) cum[y] = cum[y + 1] + R[y];
      const at = (v) => {
        v = clamp(v) * m.n;
        if (v <= 0) return (b + 1.2) / r;
        let lo = a,
          hi = b + 1;
        while (hi - lo > 1) {
          const k = (lo + hi) >> 1;
          cum[k] >= v ? (lo = k) : (hi = k);
        }
        const d = cum[lo] - cum[hi];
        return (hi - clamp((v - cum[hi]) / (d || 1))) / r - (v >= m.n * 0.9995 ? 0.004 : 0);
      };
      let L = w,
        Q = 0;
      for (let y = a; y <= b; y++) {
        L = Math.min(L, m.l[y]);
        Q = Math.max(Q, m.r[y]);
      }
      Object.assign(o, {
        x: X / r,
        ox: bx / r,
        top: a / r,
        bottom: b / r,
        fall: f / r,
        x0: L / r,
        x1: Q / r,
        w: (Q - L) / r,
        area: m.n / r / r,
        at,
        level: (l) => at(l.total(o) / o.cap),
      });
    });
  }
  const thing = (x, y, wide = 5) => {
    let i = 0;
    while (i < places.length - 1 && y >= tops[i + 1]) i++;
    const p = places[i];
    if (!p) return null;
    const cx = Math.round(x * RES),
      cy = Math.round((y - p.y0) * RES);
    for (let r = 0; r <= wide; r++)
      for (let a = 0; a < (r ? 8 : 1); a++) {
        const X = cx + Math.round(Math.cos(a * 0.785) * r),
          Y = cy + Math.round(Math.sin(a * 0.785) * r),
          id = X >= 0 && Y >= 0 && X < p.mw && Y < p.mh ? p.map[Y * p.mw + X] : 0;
        if (id) return led.things[id];
      }
    return null;
  };

  // the pictures a frame goes through. A slow machine works small while things move, and has a second, full set for when they stop
  const sheets = (w, h) => ({
    rain: G.target(Math.max(1, w >> 1), Math.max(1, h >> 1)),
    surf: G.target(w, h, { n: 2, mip: 2 }),
    shade: G.target(Math.max(1, w >> 1), Math.max(1, h >> 1)),
    lit: G.target(w, h),
    b1: G.target(Math.max(1, w >> 2), Math.max(1, h >> 2)),
    b2: G.target(Math.max(1, w >> 2), Math.max(1, h >> 2)),
  });
  let hi = null,
    rest = 0,
    calm = 0,
    plan = null,
    cold = null,
    tex = 'tex',
    live = 0,
    fidget = 0;
  const fit = () => {
    const cw = canvas.clientWidth,
      ch = canvas.clientHeight;
    if (!cw || !ch) return false;
    const d = Math.min(devicePixelRatio, 2),
      W2 = Math.round(cw * d),
      H2 = Math.round(ch * d),
      u = document.querySelector('.unit').offsetHeight || ch,
      w2 = Math.max(2, Math.round(W2 * scale)),
      h2 = Math.max(2, Math.round(H2 * scale));
    U = u;
    if (W2 !== W || H2 !== H) {
      canvas.width = W = W2;
      canvas.height = H = H2;
    }
    if (w2 !== w || h2 !== h) {
      w = w2;
      h = h2;
      for (const k in T) T[k].drop?.();
      T = sheets(w, h);
    }
    if (hi && (hi.w !== W || hi.h !== H)) {
      for (const k in hi.T) hi.T[k].drop();
      hi = null;
    }
    wake();
    tops = acts.map((a) => (inner ? 0 : (a.getBoundingClientRect().top + scrollY) / u));
    tallness = acts.map((a) => a.getBoundingClientRect().height / u);
    A = cw / u;
    tall = A < 0.95;
    const key = [A, ...tops, ...tallness].map((v) => v.toFixed(3)).join();
    if (key !== made) {
      made = key;
      for (const p of places) {
        p?.tex?.drop();
        p?.fine?.drop();
        p?.sdf?.drop();
      }
      places = [];
      led.things.length = 1;
      led.gutters = [];
      led.moving.length = led.held.length = 0;
      const s = seen();
      build(s);
      later();
      fresh = true;
    }
    const rx = Math.min(1250, Math.round(u * d * Math.min(1, scale * 1.2)));
    if (Math.abs(rx - res) > 60) {
      places.forEach((p) => {
        p?.tex?.drop();
        if (p) p.tex = null;
      });
      res = rx;
    }
    return true;
  };
  let fresh = true,
    wait = 0;
  const later = () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      const i = acts.findIndex((_, i) => !places[i]);
      if (i >= 0) {
        build(i);
        later();
      }
    }, 90);
  };

  /* what the page is asking for */
  let pinned = +q.get('u') || 0,
    stop = -1,
    phase = 1,
    since = 0,
    quiet = 0,
    turn = 0,
    drained = false,
    shake = 0,
    opening = true;
  const m = { x: 0.5, y: 0.5, on: 0, vx: 0 },
    tilt = [0, 0],
    comb = [0, 0, 0, 0, 0, 0],
    lamp = [1, 1, 1],
    day = [1, 1, 1];
  let press = null;
  const name = (i) => (inner ? 'band' : acts[i]?.dataset.place),
    near = (s) => {
      const v = view(),
        y = s.y0 + (s.top + s.bottom) / 2;
      return y > v[1] - 0.1 && y < v[1] + v[3] + 0.1;
    };
  const wish = (o, f = phase) =>
    o.place !== stop ? null : f === 0 ? o.own : f === 2 ? (o.lit ?? o.want) : o.want;
  const ask = () => {
    led.aims((o) => wish(o));
    if (still && !fresh) led.rest();
    label();
  };
  const view = () => {
    const vh = canvas.clientHeight / U;
    if (inner) return [0, 0, A, vh];
    const most = tops.at(-1) + tallness.at(-1) - 1,
      i = Math.min(Math.floor(pinned), tops.length - 1),
      y = pin ? tops[i] + (pinned % 1) * ((tops[i + 1] ?? tops[i]) - tops[i]) : scrollY / U;
    return [0, Math.max(0, Math.min(y, most)), A, vh];
  };
  const seen = () => {
    const mid = view()[1] + 0.45;
    let s = 0;
    while (s < tops.length - 1 && mid > tops[s + 1]) s++;
    return s;
  };
  function advance(dt) {
    t += dt;
    since += dt;
    quiet += dt;
    const v = view(),
      s = seen();
    build(s);
    if (s < acts.length - 1 && v[1] + v[3] > tops[s + 1]) build(s + 1);
    if (s !== stop || fresh) {
      const first = stop < 0,
        same = s === stop;
      stop = s;
      since = 0;
      turn = 0;
      if (!same || first)
        phase = name(s) === 'town' && first && !still ? 0 : name(s) === 'end' && still ? 2 : 1;
      const now = fresh;
      fresh = false;
      ask();
      if (now || still) led.rest();
    }
    if (!still) {
      if (opening && since > 1.5) {
        opening = false;
        if (!phase) {
          phase = 1;
          ask();
        }
      }
      if (name(stop) === 'end' && phase === 1 && since > 3.4 && !drained) {
        phase = 2;
        drained = true;
        ask();
      }
    }
    // a press that lasts takes the colour with it
    if (press) {
      press.t += dt;
      if (press.at && press.t > press.hold) {
        press.took = true;
        const n = Math.min(520 - led.held.length, Math.ceil(dt * 520));
        if (n > 0 && led.total(press.at)) led.lift(press.at, n, m.x * A, v[1] + m.y * v[3]);
      }
    }
    led.step(dt, {
      px: m.x * A,
      py: v[1] + m.y * v[3],
      rush: since < 6 ? 1.7 : 1,
      seen: [v[1] - 0.06, v[1] + v[3] + 0.06],
    });
    shake *= Math.exp(-dt * 5);
    const k = Math.min(1, dt * 3),
      look = m.on > 0;
    tilt[0] += ((look ? (m.x - 0.5) * 0.1 : Math.sin(t * 0.2) * 0.03) - tilt[0]) * k;
    tilt[1] += ((look ? (m.y - 0.5) * 0.07 : 0) - tilt[1]) * k;
    m.on = Math.max(0, m.on - dt);
    m.vx *= 1 - Math.min(1, dt * 9);
    // the light comes from the sun on the wall, while you can see it
    const sun = led.things.find((o) => o?.name === 'sun'),
      sky = led.things.find((o) => o?.name === 'sky'),
      near0 = sun ? clamp(1.25 - v[1] / 0.7) : 0,
      glow = (o, full, base) => {
        const n = sum(o.a),
          f = clamp(n / full),
          c = n > 1 ? mixed(o.a[0] / n, o.a[1] / n, o.a[2] / n) : [0, 0, 0],
          b = mixed(...base);
        return c.map((x, i) => mix(0.1, clamp((x + 0.06) / (b[i] + 0.06), 0, 1.3), Math.sqrt(f)));
      };
    if (sun) {
      const a = glow(sun, 200, [0, 1, 0]),
        b = glow(sky, 210, [0, 0, 1]);
      for (let i = 0; i < 3; i++) {
        if (Math.abs(mix(1, a[i], near0) - lamp[i]) > 0.01) fidget = t;
        lamp[i] += (mix(1, a[i], near0) - lamp[i]) * Math.min(1, dt * 2.2);
        day[i] +=
          (mix(1, (0.3 + 0.7 * b[i]) * mix(0.52, 1, clamp(sum(sun.a) / 160)), near0) - day[i]) *
          Math.min(1, dt * 2.2);
      }
    }
    for (const o of led.things)
      if (o?.seen) {
        const want = o.comb ? (comb[o.place] ? 1 : 0) : 1;
        o.stir ??= want;
        if (
          Math.abs(o.sv || 0) > 0.02 ||
          Math.abs(Math.max(want, o.spun || 0) - o.stir) > 0.02 ||
          o.drip > 0.02
        )
          fidget = t;
        o.stir += (Math.max(want, o.spun || 0) - o.stir) * Math.min(1, dt * 1.3);
        o.spun = Math.max(0, (o.spun || 0) - dt * 0.22);
        o.sv = (o.sv || 0) + (-(o.slope || 0) * 90 - (o.sv || 0) * 2.6) * dt;
        o.slope = clamp((o.slope || 0) + o.sv * dt, -0.5, 0.5);
        o.drip =
          (o.drip || 0) +
          ((o.deep
            ? 0
            : clamp(
                (Math.abs(o.n[0] - o.aim[0]) + Math.abs(o.n[1] - o.aim[1]) + Math.abs(o.n[2] - o.aim[2])) /
                  40,
              )) -
            (o.drip || 0)) *
            Math.min(1, dt * 4);
      }
  }
  // left alone, the colours find something to do
  const every = {};
  const beat = (id, s) => {
    if (t - (every[id] ?? -1e9) < s * (scale < 0.9 ? 2 : 1)) return false;
    every[id] = t;
    return true;
  };
  const pass = () => {
    if (still || pin || press || led.held.length || document.hidden) return;
    const n = name(stop),
      L = led.things.filter((o) => o?.place === stop && o.seen);
    if (n === 'job' && since > 7 && beat('tide', 7)) {
      turn++;
      const c = L.find((o) => o.tide),
        low = turn % 2;
      led.aims((o) =>
        o.place !== stop
          ? null
          : o === c
            ? o.want.map((v) => v * (low ? 1.65 : 1))
            : o.want.map((v) => v * (low ? 0.7 : 1)),
      );
      return;
    }
    if (quiet < 8 || since < 8) return;
    if (n === 'town' && phase === 1 && beat('town', 6)) {
      turn++;
      if (turn % 3 === 0) return ask();
      const c = L.filter((o) => !o.letter && sum(o.own) > 40 && !led.total(o));
      if (c.length) led.fill(c[Math.floor(led.R() * c.length)], near);
    }
    if (n === 'talks' && beat('talks', 9)) {
      const c = L.filter((o) => o.letter),
        a = c.map((o) => o.aim.slice());
      c.forEach((o, i) => (o.aim = a[(i + a.length - 1) % a.length]));
    }
    if (n === 'end' && drained && beat('end', 11)) {
      phase = phase === 2 ? 1 : 2;
      ask();
    }
  };

  /* what goes into the picture about each thing: how high it stands, what is in it */
  const fill = () => {
    const a = table.a,
      TW = table.w;
    for (let c = 1; c < led.things.length; c++) {
      const o = led.things[c];
      if (!o.seen) {
        a[c * 4] = 1e3;
        continue;
      }
      const s = sum(o.a),
        f = s > 0.5 ? o.a.map((v) => v / s) : o.last || [1, 0, 0],
        cap = o.cap || 1;
      if (s > 1) o.last = f;
      const b = c * 4,
        r1 = TW * 4 + b,
        r2 = TW * 8 + b,
        r3 = TW * 12 + b,
        y0 = o.y0,
        run = o.run ? 1 : 0,
        lv = run ? (o.top + o.bottom) / 2 : s < 0.5 ? o.bottom + 0.02 : o.at(s / cap);
      a[b] = y0 + lv;
      a[b + 1] = y0 + o.at(o.a[2] / cap);
      a[b + 2] = y0 + o.at((o.a[2] + o.a[0]) / cap);
      a[b + 3] = o.deep ? 1 : 0.62;
      a.set([f[0], f[1], f[2], o.comb ? o.stir : 1], r1);
      a.set(
        [run ? 1e3 : y0 + o.at(o.high), 0.16 * clamp(o.high * 3), o.drip, Math.abs(o.slope || 0) * 3],
        r2,
      );
      a.set(
        [
          run ? o.x0 - 0.01 + (o.w + 0.02) * clamp(s / cap) : (o.x0 + o.x1) / 2,
          run ? 40 : o.slope || 0,
          o.z || 0,
          o.round || 0.026,
        ],
        r3,
      );
    }
    table.send();
  };
  // small things that are alive: washing, a tail, the hands of the clock, and a bird
  const alive = (v) => {
    const p = places[0],
      o = { uWash: [0, 0, 0, 0], uDial: [0, 0, 0, 0] };
    if (inner || !p?.dial || v[1] > p.y0 + 0.6) return o;
    const at = (r) => (r ? [r[0], r[1] + p.y0, r[2], r[3]] : [9, 9, 1, 1]),
      d = new Date(),
      m = d.getMinutes() + d.getSeconds() / 60,
      L = p.perch,
      each = 6.5,
      n = Math.floor(t / each),
      f = still ? 0 : smooth(0.8, 1, t / each - n),
      [a, b] = [L[(n * 2) % L.length], L[((n + 1) * 2) % L.length]],
      k = (t * 2.2) % 5,
      hop = still || f ? 0 : k < 1 ? Math.sin(k * 3.1416) : 0,
      x = mix(a[0], b[0], f),
      arc = Math.sin(f * 3.1416);
    return {
      uWash: still ? [9, 9, 1, 1] : at(p.wash),
      uTail: still ? [9, 9, 1, 1] : at(p.tail),
      uDial: at(p.dial),
      uHands: [((d.getHours() % 12) + m / 60) * 0.5236, m * 0.10472],
      uHop: [
        x + (f ? 0 : ((Math.floor((t * 2.2) / 5) % 2) - 0.5) * p.hop * 2.2),
        p.y0 + mix(a[1], b[1], f) - p.hop * (0.72 + hop * 0.8) - arc * 0.07,
        (f ? Math.sign(b[0] - a[0]) : Math.floor(t / 2.3) % 2 ? 1 : -1) *
          p.hop *
          (1 + 0.25 * arc * Math.sin(t * 30)),
        mix(a[2], b[2], f) + arc * 0.02,
      ],
    };
  };
  const SUN = (() => {
    const v = [-0.6, -0.5, 0.5],
      l = Math.hypot(...v);
    return v.map((a) => a / l);
  })();
  // which stretches of wall are in the window
  const both = (v) => {
    let i = 0;
    while (i < tops.length - 1 && v[1] >= tops[i + 1]) i++;
    build(i);
    let j = Math.min(tops.length - 1, i + 1);
    if (v[1] + v[3] <= tops[j] || j === i) j = i;
    else build(j);
    return [i, j];
  };
  const DROPS = 1,
    SHAPE = 2,
    SMALL = 4,
    SHADOW = 8,
    SUNLIT = 16,
    HAZE = 32,
    FINAL = 64,
    SHOW = 128;
  // one picture, or some of the steps towards it, or only some patches of it
  function render(part = 255, spots) {
    if (!W) return;
    const v = view(),
      S = cold ? cold.t : t,
      lean = cold ? cold.tilt : tilt;
    if (!grain) {
      grain = G.target(512, 512, { mip: true, wrap: true });
      onto(grain);
      set(P.grain);
      full();
      grain.mips();
    }
    const [i, j] = both(v);
    if (tex === 'tex')
      places.forEach((p, n) => {
        if (n === i || n === j) p.tex ||= bake(p, res);
        else if (p?.tex && Math.abs(n - i) > 2) {
          p.tex.drop();
          p.tex = null;
        }
      });
    const R = (p) => [0, p.y0, A, p.H],
      com = {
        uView: v,
        uPx: [1 / w, 1 / h],
        uT: cold && part < 128 ? S : t,
        uPxU: v[2] / w,
        uRa: R(places[i]),
        uRb: R(places[j]),
      };
    const paint = (T, flip) => {
      if (!spots) return full();
      gl.enable(gl.SCISSOR_TEST);
      for (const [x0, y0, x1, y1] of spots) {
        const a = Math.floor(((x0 - v[0]) / v[2]) * T.w),
          b = Math.ceil(((x1 - v[0]) / v[2]) * T.w),
          c = Math.floor(((y0 - v[1]) / v[3]) * T.h),
          d = Math.ceil(((y1 - v[1]) / v[3]) * T.h);
        gl.scissor(a, flip ? T.h - d : c, Math.max(0, b - a), Math.max(0, d - c));
        full();
      }
      gl.disable(gl.SCISSOR_TEST);
    };
    if (part & DROPS) {
      fill();
      onto(T.rain);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (led.shown) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        set(P.drop, com, { uR: tall ? 0.0112 : 0.0132 });
        rain(led.data, led.shown);
        gl.disable(gl.BLEND);
      }
    }
    if (part & SHAPE) {
      onto(T.surf);
      set(P.surf, com, cold && part < 128 ? cold.live : alive(v), {
        tA: places[i][tex],
        tB: places[j][tex],
        tT: table,
        tD: T.rain,
        uTilt:
          shake > 0.01
            ? [lean[0] + Math.sin(t * 61) * shake * 0.35, lean[1] + Math.cos(t * 53) * shake * 0.35]
            : lean,
      });
      paint(T.surf);
    }
    if (part & SMALL) {
      T.surf.mips(0);
      T.surf.mips(1);
    }
    if (part & SHADOW) {
      onto(T.shade);
      set(P.shade, com, {
        uT: S,
        tS: T.surf.T[0],
        uSun: SUN,
        uWin: tall ? 0.62 : 1,
        uBird: cold ? [0, 0, 0, 0] : bird(v),
        uGo: [(tall ? 0.33 : 0.1) + S * 0.0012 - lean[0] * 0.3, -v[1] + 0.06],
      });
      paint(T.shade);
    }
    if (part & SUNLIT) {
      onto(T.lit);
      set(P.light, com, {
        tS: T.surf.T[0],
        tF: T.surf.T[1],
        tH: T.shade,
        tN: grain,
        tC,
        uSun: SUN,
        uLamp: lamp,
        uDay: day,
      });
      paint(T.lit);
    }
    if (part & HAZE) {
      onto(T.b1);
      set(P.blur, { tA: T.lit, uD: [2.4 / T.b1.w, 0], uCut: 1.25 });
      full();
      onto(T.b2);
      set(P.blur, { tA: T.b1, uD: [0, 2.4 / T.b1.h], uCut: 0 });
      full();
    }
    if (part & FINAL) {
      onto(T.done || null, W, H);
      set(P.finish, { tA: T.lit, tB: T.b2, uPx: [1 / w, 1 / h], uT: still ? 0 : S });
      paint({ w: W, h: H }, true);
    }
    if (part & SHOW) {
      scroll0 = v[1];
      if (T.done) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.done.b);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
        gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      }
    }
  }
  // when nothing moves, a slow machine finishes the picture at full size: a strip of one step at a time,
  // and the next only when the card is done with it, so nobody has to wait for it.
  // After that only the patches with something alive in them are drawn again
  const sharp = (f) => {
    const was = [w, h, T];
    hi ||= { w: W, h: H, T: { ...sheets(W, H), done: G.target(W, H, { byte: true }) } };
    [w, h, T] = [hi.w, hi.h, hi.T];
    tex = 'fine';
    try {
      f();
    } finally {
      [w, h, T] = was;
      tex = 'tex';
    }
  };
  let raw = null,
    half = null,
    fence = null;
  const wake = () => {
    rest = 0;
    plan = cold = null;
    raw?.drop();
    half?.drop();
    raw = half = null;
  };
  let hopped = null;
  const nest = (a) => {
    const q = Math.abs(a.uHop[2]) * 2;
    return [a.uHop[0] - q, a.uHop[1] - q, a.uHop[0] + q + 0.02, a.uHop[1] + q + 0.02];
  };
  const settle = (now) => {
    const v = view();
    if (!plan) {
      cold = { t, tilt: tilt.slice(), live: alive(v) };
      hopped = cold.live.uTail ? nest(cold.live) : null;
      plan = [];
      rest = 1;
      const IJ = [...new Set(both(v))],
        rx = Math.min(1250, Math.round((U * W) / canvas.clientWidth));
      places.forEach((p, n) => {
        if (p?.fine && Math.abs(n - IJ[0]) > 1) {
          p.fine.drop();
          p.fine = null;
        }
      });
      for (const n of IJ) {
        const p = places[n];
        if (!p.fine) {
          plan.push(() => {
            raw = pressed(p, rx);
          });
          for (let k = 0; k < 5; k++)
            plan.push(() => {
              half = skin(p, raw, 1, half || undefined, k, 5);
              if (k > 3) {
                p.fine = half;
                raw = half = null;
              }
            });
        }
      }
      const M = (W * H) / 1e6,
        strips = (part, n) => {
          n = Math.max(1, Math.round(n * M));
          for (let k = 0; k < n; k++)
            plan.push(() => render(part, [[0, v[1] + (v[3] * k) / n, v[2], v[1] + (v[3] * (k + 1)) / n]]));
        };
      plan.push(() => render(DROPS));
      strips(SHAPE, 2);
      plan.push(() => render(SMALL));
      strips(SHADOW, 2);
      strips(SUNLIT, 3);
      plan.push(() => render(HAZE));
      strips(FINAL, 2);
      plan.push(() => {
        render(SHOW);
        rest = 2;
      });
    }
    if (fence) {
      if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return;
      gl.deleteSync(fence);
      fence = null;
    }
    const f = plan.shift();
    if (f) {
      sharp(f);
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      return;
    }
    if (now - live < 80) return;
    live = now;
    const a = alive(v);
    if (!a.uTail) return;
    const box = (r) => [r[0] - 0.012, r[1] - 0.01, r[0] + r[2] + 0.034, r[1] + r[3] + 0.034],
      b = nest(a),
      L = [box(a.uWash), box(a.uTail)];
    if (!hopped || hopped.some((x, i) => Math.abs(x - b[i]) > 5e-4)) L.push(b, ...(hopped ? [hopped] : []));
    hopped = b;
    const m = Math.floor(Date.now() / 1000);
    if (m !== settle.m) {
      settle.m = m;
      const d = a.uDial;
      L.push([d[0] - d[2], d[1] - d[2], d[0] + d[2], d[1] + d[2]]);
    }
    sharp(() => render(SHAPE | SHADOW | SUNLIT | FINAL | SHOW, L));
  };

  /* the counter, and the buttons */
  const NUM = $('[data-count]').map((e) => [e, +e.dataset.count]),
    GO = $('[data-go]');
  let told = -1;
  const tell = () => {
    if (t - told < 0.2 && !still && !pin) return;
    told = t;
    const c = led.count();
    for (const [e, k] of NUM) {
      const s = (c.all[k] / 1000).toFixed(3);
      if (e.textContent !== s) e.textContent = s;
    }
    const go = sum(c.moving) + sum(c.held);
    for (const e of GO) e.textContent = go ? `${go} ml of it on the move.` : 'All of it is standing still.';
  };
  for (const b of $('[data-on]')) b.dataset.off = b.textContent;
  const label = () => {
    for (const b of $('[data-do]')) {
      const on = { back: phase === 0, bang: name(stop) === 'studio' && phase === 2, comb: !!comb[2] }[
        b.dataset.do
      ];
      if (b.dataset.on) b.textContent = on ? b.dataset.on : b.dataset.off;
    }
  };
  const DO = {
    back() {
      opening = false;
      phase = phase ? 0 : 1;
      ask();
    },
    apples() {
      for (const o of led.things)
        if (o?.name === 'apple' || o?.name === 'lemon') led.total(o) > 20 ? 0 : led.fill(o, near);
    },
    bang() {
      if (name(stop) !== 'studio') return;
      if (tall && !pin && view()[1] > tops[stop] + 0.06)
        scrollTo({ top: tops[stop] * U, behavior: still ? 'instant' : 'smooth' });
      phase = phase === 2 ? 1 : 2;
      const hot = led.things.filter(
        (o) => o?.place === stop && (o.name === 'disc' || o.name === 'bomb' || o.name === 'spark'),
      );
      ask();
      if (phase === 2 && !still) {
        const b = hot.find((o) => o.name === 'bomb');
        led.burst(hot, b.x0 + b.w / 2, b.y0 + (b.top + b.bottom) / 2 + 0.03, 1.25);
        shake = 1;
      }
    },
    comb() {
      const i = acts.findIndex((a) => a.dataset.place === 'job');
      comb[2] = comb[2] ? 0 : 1;
      if (still) for (const o of led.things) if (o?.comb) o.stir = comb[2];
      label();
    },
    pour() {
      phase = phase === 2 ? 1 : 2;
      drained = true;
      ask();
    },
  };
  const act = (f) => {
    quiet = 0;
    f();
    if (still) {
      for (let i = 0; i < 3; i++) advance(0.02);
      for (let i = 0; i < 700 && (led.moving.length || i < 3); i++) led.step(0.03);
      advance(0.02);
      render();
      tell();
    }
  };
  addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-do]');
    if (b) act(DO[b.dataset.do]);
  });
  const point = (e) => {
      const r = canvas.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      m.vx += (x - m.x) * 6;
      m.x = x;
      m.y = y;
      m.on = 2.5;
    },
    at = () => {
      const v = view();
      return thing(m.x * A, v[1] + m.y * v[3]);
    };
  addEventListener(
    'pointermove',
    (e) => {
      point(e);
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) {
        press.moved = true;
        if (e.pointerType === 'touch' && !press.took) press.at = null;
      }
      if (e.target !== canvas) return;
      const brush = press && e.pointerType === 'touch' && press.moved && !press.took;
      const o = at();
      canvas.style.cursor = led.held.length ? 'grabbing' : o ? 'grab' : '';
      if (o && (!press || brush) && Math.abs(m.vx) > 0.04) {
        o.sv = clamp((o.sv || 0) + m.vx * 0.35, -2.4, 2.4);
        if (o.comb) o.spun = Math.min(1.2, (o.spun || 0) + 0.25);
      }
    },
    { passive: true },
  );
  // when the visitor asked for less motion, the picture moves only while a hand is on it
  let led0 = 0,
    warm = 0;
  const hand = () => {
    if (!still || pin) return;
    warm = performance.now() + 250;
    if (led0) return;
    led0 = performance.now();
    const go = (now) => {
      if (!press && now > warm) {
        led0 = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, now - led0) / 1000);
      led0 = now;
      advance(dt);
      render();
      tell();
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  };
  canvas.addEventListener('pointermove', () => {
    if (still && name(stop) === 'job') hand();
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    point(e);
    quiet = 0;
    press = { at: at(), t: 0, x: e.clientX, y: e.clientY, hold: e.pointerType === 'touch' ? 0.22 : 0.13 };
    if (press.at) getSelection()?.removeAllRanges();
    hand();
  });
  const up = (e) => {
    if (!press) return;
    const p = press;
    press = null;
    quiet = 0;
    canvas.style.cursor = '';
    if (led.held.length) {
      const o = e.type === 'pointercancel' ? null : at();
      act(() => led.drop(o, near));
      return;
    }
    if (e.type === 'pointerup' && !p.took && !p.moved && p.at)
      act(() => {
        const o = p.at;
        if (stop === 1 && (o.name === 'bomb' || o.name === 'spark')) return DO.bang();
        led.total(o) > o.cap * 0.18 ? led.empty(o, near) : led.fill(o, near);
      });
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  addEventListener('blur', () => up({ type: 'pointercancel' }));
  canvas.addEventListener(
    'touchmove',
    (e) => {
      if (press?.took && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  canvas.addEventListener('contextmenu', (e) => {
    if (press) e.preventDefault();
  });
  addEventListener(
    'scroll',
    () => {
      if (!still) return;
      advance(0.016);
      render();
      tell();
    },
    { passive: true },
  );

  const bird = (v) => {
    const c = (t + 12.5) % 19,
      k = c / 2.6;
    return still || k > 1 || !Math.floor((t + 12.5) / 19)
      ? [0, 0, 0, 0]
      : [
          mix(-0.15, v[2] + 0.15, k),
          v[3] * (0.62 - 0.42 * k + 0.05 * Math.sin(k * 9)),
          Math.sin(t * 15) * smooth(0.1, 0.3, Math.sin(k * 11) + 0.8),
          tall ? 0.07 : 0.11,
        ];
  };
  let last = 0,
    slow = 0,
    drew = 0,
    shown = true;
  if (inner) new IntersectionObserver((e) => (shown = e.at(-1).isIntersecting)).observe(canvas);
  const frame = (now) => {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (!document.hidden && shown && W) {
      const dt = Math.min(0.2, raw),
        n = Math.max(1, Math.ceil(dt / 0.022));
      pass();
      for (let i = 0; i < n; i++) advance(dt / n);
      tell();
      const busy =
        led.moving.length ||
        led.held.length ||
        press ||
        m.on ||
        shake > 0.01 ||
        t - fidget < 0.3 ||
        Math.abs(view()[1] - scroll0) > 1e-5;
      calm = busy ? 0 : calm + Math.min(raw, 0.2);
      if (busy && plan) wake();
      if (scale < 0.9 && calm > 0.45 && !(opening && stop === 0)) settle(now);
      else if (busy || ++drew % 2) render();
      if (raw < 1.5) {
        slow = raw > 1 / 38 ? slow + Math.min(raw, 0.2) : Math.max(0, slow - raw * 0.5);
        if (slow > 1.2 && scale > 0.4) {
          scale = Math.max(0.4, scale * 0.8);
          slow = -1.5;
          fit();
        }
      }
    }
    requestAnimationFrame(frame);
  };
  let sized = 0;
  const resized = () => {
    clearTimeout(sized);
    sized = setTimeout(() => {
      if (fit() && (still || pin)) {
        if (pin) scrollTo({ top: view()[1] * U, behavior: 'instant' });
        advance(0.016);
        render();
      }
    }, 120);
  };
  const start = () => {
    if (!pin && G.busy(P)) return setTimeout(start, 40);
    if (!fit()) return addEventListener('resize', start, { once: true });
    addEventListener('resize', resized);
    if (!inner) new ResizeObserver(resized).observe(document.body);
    Object.assign(world, { led, advance, render, m, DO, thing, act });
    Object.defineProperty(world, 'places', { get: () => places });
    Object.defineProperty(world, 'state', {
      get: () => ({
        t,
        stop,
        phase,
        scale,
        rest,
        moving: led.moving.length,
        held: led.held.length,
        count: led.count(),
      }),
    });
    if (pin) {
      root.classList.add('pinned');
      clearTimeout(wait);
      world.run = (n) => {
        for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) advance(0.025);
        render();
        tell();
      };
      world.settle = () => {
        for (let i = 0; i < 900 && (led.moving.length || i < 20); i++) advance(0.025);
        render();
        tell();
      };
      window.photograph = (u, warm = 0) => {
        pinned = u;
        scrollTo({ top: view()[1] * U, behavior: 'instant' });
        advance(0.016);
        if (warm >= 0) {
          phase = name(stop) === 'end' ? 2 : 1;
          ask();
          led.rest();
          for (let i = 0; i < Math.min(40, warm); i++) advance(0.025);
        }
        render();
        tell();
      };
      photograph(pinned, +(q.get('warm') ?? 20));
      root.classList.add('lit');
      document.title += ' ready';
      return;
    }
    last = performance.now();
    advance(0.016);
    render();
    tell();
    root.classList.add('lit');
    if (!still) requestAnimationFrame(frame);
  };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    root.classList.remove('js', 'lit');
  });
  start();
}
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    console.info(
      'The wall could not be built, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 2400),
    );
    root.classList.remove('js', 'lit');
  }
};
go();
