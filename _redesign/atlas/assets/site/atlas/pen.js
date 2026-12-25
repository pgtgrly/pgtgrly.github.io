// Everything on the map that is drawn with a line: rivers, roads, the railway, houses, and the spidery lettering.
import { GLYPH } from '../kit/strokes.js';
import { clamp, mix, rng, TAU } from '../kit/shape.js';
const HEAD = `#version 300 es
precision highp float;`;
// q: which side of the line and how far along it; k: 0 line, 1 river, 2 house, 3 dashes
export const LINE_V = `${HEAD}in vec2 a;in vec2 n;in vec4 q;in vec4 c;uniform vec4 uView;uniform vec2 uRes;uniform float uSwell,uGrow;out vec4 vq;out vec4 vc;out float vw;void main(){vec2 p;vq=q;vc=c;vw=q.x;if(q.w==2.){float b=smoothstep(0.,.10,uGrow*1.1-q.z);p=a+n*b;vc.a*=step(.01,b);}else{if(q.w==1.)vw*=uSwell;float e=vw+.75*uView.z;p=a+n*q.y*e;vq.y=q.y*e;}vec2 s=(p-uView.xy)/uView.z;gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,0.,1.);}`;
export const LINE_F = `${HEAD}in vec4 vq;in vec4 vc;in float vw;uniform vec4 uView;uniform float uGrow,uSea,uMask;uniform highp sampler2D uH;uniform sampler2D uM;out vec4 o;void main(){float a=vc.a;if(uMask>.5){ivec2 I=ivec2(gl_FragCoord.xy);if(texelFetch(uH,I,0).x<uSea||(vq.w==1.&&texelFetch(uM,I,0).x*4.>.14))discard;}if(vq.w!=2.){if(vq.z>uGrow)discard;float px=uView.z,w=max(vw,px*.36);a*=clamp((w-abs(vq.y))/px+.5,0.,1.)*min(1.,vw/(px*.36));if(vq.w==3.)a*=step(.45,fract(vq.z*60.));}o=vec4(vc.rgb*a,a);}`;
export class Pen {
  constructor() {
    this.v = [];
    this.i = [];
    this.n = 0;
  }
  // a line through points; w is a number or (place 0..1, point number) => half width
  line(p, w, c, { kind = 0, from = 0, to = 1 } = {}) {
    const n = p.length;
    if (n < 2) return this;
    const o = this.n;
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(n - 1, i + 1)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1,
        t = i / (n - 1),
        r = typeof w === 'function' ? w(t, i) : w;
      for (const s of [-1, 1])
        this.v.push(p[i][0], p[i][1], -dy / l, dx / l, r, s, mix(from, to, t), kind, ...c);
      if (i) {
        const q = o + i * 2;
        this.i.push(q - 2, q - 1, q, q, q - 1, q + 1);
      }
    }
    this.n += n * 2;
    return this;
  }
  block(x, y, w, h, turn, at, c) {
    const s = Math.sin(turn),
      k = Math.cos(turn);
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const X = (a * w) / 2,
        Y = (b * h) / 2;
      this.v.push(x, y, X * k - Y * s, X * s + Y * k, 0, 0, at, 2, ...c);
    }
    const o = this.n;
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    this.n += 4;
    return this;
  }
  dot(x, y, r, c, ring = 0, cr = [0.13, 0.12, 0.14, 1]) {
    const P = Array.from({ length: 25 }, (_, i) => [
      x + (Math.cos((i / 24) * TAU) * r) / 2,
      y + (Math.sin((i / 24) * TAU) * r) / 2,
    ]);
    this.line(P, r / 2 + 0.3, c);
    if (ring)
      this.line(
        P.map((q) => [x + (q[0] - x) * 2, y + (q[1] - y) * 2]),
        ring,
        cr,
      );
    return this;
  }
  mesh(g, moving) {
    const d = new Float32Array(this.v),
      e = new Uint32Array(this.i);
    return g.mesh([2, 2, 4, 4], d, e, moving);
  }
}
export const soft = (p, times = 2) => {
  let a = p;
  for (let k = 0; k < times; k++)
    a = a.map((q, i) =>
      i && i < a.length - 1 ? q.map((v, j) => (a[i - 1][j] + v * 2 + a[i + 1][j]) / 4) : q,
    );
  return a;
};
const three = (f) => {
  const o = [];
  for (let i = 0; i < f.length; i += 3) o.push([f[i], f[i + 1], f[i + 2]]);
  return o;
};
const wide = (A) => 0.3 + Math.pow(A, 0.42) * 0.078;
export function rivers(list, k, big = 1) {
  const pen = new Pen(),
    blue = [0.24, 0.49, 0.66, 0.95];
  for (const r of list) {
    const p = soft(three(r), 3).map((q) => [q[0] * k, q[1] * k, q[2]]),
      n = p.length;
    pen.line(p, (t, i) => wide(p[i][2]) * big * Math.min(1, 0.35 + i / 5), blue, { kind: 1 });
  }
  return pen;
}
export function roads(list, k, railFrom, big = 1) {
  const pen = new Pen(),
    rail = [],
    dark = [0.2, 0.17, 0.18, 1],
    P = list.map((r) => soft(three(r), 6).map((q) => [q[0] * k, q[1] * k]));
  const R = P.slice(0, railFrom);
  for (const p of R) pen.line(p, 1.9 * big, [0.42, 0.3, 0.24, 1]);
  for (const p of R) pen.line(p, 1.15 * big, [0.99, 0.94, 0.74, 1]);
  for (const p of P.slice(railFrom)) {
    pen.line(p, 1.15 * big, dark);
    let s = 0;
    for (let i = 1; i < p.length; i++) {
      const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      s += d;
      if (s > 15 * big) {
        s = 0;
        const nx = -(p[i][1] - p[i - 1][1]) / d,
          ny = (p[i][0] - p[i - 1][0]) / d,
          e = 3.6 * big;
        pen.line(
          [
            [p[i][0] - nx * e, p[i][1] - ny * e],
            [p[i][0] + nx * e, p[i][1] + ny * e],
          ],
          0.7 * big,
          dark,
        );
      }
    }
    rail.push(...p);
  }
  return { pen, rail };
}
// a town from above: little blocks along a few streets, and one church
export function town(pen, x, y, n, seed, big = 1) {
  const o = rng(seed),
    a = o() * TAU,
    st = [a, a + 1.4 + o() * 0.5, a + 3 + o() * 0.4, a + 4.5];
  const red = [0.5, 0.2, 0.15, 1],
    black = [0.17, 0.14, 0.16, 1],
    had = [];
  for (let k = 0, t = 0; k < n && t < n * 6; t++) {
    const s = st[Math.floor(o() * Math.min(4, 2 + n / 9))],
      d = (5 + Math.pow(o(), 1.4) * (6 + n * 0.95)) * big,
      side = (o() < 0.5 ? -1 : 1) * (4.6 + (o() < 0.3 ? 6.5 : 0)) * big,
      X = x + Math.cos(s + d * 0.006) * d - Math.sin(s) * side,
      Y = y + Math.sin(s + d * 0.006) * d + Math.cos(s) * side,
      w = (4 + o() * 4) * big,
      h = (3.2 + o() * 2) * big;
    if (had.some((q) => Math.hypot(q[0] - X, q[1] - Y) < 6.2 * big)) continue;
    had.push([X, Y]);
    k++;
    pen.block(
      X + 0.8 * big,
      Y + 0.9 * big,
      w,
      h,
      s,
      0.1 + ((0.85 * d) / ((11 + n) * big)) * 0.8,
      [0.3, 0.26, 0.28, 0.35],
    );
    pen.block(X, Y, w, h, s, 0.1 + ((0.85 * d) / ((11 + n) * big)) * 0.8, o() < 0.22 ? black : red);
  }
  pen.block(x, y, 7 * big, 4.6 * big, a, 0.05, black);
  pen.block(x - Math.cos(a) * 4 * big, y - Math.sin(a) * 4 * big, 4 * big, 4 * big, a, 0.05, black);
  return pen;
}
// letters the way a map engraver cut them: thin across, thick down, with a hairline at every end, set along a curve
export function engrave(pen, text, curve, size, c, { slant = 0, weight = 1, halo = 0 } = {}) {
  if (halo) engrave(pen, text, curve, size, [0.98, 0.96, 0.88, 0.62], { slant, weight, fat: halo });
  const fat = arguments[5]?.fat || 0;
  const [A, B, C] = curve,
    at = (t) => [
      (1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * B[0] + t * t * C[0],
      (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * B[1] + t * t * C[1],
    ],
    N = 80,
    L = [0];
  for (let i = 1; i <= N; i++) {
    const p = at((i - 1) / N),
      q = at(i / N);
    L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const len = L[N],
    place = (d) => {
      let i = 1;
      while (i < N && L[i] < d) i++;
      const t = (i - 1 + clamp((d - L[i - 1]) / (L[i] - L[i - 1]))) / N,
        p = at(t),
        q = at(Math.min(1, t + 0.01)),
        r = at(Math.max(0, t - 0.01));
      return [p, Math.atan2(q[1] - r[1], q[0] - r[0])];
    };
  const full = [...text].reduce((n, ch) => n + (GLYPH[ch] || GLYPH[' '])[0] * size, 0);
  if (full > len * 0.84) size *= (len * 0.84) / full; // a longer name is cut smaller
  const W = [...text].map((ch) => (GLYPH[ch] || GLYPH[' '])[0] * size),
    all = W.reduce((a, b) => a + b, 0),
    gap = (len - all) / Math.max(1, text.length - 1);
  let d = 0;
  [...text].forEach((ch, i) => {
    const [p, a] = place(d + W[i] / 2),
      s = Math.sin(a),
      k = Math.cos(a),
      to = (q) => {
        const X = (q[0] + (q[1] - 0.5) * slant) * size - W[i] / 2,
          Y = -(q[1] - 0.5) * size;
        return [p[0] + X * k - Y * s, p[1] + X * s + Y * k];
      };
    for (const st of (GLYPH[ch] || GLYPH[' '])[1]) {
      for (let e = 1; e < st.length; e++) {
        const u = st[e - 1],
          v = st[e],
          l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
      }
      const f = [];
      for (let e = 0; e < st.length; e++) {
        if (e) {
          const u = st[e - 1],
            v = st[e],
            l = Math.hypot(v[0] - u[0], v[1] - u[1]),
            m = Math.max(1, Math.round(l / 0.12));
          for (let z = 1; z < m; z++) f.push([mix(u[0], v[0], z / m), mix(u[1], v[1], z / m)]);
        }
        f.push(st[e]);
      }
      const corner = [];
      let run = [f[0]];
      for (let e = 1; e < f.length; e++) {
        run.push(f[e]);
        if (e < f.length - 1) {
          const u = [f[e][0] - f[e - 1][0], f[e][1] - f[e - 1][1]],
            v = [f[e + 1][0] - f[e][0], f[e + 1][1] - f[e][1]],
            co = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1);
          if (co < 0.75) {
            corner.push(run);
            run = [f[e]];
          }
        }
      }
      corner.push(run);
      for (const r of corner)
        pen.line(
          r.map(to),
          (t, e) => {
            const u = r[Math.max(0, e - 1)],
              v = r[Math.min(r.length - 1, e + 1)],
              dx = v[0] - u[0],
              dy = v[1] - u[1],
              l = Math.hypot(dx, dy) || 1,
              down = Math.abs(dy) / l,
              up = dx * dy > 0 && Math.abs(dx) > l * 0.2 ? 0.35 : 1;
            return size * weight * (0.016 + 0.042 * Math.pow(down, 2.4) * up) + fat;
          },
          c,
        );
      for (const e of [f[0], f.at(-1)])
        if (Math.abs(e[1]) < 0.02 || Math.abs(e[1] - 1) < 0.02)
          pen.line([to([e[0] - 0.085, e[1]]), to([e[0] + 0.085, e[1]])], size * weight * 0.014 + fat, c);
    }
    d += W[i] + gap;
  });
  return pen;
}
