/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words are lettered on. Each thing hangs on two chains right before the eye, goes along with its words, and swings by
// the one rule of the fair: the faster the page goes, the further out. Four kinds: the punched book of the steam organ, a
// lacquered sign, the counter with the toys, a strip of tickets.
import { FRAG, DONE } from './glsl.js';

const KINDS = { book: 0, sign: 1, stall: 2, tickets: 3 };
export const HOOK = 160; // px over a board: what it swings about
const AROUND = 46; // px round the board, for its lamps, its edge and its shadow

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 where; // the middle in the window, and half of the size, in px
uniform vec2 window1;
uniform vec3 swing; // the angle, and the point it hangs on, seen from the middle
uniform float deep1;
out vec2 q;
void main() {
  q = at * where.zw;
  float s = sin(swing.x), c = cos(swing.x);
  vec2 r = q - swing.yz;
  r = vec2(r.x * c - r.y * s, r.x * s + r.y * c) + swing.yz;
  vec2 p = where.xy + vec2(r.x, -r.y);
  gl_Position = vec4(p.x / window1.x * 2.0 - 1.0, 1.0 - p.y / window1.y * 2.0, deep1, 1.0);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec2 q;
out vec4 o;
uniform vec2 size; // half of the board
uniform vec3 swing;
uniform float kind, time, power, sharp, loud;
uniform float cuts[12]; // where one ticket ends and the next begins
uniform sampler2D tile;
uniform vec3 evening;
${DONE}
float board(vec2 p, vec2 b, float r) { vec2 d = abs(p) - b + r; return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - r; }
// lamps along the rim: how far from the nearest, and which one it is
vec2 rim(vec2 p, vec2 b, float apart) {
  vec2 n = floor(b * 2.0 / apart + 0.5), gap = b * 2.0 / n;
  vec2 g = clamp(floor((p + b) / gap + 0.5), vec2(0.0), n) * gap - b;
  vec2 a = vec2(g.x, sign(p.y) * b.y), c = vec2(sign(p.x) * b.x, g.y);
  float da = length(p - a), dc = length(p - c);
  float turn = da < dc ? (a.x + b.x) / gap.x * sign(p.y) : (c.y + b.y) / gap.y * -sign(p.x);
  return vec2(min(da, dc), turn);
}
void main() {
  vec3 g = texture(tile, q * 0.0021).rgb, h = texture(tile, q * vec2(0.011, 0.017)).rgb;
  vec3 c = vec3(0.0), warm = vec3(1.0, 0.62, 0.28);
  float edge = kind < 0.5 ? 5.0 : kind < 2.5 ? 20.0 : 9.0, d = board(q, size, edge), a;
  // light falls from above, and a little of it moves when the board swings
  float light = 0.78 + 0.22 * q.y / size.y + 0.05 * sin(q.x * 0.008 + swing.x * 14.0 + 1.0);
  float side = board(q + vec2(-3.0, 13.0), size, edge); // how thick it is, seen from a little below
  if (kind > 2.5) {
    // tickets: small round bites where they are torn off, and a printed frame on each
    float cut = 1e4;
    for (int i = 0; i < 12; i++) if (cuts[i] < 9000.0) { float y = q.y - cuts[i]; if (abs(y) < abs(cut)) cut = y; }
    float bite = length(vec2(abs(q.x) - size.x, cut)) - 11.0;
    d = max(d, -bite);
    side = max(side, -(length(vec2(abs(q.x - 3.0) - size.x, cut + 13.0)) - 11.0));
    float holes = length(vec2(mod(q.x, 13.0) - 6.5, cut)) - 2.4;
    d = max(d, -holes);
    vec3 paper = mix(vec3(0.76, 0.37, 0.13), vec3(0.75, 0.5, 0.22), smoothstep(-0.2, 0.2, sin(floor(dot(vec2(1.0), step(vec2(q.y), vec2(cuts[1], cuts[3]))) + 0.5) * 1.6)));
    c = paper * (0.86 + 0.22 * h.g) * (0.93 + 0.14 * g.r);
    float frame = min(size.x - abs(q.x) - 15.0, abs(cut) - 9.0);
    c = mix(c, vec3(0.62, 0.05, 0.05), smoothstep(1.5, 0.6, abs(frame)) * 0.8);
    // the paper bends towards the next one
    light *= 0.86 + 0.16 * smoothstep(0.0, 60.0, abs(cut)) + 0.08 * sign(cut) * exp(-abs(cut) * 0.05);
  } else if (kind < 0.5) {
    // the book of the organ: card in folds, with a hole for each note
    float fold = q.y / 132.0 + 0.5, f = fract(fold), up = mod(floor(fold), 2.0);
    c = vec3(0.74, 0.47, 0.19) * (0.88 + 0.2 * h.g) * (0.94 + 0.12 * g.r);
    light *= (up > 0.5 ? 1.0 : 0.9) + 0.07 * (up > 0.5 ? f : 1.0 - f) - 0.16 * exp(-min(f, 1.0 - f) * 60.0);
    float x = size.x - abs(q.x), lane = floor(x / 9.0), run = q.y + time * 26.0;
    float n = texture(tile, vec2(lane * 0.171 + (q.x > 0.0 ? 0.5 : 0.0), floor(run / 21.0) * 0.0371)).a, m = texture(tile, vec2(lane * 0.171 + (q.x > 0.0 ? 0.5 : 0.0), floor(run / 21.0) * 0.0371 + 0.5)).b;
    float cell = board(vec2(mod(x, 9.0) - 4.5, mod(run, 21.0) - 10.5), vec2(2.6, 5.0 + 5.5 * step(0.5, m)), 1.4);
    if (lane > 0.5 && lane < 3.5 && n > 0.56) {
      // behind the holes the lamps of the organ
      vec3 deep = vec3(0.05, 0.02, 0.012) + warm * 0.9 * power * smoothstep(0.62, 1.0, fract(n * 9.0 + time * 0.3));
      c = mix(c, deep / light, smoothstep(0.7, -0.5, cell));
    }
    c = mix(c, vec3(0.6, 0.06, 0.05), smoothstep(1.2, 0.4, abs(x - 40.0)) * 0.8);
  } else {
    // lacquer: a rim of gold, a line of gold, lamps on the rim
    vec3 body = kind < 1.5 ? vec3(0.27, 0.014, 0.026) : vec3(0.012, 0.085, 0.105);
    c = body * (0.8 + 0.35 * g.g) + vec3(0.03, 0.02, 0.03) * smoothstep(0.62, 0.8, h.r);
    // rays of a second red run out from the head of the sign
    vec2 r = q - vec2(0.0, size.y + 60.0);
    c *= 1.0 + 0.1 * sign(sin(atan(r.x, -r.y) * 26.0)) * smoothstep(-0.1, 0.9, length(r) / size.y);
    vec3 leaf = vec3(1.0, 0.62, 0.2) * (0.55 + 0.6 * h.g) * (0.75 + 0.5 * smoothstep(-0.5, 0.8, sin(q.x * 0.013 - q.y * 0.009 + swing.x * 20.0)));
    float bevel = smoothstep(-16.5, -9.0, d);
    c = mix(c, leaf * mix(0.6, 1.1, smoothstep(-9.0, 0.0, d) * step(-9.0, d) + 0.5 * step(d, -9.0)), smoothstep(-17.5, -16.5, d));
    float in1 = board(q, size - 25.0, 14.0);
    float corner = length(abs(q) - size + 25.0);
    in1 = max(in1, 15.0 - corner);
    c = mix(c, leaf, smoothstep(1.6, 0.7, abs(in1)));
    vec2 l = rim(q, size - 9.0, 31.0);
    float beat = 0.45 + 0.75 * pow(1.0 - fract(l.y / 5.0 - time * 0.85), 2.0) + loud;
    vec3 bulb = vec3(1.0, 0.84, 0.55) * smoothstep(5.2, 3.6, l.x) * (0.7 + 2.0 * smoothstep(4.0, 0.0, l.x)) * beat;
    c += warm * power * beat * (0.5 * exp(-l.x * 0.16) + 0.05 * exp(-l.x * 0.035)) * (0.3 + body * 6.0 + bevel * 0.5);
    c = c * light + bulb * power;
    light = 1.0;
  }
  c *= light * evening;
  float px = 0.75 / sharp;
  a = smoothstep(px, -px, d);
  // the edge below, and the shadow in the air behind it
  float s = smoothstep(px, -px, side) * (1.0 - a);
  vec3 low = kind > 2.5 ? vec3(0.0) : kind < 0.5 ? vec3(0.42, 0.3, 0.17) : vec3(0.36, 0.17, 0.05) * (0.6 + 0.6 * h.g);
  if (kind > 2.5) s = 0.0;
  c = film(c) * a + film(low * evening) * s;
  a += s;
  ${fine ? '' : 'if (a < 0.5) discard;'}
  o = vec4(c, a);
}`;
// two chains that go up out of the picture
const LINKS = (fine) => `${FRAG}
in vec2 q;
out vec4 o;
uniform vec3 evening;
uniform float power;
void main() {
  float t = q.y / 15.0, f = (fract(t) - 0.5) * 2.0, flat1 = step(0.5, fract(t * 0.5)), x = q.x / 6.0;
  float ring = flat1 > 0.5 ? abs(length(vec2(x * 1.1, max(0.0, abs(f) * 1.25 - 0.5) * 1.5)) - 0.7) - 0.22 : max(abs(x) - 0.26, abs(f) - 0.99);
  float a = smoothstep(0.12, -0.08, ring);
  ${fine ? '' : 'if (a < 0.5) discard; a = 1.0;'}
  vec3 c = vec3(0.62, 0.42, 0.24) * (0.45 + 0.75 * smoothstep(0.3, -0.6, x + f * 0.3)) * evening * (0.6 + 0.5 * power);
  o = vec4(c * a, a);
}`;

export function boards(kit, { fine }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX),
    links = kit.program(LINKS(fine), VERTEX),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    // b: { x, y } its middle in the window, { w, h }, kind, angle, cuts
    draw(b, { W, H, v, loud = 0, sharp, cut }) {
      const up = Math.max(0, Math.min(b.gap ?? 1e4, b.y - b.h / 2 + 40)) + 8;
      const base = { ...v, window1: [W, H], swing: [b.angle, 0, b.h / 2 + HOOK], deep1: -1, evening: v.card };
      const tilt = Math.abs(Math.sin(b.angle));
      gl.bindVertexArray(all);
      if (up > 8 && b.y - b.h / 2 < H + 20)
        for (const x of [-1, 1]) {
          cut?.(b.x + x * b.w * 0.36, b.y - b.h / 2 - up / 2, 10 + tilt * (up + HOOK), up / 2 + 10);
          kit.use(links, { ...base, where: [b.x + x * b.w * 0.36, b.y - b.h / 2 - up / 2 + 8, 6, up / 2], swing: [b.angle, -x * b.w * 0.36, HOOK - up / 2 + 8] }); // prettier-ignore
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      const cuts = new Float32Array(12).fill(1e4);
      b.cuts?.slice(0, 12).forEach((y, i) => (cuts[i] = y));
      cut?.(b.x, b.y, b.w / 2 + AROUND + tilt * (b.h + HOOK), b.h / 2 + AROUND + tilt * b.w);
      kit.use(look, { ...base, where: [b.x, b.y, b.w / 2 + AROUND, b.h / 2 + AROUND], size: [b.w / 2, b.h / 2], kind: KINDS[b.kind], cuts, loud, sharp }); // prettier-ignore
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
