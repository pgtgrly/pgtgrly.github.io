/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two canvases for every board: the paint, and a second one that says how high, how shiny and how metallic each place is, so the little mirrors really flash.

export const TAU = Math.PI * 2,
  K = '#160d0a',
  W = '#fff4d8',
  RED = '#c9141b',
  DEEP = '#7c0a14',
  VERM = '#ee4419',
  ORG = '#f98b12',
  YEL = '#ffc917',
  LEM = '#ffe97a',
  GRN = '#0b7a43',
  DGR = '#053f2a',
  LIM = '#8fcc3a',
  TUR = '#12b0bd',
  COB = '#1650c4',
  NAVY = '#0a1c5e',
  MAG = '#d6146d',
  PNK = '#ff9cc0',
  PUR = '#5c229a',
  ICE = '#bfeaff',
  SKY = '#4bb7f0';
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t;
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export let c,
  m,
  r = rng(1);
const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const tone = (h, k) => {
    const q = hex(h).map((v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)));
    return '#' + q.map((v) => v.toString(16).padStart(2, '0')).join('');
  },
  blend = (a, b, t) => {
    const p = hex(a),
      q = hex(b);
    return (
      '#' +
      p
        .map((v, i) =>
          Math.round(mix(v, q[i], t))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  };
// The road keeps several decorated trucks at hand. On a phone spare
// the tiny bumps on their paint a full desktop-sized surface. This
// ratio is set once for the ride. Article illustrations keep theirs.
let density = 1;
export function sizeBoards(shortSide) {
  density = clamp(shortSide / 610, 0.72, 1);
}
// start a board: units are whatever is asked for, whatever size the canvas is
export function board(w, h, px, base = RED, seed = 1) {
  if (density < 1 && px > 256) px = Math.max(256, Math.min(1248, 2 * Math.ceil(density * px * 0.5)));
  const a = document.createElement('canvas'),
    b = document.createElement('canvas'),
    k = px / w;
  a.width = px;
  a.height = Math.round(h * k);
  b.width = Math.max(4, px >> 1);
  b.height = Math.max(4, Math.round((h * k) / 2));
  c = a.getContext('2d');
  m = b.getContext('2d');
  c.scale(k, k);
  m.scale(k / 2, k / 2);
  r = rng(seed);
  fillAll(base, w, h);
  m.fillStyle = 'rgb(90,58,0)';
  m.fillRect(0, 0, w, h);
  return {
    paint: a,
    mask: b,
    w,
    h,
    k,
    use() {
      c = a.getContext('2d');
      m = b.getContext('2d');
    },
  };
}
const fillAll = (col, w, h) => {
  c.fillStyle = col;
  c.fillRect(0, 0, w, h);
};
export const ctx = () => c;
export const both = (f) => {
    c.save();
    m.save();
    f();
    c.restore();
    m.restore();
  },
  at = (x, y, s, a, f, sy = Math.abs(s)) =>
    both(() => {
      for (const q of [c, m]) {
        q.translate(x, y);
        if (a) q.rotate(a);
        q.scale(s, sy);
      }
      f();
    }),
  clip = (p, f) =>
    both(() => {
      c.clip(p);
      m.clip(p);
      f();
    });
export const P = (d) => new Path2D(d),
  fill = (p, s) => {
    c.fillStyle = s;
    c.fill(typeof p === 'string' ? P(p) : p);
  },
  line = (p, s, w) => {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.lineCap = c.lineJoin = 'round';
    c.stroke(typeof p === 'string' ? P(p) : p);
  },
  rect = (x, y, w, h, s) => {
    c.fillStyle = s;
    c.fillRect(x, y, w, h);
  },
  disc = (x, y, R, s, ry = R) => {
    c.fillStyle = s;
    c.beginPath();
    c.ellipse(x, y, R, ry, 0, 0, TAU);
    c.fill();
  },
  rp = (x, y, w, h, R = 0) => {
    const p = new Path2D();
    R ? p.roundRect(x, y, w, h, R) : p.rect(x, y, w, h);
    return p;
  };
export const down = (y, h, ...s) => {
    const g = c.createLinearGradient(0, y, 0, y + h);
    s.forEach(([a, b]) => g.addColorStop(a, b));
    return g;
  },
  glow = (x, y, R, ...s) => {
    const g = c.createRadialGradient(x, y, 0, x, y, R);
    s.forEach(([a, b]) => g.addColorStop(a, b));
    return g;
  };
export const grad = { down, glow };
export const solid = (p, high, rough, metal) => {
  m.fillStyle = `rgb(${high},${rough},${metal})`;
  m.fill(p);
};

/* one touch of the brush: thin, fat, thin */
export function dab(x0, y0, x1, y1, w, bend, col) {
  const dx = x1 - x0,
    dy = y1 - y0,
    l = Math.hypot(dx, dy) || 1,
    nx = -dy / l,
    ny = dx / l,
    mx = (x0 + x1) / 2 + nx * bend,
    my = (y0 + y1) / 2 + ny * bend;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1);
  c.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0);
  c.fill();
}
export function arcdab(x, y, R, a0, a1, w, col, ry = 1) {
  c.fillStyle = col;
  c.beginPath();
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = mix(a0, a1, i / n);
    c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R * ry);
  }
  for (let i = n; i >= 0; i--) {
    const t = i / n,
      a = mix(a0, a1, t),
      q = R - w * Math.pow(Math.sin(t * Math.PI), 0.75);
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * ry);
  }
  c.fill();
}
// a body drawn as a spine with a thickness
export function spine(pts, close = true) {
  const n = 10,
    out = [],
    L = [],
    R = [];
  const g = (i, k) => pts[clamp(i, 0, pts.length - 1)][k],
    cr = (i, t, k) => {
      const a = g(i - 1, k),
        b = g(i, k),
        d = g(i + 1, k),
        e = g(i + 2, k);
      return (
        0.5 *
        (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t)
      );
    };
  for (let i = 0; i < pts.length - 1; i++)
    for (let j = 0; j < n + (i === pts.length - 2 ? 1 : 0); j++)
      out.push([0, 1, 2].map((k) => cr(i, j / n, k)));
  out.forEach((p, i) => {
    const a = out[Math.max(0, i - 1)],
      b = out[Math.min(out.length - 1, i + 1)],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    L.push([p[0] - (dy / l) * p[2], p[1] + (dx / l) * p[2]]);
    R.push([p[0] + (dy / l) * p[2], p[1] - (dx / l) * p[2]]);
  });
  const q = new Path2D();
  [...L, ...R.reverse()].forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p)));
  q.closePath();
  q.mid = out;
  return q;
}
