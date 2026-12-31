/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long piece of film that runs past the eye, as wide as the window. In each frame of it is what is played just now. While it
// covers everything, one place becomes the next.
import { shapes } from './mesh.js';
import { luck, step } from './sums.js';

const FRAMES = 4;
export function strip(w, sheet) {
  const { S, s } = w;
  let film = null,
    faces = null,
    lights = null,
    size = '';
  const CELL = { c: [0.05, 0.035, 0.04], gloss: 0.9 };
  function make(W, H) {
    for (const it of [film, faces, lights]) S.drop(it);
    // everything in windows: the strip is a little wider than the window, each frame 0.72 of its height
    const b = shapes(),
      f = shapes(),
      g = shapes(),
      hole = Math.max(18, Math.min(W * 0.055, 58)),
      edge = hole * 2.1,
      step = Math.max(H * 0.62, Math.min(H, (W - edge * 2) * 0.72)),
      high = step * FRAMES,
      wide = W + 8;
    const quad = (q, x, y, w1, h1, z, o, part) => q.card([[x - w1 / 2, y - h1 / 2, z], [x + w1 / 2, y - h1 / 2, z], [x + w1 / 2, y + h1 / 2, z], [x - w1 / 2, y + h1 / 2, z]], o, part); // prettier-ignore
    quad(b, 0, 0, wide, high, -1, CELL);
    const n = Math.round(high / (hole * 1.9));
    for (let i = 0; i < n; i++)
      for (const q of [-1, 1])
        quad(g, q * (W / 2 - hole), -high / 2 + ((i + 0.5) * high) / n, hole * 0.86, hole * 1.05, 0, {
          c: [1, 0.8, 0.5],
          glow: 0.62,
        });
    for (let i = 0; i < FRAMES; i++)
      quad(
        f,
        0,
        -high / 2 + (i + 0.5) * step,
        W - edge * 2,
        step * 0.94,
        0,
        { c: [1, 1, 1] },
        [-1, -1, 1, 1],
      );
    film = S.still(b);
    lights = S.still(g);
    faces = S.still(f);
    faces.high = high;
  }
  return {
    // k: 0 before it comes in from below, 1 when it has gone out at the top. Says whether it covers the whole window
    draw(k, frame) {
      const { W, H } = s,
        key = W + ' ' + H;
      if (key !== size) make(W, H);
      size = key;
      const high = faces.high,
        y = -H / 2 - high / 2 + k * (high + H),
        shake = (luck(Math.floor(k * 90)) - 0.5) * 3;
      const rows = [2 / W, 0, 0, (shake * 2) / W, 0, 2 / H, 0, (y * 2) / H, 0, 0, -0.01, 0, 0, 0, 0, 1];
      S.light({ ...frame, rows, eye: [0, 0, 1000], haze: [0, 0, 0, 0], throwA: [0, 0, 0, 0], above: [0.2, 0.16, 0.12], below: [0.2, 0.16, 0.12], lampK: [0, 0, 0, 1], spotK: [0, 0, 0, 0] }); // prettier-ignore
      S.draw(film);
      S.draw(lights);
      sheet(faces, {
        rows,
        eye: [0, 0, 1000],
        bright: 1,
        film: w.film,
        lens: [0, 0, 1e6],
        cloth: [0, 0, 1, 1],
        // a quick finger pulls it past faster than an eye can follow. Then each frame is one colour, as it would be, and
        // nothing blinks
        look: [1.25, 1.25, 7 * step(0.3, 0.85, Math.abs(s.speed)), 1],
        above: [0, 0, 0],
      });
    },
    covers: (k) => {
      const high = faces?.high ?? s.H * 6;
      return k * (high + s.H) > s.H && k * (high + s.H) < high;
    },
    drop: () => [film, faces, lights].forEach((it) => S.drop(it)),
  };
}
