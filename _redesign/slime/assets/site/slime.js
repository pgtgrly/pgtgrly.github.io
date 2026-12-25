// The dish and the page are the same surface: links are food, words are ground it will not cross, and scrolling moves the plate under the lens.
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { write } from './kit/strokes.js';
import { mould } from './mould.js';
import { dish } from './dish.js';
import { trek } from './trek.js';
import { before, after } from './words.js';
const Q = new URLSearchParams(location.search),
  root = document.documentElement,
  canvas = document.querySelector('canvas.dish'),
  band = canvas.dataset.dish === 'band',
  pinned = Q.has('u'),
  still = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches,
  NEVER = 1e9,
  MARGIN = 48;

function begin() {
  // the game's two words: how many letters are there from the start, and which one comes first after the bang
  const early = before.length,
    next = Math.min(early, after.length - 1);
  const small = Math.min(innerWidth, innerHeight) < 500,
    gpu = dish(canvas, { small, band, full: pinned || still }),
    S = gpu.soft ? (small ? 1.3 : 1.7) : small ? 1.1 : 1.25,
    hint = new Float32Array(8 * 9000),
    R = rng(5);
  let walk = null,
    W = 0,
    H = 0,
    PH = 0,
    g = 25,
    net = null,
    letters = [],
    holes = [],
    boxes = [],
    oats = [],
    salt = [],
    given = [],
    cuts = [],
    t = 0,
    top = 0,
    O = [0, 0],
    span = [1, 1],
    scale = gpu.soft && !pinned && !still ? 0.5 : 1,
    dpr = 1,
    owed = 0,
    beatIn = 0,
    rival = 0,
    ptr = null,
    dust = [],
    bomb = null,
    fizz = null,
    cat = null,
    tool = 'oat',
    hot = null,
    lightAt = [0, 0],
    dirty = true;
  // so many agents to each texel of body, whatever the screen and however small it still is
  const DENSE = 1.9;
  let body = 0,
    cap = 1;
  const born = performance.now(),
    plates = [...document.querySelectorAll('.plate')];
  const scroll = () => (band ? 0 : scrollY),
    tight = (el) => {
      const r = document.createRange();
      r.selectNodeContents(el);
      return r.getBoundingClientRect();
    };

  // one crumb at the top of each letter and one at the foot
  const tips = (w) =>
    holes
      .filter((o) => o.word === w.text)
      .flatMap((o) => [
        [...o.head, o.n],
        [...o.foot, o.n],
      ]);
  // the first spores: one on every other letter
  const spores = () => {
    for (const o of holes)
      if (o.word !== after && (o.n % 2 === 0 || o.n === 5)) net.sow(...(o.n % 4 ? o.foot : o.head));
  };
  const perch = () => [
    fizz.x,
    fizz.y - (cat.more ? cat.r.h * 0.5 + fizz.r * 0.95 : 0),
    fizz.r * (cat.more ? 0.72 : 1.02),
  ];
  const solid = () =>
    (bomb ? [[bomb.x, bomb.y, bomb.r * 0.98]] : []).concat(
      fizz ? [perch()] : [],
      salt.map((s) => [s.x, s.y, s.r]),
    );
  // turn the page into ground, food and letters
  const lay = () => {
    const y0 = scroll(),
      at = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top + (band ? 0 : y0), w: r.width, h: r.height };
      };
    bomb = fizz = null;
    letters = [];
    holes = [];
    boxes = [];
    oats = [];
    given = [];
    salt = [];
    cuts = [];
    g = clamp(W / 56, 15, 26);
    PH = band
      ? H
      : Math.ceil(document.querySelector('.studio').getBoundingClientRect().bottom + y0 + H * 1.3);
    net = mould(W, PH, g, 11);
    gpu.flows = 0;
    const word = (text, r, only) => {
      const w = write([text], { height: 1, gap: r.w < 420 ? 0.24 : 0.36 }),
        line = Math.min(r.h * 0.105, r.w * 0.034),
        sx = (r.w - line * 2) / w.box.w,
        sy = Math.min(r.h - line * 2, sx * (r.w < 420 ? 2.05 : 1.22));
      w.strokes.forEach((s, i) => {
        const q = s.map((p) => [r.x + r.w / 2 + p[0] * sx, r.y + r.h / 2 - p[1] * sy]);
        for (let j = 1; j < q.length; j++)
          letters.push({ a: q[j - 1], b: q[j], w: line, n: w.of[i], word: text, seen: NEVER, only });
      });
      const near = letters.filter((l) => l.word === text);
      for (const l of w.letters) {
        const n = w.letters.indexOf(l),
          L = near.filter((q) => q.n === n),
          o = {
            word: text,
            n,
            from: null,
            x0: r.x + r.w / 2 + (l.x - l.w / 2) * sx - line * 1.2,
            x1: r.x + r.w / 2 + (l.x + l.w / 2) * sx + line * 1.2,
            y0: r.y + r.h / 2 - sy / 2 - line,
            y1: r.y + r.h / 2 + sy / 2 + line,
            L,
            line,
          };
        holes.push(o);
        L.forEach((q) => {
          q.home = o;
        });
        const P = L.flatMap((q) => [q.a, q.b]);
        o.head = P.reduce((a, b) => (b[1] < a[1] - 2 ? b : a));
        o.foot = P.reduce((a, b) => (b[1] > a[1] + 2 ? b : a));
      }
      return {
        text,
        sx,
        sy,
        line,
        at: w.letters.map((l) => [r.x + r.w / 2 + l.x * sx, r.y + r.h / 2 - l.y * sy, l.w * sx]),
      };
    };
    const root1 = (w, only) => {
      for (const e of tips(w))
        if (only === undefined || only(e[2]))
          net.feed({ x: e[0], y: e[1], far: 260, kin: 0, letter: true, weight: 0.4 });
    };
    if (band) {
      for (const el of document.querySelectorAll('header a, nav a')) {
        const r = tight(el);
        if (r.width && r.top < H) boxes.push([r.left - 12, r.top - 8, r.right + 12, r.bottom + 8]);
      }
      net.block(boxes, []);
      const text = canvas.dataset.word,
        nav = 70;
      if (text) {
        const w = Math.min(W * 0.8, H * 1.9, 900),
          h = Math.min(H * 0.56, w * 0.42),
          r = word(text, { x: (W - w) / 2, y: nav + (H * 0.92 - nav - h) / 2, w, h });
        root1(r);
        hollow();
        spores();
      }
      for (let i = 0; i < (text ? 5 : 9); i++) {
        const f = {
          x: W * (0.06 + (0.88 * (i + 0.5)) / (text ? 5 : 9)),
          y: text ? (i % 2 ? H * 0.9 : nav) : nav + (H * 0.84 - nav) * (0.15 + 0.7 * R()),
          r: 15,
          seed: R(),
          far: 330,
          kin: 0,
        };
        if (net.feed(f)) oats.push(f);
      }
      net.sow(W * 0.5, H * 0.6);
      return;
    }
    for (const el of document.querySelectorAll('.front .plate p, .front .plate h2, .front .plate h3')) {
      if (!el.offsetParent) continue;
      const parts = [...el.childNodes].some((n) => n.nodeType === 1) ? [el, ...el.children] : [el];
      for (const q of parts) {
        if (q === el && el.querySelector('.oat')) continue;
        const r = tight(q);
        if (r.width) boxes.push([r.left - 12, r.top + y0 - 7, r.right + 12, r.bottom + y0 + 7]);
      }
    }
    for (const el of document.querySelectorAll('.first .top a')) {
      const r = tight(el);
      boxes.push([r.left - 7, r.top + y0 - 5, r.right + 7, r.bottom + y0 + 5]);
    }
    for (const a of boxes.slice())
      for (const b of boxes.slice()) {
        const gap = b[1] - a[3];
        if (gap > -12 && gap < 26 && a[0] < b[2] && b[0] < a[2])
          boxes.push([Math.max(a[0], b[0]), a[3] - 16, Math.min(a[2], b[2]), b[1] + 16]);
      }
    net.block(boxes, []);
    document.querySelectorAll('.first .grown').forEach((el, i) => {
      root1(word(el.dataset.word, at(el)));
    });
    for (const el of document.querySelectorAll('.plate .oat')) {
      const r = tight(el),
        one = el.getClientRects()[0],
        big = small ? 12 : el.closest('.top') ? 13 : 17,
        f = {
          x: r.left - (small ? 21 : 27),
          y:
            r.top + y0 + Math.min(r.height, one ? parseFloat(getComputedStyle(el).lineHeight) || 26 : 26) / 2,
          r: big,
          seed: R(),
          far: el.closest('.top') ? 300 : 380,
          kin: el.classList.contains('red') ? 1 : 0,
          el,
        };
      if (net.feed(f)) {
        oats.push(f);
        el.onpointerenter = el.onfocus = () => {
          f.loved = true;
          hot = f;
        };
        el.onpointerleave = el.onblur = () => {
          f.loved = false;
          hot = null;
        };
      }
    }
    const G = document.querySelector('.grain');
    if (G) {
      const r = at(G);
      bomb = {
        x: r.x + r.w / 2,
        y: r.y + r.h / 2,
        r: r.w * 0.4,
        eaten: NEVER,
        far: 420,
        kin: 0,
        weight: 1.4,
        bad: -1,
      };
      bomb.ring = [];
      net.block(boxes, solid());
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.283 + 0.5,
          f = net.feed({
            x: bomb.x + Math.cos(a) * r.w * 0.47,
            y: bomb.y + Math.sin(a) * r.w * 0.47,
            far: 400,
            kin: 0,
            weight: 0.5,
          });
        if (f) bomb.ring.push(f);
      }
    }
    const Ce = document.querySelector('.cat');
    cat = null;
    if (Ce && after) {
      const r = at(Ce),
        w = word(after, r, (n) => n < early || cat.more),
        l = w.at,
        end = l.at(-1);
      cat = { more: false, at: NEVER, w, l, r };
      root1(w, (n) => n < early);
      fizz = { x: end[0] - end[2] * 0.1, y: r.y + r.h * 0.42, r: Math.min(r.h * 0.3, 92), hop: 0 };
    }
    // crumbs nobody sees, so that there is always a way on
    for (let y = H * 0.98, k = 0; y < PH - 40; y += Math.min(330, H * 0.42), k++)
      net.feed({
        x: W * (0.5 + 0.36 * Math.sin(k * 2.4 + 1)),
        y,
        far: Math.hypot(W * 0.52, 330),
        kin: 0,
        weight: 0.7,
      });
    hollow();
    spores();
  };

  // inside a letter's box it keeps to the strokes, so that the letters stay letters
  const off = (l, x, y) => {
      const dx = l.b[0] - l.a[0],
        dy = l.b[1] - l.a[1],
        k = clamp(((x - l.a[0]) * dx + (y - l.a[1]) * dy) / (dx * dx + dy * dy || 1));
      return Math.hypot(x - l.a[0] - dx * k, y - l.a[1] - dy * k);
    },
    hollow = () => {
      const words = {},
        soft = (x, y) =>
          g * (1.25 + 0.95 * Math.sin(x * 0.0115 + y * 0.004 + 1) + 0.45 * Math.sin(x * 0.031 + 2));
      for (const o of holes) {
        const w = (words[o.word] ||= { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, list: [] });
        w.x0 = Math.min(w.x0, o.x0);
        w.x1 = Math.max(w.x1, o.x1);
        w.y0 = Math.min(w.y0, o.y0);
        w.y1 = Math.max(w.y1, o.y1);
        w.list.push(o);
      }
      // a quiet band round the word, with one way in for each letter: from above, then from below
      const W2 = Object.values(words);
      net.spare((x, y) => {
        const c = soft(x, y),
          d = soft(y * 1.3, x);
        return W2.some(
          (w) =>
            x > w.x0 - d * 0.6 &&
            x < w.x1 + d * 0.6 &&
            y > w.y0 - c &&
            y < w.y1 + c &&
            !w.list.some(
              (o) =>
                o.L.some((l) => off(l, x, y) < Math.max(o.line * 1.2, g * 1.0)) ||
                (o.n % 2
                  ? Math.abs(x - o.foot[0]) < g * 0.75 && y > o.foot[1]
                  : Math.abs(x - o.head[0]) < g * 0.75 && y < o.head[1]),
            ),
        );
      });
    };
  // what the bomb does to it: the body forgets how to wander, sets into a honeycomb, and lays small bombs in the cells
  const comb = () => {
    if (!bomb || bomb.comb) return bomb?.comb;
    const a = small ? 40 : 58,
      h = Math.sqrt(3) * a,
      r = rng(77),
      sides = [],
      cells = [],
      clear = (x, y, m) =>
        !(
          cat &&
          x > cat.r.x - 14 &&
          x < cat.r.x + cat.r.w + 14 &&
          y > cat.r.y - 14 &&
          y < cat.r.y + cat.r.h + 14
        ) &&
        !(fizz && Math.hypot(x - fizz.x, y - fizz.y + cat.r.h * 0.5 + fizz.r * 0.95) < fizz.r * 0.95) &&
        !boxes.some((b) => x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m);
    for (let j = -9; j <= 9; j++)
      for (let i = -16; i <= 16; i++) {
        const x = bomb.x + h * (i + (j & 1) / 2),
          y = bomb.y + a * 1.5 * j,
          v = (k) => [
            x + a * Math.cos(((k * 60 + 30) * Math.PI) / 180),
            y + a * Math.sin(((k * 60 + 30) * Math.PI) / 180),
          ];
        if (x < -a || x > W + a) continue;
        const d = Math.hypot(x - bomb.x, y - bomb.y);
        if (
          d > bomb.r + a * 1.5 &&
          x > a &&
          x < W - a &&
          clear(x, y, a * 0.6) &&
          Math.abs(y - bomb.y) < H * 0.52 &&
          r() < 0.75
        )
          cells.push({ x, y, d, end: 5.5 + r() * 3.5, s: r() });
        for (let k = 0; k < 3; k++) {
          const p = v(k),
            q = v(k + 1),
            m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
            e = Math.hypot(m[0] - bomb.x, m[1] - bomb.y);
          if (e < bomb.r * 1.16 || r() < 0.07 || !clear(...p, 3) || !clear(...q, 3) || !clear(...m, 3))
            continue;
          sides.push([...p, ...q, e, 0.8 + r() * 0.7]);
        }
      }
    return (bomb.comb = { sides, cells: cells.sort((a, b) => a.s - b.s).slice(0, small ? 8 : 14) });
  };
  const spell = (d) => {
    if (!bomb || bomb.bad < 0) return 0;
    const k = net.t - bomb.bad;
    return clamp((k * 420 - d) / 110) * (1 - clamp(((k - 8.5) * 420 - d) / 160));
  };
  // tell the crowd where the body is
  const lines = () => {
    let n = 0;
    const put = (a, b, c, d, w, s, k, f) => {
        if (k < 2) area += (w * 2 * Math.hypot(c - a, d - b) + 3 * w * w) * Math.min(1, s);
        if (n < 9000) hint.set([a, b, c, d, w, s, k, f], n++ * 8);
      },
      lo = top - 260,
      hi = top + H + 260,
      { x, y, wet, D, Q: q, ends, kin, cols, rows } = net;
    let sum = [1, 0],
      area = 0;
    const j0 = clamp((lo / g) | 0, 0, rows - 1),
      j1 = clamp((hi / g) | 0, 0, rows - 1);
    for (let i = j0 * cols; i < (j1 + 1) * cols; i++) {
      if (wet[i] >= NEVER) continue;
      for (let k = 0; k < 4; k++) {
        const e = i * 4 + k,
          m = ends[e];
        if (m < 0 || wet[m] >= NEVER || D[e] < 0.022) continue;
        const w =
            g *
            (0.075 + 0.3 * Math.sqrt(D[e])) *
            (0.42 + 0.58 * smooth(0.2, 1.7, net.t - Math.max(wet[i], wet[m]))),
          s =
            clamp(D[e] * 7, 0.25, 1) *
            (bomb && bomb.bad >= 0 ? 1 - 0.92 * spell(Math.hypot(x[i] - bomb.x, y[i] - bomb.y)) : 1);
        if (s < 0.06) continue;
        put(x[i], y[i], x[m], y[m], w, s, kin[i], clamp(q[e] * 2.2, -1, 1) || 0.001);
        sum[kin[i]] += w * s;
      }
    }
    gpu.flows = n;
    for (let i = j0 * cols; i < (j1 + 1) * cols; i++) {
      const age = net.t - wet[i];
      if (age >= 0 && age < 0.8) {
        const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        if (r < 0.34) continue;
        const s = 0.66 * (1 - age / 0.8) * (0.45 + 0.55 * r);
        put(x[i], y[i], x[i], y[i], g * (0.3 + 0.42 * r), s, kin[i], 0);
        sum[kin[i]] += g * s;
      }
    }
    for (const l of letters) {
      const X = (l.a[0] + l.b[0]) / 2,
        Y = (l.a[1] + l.b[1]) / 2;
      if (Y < lo || Y > hi || (l.only && !l.only(l.n))) {
        l.seen = NEVER;
        continue;
      }
      const from = l.home.from;
      if (!from) continue;
      l.seen = from.t + Math.hypot(X - from.x, Y - from.y) / 300;
      const k = smooth(0, 0.9, net.t - Math.max(l.seen, l.hurt || 0));
      if (k <= 0) continue;
      put(
        ...l.a,
        ...l.b,
        l.w * (0.35 + 0.65 * k) * (1 + 0.1 * Math.sin(net.t * 0.8 + X * 0.02 + Y * 0.013)),
        0.55 + 0.45 * k,
        0,
        0,
      );
      sum[0] += l.w * 1.2;
    }
    if (bomb && bomb.bad >= 0 && net.t - bomb.bad < 14)
      for (const c of comb().sides) {
        const q = spell(c[4]);
        if (q > 0.02 && c[1] > lo && c[1] < hi) {
          put(c[0], c[1], c[2], c[3], (small ? 4.2 : 5.6) * c[5] * (0.4 + 0.6 * q), q, 0, 0);
          sum[0] += 6;
        }
      }
    const ring = (o, r, w) => {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * 6.2832,
          b = ((i + 1) / 26) * 6.2832;
        put(
          o.x + Math.cos(a) * r,
          o.y + Math.sin(a) * r,
          o.x + Math.cos(b) * r,
          o.y + Math.sin(b) * r,
          w,
          0.95,
          o.kin || 0,
          0,
        );
      }
    };
    for (const f of oats.concat(given))
      if (f.eaten < NEVER && f.y > lo && f.y < hi) {
        const k = smooth(0, 1.2, net.t - f.eaten) * (f.loved ? 1.25 : 1);
        ring(f, f.r * 0.92, f.r * 0.3 * k);
        if (f.loved) ring(f, f.r * 1.4, f.r * 0.3);
      }
    if (bomb && bomb.eaten < NEVER)
      ring(bomb, bomb.r * 1.05, bomb.r * 0.1 * smooth(0, 1.6, net.t - bomb.eaten));
    for (const h of holes)
      if (h.y1 > lo && h.y0 < hi) {
        const m = small ? g * 0.8 : g * 0.15;
        put(h.x0 - h.line * 0.6, h.y0 - m, h.x1 + h.line * 0.6, h.y1 + m, 5, small ? 1.05 : 0.56, 2, -1);
      }
    if (bomb) put(bomb.x, bomb.y, bomb.x, bomb.y, bomb.r * 0.93, 1.5, 2, 0);
    if (fizz) {
      const q = perch();
      put(q[0], q[1], q[0], q[1], q[2] * 0.8, 1.3, 2, 0);
    }
    for (const b of boxes)
      if (b[3] > lo && b[1] < hi) put(b[0] + 5, b[1] + 5, b[2] - 5, b[3] - 5, 6, 1, 2, -1);
    for (const s of salt) put(s.x, s.y, s.x, s.y, s.r * 0.95, 1.6 * clamp((s.end - net.t) / 1.5), 2, 0);
    for (const c of cuts) put(...c.l, 5, 1, 3, 0);
    rival = clamp(sum[1] / (sum[0] + sum[1]), 0, 0.75);
    dirty = true;
    body = area / S / S;
    const all = gpu.crowd[0] * gpu.crowd[1];
    gpu.share = clamp((body * DENSE) / all, 0.02, cap);
    gpu.dose = clamp(Math.pow((body * DENSE) / (all * gpu.share), 0.8), 1, 2.6);
    return n;
  };

  // it takes hold of a letter wherever it first touches one, and grows along it from there
  const touch = () => {
    const { cols, rows, wet, x, y } = net;
    for (const o of holes) {
      if (o.y1 < top - 170 || o.y0 > top + H + 170) continue;
      if (o.L[0].only && !o.L[0].only(o.n)) {
        o.from = null;
        continue;
      }
      let best = null;
      const j1 = Math.min(rows - 1, ((o.y1 + g) / g) | 0),
        i1 = Math.min(cols - 1, ((o.x1 + g) / g) | 0);
      for (let j = Math.max(0, ((o.y0 - g) / g) | 0); j <= j1; j++)
        for (let i = Math.max(0, ((o.x0 - g) / g) | 0); i <= i1; i++) {
          const n = j * cols + i;
          if (wet[n] < NEVER && !net.kin[n] && (!best || wet[n] < best.t))
            best = { x: x[n], y: y[n], t: wet[n] };
        }
      if (!best) o.from = null;
      else if (!o.from) o.from = { ...best, t: net.t };
    }
  };
  const beat = (dt, fast) => {
    const lo = top - 170,
      hi = top + H * 1.35;
    cuts = cuts.filter((c) => net.t < c.end);
    const old = salt.length;
    salt = salt.filter((s) => net.t < s.end);
    if (salt.length !== old) net.block(boxes, solid());
    alive(dt);
    net.beat(dt, lo, hi, fast ? 40 : 15);
    touch();
    if (bomb && bomb.eaten >= NEVER && bomb.ring.filter((f) => f.eaten < NEVER).length > 2)
      bomb.eaten = net.t;
    if (
      bomb &&
      bomb.eaten < NEVER &&
      bomb.bad < 0 &&
      net.t - bomb.eaten > 1.3 &&
      Math.abs(bomb.y - top - H / 2) < H * 0.6
    )
      bomb.bad = net.t;
    if (cat && bomb && bomb.bad >= 0 && bomb.bad !== cat.bang) {
      cat.bang = bomb.bad;
      const late = cat.more;
      if (late) shrink();
      cat.at =
        net.t + Math.hypot(cat.l[next][0] - bomb.x, cat.l[next][1] - bomb.y) / 420 + (late ? 2.4 : 0.7);
    }
    if (cat && !cat.more && net.t > cat.at) grow();
  };
  const grow = () => {
    cat.more = true;
    cat.when = net.t;
    net.block(boxes, solid());
    for (const e of tips(cat.w))
      if (e[2] >= early) net.feed({ x: e[0], y: e[1], far: 260, kin: 0, er: true, weight: 0.6 });
  };
  const shrink = () => {
    for (const f of net.food.filter((f) => f.er)) net.starve(f);
    cat.more = false;
    net.block(boxes, solid());
    cat.at = NEVER;
  };
  // if nothing in view is alive, a spore lands where the last place was
  let hungry = 0;
  const alive = (dt) => {
    const f = net.food
      .filter((f) => !f.kin && f.y > top + 10 && f.y < top + H - 10)
      .sort((a, b) => a.y - b.y);
    if (!f.length || f.some((f) => f.eaten < NEVER)) {
      hungry = 0;
      return;
    }
    hungry += dt;
    if (hungry < 0.5) return;
    hungry = 0;
    net.sow(f[0].x, f[0].y);
    net.sow(f[f.length >> 1].x, f[f.length >> 1].y);
  };

  /* ---- then the plate tips up, and the walk begins ---- */
  const tilt = () => (walk ? walk.dive(scroll()) : 0);

  // the tool switch gets out of the way of the words
  const bar = document.querySelector('.tools'),
    tuck = () => {
      if (!bar) return;
      if (pinned) bar.style.transition = 'none';
      const r = bar.getBoundingClientRect(),
        s = scroll();
      const k = tilt();
      bar.classList.toggle(
        'tuck',
        (k > 0.1 && k < 0.9) ||
          (walk && walk.d > walk.FOREST) ||
          (k <= 0.1 &&
            boxes.some((b) => b[2] > r.left && b[0] < r.right && b[3] - s > r.top && b[1] - s < r.bottom)),
      );
    };
  const pending = [0, 0],
    move = () => {
      const s = scroll();
      top = s;
      const nx = -MARGIN,
        ny = Math.round((s - MARGIN) / S) * S,
        dy = (ny - O[1]) / S;
      if (Math.abs(dy) > 0.01) {
        O = [nx, ny];
        pending[1] += Math.round(dy);
        dirty = true;
        return Math.abs(dy) > gpu.N[1] * 0.45;
      }
      return false;
    };
  const crawl = (n) => {
    if (dirty) {
      gpu.hints(O, span);
      dirty = false;
    }
    const h = hex();
    for (let i = 0; i < n; i++) {
      gpu.crawl({
        shift: i ? [0, 0] : pending.slice(),
        rival,
        hex: [(h[0] - O[0]) / S, (h[1] - O[1]) / S, h[2] / S, h[3] / S],
        px: 1,
      });
      pending[0] = pending[1] = 0;
    }
  };
  const hex = () => {
      if (!bomb || bomb.bad < 0) return [0, 0, 0, 0];
      const k = net.t - bomb.bad;
      if (k > 14) return [0, 0, 0, 0];
      return [bomb.x, bomb.y, 20 + k * 420, k > 8.5 ? (k - 8.5) * 420 : 0];
    },
    zap = () => {
      if (!bomb || bomb.bad < 0) return [0, 0, 0, 0];
      const k = net.t - bomb.bad;
      return k < 3 ? [bomb.x, bomb.y, k * 420 + 20, clamp(1.1 - k * 0.4)] : [0, 0, 0, 0];
    };

  const show = (dt) => {
    const s = scroll(),
      k = tilt(),
      a = smooth(0, 1, k) * 1.5,
      f = H * 1.35,
      D = mix(f, H * 0.62, k),
      cx = W / 2,
      ty = s + H / 2 + k * H * 0.16,
      cam = { c: Math.cos(a), s: Math.sin(a), f };
    cam.eye = [cx + (still ? 0 : Math.sin(t * 0.13) * 10 * k), ty + Math.sin(a) * D, Math.cos(a) * D];
    const aim =
      ptr && t - ptr.t < 6
        ? [ptr.x, s + ptr.y]
        : [cx + W * 0.3 * Math.cos(t * 0.21 - 2.2), s + H * (0.36 + 0.26 * Math.sin(t * 0.27 - 0.6))];
    const q = dt ? 1 - Math.exp(-dt * 5) : 1;
    lightAt = [mix(lightAt[0], aim[0], q), mix(lightAt[1] - s, aim[1] - s, q) + s];
    const bits = [],
      lo = s - 60,
      hi = s + H + 60;
    for (const o of oats.concat(given))
      if (o.y > lo && o.y < hi) {
        const e = net.t - o.eaten,
          d = o.born === undefined ? 1 : smooth(0, 0.25, t - o.born),
          sz = o.r * (1.5 - 0.5 * d) * (o.loved ? 1.12 : 1) * (o.gone ? clamp(1 - (t - o.gone)) : 1);
        bits.push(o.x, o.y, sz, o.seed * 6.28, 0, o.seed * 9, o.eaten < NEVER ? smooth(0, 3, e) : 0, 0);
      }
    for (const o of salt) bits.push(o.x, o.y, o.r, 0, 1, o.seed * 9, clamp((o.end - net.t) / 4), 0);
    if (bomb && bomb.y > s - 300 && bomb.y < s + H + 300) {
      const b = bomb.bad < 0 ? -1 : net.t - bomb.bad,
        lit =
          bomb.eaten < NEVER
            ? smooth(0, 0.8, net.t - bomb.eaten) * (b > 0.4 ? smooth(9, 7, b) || 0.0 : 1)
            : 0,
        sw = b >= 0 && b < 0.9 ? 1 + 0.13 * Math.sin(b * 11) * (1 - b / 0.9) : 1;
      bits.push(
        bomb.x,
        bomb.y,
        bomb.r * sw,
        still ? 0 : 0.03 * Math.sin(t * 0.6),
        2,
        1,
        b < 0 ? lit : clamp(1 - Math.abs(b) * 0.16),
        bomb.eaten < NEVER ? smooth(0, 5, net.t - bomb.eaten) : 0,
      );
    }
    if (bomb && bomb.bad >= 0 && net.t - bomb.bad < 11) {
      const k = net.t - bomb.bad;
      for (const c of comb().cells) {
        const e = k - c.d / 420 - 0.5;
        if (e < 0 || k > c.end) continue;
        const z =
          smooth(0, 0.45, e) *
          (1 + 0.18 * Math.sin(Math.min(e * 9, 9.42)) * Math.exp(-e * 2)) *
          (k > c.end - 0.35 ? 1 + (k - c.end + 0.35) * 0.9 : 1);
        bits.push(c.x, c.y, (small ? 17 : 25) * z, (c.s - 0.5) * 0.8, 2, c.s * 9, k > c.end - 1.6 ? 1 : 0, 0);
      }
    }
    if (fizz && fizz.y > s - 200 && fizz.y < s + H + 200) {
      const e = cat.more ? net.t - cat.when : -1,
        up = cat.more ? smooth(0, 0.8, e) : 0;
      bits.push(
        fizz.x + up * 0,
        fizz.y - up * (cat.r.h * 0.5 + fizz.r * 0.95) - (still ? 0 : Math.abs(Math.sin(t * 2)) * 4),
        fizz.r * mix(1, 0.62, up),
        still ? 0 : 0.06 * Math.sin(t * 2.1),
        3,
        1,
        cat.more && e < 1 ? 1 : 0.25,
        0,
      );
    }
    const P = [];
    for (const d of dust) P.push(d.x, d.y, d.z, d.s, ...d.c, d.a);
    const w0 =
      (band || pinned || still ? 1 : smooth(0, 700, performance.now() - born)) *
      (1 - 0.25 * smooth(0.3, 0.62, k));
    gpu.show({
      O,
      S: span,
      time: still ? 2 : t,
      light: [lightAt[0], lightAt[1], mix(H * 0.42, H * 0.7, k)],
      cam,
      center: [cx, s + H / 2 - (band ? 0 : 0)],
      radius: band ? 1e5 : Math.max(Math.hypot(W, H) * 0.5 - Math.min(W, H) * 0.055, W * 0.515),
      bright: 1,
      wake: w0,
      bits,
      dust: P,
      hex: hex(),
      zap: zap(),
      screen: [W, H],
      dpr,
    });
  };

  const fit = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return false;
    const max = Math.min(devicePixelRatio || 1, small ? 2 : 1.75),
      cap = Math.sqrt(3.2e6 / (w * h * max * max));
    dpr = max * Math.min(1, cap) * (pinned || still ? 1 : scale);
    const re = w !== W || Math.abs(h - H) > 130 || !net;
    W = w;
    if (re || !small) H = h;
    const nx = Math.ceil((W + MARGIN * 2) / S / 4) * 4,
      ny = Math.ceil((H + MARGIN * 2) / S / 4) * 4;
    span = [nx * S, ny * S];
    gpu.size(nx, ny, Math.round(W * dpr), Math.round(H * dpr));
    if (re) {
      O = [-MARGIN, NEVER];
      lay();
    }
    walk?.size(W, H, Math.round(W * dpr), Math.round(H * dpr));
    move();
    pending[1] = 0;
    return re;
  };
  const settle = (beats = 90) => {
    net.food.forEach((f) => 0);
    for (let i = 0; i < beats; i++) beat(0.1, true);
    gpu.hints(O, span, hint, lines());
  };

  /* ---- hands ---- */
  const spot = (e) => [e.clientX, e.clientY + scroll()],
    busy = (x, y, r) => boxes.some((b) => x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r);
  const give = (x, y) => {
    if (tilt() > 0.6) {
      walk.give(x, y - scroll(), tool);
      return;
    }
    if (bomb && Math.hypot(x - bomb.x, y - bomb.y) < bomb.r) {
      if (bomb.eaten < NEVER) bomb.bad = net.t;
      return;
    }
    if (
      (fizz && Math.hypot(x - fizz.x, y - fizz.y) < fizz.r * 1.6) ||
      (cat && cat.more && y > cat.r.y - 90 && y < cat.r.y && Math.abs(x - fizz.x) < 70)
    ) {
      cat.more ? shrink() : grow();
      return;
    }
    if (tool === 'salt') {
      const s = { x, y, r: small ? 34 : 46, seed: Math.random(), end: net.t + 13 };
      salt.push({ ...s, 0: x, 1: y, 2: s.r });
      if (salt.length > 5) salt.shift();
      net.block(boxes, solid());
      return;
    }
    if (busy(x, y, 6)) return;
    const f = { x, y, r: small ? 13 : 17, seed: Math.random(), far: 460, kin: 0, born: t, loud: true };
    if (net.feed(f)) {
      given.push(f);
      if (given.length > 12) net.starve(given.shift());
    }
  };
  const slash = (ax, ay, bx, by) => {
    if (tilt() > 0.6) {
      const s = scroll();
      walk.slash(ax, ay - s, bx, by - s);
      return;
    }
    cuts.push({ l: [ax, ay, bx, by], end: net.t + 0.7 });
    const hit = net.cut(ax, ay, bx, by);
    for (const l of letters) {
      const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]),
        A = [ax, ay],
        B = [bx, by];
      if (side(A, B, l.a) * side(A, B, l.b) < 0 && side(l.a, l.b, A) * side(l.a, l.b, B) < 0) {
        l.hurt = net.t + 0.6;
        hit.push([(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2]);
      }
    }
    for (const h of hit.slice(0, 8))
      for (let i = 0; i < 7; i++)
        dust.push({
          x: h[0],
          y: h[1],
          z: 4,
          vx: (Math.random() - 0.5) * 120,
          vy: (Math.random() - 0.5) * 120,
          vz: 30 + Math.random() * 40,
          s: 3 + Math.random() * 5,
          a: 0,
          life: 0.5 + Math.random() * 0.5,
          c: [1, 0.72, 0.1],
          drip: true,
        });
  };
  const listen = () => {
    let from = null,
      cutting = false;
    addEventListener(
      'pointermove',
      (e) => {
        ptr = { x: e.clientX, y: e.clientY, t };
        walk?.point(e.clientX, e.clientY);
        if (!from) return;
        const p = spot(e),
          d = Math.hypot(p[0] - from[0], p[1] - from[1]);
        if (
          d > 16 &&
          (e.pointerType === 'mouse' || Math.abs(p[0] - from[0]) > Math.abs(p[1] - from[1]) * 1.4 || cutting)
        ) {
          cutting = true;
          slash(...from, ...p);
          from = p;
        }
      },
      { passive: true },
    );
    addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest?.('a,button,p,h2')) return;
      from = spot(e);
      cutting = false;
      ptr = { x: e.clientX, y: e.clientY, t };
      if (e.pointerType === 'mouse') e.preventDefault();
    });
    addEventListener('pointerup', (e) => {
      if (from && !cutting) {
        const p = spot(e);
        if (Math.hypot(p[0] - from[0], p[1] - from[1]) < 14) give(...p);
      }
      from = null;
    });
    addEventListener('pointercancel', () => {
      from = null;
    });
    document.querySelectorAll('[data-tool]').forEach((b) =>
      b.addEventListener('click', () => {
        tool = b.dataset.tool;
        document.querySelectorAll('[data-tool]').forEach((o) => o.setAttribute('aria-pressed', o === b));
      }),
    );
    document.querySelector('.again')?.addEventListener('click', () => {
      bomb.eaten = Math.min(bomb.eaten, net.t);
      bomb.bad = net.t;
    });
  };

  const pop = () => {
    if (!bomb || bomb.bad < 0) return;
    const k = net.t - bomb.bad;
    if (k > 14) return;
    for (const c of comb().cells) {
      if (k < c.end) c.out = false;
      else if (!c.out) {
        c.out = true;
        if (k - c.end < 0.6)
          for (let i = 0; i < 14; i++)
            dust.push({
              x: c.x,
              y: c.y,
              z: 4,
              vx: (Math.random() - 0.5) * 210,
              vy: (Math.random() - 0.5) * 210,
              vz: 40 + Math.random() * 70,
              s: 2.5 + Math.random() * 5,
              a: 0,
              life: 0.5 + Math.random() * 0.6,
              c: i % 3 ? [1, 0.36, 0.08] : [0.96, 0.92, 0.82],
              drip: true,
            });
      }
    }
  };
  const tick = (dt) => {
    t += dt;
    pop();
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i];
      d.life -= dt;
      if (d.life < 0 || d.z < 0) {
        dust.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      const q = Math.exp(-dt * 1.6);
      d.vx *= q;
      d.vy *= q;
      d.vz = d.drip ? d.vz - 160 * dt : d.vz * Math.exp(-dt * 0.5);
      if (!d.drip) {
        d.vx += Math.sin(t * 1.3 + d.z * 0.03) * 14 * dt;
        d.vy += Math.cos(t + d.x * 0.02) * 9 * dt;
      }
      d.a = Math.min(d.a + dt * 3, clamp(d.life * 0.8) * 0.85);
    }
  };
  const go = (dt, steps, real = dt) => {
    const jump = move();
    beatIn -= real;
    if (jump) for (let i = 0; i < 26; i++) beat(0.1, true);
    if (jump || beatIn <= 0) {
      do {
        beatIn += 0.075;
        beat(0.075);
      } while (beatIn <= 0);
      tuck();
      gpu.hints(O, span, hint, lines());
      dirty = false;
    }
    if (jump) {
      pending[0] = 1e5;
      pending[1] = 0;
      steps = Math.max(steps, 3);
    }
    crawl(steps);
  };

  // the page has to be in its final shape before it is measured
  root.classList.add('lit');
  fit();
  if (still || pinned) settle(70);
  else {
    for (let i = 0; i < 10; i++) beat(0.08, true);
    gpu.hints(O, span, hint, lines());
  }
  const again = () => {
    const re = fit();
    if (re) {
      settle(still || pinned ? 70 : 45);
      pending[0] = 1e5;
      gpu.flood();
    }
    gpu.hints(O, span, hint, lines());
    if (still || pinned) {
      crawl(60);
      if (walk && walk.over(scroll()) > 0) walk.settle(scroll(), 60);
      both(0);
    }
  };
  let rz = 0;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(again, 120);
  });
  // the second half is built once the first is on the screen
  const set_out = () => {
      if (walk || band) return;
      const w = trek(gpu.gl, { small, soft: gpu.soft, still, pinned });
      w.size(W, H, Math.round(W * dpr), Math.round(H * dpr));
      walk = w;
    },
    both = (dt) => {
      const s = scroll(),
        v = walk ? walk.over(s) : 0;
      if (v < 1) show(dt);
      if (walk && walk.dive(s) > 0) walk.show(s, v, dpr, dt);
    };
  window.world = {
    give,
    slash,
    set tool(v) {
      tool = v;
    },
    get net() {
      return net;
    },
    get walk() {
      return walk;
    },
    get tris() {
      return walk?.view.tris;
    },
    get bomb() {
      return bomb;
    },
    get body() {
      return [body, gpu.share, gpu.crowd, gpu.N];
    },
    run: (n) => {
      const v = walk ? walk.over(scroll()) : 0;
      for (let i = 0; i < n; i++) {
        tick(0.05);
        if (v < 1) go(0.05, gpu.soft ? 2 : 3);
        if (v > 0) walk.tick(scroll(), 0.05);
      }
      both(0.05);
    },
    beats: (n) => settle(n),
    grow,
  };
  window.photograph = (u, warm = 0) => {
    const at = (e) => e.getBoundingClientRect().top + scrollY;
    dust = [];
    set_out();
    const S = [0, at(plates[1]), ...walk.stops()],
      i = Math.min(Math.floor(u), S.length - 1),
      y =
        i + 1 < S.length
          ? mix(S[i], Math.min(S[i + 1], document.documentElement.scrollHeight - H), u - i)
          : S[i];
    scrollTo(0, y);
    const v = walk.over(scroll());
    if (v < 1) {
      move();
      pending[1] = 0;
      settle(110);
      gpu.flood();
      crawl(110 + warm * 2);
      for (let k = 0; k < 6; k++) {
        beat(0.075);
        gpu.hints(O, span, hint, lines());
        crawl(8);
      }
      if (bomb && Math.abs(u - 1) < 0.3) {
        bomb.eaten = Math.min(bomb.eaten, net.t - 9);
        if (cat && !cat.more) {
          grow();
          settle(40);
        }
        bomb.bad = net.t - 3.6;
        if (cat) cat.bang = bomb.bad;
        for (let k = 0; k < 9; k++) {
          beat(0.075);
          gpu.hints(O, span, hint, lines());
          crawl(16);
        }
      }
    }
    if (v > 0) {
      walk.settle(scroll(), 90);
      for (let k = 0; k < Math.min(30, 4 + warm / 2); k++) walk.tick(scroll(), 0.06);
      if (walk.d > walk.END - 60) for (let k = 0; k < 45; k++) walk.drift(0.06);
    }
    t += 3;
    tuck();
    for (let k = 0; k < 30 && dust.length; k++) tick(0.06);
    both(0);
    return walk.view.tris;
  };
  if (pinned) {
    canvas.style.transition = 'none';
    lay();
    requestAnimationFrame(() => {
      try {
        console.log('tris', window.photograph(+Q.get('u') || 0, +(Q.get('warm') || 20)));
      } catch (e) {
        fail(e);
      }
      document.title += ' ready';
    });
    return;
  }
  if (still) {
    gpu.flood();
    crawl(130);
    show(0);
    if (!band) set_out();
    let q = 0;
    const redo = () => {
      const v = walk ? walk.over(scroll()) : 0;
      if (v < 1) {
        const j = move();
        settle(24);
        if (j) {
          gpu.flood();
          pending[1] = 0;
        }
        crawl(j ? 60 : 14);
      }
      if (v > 0) walk.settle(scroll(), 40);
      both(0);
    };
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(q);
        q = requestAnimationFrame(redo);
      },
      { passive: true },
    );
    listen();
    addEventListener('click', redo);
    if (scroll()) redo();
    if (Q.has('still')) document.title += ' ready';
    return;
  }
  go(0.016, 1);
  show(0);
  listen();
  if (!band) {
    if (scroll() > H) set_out();
    else setTimeout(set_out, 900);
  }
  document.fonts?.ready.then(() => {
    if (!band) {
      lay();
      walk?.size(W, H, Math.round(W * dpr), Math.round(H * dpr));
    }
  });
  let last = 0,
    slow = 0,
    on = true;
  new IntersectionObserver((e) => {
    on = e.at(-1).isIntersecting;
  }).observe(canvas);
  const loop = (now) => {
    requestAnimationFrame(loop);
    const gap = Math.max(0, now - last);
    if (document.hidden || !on || gap > 1500) {
      last = now;
      return;
    }
    if (band && gap < 30) return;
    last = now;
    const dt = Math.min(gap / 1000, 0.05);
    if (gap > (band ? 45 : 27)) slow++;
    else slow = Math.max(0, slow - 0.5);
    if (slow > 14) {
      slow = 0;
      if (scale > 0.55) {
        scale *= 0.8;
        fit();
      } else {
        if (cap > 0.4) cap *= 0.75;
        if (walk) walk.lite = true;
      }
    }
    tick(dt);
    const v = walk ? walk.over(scroll()) : 0;
    if (!walk && scroll() > H * 0.4) set_out();
    if (walk && v <= 0) {
      if (scroll() < H * 0.3) walk.again();
      if (scroll() < walk.from) walk.warm();
    }
    if (v > 0) walk.tick(scroll(), dt, Math.min(gap / 1000, 0.4));
    if (v >= 1) {
      tuck();
      both(dt);
      return;
    }
    owed = Math.min(owed + dt * 60, 2.6);
    let n = Math.floor(owed);
    if (!n && pending[1] === 0 && scroll() !== top) n = 1;
    owed = Math.max(0, owed - n);
    go(dt, gpu.soft ? Math.min(n, 1) : n, Math.min(gap / 1000, 0.4));
    both(dt);
  };
  requestAnimationFrame(loop);
}
const fail = (e) => {
    console.info('The dish could not start, so the page is showing it empty.', String(e).slice(0, 1500));
    root.classList.remove('js', 'lit');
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
