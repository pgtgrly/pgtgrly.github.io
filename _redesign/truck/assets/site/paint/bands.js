/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Borders, rays and medals.
import { TAU, K, W, RED, YEL, GRN, LIM, c, at, clip, fill, line, rect, disc, rp, dab } from './board.js';
import { mirror, gem, leaf, rose, daisy } from './flowers.js';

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
