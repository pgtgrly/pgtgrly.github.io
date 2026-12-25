// One wall, six places to stand. This file lays the pages out on the grid, turns the cards, slides the modules in and out, and walks the camera round.
import { clamp, mix, smooth, rng, noise } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { board, C, face, solid, dot } from './board.js';
import { HIGH, etch } from './art.js';
import { hall } from './hall.js';
import { tiger, penguin, train, sea } from './film.js';
import { noises } from './sound.js';
import { pose, flat, look, ray, along } from './eye.js';
import facts from './words.js';

const root = document.documentElement,
  qs = new URLSearchParams(location.search),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  still = qs.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches,
  cv = document.querySelector('canvas.wall'),
  band = cv?.dataset.wall === 'band',
  PI = Math.PI;
let pinned = qs.has('u') ? +qs.get('u') : null;
const CHARS = ' !"#%&\'()*+,-./0123456789:;?@ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzéŕ’“”…•→ü',
  code = new Map([...CHARS].map((c, i) => [c, i])),
  NAME = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k]));
const fail = (e) => {
  console.info('The board could not start, so the page is showing its words alone. ' + e.message);
  root.classList.remove('js', 'lit');
};

async function start() {
  const B = board(cv, { keep: pinned !== null || still });
  await B.ready();
  let vw,
    vh,
    W,
    H,
    N,
    MX,
    MY,
    TW,
    TH,
    cw,
    ch,
    tall,
    fronts = [],
    page = 0,
    now = null,
    time = 0,
    dprS = 1,
    place,
    stops = [],
    u = 0;
  const R = rng(11),
    secs = $('.page'),
    BACK = secs.findIndex((s) => s.dataset.page === 'back');
  // per module: how far its card has fallen and how fast; what it should show, when to start, how many cards to run through first; how far it stands out and where it is going
  let th,
    om,
    want,
    due,
    spin,
    lift,
    liftV,
    gone,
    away,
    out,
    outV,
    to,
    soft,
    kick = {};
  const id = (x, y) => x + MX + (y + MY) * TW,
    inside = (x, y) => x >= -MX && y >= -MY && x < W + MX && y < H + MY,
    every = (f) => {
      for (let y = -MY; y < H + MY; y++) for (let x = -MX; x < W + MX; x++) f(x, y, x + MX + (y + MY) * TW);
    };

  // ---- laying a page out on the grid ----
  function letters() {
    const cwp = 64,
      chp = Math.round(64 * ch),
      c = document.createElement('canvas');
    c.width = cwp * 32;
    c.height = chp * 8;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    const px = chp * 0.8;
    x.font = `700 ${px}px "Helvetica Neue", Helvetica, Inter, "Liberation Sans", Arial, sans-serif`;
    [...CHARS].forEach((l, i) => {
      const w = x.measureText(l).width,
        k = Math.min(1, (cwp * 0.92) / w, 1),
        wide =
          l.trim() && w < cwp * 0.62 && /[a-zA-Z0-9]/.test(l) && !/[iljtfrI1]/.test(l)
            ? Math.min(1.16, (cwp * 0.66) / w)
            : 1;
      x.save();
      x.translate(((i % 32) + 0.5) * cwp, ((i >> 5) + 0.765) * chp);
      x.scale(k * wide, 1);
      x.fillText(l, 0, 0);
      x.restore();
    });
    B.letters(c);
  }
  const glyph = (c, g, i) => face(0, code.get(c) ?? 0, g, i);
  let SW, SH;
  function poster(list, big = false) {
    const c = document.createElement('canvas');
    c.width = big ? W * 2 : SW;
    c.height = big ? H * 3 : SH;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.strokeStyle = x.fillStyle = '#fff';
    const a = c.width / W,
      v = c.height / H;
    for (const w of list) {
      const bw = w.w * a,
        bh = w.h * v;
      let gap = w.gap || 0.26,
        t,
        wd;
      for (let k = 0; k < 4; k++) {
        t = write([w.t], { height: 1, gap });
        wd = Math.min(bh * (w.fat || 0.235), (bw / t.box.w) * 0.27);
        gap = w.gap || w.t.length < 2 ? gap : clamp((wd * 1.32) / ((bw - wd) / t.box.w), 0.2, 0.6);
      }
      ink(x, t, (w.x + w.w / 2) * a, (w.y + w.h / 2) * v, (bw - wd) / t.box.w, bh - wd, wd);
    }
    return c;
  }
  // small print stands on long cards, two rows high, so that no hinge or gap runs through a letter. Each line has its own place in one big sheet of print
  const FACE = '"Helvetica Neue", Helvetica, Inter, Arial, "Liberation Sans", sans-serif',
    ruler = document.createElement('canvas').getContext('2d');
  let pt = 16,
    lines = [];
  const width = (s) => {
      ruler.font = `700 ${pt}px ${FACE}`;
      return ruler.measureText(s).width;
    },
    split = (text, wd, k = 1) => {
      const L = [];
      for (const w of text.split(' ')) {
        const l = L[L.length - 1];
        if (l !== undefined && width(l + ' ' + w) * k <= wd * cw) L[L.length - 1] = l + ' ' + w;
        else L.push(w);
      }
      return L;
    };
  const slot = (s, x, n, dx, size = 1, tier = 1) => {
    if (tier > 1) {
      const k = lines.length;
      for (let i = 0; i < tier; i++) lines.push([{ s, x, n, dx, size, mid: tier / 2 - i, cut: true }]);
      return k;
    }
    let k = lines.findIndex((l) => l.every((q) => q.x + q.n + 1 < x - 1 || x + n + 1 < q.x - 1));
    if (k < 0) k = lines.push([]) - 1;
    lines[k].push({ s, x, n, dx, size, mid: 0.5 });
    return k;
  };
  function press() {
    if (!lines.length) lines.push([]);
    const k = Math.min(2048 / vw, Math.max(1.6, devicePixelRatio || 1), 4096 / ((lines.length * 2 * vh) / H)),
      c = document.createElement('canvas'),
      rh = Math.round(((2 * vh) / H) * k);
    c.width = Math.round(vw * k);
    c.height = rh * lines.length;
    const x = c.getContext('2d');
    x.scale(k, k);
    x.font = `700 ${pt}px ${FACE}`;
    x.fillStyle = '#fff';
    lines.forEach((l, i) =>
      l.forEach((q) => {
        x.save();
        if (q.cut) {
          x.beginPath();
          x.rect((q.x - 1) * cw, (i * rh) / k, (q.n + 2) * cw, rh / k);
          x.clip();
        }
        x.font = `700 ${pt * q.size}px ${FACE}`;
        x.fillText(q.s, q.x * cw + q.dx, ((i + q.mid) * rh) / k + pt * q.size * 0.358);
        x.restore();
      }),
    );
    B.print(c, lines.length);
  }
  const plate = (k, half, g, i) => face(4, (k << 1) | half, g, i),
    long = (f) => (f & 7) === 4;
  const wrap = (s, n) => {
      const o = [];
      let l = '';
      for (const w of s.split(/\s+/)) {
        if (l && (l + ' ' + w).length > n) {
          o.push(l);
          l = w;
        } else l = l ? l + ' ' + w : w;
      }
      if (l) o.push(l);
      return o;
    },
    said1 = (e) =>
      e.dataset.text || (e.dataset.text = (e.textContent || e.placeholder || '').trim().replace(/\s+/g, ' '));

  let sheets = 0,
    jobs = [];
  function layout() {
    vw = cv.clientWidth;
    vh = cv.clientHeight;
    tall = vw < vh * 0.8 || vw < 620;
    W = tall ? 36 : 84;
    cw = vw / W;
    H = Math.max(band ? 6 : tall ? 56 : 40, Math.round(vh / (cw * 1.25)));
    ch = vh / H / cw;
    MX = band ? (tall ? 6 : 10) : tall ? 7 : 13;
    MY = band ? 6 : tall ? 5 : 7;
    TW = W + 2 * MX;
    TH = H + 2 * MY;
    N = TW * TH;
    root.style.setProperty('--cw', cw + 'px');
    root.style.setProperty('--rh', vh / H + 'px');
    pt = (vh / H) * 1.25;
    root.style.setProperty('--pt', pt + 'px');
    lines = [];
    SW = Math.round(tall ? 640 : 1344);
    SH = Math.round((SW * vh) / vw);
    th = new Float32Array(N).fill(PI);
    om = new Float32Array(N);
    want = new Uint32Array(N);
    due = new Float32Array(N);
    spin = new Uint8Array(N);
    lift = new Float32Array(N);
    liftV = new Float32Array(N);
    gone = new Float32Array(N);
    away = new Float32Array(N);
    out = new Float32Array(N);
    outV = new Float32Array(N);
    to = new Float32Array(N);
    soft = new Float32Array(N);
    mask = {};
    letters();
    sheets = 0;
    jobs = [];
    fronts = band
      ? [strip()]
      : secs.filter((s) => PAGES[s.dataset.page]).map((s) => PAGES[s.dataset.page](s));
    fronts.forEach((p, i) => {
      p.i = i;
      p.sheet = sheets++;
      for (const c of p.pics || []) c.sheet = [sheets++, sheets++];
      if (p.bombs) p.bombs.sheet = sheets++;
      if (p.sh) {
        p.type = sheets;
        sheets += 5;
      }
    });
    B.shape(W, H, MX, MY, ch, sheets, SW, SH);
    fronts.forEach((p) => {
      p.f = new Uint32Array(N).fill(solid(p.ground));
      p.r = new Float32Array(N);
      p.calm = new Float32Array(N).fill(1);
      paint(p);
      p.shape?.(p);
      jobs.push(() => prints(p));
    });
    press();
    if (!band) backdrop();
    size();
    page = band ? 0 : frontOf((u = at()));
    now = fronts[page];
    ready(now);
    if (still || pinned !== null) while (jobs.length) jobs.shift()();
    else soon();
    B.bound();
    for (let i = 0; i < N; i++) {
      B.I[i * 5] = B.I[i * 5 + 1] = want[i] = now.f[i];
      B.F[i * 5 + 2] = PI;
      to[i] = now.r[i];
    }
    now.live?.(0, true);
    if (still || pinned !== null) settle();
  }
  // the sheets of print: the page on show first, the rest one at a time while nothing much is happening
  function prints(p) {
    if (p.printed) return;
    p.printed = true;
    B.sheet(p.sheet, poster(p.big || []));
    for (const c of p.pics || [])
      c.sheet.forEach((s, f) => {
        const o = { width: SW, height: SH, data: new Uint8Array(SW * SH) },
          e = etch(c.name, f, c, o, SW / W, SH / H);
        B.sheet(s, o.data);
        c.cells = c.cells || [];
        c.rise = c.rise || [];
        c.cells[f] = new Uint32Array(c.w * c.h);
        c.rise[f] = new Float32Array(c.w * c.h);
        for (let k = 0; k < c.w * c.h; k++) {
          const a = e[k * 3],
            b = e[k * 3 + 1],
            m = e[k * 3 + 2];
          c.cells[f][k] = m ? face(3, s, a, b) : solid(a);
          c.rise[f][k] = (HIGH[c.name][NAME[m === 2 ? b : a]] || 0) * 0.95;
        }
      });
    if (p.bombs) {
      const c = p.bombs,
        o = { width: SW, height: SH, data: new Uint8Array(SW * SH) },
        e = etch('bomb', 0, c, o, SW / W, SH / H);
      B.sheet(c.sheet, o.data);
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++) {
          const X = ((x + 0.5) / c.w) * 2 - 1,
            Y = ((y + 0.5) / c.h) * 2 - 1,
            k = (x + y * c.w) * 3,
            n = id(c.x + x, c.y + y),
            d = Math.hypot(X, Y);
          if (d > 1.02) continue;
          const [a, b, m] = e.subarray(k, k + 3);
          p.f[n] = m ? face(3, c.sheet, a, b) : solid(a);
          const q = 1 - ((X + 0.08) ** 2 + (Y - 0.14) ** 2) / 0.36;
          p.r[n] =
            d > 0.86
              ? 1.3
              : 0.5 + 3.6 * Math.sqrt(Math.max(0, q)) + (Math.hypot(X - 0.34, Y + 0.42) < 0.2 ? 1.6 : 0);
          p.calm[n] = 0;
        }
      if (now === p) for (let i = 0; i < N; i++) if (want[i] === solid(p.ground)) want[i] = p.f[i];
    }
    if (p.sh)
      'CATER'.split('').forEach((l, k) =>
        B.sheet(
          p.type + k,
          poster(
            [0, 1, 2, 3, 4].map((i) => ({
              t: l,
              x: p.tx(i) + p.s * 0.2,
              y: p.y0 + p.sh * 0.17,
              w: p.s * 0.6,
              h: p.sh * 0.66,
              fat: 0.24,
            })),
          ),
        ),
      );
    p.pics?.forEach((c, i) => {
      if (p.all || i === (p.cur || 0)) hang(p, c, 0);
    });
  }
  const ready = (p) => {
      if (!p.printed) {
        prints(p);
        B.bound();
      }
    },
    soon = () =>
      setTimeout(function next() {
        const j = jobs.shift();
        if (!j) return B.bound();
        j();
        B.bound();
        setTimeout(next, 60);
      }, 400);
  // puts a picture into a page's own faces, so that the wall comes back to it after anything else
  function hang(p, c, f) {
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const n = id(c.x + x, c.y + y),
          k = x + y * c.w;
        p.f[n] = c.cells[f][k];
        p.r[n] = c.rise[f][k];
        p.calm[n] = 0;
      }
    c.f = f;
  }
  function swap(p, c, f, wave) {
    hang(p, c, f);
    if (now !== p) return;
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const n = id(c.x + x, c.y + y);
        if (want[n] === p.f[n] && to[n] === p.r[n]) continue;
        const d = wave
          ? (x + (c.h - y) * 0.6) * 0.022 + Math.random() * 0.05
          : (x * 0.4 + y) * 0.006 + Math.random() * 0.05;
        if (want[n] !== p.f[n]) {
          want[n] = p.f[n];
          if (wave) spin[n] = 1;
        }
        due[n] = time + d;
        to[n] = p.r[n];
      }
  }
  function size() {
    const d = Math.max(Math.min(devicePixelRatio || 1, 0.9), Math.min(devicePixelRatio || 1, 2) * dprS);
    const a = Math.max(1, Math.round(vw * d)),
      b = Math.max(1, Math.round(vh * d));
    if (cv.width !== a || cv.height !== b) {
      cv.width = a;
      cv.height = b;
    }
  }
  const put = (p, x, y, f) => {
    if (inside(x, y)) p.f[id(x, y)] = f;
  };
  // a page's fixed faces: posters first, then words. The HTML is moved onto the very cells its letters stand in
  function paint(p) {
    p.back?.(p);
    for (const b of p.big || []) {
      const x0 = b.x | 0,
        y0 = b.y | 0;
      for (let y = y0; y < b.y + b.h; y++)
        for (let x = x0; x < b.x + b.w; x++) {
          const s = shape(p, x, y);
          if (s) put(p, x, y, face(3, p.sheet, p.ground, b.ink ?? p.ink));
          if (inside(x, y)) {
            const n = id(x, y);
            p.r[n] = s === 2 ? (b.up ?? 1.5) : s ? (b.up ?? 1.5) * 0.5 : 0;
          }
        }
    }
    let last = 0,
      beside = null;
    p.lines = [];
    for (const e of $('[data-at]', p.el)) {
      if (still && 'sound' in e.dataset) {
        e.style.display = 'none';
        continue;
      }
      let [cx, ry, wd] = e.spot
        ? e.spot.map(String)
        : ((tall && e.dataset.tall) || e.dataset.at).split(',').map((a) => a.trim());
      const text = said1(e),
        alt = 'fuse' in e.dataset ? ['It is lit', 'Stand back'] : 'sound' in e.dataset ? ['Sound off'] : [];
      wd = +wd || W - 2;
      let size = +e.dataset.size || 1;
      const tier = size > 1.5 ? 2 : 1,
        tk = tier * 2;
      if (tier > 1) size = clamp(((W - (tall ? 3 : 6)) * cw) / width(text), 1.3, size);
      const L = split(text, tier > 1 ? W - (tall ? 3 : 6) : wd, size);
      const n = Math.ceil((Math.max(...[...L, ...alt].map(width)) * size) / cw),
        right = cx.startsWith('-');
      let x = right ? W + +cx - n + 1 : +cx;
      const boxed0 = !!e.dataset.on;
      let y = ry.startsWith('+')
        ? last + +ry.slice(1)
        : ry.includes('%')
          ? Math.round((H * parseFloat(ry)) / 100) + +(ry.split('%')[1] || 0)
          : ry.startsWith('-')
            ? H + +ry
            : +ry;
      if (right && beside && beside.y === y && x < beside.x + beside.n + 1) y += 2;
      if (!right && beside && beside.y === y && beside.x < x && x < beside.x + beside.n + (boxed0 ? 2 : 1))
        x = Math.min(W - n - 1, beside.x + beside.n + (boxed0 ? 3 : 1));
      last = y + L.length * tk;
      const inkC = C[e.dataset.ink] ?? p.ink,
        gr = C[e.dataset.on] ?? p.ground,
        boxed = gr !== p.ground,
        mid = boxed && L.length < 2 && !/^H/.test(e.tagName),
        dx = (s) => (mid ? (n * cw - width(s) * size) / 2 : right ? n * cw - width(s) * size : 0);
      beside = e.cells = { x, y, n, rows: L.length * tk, ink: inkC, gr };
      e.says = Object.fromEntries(
        [...L.slice(0, 1), ...alt].map((s) => [s, slot(s, x, n, dx(s), size, tier)]),
      );
      p.top = Math.min(p.top ?? H, y);
      p.foot = Math.max(p.foot ?? 0, last);
      const ids = L.map((l, j) => (j ? slot(l, x, n, dx(l), size, tier) : e.says[l]));
      if (tier < 2) p.lines.push(...ids);
      ids.forEach((k, j) => {
        for (let q = 0; q < tk; q++)
          for (let i = -1; i <= n; i++) {
            put(p, x + i, y + j * tk + q, plate(k + (q >> 1), q & 1, gr, inkC));
            if (boxed && inside(x + i, y + j * tk + q)) p.r[id(x + i, y + j * tk + q)] = 0;
          }
      });
      e.style.cssText = `left:${x * cw}px;top:${(y * vh) / H}px;width:${n * cw + 1}px;height:${(L.length * tk * vh) / H}px;${size === 1 ? '' : `font-size:${pt * size}px;line-height:${(tk * vh) / H}px;`}text-align:${mid ? 'center' : right ? 'right' : 'left'}`;
      if (e.tagName !== 'INPUT')
        e.innerHTML = L.map((l) => l.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('<br>');
    }
    p.after?.(p);
    // the swell keeps clear of the words
    const D = new Float32Array(N).fill(9);
    every((x, y, n) => {
      if (long(p.f[n])) D[n] = p.r[n] = 0;
    });
    for (const s of [1, -1])
      for (let k = 0; k < N; k++) {
        const n = s > 0 ? k : N - 1 - k,
          x = n % TW;
        if (x - s >= 0 && x - s < TW) D[n] = Math.min(D[n], D[n - s] + 1);
        const m = n - s * TW;
        if (m >= 0 && m < N) D[n] = Math.min(D[n], D[m] + 1.25);
      }
    for (let n = 0; n < N; n++) p.calm[n] = smooth(1, 6, D[n]);
  }
  // a moving picture: f(x, y) gives a colour for each of the six little blocks in a card
  function film(x0, y0, w, h, f, leave) {
    const c = [0, 0, 0, 0, 0, 0];
    for (let y = Math.max(-MY, y0); y < Math.min(H + MY, y0 + h); y++)
      for (let x = Math.max(-MX, x0); x < Math.min(W + MX, x0 + w); x++) {
        const n = id(x, y);
        let a = -1,
          b = -1,
          m = 0,
          skip = false;
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 2; i++) {
            const v = f((x - x0) * 2 + i, (y - y0) * 3 + j);
            if (v < 0) skip = true;
            c[i + j * 2] = v;
          }
        if (skip && c.every((v) => v < 0)) {
          if (!leave) set(n, now.f[n]);
          continue;
        }
        const under = (now.f[n] >>> 13) & 31;
        for (let k = 0; k < 6; k++) if (c[k] < 0) c[k] = under;
        for (let k = 0; k < 6; k++) {
          const v = c[k];
          if (a < 0 || v === a) a = v;
          else if (b < 0 || v === b) {
            b = v;
            m |= 1 << k;
          } else if (k & 1) m |= 1 << k;
        }
        set(n, b < 0 ? solid(a) : a < b ? face(2, m, a, b) : face(2, m ^ 63, b, a));
      }
  }
  const set = (n, f, t = 0) => {
    if (want[n] === f) return;
    want[n] = f;
    due[n] = time + t;
  };

  // ---- the pages ----
  const drift = (p, a, b, s = 9, o = 0, top = 9) =>
      every((x, y, n) => {
        const l = Math.round(clamp(noise(x * 0.05, y * 0.08, o) * s, 0, top));
        if (l) p.f[n] = dot(l, a, b);
      }),
    edge = (p, c, col, up = 1.7) => {
      for (let y = -1; y <= c.h; y++)
        for (let x = -1; x <= c.w; x++)
          if (x < 0 || y < 0 || x === c.w || y === c.h) {
            put(p, c.x + x, c.y + y, solid(col));
            if (inside(c.x + x, c.y + y)) p.r[id(c.x + x, c.y + y)] = up;
          }
    };
  const still2 = (p, c) => {
    for (let y = -1; y <= c.h; y++)
      for (let x = -1; x <= c.w; x++) if (inside(c.x + x, c.y + y)) p.calm[id(c.x + x, c.y + y)] = 0;
  };
  const PAGES = {
    name(el) {
      const h = tall ? Math.floor(H * 0.22) : Math.floor((H - 9) / 2),
        y1 = tall ? 5 : 4,
        y2 = y1 + h + (tall ? 2 : 1),
        up = tall ? 2 : 2.8,
        big = tall
          ? [
              { t: 'PRANAV', x: 1, y: y1, w: W - 2, h, gap: 0.24 },
              { t: 'GARG', x: 7, y: y2, w: W - 8, h },
            ]
          : [
              { t: 'PRANAV', x: 2, y: y1, w: W - 4, h, gap: 0.37 },
              { t: 'GARG', x: 36, y: y2, w: W - 38, h },
            ];
      big.forEach((b) => Object.assign(b, { ink: C.wine, up }));
      const sand = (x, y) =>
        dot(Math.round(clamp(noise(x * 0.045, y * 0.08, 0) * 9 + (y / H - 0.55) * 9, 0, 9)), C.pink, C.rose);
      return {
        el,
        ground: C.pink,
        ink: C.wine,
        side: 'coral',
        big,
        swell: 1.5,
        back(p) {
          every((x, y, n) => {
            p.f[n] = sand(x, y);
          });
        },
        after(p) {
          for (const b of big)
            for (let y = b.y; y < b.y + b.h; y++)
              for (let x = b.x; x < b.x + b.w; x++) {
                const s = shape(p, x, y),
                  k = (y - b.y) / b.h,
                  d = Math.round(clamp((k - 0.34) * 17 + noise(x * 0.13, y * 0.16, 2) * 5, 0, 15));
                if (s === 2) put(p, x, y, dot(d, C.wine, C.coral));
                else if (s === 0) put(p, x, y, sand(x, y));
                else if (d > 8) put(p, x, y, face(3, p.sheet, C.pink, C.coral));
              }
        },
        live(t) {
          clock();
          if (still) return;
          const k = ((t * 0.055) % 1.6) - 0.2;
          for (let q = 0; q < 34; q++) {
            const x = (Math.random() * TW) | 0,
              y = (Math.random() * TH) | 0,
              n = x + y * TW,
              f = now.f[n];
            if (
              (f & 7) === 1 &&
              Math.abs(x / TW + (y / TH) * 0.5 - k) < 0.07 &&
              th[n] === PI &&
              spin[n] === 0
            ) {
              spin[n] = 1;
              due[n] = time;
              kick[n] = 1;
            }
          }
        },
      };
    },
    talks(el) {
      const li = $('li', el),
        names = ['reload', 'retro', 'plot'],
        [para] = $('p[data-at]', el);
      let pics = [];
      const lay = (x, wd, y) => {
        let m = 0;
        li.forEach((e, i) => {
          const [a, s] = e.children,
            X = tall ? x : x[i];
          a.spot = [X, tall ? y + m : y, wd];
          const ra = split(said1(a), wd).length * 2;
          s.spot = [X, a.spot[1] + ra, wd];
          const r = ra + split(said1(s), wd).length * 2;
          m = tall ? m + r + 1 : Math.max(m, r);
        });
        return m;
      };
      if (tall) {
        const rows = split(said1(para), 34).length * 2,
          need = lay(1, 34, 0) - 1,
          y1 = 11 + rows + 2,
          h = clamp(H - need - y1 - 3, 9, 24);
        para.spot = [1, 11, 34];
        lay(1, 34, y1 + h + 2);
        pics = names.map((name) => ({ name, x: 1, y: y1, w: 34, h }));
      } else {
        const w = 24,
          xs = [3, 30, 57],
          need = lay(xs, w + 1, 0),
          y1 = 13,
          h = clamp(H - need - y1 - 3, 10, 24);
        para.spot = [38, 4, 43];
        lay(xs, w + 1, y1 + h + 2);
        pics = names.map((name, i) => ({ name, x: xs[i], y: y1, w, h }));
      }
      return {
        el,
        ground: C.bottle,
        ink: C.cream,
        side: 'mint',
        big: [
          tall
            ? { t: 'TALKS', x: 1, y: 2, w: 34, h: 8, ink: C.butter }
            : { t: 'TALKS', x: 3, y: 2, w: 31, h: 8, ink: C.butter },
        ],
        pics: li.length === 3 ? pics : pics.slice(0, li.length),
        all: !tall,
        swell: 1.2,
        li,
        back(p) {
          drift(p, C.bottle, C.moss, 9, 6, 6);
          p.pics.forEach((c) => edge(p, c, C.wine));
        },
        shape(p) {
          p.pics.forEach((c) => still2(p, c));
        },
        live: gallery,
      };
    },
    writing(el) {
      const li = $('li', el).slice(0, 5),
        names = ['python', 'surface', 'wrap', 'change', 'preface'],
        more = $('[data-more]', el)[0],
        wd = tall ? 34 : 43,
        x = tall ? 1 : 3;
      let y = 0;
      const lay = (y0) => {
        y = y0;
        for (const e of li) {
          const [a, s] = e.children,
            L = split(said1(a), wd),
            l = width(L[L.length - 1]) / cw,
            w = Math.ceil(width(said1(s)) / cw),
            fits = l + 1 + w <= wd;
          a.spot = [x, y, wd];
          y += L.length * 2;
          s.spot = fits ? [x + Math.ceil(l) + 1, y - 2, w + 1] : [x, y, wd];
          if (!fits) y += 2;
          y += 1;
        }
        return y;
      };
      let c;
      if (tall) {
        const need = lay(0),
          y1 = 11,
          h = clamp(H - need - y1 - 5, 9, 26);
        lay(y1 + h + 2);
        more.spot = [2, H - 3, 30];
        c = { x: 1, y: y1, w: 34, h };
      } else {
        lay(14);
        more.spot = [4, Math.min(H - 3, y + 1), 30];
        const h = Math.min(H - 6, 29);
        c = { x: 50, y: Math.round((H - h) / 2), w: 31, h };
      }
      return {
        el,
        ground: C.cream,
        ink: C.cobalt,
        side: 'butter',
        big: [
          tall
            ? { t: 'WRITING', x: 1, y: 2, w: 34, h: 8, ink: C.wine }
            : { t: 'WRITING', x: 3, y: 3, w: 42, h: 9, ink: C.wine },
        ],
        pics: li.map((_, i) => ({ name: names[i], ...c })),
        cur: 0,
        swell: 1.1,
        li,
        back(p) {
          drift(p, C.cream, C.bone, 9, 9, 5);
          edge(p, c, C.wine);
        },
        shape(p) {
          still2(p, c);
        },
        live: gallery,
      };
    },
    studio(el) {
      const s = tall ? 6 : 8,
        sh = Math.round(s / ch),
        y0 = tall ? H - 25 - 1 - sh : H - 16 - 2 - sh,
        h = tall ? Math.max(5, Math.floor((y0 - 20) / 2)) : Math.floor((y0 - 5) / 2),
        ry = tall ? 2 * h + 3 : 1,
        two = (facts.studio?.line?.[0] || 'Games')
          .toUpperCase()
          .replace(/[^\p{L}\p{N} ]/gu, '')
          .split(' '),
        lines2 = [two[0], two.slice(1).join(' ') || ' '];
      const fw = tall ? Math.min(13, Math.floor(((y0 - ry - 5) * ch) / 1.25)) : 14,
        fh = Math.round((fw * 1.25) / ch),
        fz = { x: W - fw - (tall ? 1 : 3), y: (tall ? y0 - 2 : H - 1) - fh, w: fw, h: fh },
        rh = tall ? y0 - ry - 2 : Math.min(fz.y - 1, Math.round(33 / ch)),
        rw = Math.min(tall ? 20 : 33, Math.round(rh * ch)),
        r = { x: tall ? 1 : Math.round(65 - rw / 2), y: ry + 1, w: rw, h: Math.round(rw / ch) },
        big = lines2.map((t, i) =>
          tall ? { t, x: 2, y: 2 + i * (h + 1), w: W - 4, h } : { t, x: 3, y: 3 + i * (h + 1), w: 41, h },
        ),
        x0 = tall ? 1 : 3;
      big.forEach((b) => (b.up = 1.8));
      return {
        el,
        ground: C.orange,
        ink: C.ink,
        side: 'rust',
        big,
        bombs: r,
        ry,
        s,
        sh,
        y0,
        x0,
        fz,
        tx: (i) => Math.round(x0 + i * (s + (tall ? 0.5 : 1))),
        swell: 1.1,
        back(p) {
          every((x, y, n) => {
            const l = Math.round(clamp((y / H - 0.62) * 17 + noise(x * 0.07, y * 0.1, 4) * 3, 0, 8));
            p.f[n] = l ? dot(l, C.orange, C.rust) : solid(C.orange);
            if (
              tall
                ? y >= y0 - 2 && y < y0 - 0.4 && x > fz.x - 2 + noise(y * 0.9, 3, 1) * 2
                : y > H - 2.4 - noise(x * 0.11, 5, 3) * 1.6 && x > 64
            )
              p.f[n] = solid(C.white);
          });
        },
        after(p) {
          const hx = r.x + Math.round(r.w * 0.86),
            hy = r.y + Math.round(r.h * 0.19);
          p.path = [];
          for (let x = 0; x < hx; x++) p.path.push([x, ry]);
          for (let y = ry; y < hy; y++) p.path.push([hx, y]);
          p.on = new Map(p.path.map(([x, y], i) => [x + y * W, i]));
          p.cx = r.x + r.w * 0.46;
          p.cy = r.y + r.h * 0.57;
        },
        shape(p) {
          for (let y = 0; y < fh; y++)
            for (let x = 0; x < fw; x++) {
              const n = id(fz.x + x, fz.y + y),
                X = ((x + 0.5) / fw) * 2 - 1,
                Y = ((y + 0.5) / fh) * 2 - 1;
              p.r[n] = 2.2 * Math.sqrt(Math.max(0, 1 - X * X * 1.3 - Y * Y * 0.95));
              p.calm[n] = 0;
            }
        },
        enter(p) {
          p.t = 0;
          p.state = still || pinned !== null ? 'wait' : 'soon';
          label('Light the fuse');
          draw1(p, 0);
          p.word = 'CAT';
          p.n = 3;
          p.say = '';
          p.said = 0;
          p.k = 0;
          p.blows = p.blows || 0;
          tiles(p);
        },
        live(t, first, dt) {
          const p = now;
          if (first && !p.state) p.enter(p);
          p.t += dt || 0;
          if (p.state === 'soon' && p.t > 3) fuse();
          if (p.state === 'lit') {
            const k = clamp(p.t / 6.5);
            if ((p.tick = (p.tick || 0) + 1) % 2 === 0 || k >= 1) draw1(p, k);
            if (k >= 1) blast(p);
          } else if (p.state === 'blown') {
            if (p.t > 2.4 && !p.said) {
              p.said = 1;
              strange(p);
            }
            if (p.t > 9) {
              p.state = 'wait';
              p.said = 0;
              p.t = 0;
              label('Light the fuse');
              every((x, y, i) => {
                want[i] = p.f[i];
                to[i] = p.r[i];
                due[i] = time + (x + MX) * 0.012 + Math.random() * 0.1;
                spin[i] = 1;
              });
              draw1(p, 0);
              p.word = HEAP[p.blows++ % 4];
              p.n = p.word.length;
              p.say = 'odd';
              p.k = 0;
              tiles(p);
            }
          }
          // the letters. The blast puts them back in the wrong order for a while
          p.k += dt || 0;
          if (p.say === 'cater' && p.n < 5 && p.k > 0.5 + (p.n - 3) * 0.7) {
            p.n++;
            tiles(p);
          }
          if (p.state !== 'blown') {
            if ((p.say === 'cater' && p.n === 5 && p.k > 2.6) || (p.say === 'cat' && p.k > 0.1)) cheer(p);
            if ((p.say === 'done' && p.k > 3.6) || (p.say === 'odd' && p.k > 9)) {
              p.word = 'CAT';
              p.n = 3;
              p.say = '';
              tiles(p);
            }
          }
          if (((p.beat = (p.beat || 0) + 1) % 3 === 0 || first) && !(tall && p.said)) {
            const f = p.fz,
              glad = p.say === 'done' || p.state === 'blown';
            film(f.x, f.y, f.w, f.h, penguin(f.w, f.h, t, glad, p.state === 'lit'), glad);
          }
        },
      };
    },
    end(el) {
      const f = tall ? { x: 1, y: 1, w: 34, h: H - 17 } : { x: 40, y: 1, w: 43, h: H - 1 };
      return {
        el,
        ground: C.cobalt,
        ink: C.cream,
        side: 'sky',
        big: tall ? [] : [{ t: 'HELLO', x: 3, y: 4, w: 35, h: Math.floor(H * 0.26), ink: C.butter, up: 2.2 }],
        fc: f,
        swell: 1.2,
        back(p) {
          drift(p, C.cobalt, C.deep, 9, 12, 7);
        },
        // the head comes well out of the wall, the nose furthest
        shape(p) {
          const asp = (f.h * ch) / f.w;
          for (let y = 0; y < f.h; y++)
            for (let x = 0; x < f.w; x++) {
              const n = id(f.x + x, f.y + y),
                X = ((x + 0.5) / f.w) * 2 - 1,
                Y = ((y + 0.5) / f.h) * 2 * asp - 1.02,
                q = (a, b, rx, ry) => Math.sqrt(Math.max(0, 1 - ((X - a) / rx) ** 2 - ((Y - b) / ry) ** 2)),
                head = q(0, 0.02, 0.78, 0.72),
                z =
                  Math.max(
                    0.35 * +(Math.hypot(X, Y + 0.02) < 0.985),
                    3.4 * head,
                    1.7 * q(-0.5, -0.56, 0.24, 0.26),
                    1.7 * q(0.5, -0.56, 0.24, 0.26),
                    2.0 * q(0, 1.05, 0.66, 0.72),
                  ) +
                  1.5 * q(0, 0.27, 0.32, 0.24) +
                  0.5 * q(0, 0.16, 0.14, 0.1);
              p.r[n] = z;
              if (z > 0.1) p.calm[n] = 0;
            }
        },
        live(t, first) {
          const p = now;
          if ((p.tick = (p.tick || 0) + 1) % 3 && !first) return;
          film(
            f.x,
            f.y,
            f.w,
            f.h,
            tiger(f, ch, W, H, t, { mouse, yawn: p.yawn, calm: still || pinned !== null }),
          );
        },
      };
    },
  };
  // pictures: a second state every now and then, and on the pages with one frame, the next picture in turn unless somebody is pointing at a line
  function gallery(t, first, dt) {
    const p = now;
    p.t = (p.t || 0) + (dt || 0);
    if (still || first) {
      if (first && !p.all) mark(p);
      return;
    }
    const shown = p.all ? p.pics : [p.pics[p.cur || 0]];
    shown.forEach((c, i) => {
      c.at = c.at ?? t + 1.6 + i * 0.55;
      if (t > c.at && c.cells) {
        swap(p, c, c.f ^ 1);
        c.at = t + 1.7;
      }
    });
    if (!p.all && !p.held && p.t > 6.5) {
      p.t = 0;
      turnTo(p, ((p.cur || 0) + 1) % p.pics.length);
    }
  }
  function turnTo(p, k) {
    if (p.all || (k === p.cur && p.cur !== undefined) || !p.pics[k]?.cells) return;
    p.cur = k;
    p.pics[k].at = time + 2.4;
    swap(p, p.pics[k], 0, true);
    mark(p);
  }
  // the line that the picture belongs to is the one in the other ink
  function mark(p) {
    p.li.forEach((e, i) => {
      const a = e.children[0],
        c = a.cells,
        on = i === (p.cur || 0);
      if (!c || a.lit) return;
      const k = on ? (p.ground === C.cream ? C.wine : C.butter) : c.ink;
      for (let j = 0; j < c.rows; j++)
        for (let x = -1; x <= c.n; x++) {
          const n = id(c.x + x, c.y + j),
            f = p.f[n];
          if (!long(f) || ((f >>> 13) & 31) !== c.gr) continue;
          const s = e.children[1].cells;
          if (s && s.y === c.y + (j & ~1) && c.x + x >= s.x - 1) continue;
          p.f[n] = face(4, (f >>> 3) & 1023, c.gr, k);
          if (now === p) set(n, p.f[n], (j >> 1) * 0.06);
        }
    });
  }
  // is a cell inside a poster's letters (2), outside (0) or on their edge (1)
  let mask = {};
  const shape = (p, x, y) => {
    const m =
      mask[p.el.dataset?.page || 0] ||
      (mask[p.el.dataset?.page || 0] = (() => {
        const c = poster(p.big || []),
          w = W * 3,
          h = H * 3,
          s = document.createElement('canvas');
        s.width = w;
        s.height = h;
        const q = s.getContext('2d', { willReadFrequently: true });
        q.imageSmoothingQuality = 'high';
        q.drawImage(c, 0, 0, w, h);
        return q.getImageData(0, 0, w, h).data;
      })());
    let n = 0;
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) n += m[(x * 3 + k + (y * 3 + j) * W * 3) * 4 + 3] || 0;
    return n < 160 ? 0 : n > 2140 ? 2 : 1;
  };
  const DIGIT = [
    '755557',
    '262227',
    '717447',
    '717117',
    '557111',
    '747117',
    '747757',
    '711244',
    '757757',
    '757117',
  ];
  function clock() {
    if (still || pinned !== null) return;
    const d = new Date(),
      s = [d.getHours(), d.getMinutes(), d.getSeconds()].map((v) => String(v).padStart(2, '0')).join(':');
    film(W - (tall ? 20 : 21), H - 4, 18, 3, (x, y) => {
      x -= 2;
      y -= 1;
      let k = 0;
      for (const c of s) {
        const w = c === ':' ? 2 : 4;
        if (x >= k && x < k + w && y >= 0 && y < 6)
          return c === ':'
            ? x === k && (y | 0) % 3 === 1
              ? C.cream
              : C.wine
            : (DIGIT[c][y | 0] >> (2 - (x - k))) & 1
              ? C.cream
              : C.wine;
        k += w;
      }
      return C.wine;
    });
  }
  const relabel = (b, s) => {
      const c = b?.cells;
      if (!c || b.says[s] === undefined) return;
      const p = fronts.find((q) => q.el.contains(b));
      b.setAttribute('aria-label', s);
      for (let q = 0; q < 2; q++)
        for (let i = -1; i <= c.n; i++) {
          const k = id(c.x + i, c.y + q),
            f = plate(b.says[s], q, c.gr, c.ink);
          p.f[k] = f;
          if (now === p) set(k, b.lit ? turn(f) : f);
        }
    },
    label = (s) => relabel(document.querySelector('[data-fuse]'), s),
    turn = (f) => face(f & 7, (f >>> 3) & 1023, (f >>> 18) & 31, (f >>> 13) & 31);
  function draw1(p, k) {
    const n = Math.floor(k * p.path.length);
    for (let i = 0; i < p.path.length; i++) {
      const [x, y] = p.path[i],
        up = i > 0 && p.path[i - 1][1] !== y,
        c = id(x, y);
      to[c] = i < n ? 0 : 0.8;
      if (i < n) set(c, i > n - 5 ? dot(3 * (n - i), C.butter, C.rust) : p.f[c]);
      else set(c, up ? face(2, 0b010101, C.orange, C.ink) : face(2, 0b001100, C.orange, C.ink));
    }
    if (p.spark) {
      const [ox, oy] = p.spark;
      for (let j = -1; j < 2; j++)
        for (let i = -2; i < 3; i++) {
          const x = ox + i,
            y = oy + j;
          if (inside(x, y) && !p.on.has(x + y * W)) {
            set(id(x, y), p.f[id(x, y)]);
            to[id(x, y)] = p.r[id(x, y)];
          }
        }
      p.spark = null;
    }
    if (p.state === 'lit' && n < p.path.length) {
      const [sx, sy] = (p.spark = p.path[n]);
      film(
        sx - 2,
        sy - 1,
        5,
        3,
        (x, y) => {
          const a = x - 4.5,
            b = (y - 4) * 1.02,
            t = (p.tick >> 2) % 2 ? 0.52 : 0,
            g = Math.atan2(b, a) + t,
            d = Math.hypot(a, b);
          return d < 4.6 && Math.abs(Math.sin(g * 3)) * d < 1.15 ? C.ivory : d < 2.2 ? C.butter : -1;
        },
        true,
      );
      for (let j = -1; j < 2; j++)
        for (let i = -2; i < 3; i++)
          if (inside(sx + i, sy + j))
            to[id(sx + i, sy + j)] = Math.max(p.r[id(sx + i, sy + j)], 2.2 - Math.hypot(i, j) * 0.6);
      fx.glow = [sx + 0.5, (H - sy - 0.5) * ch, 0.1];
    }
  }
  function fuse() {
    const p = fronts.find((q) => q.path);
    if (!p || now !== p || p.state === 'lit' || p.state === 'blown') return;
    p.state = 'lit';
    p.t = 0;
    label('It is lit');
  }
  function blast(p) {
    p.state = 'blown';
    p.t = 0;
    p.said = 0;
    label('Stand back');
    fx.blast = [p.cx, (H - p.cy) * ch, tall ? 11 : 17];
    fx.age = 0;
    fx.flash = 1.5;
    fx.shake = 1;
    const burn = [C.ink, C.butter, C.ivory, C.rust, C.orange, C.coral];
    every((x, y, n) => {
      const d = Math.hypot(x - p.cx, (y - p.cy) * ch),
        a = Math.atan2(y - p.cy, x - p.cx),
        j = d + Math.sin(a * 9) * 2.4 + Math.random() * 3;
      outV[n] += 26 * Math.exp(-(((d - 16) / 9) ** 2)) - (j < 20 ? 8 : 0);
      if (j < (tall ? 10 : 15.5)) {
        gone[n] = time + 3.2 + d * 0.06 + Math.random() * 1.2;
        want[n] = solid(C.ink);
        to[n] = 0;
      } else if (long(p.f[n])) liftV[n] += 6;
      else {
        want[n] =
          j < (tall ? 17 : 27)
            ? dot((Math.random() * 14) | 0, burn[(Math.random() * 6) | 0], burn[(Math.random() * 6) | 0])
            : p.f[n];
        due[n] = time + d * 0.014;
        spin[n] = j < 40 ? 3 : 1;
      }
    });
    sound?.boom();
  }
  const HEAP = ['ACT', 'REACT', 'CRATE', 'TRACE'];
  function strange(p) {
    const list = (facts.studio?.line?.[1] || 'Boom')
        .toUpperCase()
        .replace(/[^\p{L}\p{N} ]/gu, '')
        .split(' ')
        .flatMap((w) =>
          tall && w.length > 8
            ? [w.slice(0, Math.floor(w.length * 0.45)), w.slice(Math.floor(w.length * 0.45))]
            : [w],
        ),
      end = Math.min(p.top - 1, tall ? H : p.fz.y),
      k = Math.floor((end - 2) / list.length),
      big = list.map((t, i) => ({ t, x: tall ? 2 : 5, y: 2 + i * k, w: W - (tall ? 4 : 10), h: k - 1 })),
      m = raster(big);
    every((x, y, n) => {
      if (x < 0 || x >= W || y >= end) {
        want[n] = p.f[n];
        to[n] = p.r[n];
        due[n] = time + 0.4 + Math.random() * 0.6;
        if (long(p.f[n])) spin[n] = 0;
        return;
      }
      const f = y < 0 ? solid(C.ink) : m(x, y, C.ink, C.ivory);
      want[n] = f;
      to[n] = f === solid(C.ivory) ? 2.4 : f === solid(C.ink) ? 0 : 1.2;
      due[n] = time + (x + MX) * 0.012 + Math.random() * 0.12;
      spin[n] = 1;
      gone[n] = Math.min(gone[n], time + 0.5);
    });
  }
  // any words, turned into blocks at once: for what the visitor types
  function raster(list) {
    const w = W * 2,
      d = poster(list, true)
        .getContext('2d')
        .getImageData(0, 0, w, H * 3).data;
    return (x, y, g, i) => {
      let m = 0;
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 2; k++) if (d[(x * 2 + k + (y * 3 + j) * w) * 4 + 3] > 120) m |= 1 << (k + j * 2);
      return m === 0 ? solid(g) : m === 63 ? solid(i) : g < i ? face(2, m, g, i) : face(2, m ^ 63, i, g);
    };
  }
  // the letters of the next game stand out of the wall like keys
  function tiles(p) {
    for (let i = 0; i < 5; i++) {
      const x0 = p.tx(i),
        on = i < p.n && i < p.word.length,
        l = p.word[i],
        gold = ('CAT'.includes(l) && p.word.startsWith('CAT')) || ('CAT'.includes(l) && p.say === 'odd');
      for (let y = 0; y < p.sh; y++)
        for (let x = 0; x < p.s; x++) {
          const n = id(x0 + x, p.y0 + y),
            cor = (x === 0 || x === p.s - 1) && (y === 0 || y === p.sh - 1),
            g = gold ? C.butter : C.white,
            f =
              !on || cor
                ? p.f[n]
                : g < C.navy
                  ? face(3, p.type + 'CATER'.indexOf(l), g, C.navy)
                  : face(3, p.type + 'CATER'.indexOf(l), g, C.navy);
          to[n] = on && !cor ? 1.9 : 0;
          if (want[n] !== f) {
            want[n] = f;
            due[n] = time + y * 0.02 + x * 0.012 + Math.random() * 0.04;
            spin[n] = 2;
          }
        }
    }
  }
  function cheer(p) {
    const n0 = p.n;
    p.say = 'done';
    p.k = 0;
    const col = n0 === 5 ? [C.butter, C.white, C.navy, C.coral] : [C.butter, C.white],
      cx = p.x0 + n0 * p.s * 0.54,
      cy = p.y0 + p.sh / 2,
      r = n0 === 5 ? 60 : 22;
    every((x, y, n) => {
      const d = Math.hypot(x - cx, (y - cy) * ch);
      if (d > r || long(want[n])) return;
      ring(
        n,
        d * 0.016,
        dot((4 + Math.random() * 11) | 0, p.ground, col[(Math.random() * col.length) | 0]),
        0.55 + d * 0.012,
      );
    });
    waves.push({ x: cx, y: cy, r: 0, v: 42, p: n0 === 5 ? 1 : 0.6, f: 0, max: r });
    sound?.chime(n0);
    for (let i = 0; i < 5; i++)
      for (let y = 0; y < p.sh; y++)
        for (let x = 0; x < p.s; x++) {
          const n = id(p.tx(i) + x, p.y0 + y);
          if (i < n0) {
            want[n] = p.f[n];
            to[n] = 0;
            due[n] = time + 1 + Math.random() * 0.5;
            spin[n] = 1;
          }
        }
  }
  const back2 = [],
    ring = (n, t, f, hold) => {
      back2.push([time + t, n, f, time + t + hold]);
    };
  function strip() {
    const m = document.querySelector('.mast'),
      t = (m.querySelector('h1')?.textContent || '').trim(),
      w = t.length < 6 ? t.toUpperCase() : '',
      hh = Math.max(3, H - 3),
      k = t.length % 3;
    return {
      el: m,
      ground: [C.pink, C.cream, C.bottle][w ? 0 : k],
      ink: C.wine,
      side: ['coral', 'butter', 'mint'][w ? 0 : k],
      swell: 1.6,
      big: w
        ? [
            ((bw) => {
              const h = Math.min(hh - 1, Math.round(((bw / w.length) * 1.55) / ch));
              return { t: w, x: tall ? 2 : 4, y: Math.round((H - h) / 2), w: bw, h, up: 2.2 };
            })(Math.min(W - (tall ? 4 : 8), Math.round(hh * ch * w.length * 0.82))),
          ]
        : [],
      back(p) {
        drift(p, p.ground, [C.rose, C.bone, C.moss][w ? 0 : k], 9, 3, 8);
      },
      t: 0,
      live(tt, first, dt) {
        const p = now;
        p.t += dt || 0;
        if ((p.tick = (p.tick || 0) + 1) % 3 && !first) return;
        if (!w) {
          if (p.ground === C.bottle) {
            const y0 = Math.max(0, H - 11);
            film(-MX, y0, TW, H - y0 - 1, train(TW, H - y0 - 1, ch, p.t + 4));
          } else film(-MX, -MY, TW, TH, sea(TW, TH, tall, tt));
        }
      },
    };
  }

  // ---- mechanics ----
  const mouse = { x: 0, y: 0, on: false },
    fx = { blast: [0, 0, 1], age: 99, flash: 0, glow: null, shake: 0 },
    lean = { x: 0, y: 0, tx: 0, ty: 0 },
    men = new Float32Array(12),
    side = [0.5, 0.2, 0.1];
  let clicks = 0,
    typed = '',
    typedT = 0,
    sound = null,
    waves = [],
    hole = [0, 0, 0, 0];
  const filler = (i) => {
    const p = now,
      r = Math.random(),
      w = want[i];
    if (long(w) && p.lines?.length)
      return plate(
        p.lines[(((w >>> 4) & 511) * 7 + spin[i] * 3) % p.lines.length],
        (w >>> 3) & 1,
        (w >>> 13) & 31,
        (w >>> 18) & 31,
      );
    return r < 0.3
      ? solid(p.ground)
      : r < 0.62
        ? dot((2 + Math.random() * 12) | 0, p.ground, p.ink)
        : glyph(CHARS[(17 + Math.random() * 62) | 0], p.ground, p.ink);
  };
  // the long slow swell: crests that cross the wall, pushing modules out and lifting the cards on them
  const crest = (x, y, t) => {
    const a =
      Math.sin(x * 0.13 + y * 0.09 - t * 0.62) * 0.6 + Math.sin(x * 0.045 - y * 0.16 + t * 0.38) * 0.5 + 0.12;
    return a > 0 ? a * a : 0;
  };
  function heave(dt) {
    const amp = now.swell || 0,
      F = B.F,
      D = B.D,
      mx = mouse.x,
      my = mouse.y,
      press = mouse.on && (u < BACK - 0.4) | band && mouse.on,
      st = still || (pinned !== null && !world?.moving);
    for (let y = -MY, n = 0; y < H + MY; y++)
      for (let x = -MX; x < W + MX; x++, n++) {
        const c = now.calm[n];
        let k = to[n];
        if (c > 0.01) {
          const w = crest(x, y, time) * c * amp;
          k += w;
          soft[n] = w * 0.34;
          if (press) {
            const d = ((x - mx) ** 2 + ((y - my) * ch) ** 2) / 20;
            if (d < 5) k += 1.7 * c * Math.exp(-d);
          }
        } else soft[n] = 0;
        if (time < due[n] && !st) k = out[n];
        outV[n] += ((k - out[n]) * 60 - outV[n] * 11) * dt;
        out[n] += outV[n] * dt;
        const g =
          hole[2] > 0 && Math.hypot(x + 0.5 - hole[0], (H - y - 0.5) * ch - hole[1]) < hole[2] ? 1 : 0;
        away[n] =
          away[n] === g
            ? g
            : dt < 0.001
              ? g
              : g
                ? Math.min(1, away[n] + dt * 3.5)
                : Math.max(0, away[n] - dt * 3.5);
        F[n * 5 + 3] = gone[n] ? 1 : away[n];
        F[n * 5 + 4] = D[n * 2] = out[n];
      }
    shadeIn();
  }
  // how high the ground is round each module, for the soft shade in the valleys
  let row = null;
  function shadeIn() {
    const D = B.D;
    if (!row || row.length !== N) row = new Float32Array(N);
    for (let y = 0; y < TH; y++) {
      let s = 0;
      const o = y * TW;
      for (let x = -2; x < 3; x++) s += out[o + clamp(x, 0, TW - 1)];
      for (let x = 0; x < TW; x++) {
        row[o + x] = s / 5;
        s += out[o + Math.min(TW - 1, x + 3)] - out[o + Math.max(0, x - 2)];
      }
    }
    for (let x = 0; x < TW; x++) {
      let s = 0;
      for (let y = -2; y < 3; y++) s += row[clamp(y, 0, TH - 1) * TW + x];
      for (let y = 0; y < TH; y++) {
        D[(y * TW + x) * 2 + 1] = s / 5;
        s += row[Math.min(TH - 1, y + 3) * TW + x] - row[Math.max(0, y - 2) * TW + x];
      }
    }
  }
  function step(dt, whole = true) {
    time += dt;
    const I = B.I,
      F = B.F,
      g = 105;
    if (whole) clicks = 0;
    for (let k = back2.length; k--;) {
      const b = back2[k];
      if (b[0] !== null && time >= b[0]) {
        want[b[1]] = b[2];
        due[b[1]] = 0;
        b[0] = null;
      } else if (b[0] === null && time >= b[3]) {
        if (want[b[1]] === b[2]) want[b[1]] = now.f[b[1]];
        back2[k] = back2[back2.length - 1];
        back2.pop();
      }
    }
    for (let k = waves.length; k--;) {
      const w = waves[k],
        r0 = w.r;
      w.r += dt * w.v;
      w.p *= Math.exp(-dt * (w.back ? 0.55 : 1.5));
      const y0 = Math.max(-MY, Math.floor(w.y - w.r / ch)),
        y1 = Math.min(H + MY - 1, Math.ceil(w.y + w.r / ch));
      for (let y = y0; y <= y1; y++)
        for (let x = Math.max(-MX, Math.floor(w.x - w.r)); x <= Math.min(W + MX - 1, w.x + w.r); x++) {
          const d = Math.hypot(x - w.x, (y - w.y) * ch);
          if (d > r0 && d <= w.r) {
            const n = id(x, y);
            if (!long(want[n])) outV[n] += (w.back ? -60 : 17) * w.p;
            if (Math.random() < Math.min(1, w.p * w.f) && !spin[n] && th[n] === PI && !long(want[n])) {
              spin[n] = w.n || 1;
              due[n] = 0;
              if (!w.n) kick[n] = 1;
            } else liftV[n] += 9 * w.p;
          }
        }
      if (w.r > w.max || w.p < 0.05) waves.splice(k, 1);
    }
    for (let i = 0, j = 0; i < N; i++, j += 5) {
      let t = th[i];
      if (gone[i]) {
        if (time < gone[i]) continue;
        gone[i] = 0;
        I[j] = I[j + 1] = solid(now.ground);
        t = th[i] = 0;
        om[i] = 0;
        I[j + 1] = want[i];
      }
      if (t < PI || om[i] !== 0) {
        let w = om[i];
        w += (g * Math.sin(Math.max(t, 0.22)) + 16) * dt;
        t += w * dt;
        if (t >= PI) {
          t = PI;
          clicks++;
          if (w > 9) {
            w = -w * 0.2;
            t = PI - 0.001;
          } else w = 0;
        }
        om[i] = w;
        th[i] = t;
        F[j + 2] = t;
        continue;
      }
      if (time >= due[i] && (spin[i] || I[j + 1] !== want[i])) {
        I[j] = I[j + 1];
        if (spin[i]) {
          spin[i]--;
          I[j + 1] = kick[i] ? accent(i) : filler(i);
          delete kick[i];
        } else I[j + 1] = want[i];
        th[i] = 0;
        om[i] = long(I[j + 1]) ? 6.4 : 5 + Math.random() * 3;
        F[j + 2] = 0;
        continue;
      }
      let l = lift[i],
        v = liftV[i];
      const lg = long(want[i]),
        rest = lg ? 0 : soft[i];
      if (lg) {
        const a = long(want[i - 1]) ? lift[i - 1] : l,
          b = long(want[i + 1]) ? lift[i + 1] : l;
        if (a > 0.001 || b > 0.001) v += ((a + b) * 0.5 - l) * 420 * dt;
      }
      if (l > 0.0005 || v > 0.01 || rest > 0.004) {
        v += ((rest - l) * 95 - v * (lg ? 10 : 7)) * dt;
        l += v * dt;
        if (l < 0) {
          l = 0;
          v = -v * 0.25;
        }
        if (l > 0.95) {
          l = 0.95;
          v = 0;
        }
        lift[i] = l;
        liftV[i] = v;
        F[j + 2] = PI - l;
      } else if (F[j + 2] !== PI) F[j + 2] = PI;
    }
    if (!whole) return;
    if (clicks) sound?.clack(clicks);
    fx.age += dt;
    fx.flash *= Math.exp(-dt * 5);
    fx.shake *= Math.exp(-dt * 4);
    lean.x += (lean.tx - lean.x) * Math.min(1, dt * 3);
    lean.y += (lean.ty - lean.y) * Math.min(1, dt * 3);
    for (let i = 0; i < 3; i++) {
      const sp = [4.6, -5.4, 3.6][i],
        L = W + 90,
        x = ((((time * sp + i * 58 + 46) % L) + L) % L) - 20;
      men.set([x, i, [0.62, 0.7, 0.52][i] * (tall ? 0.6 : 1), time * Math.abs(sp) * 0.85 + i], i * 4);
    }
    if (typed && time > typedT) {
      typed = '';
      if (input) input.value = '';
      flipTo(page, W / 2, H / 2, 0.012);
    }
    now.live?.(time, false, dt);
    if (typed) overlay();
  }
  const accent = (i) => {
    const p = now,
      f = want[i],
      g = (f >>> 13) & 31,
      k = (f >>> 18) & 31;
    return (f & 7) === 1
      ? Math.random() < 0.4
        ? solid([C.butter, C.mint, C.coral, C.cobalt, C.cream][(Math.random() * 5) | 0])
        : dot(15 - ((f >>> 3) & 15), g, k === g ? p.ink : k)
      : (f & 7) === 0 || long(f)
        ? turn(f)
        : (f & 7) === 3
          ? face(3, (f >>> 3) & 1023, C[['butter', 'mint', 'coral', 'sky'][i % 4]], k)
          : solid([C.butter, C.mint, C.coral, C.cream][i % 4]);
  };
  function flipTo(q, ox, oy, v = 0.02) {
    page = q;
    now = fronts[q];
    ready(now);
    back2.length = 0;
    waves.length = 0;
    fx.glow = null;
    const far = (x, y) => Math.hypot((x - ox) * 0.55, (y - oy) * ch);
    every((x, y, i) => {
      want[i] = now.f[i];
      to[i] = now.r[i];
      due[i] = time + far(x, y) * v + Math.random() * 0.07;
      spin[i] = 1 + ((Math.random() * 2.4) | 0);
      if (gone[i]) gone[i] = Math.min(gone[i], due[i]);
    });
    now.t = 0;
    now.enter?.(now);
    now.live?.(time, true, 0);
    every((x, y, i) => {
      if (long(want[i])) {
        spin[i] = 2;
        if (x > -MX && long(want[i - 1]) && ((want[i - 1] >>> 4) & 511) === ((want[i] >>> 4) & 511))
          due[i] = Math.max(due[i - 1], time + 0.001);
      }
      if (due[i] <= time) due[i] = time + far(x, y) * v;
    });
  }
  // whatever is typed takes over the middle of the wall until it is left alone
  let input = null,
    said = null;
  function say(s) {
    typed = s.slice(0, 24);
    typedT = time + 9;
    if (!typed.trim()) {
      typedT = time;
      return;
    }
    const L = wrap(
        typed.trim(),
        Math.max(
          tall ? 6 : 9,
          Math.ceil(typed.trim().length / 3),
          ...typed
            .trim()
            .split(/\s+/)
            .map((w) => w.length),
        ),
      ).slice(0, 3),
      top = 4,
      bot = H - 6,
      h = Math.min(tall ? 13 : 19, Math.floor((bot - top) / L.length) - 1),
      y0 = Math.round((top + bot - L.length * (h + 1)) / 2),
      n = Math.max(...L.map((l) => l.length)),
      cwid = Math.min((W - 6) / n, h * ch * 0.95);
    said = raster(
      L.map((t, i) => ({
        t,
        x: W / 2 - (t.length * cwid) / 2,
        y: y0 + i * (h + 1),
        w: Math.max(3, t.length * cwid),
        h,
      })),
    );
    said.y0 = top - 1;
    said.y1 = bot;
    overlay(true);
  }
  function overlay(all) {
    const g0 = now.ground === C.orange ? C.ivory : now.ground;
    for (let y = said.y0; y < said.y1; y++)
      for (let x = 0; x < W; x++) {
        const n = id(x, y),
          f = said(x, y, now.ink, g0);
        to[n] = f === solid(g0) ? 2.6 : f === solid(now.ink) ? 0 : 1.3;
        if (want[n] !== f) {
          want[n] = f;
          if (all) due[n] = time + Math.random() * 0.12;
        }
      }
  }

  // ---- where you stand ----
  const topOf = (s) => s.getBoundingClientRect().top + scrollY,
    show = () => {
      const s = clamp(Math.round(u), 0, secs.length - 1);
      secs.forEach((e, i) => e.classList.toggle('on', i === s));
    },
    sunny = () => 0.8 + 0.2 * Math.sin(time * 0.11 + 1);
  let tops = [];
  const at = () => {
    if (band) return 0;
    if (pinned !== null) return clamp(pinned, 0, secs.length - 1);
    const y = scrollY;
    if (!tops.length) tops = secs.map(topOf);
    let k = 0;
    while (k < tops.length - 2 && y >= tops[k + 1] - 1) k++;
    const f = clamp((y - tops[k]) / Math.max(1, tops[k + 1] - tops[k]));
    return k + smooth(0.24, 0.94, f);
  };
  const frontOf = (v) => (BACK < 0 || band ? 0 : v < BACK - 0.28 ? Math.min(BACK - 1, Math.round(v)) : BACK);
  // the resting places in front are found by backing away until the whole page fits; the ones behind are simply chosen
  let rests = [],
    keysIn,
    keysOut,
    ends = null,
    iron = null;
  function backdrop() {
    const p = fronts.find((q) => q.bombs),
      bx = p.cx,
      by = (H - p.cy) * ch;
    iron = hall({ W, H, mx: MX, my: MY, ch, tall, door: { x: bx, y: by, r: tall ? 8.5 : 11.5 } });
    B.build(iron.V);
    const F = tall ? 0.62 : 0.54,
      T = tall
        ? [
            [-9, 4],
            [8, -3],
            [-7, 3],
            [8, -3],
            [0, 0],
            [-8, 2],
          ]
        : [
            [-16, 5],
            [13, -4],
            [-13, 4],
            [13, -5],
            [0, 0],
            [-15, 3],
          ];
    rests = T.map(([y, q], i) =>
      pose({
        yaw: y / 57.3,
        pitch: q / 57.3,
        fov: F,
        aspect: vw / vh,
        box: [0, 0, W, H * ch],
        fill: i ? 0.985 : tall ? 0.975 : 1.02,
      }),
    );
    tops = [];
    const a = look(rests[BACK - 1]),
      z = look(rests[BACK + 1]),
      Hw = H * ch,
      f = iron.deck,
      x1 = iron.x0;
    hole[0] = bx;
    hole[1] = by;
    ends = tall
      ? { eye: [bx + 19, f + 11, -21], at: [bx - 3, f + 13.5, -4] }
      : { eye: [bx + 27, f + 9.5, -20.5], at: [bx - 19, f + 12.5, -6.5] };
    keysIn = [
      [0, a.eye, a.at],
      [0.3, [bx - 1, by, 26], [bx, by, -6]],
      [0.44, [bx + 1, by - 0.5, 6], [bx - 1, by - 1, -14]],
      [0.56, [bx + 6, mix(by, ends.eye[1], 0.4), -5.5], [bx - 12, by - 3, -15]],
      [0.76, [mix(bx, ends.eye[0], 0.75), ends.eye[1] + 1, -17.5], [bx - 24, f + 13, -9]],
      [1, ends.eye, ends.at],
    ];
    keysOut = [
      [0, ends.eye, ends.at],
      [0.3, [W * 0.42, f + 10, -15], [-10, f + 14, -9]],
      [0.5, [x1 - 7, f + 11, -11], [x1 - 16, f + 14, 6]],
      [0.6, [x1 - 14, f + 13, 1], [x1 - 1, f + 17, 30]],
      [0.71, [x1 - 14, f + 17, 14], [x1 + 14, f + 19, 26]],
      [0.84, [x1 + 2, Hw * 0.55, 52], [W * 0.4, Hw * 0.5, 0]],
      [1, z.eye, z.at],
    ];
    sign();
  }
  function eyeAt(v) {
    const i = Math.min(BACK + 0, Math.floor(v)),
      e = v - i,
      F = tall ? 0.62 : 0.54;
    if (band) return { ...look(rests[0], lean.x * 0.07, lean.y * 0.05), fov: F };
    const L = [lean.x * 0.085, lean.y * 0.05];
    let r;
    if (i < BACK - 1 || e < 0.0005 || i > BACK) {
      const a = rests[Math.min(rests.length - 1, i)],
        b = rests[Math.min(rests.length - 1, i + 1)],
        s = Math.sin(Math.PI * e),
        k = i % 2 ? 1 : -1;
      if (i === BACK) r = { eye: [...ends.eye], at: [...ends.at] };
      else
        r = look(
          e
            ? {
                at: a.at.map((q, j) => mix(q, b.at[j], e)),
                yaw: mix(a.yaw, b.yaw, e) + k * 0.78 * s ** 1.6,
                pitch: mix(a.pitch, b.pitch, e) - 0.2 * s,
                d: Math.exp(mix(Math.log(a.d), Math.log(b.d), e)) * (1 - 0.4 * s),
              }
            : a,
          ...L,
        );
    } else r = along(i === BACK - 1 ? keysIn : keysOut, e);
    if (i === BACK || (e >= 0.0005 && i >= BACK - 1)) {
      const w = i === BACK && e < 0.0005 ? 1 : 1 - Math.abs(e - 0.5) * 2,
        q = i === BACK && e < 0.0005 ? 1 : 0.4;
      r.at = [
        r.at[0],
        r.at[1] + lean.y * 3 * q,
        r.at[2] + lean.x * 3.2 * q * (i === BACK - 1 && e < 0.5 ? 0 : -1),
      ];
    }
    if (fx.shake > 0.01) {
      const k = fx.shake * 0.5;
      r.eye = r.eye.map((q, j) => q + Math.sin(time * [71, 83, 67][j]) * k);
    }
    const w2 = Math.max(0, 1 - Math.abs(v - BACK) * 1.9);
    r.fov = mix(F, tall ? 1.02 : 0.84, BACK < 0 ? 0 : smooth(0, 1, w2));
    return r;
  }
  // the sign behind the wall: real words on an iron plate, hung across the way
  let plateAt = null;
  function sign() {
    const e = document.querySelector('.sign');
    if (!e) return;
    const px = tall ? Math.min(330, vw - 40) : 500;
    e.style.width = px + 'px';
    const E = ends.eye,
      L = [ends.at[0] - E[0], ends.at[2] - E[2]],
      l = Math.hypot(...L),
      fx0 = L[0] / l,
      fz0 = L[1] / l,
      d = tall ? 20 : 29,
      wU = tall ? 8.6 : 17,
      k = wU / px,
      hU = e.offsetHeight * k,
      off = tall ? 0 : 8.6,
      c0 = [E[0] + fx0 * d - fz0 * off, E[2] + fz0 * d + fx0 * off],
      tilt = tall ? 0 : 0.1,
      s = -(-fz0 * Math.cos(tilt) + fx0 * Math.sin(tilt)),
      c = -(fx0 * Math.cos(tilt) + fz0 * Math.sin(tilt)),
      x = c0[0] + (s * wU) / 2,
      z0 = c0[1] + (c * wU) / 2,
      y = iron.deck + 2.4 + hU;
    plateAt = { o: [x, y, z0], du: [-s * k, 0, -c * k], dv: [0, -k, 0], w: wU, h: hU };
    const A = [x, y, z0],
      P = (d, h, t) => [A[0] - s * d + c * t, A[1] - h, A[2] - c * d - s * t],
      q = (a1, b1, c1, d1, n, m) => {
        for (const v of [a1, b1, c1, a1, c1, d1]) iron.V.push(...v, ...n, m, 0, 0, 0, 0);
      },
      m = 0.55,
      slab = (d0, h0, d1, h1, t0, t1, mat) => {
        q(P(d0, h1, t1), P(d1, h1, t1), P(d1, h0, t1), P(d0, h0, t1), [c, 0, -s], mat);
        q(P(d0, h0, t0), P(d1, h0, t0), P(d1, h1, t0), P(d0, h1, t0), [-c, 0, s], mat);
        q(P(d0, h0, t0), P(d0, h0, t1), P(d1, h0, t1), P(d1, h0, t0), [0, 1, 0], mat);
        q(P(d0, h1, t0), P(d0, h1, t1), P(d1, h1, t1), P(d1, h1, t0), [0, -1, 0], mat);
        q(P(d0, h0, t0), P(d0, h1, t0), P(d0, h1, t1), P(d0, h0, t1), [s, 0, c], mat);
        q(P(d1, h0, t0), P(d1, h1, t0), P(d1, h1, t1), P(d1, h0, t1), [-s, 0, -c], mat);
      };
    iron.V.length = iron.V.length0 ??= iron.V.length;
    slab(-m, -m, wU + m, hU + m, -0.5, -0.08, 8);
    slab(-m - 0.22, -m - 0.22, wU + m + 0.22, -m, -0.6, 0.02, 4);
    slab(-m - 0.22, hU + m, wU + m + 0.22, hU + m + 0.22, -0.6, 0.02, 4);
    slab(-m - 0.22, -m, -m, hU + m, -0.6, 0.02, 4);
    slab(wU + m, -m, wU + m + 0.22, hU + m, -0.6, 0.02, 4);
    for (const d of [1, wU - 1]) slab(d - 0.16, hU + m, d + 0.16, hU + 2.4, -0.42, -0.14, 1);
    B.build(iron.V);
  }
  let cam = null;
  const lampU = new Float32Array(20),
    hex = (c) => [...B.pal.slice(C[c] * 3, C[c] * 3 + 3)];
  function render(dt = 0.016) {
    const e = eyeAt(u),
      g = fx.glow;
    cam = flat(e, vw / vh, tall ? 0.5 : 0.6, 460);
    const want3 = hex(now.side || 'coral'),
      k = pinned !== null || still ? 1 : 1 - Math.exp(-dt * 3);
    for (let i = 0; i < 3; i++) side[i] += (want3[i] - side[i]) * k;
    const behind = !band && e.eye[2] < -0.6;
    if (iron)
      (iron.near ??= iron.lamps
        .slice()
        .sort((a, b) => Math.abs(a[0] - ends.at[0]) - Math.abs(b[0] - ends.at[0]))
        .slice(0, 5)).forEach((l, i) => lampU.set([...l, 0.95 + 0.05 * Math.sin(time * 11 + i * 4)], i * 4));
    B.draw({
      time,
      eye: e.eye,
      vp: cam.vp,
      sunny: sunny(),
      men,
      blast: g && fx.age > 1 ? [g[0], g[1], fx.blast[2]] : fx.blast,
      age: fx.age,
      flash: g && fx.age > 1 ? 0.55 + 0.2 * Math.random() : fx.flash,
      side,
      tint: hex(NAME[now.ground]),
      still: still || pinned !== null,
      lamps: lampU,
      hole: [hole[0], hole[1], hole[2], 1],
      behind,
      shade: !lite || n % 3 === 0,
      px: (cv.height / Math.tan(e.fov / 2)) * 0.5,
    });
    overlayAt(e);
  }
  // the page's own words are moved with the wall, so they lie on the cards that spell them from wherever you look
  const boards = secs.map((s) => s.querySelector('.board'));
  function overlayAt() {
    if (band) return;
    const s = clamp(Math.round(u), 0, secs.length - 1),
      b = boards[s];
    if (s !== BACK && BACK >= 0) {
      const g = boards[BACK].querySelector('.sign');
      if (!g.classList.contains('away')) g.classList.add('away');
    }
    if (s === BACK) {
      const g = b.querySelector('.sign'),
        f = clamp(2.4 - Math.abs(u - BACK) * 9);
      g.style.opacity = f;
      const m = f > 0 && plateAt ? cam.css(plateAt.o, plateAt.du, plateAt.dv, vw, vh) : '';
      if (m) g.style.transform = m;
      g.classList.toggle('away', !m);
    } else {
      const m = cam.css([0, H * ch, 0], [1 / cw, 0, 0], [0, -1 / cw, 0], vw, vh, [
        [0, 0],
        [vw, 0],
        [vw, vh],
        [0, vh],
      ]);
      b.style.transform = m || 'scale(0)';
    }
  }
  // stills: a ribbon of cards caught on the way down
  function caught() {
    every((x, y, i) => {
      const f = want[i],
        q = x / W + (y / H) * 0.42,
        k = (q - (tall ? 0.7 : 0.955)) / 0.11;
      if (k > 0 && k < 1 && (f & 7) === 1) {
        const a = clamp(k + (Math.random() - 0.5) * 0.34, 0.06, 0.97) * PI;
        B.I[i * 5] = solid([C.butter, C.coral, C.cream, C.mint, C.butter, C.cobalt][(Math.random() * 6) | 0]);
        B.I[i * 5 + 1] = f;
        B.F[i * 5 + 2] = a;
      }
    });
  }
  function settle() {
    for (let i = 0; i < N; i++) {
      B.I[i * 5] = B.I[i * 5 + 1] = want[i];
      B.F[i * 5 + 2] = PI;
      th[i] = PI;
      om[i] = 0;
      spin[i] = 0;
      gone[i] = 0;
      due[i] = 0;
      lift[i] = liftV[i] = 0;
      const w = crest((i % TW) - MX, ((i / TW) | 0) - MY, time) * now.calm[i] * (now.swell || 0);
      out[i] = to[i] + w;
      soft[i] = w * 0.34;
      outV[i] = 0;
      if (!long(want[i])) {
        lift[i] = soft[i];
        B.F[i * 5 + 2] = PI - soft[i];
      }
    }
    opening();
    heave(0.0001);
  }
  // the way through: a round door in the wall where the bomb was
  function opening() {
    if (band || BACK < 0) return;
    const v = u - (BACK - 1);
    hole[2] = (tall ? 8.5 : 11.5) * smooth(0.1, 0.4, v) * (1 - smooth(1.42, 1.62, v));
    if (hole[2] < 0.05) hole[2] = 0;
  }
  let lite = false,
    last = 0,
    raf = 0,
    slow = 0,
    n = 0,
    live = true,
    lx = 0,
    ly = 0,
    world = null;
  function walk(dt) {
    const v = at();
    if (Math.abs(v - u) > 1.3) u = v - Math.sign(v - u) * 0.3;
    u += (v - u) * (1 - Math.exp(-dt * 7));
    if (Math.abs(v - u) < 0.0006) u = v;
    const q = frontOf(u);
    if (q !== page && !band) {
      typed = '';
      flipTo(
        q,
        q === BACK || page === BACK ? hole[0] : mouse.on ? mouse.x : W / 2,
        q === BACK || page === BACK ? H / 2 : q > page ? H : 0,
      );
    }
    show();
    opening();
  }
  function frame(t) {
    raf = 0;
    if (!live || document.hidden) return;
    const gap = Math.max(0, t - last),
      dt = gap > 1500 ? 0.02 : clamp(gap / 1000, 0.002, 0.16);
    last = t;
    if (gap < 1500 && ++n > 4) {
      slow = slow * 0.85 + gap * 0.15;
      if (slow > 32 && n % 12 === 0) {
        if (dprS > 0.42) {
          dprS = Math.max(0.4, dprS * clamp(Math.sqrt(30 / slow), 0.6, 0.9));
          size();
        } else lite = true;
      }
    }
    if (!band) walk(dt);
    const steps = Math.max(1, Math.round(dt / 0.009));
    for (let i = 1; i < steps; i++) step(dt / steps, false);
    step(dt / steps);
    if (steps > 1) {
      now.t !== undefined && (now.t += dt - dt / steps);
      now.k !== undefined && (now.k += dt - dt / steps);
    }
    for (let i = 0, q = Math.ceil(dt / 0.034); i < q; i++) heave(dt / q);
    render(dt);
    raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (!raf && live && !document.hidden && !still && pinned === null) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  if (band) {
    layout();
    rests = [
      pose({
        yaw: tallBand() ? -0.1 : -0.16,
        pitch: 0.1,
        fov: 0.54,
        aspect: vw / vh,
        box: [0, 0, W, H * ch],
        fill: 1.06,
      }),
    ];
  } else layout();
  function tallBand() {
    return vw < 620;
  }
  show();
  root.classList.add('lit');
  tops = [];
  if (!band) {
    sign();
    if (pinned === null && u !== at()) {
      u = at();
      page = frontOf(u);
      now = fronts[page];
      ready(now);
      every((x, y, i) => {
        want[i] = now.f[i];
        to[i] = now.r[i];
      });
      show();
    }
  }
  if (still || pinned !== null) render();
  let rt = 0,
    w0 = vw,
    h0 = vh,
    here0 = null;
  addEventListener('resize', () => {
    clearTimeout(rt);
    tops = [];
    if (here0 === null && Math.abs(u - Math.round(u)) < 0.02) here0 = Math.round(u);
    rt = setTimeout(() => {
      const w = cv.clientWidth,
        h = cv.clientHeight;
      if (Math.abs(w - w0) < 2 && (Math.abs(h - h0) < 2 || (document.activeElement === input && input)))
        return;
      w0 = w;
      h0 = h;
      if (!band && pinned === null && here0 && Math.round(at()) !== here0) {
        tops = [];
        scrollTo({ top: topOf(secs[here0]) + 2, behavior: 'instant' });
      }
      here0 = null;
      layout();
      if (band)
        rests = [
          pose({
            yaw: tallBand() ? -0.1 : -0.16,
            pitch: 0.1,
            fov: 0.54,
            aspect: vw / vh,
            box: [0, 0, W, H * ch],
            fill: 1.06,
          }),
        ];
      still || pinned !== null ? render() : wake();
    }, 150);
  });
  if (!band) {
    input = document.querySelector('.type');
    if (!still)
      input?.addEventListener('input', () => {
        input.value ? say(input.value) : (typedT = 0);
        wake();
      });
    document.querySelector('.ask')?.addEventListener('submit', (e) => {
      e.preventDefault();
      input.blur();
    });
    addEventListener('keydown', (e) => {
      if (
        typed &&
        page &&
        !still &&
        (e.key === 'Backspace' || (e.key === ' ' && !e.target.closest('.page.on :is(a, button)')))
      ) {
        e.preventDefault();
        say(e.key === ' ' ? typed + ' ' : typed.slice(0, -1));
        return;
      }
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.key.length !== 1 ||
        e.key === ' ' ||
        e.target.closest('input,textarea') ||
        still
      )
        return;
      if (page === 0) input.focus({ preventScroll: true });
      else {
        typed += e.key;
        say(typed);
      }
    });
    document.querySelector('[data-fuse]')?.addEventListener('click', () => still || fuse());
    $('[data-take]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = fronts.find((q) => q.sh);
        if ((p.say && p.say !== 'odd') || p.state === 'blown' || still) return;
        p.say = b.dataset.take;
        p.word = p.say.toUpperCase();
        p.n = 3;
        p.k = 0;
        tiles(p);
      }),
    );
    const sb = document.querySelector('[data-sound]');
    sb?.addEventListener('click', () => {
      const on = !sound;
      sb.setAttribute('aria-pressed', on);
      sound = on ? noises() : (sound.stop(), null);
      relabel(sb, on ? 'Sound off' : 'Sound on');
    });
    document.querySelector('[data-turn]')?.addEventListener('click', () => {
      const x0 = clamp(hole[0] - (tall ? 10 : 15) - Math.random() * 5, 0, W),
        y0 = H * (0.42 + Math.random() * 0.25);
      if (!still) {
        run(x0, y0);
        return wake();
      }
      jump(BACK);
      every((x, y, n) => {
        if (Math.hypot(x - x0, (y - y0) * ch) < 16) {
          B.I[n * 5] = accent(n);
          B.I[n * 5 + 1] = accent(n);
        }
      });
      render();
    });
    // pointing at a line brings up its picture
    for (const [a, on] of [
      ['pointerover', 1],
      ['pointerout', 0],
      ['focusin', 1],
      ['focusout', 0],
    ])
      document.addEventListener(a, (e) => {
        const li = e.target.closest?.('li'),
          p = fronts.find((q) => q.li?.includes(li));
        if (!p) return;
        p.held = on;
        p.t = 0;
        if (on) {
          const k = p.li.indexOf(li);
          if (p.all) {
            const c = p.pics[k];
            c &&
              c.cells &&
              now === p &&
              !still &&
              waves.push({ x: c.x + c.w / 2, y: c.y + c.h / 2, r: 0, v: 30, p: 0.8, f: 0, max: 16 });
          } else if (still) {
            p.cur = k;
            hang(p, p.pics[k], 0);
            if (now === p) {
              want.set(p.f);
              to.set(p.r);
              mark(p);
              settle();
              render();
            }
          } else turnTo(p, k);
        }
      });
  }
  const run = (x, y) => {
    waves.push({ x, y, r: 0, v: 24, p: 1.4, f: 0.95, n: 5, max: W, back: true });
    sound?.clack(60);
  };
  // where the pointer meets the wall, from whichever side
  const O = band ? cv : root,
    hit = (e) => {
      const r = band ? cv.getBoundingClientRect() : { left: 0, top: 0 },
        q =
          cam &&
          ray(
            cam,
            ((e.clientX - r.left) / vw) * 2 - 1,
            1 - ((e.clientY - r.top) / vh) * 2,
            cam.eye[2] < -1 ? -1.8 : 0,
          );
      return q ? [q[0] - 0.5, H - q[1] / ch - 0.5] : null;
    };
  addEventListener(
    'pointermove',
    (e) => {
      const r = band ? cv.getBoundingClientRect() : { left: 0, top: 0 };
      lean.tx = clamp(((e.clientX - r.left) / vw) * 2 - 1, -1, 1);
      lean.ty = clamp(1 - ((e.clientY - r.top) / vh) * 2, -1, 1);
      const p = hit(e);
      if (!p) {
        mouse.on = false;
        return;
      }
      const [x, y] = p;
      mouse.x = x;
      mouse.y = y;
      mouse.on = true;
      if (still) return;
      const v = Math.min(3, Math.hypot(x - lx, y - ly));
      lx = x;
      ly = y;
      if (v < 0.1) return;
      for (let j = -4; j <= 4; j++)
        for (let i = -5; i <= 5; i++) {
          const X = Math.round(x + i),
            Y = Math.round(y + j);
          if (!inside(X, Y)) continue;
          const d = Math.hypot(i, j * ch);
          if (d < 5.4) {
            const q = id(X, Y);
            liftV[q] += (5.4 - d) * v * 1.1;
            if (d < 1.9 && Math.random() < 0.28 && !spin[q] && th[q] === PI && !long(want[q])) {
              spin[q] = 1;
              due[q] = 0;
              kick[q] = 1;
            }
          }
        }
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', () => {
    mouse.on = false;
    lean.tx = lean.ty = 0;
  });
  addEventListener('pointerdown', (e) => {
    if (still || e.target.closest('a,button,input')) return;
    const p = hit(e);
    if (!p) return;
    if (cam.eye[2] < -1) run(...p);
    else {
      waves.push({ x: p[0], y: p[1], r: 0, v: 46, p: 1, f: 0.8, max: W });
      if (now.fc) {
        now.yawn = time + 0.05;
        sound?.yawn();
      }
    }
    wake();
  });
  const invert = (e, on) => {
    const el = e.target.closest?.('a[data-at],button[data-at]'),
      c = el?.cells;
    if (!c || (still && pinned === null) || !fronts[page]?.el.contains(el) || el.lit === on) return;
    el.lit = on;
    for (let j = 0; j < c.rows; j++)
      for (let i = -1; i <= c.n; i++) {
        const k = id(c.x + i, c.y + j),
          f = now.f[k];
        want[k] = on ? turn(f) : f;
        due[k] = time + (j >> 1) * 0.05;
      }
    wake();
  };
  if (!band)
    for (const [a, b] of [
      ['pointerover', true],
      ['pointerout', false],
      ['focusin', true],
      ['focusout', false],
    ])
      document.addEventListener(a, (e) => invert(e, b));
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('focusin', (e) => {
    const s = e.target.closest('.page');
    if (s && !band && pinned === null) {
      const i = secs.indexOf(s);
      if (Math.round(at()) !== i) scrollTo({ top: topOf(secs[i]) + 2, behavior: 'instant' });
    }
  });
  if (band)
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      wake();
    }).observe(cv);
  const jump = (v) => {
    typed = '';
    fx.age = 99;
    fx.glow = null;
    u = v;
    page = frontOf(v);
    now = fronts[page];
    ready(now);
    show();
    back2.length = 0;
    waves.length = 0;
    want.set(now.f);
    to.set(now.r);
    now.t = undefined;
    now.state = undefined;
    now.n = undefined;
    now.enter?.(now);
    now.live?.(time, true, 0);
    settle();
  };
  // without motion the same things happen, all at once
  const near = () => Math.round(at());
  if (still && !band) {
    const now3 = () => {
        settle();
        render();
      },
      here = () => {
        if (near() !== u) jump(near());
      };
    input?.addEventListener('input', () => {
      jump(near());
      if (input.value.trim()) say(input.value);
      now3();
    });
    document.querySelector('[data-fuse]')?.addEventListener('click', () => {
      here();
      strange(now);
      now3();
    });
    $('[data-take]').forEach((b) =>
      b.addEventListener('click', () => {
        here();
        now.word = b.dataset.take.toUpperCase();
        now.n = now.word.length;
        tiles(now);
        now3();
      }),
    );
  }
  if (still && pinned === null) {
    time = 6;
    now.live?.(time, true, 0);
    if (!band) jump(near());
    settle();
    if (!band && page === 0) caught();
    render();
    addEventListener(
      'scroll',
      () => {
        if (!raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            const q = band ? 0 : near();
            if (q !== u) {
              jump(q);
              if (q === 0) caught();
            }
            render();
          });
      },
      { passive: true },
    );
    if (qs.has('still')) document.title += ' ready';
  } else if (pinned !== null) {
    const go = (v) => {
      scrollTo(0, topOf(secs[clamp(Math.round(v), 0, secs.length - 1)]) + 2);
    };
    world = window.world = {
      moving: true,
      run(k) {
        for (let i = 0; i < k; i++) {
          opening();
          for (let j = 0; j < 5; j++) step(0.01, false);
          now.t !== undefined && (now.t += 0.05);
          now.k !== undefined && (now.k += 0.05);
          step(0.001);
          heave(0.025);
          heave(0.025);
        }
        render();
      },
      flipTo,
      say,
      fuse,
      press: run,
      wave: (x, y) => waves.push({ x, y, r: 0, v: 46, p: 1, f: 0.8, max: W }),
      take: (s) => {
        now.say = s;
        now.word = s.toUpperCase();
        now.n = 3;
        now.k = 0;
        tiles(now);
      },
      get p() {
        return now;
      },
      get u() {
        return u;
      },
      lean,
      mouse,
      turnTo: (k) => turnTo(now, k),
      get cam() {
        return cam;
      },
      B,
      iron,
    };
    window.photograph = (v, k = 10) => {
      pinned = v;
      go(v);
      jump(at());
      world.run(k);
      return W + 'x' + H;
    };
    time = 6;
    photograph(pinned, +(qs.get('warm') || 10));
    document.title += ' ready';
  } else {
    root.classList.add('awake');
    every((x, y, i) => {
      if (!band) {
        B.I[i * 5] = B.I[i * 5 + 1] = solid(now.ground);
        due[i] = 0.15 + (x + MX) * 0.009 + (y + MY) * 0.006 + Math.random() * 0.08;
        spin[i] = (Math.random() * 2) | 0;
        out[i] = 0;
      }
    });
    wake();
  }
}
function go() {
  if (!cv) return;
  if (!innerWidth || !innerHeight || !cv.clientWidth) {
    addEventListener('resize', go, { once: true });
    return;
  }
  start().catch(fail);
}
go();
