/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sky and the sea of cloud behind everything at each hour, and the far-off pieces of the workshop that are the other stops.
import { dice, mix, ramp, thin, shape, stroke, disc, shaky } from './guide.js';

// Everything here is drawn for a picture 12 units high with the middle at 9.75, 5.65; the stage puts it where it belongs.

/** The hours from the first stop to the last. `sun` is where the light comes from, `wash` what the hour does to boards, rock and grass. */
export const HOURS = {
  dusk: {
    sky: [
      [3.4, '#a4544a'],
      [4.3, '#cb7347'],
      [4.9, '#bd8455'],
      [5.7, '#7f7f69'],
      [6.8, '#436b69'],
      [8.6, '#235059'],
      [11, '#153a47'],
      [14, '#0d2734'],
    ],
    away: '#123340', // what the sky turns to on the side away from the light
    sun: [2.2, 4.2],
    glow: ['#f2a55c', '#d97f4d', 1],
    cloud: ['#0f2c3a', '#e79a66'],
    far: { lit: '#dd9468', mid: '#96655f', dark: '#5d5363' },
    near: { lit: '#8d6f73', mid: '#3c5160', dark: '#142d3b' },
    stars: 70,
    wash: [1, 1, 1],
  },
  nightfall: {
    sky: [
      [3.2, '#6d4a5c'],
      [4.2, '#7d5a63'],
      [5.2, '#4f5668'],
      [6.6, '#2b4a5e'],
      [8.6, '#183a50'],
      [11, '#102b41'],
      [14, '#0a1e30'],
    ],
    away: '#0f2a40',
    sun: [0.6, 3.6],
    glow: ['#c98a6a', '#8c5f66', 0.55],
    cloud: ['#0d2438', '#9a7480'],
    far: { lit: '#a57f80', mid: '#5f5a70', dark: '#3a4058' },
    near: { lit: '#5d6680', mid: '#2c3f56', dark: '#12263a' },
    stars: 130,
    wash: [0.8, 0.84, 0.98],
  },
  night: {
    sky: [
      [3.2, '#2f4a63'],
      [4.6, '#28435e'],
      [6.4, '#1b3450'],
      [8.6, '#132743'],
      [11, '#0d1d36'],
      [14, '#081428'],
    ],
    away: '#0c1b33',
    sun: [10.6, 10.4], // the light of the stars
    glow: ['#7f9fc0', '#4a6d92', 0.34],
    cloud: ['#0a1830', '#5f7f9f'],
    far: { lit: '#8ea6bd', mid: '#475f7c', dark: '#26395a' },
    near: { lit: '#5a7492', mid: '#223a57', dark: '#0e1e36' },
    stars: 260,
    river: true,
    wash: [0.7, 0.8, 1.0],
  },
  early: {
    sky: [
      [3.2, '#8e8f8a'],
      [4.4, '#7d9a98'],
      [5.6, '#4f7f8c'],
      [7.2, '#2f5f7a'],
      [9.4, '#1f4366'],
      [12, '#162f50'],
      [14, '#102341'],
    ],
    away: '#1a3757',
    sun: [18.2, 3.6],
    glow: ['#f0c79a', '#a9a89a', 0.6],
    cloud: ['#1b3a58', '#c9b7a6'],
    far: { lit: '#c9b3a6', mid: '#75869a', dark: '#475a78' },
    near: { lit: '#8a94a8', mid: '#3a5270', dark: '#182c46' },
    stars: 60,
    wash: [0.84, 0.9, 1.0],
  },
  dawn: {
    sky: [
      [3.2, '#e0936a'],
      [4.2, '#eba877'],
      [5.2, '#d9b08a'],
      [6.6, '#9fa89c'],
      [8.4, '#5f8c98'],
      [10.6, '#3a6a86'],
      [14, '#26506f'],
    ],
    away: '#3f6f88',
    sun: [17.4, 3.9],
    glow: ['#ffc27a', '#ee9560', 0.9],
    cloud: ['#4a7288', '#ffc49a'],
    far: { lit: '#f3b48c', mid: '#b98a8a', dark: '#776c88' },
    near: { lit: '#c59a94', mid: '#5f6684', dark: '#263a58' },
    stars: 14,
    wash: [0.98, 0.97, 0.98],
  },
  sunrise: {
    sky: [
      [3.2, '#f0a066'],
      [4.4, '#f8bf7c'],
      [5.6, '#f3cf9c'],
      [7, '#c7ccb4'],
      [8.8, '#8bb5b8'],
      [11, '#5b95ac'],
      [14, '#3f7b99'],
    ],
    away: '#6fa3b0',
    sun: [16.3, 4.7],
    disc: 0.62,
    glow: ['#fff0b8', '#ffb468', 1.25],
    cloud: ['#8fb3b4', '#ffe2b0'],
    far: { lit: '#ffd09c', mid: '#dba192', dark: '#9b8298' },
    near: { lit: '#f0bb9a', mid: '#8f7f98', dark: '#3a4866' },
    stars: 0,
    wash: [1.06, 1.0, 0.92],
  },
};
const LAMP = '#ffd07a';
const STAR = '#f6ebcf';

/** `where` says where things are: { moon: [x, y, r], theatre: [x, y, size], workshop, bells, towers: [[x, wide, tall]] }. */
export const paintSky = ({ g, x0, x1, y0, y1 }, C, where = {}) => {
  const [sx, sy] = C.sun;
  const right = sx > 9.75 ? -1 : 1; // the light is on the left, or on the right
  const r = dice(5);
  for (let y = y0; y < y1; y += 0.06) {
    const c = ramp(C.sky, y);
    const f = g.createLinearGradient(x0, 0, x1, 0);
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const x = x0 + (x1 - x0) * k;
      const away = Math.max(0, ((x - sx) * right) / 24) * (y > 6.5 ? 0.35 : 0.72);
      f.addColorStop(k, mix(c, C.away, away));
    }
    g.fillStyle = f;
    g.fillRect(x0, y, x1 - x0, 0.08);
  }
  const [hot, warm, strong] = C.glow;
  const glow = g.createRadialGradient(sx, sy, 0.2, sx, sy, 7);
  glow.addColorStop(0, thin(hot, Math.min(1, 0.75 * strong)));
  glow.addColorStop(0.4, thin(warm, Math.min(1, 0.32 * strong)));
  glow.addColorStop(1, thin(warm, 0));
  g.fillStyle = glow;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (C.river) river(g, r, x0, x1);
  // long thin clouds, lit from below
  for (let i = 0; i < 26; i++) {
    const y = r(5.2, 12.4);
    const x = r(x0, x1);
    const w = r(1.6, 5.5);
    const lit = Math.max(0, 1 - Math.abs(x - sx) / 16) * Math.max(0, 1 - Math.abs(y - sy) / 7);
    const p = [];
    for (let k = 0; k <= 12; k++)
      p.push([x + (k / 12 - 0.5) * w, y + Math.sin(k * 0.7 + i) * 0.05 + (k / 12) * 0.32]);
    const base = ramp(C.sky, y);
    stroke(g, p, r(0.06, 0.2), thin(mix(mix(base, C.cloud[0], 0.35), C.cloud[1], lit * 0.85), 0.55));
  }
  for (let i = 0; i < C.stars; i++) {
    const y = r(6.8, y1);
    const s = r(0.012, 0.034) * (i % 11 ? 1 : 1.5);
    disc(g, r(x0, x1), y, s, s, thin(STAR, Math.max(0, Math.min(1, (y - 6.4) / 3))));
  }
  if (C.disc) {
    disc(g, sx, sy, C.disc * 1.5, C.disc * 1.5, thin('#fff2c0', 0.5));
    disc(g, sx, sy, C.disc, C.disc, '#fffbe6');
  }
  // the moon, a day or two old
  if (!where.moon) return;
  const [mx, my, mr] = where.moon;
  disc(g, mx, my, mr, mr, mix(ramp(C.sky, my), C.cloud[1], 0.12));
  g.save();
  g.beginPath();
  g.arc(mx, my, mr, 0, 7);
  g.clip();
  g.beginPath();
  g.arc(mx, my, mr, 0, 7);
  g.arc(mx + mr * 0.42, my + mr * 0.22, mr * 0.98, 0, 7, true);
  g.fillStyle = '#f4dfb0';
  g.fill('evenodd');
  g.restore();
};

/** The river of stars, across the middle of the night. */
const river = (g, r, x0, x1) => {
  const at = (t) => [x0 + (x1 - x0) * t, 6.4 + t * 5.2 + Math.sin(t * 5) * 0.5];
  for (let i = 0; i < 520; i++) {
    const [x, y] = at(r());
    const off = (r() + r() + r() - 1.5) * 1.5;
    const s = r(0.2, 0.75);
    disc(
      g,
      x + r(-0.4, 0.4),
      y + off,
      s * 1.4,
      s * 0.6,
      thin(['#6d86a6', '#8a8fb0', '#4f7396'][i % 3], 0.07 * (1 - Math.abs(off) / 2.4)),
      0.3,
    );
  }
  for (let i = 0; i < 420; i++) {
    const [x, y] = at(r());
    const s = r(0.008, 0.026);
    disc(g, x, y + (r() + r() + r() - 1.5) * 1.1, s, s, thin(STAR, r(0.35, 0.95)));
  }
};

/** One round head of cloud: its body, and the light on the side where the light comes from. Only the light draws it; its foot is lost in what is below. */
const head = (g, x, y, s, body, bright, strong, side) => {
  const b = g.createRadialGradient(x, y + s * 0.15, s * 0.3, x, y, s);
  b.addColorStop(0, body);
  b.addColorStop(0.86, body);
  b.addColorStop(1, thin(body, 0.72));
  disc(g, x, y, s, s * 0.92, b);
  const [lx, ly] = [x - s * 0.34 * side, y + s * 0.36];
  const f = g.createRadialGradient(lx, ly, s * 0.05, lx, ly, s * 0.95);
  f.addColorStop(0, thin(bright, strong));
  f.addColorStop(0.5, thin(bright, strong * 0.82));
  f.addColorStop(0.75, thin(bright, strong * 0.3));
  f.addColorStop(1, thin(bright, 0));
  g.save();
  g.beginPath();
  g.ellipse(x, y, s, s * 0.92, 0, 0, Math.PI * 2);
  g.clip();
  disc(g, lx, ly, s, s, f);
  g.restore();
};

/** A heap of cloud: small heads along the crest, great ones in front of them, and a foot that melts away. */
const heap = (g, cx, base, wide, tall, C, r) => {
  const crest = (k) => tall * (1 - Math.abs(k) ** 1.7) * (0.72 + 0.28 * Math.sin(k * 5 + cx * 3));
  const side = C.sun[0] > 9.75 ? -1 : 1;
  const lit = Math.max(0, 1 - Math.max(0, (cx - C.sun[0]) * side) / 24);
  for (const [n, size, depth, dim] of [
    [15, 0.15, 0.02, 1],
    [12, 0.23, 0.2, 0.86],
    [9, 0.32, 0.42, 0.62],
    [7, 0.42, 0.68, 0.34],
  ])
    for (let i = 0; i < n; i++) {
      const k = r(-1, 1) * (0.72 + depth * 0.4);
      const s = size * tall * r(0.7, 1.35);
      const y = base + crest(k) * (1 - depth) - s * 0.4 + r(-0.05, 0.05) * tall;
      const body = mix(mix(C.mid, C.dark, 0.15 + depth * 0.95), C.dark, Math.max(0, k * side) * 0.35);
      head(
        g,
        cx + (k * wide) / 2,
        y,
        s,
        body,
        mix(C.mid, C.lit, (0.4 + 0.6 * lit) * (0.72 - 0.28 * k * side)),
        dim * (0.6 + 0.4 * lit),
        side,
      );
    }
};
const mist = (g, x0, x1, y0, y1, c0, c1) => {
  const f = g.createLinearGradient(0, y1, 0, y0);
  f.addColorStop(0, c1);
  f.addColorStop(1, c0);
  g.fillStyle = f;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
};

const between = (C, k) => ({
  sun: C.sun,
  lit: mix(C.far.lit, C.near.lit, k),
  mid: mix(C.far.mid, C.near.mid, k),
  dark: mix(C.far.dark, C.near.dark, k),
});
/** A row of heaps from one side to the other, standing in their own mist. */
const row = ({ g, x0, x1, y0 }, C, r, { y, wide, tall, near }) => {
  const c = between(C, near);
  for (let x = x0 - 1; x < x1 + 2; x += wide * r(0.5, 0.85))
    heap(g, x, y, wide * r(0.8, 1.5), tall * r(0.45, 1.5), c, r);
  mist(g, x0, x1, y - tall * 0.35, y + tall * 0.3, thin(c.dark, 0.9), thin(c.dark, 0));
  g.fillStyle = c.dark;
  g.fillRect(x0, y0, x1 - x0, y - tall * 0.34 - y0);
};

export const paintFar = (s, C, where = {}) => {
  const { g } = s;
  const r = dice(21);
  row(s, C, r, { y: 3.95, wide: 1.7, tall: 0.5, near: 0 });
  (where.towers ?? []).forEach(([x, wide, tall], i) =>
    heap(g, x, 3.75, wide, tall, between(C, 0.06 + i * 0.05), r),
  );
  row(s, C, r, { y: 3.5, wide: 2.9, tall: 0.85, near: 0.16 });
  const { theatre: a, workshop: b, bells: c } = where;
  if (a) islet(g, a, 3, theatre);
  if (b) islet(g, b, 8, workshop);
  if (a && b) bridge(g, [a[0] + a[2] * 0.55, a[1]], [b[0] - b[2] * 0.55, b[1]]);
  if (c) islet(g, c, 12, bells);
  row(s, C, r, { y: 2.75, wide: 4.4, tall: 1.25, near: 0.4 });
};
export const paintNear = (s, C) => {
  const r = dice(44);
  row(s, C, r, { y: 1.35, wide: 6.2, tall: 1.5, near: 0.74 });
  row(s, C, r, { y: -0.35, wide: 8.4, tall: 1.7, near: 1 });
};

/* ---- far-off pieces ---- */

const islet = (g, [x, y, w], seed, on) => {
  const r = dice(seed);
  const rock = [
    [x - w / 2, y],
    [x + w / 2, y],
    [x + w * 0.36, y - w * 0.2],
    [x + w * 0.14, y - w * 0.34],
    [x + w * 0.02, y - w * 0.62],
    [x - w * 0.1, y - w * 0.4],
    [x - w * 0.34, y - w * 0.22],
  ];
  shape(g, shaky(rock, 0.025, r, 0.1), '#3b4654');
  shape(
    g,
    shaky(
      rock.map(([a, b]) => [x + (a - x) * 0.55 - w * 0.17, y + (b - y) * 0.7]),
      0.02,
      r,
      0.1,
    ),
    '#8a5f58',
  );
  shape(
    g,
    shaky(
      [
        [x - w / 2 - 0.03, y - 0.04],
        [x + w / 2 + 0.03, y - 0.04],
        [x + w / 2, y + 0.05],
        [x - w / 2, y + 0.05],
      ],
      0.015,
      r,
      0.08,
    ),
    '#3f5a4c',
  );
  g.save();
  g.translate(x, y + 0.04);
  g.scale(w / 1.7, w / 1.7); // the things on it are drawn for one 1.7 wide
  on(g, 0, 0, 1.7);
  g.restore();
};
const dark = '#2c3c49';
const warm = '#b87a5a';

/** The open-air theatre: a shell, a screen that glows. */
const theatre = (g, x, y, w) => {
  g.beginPath();
  g.ellipse(x + 0.08, y, w * 0.36, w * 0.4, 0, 0, Math.PI);
  g.fillStyle = dark;
  g.fill();
  g.beginPath();
  g.ellipse(x + 0.02, y, w * 0.32, w * 0.36, 0, 0, Math.PI);
  g.fillStyle = '#7d5a56';
  g.fill();
  shape(
    g,
    [
      [x - 0.26, y + 0.1],
      [x + 0.24, y + 0.1],
      [x + 0.24, y + 0.4],
      [x - 0.26, y + 0.4],
    ],
    '#ffe2a4',
  );
  for (let i = 0; i < 4; i++) disc(g, x - 0.62 + i * 0.09, y + 0.03, 0.03, 0.04, dark);
};
/** The studio's workshop: a crooked roof, a chimney, and the bomb it is known for, hanging from the crane. */
const workshop = (g, x, y) => {
  shape(
    g,
    [
      [x - 0.55, y],
      [x + 0.3, y],
      [x + 0.32, y + 0.5],
      [x - 0.56, y + 0.52],
    ],
    '#5a4f55',
  );
  shape(
    g,
    [
      [x - 0.55, y],
      [x - 0.3, y],
      [x - 0.3, y + 0.52],
      [x - 0.56, y + 0.52],
    ],
    warm,
  );
  shape(
    g,
    [
      [x - 0.7, y + 0.48],
      [x + 0.44, y + 0.44],
      [x + 0.1, y + 0.86],
      [x - 0.42, y + 0.9],
    ],
    dark,
  );
  shape(
    g,
    [
      [x + 0.0, y + 0.75],
      [x + 0.13, y + 0.75],
      [x + 0.14, y + 1.12],
      [x - 0.01, y + 1.12],
    ],
    '#4a4350',
  );
  for (const [a, b] of [
    [-0.42, 0.2],
    [-0.1, 0.2],
    [0.12, 0.2],
  ])
    shape(
      g,
      [
        [x + a, y + b],
        [x + a + 0.13, y + b],
        [x + a + 0.13, y + b + 0.17],
        [x + a, y + b + 0.17],
      ],
      LAMP,
    );
  stroke(
    g,
    [
      [x + 0.5, y],
      [x + 0.5, y + 1.15],
      [x + 0.92, y + 1.02],
    ],
    0.045,
    dark,
  );
  stroke(
    g,
    [
      [x + 0.92, y + 1.02],
      [x + 0.92, y + 0.72],
    ],
    0.02,
    dark,
  );
  disc(g, x + 0.92, y + 0.56, 0.17, 0.17, '#1c2833');
  disc(g, x + 0.86, y + 0.61, 0.05, 0.04, warm);
  disc(g, x + 1.05, y + 0.78, 0.045, 0.045, '#ffb04a');
};
/** The bells at the end of the way. */
const bells = (g, x, y) => {
  stroke(
    g,
    [
      [x - 0.5, y],
      [x - 0.44, y + 1.4],
      [x + 0.46, y + 1.4],
      [x + 0.5, y],
    ],
    0.11,
    dark,
  );
  for (const a of [-0.24, 0.02, 0.27]) disc(g, x + a, y + 1.02, 0.1, 0.16, '#d79a55');
};
const bridge = (g, a, b) => {
  const p = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.26]);
  }
  stroke(g, p, 0.022, dark);
  p.slice(1, -1).forEach(([x, y], i) =>
    shape(
      g,
      [
        [x - 0.045, y - 0.01],
        [x + 0.04, y],
        [x + 0.045, y + 0.09],
        [x - 0.04, y + 0.1],
      ],
      i % 3 ? '#d9b58d' : STAR,
    ),
  );
};
