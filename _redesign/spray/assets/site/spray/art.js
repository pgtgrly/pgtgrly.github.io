/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Drawing a piece, before any paint: which colour goes where, which lines go on top, and the path the can takes to get there.
// Everything is in wall units (one unit is one CSS pixel of the window), y down.
import { rng, mix, TAU } from './gl.js';
import { WILD, SWING } from './letters.js';

export function flat(d, m = [1, 0, 0, 1, 0, 0]) {
  // an SVG path made of M L C Z, as a list of points
  const n = d.match(/[MLCZ]|-?[\d.]+/g),
    out = [];
  let i = 0,
    c = '',
    x = 0,
    y = 0;
  const put = (a, b) => {
      x = a;
      y = b;
      out.push([a * m[0] + b * m[2] + m[4], a * m[1] + b * m[3] + m[5]]);
    },
    num = () => +n[i++];
  while (i < n.length) {
    if (/[MLCZ]/.test(n[i])) c = n[i++];
    if (c === 'Z') break;
    if (c === 'C') {
      const x0 = x,
        y0 = y,
        q = [num(), num(), num(), num(), num(), num()],
        k = 14;
      for (let j = 1; j <= k; j++) {
        const t = j / k,
          u = 1 - t;
        put(
          u * u * u * x0 + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t * t * t * q[4],
          u * u * u * y0 + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t * t * t * q[5],
        );
      }
    } else put(num(), num());
  }
  return out;
}
export const at = (x, y, sx, sy, a) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [c * sx, s * sx, -s * sy, c * sy, x, y];
};
const area = (p) =>
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0);
export const box = (l) => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (const p of l)
    for (const q of p) {
      a = Math.min(a, q[0]);
      b = Math.min(b, q[1]);
      c = Math.max(c, q[0]);
      d = Math.max(d, q[1]);
    }
  return [a, b, c, d];
};

export class Art {
  constructor(W, H, S, seed = 1) {
    Object.assign(this, { W, H, S, o: rng(seed), ways: [], drops: [], keep: [] });
    for (const k of ['fill', 'line']) {
      const c = (this[k] = document.createElement('canvas'));
      c.width = Math.round(W * S);
      c.height = Math.round(H * S);
      const x = (this[k[0]] = c.getContext('2d', k === 'line' ? { alpha: false } : {}));
      x.scale(S, S);
      x.lineJoin = 'miter';
      x.miterLimit = 2.6;
      x.lineCap = 'round';
    }
    this.l.fillStyle = '#000';
    this.l.fillRect(0, 0, W, H);
    this.l.globalCompositeOperation = 'lighter';
  }
  path(x, p, close = true) {
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
    if (close) x.closePath();
  }
  // a way the can goes: kind 0 roller, 1 fill, 2 outline, 3 last touches; w is how wide it paints
  way(kind, pts, w, t0, t1, soft = 0.5) {
    if (pts.length > 1) this.ways.push({ kind, pts, w, t0, t1, soft });
  }
  scan(kind, [a, b, c, d], w, t0, t1, slant = 0.25) {
    const pts = [],
      n = Math.max(1, Math.ceil((d - b) / (w * 0.55))),
      o = this.o;
    for (let i = 0; i <= n; i++) {
      const y = b + ((d - b) * i) / n,
        j = () => (o() - 0.5) * w * 0.3,
        l = [a - w * 0.2 + j(), y + (c - a) * slant * 0.5 + j()],
        r = [c + w * 0.2 + j(), y - (c - a) * slant * 0.5 + j()];
      i % 2 ? pts.push(r, l) : pts.push(l, r);
    }
    this.way(kind, pts, w, t0, t1);
  }
  // lines, highlights and the rim go to a second sheet: red, green, blue
  ink(c, f) {
    const x = this.l;
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = x.fillStyle = c;
    f(x);
    x.restore();
  }
  wipe(f) {
    const x = this.l;
    x.save();
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = x.strokeStyle = '#000';
    f(x);
    x.restore();
  }
  run(x, y, len, w, kind, t, colour) {
    for (const r of this.keep)
      if (x > r[0] - 18 && x < r[2] + 18 && y + len > r[1] - 24 && y < r[3] + 10) {
        len = r[1] - 24 - y;
        if (len < 12) return;
      }
    this.drops.push({ x, y, len, w, kind, t, colour });
    const draw = (c) => {
      c.beginPath();
      c.lineWidth = w;
      c.lineCap = 'round';
      c.moveTo(x, y);
      c.lineTo(x + (this.o() - 0.5) * 1.4, y + len);
      c.stroke();
      c.beginPath();
      c.ellipse(x, y + len, w * 0.82, w * 1.25, 0, 0, TAU);
      c.fill();
    };
    if (kind === 1) {
      this.f.fillStyle = this.f.strokeStyle = colour;
      draw(this.f);
      this.wipe(draw);
    } else if (kind === 2) this.ink('#f00', draw);
    else this.ink(colour || '#0f0', draw);
    this.way(
      kind,
      [
        [x, y],
        [x, y + len + w * 2],
      ],
      w * 4,
      t,
      t + 0.1 + len * 0.0016,
      0.2,
    );
  }
}
// one letter, set down: its bars as points, or its strokes and how fat they are
const put = (m, [x, y]) => [x * m[0] + y * m[2] + m[4], x * m[1] + y * m[3] + m[5]];
export const cut = (ch, m, set = WILD) => {
  const g = set[ch],
    k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
  if (g.lines) {
    const l = g.lines.map((p) => p.map((q) => put(m, q))),
      b = box(l),
      e = (g.thick * k) / 2;
    return {
      ch,
      lines: l,
      thick: g.thick * k,
      round: g.round,
      bars: l,
      b: [b[0] - e, b[1] - e, b[2] + e, b[3] + e],
    };
  }
  return {
    ch,
    bars: g.bars.map((b) => {
      const p = flat(b, m);
      return area(p) < 0 ? p.reverse() : p;
    }),
    m,
  };
};
export const boxOf = (l) => {
  const a = l.map((g) => g.b || box(g.bars));
  return [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...a.map((b) => b[i])));
};
export function lineUp(
  text,
  x,
  y,
  h,
  {
    set = WILD,
    sx = 1,
    tilt = 0,
    lean = 0,
    bounce = 0.05,
    turn = 0.05,
    tight = 0.93,
    grow = 0.06,
    seed = 3,
  } = {},
) {
  const o = rng(seed),
    out = [];
  let cx = x;
  [...text].forEach((ch, i) => {
    const g = set[ch];
    if (!g) {
      cx += h * 0.4 * sx;
      return;
    }
    const s = h / 100,
      up = (i % 2 ? 1 : -0.6) * bounce * h,
      a = (i % 2 ? 1 : -1) * turn * (0.6 + o() * 0.6),
      k = 1 + (o() - 0.3) * grow * 2;
    out.push(cut(ch, at(cx, y + up + (cx - x) * tilt, s * sx * 1.02, s * k, a + lean), set));
    cx += g.w * s * sx * tight;
  });
  return out;
}
export const fit = (t, x, y, w, h, o) => {
  let sx = 1,
    l,
    b;
  const h1 = h;
  for (let i = 0; i < 6; i++) {
    l = lineUp(t, x, y, h, { ...o, sx });
    b = boxOf(l);
    sx *= w / (b[2] - b[0]);
    if (o.tall) {
      const q = h1 / (b[3] - b[1]);
      h *= q;
      sx /= q;
    }
  }
  l = lineUp(t, x, y, h, { ...o, sx });
  b = boxOf(l);
  return lineUp(t, x + x - b[0], y + y - b[1], h, { ...o, sx });
};
// the whole letter, or a fatter or thinner one, in one colour
function solid(x, g, grow = 0) {
  if (g.lines) {
    x.save();
    x.lineCap = g.round ? 'round' : 'square';
    x.lineJoin = g.round ? 'round' : 'miter';
    x.miterLimit = 1.9;
    x.lineWidth = Math.max(0.1, g.thick + grow * 2 - (g.round ? 0 : 0));
    if (!g.round) x.lineCap = 'butt';
    for (const p of g.lines) {
      x.beginPath();
      const e = g.round ? 0 : Math.max(0, g.thick * 0.5 + grow);
      p.forEach((q, i) => {
        let [a, b] = q;
        if (e && (!i || i === p.length - 1) && p.length > 1) {
          const r = p[i ? i - 1 : 1],
            l = Math.hypot(a - r[0], b - r[1]) || 1;
          a += ((a - r[0]) / l) * e;
          b += ((b - r[1]) / l) * e;
        }
        i ? x.lineTo(a, b) : x.moveTo(a, b);
      });
      x.stroke();
    }
    x.restore();
    return;
  }
  for (const p of g.bars) {
    x.beginPath();
    p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])));
    x.closePath();
    x.fill();
    if (grow > 0) {
      x.lineWidth = grow * 2;
      x.stroke();
    }
  }
}

/* A whole piece of lettering: the block behind, the fill, the outline, the shine and the rim, each letter over the one before it. */
export function letters(A, L, o) {
  const { f } = A,
    [dx, dy] = o.block || [0, 0],
    n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 1.5)),
    W = o.line,
    order = o.order ? o.order.map((i) => L[i]) : L,
    move = (x, k, g, grow) => {
      x.save();
      x.translate(dx * k, dy * k);
      solid(x, g, grow);
      x.restore();
    };
  if (o.rim) {
    A.ink('#00f', (x) => {
      x.lineJoin = 'round';
      for (const g of L) for (const k of dx || dy ? [0, 0.5, 1] : [0]) move(x, k, g, W / 2 + o.rim);
    });
    A.wipe((x) => {
      for (const g of L) for (let k = 0; k <= n; k++) move(x, k / n, g, W / 2);
    });
  }
  if (dx || dy)
    for (const g of order) {
      for (let k = n; k >= 0; k--) {
        const e = k / n;
        f.fillStyle = o.side(e);
        move(f, e, g, 0.5);
      }
      A.wipe((x) => {
        for (let k = 0; k <= n; k++) move(x, k / n, g, 0);
      });
      A.ink('#f00', (x) => {
        x.save();
        x.translate(dx, dy);
        solid(x, g, W * 0.3);
        x.restore();
      });
      A.wipe((x) => {
        for (let k = 0; k <= n; k++) move(x, k / n, g, -0.5);
      });
      if (!g.lines)
        A.ink('#f00', (x) => {
          x.lineWidth = W * 0.5;
          for (const p of g.bars)
            for (let i = 0; i < p.length; i++) {
              const a = p[(i - 1 + p.length) % p.length],
                b = p[i],
                c = p[(i + 1) % p.length],
                u = Math.atan2(b[1] - a[1], b[0] - a[0]),
                v = Math.atan2(c[1] - b[1], c[0] - b[0]);
              let d = Math.abs(v - u);
              if (d > Math.PI) d = TAU - d;
              if (d < 0.5) continue;
              if (g.bars.some((z) => z !== p && inside(z, b[0] + dx * 0.5, b[1] + dy * 0.5))) continue;
              x.beginPath();
              x.moveTo(b[0], b[1]);
              x.lineTo(b[0] + dx, b[1] + dy);
              x.stroke();
            }
        });
    }
  const T = o.time || [0, 1];
  order.forEach((g, i) => {
    const b = boxOf([g]);
    A.wipe((x) => solid(x, g, W / 2));
    A.ink('#f00', (x) => solid(x, g, W / 2));
    A.wipe((x) => solid(x, g, 0));
    if (o.fill) stencil(A, g, (x) => o.fill(x, b, g, i));
    if (o.shine) shine(A, g, o.shine, W);
    const t = mix(T[0], T[1], i / order.length),
      e = (T[1] - T[0]) / order.length;
    A.scan(1, b, Math.max(20, (b[3] - b[1]) * 0.16), t * 0.92, (t + e) * 0.92 + 0.08);
    let k = 0;
    const P = g.lines ? g.lines.flatMap((l) => rails(l, g.thick / 2)) : g.bars.map((p) => [...p, p[0]]),
      long = P.map((p) =>
        p.reduce((s, q, j) => s + (j ? Math.hypot(q[0] - p[j - 1][0], q[1] - p[j - 1][1]) : 0), 0),
      ),
      sum = long.reduce((a, c) => a + c, 0);
    P.forEach((p, j) => {
      A.way(
        2,
        p,
        W * 5 + (g.lines ? g.thick * 0.5 : 0),
        t + (e * k) / sum,
        t + (e * (k + long[j])) / sum,
        0.3,
      );
      k += long[j];
    });
  });
}
const inside = (p, x, y) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (
      p[i][1] > y !== p[j][1] > y &&
      x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
    )
      c = !c;
  return c;
};
const rails = (l, e) =>
  [1, -1].map((s) => {
    const p = l.map((q, i) => {
      const a = l[Math.max(0, i - 1)],
        b = l[Math.min(l.length - 1, i + 1)],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [q[0] - ((b[1] - a[1]) / d) * e * s, q[1] + ((b[0] - a[0]) / d) * e * s];
    });
    return s > 0 ? p : p.reverse();
  });
let spare;
const sheets = (A, b) => {
  const S = A.S,
    x0 = Math.floor(b[0] - 4),
    y0 = Math.floor(b[1] - 4),
    w = Math.max(2, Math.ceil((b[2] - b[0] + 8) * S)),
    h = Math.max(2, Math.ceil((b[3] - b[1] + 8) * S));
  spare ||= [0, 0].map(() => document.createElement('canvas').getContext('2d'));
  for (const x of spare) {
    x.canvas.width = w;
    x.canvas.height = h;
  }
  const home = (x) => {
      x.setTransform(S, 0, 0, S, -x0 * S, -y0 * S);
      x.fillStyle = x.strokeStyle = '#fff';
      x.lineJoin = 'round';
    },
    bare = (x) => x.setTransform(1, 0, 0, 1, 0, 0);
  return { x0: x0 * S, y0: y0 * S, w, h, home, bare };
};
// a colour laid only where the letter is
function stencil(A, g, paint) {
  const b = boxOf([g]),
    s = sheets(A, b),
    [p] = spare;
  s.home(p);
  solid(p, g, 0.8);
  p.globalCompositeOperation = 'source-atop';
  paint(p);
  const f = A.f;
  f.save();
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.drawImage(p.canvas, s.x0, s.y0);
  f.restore();
}
// light on the upper left edge, a little inside the outline, broken where the hand lifted
function shine(A, g, w, W) {
  const S = A.S,
    b = boxOf([g]),
    s = sheets(A, b),
    [p, q] = spare,
    e = W / 2 + w * 1.1;
  s.home(p);
  s.home(q);
  if (g.lines) solid(p, g, -e);
  else {
    solid(p, g);
    s.home(q);
    q.lineWidth = e * 2;
    for (const r of g.bars) {
      A.path(q, r);
      q.stroke();
    }
    q.globalCompositeOperation = 'destination-out';
    for (const r of g.bars) {
      A.path(q, inset(r, e + 1));
      q.fill();
    }
    p.globalCompositeOperation = 'destination-out';
    s.bare(p);
    p.drawImage(q.canvas, 0, 0);
    q.globalCompositeOperation = 'source-over';
  }
  s.bare(q);
  q.clearRect(0, 0, s.w, s.h);
  q.drawImage(p.canvas, 0, 0);
  s.bare(p);
  p.globalCompositeOperation = 'destination-out';
  p.drawImage(q.canvas, w * S * 0.9, w * S * 1.1);
  s.home(p);
  for (let i = 0; i < 3; i++) {
    const u = b[0] + (b[2] - b[0]) * A.o(),
      v = b[1] + (b[3] - b[1]) * A.o();
    p.lineWidth = w * (1 + A.o() * 5);
    p.beginPath();
    p.moveTo(u - 60, v + 40);
    p.lineTo(u + 60, v - 40);
    p.stroke();
  }
  s.bare(p);
  p.globalCompositeOperation = 'source-in';
  p.fillStyle = '#0f0';
  p.fillRect(0, 0, s.w, s.h);
  const x = A.l;
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'lighter';
  x.drawImage(p.canvas, s.x0, s.y0);
  x.restore();
}
const inset = (p, d) => {
  const n = p.length,
    s = Math.sign(area(p)) || 1;
  return p.map((q, i) => {
    const a = p[(i - 1 + n) % n],
      c = p[(i + 1) % n],
      u = [q[0] - a[0], q[1] - a[1]],
      v = [c[0] - q[0], c[1] - q[1]],
      l = Math.hypot(...u) || 1,
      m = Math.hypot(...v) || 1,
      N = [-(u[1] / l + v[1] / m) * s, (u[0] / l + v[0] / m) * s],
      k = Math.max(0.35, Math.hypot(...N) / 2),
      z = Math.hypot(...N) || 1;
    return [q[0] + ((N[0] / z) * d) / k, q[1] + ((N[1] / z) * d) / k];
  });
};
// four-pointed gleam
export function gleam(A, x, y, r, t) {
  A.ink('#0f0', (c) => {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 - 0.1,
        k = i % 2 ? 0.09 : i % 4 ? 0.7 : 1;
      c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k);
    }
    c.fill();
    const g = c.createRadialGradient(x, y, 0, x, y, r * 0.5);
    g.addColorStop(0, 'rgba(0,255,0,.95)');
    g.addColorStop(0.35, 'rgba(0,255,0,.35)');
    g.addColorStop(1, 'rgba(0,255,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  });
  A.way(
    3,
    [
      [x - r, y],
      [x + r, y],
      [x, y - r],
      [x, y + r],
    ],
    r * 1.6,
    t,
    t + 0.05,
  );
}
export function cloud(A, l, r, fill, seed = 5) {
  const o = rng(seed),
    x = A.f,
    C = [];
  for (const g of l)
    for (const p of g.bars)
      for (let i = 0; i < p.length; i += 3)
        C.push([p[i][0] + (o() - 0.5) * r * 0.5, p[i][1] + (o() - 0.5) * r * 0.5, r * (0.7 + o() * 0.7)]);
  x.beginPath();
  for (const [a, b, c] of C) {
    x.moveTo(a + c, b);
    x.arc(a, b, c, 0, TAU);
  }
  x.fillStyle = fill;
  x.fill();
  return C;
}
export { SWING };
