/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job is search, so this is a radar. His talks are out there, and the sweep finds them.
import { TAU, rng, noise } from './kit/shape.js';
import { line, ring, P } from './signal.js';

// where the talks are: the first few stand well apart, and any more find a place between them
const PLACES = [
  [0.95, 0.62],
  [2.75, 0.8],
  [4.95, 0.56],
  [1.85, 0.42],
  [5.85, 0.8],
  [3.9, 0.7],
];
const spot = (i) => PLACES[i] ?? [(i * 2.4 + 0.3) % TAU, 0.35 + 0.5 * ((i * 0.618) % 1)];
const digit = (i) => line(String(i + 1), 0, 0, 1);
export function radar(s, w) {
  const out = [],
    R = 2.9,
    a = (s.a = (s.a ?? 1.2) - w.dt * 1.05);
  out.push(
    P(ring(0, 0, R, 0, TAU, 110), 0.8),
    P(ring(0, 0, R * 0.66, 0, TAU, 70), 0.16),
    P(ring(0, 0, R * 0.33, 0, TAU, 40), 0.16),
  );
  for (let i = 0; i < 36; i++) {
    const t = (i * TAU) / 36,
      l = i % 3 ? 0.08 : 0.2;
    out.push(
      P(
        [
          [Math.cos(t) * R, Math.sin(t) * R],
          [Math.cos(t) * (R - l), Math.sin(t) * (R - l)],
        ],
        0.6,
      ),
    );
  }
  const q = [];
  for (let i = 0; i <= 26; i++) {
    const r = (R * i) / 26,
      g = noise(r * 5, Math.cos(a) * 3 + 7, Math.sin(a) * 3) * 0.02 * (i > 3);
    q.push([Math.cos(a + g) * r, Math.sin(a + g) * r]);
  }
  out.push(P(q, 1.7));
  const g = rng(Math.floor(w.t * 9));
  for (let i = 0; i < 5; i++) {
    const t = a + g() * 0.12,
      r = R * (0.15 + g() * 0.8),
      l = 0.02 + g() * 0.05;
    out.push(
      P(
        [
          [Math.cos(t) * r, Math.sin(t) * r],
          [Math.cos(t) * (r + l), Math.sin(t) * (r + l)],
        ],
        0.8,
      ),
    );
  }
  s.heard = (n) => (w.talks ? { lines: digit(n % w.talks).map((q) => q.p), what: n % w.talks } : null);
  for (let i = 0; i < w.talks; i++) {
    const [t, f] = spot(i),
      on = w.lit[i] ?? 0,
      since = (((t - a) % TAU) + TAU) % TAU;

    if (since < w.dt * 1.4)
      w.blip?.(
        i,
        digit(i).map((q) => q.p),
      );
    const b = Math.exp(-since * 1.1) * 2.4 + 0.22 + (w.pick === i ? 2 : 0) + on * 2,
      x = Math.cos(t) * R * f,
      y = Math.sin(t) * R * f,
      r = 0.11 + (w.pick === i ? 0.05 + 0.03 * Math.sin(w.t * 9) : 0);
    out.push(P(ring(x, y, r, 0, TAU, 12), b), P(ring(x, y, r * 0.4, 0, TAU, 8), b));
    out.push(...line(String(i + 1), x + 0.22, y - 0.1, 0.26 + on * 0.1, [], 0.35 + b * 0.4));
    if (w.pick === i)
      out.push(
        P(
          [
            [x - 0.32, y + 0.2],
            [x - 0.32, y + 0.32],
            [x - 0.2, y + 0.32],
          ],
          1.5,
        ),
        P(
          [
            [x + 0.2, y - 0.32],
            [x + 0.32, y - 0.32],
            [x + 0.32, y - 0.2],
          ],
          1.5,
        ),
      );
  }
  return out;
}
