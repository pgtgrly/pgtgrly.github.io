/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything drawn in thin lines on the sky: figures and names, the Sun's face, the path of the pole, and the lines a visitor has made.
import { TAU, mix } from './kit/shape.js';
import { glyph } from './sky.js';
import { gl, make, use, buf, vao, tex, show } from './gl.js';
import { LINE_V, LINE_F } from './light.js';

const MOST = 256, // groups of lines, each with its own strength
  LONG = 13; // numbers for one line
export const GR = { pole: 204, mine: 205, sun: 207 }; // the constellations have the first ones
export const GOLD = 0,
  BLUE = 1;

// one line from a to b, two directions in the sky. f moves its ends on the sheet, g is the group it belongs to, o when it is drawn, w how thick it is
export const put = (out, a, b, f, g, o, w) => out.push(...a, ...b, ...f, g, o, w);
// a word made of lines, by the place it is about
export const word = (
  out,
  text,
  at,
  g,
  size,
  { dx = 0, dy = 0, gap = 5, mid = true, w = 1, o0 = 0.3, o1 = 0.9 } = {},
) => {
  const L = [];
  let x = 0;
  for (const c of text) {
    const k = glyph(c, 24);
    if (!k) {
      x += 6 + gap;
      continue;
    }
    for (const s of k[1]) L.push(s.map((p) => [p[0] + x, p[1]]));
    x += k[0] + gap;
  }
  x -= gap;
  const k = size / 14;
  L.forEach((s, i) => {
    for (let j = 1; j < s.length; j++)
      put(
        out,
        at,
        at,
        [
          dx + (s[j - 1][0] - (mid ? x / 2 : 0)) * k,
          dy - s[j - 1][1] * k,
          dx + (s[j][0] - (mid ? x / 2 : 0)) * k,
          dy - s[j][1] * k,
        ],
        g,
        mix(o0, o1, i / L.length),
        w,
      );
  });
};

let line, corners, strengths, strengthsTex;
/** Lines that are drawn together. */
export class Lines {
  constructor(list = []) {
    this.buffer = buf(new Float32Array(LONG), gl.DYNAMIC_DRAW);
    this.vao = vao([
      [0, corners, 2, 2, 0],
      [1, this.buffer, 3, LONG, 0, 1],
      [2, this.buffer, 3, LONG, 3, 1],
      [3, this.buffer, 4, LONG, 6, 1],
      [4, this.buffer, 3, LONG, 10, 1],
    ]);
    this.set(list);
  }
  set(list) {
    this.n = list.length / LONG;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list.length ? list : LONG), gl.DYNAMIC_DRAW);
  }
  draw() {
    if (!this.n) return;
    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n);
  }
}
// how strong a group is, how far its lines are drawn, and its colour
export const strength = (g, on, drawn, hue) => strengths.set([on, drawn, hue, 0], g * 4);
export const one = () => vao([[0, corners, 2, 2, 0]]); // a single strip

export function begin() {
  line = make(LINE_V, LINE_F, ['q', 'a', 'b', 'f', 'g']);
  corners = buf(new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]));
  strengths = new Float32Array(MOST * 4);
  strengthsTex = tex(5, MOST, 1, gl.RGBA32F, gl.RGBA, gl.FLOAT, strengths, true);
}
// get ready to draw lines. `own` turns lines that stand round their own middle into place
export const pen = (all) => {
  show(5, strengthsTex);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MOST, 1, gl.RGBA, gl.FLOAT, strengths);
  use(line, { ...all, uG: 5, uOwn: 0 });
};
export const penOwn = (turn) => use(line, { uOwn: 1, uHand: turn });
export const penSky = (hand) => use(line, { uOwn: 0, uHand: hand });

// the face of the Sun, as on an old chart. Numbers are degrees round its middle
export function sunFace() {
  const out = [];
  const ln = (l, w = 1) => {
      for (let i = 1; i < l.length; i++) put(out, [0, 0, 1], [0, 0, 1], [...l[i - 1], ...l[i]], GR.sun, 0, w);
    },
    ring = (r, n = 60, a = 0, b = TAU, x = 0, y = 0, s = 1) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = a + ((b - a) * i) / n;
        return [x + Math.cos(t) * r, y + Math.sin(t) * r * s];
      });
  ln(ring(2.1), 1.3);
  ln(ring(2.28));
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      wavy = i % 2,
      n = 14,
      L = wavy ? 4.6 : 5.2;
    for (const o of [-1, 1])
      ln(
        Array.from({ length: n + 1 }, (_, k) => {
          const t = k / n,
            r = 2.4 + (L - 2.4) * t,
            q = a + o * (1 - t) * 0.115 + (wavy ? Math.sin(t * 7) * 0.05 : 0);
          return [Math.cos(q) * r, Math.sin(q) * r];
        }),
      );
  }
  for (const o of [-1, 1]) {
    ln(ring(0.3, 14, 0, TAU, o * 0.72, 0.42, 0.6));
    ln(ring(0.09, 8, 0, TAU, o * 0.72, 0.42));
    ln(ring(0.5, 10, 0.5, 2.64, o * 0.74, 0.5, 0.8));
    ln(ring(0.42, 8, 3.6, 5.6, o * 1.15, -0.3, 0.7));
  }
  ln([
    [-0.1, 0.5],
    [-0.22, -0.28],
    [0.05, -0.42],
    [0.26, -0.28],
  ]);
  ln(ring(0.72, 14, 3.7, 5.72, 0, -0.42, 0.8));
  ln(ring(0.5, 10, 3.9, 5.5, 0, -0.68, 0.8));
  for (let i = 0; i < 11; i++) {
    const a = -0.9 + i * 0.13;
    ln([
      [Math.cos(a) * 1.98, Math.sin(a) * 1.98],
      [Math.cos(a) * (1.35 + (0.3 * Math.abs(i - 5)) / 5), Math.sin(a) * 1.6],
    ]);
  }
  return out;
}
