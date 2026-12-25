// The cartoon: the full-size drawing a glazier works from. It says where the lead goes, what colour each pane is and what is painted on it.
// Measures are metres from the middle of the sill, y upwards. Nothing here is a picture: the panes are found afterwards, by filling in between the leads.
import { shape, step, span, GL } from './font.js';

import { rng, clamp, mix, TAU } from './kit/shape.js';

/* the glass on the shelf: how much red, green and blue each colour lets through */
export const SHELF = {
  cream: [0.98, 0.82, 0.5],
  milk: [0.98, 0.92, 0.76],
  straw: [1, 0.7, 0.2],
  gold: [0.98, 0.55, 0.07],
  amber: [0.92, 0.3, 0.02],
  ruby: [0.62, 0.012, 0.018],
  rose: [0.9, 0.16, 0.26],
  violet: [0.3, 0.05, 0.58],
  cobalt: [0.012, 0.06, 0.7],
  sky: [0.1, 0.42, 0.86],
  ice: [0.56, 0.82, 0.95],
  navy: [0.008, 0.025, 0.2],
  teal: [0.01, 0.36, 0.42],
  green: [0.03, 0.4, 0.09],
  lime: [0.42, 0.66, 0.08],
  black: [0.006, 0.006, 0.012],
  orange: [1, 0.22, 0.02],
  ivory: [0.93, 0.88, 0.74],
  brown: [0.32, 0.13, 0.03],
  clear: [1, 1, 1],
};
const NAMES = Object.keys(SHELF),
  IX = Object.fromEntries(NAMES.map((n, i) => [n, i + 2])); // 0 is outside, 1 is the burst of sun, which chooses its own colour
const GROUPS = ['none', 'sky', 'letter', 'edge', 'slab', 'studio', 'orb', 'eye', 'head'];

/* where the openings in the stone are */
export function plan(tall) {
  const W = tall ? 4.4 : 10.6,
    half = W / 2,
    open = [],
    eyes = [],
    slabs = [],
    bow = (x, p) => {
      const u = Math.min(1, Math.abs(x) / half);
      return (1 - u ** p) * 0.8 + (1 - u) * 0.2;
    },
    arch = tall ? (x) => 5.55 + 1.75 * bow(x, 2.3) : (x) => 5.41 + 2.25 * bow(x, 2.6);
  const box = (x, y, w, h) => [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    head = (x, y, w, s, a) => {
      const p = [
        [x, y],
        [x + w, y],
      ];
      for (let i = 0; i <= 26; i++) {
        const u = 1 - i / 13;
        p.push([
          x + w / 2 + (u * w) / 2,
          s + (a - s) * ((1 - Math.pow(Math.abs(u), 2.3)) * 0.6 + (1 - Math.abs(u)) * 0.4),
        ]);
      }
      return p;
    };
  let top, scene;
  const slab = (k, x, y, w, h) => {
    slabs.push({ k, x, y, w, h });
    open.push({ kind: 'slab', k, pts: box(x, y, w, h) });
  };
  if (tall) {
    // four small slabs on the left, the studio's tall one on the right
    const m = 0.1,
      big = 2.18,
      w = (W - big - m * 2) / 2,
      h = 1.56,
      y2 = h * 2 + m * 2,
      h2 = 1.14,
      y3 = y2 + h2 + m,
      h3 = 1.0;
    slab('about', -half, h + m, w, h);
    slab('work', -half + w + m, h + m, w, h);
    slab('posts', -half, 0, w, h);
    slab('links', -half + w + m, 0, w, h);
    slab('studio', half - big, 0, big, h * 2 + m);
    scene = [half - big + 0.085, h * 2 + m - 0.085 - 0.3 - 1.3, big - 0.17, 1.3];
    open.push(
      { kind: 'name', word: 'GARG', pts: box(-half, y2, W, h2), at: [-half, y2, W, h2] },
      { kind: 'name', word: 'PRANAV', pts: box(-half, y3, W, h3), at: [-half, y3, W, h3] },
    );
    top = y3 + h3 + m;
  } else {
    const m = 0.13,
      w = (W - m * 5) / 6,
      h = 1.98,
      h2 = 1.62,
      y2 = h + m,
      y3 = y2 + h2 + m,
      X = (i) => -half + i * (w + m);
    slab('about', X(0), 0, w, h);
    slab('work', X(1), 0, w, h);
    slab('studio', X(2), 0, w * 2 + m, h);
    slab('posts', X(4), 0, w, h);
    slab('links', X(5), 0, w, h);
    scene = [X(2) + 0.085, 0.085, 1.8, h - 0.17 - 0.3];
    for (let i = 0; i < 6; i++) {
      const x = X(i);
      open.push(
        i % 5
          ? { kind: 'letter', word: 'GARG'[i - 1], pts: box(x, y2, w, h2), at: [x, y2, w, h2] }
          : { kind: i ? 'moon' : 'sun', pts: box(x, y2, w, h2), at: [x, y2, w, h2] },
      );
      const d = Math.min(i, 5 - i),
        a = y3 + [2.02, 2.73, 3.18][d],
        s = a - [0.62, 0.74, 0.8][d];
      open.push({
        kind: 'letter',
        word: 'PRANAV'[i],
        pts: head(x, y3, w, s, a),
        at: [x, y3 + 0.02, w, [1.52, 2.0, 2.36][d]],
        head: true,
      });
    }
  }
  // the small lights at the top: the biggest circle that fits, then the next, then the next
  const edge = [];
  for (let i = 0; i <= 240; i++) {
    const x = -half + (W * i) / 240;
    edge.push([x, arch(x)]);
  }
  const solid = tall
      ? [[...Array(80)].map((_, i) => [-half + (W * i) / 79, top])]
      : open
          .filter((o) => o.head)
          .map((o) => {
            const p = [];
            o.pts.forEach((a, i) => {
              const b = o.pts[(i + 1) % o.pts.length];
              for (let k = 0; k < 20; k++) p.push([mix(a[0], b[0], k / 20), mix(a[1], b[1], k / 20)]);
            });
            return p;
          }),
    far = (x, y, list) => {
      let d = 9;
      for (const [a, b] of list) d = Math.min(d, Math.hypot(a - x, b - y));
      return d;
    };
  const low = tall ? top : 5.16,
    within = (P, x, y) => {
      let c = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++)
        if (
          P[i][1] > y !== P[j][1] > y &&
          x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
        )
          c = !c;
      return c;
    },
    room = (x, y) => {
      if (x < 0 || x > half || y > arch(x) || y < low) return -1;
      if (open.some((o) => o.head && within(o.pts, x, y))) return -1;
      let d = Math.min(far(x, y, edge), ...solid.map((s) => far(x, y, s))) - 0.085;
      for (const e of eyes)
        d = Math.min(
          d,
          Math.hypot(e.x - x, e.y - y) - e.r - 0.085,
          Math.hypot(e.x + x, e.y - y) - e.r - 0.085,
        );
      if (x > 0.03) d = Math.min(d, x - 0.045);
      return tall ? Math.min(d, 0.74) : d;
    };
  for (let n = 0; n < (tall ? 6 : 10); n++) {
    let best = { r: -1 };
    for (let x = 0; x < half; x += 0.13)
      for (let y = low; y < 7.9; y += 0.13) {
        const d = room(x, y);
        if (d > best.r + (x ? 0.01 : 0)) best = { x, y, r: d };
      }
    for (let k = 0.07; k > 0.006; k *= 0.6)
      for (let i = 0; i < 8; i++) {
        const x = best.x ? best.x + Math.cos((i / 8) * TAU) * k : 0,
          y = best.y + Math.sin((i / 8) * TAU) * k,
          d = room(x, y);
        if (d > best.r) best = { x, y, r: d };
      }
    if (!(best.r > 0.12)) break;
    eyes.push(best);
    if (best.x) eyes.push({ ...best, x: -best.x });
  }
  for (const e of eyes)
    open.push({
      kind: 'eye',
      e,
      pts: [...Array(48)].map((_, i) => [
        e.x + Math.cos((i / 48) * TAU) * e.r,
        e.y + Math.sin((i / 48) * TAU) * e.r,
      ]),
    });
  return {
    tall,
    W,
    H: arch(0) + 0.02,
    arch,
    half,
    open: open.filter((o) => o.pts),
    slabs,
    eyes,
    scene: { kind: 'scene', pts: box(...scene), at: scene, y0: 0 },
    sun: tall ? [0, 2.9] : [0, 1.7],
  };
}

export class Cartoon {
  constructor(pl, px) {
    this.p = pl;
    this.k = px / pl.W;
    this.w = px;
    this.h = Math.round(pl.H * this.k);
    const mk = () => {
      const c = document.createElement('canvas');
      c.width = this.w;
      c.height = this.h;
      return c;
    };
    this.a = mk();
    this.t = mk();
    this.A = this.a.getContext('2d', { willReadFrequently: true });
    this.C = this.t.getContext('2d', { willReadFrequently: true });
    this.C.fillStyle = '#000';
    this.A.fillStyle = '#f00';
    this.A.fillRect(0, 0, this.w, this.h);
    this.C.fillRect(0, 0, this.w, this.h);
    for (const c of [this.A, this.C]) {
      c.setTransform(this.k, 0, 0, -this.k, pl.half * this.k, this.h);
      c.lineJoin = c.lineCap = 'round';
    }
    this.r = rng(77);
    this.cat = 0;
    this.face = 0;
    this.orbs = 0;
    this.taken = 0;
    this.panes = [null];
    this.ids = new Uint16Array(this.w * this.h);
    pl.open.forEach((o) => this.draw(o));
    if (pl.scene) this.draw(pl.scene);
  }
  poly(pts, close = true) {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (close) p.closePath();
    return p;
  }
  circle(x, y, r, a = 0, b = TAU) {
    const p = new Path2D();
    p.arc(x, y, r, a, b);
    return p;
  }
  lead(p, w = 0.015) {
    const c = this.A;
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = '#f00';
    c.lineWidth = w;
    c.stroke(p);
    c.globalCompositeOperation = 'source-over';
  }
  line(x1, y1, x2, y2, w) {
    this.lead(
      this.poly(
        [
          [x1, y1],
          [x2, y2],
        ],
        false,
      ),
      w,
    );
  }
  glass(p, name, group) {
    this.C.fillStyle = `rgb(${name === 'burst' ? 1 : IX[name]},${GROUPS.indexOf(group ?? this.g)},0)`;
    this.C.fill(p);
  }
  ink(p, a = 1, w = 0) {
    const c = this.A;
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = c.strokeStyle = `rgba(0,255,0,${a})`;
    if (w) {
      c.lineWidth = w;
      c.stroke(p);
    } else c.fill(p);
    c.globalCompositeOperation = 'source-over';
  }
  clip(p, f) {
    this.A.save();
    this.C.save();
    this.A.clip(p);
    this.C.clip(p);
    f();
    this.A.restore();
    this.C.restore();
  }
  // letters: the lead runs round the outside, so the strokes stay whole
  glyph(ch, x, y, h, half, colour, { cuts = true, thin = 0.3, lead = 0.022, tall = 1 } = {}) {
    const s = h / 10,
      all = new Path2D(),
      P = shape(ch, half, thin, ch === 'G' ? 0.16 : 0.42).map((l) =>
        this.poly(l.map(([a, b]) => [x + a * s, y + (10 - b) * s * tall])),
      ),
      c = this.A;
    for (const p of P) {
      this.lead(p, lead * 2);
      all.addPath(p);
    }
    c.fillStyle = '#000';
    for (const p of P) {
      c.fill(p);
      this.glass(p, colour, 'letter');
    }
    h *= tall;
    if (cuts)
      this.clip(all, () => {
        const n = Math.round(h / 0.42) + (ch === 'G' ? 1 : 0);
        for (let i = 1; i <= n; i++) {
          const Y = y + h * (i / (n + 1) + (this.r() - 0.5) * 0.1),
            q = (this.r() - 0.5) * 0.3;
          this.line(x - 1, Y - q, x + 2.4, Y + q, 0.012);
        }
      });
  }
  text(str, x, y, w, h, half = 1.15) {
    const T = span(str, half) + half * 2,
      s = Math.min(w / T, h / 13);
    let X = x + (w - T * s) / 2 + half * s;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (GL[ch] && ch !== ' ')
        for (const l of shape(ch, half, 0.22, 0.6))
          this.ink(this.poly(l.map(([a, b]) => [X + a * s, y + (h - 10 * s) / 2 + (10 - b) * s])));
      X += ((GL[ch] || GL[' '])[0] + step(str, i, half)) * s;
    }
    return s * 10;
  }
  // a strip of beads round an opening
  edge(o, b = 0.075, cols = ['ruby', 'ivory', 'green', 'ivory']) {
    const P = o.pts,
      n = P.length,
      cx = P.reduce((s, p) => s + p[0], 0) / n,
      inner = [];
    let area = 0;
    P.forEach((p, i) => {
      const q = P[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
    });
    const sg = Math.sign(area);
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n],
        p = P[i],
        q = P[(i + 1) % n],
        d1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1,
        d2 = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
        n1 = [(-(p[1] - a[1]) / d1) * sg, ((p[0] - a[0]) / d1) * sg],
        n2 = [(-(q[1] - p[1]) / d2) * sg, ((q[0] - p[0]) / d2) * sg],
        m = [n1[0] + n2[0], n1[1] + n2[1]],
        l = m[0] ** 2 + m[1] ** 2 || 1;
      inner.push([p[0] + (m[0] * b * 2) / l, p[1] + (m[1] * b * 2) / l]);
    }
    void cx;
    let run = 0,
      k = 0;
    const stepL = b * 2.6;
    for (let i = 0; i < n; i++) {
      const p = P[i],
        q = P[(i + 1) % n],
        u = inner[i],
        v = inner[(i + 1) % n],
        L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (L > 0.3) {
        const m = Math.max(2, Math.round(L / stepL));
        for (let j = 0; j < m; j++) {
          const A = j / m,
            B = (j + 1) / m;
          this.glass(
            this.poly([
              [mix(p[0], q[0], A), mix(p[1], q[1], A)],
              [mix(p[0], q[0], B), mix(p[1], q[1], B)],
              [mix(u[0], v[0], B), mix(u[1], v[1], B)],
              [mix(u[0], v[0], A), mix(u[1], v[1], A)],
            ]),
            cols[k++ % cols.length],
            'edge',
          );
          this.line(mix(p[0], q[0], A), mix(p[1], q[1], A), mix(u[0], v[0], A), mix(u[1], v[1], A), 0.012);
        }
        run = 0;
      } else {
        this.glass(this.poly([p, q, v, u]), cols[k % cols.length], 'edge');
        run += L;
        if (run > stepL) {
          run = 0;
          k++;
          this.line(q[0], q[1], v[0], v[1], 0.012);
        }
      }
    }
    this.lead(this.poly(inner), 0.013);
    this.lead(this.poly(P), 0.03);
    return inner;
  }
  // the sun behind the name: rays and rings, laid like bricks, right across the stone bars
  burst() {
    const [sx, sy] = this.p.sun,
      tall = this.p.tall,
      cell = tall ? 0.27 : 0.36,
      r = rng(5);
    let R = tall ? 0.3 : 0.42,
      j = 0;
    while (R < (this.p.far ?? (tall ? 5.2 : 6.6))) {
      const R2 = R + cell * (0.75 + r() * 0.55),
        n = Math.max(12, Math.round((TAU * R) / (cell * 1.05) / 4) * 4),
        off = (j % 2) * 0.5;
      this.lead(this.circle(sx, sy, R), 0.011);
      for (let i = 0; i < n; i++) {
        const a = ((i + off + (r() - 0.5) * 0.16) / n) * TAU,
          b = a + (r() - 0.5) * 0.02;
        this.line(
          sx + Math.cos(a) * R,
          sy + Math.sin(a) * R,
          sx + Math.cos(b) * R2,
          sy + Math.sin(b) * R2,
          0.011,
        );
      }
      R = R2;
      j++;
    }
  }
  rose(e, seed) {
    const { x, y, r } = e,
      q = rng(seed * 31 + 7),
      big = r > 0.4,
      n = big ? 12 : r > 0.24 ? 8 : 6,
      sets = [
        ['cobalt', 'rose', 'gold', 'ruby'],
        ['ruby', 'ice', 'cobalt', 'gold'],
        ['violet', 'gold', 'teal', 'rose'],
        ['navy', 'straw', 'ruby', 'sky'],
      ],
      [bg, petal, eye, bead] = sets[seed % 4],
      a0 = (q() * TAU) / n;
    this.glass(this.circle(x, y, r), bg, 'eye');
    this.glass(this.circle(x, y, r), bead, 'eye');
    this.glass(this.circle(x, y, r * 0.84), bg, 'eye');
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU,
        b = a + TAU / n,
        m = (a + b) / 2,
        P = new Path2D(),
        c = (t, u) => [x + Math.cos(t) * u * r, y + Math.sin(t) * u * r];
      P.moveTo(...c(m, 0.26));
      P.bezierCurveTo(...c(a, 0.42), ...c(a + 0.06, 0.66), ...c(m, 0.8));
      P.bezierCurveTo(...c(b - 0.06, 0.66), ...c(b, 0.42), ...c(m, 0.26));
      this.glass(P, big && i % 2 ? eye : petal, 'eye');
      this.lead(P, 0.011);
      this.line(...c(m, 0.8), ...c(m, 0.84), 0.011);
      this.line(...c(a, 0.84), ...c(a, 1), 0.011);
      this.line(...c(m, 0.24), ...c(m, 0.3), 0.011);
    }
    this.lead(this.circle(x, y, r * 0.84), 0.012);
    this.glass(this.circle(x, y, r * 0.25), eye, 'eye');
    this.lead(this.circle(x, y, r * 0.25), 0.013);
    this.lead(this.circle(x, y, r), 0.03);
  }
  /* one opening. "bomb" and "word" can be asked for again, and come out different */
  draw(o) {
    const P = this.poly(o.pts);
    o.path = P;
    for (const c of [this.A, this.C]) {
      c.fillStyle = '#000';
      c.fill(P);
    }
    const { r } = this;
    this.clip(P, () => {
      if (o.kind === 'eye') {
        this.rose(o.e, (this.taken = (this.taken || 0) + 1));
        return;
      }
      if (o.kind === 'letter' || o.kind === 'name') {
        this.glass(P, 'burst', 'sky');
        this.burst();
        const [x, y, w, h] = o.at,
          half = this.p.tall ? 1.32 : 1.5;
        const T = o.word.length === 1 ? null : span(o.word, half) + half * 2;
        if (T) {
          const s = Math.min((w - 0.32) / T, (h - (this.p.far ? 0.48 : 0.26)) / 10),
            H = s * 10;
          let X = x + (w - T * s) / 2 + half * s;
          const Y = y + (h - H) / 2;
          for (let i = 0; i < o.word.length; i++) {
            this.glyph(o.word[i], X, Y, H, half, 'cream', { lead: 0.018 });
            X += (GL[o.word[i]][0] + step(o.word, i, half)) * s;
          }
        } else {
          const s = Math.min(0.113, (w - 0.36) / (GL[o.word][0] + half * 2)),
            hh = s * 10,
            H = Math.max(hh, h - 0.36 - s * half * 2);
          this.glyph(
            o.word,
            x + w / 2 - (GL[o.word][0] * s) / 2,
            y + (o.head ? 0.16 + s * half : (h - H) / 2),
            hh,
            half,
            'cream',
            { tall: H / hh },
          );
        }
        this.edge(
          o,
          0.07,
          o.kind === 'name' ? ['ruby', 'straw', 'cobalt', 'straw'] : ['ruby', 'ivory', 'cobalt', 'ivory'],
        );
        return;
      }
      if (o.kind === 'slab') {
        const s = this.p.slabs.find((q) => q.k === o.k),
          { x, y, w, h } = s,
          b = 0.085,
          i = 0.05;
        this.glass(P, 'cream', 'slab');
        this.edge(
          o,
          b,
          {
            studio: ['orange', 'black', 'ivory', 'black', 'sky', 'ivory', 'cobalt', 'black'],
            about: ['green', 'ivory', 'lime', 'ivory'],
            work: ['cobalt', 'ivory', 'sky', 'ivory'],
            posts: ['violet', 'ivory', 'rose', 'ivory'],
            links: ['ruby', 'ivory', 'gold', 'ivory'],
          }[o.k],
        );
        const X = x + b,
          Y = y + b,
          W = w - b * 2,
          H = h - b * 2,
          st = o.k === 'studio',
          q = this.p.scene.at;
        s.field = !st
          ? [X + i * 0.5, Y + i * 0.5, W - i, H - 0.3 - i]
          : this.p.tall
            ? [X + i * 0.5, Y + i * 0.5, W - i, q[1] - Y - i]
            : [q[0] + q[2] + i * 0.5, Y + i * 0.5, X + W - q[0] - q[2] - i, H - 0.3 - i];
        s.title = [X, Y + H - 0.3, W, 0.3];
        this.glass(
          this.poly([
            [X, Y + H - 0.3],
            [X + W, Y + H - 0.3],
            [X + W, Y + H],
            [X, Y + H],
          ]),
          'straw',
          'slab',
        );
        this.line(X, Y + H - 0.3, X + W, Y + H - 0.3, 0.013);
        this.emblem(o.k, s.field);
        const [fx, fy, fw, fh] = s.field;
        for (const q of [-1, 1])
          for (const v of [0, 1]) {
            const cx = q < 0 ? fx - 0.02 : fx + fw + 0.02,
              cy = v ? fy + fh + 0.02 : fy - 0.02;
            for (let t = 0; t < 3; t++) this.ink(this.circle(cx, cy, 0.05 + t * 0.022), 0.6, 0.006);
          }
        return;
      }
      if (o.kind === 'scene') {
        this.scene(o);
        return;
      }
      if (o.kind === 'sun' || o.kind === 'moon') {
        this.orb(o);
        return;
      }
    });
    const y0 = o.y0 ?? Math.min(...o.pts.map((p) => p[1])),
      g = this.A.createLinearGradient(0, y0, 0, y0 + 0.5);
    g.addColorStop(0, '#00f');
    g.addColorStop(1, '#000');
    this.A.globalCompositeOperation = 'lighter';
    this.A.fillStyle = g;
    this.A.fill(P);
    this.A.globalCompositeOperation = 'source-over';
  }
  /* what is painted on each slab until you come close enough to read it: iron and glass powder, fired on */
  emblem(k, [x, y, w, h]) {
    const cx = x + w / 2,
      cy = y + h * 0.53,
      R = Math.min(w, h) * 0.27,
      S = (p, l = 0.012, a = 0.95) => this.ink(p, a, l),
      P = (pts, c) =>
        this.poly(
          pts.map(([a, b]) => [cx + a * R, cy + b * R]),
          c,
        ),
      C = (a, b, r, f = 0, t = TAU) => this.circle(cx + a * R, cy + b * R, r * R, f, t),
      st = (q, c = 'gold') => this.glass(q, c, 'slab');
    // a vine round the edge
    const vine = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * TAU,
        q = Math.pow(Math.pow(Math.abs(Math.cos(a)), 4) + Math.pow(Math.abs(Math.sin(a)), 4), -0.25),
        u = 1 + 0.035 * Math.sin(a * 12);
      vine.push([cx + Math.cos(a) * q * w * 0.425 * u, y + h / 2 + Math.sin(a) * q * h * 0.43 * u]);
    }
    S(this.poly(vine), 0.008, 0.8);
    for (let i = 0; i < 64; i += 2) {
      const [a, b] = vine[i],
        n = vine[i + 1],
        t = Math.atan2(n[1] - b, n[0] - a) + (i % 4 ? 1 : -1) * 0.95,
        l = 0.062,
        p = new Path2D();
      p.moveTo(a, b);
      p.quadraticCurveTo(
        a + Math.cos(t + 0.55) * l * 0.8,
        b + Math.sin(t + 0.55) * l * 0.8,
        a + Math.cos(t) * l,
        b + Math.sin(t) * l,
      );
      p.quadraticCurveTo(a + Math.cos(t - 0.55) * l * 0.8, b + Math.sin(t - 0.55) * l * 0.8, a, b);
      this.ink(p, 0.75);
    }
    if (k === 'about') {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU,
          b = a + TAU / 32,
          l = i % 2 ? 1.32 : 1.6,
          p = P([
            [Math.cos(a - 0.13) * 0.98, Math.sin(a - 0.13) * 0.98],
            [Math.cos(a) * l, Math.sin(a) * l],
            [Math.cos(a + 0.13) * 0.98, Math.sin(a + 0.13) * 0.98],
          ]);
        S(p, 0.01);
        if (i % 2) this.ink(p, 0.4);
        void b;
      }
      S(C(0, 0, 0.9), 0.014);
      S(C(0, 0, 0.82), 0.005);
      for (const q of [-1, 1]) {
        this.ink(C(q * 0.32, 0.16, 0.1));
        S(C(q * 0.32, 0.18, 0.22, 0.4, 2.7), 0.012);
        S(C(q * 0.52, -0.18, 0.13), 0.005, 0.6);
      }
      S(C(0, -0.12, 0.42, 3.6, 5.85), 0.016);
      S(
        P(
          [
            [0.02, 0.12],
            [-0.1, -0.16],
            [0.06, -0.18],
          ],
          false,
        ),
        0.01,
      );
    }
    if (k === 'work') {
      for (let i = 0; i < 6; i++)
        S(
          P(
            [
              [-1.5, 1.15 - i * 0.42],
              [1.5 - ((i * 37) % 5) * 0.22, 1.15 - i * 0.42],
            ],
            false,
          ),
          0.008,
          0.55,
        );
      const c = C(-0.2, 0.25, 0.86);
      this.A.save();
      this.A.globalCompositeOperation = 'destination-out';
      this.A.restore();
      S(c, 0.022);
      S(C(-0.2, 0.25, 0.74), 0.006);
      S(
        P(
          [
            [0.42, -0.38],
            [1.35, -1.32],
          ],
          false,
        ),
        0.05,
      );
      this.A.save();
      this.A.clip(C(-0.2, 0.25, 0.74));
      for (let i = 0; i < 5; i++)
        S(
          P(
            [
              [-1.2, 0.78 - i * 0.32],
              [0.8, 0.78 - i * 0.32],
            ],
            false,
          ),
          0.022,
          0.8,
        );
      this.A.restore();
      S(C(-0.2, 0.25, 0.62, 2.2, 3.1), 0.012);
    }
    if (k === 'posts') {
      const q = new Path2D(),
        m = (a, b) => [cx + a * R, cy + b * R];
      q.moveTo(...m(-0.95, -1.1));
      q.quadraticCurveTo(...m(-0.3, 0.5), ...m(1.25, 1.5));
      q.quadraticCurveTo(...m(1.2, 0.1), ...m(-0.55, -0.62));
      S(q, 0.012);
      S(
        P(
          [
            [-1.05, -1.3],
            [-0.55, -0.45],
            [0.2, 0.42],
            [1.2, 1.46],
          ],
          false,
        ),
        0.01,
      );
      for (let i = 0; i < 9; i++) {
        const t = 0.12 + i * 0.09,
          a = [mix(-0.7, 1.1, t), mix(-0.62, 1.3, t)];
        S(P([a, [a[0] + 0.38, a[1] - 0.06]], false), 0.006, 0.8);
        S(P([a, [a[0] - 0.1, a[1] + 0.22]], false), 0.006, 0.8);
      }
      const l = new Path2D();
      l.moveTo(...m(-1.05, -1.3));
      l.bezierCurveTo(...m(-0.4, -1.75), ...m(0.1, -0.9), ...m(0.6, -1.3));
      l.bezierCurveTo(...m(0.9, -1.5), ...m(1.1, -1.2), ...m(1.4, -1.3));
      S(l, 0.014);
    }
    if (k === 'studio') {
      S(C(0, 0, 1.25), 0.02);
      S(C(0, 0, 1.1), 0.006);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          l = i % 3 ? 0.98 : 0.88;
        S(
          P(
            [
              [Math.cos(a) * l, Math.sin(a) * l],
              [Math.cos(a) * 1.08, Math.sin(a) * 1.08],
            ],
            false,
          ),
          i % 3 ? 0.008 : 0.016,
        );
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI + Math.PI / 2;
        S(
          P(
            [
              [-Math.cos(a) * 0.6, -Math.sin(a) * 0.6],
              [Math.cos(a) * 0.6, Math.sin(a) * 0.6],
            ],
            false,
          ),
          0.042,
        );
      }
    }
    if (k === 'links') {
      for (let i = 0; i < 3; i++) {
        const a = (i - 1) * 0.92,
          p = new Path2D(),
          [u, v] = [cx + a * R, cy + (i % 2 ? 0.12 : -0.12) * R];
        p.ellipse(u, v, 0.66 * R, 0.4 * R, i % 2 ? 0.5 : -0.5, 0, TAU);
        S(p, 0.036);
        this.A.globalCompositeOperation = 'source-over';
        this.A.strokeStyle = '#000';
        this.A.lineWidth = 0.013;
        this.A.stroke(p);
      }
    }
    void st;
  }
  // two roundels that keep the hours: touch one and it is noon, touch the other and it is midnight
  orb(o) {
    const [x, y, w, h] = o.at,
      cx = x + w / 2,
      cy = y + h / 2,
      R = w * 0.43,
      day = o.kind === 'sun',
      c = (a, u) => [cx + Math.cos(a) * u * R, cy + Math.sin(a) * u * R],
      put = (p, n, l = 0.013) => {
        this.lead(p, l * 2);
        this.A.fillStyle = '#000';
        this.A.fill(p);
        this.glass(p, n, 'orb');
      };
    this.glass(o.path, day ? 'cobalt' : 'navy', 'orb');
    for (const [a, b] of [
      [x, y],
      [x + w, y],
      [x, y + h],
      [x + w, y + h],
    ]) {
      this.line(a, b, cx, cy, 0.011);
      const m = [mix(a, cx, 0.26), mix(b, cy, 0.26)];
      put(this.circle(...m, 0.085), day ? 'gold' : 'ice');
    }
    put(this.circle(cx, cy, R), day ? 'ruby' : 'cobalt', 0.014);
    if (day) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU,
          l = i % 2 ? 0.8 : 0.97;
        this.line(...c(a + TAU / 32, 0.4), ...c(a + TAU / 32, 1), 0.01);
        put(this.poly([c(a - 0.17, 0.5), c(a, l), c(a + 0.17, 0.5)]), i % 2 ? 'orange' : 'gold', 0.01);
      }
      put(this.circle(cx, cy, R * 0.52), 'straw', 0.013);
      for (const q of [-1, 1]) {
        this.ink(this.circle(cx + q * R * 0.18, cy + R * 0.1, R * 0.045));
        this.ink(this.circle(cx + q * R * 0.18, cy + R * 0.12, R * 0.11, 0.4, 2.7), 0.9, 0.012);
        this.ink(this.circle(cx + q * R * 0.3, cy - R * 0.08, R * 0.075), 0.3);
      }
      this.ink(this.circle(cx, cy - R * 0.04, R * 0.24, 3.6, 5.85), 0.95, 0.015);
      this.ink(
        this.poly(
          [
            [cx, cy + R * 0.08],
            [cx - R * 0.05, cy - R * 0.08],
            [cx + R * 0.03, cy - R * 0.09],
          ],
          false,
        ),
        0.9,
        0.01,
      );
    } else {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + 0.2;
        this.line(...c(a, 0.3), ...c(a, 1), 0.01);
      }
      const m = new Path2D();
      m.arc(cx - R * 0.04, cy, R * 0.66, 0.95, TAU - 0.95);
      m.arc(cx + R * 0.3, cy, R * 0.54, TAU - 1.52, 1.52, true);
      m.closePath();
      put(m, 'milk');
      this.line(...c(2.4, 0.3), ...c(2.6, 0.72), 0.01);
      this.line(...c(3.8, 0.3), ...c(3.7, 0.72), 0.01);
      for (const [a, u, s] of [
        [0.15, 0.42, 0.17],
        [1.05, 0.7, 0.1],
        [5.4, 0.66, 0.12],
        [0.62, 0.82, 0.07],
      ]) {
        const [p, q] = c(a, u),
          pts = [];
        for (let i = 0; i < 10; i++) {
          const t = (i / 10) * TAU + 0.31,
            l = (i % 2 ? 0.42 : 1) * s * R * 1.25;
          pts.push([p + Math.cos(t) * l, q + Math.sin(t) * l]);
        }
        put(this.poly(pts), 'straw', 0.009);
      }
      this.ink(this.circle(cx - R * 0.42, cy + R * 0.14, R * 0.1, 3.4, 6), 0.9, 0.012);
      this.ink(this.circle(cx - R * 0.28, cy - R * 0.2, R * 0.1, 3.5, 5.2), 0.9, 0.012);
    }
    this.edge(o, 0.07, day ? ['orange', 'ivory', 'ruby', 'ivory'] : ['sky', 'ivory', 'navy', 'ivory']);
  }
  /* the studio's workshop: the bomb on its disc, Fizz beside it, and the letters he is setting. Each time the bomb goes off the whole picture comes back changed */
  scene(o) {
    const [x0, y0, w, h] = o.at,
      v = this.face,
      r = rng(91 + v * 17),
      put = (p, c, l = 0.011) => {
        this.lead(p, l * 2);
        this.A.fillStyle = '#000';
        this.A.fill(p);
        this.glass(p, c, 'studio');
      };
    const ts = Math.min(w / 5.35, h * 0.24),
      X = x0 + (w - ts * 5) / 2,
      Y = y0 + 0.035,
      floor = Y + ts,
      skies = [
        ['navy', 'cobalt', 'violet'],
        ['violet', 'ruby', 'rose'],
        ['teal', 'navy', 'sky'],
        ['ruby', 'orange', 'violet'],
      ][v % 4];
    this.wordAt = [X, Y, ts * 5, ts];
    const R = Math.min((h - ts - 0.1) * 0.47, w * 0.27),
      x = x0 + R + 0.06,
      y = floor + R + 0.03 + (h - ts - R * 2 - 0.06) * 0.4;
    this.bombAt = { x, y, r: R };
    this.glass(o.path, skies[0], 'studio');
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + r() * 0.1;
      this.line(x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 0.01);
    }
    for (let j = 1; j < 6; j++) this.lead(this.circle(x, y, R + j * 0.22 + r() * 0.05), 0.01);
    for (let i = 0; i < 60; i++) {
      const a = r() * TAU,
        d = R + r() * 1.5;
      this.glass(this.circle(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.06), skies[1 + (i & 1)], 'studio');
    }
    // the bomb, redrawn from the studio's own mark
    const [ring, disc, body, line, spark] = [
        ['ivory', 'orange', 'black', 'ivory', 'straw'],
        ['ice', 'cobalt', 'black', 'straw', 'rose'],
        ['straw', 'ruby', 'navy', 'ice', 'gold'],
        ['rose', 'teal', 'violet', 'ivory', 'orange'],
      ][v % 4],
      tilt = [0, -0.5, 0.7, Math.PI][v % 4],
      sc = R / 32,
      U = [Math.cos(tilt), Math.sin(tilt)],
      M = (a, b) => {
        const p = (a - 32) * sc,
          q = (32 - b) * sc;
        return [x + p * U[0] - q * U[1], y + p * U[1] + q * U[0]];
      };
    put(this.circle(x, y, R), ring, 0.015);
    const n = 12 + (v % 3) * 3;
    for (let i = 0; i < n; i++) {
      const a = ((i + r() * 0.3) / n) * TAU;
      this.line(
        x + Math.cos(a) * R * 0.87,
        y + Math.sin(a) * R * 0.87,
        x + Math.cos(a) * R,
        y + Math.sin(a) * R,
        0.01,
      );
    }
    put(this.circle(x, y, R * 0.86), disc, 0.006);
    const bx = M(28.5, 36),
      rays = 9 + (v % 4) * 2;
    for (let i = 0; i < rays; i++) {
      const a = ((i + r() * 0.4) / rays) * TAU;
      this.line(...bx, x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.86, 0.01);
    }
    put(this.poly([M(36, 15.5), M(44, 20.4), M(40, 26.6), M(32.4, 21.6)]), body, 0.009);
    {
      const f = new Path2D();
      f.moveTo(...M(39.2, 17.6));
      f.quadraticCurveTo(...M(40.6, 14.2), ...M(47, 15.6));
      this.lead(f, 0.022 + sc * 2.4);
      this.A.strokeStyle = '#000';
      this.A.lineWidth = sc * 2.6;
      this.A.stroke(f);
      this.C.strokeStyle = `rgb(${IX[line]},${GROUPS.indexOf('studio')},0)`;
      this.C.lineWidth = sc * 3.4;
      this.C.stroke(f);
    }
    const B = this.circle(...bx, 16.6 * sc);
    put(B, body);
    this.clip(B, () => {
      const c = M(34, 29),
        k = 5 + (v % 4);
      for (let i = 0; i < k; i++) {
        const a = ((i + r() * 0.5) / k) * TAU;
        this.line(...c, c[0] + Math.cos(a) * sc * 34, c[1] + Math.sin(a) * sc * 34, 0.008);
      }
    });
    put(
      this.poly(
        [
          [40.3, 26.2],
          [38.7, 30.6],
          [34.6, 30.2],
          [31.6, 35.2],
          [32, 34.8],
          [35.4, 31.8],
          [39.6, 32.6],
          [43, 28.2],
        ].map((q) => M(...q)),
      ),
      line,
      0.006,
    );
    for (const s of [0, 1]) {
      const E = new Path2D(),
        c = M(20.6 + s * 11.6, 38 - (v === 2 ? s * 2 : 0));
      E.ellipse(...c, sc * (v === 1 ? 3 : 2.1), sc * (v === 1 ? 3 : v === 3 ? 1.1 : 3.3), tilt, 0, TAU);
      put(E, line, 0.006);
    }
    const mouth = [
        [17.5, 45.4],
        [21, 43],
        [24, 46.4],
        [27, 43],
        [30, 46.4],
        [33, 43],
        [36.2, 45.4],
      ],
      up = v % 4 === 1;
    put(
      this.poly([
        ...mouth.map(([a, b]) => M(a, up ? 89 - b : b)),
        ...mouth.map(([a, b]) => M(a, (up ? 89 - b : b) + 2.2)).reverse(),
      ]),
      line,
      0.006,
    );
    const st = M(47, 15.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + tilt + Math.PI / 6,
        c = (t, u) => [st[0] + Math.cos(t) * u * sc, st[1] + Math.sin(t) * u * sc];
      put(
        this.poly([c(a - 0.5, 1.7), c(a - 0.17, 8), c(a + 0.17, 8), c(a + 0.5, 1.7)]),
        i % 2 ? spark : line,
        0.007,
      );
    }
    put(this.circle(...st, 1.9 * sc), 'orange', 0.007);
    // Fizz: on his feet, or blown over by the last bang
    const k = (h - ts - 0.1) * 0.4,
      cx = x0 + w - k * 0.98,
      flip = v % 4 === 2 ? -1 : 1,
      cy = flip > 0 ? floor + 0.04 : floor + 0.04 + k * 2.5,
      wide = v % 2,
      L = (a, b) => [cx + a * k, cy + b * k * flip],
      el = (a, b, u, q, t = 0) => {
        const p = new Path2D();
        p.ellipse(...L(a, b), u * k, q * k, t * flip, 0, TAU);
        return p;
      };
    for (const q of [-1, 1]) {
      put(el(q * 0.4, 0.06, 0.28, 0.11), 'gold', 0.009);
      wide
        ? put(el(q * 0.98, 1.52, 0.17, 0.5, q * -2.2), 'cobalt', 0.009)
        : put(el(q * 0.84, 1.06, 0.18, 0.54, q * 0.45), 'cobalt', 0.009);
    }
    put(el(0, 1.24, 0.8, 1.2), ['sky', 'ice', 'sky', 'cobalt'][v % 4], 0.013);
    put(el(0, 0.92, 0.54, 0.78), 'milk', 0.01);
    for (const q of [-1, 1]) this.line(...L(q * 0.54, 0.92), ...L(q * 0.84, 0.92), 0.008);
    this.line(...L(0, 2.5), ...L(0, 2.1), 0.008);
    for (const q of [-1, 1]) {
      put(el(q * 0.28, 1.86, wide ? 0.25 : 0.2, wide ? 0.29 : 0.24), 'milk', 0.007);
      this.ink(el(q * 0.24 - (wide ? 0.1 : 0.06), 1.85, wide ? 0.07 : 0.1, wide ? 0.08 : 0.13));
    }
    put(
      this.poly(
        wide
          ? [L(-0.17, 1.66), L(0.17, 1.66), L(0.12, 1.3), L(-0.12, 1.3)]
          : [L(-0.19, 1.68), L(0.19, 1.68), L(0, 1.38)],
      ),
      'gold',
      0.007,
    );
    const tile = (i, c, on) => {
      const j = v ? (r() - 0.5) * 0.05 : 0,
        p = this.poly([
          [X + i * ts, Y],
          [X + i * ts + ts, Y + j],
          [X + i * ts + ts, Y + ts + j * 0.4],
          [X + i * ts, Y + ts],
        ]);
      put(p, c, 0.013);
      if (on) this.text(on, X + i * ts + ts * 0.1, Y + ts * 0.1, ts * 0.8, ts * 0.8, 1.5);
    };
    [...'CATER'].forEach((c, i) =>
      tile(i, i > 2 ? (this.cat ? 'gold' : 'ice') : v % 2 ? 'straw' : 'milk', i < 3 || this.cat ? c : null),
    );
    this.lead(this.poly(o.pts), 0.026);
  }
  /* find the panes: everything between the leads that hangs together is one piece of glass. rect limits the work to one opening */
  find(o) {
    const { w, h, k, p } = this,
      R = o
        ? [
            Math.min(...o.pts.map((q) => q[0])),
            Math.min(...o.pts.map((q) => q[1])),
            Math.max(...o.pts.map((q) => q[0])),
            Math.max(...o.pts.map((q) => q[1])),
          ]
        : [-p.half, 0, p.half, p.H],
      x0 = Math.max(0, Math.floor((R[0] + p.half) * k)),
      x1 = Math.min(w, Math.ceil((R[2] + p.half) * k)),
      y0 = Math.max(0, Math.floor(h - R[3] * k)),
      y1 = Math.min(h, Math.ceil(h - R[1] * k)),
      rw = x1 - x0,
      rh = y1 - y0,
      a = this.A.getImageData(x0, y0, rw, rh).data,
      t = this.C.getImageData(x0, y0, rw, rh).data;
    const lab = new Int32Array(rw * rh),
      up = [0],
      root = (i) => {
        while (up[i] !== i) i = up[i] = up[up[i]];
        return i;
      };
    for (let y = 0; y < rh; y++)
      for (let x = 0, i = y * rw; x < rw; x++, i++) {
        if (a[i * 4] > 88 || !t[i * 4 + 1]) continue;
        const l = x ? lab[i - 1] : 0,
          u = y ? lab[i - rw] : 0;
        if (l && u) {
          const p1 = root(l),
            p2 = root(u);
          if (p1 !== p2) up[Math.max(p1, p2)] = Math.min(p1, p2);
          lab[i] = Math.min(p1, p2);
        } else if (l || u) lab[i] = l || u;
        else {
          up.push(up.length);
          lab[i] = up.length - 1;
        }
      }
    const info = new Map();
    for (let y = 0; y < rh; y++)
      for (let x = 0, i = y * rw; x < rw; x++, i++)
        if (lab[i]) {
          const q = (lab[i] = root(lab[i]));
          let f = info.get(q);
          if (!f) info.set(q, (f = { n: 0, sx: 0, sy: 0, x0: 1e9, y0: 1e9, x1: 0, y1: 0, votes: new Map() }));
          f.n++;
          f.sx += x;
          f.sy += y;
          if (x < f.x0) f.x0 = x;
          if (x > f.x1) f.x1 = x;
          if (y < f.y0) f.y0 = y;
          if (y > f.y1) f.y1 = y;
          if ((f.n & 7) === 1) {
            const v = t[i * 4] | (t[i * 4 + 1] << 8);
            f.votes.set(v, (f.votes.get(v) || 0) + 1);
          }
        }
    const made = [],
      small = k * k * 0.00012;
    for (const [q, f] of info) {
      if (f.n < small) {
        f.id = 0;
        continue;
      }
      let v = 0,
        b = -1;
      for (const [c, n] of f.votes)
        if (n > b) {
          b = n;
          v = c;
        }
      f.id = this.panes.length;
      const X = (x0 + f.sx / f.n) / k - p.half,
        Y = (h - y0 - f.sy / f.n) / k,
        P = {
          id: f.id,
          x: X,
          y: Y,
          area: f.n / k / k,
          box: [
            (x0 + f.x0) / k - p.half,
            (h - y0 - f.y1 - 1) / k,
            (x0 + f.x1 + 1) / k - p.half,
            (h - y0 - f.y0) / k,
          ],
          g: GROUPS[v >> 8],
          c: NAMES[(v & 255) - 2] || 'burst',
          in: 1,
        };
      this.colour(P);
      this.panes.push(P);
      made.push(P);
      void q;
    }
    // every bit of lead belongs to its nearest pane, so colours never stop short of it
    const I = this.ids,
      reach = Math.ceil(k * 0.035);
    for (let y = 0; y < rh; y++) {
      const row = (y0 + y) * w + x0;
      for (let x = 0; x < rw; x++) {
        const l = lab[y * rw + x];
        I[row + x] = l ? info.get(l).id : 0;
      }
      let last = 0,
        d = 99;
      for (let x = 0; x < rw; x++) {
        const i = row + x;
        if (lab[y * rw + x] && I[i]) {
          last = I[i];
          d = 0;
        } else if (++d < reach && last) I[i] = last;
      }
      last = 0;
      d = 99;
      for (let x = rw - 1; x >= 0; x--) {
        const i = row + x;
        if (lab[y * rw + x] && I[i]) {
          last = I[i];
          d = 0;
        } else if (++d < reach * 0.5 && last) I[i] = last;
      }
    }
    for (let x = 0; x < rw; x++) {
      let last = 0,
        d = 99;
      for (let y = 0; y < rh; y++) {
        const i = (y0 + y) * w + x0 + x;
        if (I[i]) {
          last = I[i];
          d = 0;
        } else if (++d < reach && last) I[i] = last;
      }
      last = 0;
      for (let y = rh - 1; y >= 0; y--) {
        const i = (y0 + y) * w + x0 + x;
        if (I[i]) {
          last = I[i];
          d = 0;
        } else if (++d < reach && last) I[i] = last;
      }
    }
    return { made, rect: [x0, y0, rw, rh] };
  }
  // no two pieces of the same glass are alike
  colour(P) {
    const r = rng(P.id * 131 + 3);
    let c = SHELF[P.c];
    if (P.c === 'burst') {
      const [sx, sy] = this.p.sun,
        d =
          Math.hypot(P.x - sx, (P.y - sy) * 1.05) /
            (this.p.far ? this.p.far * 0.62 : this.p.tall ? 3.6 : 5.4) +
          (r() - 0.5) * 0.1,
        S = [
          [0, 'gold'],
          [0.1, 'orange'],
          [0.2, 'ruby'],
          [0.34, 'ruby'],
          [0.44, 'violet'],
          [0.56, 'cobalt'],
          [0.7, 'cobalt'],
          [0.82, 'teal'],
          [0.92, 'cobalt'],
          [1.1, 'navy'],
        ];
      let i = 0;
      while (i < S.length - 2 && d > S[i + 1][0]) i++;
      P.c = r() < clamp((d - S[i][0]) / (S[i + 1][0] - S[i][0])) ? S[i + 1][1] : S[i][1];
      const w = r();
      if (w > 0.93) P.c = d < 0.4 ? 'rose' : 'sky';
      else if (w > 0.88) P.c = d < 0.4 ? 'violet' : 'ice';
      c = SHELF[P.c];
    } else if (P.g === 'letter') {
      const w = r();
      c =
        w < 0.45
          ? SHELF.cream
          : w < 0.8
            ? SHELF.milk
            : SHELF.straw.map((v, i) => mix(v, SHELF.cream[i], 0.5));
    }
    const lum = 1 + (r() - 0.5) * (P.g === 'letter' ? 0.16 : P.g === 'slab' ? 0.06 : 0.55),
      hue = P.g === 'slab' ? 0.02 : 0.1;
    P.rgb = c.map((v, i) =>
      clamp(Math.pow(v, 1 / (lum * 0.5 + 0.5)) * lum * (1 + (r() - 0.5) * hue * 2), 0.002, 1),
    );
  }
}
