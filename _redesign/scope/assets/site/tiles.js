/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the game. Those still to come are noise in their boxes: wait, and the noise settles into a letter,
// as it does when an oscilloscope takes the average.
import { clamp, rng } from './kit/shape.js';
import { game, mixed, tiles } from './speller.js';
import { P, box, line, wide } from './signal.js';

export const letters = (s) =>
  (s.tiles ||= tiles.map((q) => ({ ...q, at: q.i, y: 0, v: 0, noise: q.late ? 1 : 0 })));

// where they stand: x, y of the middle of the row, how wide it may be, how large a tile may be
export function row(s, w, { x, y, wide: room, size }, hop) {
  const all = letters(s),
    out = [],
    step = Math.min(size * 1.14, room / Math.max(1, all.length)),
    h = (step / 1.14) * 0.5,
    r = rng(Math.floor(w.t * 14) + 3);
  for (const q of all) {
    const want = q.late && !s.waited ? 1 : 0;
    if (w.still) q.noise = want;
    else q.noise += (want - q.noise) * Math.min(1, w.dt * (want ? 6 : 1.9));
    const to = x + (q.at - (all.length - 1) / 2) * step;
    q.x = w.still || q.x == null || q.room !== room ? to : q.x + (to - q.x) * Math.min(1, w.dt * 9);
    q.room = room;
    if (hop(q.x)) q.v = Math.max(q.v, 2.4);
    q.v -= 26 * w.dt;
    q.y += q.v * w.dt;
    if (q.y < 0) {
      q.y = 0;
      q.v = q.v < -1.4 ? q.v * -0.34 : 0;
    }
    const n = q.noise < 0.02 ? 0 : q.noise,
      cy = y + q.y,
      high = h * 1.12,
      on = w.lit[`letter ${q.i}`] ?? 0,
      b = 1.75 * (1 - 0.75 * n) * (1 + on * 0.7);
    q.lines ??= line(q.letter, 0, 0, 1).map((k) => k.p);
    out.push(P(box(q.x - h, cy - h, 2 * h, 2 * h, 0.28 * h), (1 - 0.35 * n) * (1 + on * 0.5)));
    if (q.late) out.push(P(box(q.x - h * 0.84, cy - h * 0.84, 1.68 * h, 1.68 * h, 0.2 * h), 0.4));
    if (n < 0.92)
      for (const k of line(q.letter, q.x - wide(q.letter, high) / 2, cy - high / 2, high, [], b))
        out.push(
          P(
            k.p.map(([px, py]) => [px + (r() - 0.5) * n * h * 1.1, py + (r() - 0.5) * n * h * 1.1]),
            k.b,
          ),
        );
    if (n)
      out.push(
        P(
          Array.from({ length: 25 }, (_, i) => [
            q.x + (i / 12 - 1) * h * 0.72,
            cy + (r() - 0.5) * h * 1.25 * n * Math.sin((Math.PI * (i + 0.5)) / 25),
          ]),
          1.1 * n,
        ),
      );
  }
  return out;
}
export const shuffle = (s) => {
  const places = mixed((s.bangs = (s.bangs || 0) + 1));
  letters(s).forEach((q) => (q.at = Math.max(0, places.indexOf(q.i))));
};
export const spells = () => !!game && tiles.length > 0;
export const poke = (s, x, y, spot) => {
  const q = letters(s).find(
    (o) => Math.abs((o.x ?? 99) - x) < spot.size * 0.5 && Math.abs(y - spot.y) < spot.size * 0.7,
  );
  if (q) q.v = 3.4;
  return q;
};
export const calm = (s) => clamp(1 - letters(s).reduce((a, q) => a + q.noise, 0));
