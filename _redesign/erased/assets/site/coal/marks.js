/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Marks made by hand, on a small sheet of their own that is pressed on to the paper every beat. Red is charcoal, green is the rubber, blue is the pastel.
import { rng, clamp } from './gl.js';
export class Marks {
  constructor() {
    this.c = document.createElement('canvas');
    this.x = this.c.getContext('2d', { willReadFrequently: false });
    this.any = false;
  }
  size(W, H) {
    this.k = Math.min(1, 1000 / W);
    this.c.width = Math.round(W * this.k);
    this.c.height = Math.round(H * this.k);
    this.clear();
  }
  clear() {
    const x = this.x;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#000';
    x.fillRect(0, 0, this.c.width, this.c.height);
    x.globalCompositeOperation = 'lighter';
    x.scale(this.k, this.k);
    x.lineCap = 'round';
    x.lineJoin = 'round';
    this.any = false;
  }
  // the side of the stick: many hairs side by side, some pressing harder than others
  drag(P, a, b, width, how = 1, ink = 'r', seed = 1, thin = 0) {
    const S = (P.long ||= along(P)),
      L = S.at(-1),
      s0 = a * L,
      s1 = b * L;
    if (s1 <= s0) return;
    const pts = [];
    const at = (s) => {
      let i = 1;
      while (i < S.length - 1 && S[i] < s) i++;
      const u = clamp((s - S[i - 1]) / (S[i] - S[i - 1] || 1)),
        p = P[i - 1],
        q = P[i],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, -(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    };
    const n = Math.max(1, Math.ceil((s1 - s0) / 7));
    for (let i = 0; i <= n; i++) pts.push(at(s0 + ((s1 - s0) * i) / n));
    const r = rng((seed * 7919) | 0),
      hairs = Math.max(1, Math.round(width / 2.1)),
      x = this.x;
    this.any = true;
    for (let h = 0; h < hairs; h++) {
      const o = hairs === 1 ? 0 : (h / (hairs - 1) - 0.5) * width,
        w = 0.58 + 0.42 * r(),
        edge = 1 - Math.pow(Math.abs((o / width) * 2), 5) * 0.6,
        v = Math.round(255 * clamp(how * w * edge * 0.95));
      if (v < 8) continue;
      x.strokeStyle = ink === 'r' ? `rgb(${v},0,0)` : ink === 'g' ? `rgb(0,${v},0)` : `rgb(0,0,${v})`;
      x.lineWidth = (thin || 2.4) * (1 + r() * 0.8);
      x.beginPath();
      const j = (r() - 0.5) * 3;
      pts.forEach(([X, Y, nx, ny], i) => x[i ? 'lineTo' : 'moveTo'](X + nx * (o + j), Y + ny * (o + j)));
      x.stroke();
    }
  }
  dot(X, Y, r, how, ink = 'r') {
    const v = Math.round(255 * clamp(how)),
      x = this.x;
    x.fillStyle = ink === 'r' ? `rgb(${v},0,0)` : ink === 'g' ? `rgb(0,${v},0)` : `rgb(0,0,${v})`;
    x.beginPath();
    x.arc(X, Y, r, 0, 7);
    x.fill();
    this.any = true;
  }
}
const along = (P) => {
  const S = [0];
  for (let i = 1; i < P.length; i++)
    S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return S;
};
export const length = (P) => (P.long ||= along(P)).at(-1);
