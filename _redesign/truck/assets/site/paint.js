// The painter. Everything on the trucks is put on with a loaded brush: a dark shape first, then lighter strokes inside it, then the white ones.
// There are two canvases: the paint, and a second one that says how high, how shiny and how metallic each place is, so the little mirrors really flash.
import { GL, shape, step, span } from './font.js';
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
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t;
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
let c,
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
// start a board: units are whatever is asked for, whatever size the canvas is
export function board(w, h, px, base = RED, seed = 1) {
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
const down = (y, h, ...s) => {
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
const solid = (p, high, rough, metal) => {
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

/* mirrors, studs, gems */
export function mirror(x, y, R, rim = YEL) {
  disc(x, y, R * 1.34, K);
  disc(x, y, R * 1.24, rim);
  disc(x, y, R * 1.02, K);
  c.fillStyle = glow(x - R * 0.3, y - R * 0.4, R * 1.5, [0, '#ffffff'], [0.4, '#dfe7ee'], [1, '#93a3b4']);
  c.beginPath();
  c.arc(x, y, R * 0.94, 0, TAU);
  c.fill();
  const p = new Path2D();
  p.arc(x, y, R * 1.24, 0, TAU);
  solid(p, 170, 70, 0);
  const q = new Path2D();
  q.arc(x, y, R * 0.94, 0, TAU);
  solid(q, 120, 12, 255);
}
export function gem(x, y, R, col) {
  disc(x, y, R * 1.2, K);
  c.fillStyle = glow(
    x - R * 0.3,
    y - R * 0.35,
    R * 1.3,
    [0, tone(col, 0.7)],
    [0.45, col],
    [1, tone(col, -0.5)],
  );
  c.beginPath();
  c.arc(x, y, R, 0, TAU);
  c.fill();
  disc(x - R * 0.32, y - R * 0.36, R * 0.22, '#fff');
  const p = new Path2D();
  p.arc(x, y, R, 0, TAU);
  solid(p, 200, 20, 0);
}

/* flowers */
export function leaf(x, y, a, l, col = GRN, fat = 0.3) {
  at(x, y, l, a, () => {
    const p = P(`M0 0C${0.25} ${-fat} ${0.7} ${-fat * 0.9} 1 0C.7 ${fat * 0.9} .25 ${fat} 0 0Z`);
    c.fillStyle = K;
    line(p, K, 0.07);
    fill(p, tone(col, -0.45));
    fill(P(`M0 0C.25 ${-fat} .7 ${-fat * 0.9} 1 0C.7 ${-fat * 0.12} .3 ${-fat * 0.1} 0 0Z`), col);
    for (let i = 0; i < 5; i++) {
      const t = 0.16 + i * 0.15;
      dab(t, -0.01, t + 0.17, -fat * 0.72 * Math.sin(Math.PI * (t + 0.12)), 0.022, 0.02, tone(col, 0.5));
      dab(t, 0.015, t + 0.15, fat * 0.62 * Math.sin(Math.PI * (t + 0.12)), 0.018, -0.02, tone(col, 0.12));
    }
    line('M0 0Q.5 -.04 .97 0', LEM, 0.025);
  });
}
export function rose(x, y, R, col = RED, leaves = 4, a0 = r() * TAU) {
  for (let i = 0; i < leaves; i++)
    leaf(x, y, a0 + (i / leaves) * TAU + 0.35, R * 1.75, i % 2 ? GRN : '#17904a', 0.27);
  const hi = blend(col, '#ffffff', 0.82),
    lt = blend(col, '#ffd9e2', 0.5),
    dk = tone(col, -0.55);
  disc(x, y, R * 1.05, K);
  disc(x, y, R, dk);
  for (const [k, n, w] of [
    [1, 5, 0.5],
    [0.74, 5, 0.4],
    [0.5, 4, 0.3],
    [0.28, 3, 0.2],
  ])
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU + k * 5,
        s = (TAU / n) * 0.62;
      arcdab(x, y, R * k, a - s, a + s, R * w, dk);
      arcdab(x, y, R * k * 0.98, a - s * 0.94, a + s * 0.94, R * w * 0.82, col);
      arcdab(x, y, R * k * 0.97, a - s * 0.8, a + s * 0.7, R * w * 0.45, lt);
      arcdab(x, y, R * k * 0.955, a - s * 0.55, a + s * 0.5, R * w * 0.17, hi);
    }
  disc(x, y, R * 0.09, YEL);
}
export function daisy(x, y, R, col = W, mid = YEL, n = 10) {
  disc(x, y, R * 0.98, K);
  for (let i = 0; i < n; i++)
    at(x, y, R, (i / n) * TAU, () => {
      const p = P('M0 0C.2 -.26 .82 -.3 1 0C.82 .3 .2 .26 0 0Z');
      fill(p, tone(col, -0.35));
      line(p, K, 0.05);
      dab(0.12, 0, 0.98, 0, 0.19, 0, col);
      dab(0.4, -0.03, 0.95, -0.02, 0.06, 0, '#fff');
    });
  gem(x, y, R * 0.24, mid);
}
export function lotus(x, y, s, col = MAG) {
  at(x, y, s, 0, () => {
    const pet = (a, l, w, k) =>
      at(0, 0, 1, a, () => {
        const p = P(
          `M0 .06C${-w} ${-l * 0.22} ${-w * 0.85} ${-l * 0.74} 0 ${-l}C${w * 0.85} ${-l * 0.74} ${w} ${-l * 0.22} 0 .06Z`,
        );
        line(p, K, 0.055);
        c.fillStyle = down(-l, l, [0, col], [0.35, blend(col, '#ffffff', 0.35)], [1, '#fff1e6']);
        c.fill(p);
        for (const q of [-0.55, -0.28, 0, 0.28, 0.55])
          dab(
            q * w * 0.5,
            -l * 0.12,
            q * w * 0.35,
            -l * (0.86 - Math.abs(q) * 0.3),
            w * 0.055,
            q * w * 0.28,
            k,
          );
        solid(p, 130, 50, 0);
      });
    for (const q of [-1, 1]) {
      leaf(q * 0.12, 0.05, q > 0 ? -0.12 : Math.PI + 0.12, 1.25, GRN, 0.2);
      leaf(q * 0.1, 0.08, q > 0 ? 0.2 : Math.PI - 0.2, 0.95, LIM, 0.2);
    }
    for (const a of [1.28, 0.96, 0.62, 0.3])
      for (const q of [-1, 1]) pet(a * q, 0.95 + (1.28 - a) * 0.12, 0.27, blend(col, '#ffffff', 0.7));
    pet(0, 1.1, 0.3, '#ffffff');
    for (const a of [0.72, 0.36]) for (const q of [-1, 1]) pet(a * q, 0.64, 0.2, '#ffffff');
    pet(0, 0.7, 0.2, '#ffffff');
  });
}
export function spray(x, y, a, l, cols = [RED, YEL], bend = 0.5) {
  // a stem with leaves and buds
  at(x, y, l, a, () => {
    line(`M0 0Q.5 ${-bend} 1 ${-bend * 0.2}`, K, 0.06);
    line(`M0 0Q.5 ${-bend} 1 ${-bend * 0.2}`, LIM, 0.028);
    for (let i = 1; i < 8; i++) {
      const t = i / 8,
        u = 1 - t,
        px = 2 * u * t * 0.5 + t * t,
        py = -2 * u * t * bend - t * t * bend * 0.2,
        q = i % 2 ? 1 : -1;
      leaf(px, py, q * 0.95 - (t - 0.5) * 0.8, 0.26 * (1.1 - t * 0.5), i % 3 ? GRN : LIM, 0.32);
    }
    daisy(1, -bend * 0.2, 0.15, cols[0], cols[1], 7);
  });
}

/* borders. each fills a strip w long and h high */
const N = (w, h, k) => Math.max(1, Math.round(w / h / k));
export const BAND = {
  petals: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    const n = N(w, h, 0.72),
      s = w / n;
    for (let i = 0; i < n; i++) {
      const X = s * (i + 0.5);
      at(X, h, 1, 0, () => {
        fill(
          `M${-s * 0.5} 0Q${-s * 0.5} ${-h * 0.72} 0 ${-h * 0.94}Q${s * 0.5} ${-h * 0.72} ${s * 0.5} 0Z`,
          K,
        );
        fill(
          `M${-s * 0.43} 0Q${-s * 0.43} ${-h * 0.66} 0 ${-h * 0.86}Q${s * 0.43} ${-h * 0.66} ${s * 0.43} 0Z`,
          b,
        );
        for (const q of [-1, 0, 1])
          dab(q * s * 0.1, 0, q * s * 0.16, -h * (0.74 - Math.abs(q) * 0.14), s * 0.05, 0, d);
        disc(0, 0, s * 0.16, d);
      });
    }
  },
  chevrons: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    clip(rp(0, 0, w, h), () => {
      const s = h * 0.62,
        n = Math.ceil(w / 2 / s) + 2;
      for (const q of [-1, 1])
        for (let i = 0; i < n; i++) {
          const X = w / 2 + q * i * s * 2;
          fill(
            `M${X} 0h${q * s}l${q * h * 0.5} ${h / 2}l${-q * h * 0.5} ${h / 2}h${-q * s}l${q * h * 0.5} ${-h / 2}Z`,
            b,
          );
          if (d) line(`M${X + q * s} 0l${q * h * 0.5} ${h / 2}l${-q * h * 0.5} ${h / 2}`, d, h * 0.05);
        }
    });
  },
  stripes: (w, h, a, b) => {
    rect(0, 0, w, h, a);
    clip(rp(0, 0, w, h), () => {
      const s = h * 0.8,
        n = Math.ceil(w / 2 / s) + 2;
      for (const q of [-1, 1])
        for (let i = 0; i < n; i++) {
          const X = w / 2 + q * (i * s * 2 + s * 0.4);
          fill(`M${X} 0h${q * s}l${q * h * 0.8} ${h}h${-q * s}Z`, b);
        }
    });
  },
  mirrors: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    const n = N(w, h, 1.05),
      s = w / n;
    for (let i = 0; i < n; i++) {
      const X = s * (i + 0.5);
      fill(`M${X - s * 0.5} ${h / 2}L${X} ${h * 0.04}L${X + s * 0.5} ${h / 2}L${X} ${h * 0.96}Z`, K);
      fill(
        `M${X - s * 0.43} ${h / 2}L${X} ${h * 0.1}L${X + s * 0.43} ${h / 2}L${X} ${h * 0.9}Z`,
        i % 2 ? b : d,
      );
      mirror(X, h / 2, h * 0.17, W);
      for (const y of [0.13, 0.87]) gem(X + s * 0.5, h * y, h * 0.075, i % 2 ? d : b);
    }
  },
  roses: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    const n = N(w, h, 1.5),
      s = w / n;
    for (let i = 0; i < n; i++) {
      const X = s * (i + 0.5);
      for (const q of [-1, 1]) {
        leaf(X + q * s * 0.12, h / 2, q > 0 ? -0.35 : Math.PI + 0.35, s * 0.4, GRN, 0.3);
        leaf(X + q * s * 0.12, h / 2, q > 0 ? 0.35 : Math.PI - 0.35, s * 0.4, LIM, 0.3);
      }
      rose(X, h / 2, h * 0.33, i % 2 ? b : d, 0, i);
    }
  },
  vine: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    const n = N(w, h, 1.7),
      s = w / n;
    let p = `M0 ${h / 2}`;
    for (let i = 0; i < n; i++) p += `q${s * 0.5} ${(i % 2 ? 1 : -1) * h * 0.7} ${s} 0`;
    line(p, K, h * 0.11);
    line(p, LIM, h * 0.055);
    for (let i = 0; i < n; i++) {
      const q = i % 2 ? 1 : -1,
        X = s * (i + 0.5);
      leaf(X - s * 0.3, h / 2 - q * -h * 0.2, q * 0.9, h * 0.5, GRN, 0.34);
      leaf(X + s * 0.2, h / 2 + q * h * 0.28, -q * 1.1, h * 0.46, LIM, 0.34);
      daisy(X, h / 2 - q * h * 0.12, h * 0.24, i % 2 ? b : d, YEL, 8);
    }
  },
  beads: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    const n = N(w, h, 1),
      s = w / n;
    for (let i = 0; i < n; i++) gem(s * (i + 0.5), h / 2, h * 0.32, i % 2 ? b : d);
  },
  zig: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    const n = N(w, h, 1),
      s = w / n;
    for (let i = 0; i < n; i++) {
      fill(`M${s * i} ${h}L${s * (i + 0.5)} ${h * 0.08}L${s * (i + 1)} ${h}Z`, b);
      fill(`M${s * (i + 0.22)} ${h}L${s * (i + 0.5)} ${h * 0.45}L${s * (i + 0.78)} ${h}Z`, d);
      disc(s * i, h * 0.28, h * 0.1, d);
    }
    disc(w, h * 0.28, h * 0.1, d);
  },
  rope: (w, h, a, b, d) => {
    rect(0, 0, w, h, a);
    const n = N(w, h, 0.55),
      s = w / n;
    for (let i = -1; i <= n; i++) {
      dab(s * i, h * 0.94, s * (i + 2), h * 0.06, h * 0.22, 0, i % 2 ? b : d);
    }
  },
};
export const band = (kind, x, y, w, h, a, b, d, turn = 0) =>
  at(x, y, 1, turn, () => {
    clip(rp(0, 0, w, h), () => {
      BAND[kind](w, h, a, b, d);
      rect(0, 0, w, h * 0.035, K);
      rect(0, h * 0.965, w, h * 0.035, K);
    });
  });
// the same border all round, with a corner piece
export function surround(kind, x, y, w, h, t, a, b, d, corner = 'mirror') {
  band(kind, x + t, y, w - t * 2, t, a, b, d);
  at(x + w - t, y + h, 1, Math.PI, () => band(kind, 0, 0, w - t * 2, t, a, b, d));
  at(x, y + h - t, 1, -Math.PI / 2, () => band(kind, 0, 0, h - t * 2, t, a, b, d));
  at(x + w, y + t, 1, Math.PI / 2, () => band(kind, 0, 0, h - t * 2, t, a, b, d));
  for (const [X, Y] of [
    [x, y],
    [x + w - t, y],
    [x, y + h - t],
    [x + w - t, y + h - t],
  ]) {
    rect(X, Y, t, t, K);
    rect(X + t * 0.05, Y + t * 0.05, t * 0.9, t * 0.9, b);
    if (corner === 'mirror') {
      daisy(X + t / 2, Y + t / 2, t * 0.42, d, YEL, 8);
      mirror(X + t / 2, Y + t / 2, t * 0.13, YEL);
    } else rose(X + t / 2, Y + t / 2, t * 0.34, d, 4, 0.4);
  }
}
export function rays(x, y, R, n, a, b, f = 0) {
  for (let i = 0; i < n * 2; i++) {
    c.fillStyle = i % 2 ? b : a;
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, R, f + (i / n / 2) * TAU, f + ((i + 1.04) / n / 2) * TAU);
    c.fill();
  }
}
export function medal(x, y, R, a = RED, b = YEL) {
  disc(x, y, R * 1.05, K);
  clip(
    (() => {
      const p = new Path2D();
      p.arc(x, y, R, 0, TAU);
      return p;
    })(),
    () => rays(x, y, R, 16, a, b),
  );
  for (let i = 0; i < 16; i++) {
    const t = ((i + 0.25) / 16) * TAU;
    gem(x + Math.cos(t) * R * 0.88, y + Math.sin(t) * R * 0.88, R * 0.065, W);
  }
  daisy(x, y, R * 0.62, W, RED, 12);
  mirror(x, y, R * 0.24, YEL);
}

/* birds and beasts */
export function feather(x, y, R, a = 0) {
  at(x, y, R, a, () => {
    disc(0, 0, 1.12, K, 1.42);
    disc(0, 0, 1, '#1b9a4d', 1.3);
    for (let i = 0; i < 9; i++) {
      const t = -Math.PI / 2 + (i - 4) * 0.5;
      dab(Math.cos(t) * 0.5, Math.sin(t) * 0.66, Math.cos(t) * 0.98, Math.sin(t) * 1.26, 0.07, 0, LIM);
    }
    disc(0, 0.1, 0.78, '#e2a417', 1);
    disc(0, 0.16, 0.6, TUR, 0.76);
    disc(0, 0.24, 0.42, NAVY, 0.52);
    disc(-0.12, -0.02, 0.1, '#fff');
    const p = new Path2D();
    p.ellipse(0, 0.1, 0.78, 1, 0, 0, TAU);
    solid(p, 120, 26, 90);
  });
}
export function peacock(x, y, s, flip = 1) {
  // stands on (x, y), about 1 tall, its tail falling away behind
  at(x, y, s * flip, 0, () => {
    const tail = [];
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 6 + row; i++) {
        const t = (i + 0.5 * (row % 2)) / (5 + row),
          a = mix(2.05, 3.02, t),
          R = 0.34 + row * 0.17;
        tail.push([-0.08 + Math.cos(a) * R * 1.25, -0.44 + Math.sin(a) * R * 1.12 + row * 0.025, a, row]);
      }
    const hull = P('M-.02 -.62C-.3 -.7 -.9 -.52 -1.22 -.2C-1.34 .02 -1.2 .4 -.9 .5C-.6 .56 -.24 .2 .06 -.3Z');
    line(hull, K, 0.05);
    fill(hull, DGR);
    for (let i = 0; i < 46; i++) {
      const a = mix(1.98, 3.1, i / 45),
        R = 1.06 + 0.1 * Math.sin(i * 2.3);
      dab(
        -0.02,
        -0.44,
        -0.08 + Math.cos(a) * R * 1.18,
        -0.42 + Math.sin(a) * R,
        0.012,
        0.05,
        i % 3 ? '#1c8d50' : LIM,
      );
    }
    for (const [X, Y, a, row] of tail.reverse())
      feather(X, Y, 0.052 + row * 0.007, a - Math.PI / 2 - 0.1 + Math.PI);
    for (const q of [0, 0.12]) {
      line(
        `M${-0.02 + q} -.24L${0.0 + q} -.02M${q} -.02l-.07 .02M${q} -.02l.09 .02M${q} -.02l.02 .035`,
        K,
        0.04,
      );
      line(`M${-0.02 + q} -.24L${0.0 + q} -.02M${q} -.02l-.07 .02M${q} -.02l.09 .02`, ORG, 0.02);
    }
    const b = spine([
      [-0.3, -0.5, 0.02],
      [-0.2, -0.44, 0.1],
      [-0.02, -0.38, 0.165],
      [0.12, -0.45, 0.15],
      [0.19, -0.6, 0.095],
      [0.19, -0.76, 0.066],
      [0.24, -0.9, 0.056],
      [0.3, -0.955, 0.068],
      [0.35, -0.955, 0.04],
    ]);
    line(b, K, 0.045);
    c.fillStyle = down(-1, 0.8, [0, SKY], [0.35, COB], [1, NAVY]);
    c.fill(b);
    clip(b, () => {
      for (let j = 0; j < 17; j++)
        for (let i = 0; i < 9; i++)
          arcdab(
            -0.14 + i * 0.062 + (j % 2) * 0.031,
            -0.86 + j * 0.043,
            0.036,
            0.2,
            Math.PI - 0.2,
            0.015,
            j % 3 === 0 ? '#7fe0ff' : TUR,
          );
      dab(0.07, -0.35, 0.16, -0.8, 0.02, -0.09, '#bdf3ff');
    });
    const wing = P(
      'M.12 -.5C-.04 -.6 -.28 -.56 -.42 -.42C-.3 -.26 -.04 -.22 .08 -.34C.13 -.4 .14 -.46 .12 -.5Z',
    );
    line(wing, K, 0.035);
    fill(wing, ORG);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 7 - j; i++) {
        const X = 0.05 - i * 0.062 - j * 0.03,
          Y = -0.49 + j * 0.055 + i * 0.012;
        arcdab(X, Y, 0.046, -0.2, Math.PI + 0.1, 0.032, [RED, YEL, W, VERM][j]);
        arcdab(X, Y, 0.046, 0.1, Math.PI - 0.2, 0.01, K);
      }
    fill('M.38 -.985L.49 -.945L.375 -.925Z', K);
    fill('M.385 -.972L.468 -.946L.38 -.934Z', YEL);
    disc(0.325, -0.965, 0.036, W, 0.026);
    disc(0.332, -0.965, 0.015, K);
    dab(0.27, -1, 0.37, -0.99, 0.008, -0.015, W);
    for (const [a, l] of [
      [-0.62, 0.14],
      [-0.34, 0.165],
      [-0.05, 0.175],
      [0.24, 0.16],
    ]) {
      const X = 0.285 + Math.sin(a) * l,
        Y = -1.0 - Math.cos(a) * l;
      line(`M.285 -1.0L${X} ${Y}`, K, 0.012);
      disc(X, Y, 0.03, K);
      disc(X, Y, 0.022, TUR);
      disc(X, Y, 0.01, YEL);
    }
  });
}
export function tiger(x, y, s) {
  at(x, y, s, 0, () => {
    const two = (f) => {
      for (const q of [-1, 1]) at(0, 0, q, 0, () => f(q), 1);
    };
    two(() => {
      disc(-0.6, -0.62, 0.27, K);
      disc(-0.6, -0.62, 0.23, ORG);
      disc(-0.6, -0.6, 0.14, '#3a1408');
      dab(-0.72, -0.55, -0.52, -0.7, 0.03, 0, W);
    });
    const head = P(
      'M0 -.82C.5 -.84 .84 -.5 .86 -.08C.96 .1 .92 .34 .7 .44C.6 .72 .3 .92 0 .94C-.3 .92 -.6 .72 -.7 .44C-.92 .34 -.96 .1 -.86 -.08C-.84 -.5 -.5 -.84 0 -.82Z',
    );
    line(head, K, 0.09);
    c.fillStyle = glow(0, -0.1, 1.05, [0, '#ffd23c'], [0.45, ORG], [1, '#c9430c']);
    c.fill(head);
    two(() => {
      for (let i = 0; i < 9; i++)
        dab(
          -0.86 + i * 0.03,
          0.02 + i * 0.055,
          -1.02 + i * 0.05,
          0.16 + i * 0.075,
          0.03,
          0.02,
          i % 2 ? W : YEL,
        );
      fill('M-.12 .2C-.5 .06 -.78 .2 -.66 .46C-.56 .72 -.2 .74 0 .6V.2Z', W);
      fill('M-.14 -.24C-.3 -.44 -.58 -.4 -.66 -.2C-.5 -.2 -.3 -.14 -.14 -.24Z', W);
      for (const [a, b, d, e, w, k] of [
        [-0.06, -0.8, -0.1, -0.42, 0.05, 0.02],
        [-0.2, -0.82, -0.26, -0.5, 0.06, 0.03],
        [-0.4, -0.76, -0.38, -0.52, 0.05, 0.03],
        [-0.86, -0.2, -0.6, -0.08, 0.05, -0.03],
        [-0.88, 0.02, -0.62, 0.04, 0.055, -0.03],
        [-0.84, 0.24, -0.58, 0.16, 0.05, 0.02],
        [-0.72, 0.46, -0.52, 0.32, 0.045, 0.02],
        [-0.6, 0.64, -0.42, 0.46, 0.045, 0.02],
        [-0.72, -0.44, -0.52, -0.32, 0.045, -0.02],
      ])
        dab(a, b, d, e, w, k, K);
      fill('M-.6 -.12C-.48 -.3 -.24 -.26 -.14 -.02C-.3 .06 -.5 .04 -.6 -.12Z', K);
      fill('M-.53 -.11C-.45 -.23 -.27 -.2 -.19 -.03C-.31 .02 -.46 .01 -.53 -.11Z', '#e9f25a');
      disc(-0.35, -0.1, 0.085, GRN);
      disc(-0.35, -0.1, 0.055, K);
      disc(-0.375, -0.13, 0.022, '#fff');
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) disc(-0.26 - i * 0.1, 0.36 + j * 0.09 + i * 0.01, 0.017, K);
      for (let i = 0; i < 4; i++) dab(-0.3, 0.38 + i * 0.07, -1.12, 0.22 + i * 0.17, 0.012, -0.06, '#fff');
    });
    fill('M-.2 .12C-.1 .06 .1 .06 .2 .12C.18 .24 .06 .32 0 .34C-.06 .32 -.18 .24 -.2 .12Z', K);
    fill('M-.16 .13C-.08 .09 .08 .09 .16 .13C.13 .21 .05 .27 0 .29C-.05 .27 -.13 .21 -.16 .13Z', '#e8506c');
    dab(-0.1, 0.13, 0.1, 0.13, 0.016, 0.01, W);
    line('M0 .33V.44M-.36 .5C-.24 .62 -.06 .58 0 .44C.06 .58 .24 .62 .36 .5', K, 0.035);
    fill('M-.24 .6C-.1 .66 .1 .66 .24 .6C.18 .82 -.18 .82 -.24 .6Z', '#8d0f1d');
    for (const q of [-1, 1]) fill(`M${q * 0.17} .6l${q * 0.045} .02l${-q * 0.04} .12Z`, '#fff');
    disc(0, 0.77, 0.09, '#ff8fa3', 0.045);
  });
}
export function eyes(x, y, s, iris = '#7a3d10') {
  for (const q of [-1, 1])
    at(x + q * s * 1.12, y, s * q, 0, () => {
      const e = P('M-.92 .1C-.6 -.42 .28 -.52 1.02 .06C.44 .46 -.5 .5 -.92 .1Z');
      line(e, K, 0.12);
      fill(e, '#fffdf4');
      clip(e, () => {
        c.fillStyle = glow(0, -0.02, 0.42, [0, iris], [0.6, tone(iris, 0.3)], [0.92, K], [1, K]);
        c.beginPath();
        c.arc(0, -0.02, 0.42, 0, TAU);
        c.fill();
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU;
          dab(
            Math.cos(a) * 0.18,
            Math.sin(a) * 0.18 - 0.02,
            Math.cos(a) * 0.36,
            Math.sin(a) * 0.36 - 0.02,
            0.015,
            0,
            YEL,
          );
        }
        disc(0, -0.02, 0.17, K);
        disc(-0.13, -0.15, 0.085, '#fff');
        disc(0.12, 0.1, 0.04, '#fff');
        rect(-1, -0.6, 2.2, 0.24, 'rgba(60,10,20,.25)');
      });
      line('M-.92 .1C-.6 -.42 .28 -.52 1.02 .06', K, 0.13);
      dab(0.8, -0.06, 1.42, -0.26, 0.07, 0.05, K);
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        dab(
          mix(-0.5, 0.92, t),
          -0.36 + Math.abs(t - 0.35) * 0.42,
          mix(-0.62, 1.16, t),
          -0.62 + Math.abs(t - 0.3) * 0.4,
          0.025,
          -0.02,
          K,
        );
      }
      dab(-1, -0.62, 1.3, -0.56, 0.13, -0.44, K);
      dab(-0.8, -0.68, 0.9, -0.72, 0.03, -0.34, tone(RED, -0.2));
    });
}
export function fizz(x, y, s) {
  at(x, y, s, 0, () => {
    for (const q of [-1, 1]) {
      at(q * 0.5, -0.62, 1, q * -0.5, () => {
        disc(0, 0, 0.17, K, 0.4);
        disc(0, 0, 0.13, COB, 0.36);
      });
      disc(q * 0.22, -0.04, 0.2, K, 0.09);
      disc(q * 0.22, -0.05, 0.16, ORG, 0.06);
    }
    disc(0, -0.72, 0.62, K, 0.78);
    c.fillStyle = glow(-0.2, -1.1, 1.2, [0, SKY], [0.5, '#1f7fe0'], [1, COB]);
    c.beginPath();
    c.ellipse(0, -0.72, 0.56, 0.72, 0, 0, TAU);
    c.fill();
    disc(0, -0.56, 0.4, W, 0.48);
    for (const q of [-1, 1]) {
      disc(q * 0.2, -1.12, 0.15, '#fff', 0.18);
      disc(q * 0.17, -1.1, 0.075, K, 0.095);
      disc(q * 0.14, -1.14, 0.028, '#fff');
    }
    fill('M-.13 -1L.13 -1L0 -.84Z', K);
    fill('M-.09 -.985L.09 -.985L0 -.87Z', ORG);
    dab(-0.4, -1.05, -0.46, -0.5, 0.04, -0.04, '#aee4ff');
  });
}
// a picture of somewhere nice, in a cusped arch
export function view(x, y, w, h, kind = 0) {
  at(x, y, 1, 0, () => {
    const A = P(
      `M0 ${h}V${h * 0.34}Q${w * 0.02} ${h * 0.16} ${w * 0.16} ${h * 0.17}Q${w * 0.2} ${h * 0.04} ${w * 0.34} ${h * 0.07}Q${w * 0.42} ${h * 0.02} ${w * 0.5} ${-h * 0.04}Q${w * 0.58} ${h * 0.02} ${w * 0.66} ${h * 0.07}Q${w * 0.8} ${h * 0.04} ${w * 0.84} ${h * 0.17}Q${w * 0.98} ${h * 0.16} ${w} ${h * 0.34}V${h}Z`,
    );
    line(A, K, w * 0.05);
    line(A, YEL, w * 0.03);
    clip(A, () => {
      const sky = [
        [
          [0, '#1c3fa8'],
          [0.3, '#5a9be0'],
          [0.52, '#ffd27a'],
          [0.6, '#ff8a3a'],
        ],
        [
          [0, '#2a0d5c'],
          [0.3, '#c0256b'],
          [0.5, '#ff7a2c'],
          [0.6, '#ffd84a'],
        ],
        [
          [0, '#0f8fd0'],
          [0.4, '#8fdcf5'],
          [0.6, '#f4fbe0'],
        ],
      ][kind];
      c.fillStyle = down(-h * 0.05, h, ...sky);
      c.fillRect(0, -h * 0.05, w, h * 1.05);
      const sx = w * [0.5, 0.5, 0.3][kind],
        sy = h * [0.42, 0.44, 0.24][kind];
      c.globalAlpha = 0.28;
      rays(sx, sy, w, 14, W, 'rgba(255,255,255,0)', 0.1);
      c.globalAlpha = 1;
      disc(sx, sy, w * 0.1, W);
      disc(sx, sy, w * 0.085, [YEL, '#ff4a1c', YEL][kind]);
      for (let j = 0; j < 3; j++) {
        const yb = h * (0.5 + j * 0.045),
          q = rng(kind * 9 + j + 3);
        let X = -w * 0.1;
        while (X < w * 1.1) {
          const ww = w * (0.22 + q() * 0.18),
            hh = h * (0.24 - j * 0.06) * (0.7 + q() * 0.5),
            col = [
              ['#5d6fb8', '#4860a8', '#2f8a58'],
              ['#6a1f6e', '#4b1558', '#2a0d3c'],
              ['#7fb7d8', '#3f9a72', '#1c7a42'],
            ][kind][j];
          fill(`M${X} ${yb + h * 0.1}L${X + ww * 0.5} ${yb - hh}L${X + ww} ${yb + h * 0.1}Z`, col);
          if (j < 1 && kind !== 1) {
            fill(
              `M${X + ww * 0.5} ${yb - hh}L${X + ww * 0.34} ${yb - hh * 0.62}L${X + ww * 0.46} ${yb - hh * 0.7}L${X + ww * 0.54} ${yb - hh * 0.56}L${X + ww * 0.66} ${yb - hh * 0.66}Z`,
              '#fff',
            );
          }
          for (let i = 0; i < 5; i++)
            dab(X + ww * 0.5, yb - hh * 0.9, X + ww * (0.55 + i * 0.1), yb, w * 0.008, 0, tone(col, 0.3));
          X += ww * 0.62;
        }
      }
      c.fillStyle = down(
        h * 0.62,
        h * 0.4,
        [0, ['#7fc7ea', '#ff9a4a', '#9fe3f2'][kind]],
        [1, ['#1560a8', '#5a1450', '#1a86b8'][kind]],
      );
      c.fillRect(0, h * 0.62, w, h * 0.4);
      const q = rng(kind + 21);
      for (let i = 0; i < 40; i++) {
        const Y = h * (0.64 + 0.34 * q()),
          X = q() * w;
        dab(
          X - w * 0.08,
          Y,
          X + w * 0.08,
          Y,
          h * 0.005,
          0,
          i % 3 ? 'rgba(255,255,255,.75)' : 'rgba(10,30,80,.4)',
        );
      }
      if (kind !== 2) {
        const hx = w * 0.74;
        fill(`M${hx - w * 0.12} ${h * 0.66}v${-h * 0.1}h${w * 0.2}v${h * 0.1}Z`, W);
        fill(`M${hx - w * 0.15} ${h * 0.57}L${hx - w * 0.02} ${h * 0.47}L${hx + w * 0.11} ${h * 0.57}Z`, RED);
        rect(hx - w * 0.04, h * 0.6, w * 0.035, h * 0.06, K);
        line(`M${w * 0.16} ${h * 0.68}Q${w * 0.18} ${h * 0.5} ${w * 0.22} ${h * 0.36}`, K, w * 0.022);
        line(`M${w * 0.16} ${h * 0.68}Q${w * 0.18} ${h * 0.5} ${w * 0.22} ${h * 0.36}`, '#8a4b1c', w * 0.012);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          dab(
            w * 0.22,
            h * 0.36,
            w * 0.22 + Math.cos(a) * w * 0.14,
            h * 0.36 + Math.sin(a) * h * 0.07 + h * 0.025,
            w * 0.018,
            a > 1.5 && a < 4.7 ? 0.02 * w : -0.02 * w,
            i % 2 ? GRN : LIM,
          );
        }
      } else {
        for (const [X, S] of [
          [0.62, 1],
          [0.78, 0.7],
        ])
          at(w * X, h * 0.78, w * 0.16 * S, 0, () => {
            const b = spine([
              [-0.8, -0.1, 0.06],
              [-0.4, -0.02, 0.26],
              [0.2, -0.06, 0.3],
              [0.5, -0.3, 0.14],
              [0.44, -0.7, 0.09],
              [0.62, -0.96, 0.1],
              [0.86, -0.92, 0.04],
            ]);
            line(b, K, 0.08);
            fill(b, '#fff');
            dab(-0.7, -0.2, 0.2, -0.3, 0.1, 0.1, '#cfe4f4');
            fill('M.84 -1L1.12 -.9L.84 -.84Z', ORG);
            disc(0.66, -0.98, 0.03, K);
          });
      }
      for (let i = 0; i < 7; i++) lotus(w * (0.05 + i * 0.15), h * 1.0, w * 0.075, i % 2 ? MAG : ORG);
    });
  });
}
export function bombface(x, y, R) {
  disc(x, y, R * 1.62, W);
  disc(x, y, R * 1.45, '#ff5a1f');
  disc(x, y, R, K);
  c.fillStyle = glow(x - R * 0.35, y - R * 0.4, R * 1.3, [0, '#55586a'], [0.3, '#22232c'], [1, '#08080a']);
  c.beginPath();
  c.arc(x, y, R * 0.97, 0, TAU);
  c.fill();
}

/* signwriting: a thrown block, a cream rim, a sunrise in the letters, and a lit edge */
export function sign(
  text,
  x,
  y,
  w,
  h,
  {
    a = LEM,
    b = ORG,
    mid = YEL,
    block = DEEP,
    block2 = RED,
    rim = W,
    half = 1.3,
    flare = 0.42,
    arch = 0,
    thick = 1.5,
    fit = null,
    foot = VERM,
    plain = false,
  } = {},
) {
  const T = span(text, half) + half * 2.6,
    S = Math.min(w / T, h / ((10 + half * 1.6) * (1 + arch))),
    sc = fit || S,
    X = x + (w - T * sc) / 2 + half * 1.3 * sc,
    base = y + (h + (10 + half * 1.6) * (1 + arch) * sc) / 2 - half * 0.6 * sc,
    p = new Path2D();
  let pen = 0;
  for (let q = 0; q < text.length; q++) {
    const ch = text[q];
    if (ch !== ' ' && GL[ch])
      for (const s of shape(ch, half, 0.28, flare)) {
        s.forEach(([u, v], i) => {
          const px = X + (pen + u) * sc,
            t = clamp((px - x - (w - T * sc) / 2) / (T * sc)),
            k = 1 + arch * Math.sin(t * Math.PI),
            py = base - (10 - v) * sc * k;
          i ? p.lineTo(px, py) : p.moveTo(px, py);
        });
        p.closePath();
      }
    pen += (GL[ch] || GL[' '])[0] + step(text, q, half);
  }
  const top = base - 10 * sc * (1 + arch) - half * sc,
    tall = base + half * sc - top,
    d = sc * thick,
    n = Math.max(6, Math.ceil(d / 1.5)),
    sh = (dx, f) => {
      c.save();
      c.translate(dx, dx);
      f();
      c.restore();
    };
  c.lineJoin = c.lineCap = 'round';
  const ln = (s, W_) => {
    c.strokeStyle = s;
    c.lineWidth = W_;
    c.lineJoin = 'round';
    c.stroke(p);
  };
  c.save();
  c.globalAlpha = 0.35;
  sh(d * 1.7, () => ln(K, sc * 2));
  c.restore();
  for (let i = n; i > 0; i--)
    sh((d * i) / n, () => {
      if (i === n) ln(K, sc * 1.7);
      ln(i > n * 0.55 ? block : block2, sc * 1.2);
    });
  ln(K, sc * 1.9);
  ln(rim, sc * 1.35);
  ln(K, sc * 0.5);
  c.fillStyle = down(top, tall, [0, a], [0.44, mid], [0.62, b], [1, foot]);
  c.fill(p);
  if (!plain)
    clip(p, () => {
      for (let i = 0; i < 90; i++) {
        const t = r(),
          Y = top + tall * t,
          X0 = x + r() * w;
        dab(
          X0,
          Y,
          X0 + sc * (4 + r() * 8),
          Y - sc * 0.2,
          sc * 0.07,
          0,
          t < 0.4 ? 'rgba(255,255,255,.5)' : t < 0.7 ? 'rgba(255,240,120,.5)' : 'rgba(255,190,40,.55)',
        );
      }
    });
  // light along the top left edges, shade along the others
  const edge = (col, q) => {
    const t = document.createElement('canvas'),
      k = c.getTransform();
    t.width = c.canvas.width;
    t.height = c.canvas.height;
    const z = t.getContext('2d');
    z.setTransform(k);
    z.fillStyle = col;
    z.fill(p);
    z.globalCompositeOperation = 'destination-out';
    z.fillStyle = '#000';
    z.translate(q, q);
    z.fill(p);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(t, 0, 0);
    c.restore();
  };
  if (!plain) {
    edge('rgba(255,255,255,.92)', sc * 0.3);
    edge('rgba(150,20,0,.55)', -sc * 0.28);
  }
  m.save();
  m.strokeStyle = 'rgb(150,60,0)';
  m.lineWidth = sc * 1.3;
  m.lineJoin = 'round';
  m.stroke(p);
  m.restore();
  solid(p, 215, 34, 0);
  return { x: x + (w - T * sc) / 2, w: T * sc, sc, top, base };
}
// a loose filling of roses and sprigs, keeping out of the places in "keep" ([x, y, w, h])
export function garden(x, y, w, h, keep = [], { size = 60, cols = [RED, MAG, ORG, W], n = 60 } = {}) {
  const got = [],
    clear = (X, Y, R) =>
      X - R > x &&
      X + R < x + w &&
      Y - R > y &&
      Y + R < y + h &&
      keep.every(
        ([a, b, q, e]) => Math.hypot(Math.max(a - X, 0, X - a - q), Math.max(b - Y, 0, Y - b - e)) > R,
      ) &&
      got.every(([a, b, R2]) => Math.hypot(a - X, b - Y) > R + R2);
  for (let i = 0; i < n * 40 && got.length < n; i++) {
    const R = size * mix(1, 0.32, Math.min(1, i / (n * 26))),
      X = x + r() * w,
      Y = y + r() * h;
    if (clear(X, Y, R * 1.12)) got.push([X, Y, R]);
  }
  for (const [X, Y, R] of got) {
    const a = r() * TAU,
      k = r();
    if (R > size * 0.55) rose(X, Y, R * 0.74, cols[Math.floor(r() * cols.length)], 5, a);
    else if (k > 0.4) daisy(X, Y, R * 0.8, cols[Math.floor(r() * cols.length)], YEL, 8);
    else for (let i = 0; i < 3; i++) leaf(X, Y, a + i * 2.1, R, i % 2 ? LIM : GRN, 0.34);
  }
  return got;
}
