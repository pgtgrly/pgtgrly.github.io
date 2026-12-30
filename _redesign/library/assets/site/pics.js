/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pictures. Each is painted once, flat, the size of a wall; then every book that stands inside it looks up its own slice and is bound to match.
import * as T from './kit/three.min.js';
import { GLYPH, write } from './kit/strokes.js';
import { drawMark } from './kit/studio.js';
import { clamp, rng } from './kit/shape.js';
import { BAY, Y0, RH, YT, XE, TX, TZ, TR, WIDE } from './light.js';
import { Name } from './name.js';
import { list, tilesFor, spelling } from './words.js';
import { font, loaded } from './faces.js';
await loaded;

/* the walls. Each has its own along, up and out; the matrix puts it in the building */
const frame = (yaw, x, z) => {
  const m = new T.Matrix4().makeRotationY(yaw);
  m.setPosition(x, 0, z);
  return { m, inv: m.clone().invert(), yaw, n: [Math.sin(yaw), 0, Math.cos(yaw)], o: [x, z] };
};
export const WALLS = {
  N: frame(0, 0, 0),
  S: frame(Math.PI, 0, WIDE),
  E: frame(-Math.PI / 2, XE, 0.3),
  T0: frame(Math.PI, TX + TR, TZ + TR),
  T1: frame(-Math.PI / 2, TX + TR, TZ - TR),
  T2: frame(Math.PI / 2, TX - TR, TZ + TR),
  T3: frame(0, TX - TR, TZ - TR),
};
for (const k in WALLS) WALLS[k].key = k;
export const place = (f, x, y, z = 0) => new T.Vector3(x, y, z).applyMatrix4(WALLS[f].m);

const game = list.find((app) => app.spell?.length);
const tiles = tilesFor(game),
  { before } = spelling(game);
const row = (r) => Y0 + r * RH; // where a shelf is, counted from the floor
export class Pic {
  constructor(id, on, x, y, w, h, k) {
    Object.assign(this, { id, on, x, y, w, h, k, slots: [] });
    const c = (this.c = document.createElement('canvas'));
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    this.g = c.getContext('2d', { willReadFrequently: true });
    this.map = new T.CanvasTexture(c);
    this.map.colorSpace = T.SRGBColorSpace;
    // The narrow sides sample a single point, with two zero derivatives.
    // Trilinear filtering stays finite on those faces and uses fewer taps.
    this.map.generateMipmaps = true;
    this.map.minFilter = T.LinearMipmapLinearFilter;
    this.map.premultiplyAlpha = false;
    this.box = new T.Vector4(x, y, 1 / w, 1 / h);
  }
  // f draws in metres, with up as up
  paint(f, raw, sample = true) {
    const g = this.g,
      k = this.k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.c.width, this.c.height);
    if (!raw) g.setTransform(k, 0, 0, -k, -this.x * k, (this.y + this.h) * k);
    g.lineCap = g.lineJoin = 'round';
    f(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (sample) this.px = g.getImageData(0, 0, this.c.width, this.c.height);
    this.map.needsUpdate = true;
    return this;
  }
  a(X, Y) {
    const i = Math.floor((X - this.x) * this.k),
      j = Math.floor((this.y + this.h - Y) * this.k),
      p = this.px;
    return i >= 0 && j >= 0 && i < p.width && j < p.height ? p.data[(j * p.width + i) * 4 + 3] / 255 : 0;
  }
  cover(X, Y, h) {
    let s = 0;
    for (let i = 0; i < 6; i++) s += this.a(X, Y + (h * (i + 0.5)) / 6);
    return s / 6;
  }
  near(k0, k1) {
    return k1 > this.x && k0 < this.x + this.w;
  }
}
const line = (g, pts, w, c) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.stroke();
};
const letter = (g, c, cx, cy, h, w, ink) => {
  const [wide, st] = GLYPH[c];
  for (const s of st)
    line(
      g,
      s.map((p) => [cx + (p[0] - wide / 2) * h, cy + (p[1] - 0.5) * h]),
      w,
      ink,
    );
};
const VELLUM = '#efd3a0';

/* a reading glass, brass, wall high, with a red handle */
function glass(g, cx, cy, R, t, a, end) {
  const c = Math.cos(a),
    s = Math.sin(a),
    at = (d, o) => [cx + c * d - s * o, cy + s * d + c * o],
    bar = (d0, d1, w, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(...at(d0, -w / 2));
      g.lineTo(...at(d1, -w / 2));
      g.lineTo(...at(d1, w / 2));
      g.lineTo(...at(d0, w / 2));
      g.closePath();
      g.fill();
    };
  const w = t * 1.3;
  g.lineCap = 'round';
  line(g, [at(R + t * 1.9, 0), at(end - w / 2, 0)], w, '#9a5423');
  line(g, [at(R + t * 2.1, w * 0.24), at(end - w * 0.55, w * 0.24)], w * 0.24, '#e39a55');
  line(g, [at(R + t * 2.1, w * 0.06), at(end - w * 0.55, w * 0.06)], w * 0.07, '#74380f');
  line(g, [at(R + t * 2.1, -w * 0.16), at(end - w * 0.55, -w * 0.16)], w * 0.07, '#6b3210');
  line(g, [at(R + t * 2.1, -w * 0.36), at(end - w * 0.55, -w * 0.36)], w * 0.18, '#4a1e09');
  g.lineCap = 'butt';
  bar(R + t * 0.2, R + t * 1.9, w * 0.8, '#c98a2e');
  bar(R + t * 0.75, R + t * 1.1, w * 1.12, '#ffdf94');
  bar(R + t * 1.55, R + t * 1.95, w * 1.12, '#ffdf94');
  bar(end - w * 0.62, end - w * 0.1, w * 1.06, '#d9962f');
  bar(end - w * 0.52, end - w * 0.36, w * 1.12, '#ffdf94');
  const ring = (r, q, col, a0 = 0, a1 = 7) => {
    g.strokeStyle = col;
    g.lineWidth = q;
    g.beginPath();
    g.arc(cx, cy, r, a0, a1);
    g.stroke();
  };
  ring(R, t, '#d9932f');
  ring(R + t * 0.36, t * 0.28, '#93560f');
  ring(R - t * 0.4, t * 0.2, '#93560f');
  ring(R + t * 0.04, t * 0.26, '#ffe6a6');
  g.lineCap = 'round';
  ring(R + t * 0.06, t * 0.34, '#fff6d8', 1.75, 2.75);
  ring(R + t * 0.06, t * 0.3, '#fff6d8', -0.95, -0.4);
  ring(R - t * 1.02, t * 0.3, '#a9d6ea', 1.95, 2.72);
  ring(R - t * 1.02, t * 0.3, '#a9d6ea', 2.92, 3.08);
}
/* the studio's mark, and under it the game's letters, with room for the late ones.
   The tiles are as wide as they can be with every post of the bookcase falling between two of them */
function tray(x0, room, y, tall) {
  const n = tiles.length;
  if (!n) return null;
  let m = 2;
  while ((n * BAY) / m > room && m < 5) m++;
  const pitch = BAY / m,
    w = pitch * 0.88,
    h = Math.min(tall, Math.ceil((w * 1.25) / RH) * RH - 0.02),
    wide = Math.max(...tiles.map((t) => GLYPH[t.letter]?.[0] ?? 0.6));
  return {
    x: x0 + pitch * 0.06,
    y,
    w,
    h,
    pitch,
    n,
    early: before.length,
    size: Math.min(h * 0.6, (w * 0.74) / wide),
  };
}
function studio(g, b, t) {
  g.save();
  g.translate(b.x, b.y);
  g.scale(1, -1);
  drawMark(g, 0, 0, b.s, { tint: (c) => ({ '#111215': '#1d1f29', '#3B3E47': '#8b93a8' })[c] || c });
  g.restore();
  if (t)
    tiles.forEach(({ letter: c, i, late }) => {
      if (!GLYPH[c]) return;
      const gold = !late,
        x = t.x + i * t.pitch,
        cx = x + t.w / 2;
      g.fillStyle = gold ? '#e39a12' : '#8fc3ec';
      g.beginPath();
      g.roundRect(x, t.y, t.w, t.h, t.w * 0.16);
      g.fill();
      g.fillStyle = gold ? '#ffcb3f' : '#f6fbff';
      g.beginPath();
      g.roundRect(x + t.w * 0.05, t.y + t.h * 0.09, t.w * 0.9, t.h * 0.88, t.w * 0.14);
      g.fill();
      letter(g, c, cx, t.y + t.h * 0.53, t.size, t.size * 0.29, '#13255c');
    });
}
/* a goose quill and what it has written so far */
const hand = (x0, x1, y, h) => {
  const out = [],
    n = 360,
    turns = Math.round((x1 - x0) / h / 0.82);
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = t * turns * Math.PI * 2,
      big = 0.55 + 0.45 * Math.pow(Math.abs(Math.sin((t * turns * Math.PI) / 1.5 + 1)), 2),
      s = Math.min(1, t * 9, (1 - t) * 9);
    out.push([x0 + (x1 - x0) * t - Math.sin(a) * h * 0.34 * s, y + (1 - Math.cos(a)) * 0.5 * h * big * s]);
  }
  return out;
};
function quill(g, q) {
  const [nx, ny] = q.nib,
    [tx, ty] = q.tip,
    dx = tx - nx,
    dy = ty - ny,
    L = Math.hypot(dx, dy),
    P = (t) => {
      const b = Math.sin(t * Math.PI) * L * 0.075 + t * t * L * 0.02;
      return [nx + dx * t + (dy / L) * b, ny + dy * t - (dx / L) * b];
    },
    D = (t) => {
      const a = P(t - 0.01),
        b = P(t + 0.01),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
  line(g, hand(q.from, nx - 0.05, ny, q.h), q.pen, '#4f8dff');
  const W = L * q.wide,
    vane = (t) => {
      const u = clamp((t - 0.27) / 0.73);
      return W * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.72);
    },
    R = rng(4),
    n = 62; // the vane is laid barb by barb, so its edge breaks the way a feather's does
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const t = 0.27 + 0.73 * (i / n),
        split = R() < 0.1 ? 0.55 : 1,
        w = vane(t + 0.01) * (s < 0 ? 0.72 : 1) * split * (0.94 + R() * 0.1),
        [x, y] = P(t),
        [ux, uy] = D(t),
        k = 0.86,
        ox = ux * k + s * uy * 0.8,
        oy = uy * k - s * ux * 0.8,
        u = (t - 0.27) / 0.73,
        bar = Math.sin(u * 34 + s * 0.4) > 0.35;
      const col = u > 0.9 ? '#7fb6ff' : bar ? '#dca763' : u < 0.1 ? '#fffaf0' : '#fdf1d8';
      const q0 = L * 0.021;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x - ux * q0, y - uy * q0);
      g.quadraticCurveTo(x + ox * w * 0.55, y + oy * w * 0.4, x + ox * w, y + oy * w);
      g.quadraticCurveTo(
        x + ox * w * 0.7 + ux * q0,
        y + oy * w * 0.75 + uy * q0,
        x + ux * q0 * 1.4,
        y + uy * q0 * 1.4,
      );
      g.closePath();
      g.fill();
    }
  const sh = [];
  for (let i = 5; i <= 97; i++) sh.push(P(i / 100));
  line(g, sh, L * 0.02, '#b9772c');
  line(g, sh.slice(0, 60), L * 0.013, '#fff3cf');
  const [ax, ay] = P(0.085),
    [ux, uy] = D(0.04),
    o = L * 0.022;
  g.fillStyle = '#e8a93c';
  g.beginPath();
  g.moveTo(nx, ny);
  g.lineTo(ax - uy * o, ay + ux * o);
  g.lineTo(ax + ux * o * 1.6 - uy * o * 0.8, ay + uy * o * 1.6 + ux * o * 0.8);
  g.lineTo(ax + ux * o * 1.6 + uy * o * 0.8, ay + uy * o * 1.6 - ux * o * 0.8);
  g.lineTo(ax + uy * o, ay - ux * o);
  g.closePath();
  g.fill();
}
/* where the rings of sound stand, by shelf */
export const RINGS = [11, 15, 19, 24, 29, 35, 41, 48, 55, 63, 71];
/* any word at all, in letters as tall as will fit */
function spell(g, text, z) {
  const lines = text.toUpperCase().split(/\s+/).filter(Boolean).slice(0, 3),
    known = lines.every((l) => [...l].every((c) => GLYPH[c]));
  if (known) {
    const t = write(lines, { height: 1, gap: 0.3, lead: 1.34 }),
      s = Math.min(z.w / (t.box.w + 0.27), z.h / (t.box.h + 0.27), 3.3);
    g.lineCap = 'square';
    g.lineJoin = 'miter';
    t.strokes.forEach((p) =>
      line(
        g,
        p.map((q) => [z.x + z.w / 2 + q[0] * s, z.y + z.h / 2 + q[1] * s]),
        s * 0.22,
        VELLUM,
      ),
    );
    return;
  }
  g.save();
  g.translate(z.x + z.w / 2, z.y + z.h / 2);
  g.scale(1, -1);
  g.fillStyle = VELLUM;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const F = font(100, 700);
  g.font = F;
  const w = Math.max(...lines.map((l) => g.measureText(l).width)),
    s = Math.min(z.w / w, z.h / (104 * lines.length), 0.036);
  g.scale(s, s);
  lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * 104 + 6));
  g.restore();
}

const box = (f, x, y, w, h, j = 1) => ({
    f,
    x,
    y,
    w,
    h,
    has: (X, Y, r) => X > x + r * j && X < x + w - r * j && Y > y - 0.1 && Y < y + h - 0.1,
  }),
  disc = (f, cx, cy, R) => ({
    f,
    x: cx - R,
    y: cy - R,
    w: R * 2,
    h: R * 2,
    has: (X, Y) => Math.hypot(X - cx, Y + 0.13 - cy) < R,
  });
/* everything that depends on the shape of the window: the pictures, the empty shelves the words stand on, and the words' own places */
// lift: on a phone, how many shelves higher the pictures hang, to leave a taller gap for the words under them
export function plan(narrow, small, lift = 0) {
  const name = new Name(narrow),
    K = small ? 80 : 104,
    o = { name, narrow };
  const n = new Pic(0, ['N'], name.x0, Y0, name.span, name.h, narrow ? 200 : 142);
  n.paint((g) => name.draw(g, n.k, VELLUM), true);
  n.gilt = 1;
  const L = narrow
      ? { c: [-5.4, 6.75], R: 2.62, t: 0.42, a: -1.08, end: 6.6 }
      : { c: [-5.7, 5.8], R: 3.46, t: 0.6, a: -0.76, end: 7.1 },
    gl = new Pic(1, ['S'], narrow ? -8.2 : -9.7, Y0, narrow ? 6 : 10.2, YT - Y0, K).paint((g) =>
      glass(g, ...L.c, L.R, L.t, L.a, L.end),
    );
  // the studio's medallion fills what is left between its letters and the top shelf
  const under = row(16 + lift) + 0.95,
    S = narrow
      ? {
          b: { x: 7.2, y: (9.84 + under) / 2, s: 9.84 - under },
          t: tray(4.8, 5.05, row(16 + lift) + 0.01, 0.88),
        }
      : { b: { x: 10.1, y: 6.12, s: 7.45 }, t: tray(7.2, 6.9, row(0) + 0.02, 1.46) },
    st = new Pic(2, ['E'], narrow ? 4.4 : 6.2, Y0, narrow ? 5.6 : 7.9, YT - Y0, K).paint((g) =>
      studio(g, S.b, S.t),
    );
  const late = S.t ? S.t.x + (S.t.early - 0.06) * S.t.pitch : 0;
  st.late = (X, Y) => S.t && X > late && Y < S.t.y + S.t.h && Y > S.t.y - 0.1;
  st.at = [S.b.x, S.b.y];
  st.tiles = S.t;
  st.where = S;
  // Reserve the entire medallion when assigning spines. A new cover
  // then fits in the same books, even where the fuse left gaps.
  const cover = st.cover.bind(st);
  st.cover = (x, y, h) =>
    Math.hypot(x - S.b.x, y + h * 0.5 - S.b.y) < S.b.s * 0.51 + h * 0.45 ? 1 : cover(x, y, h);
  const ri = new Pic(3, ['T0', 'T1', 'T2', 'T3'], 0, Y0, 7.2, 24 * RH, 24).paint((g) => {
    RINGS.forEach((r, i) => {
      g.fillStyle = ['#fff2cf', '#ffe9b8', '#ffe2a6'][i % 3];
      g.fillRect(0, row(r), 7.2, RH);
    });
  });
  const q = narrow
      ? { nib: [12.75, 6.82 + lift * RH], tip: [15.7, 9.95], from: 10.35, h: 0.62, pen: 0.17, wide: 0.16 }
      : { nib: [16.35, 1.42], tip: [21.5, 9.8], from: 9.95, h: 1.05, pen: 0.26, wide: 0.19 },
    qu = new Pic(4, ['N'], narrow ? 10 : 9.75, Y0, narrow ? 6.2 : 11.75, YT - Y0, K).paint((g) =>
      quill(g, q),
    );
  qu.nib = q.nib;
  qu.from = q.from;
  const az = (o.askAt = narrow
      ? { x: 4.78, y: row(17 + lift) + 0.05, w: 4.84, h: (13.4 - lift) * RH }
      : { x: 0.9, y: row(15) + 0.05, w: 12.6, h: 15 * RH }),
    ask = [5, 6].map((id) => new Pic(id, ['S'], narrow ? 4.4 : 0.5, Y0, narrow ? 5.6 : 13.4, YT - Y0, K));
  for (const a of ask) a.spell = (t) => a.paint((g) => spell(g, t, az));
  o.pics = [n, gl, st, ri, qu];
  // Only search results and the reversible covers change their ink.
  // The masks for these five walls last until the bays are filled.
  for (const pic of o.pics) {
    pic.map.onUpdate = () => {
      pic.c.width = pic.c.height = 1;
      pic.map.onUpdate = null;
    };
  }
  o.ask = ask;
  o.zones = narrow
    ? [
        disc('S', ...L.c, L.R - L.t / 2),
        box('E', 4.3, Y0, 5.8, (15.6 + lift) * RH, 0.3),
        box('T0', 0.1, 3.2, 7, 6.6, 0.6),
        box('N', 10.15, Y0, 6.1, (15.4 + lift) * RH, 0.4),
        box('S', 4.35, Y0, 5.7, (16 + lift) * RH, 0.4),
      ]
    : [
        disc('S', ...L.c, L.R - L.t / 2),
        box('E', 0.1, row(1), 6.1, 28.6 * RH, 1),
        box('T0', 0.1, 3.6, 7, 9.2, 0.8),
        box('N', 9.7, row(7), 6.75, 22.6 * RH, 1),
        box('S', 0.5, Y0, 13.4, 13.6 * RH, 1.4),
      ];
  // the words: wall, left, top, width, height, all in metres
  o.words = narrow
    ? [
        null,
        ['S', -7.2, 7.4, 3.6, 2.65],
        ['E', 4.55, 5.28 + lift * RH, 5.3, 4.7 + lift * RH],
        ['T0', -0.35, 9.65, 7.9, 6.2],
        ['N', 10.35, 5.2 + lift * RH, 5.6, 4.6 + lift * RH],
        null,
        ['S', 4.68, 5.35 + lift * RH, 5.05, 4.7 + lift * RH],
      ]
    : [
        null,
        ['S', -7.6, 5.6, 4.1, 2.6],
        ['E', 0.5, 9.35, 5.35, 8.3],
        ['T0', -0.4, 11.8, 7.8, 8],
        ['N', 9.9, 9.55, 5.9, 6.65],
        null,
        ['S', 1.6, 4.62, 11.2, 4],
      ];
  o.disc = narrow
    ? { x: L.c[0] + 0.04, y: L.c[1] + 0.02, r: L.R - L.t / 2 + 0.01, up: 0.85 }
    : { x: L.c[0] + 0.08, y: L.c[1] + 0.03, r: L.R - L.t / 2 + 0.02 };
  qu.band = q.nib[1] + q.h * 1.5;
  return o;
}
