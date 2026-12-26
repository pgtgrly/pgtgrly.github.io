/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing with windows. A pen pulls one window along a path and the screen keeps every place it has been.
import { GLYPH } from './kit/strokes.js';
import { clamp, mix } from './kit/shape.js';
import { ink } from './hues.js';

const STEP = 4.4; // dots between one copy and the next while it writes
const TAU = Math.PI * 2;

// Letters made for a square, heavy pen: x to the right, y down, one letter high. Downward strokes show the title bars, so most go down.
const round = (cx, cy, rx, ry, from, to, n = 18) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = mix(from, to, i / n) * TAU;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
const LETTERS = {
  P: [
    0.6,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [[0, 0], [0.3, 0], ...round(0.32, 0.27, 0.28, 0.27, -0.25, 0.25), [0.12, 0.54]],
    ],
  ],
  R: [
    0.62,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [[0, 0], [0.3, 0], ...round(0.32, 0.26, 0.28, 0.26, -0.25, 0.25), [0.16, 0.52], [0.3, 0.56], [0.62, 1]],
    ],
  ],
  A: [
    0.72,
    [
      [
        [0.36, 0],
        [0, 1],
      ],
      [
        [0.13, 0.68],
        [0.59, 0.68],
      ],
      [
        [0.36, 0],
        [0.72, 1],
      ],
    ],
  ],
  N: [
    0.64,
    [
      [
        [0, 0],
        [0, 1],
      ],
      [
        [0, 0],
        [0.64, 1],
      ],
      [
        [0.64, 0],
        [0.64, 1],
      ],
    ],
  ],
  V: [
    0.7,
    [
      [
        [0, 0],
        [0.35, 1],
      ],
      [
        [0.7, 0],
        [0.35, 1],
      ],
    ],
  ],
  G: [0.7, [[...round(0.38, 0.5, 0.38, 0.5, -0.1, -0.86, 40), [0.7, 0.55], [0.42, 0.55]]]],
};
const letter = (c) => {
  if (LETTERS[c]) return LETTERS[c];
  const [w, strokes] = GLYPH[c] ?? GLYPH[' '];
  return [w, strokes.map((s) => s.map(([x, y]) => [x, 1 - y]))];
};

// a line through points, read by distance
function along(points) {
  const at = [0];
  for (let i = 1; i < points.length; i++)
    at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return {
    length: at.at(-1),
    at(s) {
      let i = 1;
      while (i < points.length - 1 && at[i] < s) i++;
      const k = clamp((s - at[i - 1]) / (at[i] - at[i - 1] || 1));
      return [mix(points[i - 1][0], points[i][0], k), mix(points[i - 1][1], points[i][1], k)];
    },
  };
}

// Where every stroke of the name goes on a screen of w by h dots, as strokes the pen can follow one after another.
export function nameStrokes(lines, w, h, { top = 0.07, bottom = 0.07, side = 0.045, gap = 0.27 } = {}) {
  const rows = lines.map((line) => [...line.toUpperCase()].map(letter));
  const widths = rows.map((row) => row.reduce((sum, [lw]) => sum + lw, 0) + gap * (row.length - 1));
  // every line is as tall as it must be to fill the width, then all of them shrink together if that is too much
  const pens = 0.27; // how thick the pen is, for a letter one high
  const lead = 0.1;
  const full = widths.map((wide) => (w * (1 - side * 2)) / (wide + pens));
  const room = h * (1 - top - bottom);
  const fit = Math.min(
    1,
    room / full.reduce((sum, high) => sum + high * (1 + pens) + h * lead * 0.5, -h * lead * 0.5),
  );
  const highs = full.map((high) => high * fit);
  const total = highs.reduce((sum, high) => sum + high * (1 + pens) + h * lead * 0.5, -h * lead * 0.5);
  const strokes = [];
  let y = h * top + (room - total) / 2;
  rows.forEach((row, j) => {
    const high = highs[j];
    const pen = high * pens * 0.86;
    y += (high * pens) / 2;
    let x = (w - widths[j] * high) / 2;
    row.forEach(([lw, parts], i) => {
      for (const part of parts)
        strokes.push({
          path: along(part.map(([a, b]) => [x + a * high, y + b * high])),
          pen,
          letter: i,
          line: j,
          across: (x + lw * high * 0.5) / w,
        });
      x += (lw + gap) * high;
    });
    y += high * (1 + pens / 2) + h * lead * 0.5;
  });
  return strokes;
}

// One window writing one letter. It leaves a copy of itself every few dots, and rests where the letter ends.
export class Scribe {
  constructor(screen, strokes, { hue = 0, say = 0 } = {}) {
    Object.assign(this, { screen, strokes, hue, say, i: 0, s: 0 });
  }
  get done() {
    return this.i >= this.strokes.length;
  }
  again(hue) {
    this.i = this.s = 0;
    this.hue = hue;
    this.say++;
  }
  // the window as it is now: where, how big, what colour
  tip(i = Math.min(this.i, this.strokes.length - 1), s = this.done ? 1e9 : this.s) {
    const { path, pen, across, line } = this.strokes[i];
    const far = Math.min(s, path.length);
    const [x, y] = path.at(far);
    const t = far / path.length;
    const swell = 1 + 0.1 * Math.sin(t * Math.PI);
    return {
      x,
      y,
      w: pen * 1.22 * swell,
      h: pen * 0.94 * swell,
      hue: this.hue + across * 0.86 + line * 0.08 + t * 0.07,
      dim: 0.9 + 0.1 * Math.cos((far / pen) * 1.4), // it turns a little as it goes, like a ribbon
    };
  }
  print(shade, extra = 0) {
    const p = this.tip();
    this.screen.stamp(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, ink(p.hue), {
      dim: extra ? 1 : p.dim,
      say: this.say + this.i,
      shade,
    });
  }
  write(distance) {
    while (distance > 0 && !this.done) {
      this.print(0.15);
      this.s += STEP;
      distance -= STEP;
      if (this.s > this.strokes[this.i].path.length) {
        this.s = this.strokes[this.i].path.length;
        this.print(0.5, 1);
        this.s = 0;
        this.i++;
      }
    }
  }
}

// A shell: a window that turns round one point and grows. They lie in the dark behind the name.
export function shell(
  screen,
  x,
  y,
  { turns = 3, from = 6, to = 200, start = 0, spin = 1, ink: t = 0.7, dim = 0.4, line = 0, squash = 0.8 },
) {
  const n = Math.round(turns * 92);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const a = start + spin * k * turns * TAU;
    const d = from * (to / from) ** k;
    const w = 14 + d * 0.62;
    const h = w * 0.74;
    screen.stamp(x + Math.cos(a) * d - w / 2, y + Math.sin(a) * d * squash - h / 2, w, h, ink(t + k * 0.22), {
      dim: dim * (0.7 + 0.3 * k),
      dye: 0.72,
      line: line + Math.floor(i / 40) * 3,
      shade: 0.12,
    });
  }
}
