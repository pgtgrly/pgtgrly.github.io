// The projector: twelve frames a second, one lump of clay, seven shots. Scrolling moves the film on; the clay of one shot is kneaded into the next.
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { camera, K, MOST, DENTS } from './camera.js';
import * as cast from './cast.js';
const { C, PAPER, bench } = cast,
  Q = new URLSearchParams(location.search),
  root = document.documentElement,
  canvas = document.querySelector('canvas.film'),
  band = canvas.dataset.film === 'band',
  pinned = Q.has('u'),
  calm = matchMedia('(prefers-reduced-motion: reduce)'),
  still = Q.has('still') || calm.matches,
  FPS = 12;
const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)),
  memo = {},
  hue = (h) => (memo[h] ||= lin(h));

// w and h: how much of the set must be in view, round x and y. wide and tall: where on the screen it goes [centre x, centre y, width, height], from -1 to 1
const SHOTS = [
  {
    f: cast.name,
    paper: 0,
    w: 6.5,
    h: 3.75,
    y: 1.72,
    wide: [0, 0.07, 0.98, 0.8],
    tall: [0, 0.19, 0.99, 0.62],
    nw: 5.95,
    k: 1.8,
  },
  {
    f: cast.job,
    paper: 1,
    w: 5.4,
    h: 2.9,
    y: 1.02,
    wide: [0.34, 0.0, 0.62, 0.78],
    tall: [0, 0.3, 0.98, 0.5],
    nw: 4,
  },
  {
    f: cast.studio,
    paper: 2,
    w: 6.3,
    h: 3.75,
    y: 1.72,
    wide: [-0.35, -0.01, 0.61, 0.84],
    tall: [0, 0.4, 0.98, 0.52],
    nw: 4.15,
  },
  {
    f: cast.talks,
    paper: 4,
    w: 6.9,
    h: 3.2,
    y: 1.35,
    wide: [-0.31, 0.0, 0.66, 0.8],
    tall: [0, 0.32, 1, 0.5],
    nw: 4.2,
  },
  {
    f: cast.writing,
    paper: 5,
    w: 5.8,
    h: 3.2,
    y: 1.2,
    wide: [0.33, 0.02, 0.6, 0.8],
    tall: [0, 0.3, 0.98, 0.5],
    nw: 3.9,
  },
  {
    f: cast.end,
    paper: 6,
    w: 6.6,
    h: 3.7,
    y: 1.62,
    wide: [0, 0.13, 0.94, 0.76],
    tall: [0, 0.24, 1, 0.6],
    nw: 4,
  },
];
if (band)
  SHOTS.splice(0, 99, {
    f: (b, t, e) => (canvas.dataset.word ? cast.sign(b, t, e, canvas.dataset.word) : cast.stroll(b, t, e)),
    paper: { BLOG: 5, 404: 4 }[canvas.dataset.word] ?? 0,
    w: canvas.dataset.word === '404' ? 3.4 : 4.4,
    h: 1.5,
    y: 0.62,
    wide: [0, 0, 0.9, 0.74],
    tall: [0, 0, 0.92, 0.74],
  });
const LAST = SHOTS.length - 1,
  STUDIO = band ? -1 : 2;

function begin() {
  let W = 0,
    H = 0,
    narrow = false,
    scale = 1,
    F = 0,
    pos = 0,
    aim = 0,
    seen = 0,
    ptr = [0, 0],
    ptrAt = -999,
    bangF = -1,
    after = -1,
    arrive = 0,
    cam = null,
    list = [],
    P = null,
    drawn = false;
  const small = Math.min(innerWidth, innerHeight) < 500,
    eye = camera(canvas, { small });
  eye.link();
  if (eye.soft && !pinned && !still) scale = 0.5;
  const hits = new Map(),
    dents = [],
    extra = [],
    SQ = [0.95, 0.7, 0.2, -0.3, -0.12, 0.1, 0.03],
    none = { sq: 0, ouch: false, cross: false };
  const hit = (id) => {
      const h = hits.get(id);
      if (!h) return none;
      const k = F - h.at;
      return { sq: SQ[k] || 0, ouch: k < 5, cross: h.n > 2 && k < 40 };
    },
    poke = (id) => {
      const h = hits.get(id) || { n: 0, at: -99 };
      h.n = F - h.at > 60 ? 1 : h.n + 1;
      h.at = F;
      hits.set(id, h);
    };
  const env = {
    hit,
    get narrow() {
      return narrow;
    },
    look: [0, 0],
    awake: false,
    bang: -1,
  };

  // the same twelve knots for every roll, whatever it was written as
  const knots = (r) => {
    const p = r.p,
      n = p.length,
      o = (r.k = new Float32Array(K * 4));
    let len = 0;
    if (n === 1) {
      const [x, y, z, w] = p[0],
        a = r.ax || [1, 0, 0];
      for (let i = 0; i < K; i++) {
        const s = (i / (K - 1) - 0.5) * 0.02 * w;
        o.set([x + a[0] * s, y + a[1] * s, z + a[2] * s, w], i * 4);
      }
      r.len = 0.02;
      return r;
    }
    let q = p;
    if (!r.sharp && n > 2 && n < K) {
      q = [];
      for (let i = 0; i < n - 1; i++)
        for (let j = 0; j < 5; j++) {
          const f = j / 5,
            a = p[Math.max(0, i - 1)],
            b = p[i],
            c = p[i + 1],
            d = p[Math.min(n - 1, i + 2)];
          q.push(
            [0, 1, 2, 3].map((m) =>
              Math.max(
                m === 3 ? 0 : -99,
                0.5 *
                  (2 * b[m] +
                    (c[m] - a[m]) * f +
                    (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f +
                    (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f),
              ),
            ),
          );
        }
      q.push(p[n - 1]);
    }
    const N = q.length,
      L = [0];
    for (let i = 1; i < N; i++)
      L.push(
        L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2]) + 1e-6,
      );
    len = L[N - 1];
    const at = [];
    if (r.sharp && N < K) {
      const cut = q.slice(1).map(() => 1);
      for (let k = N; k < K; k++) {
        let b = 0,
          v = -1;
        cut.forEach((c, i) => {
          const l = (L[i + 1] - L[i]) / c;
          if (l > v) {
            v = l;
            b = i;
          }
        });
        cut[b]++;
      }
      at.push(0);
      cut.forEach((c, i) => {
        for (let j = 1; j <= c; j++) at.push(mix(L[i], L[i + 1], j / c));
      });
    } else for (let i = 0; i < K; i++) at.push((len * i) / (K - 1));
    let j = 1;
    at.forEach((d, i) => {
      while (j < N - 1 && L[j] < d) j++;
      const f = clamp((d - L[j - 1]) / (L[j] - L[j - 1])),
        a = q[j - 1],
        b = q[j];
      for (let m = 0; m < 4; m++) o[i * 4 + m] = mix(a[m], b[m], f);
    });
    r.len = len;
    return r;
  };

  // how one shot stands at this moment
  const act = (i, t) => {
    env.bang = -1;
    const b = bench(env);
    let f = SHOTS[i].f,
      paper = PAPER[SHOTS[i].paper];
    if (i === STUDIO && bangF >= 0) {
      const e = (F - bangF) / FPS;
      if (e < 1.25) env.bang = e;
      else if (e < 1.75) {
        f = cast.bang;
        paper = '#6fc3f5';
      } else {
        f = cast.after[after];
        paper = ['#bfe6fb', '#ff9fb8', '#ffd98a'][after];
        t = e - 1.75;
      }
    }
    f(b, t, env);
    for (const x of extra) cast.critter(b, x, (F - x.at) / FPS, env);
    return { rolls: b.list.slice(0, MOST).map(knots), paper };
  };

  // the lump: every roll curls up and is pressed into one ball, which is rolled over and pulled out again
  const lumpAt = (i, n, m, cx) => {
    const k = (i + 0.5) / n,
      ph = Math.acos(1 - 2 * k),
      th = i * 2.39996,
      R = 1.02,
      tw = m * 5,
      out = new Float32Array(K * 4),
      up = R * 0.98 + 0.5 * Math.max(0, Math.sin(((m - 0.3) / 0.4) * Math.PI)) * (m > 0.3 && m < 0.7),
      sq = 1 + 0.1 * Math.sin(m * 21);
    for (let j = 0; j < K; j++) {
      const s = (j / (K - 1) - 0.5) * 1.5,
        a = ph + s * Math.sin(i * 7.7),
        e = th + s * Math.cos(i * 7.7) * 1.1,
        r = R * 0.8;
      let x = r * Math.sin(a) * Math.cos(e),
        y = r * Math.cos(a),
        z = r * Math.sin(a) * Math.sin(e);
      const c = Math.cos(tw),
        q = Math.sin(tw);
      [x, y] = [x * c - y * q, x * q + y * c];
      out.set(
        [
          cx + x / Math.sqrt(sq),
          up + y * sq,
          0.1 + z,
          0.235 * (0.55 + 0.45 * Math.sin((j / (K - 1)) * Math.PI)),
        ],
        j * 4,
      );
    }
    return out;
  };
  const knead = (A, B, m) => {
    const n = Math.max(A.length, B.length),
      out = [],
      half = m < 0.5,
      S = half ? A : B,
      u = half ? m * 2 : 2 - m * 2;
    for (let i = 0; i < n; i++) {
      const a = A[i % A.length],
        b = B[i % B.length],
        s = S[i],
        home = lumpAt(i, n, m, 0),
        late = ((i * 37) % 41) / 41,
        k = s ? smooth(late * 0.42, late * 0.42 + 0.55, u) : 1,
        c = [0, 1, 2].map((j) => mix(hue(a.c)[j], hue(b.c)[j], smooth(0.38, 0.62, m))),
        o = new Float32Array(K * 4),
        show = s ? 1 : smooth(0.6, 1, u);
      for (let j = 0; j < K * 4; j++) {
        const arch = (j & 3) === 1 && s ? Math.sin(k * Math.PI) * 0.25 : 0;
        o[j] = s ? mix(s.k[j], home[j], k) + arch : (j & 3) === 3 ? home[j] * show : home[j];
      }
      out.push({
        k: o,
        col: c,
        flat: s ? mix(s.flat, 1, k) : 1,
        n: s ? s.n : [0, 0, 1],
        kind: s && k < 0.5 ? s.kind : 0,
        lump: s ? mix(s.lump, 1, k) : 1,
        len: s ? mix(s.len, 1.2, k) : 1.2,
        seed: i,
        who: -1,
      });
    }
    return out;
  };

  const frame = (i) => {
    const s = SHOTS[i],
      [cx, cy, aw, ah] = narrow ? s.tall : s.wide,
      asp = W / H,
      D = 13,
      w = narrow ? s.nw || s.w : s.w,
      T = narrow ? s.k || 1 : 1,
      low = narrow && !band && i;
    return {
      cx,
      cy,
      y: s.y * T + (low ? 0.25 : 0),
      tan: Math.max(w / 2 / (D * asp * aw), (s.h * T * (low ? 1.4 : 1)) / 2 / (D * ah)),
    };
  };
  const NONE = { rolls: [], paper: PAPER[0] };
  const draw = () => {
    const i = clamp(Math.floor(pos + 1e-6), 0, LAST),
      m = clamp(pos - i),
      t = F / FPS,
      local = Math.max(0, F - arrive) / FPS + (pinned ? 1 : 0),
      A = act(i, i === 0 ? t : local),
      B = m > 0.001 && i < LAST ? act(i + 1, 0.2) : null;
    list = B ? knead(A.rolls, B.rolls, m) : A.rolls;
    if (!B)
      for (const d of dents) {
        const k = F - d.f0 - d.life;
        if (k >= 0 && k < 4 && d.at) {
          const b = bench(env);
          cast.glove(b, d.at[0], d.at[1] - k * 0.02, d.at[2], t);
          list = list.concat(b.list.map(knots)).slice(-MOST);
          break;
        }
      }
    const a = frame(i),
      c = B ? frame(i + 1) : a,
      q = smooth(0.1, 0.9, m),
      f = { cx: mix(a.cx, c.cx, q), cy: mix(a.cy, c.cy, q), y: mix(a.y, c.y, q), tan: mix(a.tan, c.tan, q) },
      D = 13,
      el = band ? 0.1 : narrow && pos > 0.02 ? mix(0.19, 0.34, smooth(0, 1, pos)) : 0.19,
      sway = still ? 0 : env.look[0] * 0.35,
      eyeAt = [sway, f.y + Math.sin(el) * D, Math.cos(el) * D];
    // dents ride along on whatever they were made in
    const sum = new Map();
    for (const r of list)
      if (r.who >= 0) {
        const v = sum.get(r.who) || [0, 0, 0, 0];
        v[0] += r.k[20];
        v[1] += r.k[21];
        v[2] += r.k[22];
        v[3]++;
        sum.set(r.who, v);
      }
    const live = [];
    for (const d of dents) {
      const v = sum.get(d.who);
      if (!v || B) {
        d.at = null;
        continue;
      }
      const w = [v[0] / v[3], v[1] / v[3], v[2] / v[3]];
      d.off ||= [0, 1, 2].map((j) => d.p[j] - w[j]);
      d.at = w.map((x, j) => x + d.off[j]);
      const k = F - d.f0,
        over = k - d.life;
      live.push({
        at: d.at,
        dir: d.dir,
        r: d.r,
        deep: d.deep * (k < 1 ? 0.6 : over < 1 ? 1 : over < 2 ? 0.5 : 0.15),
      });
    }
    list.forEach((r, n) => {
      const col = r.col || hue(r.c),
        j = n * (K + 3) * 4;
      eye.data.set(r.k, j);
      eye.data.set([r.flat, ...r.n, ...col, 0, r.len, (r.seed ?? n) % 97, r.lump, r.kind], j + K * 4);
    });
    const R = rng(F),
      w1 = B ? B.paper : A.paper;
    P = { eye: eyeAt, to: [0, f.y, 0], tan: f.tan, shift: [f.cx, f.cy] };
    const wide = ((13 * f.tan * W) / H) * 1.9 + 1;
    eye.shoot({
      ...P,
      n: list.length,
      focus: 12.1,
      blur: (band ? 0.03 : 0.036) * Math.min(1, 0.25 / f.tan),
      papers: [lin(A.paper), lin(w1)],
      cut: B ? mix(-wide - Math.abs(f.cx) * 3, wide + Math.abs(f.cx) * 3, smooth(0.12, 0.88, m)) : -99,
      paper: lin(m > 0.5 ? w1 : A.paper),
      dents: live,
      boil: Math.floor(F / 2) % 60,
      tick: F,
      flick: still ? 1 : 1 + (R() - 0.5) * 0.035,
      gate: still ? [0, 0] : [(R() - 0.5) * 1.1, (R() - 0.5) * 1.1],
      reach: 5.2,
    });
    drawn = true;
  };

  // which clay is under the pointer
  const project = (x, y, z) => {
    const { eye: e, to, tan, shift } = P,
      f = [e[0] - to[0], e[1] - to[1], e[2] - to[2]],
      n = Math.hypot(...f),
      k = f.map((v) => v / n),
      xl = Math.hypot(k[2], k[0]),
      X = [k[2] / xl, 0, -k[0] / xl],
      Y = [k[1] * X[2] - k[2] * X[1], k[2] * X[0] - k[0] * X[2], k[0] * X[1] - k[1] * X[0]],
      d = [x - e[0], y - e[1], z - e[2]],
      a = d[0] * X[0] + d[1] * X[1] + d[2] * X[2],
      b = d[0] * Y[0] + d[1] * Y[1] + d[2] * Y[2],
      c = -(d[0] * k[0] + d[1] * k[1] + d[2] * k[2]);
    return [a / ((c * tan * W) / H) + shift[0], b / (c * tan) + shift[1], c, X, Y, k];
  };
  const pick = (cx, cy) => {
    if (!P) return null;
    const r = canvas.getBoundingClientRect(),
      x = ((cx - r.left) / r.width) * 2 - 1,
      y = 1 - ((cy - r.top) / r.height) * 2,
      asp = W / H;
    let best = null;
    for (const q of list) {
      if (q.who < 0 || q.who === undefined) continue;
      for (let j = 0; j < K; j++) {
        const w = q.k[j * 4 + 3];
        if (w < 0.03) continue;
        const s = project(q.k[j * 4], q.k[j * 4 + 1], q.k[j * 4 + 2]),
          rr = w / (s[2] * P.tan),
          d = Math.hypot((x - s[0]) * asp, y - s[1]);
        if (d < rr) {
          const depth = s[2] - w * Math.sqrt(1 - (d * d) / rr / rr) * q.flat;
          if (!best || depth < best.depth) best = { depth, who: q.who };
        }
      }
    }
    const o = project(0, 0, 0),
      X = o[3],
      Y = o[4],
      k = o[5],
      ax = (x - P.shift[0]) * P.tan * asp,
      ay = (y - P.shift[1]) * P.tan,
      dir = [0, 1, 2].map((i) => X[i] * ax + Y[i] * ay - k[i]),
      l = Math.hypot(...dir);
    if (best) best.p = P.eye.map((e, i) => e + dir[i] * best.depth);
    return {
      best,
      dir: dir.map((v) => v / l),
      floor: dir[1] < -1e-3 ? P.eye.map((e, i) => e - (dir[i] * P.eye[1]) / dir[1]) : null,
    };
  };

  // sound: nothing but a squelch and a click, and only once it has been asked for
  let ac = null,
    loud = false;
  const squelch = (f = 1) => {
    if (!loud) return;
    const t = ac.currentTime,
      n = ac.createBufferSource(),
      b = ac.createBuffer(1, ac.sampleRate * 0.22, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++)
      d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2 * (Math.random() < 0.3 ? 1 : 0.25);
    n.buffer = b;
    const q = ac.createBiquadFilter(),
      g = ac.createGain();
    q.type = 'bandpass';
    q.Q.value = 3;
    q.frequency.setValueAtTime(900 * f, t);
    q.frequency.exponentialRampToValueAtTime(180 * f, t + 0.2);
    g.gain.value = 0.5;
    n.connect(q).connect(g).connect(ac.destination);
    n.start();
  };

  const light = () => {
    if (bangF >= 0 && F - bangF < 21) return;
    after = (after + 1) % cast.after.length;
    bangF = F;
  };
  const press = (x, y) => {
    const g = pick(x, y);
    if (!g) return;
    const i = Math.round(pos),
      set = Math.abs(pos - i) < 0.01;
    if (g.best) {
      poke(g.best.who);
      squelch(1 + (g.best.who % 7) * 0.12);
      dents.push({
        who: g.best.who,
        p: g.best.p,
        dir: g.dir,
        r: narrow ? 0.19 : 0.155,
        deep: 0.165,
        f0: F,
        life: 34 + (F % 14),
      });
      if (dents.length > DENTS) dents.shift();
      if (i === STUDIO && set && g.best.who === 40) light();
    } else if (set && g.floor && g.floor[2] > -2.2 && g.floor[2] < 3.4 && Math.abs(g.floor[0]) < 6) {
      extra.push({
        x: g.floor[0],
        z: g.floor[2],
        c: [C.pink, C.teal, C.amber, C.violet, C.lime, C.red, C.sky][Math.floor(Math.random() * 7)],
        s: 0.8 + Math.random() * 0.5,
        id: 90 + (F % 9999),
        at: F,
      });
      if (extra.length > 7) extra.shift();
      squelch(1.6);
    }
  };

  /* ----- the page ----- */
  const acts = [...document.querySelectorAll('.act')];
  let way = []; // way: [scroll, shot] pairs
  const measure = () => {
    if (band) return;
    const vh = innerHeight;
    way = [];
    let n = 0;
    const top = acts.map((a) => a.getBoundingClientRect().top + scrollY);
    acts.forEach((a, k) => {
      const c = +a.dataset.shots || 1,
        y0 = top[k],
        y1 = (top[k + 1] ?? y0 + a.offsetHeight) - vh;
      if (c === 1) way.push([k ? y0 - vh * 0.12 : 0, n], [y1 + vh * 0.14, n]);
      else {
        const e0 = y0 - vh * 0.12,
          e1 = y1 + vh * 0.14,
          s = (e1 - e0) / c;
        for (let i = 0; i < c; i++)
          way.push(
            [e0 + s * i + (i ? s * 0.22 : 0), n + i],
            [e0 + s * (i + 1) - (i < c - 1 ? s * 0.22 : 0), n + i],
          );
      }
      a.first = n;
      n += c;
      a.last = n - 1;
    });
  };
  const where = (y) => {
      if (band || !way.length) return 0;
      if (y <= way[0][0]) return 0;
      for (let i = 1; i < way.length; i++)
        if (y < way[i][0]) {
          const [a, b] = [way[i - 1], way[i]];
          return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1));
        }
      return LAST;
    },
    place = (u) => {
      const i = Math.floor(u),
        a = way.filter((w) => w[1] === i),
        b = way.find((w) => w[1] === i + 1);
      if (!a.length) return 0;
      return u === i
        ? Math.max(0, i === LAST ? 1e6 : mix(a[0][0], a[1][0], i ? 0.4 : 0))
        : mix(a[1][0], b[0], u - i);
    };
  const tell = () => {
    if (band) return;
    const near = Math.round(pos),
      set = Math.abs(pos - near) < 0.06;
    acts.forEach((a) =>
      a.classList.toggle(
        'on',
        near >= a.first && near <= a.last && (set || (a.last > a.first && pos > a.first && pos < a.last)),
      ),
    );
  };
  const fit = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2),
      cap = Math.sqrt(3.4e6 / (w * h * dpr * dpr)),
      s = dpr * Math.min(1, cap) * (pinned || still ? 1 : scale),
      nw = Math.round(w * s),
      nh = Math.round(h * s),
      ch = nw !== canvas.width || nh !== canvas.height;
    W = w;
    H = h;
    narrow = !band && w < h * 0.85;
    eye.size(nw, nh);
    measure();
    return ch;
  };

  const step = () => {
    F++;
    const idle = F - ptrAt > 50;
    env.awake = !idle;
    const to = idle
      ? [0.7 * Math.sin(F * 0.031) * (Math.sin(F * 0.013) > 0), 0.3 * Math.sin(F * 0.023)]
      : ptr;
    env.look = env.look.map((v, i) => mix(v, to[i], 0.55));
    for (let i = dents.length - 1; i >= 0; i--) if (F - dents[i].f0 > dents[i].life + 3) dents.splice(i, 1);
    if (!pinned) {
      aim = where(scrollY);
      const gap = aim - pos;
      if (Math.abs(gap) > 1.6) {
        pos = Math.round(aim) - Math.sign(gap) * 0.8;
      }
      const old = Math.floor(pos + 1e-6),
        g = aim - pos;
      pos += clamp(g, -0.085, 0.085);
      if (Math.abs(aim - pos) < 1e-4) pos = aim;
      if (Math.floor(pos + 1e-6) !== old || pos % 1 > 0.02) arrive = F;
    }
    const s = Math.abs(pos - STUDIO) < 0.01;
    if (!s) {
      if (Math.abs(pos - STUDIO) > 0.6) bangF = -1;
      seen = F;
    } else {
      if (bangF < 0 && !still && F - seen > 96) light();
      const e = F - bangF;
      if (bangF >= 0 && e === 21)
        for (let i = 0; i < 3; i++)
          extra.push({
            x: (i - 1) * 1.5 + Math.random() - 0.5,
            z: 1.5 + Math.random(),
            c: [C.orange, C.ivory, C.black][i],
            s: 1,
            id: 80 + i,
            at: F + i * 3,
          });
      while (extra.length > 7) extra.shift();
    }
  };

  if (pinned) {
    pos = clamp(+Q.get('u') || 0, 0, LAST);
    for (const e of document.querySelectorAll('.film, .copy')) e.style.transition = 'none';
    F = 20;
  }
  const show = () => {
    fit();
    draw();
    tell();
  };
  fit();
  if (still) {
    F = 40;
    aim = pos = pinned ? pos : Math.round(where(scrollY));
  }
  draw();
  tell();
  root.classList.add('lit');
  const again = () => {
    const c = fit();
    if (c || still || pinned) draw();
  };
  addEventListener('resize', again);
  document.fonts?.ready.then(measure);
  const listen = () => {
    addEventListener(
      'pointermove',
      (e) => {
        ptr = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
        ptrAt = F;
        if (e.pointerType === 'mouse' && !e.buttons) {
          const free = !e.target.closest?.('a,button');
          canvas.parentNode.style.cursor = '';
          root.classList.toggle('clayey', free && !!pick(e.clientX, e.clientY)?.best);
        }
      },
      { passive: true },
    );
    let down = null;
    addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest?.('a,button,input,p,li,h2')) return;
      down = [e.clientX, e.clientY, scrollY];
      ptr = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
      ptrAt = F;
      if (e.pointerType === 'mouse') {
        press(e.clientX, e.clientY);
        down = null;
        e.preventDefault();
      }
    });
    addEventListener('pointerup', (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 12) press(e.clientX, e.clientY);
      down = null;
    });
  };
  document.querySelector('.fuse')?.addEventListener('click', () => {
    light();
    if (still) {
      bangF = F - 30;
      draw();
    }
  });
  const so = document.querySelector('.sound');
  so?.addEventListener('click', () => {
    ac ||= new AudioContext();
    ac.resume();
    loud = !loud;
    so.textContent = loud ? 'Sound off' : 'Sound on';
    squelch();
  });
  window.world = {
    get draws() {
      return list.length;
    },
    light,
    press,
    after: (k) => {
      after = k;
      bangF = F - 40;
    },
    run: (n) => {
      for (let i = 0, c = 0; i < n; i++) {
        c += 0.05 * FPS;
        while (c >= 1) {
          step();
          c--;
        }
      }
      draw();
      tell();
    },
  };
  window.photograph = (u, warm = 0) => {
    pos = clamp(u, 0, LAST);
    if (!band) scrollTo(0, place(pos));
    F = 20 + Math.round(pos) * 7;
    arrive = F;
    hits.clear();
    dents.length = extra.length = 0;
    bangF = -1;
    for (let i = 0; i < warm * 0.6; i++) step();
    show();
  };
  if (pinned) {
    scrollTo(0, place(pos));
    requestAnimationFrame(() => {
      window.photograph(pos, 20);
      document.title += ' ready';
    });
    return;
  }
  if (still) {
    let q = 0;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(q);
        q = requestAnimationFrame(() => {
          const n = Math.round(where(scrollY));
          if (n !== pos) {
            pos = n;
            arrive = F - 20;
            draw();
            tell();
          }
        });
      },
      { passive: true },
    );
    if (Q.has('still')) document.title += ' ready';
    return;
  }
  listen();
  let last = 0,
    owed = 0,
    slow = 0,
    fine = 0,
    after0 = false,
    on = true;
  new IntersectionObserver((e) => {
    on = e.at(-1).isIntersecting;
  }).observe(canvas);
  const loop = (now) => {
    requestAnimationFrame(loop);
    const gap = Math.max(0, now - last);
    last = now;
    if (document.hidden || !on || gap > 1500) {
      owed = 0;
      after0 = false;
      return;
    }
    if (after0) {
      after0 = false;
      if (gap > 62) {
        slow++;
        fine = 0;
      } else {
        fine++;
        slow = Math.max(0, slow - 0.34);
      }
      if (slow > 3 && scale > 0.4) {
        scale = Math.max(0.4, scale * 0.82);
        slow = 0;
        fit();
      }
    }
    owed += Math.min(gap, 200) / 1000;
    if (owed < 1 / FPS - 0.004) return;
    owed = Math.min(owed - 1 / FPS, 0.05);
    step();
    draw();
    tell();
    after0 = true;
  };
  requestAnimationFrame(loop);
}
const fail = (e) => {
    console.info(
      'The film could not start, so the page is showing its paper version.',
      String(e).slice(0, 1500),
    );
    root.classList.remove('js', 'lit');
    root.classList.add('flat');
  },
  go = () => {
    if (!innerWidth || !innerHeight || !canvas.clientHeight)
      return addEventListener('resize', go, { once: true });
    try {
      begin();
    } catch (e) {
      fail(e);
    }
  };
go();
