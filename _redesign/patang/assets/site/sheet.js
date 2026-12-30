/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words are printed on: cotton, block-printed by hand, that hangs on a line between two roofs. It is as large as the
// words on the page need it, and scrolls with them. The day falls on it, the evening shines through it, and kites throw their
// shadows on it. Drawn last, straight onto the page, so that the words are always on something calm.

export const KINDS = { cream: 0, sky: 1, turmeric: 2, rose: 3, indigo: 4, night: 5 };
const PLACE = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 box; // its middle and half its size, in px
uniform vec2 room; // the window
out vec2 v;
void main() {
  vec2 half1 = vec2(max(box.z + 40.0, room.x), box.w + 62.0);
  v = at * half1;
  vec2 p = box.xy + v;
  gl_Position = vec4(p.x / room.x * 2.0 - 1.0, 1.0 - p.y / room.y * 2.0, 0.0, 1.0);
}`;
const LOOK = (fine) => `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 v;
out vec4 o;
uniform vec4 box;
uniform vec2 room, sun;
uniform sampler2D tile;
uniform vec3 tint, lit; // the light that falls on it, the light that comes through it
uniform float time, kind, px, wind, seed, lamps;
float slab(vec2 q, vec2 b, float r) { vec2 d = abs(q) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
// how far the cloth stands out here: folds that hang from the pegs, and the wind that runs through
float stands(vec2 q) {
  float down = clamp((q.y + box.w) / (2.0 * box.w), 0.0, 1.0);
  float hang = sin(q.x * 0.046 + seed) * 5.0 * (1.0 - down * 0.55) * exp(-down * 1.2);
  float run = sin(q.y * 0.013 - time * 1.5 + q.x * 0.009 + seed) * 9.0 + sin(q.y * 0.021 - time * 2.3 - q.x * 0.017) * 4.0;
  return hang + run * down * wind;
}
// a flower from one wooden block, about 1 large
float block(vec2 q) {
  float a = atan(q.y, q.x), r = length(q);
  float petal = r - 0.62 - 0.26 * cos(a * 6.0);
  return max(smoothstep(0.09, -0.09, petal) * smoothstep(0.24, 0.34, r), smoothstep(0.2, 0.1, r));
}
void main() {
  vec2 q = v;
  float down = clamp((q.y + box.w) / (2.0 * box.w), 0.0, 1.0);
  // its edges move, the words in the middle do not
  q.x += (sin(q.y * 0.012 - time * 1.4 + seed) * 3.4 + sin(q.y * 0.027 - time * 2.1) * 1.4) * down * wind;
  q.y += (sin(q.x * 0.021 + time * 1.6 + seed) * 2.6 + sin(q.x * 0.05 - time * 1.1) * 1.2) * down * wind;
  // from peg to peg the upper edge hangs a little
  float pegs = max(2.0, floor(box.z / 62.0) + 1.0), step1 = 2.0 * (box.z - 12.0) / pegs, at = (q.x + box.z - 12.0) / step1;
  float sag = 4.0 * (at - floor(at)) * (1.0 - fract(at)) * 5.0 * (1.0 - smoothstep(0.0, 0.10, down));
  float d = slab(q - vec2(0.0, sag * 0.5), box.zw, 2.0);
  float in1 = smoothstep(0.7, -0.7, d * px) , e = -d;
  vec3 dye, trim, line;
  if (kind < 0.5) { dye = vec3(0.985, 0.925, 0.790); trim = vec3(0.70, 0.10, 0.17); line = vec3(0.11, 0.17, 0.38); }
  else if (kind < 1.5) { dye = vec3(0.760, 0.900, 0.900); trim = vec3(0.06, 0.28, 0.44); line = vec3(0.82, 0.25, 0.10); }
  else if (kind < 2.5) { dye = vec3(0.995, 0.795, 0.330); trim = vec3(0.66, 0.09, 0.14); line = vec3(0.05, 0.36, 0.33); }
  else if (kind < 3.5) { dye = vec3(0.985, 0.780, 0.720); trim = vec3(0.45, 0.05, 0.22); line = vec3(0.90, 0.48, 0.06); }
  else { dye = vec3(0.105, 0.105, 0.300); trim = vec3(0.58, 0.09, 0.12); line = vec3(0.93, 0.86, 0.70); }
  float dark = step(3.5, kind);
  vec3 c = dye;
  // the border: two lines, a row of flowers, a band of triangles. The ends of the cloth have more of it
  vec2 s = box.zw - abs(q - vec2(0.0, sag * 0.5));
  bool end = s.y < s.x;
  float run = end ? q.x : q.y, soft = 0.9 / px;
  float n = floor(2.0 * (end ? box.z : box.w) / 17.0), cell = 2.0 * (end ? box.z : box.w) / n;
  float along = (fract(run / cell + 0.5 * mod(n, 2.0)) - 0.5) * cell;
  c = mix(c, trim, smoothstep(soft, -soft, e - 6.0));
  c = mix(c, line, smoothstep(soft, -soft, abs(e - 8.4) - 0.9));
  c = mix(c, mix(trim, line, dark), block(vec2(along, e - 17.5) / 6.4) * 0.92);
  c = mix(c, line, smoothstep(soft, -soft, abs(e - 26.4) - 0.8));
  if (end) {
    float w = cell * 0.5, tri = (e - 28.0) - (w * 1.5 - abs(along) * 3.0) * 0.55;
    c = mix(c, trim, smoothstep(soft, -soft, tri) * smoothstep(-soft, soft, e - 28.0));
  }
  // small flowers all over, so pale that they do not disturb a word
  vec2 g = q / 46.0;
  g.x += 0.5 * mod(floor(g.y), 2.0);
  c = mix(c, mix(trim, line, dark), block((fract(g) - 0.5) * 9.0) * mix(0.11, 0.07, dark) * smoothstep(34.0, 40.0, e));
  // printed by hand: here thinner, there thicker. And threads
  vec4 t = texture(tile, q * 0.004 + seed * 0.13), t2 = texture(tile, q * 0.021 + seed);
  c *= 0.955 + 0.09 * t.g;
  c *= 1.0 - 0.05 * (0.5 + 0.5 * sin(q.x * 3.1)) * (0.5 + 0.5 * sin(q.y * 3.1));
  // it was folded: the creases are still in it
  vec2 f = abs(fract(vec2(q.x / (box.z * 2.0) * 3.0 + 0.5, q.y / 210.0)) - 0.5) * vec2(box.z * 2.0 / 3.0, 210.0);
  c *= 1.0 + 0.05 * smoothstep(3.0, 0.0, f.x) + 0.05 * smoothstep(3.0, 0.0, f.y);
  float h = stands(q), hx = stands(q + vec2(3.0, 0.0)) - h, hy = stands(q + vec2(0.0, 3.0)) - h;
  float slope = clamp(hx * 0.115 + hy * 0.10, -1.0, 1.0);
  float light = 1.0 + slope * mix(0.30, 0.6, dark);
  // light from behind is strongest where the sun stands, and the border is thicker than the rest
  float behind = exp(-length((box.xy + v - sun * room) / room.y) * 2.3) * (1.0 - dark * 0.7);
  vec3 all = c * tint * light + c * c * lit * behind * (0.75 + 0.5 * t2.r);
  // kites go past the sun: their shadows cross the cloth
  float shadow = 0.0;
  for (int i = 0; i < 3; i++) {
    float k = float(i), w = fract(time * (0.021 + 0.008 * k) + k * 0.37 + seed * 0.3) * 1.8 - 0.4;
    vec2 m = vec2((w * 2.0 - 1.0) * box.z * 1.2, sin(w * 7.0 + k * 2.0) * box.w * 0.55 + box.w * (0.2 - 0.3 * k));
    vec2 r = q - m;
    float turn = sin(time * 0.9 + k * 2.0) * 0.4, co = cos(turn), si = sin(turn);
    r = mat2(co, si, -si, co) * r;
    float size1 = 46.0 + 22.0 * k, dia = abs(r.x) + abs(r.y) - size1, tail = max(abs(r.x) - (r.y - size1 * 0.9) * 0.4, max(size1 * 0.85 - r.y, r.y - size1 * 1.25));
    shadow = max(shadow, smoothstep(5.0 + 3.0 * k, -5.0, min(dia, tail)) * (1.0 - 0.2 * k));
  }
  all *= 1.0 - 0.13 * shadow * (1.0 - lamps) * (1.0 - dark);
  // its hem is double, so it is a little darker there
  all *= 1.0 - 0.10 * smoothstep(3.2, 2.2, abs(e - 3.0));
  // what it hangs on
  float y0 = -box.w - 1.0, rope = q.y - y0 + 3.0 + (abs(v.x) > box.z ? (abs(v.x) - box.z) * -0.10 : 0.0);
  vec3 jute = vec3(0.60, 0.45, 0.27) * (0.72 + 0.4 * step(0.5, fract((q.x + rope * 1.4) * 0.16))) * (1.0 - 0.3 * abs(rope) / 1.8);
  float on = smoothstep(0.7, -0.7, (abs(rope) - 1.7) * px);
  vec4 r1 = vec4(mix(jute, jute * 0.45, dark) * tint * on, on);
  vec4 r = vec4(all * in1, in1);
  r = r1 + r * (1.0 - r1.a);
  float near = (fract(at + 0.5) - 0.5) * step1;
  vec2 pq = vec2(near, q.y + box.w + 1.0);
  if (abs(v.x) < box.z + 4.0) {
    float peg = slab(pq, vec2(3.7, 12.0), 1.6), cut = abs(pq.x) - 0.5;
    float a = smoothstep(0.7, -0.7, peg * px);
    vec3 wood = mix(vec3(0.80, 0.57, 0.33), vec3(0.78, 0.13, 0.22), step(0.72, fract(sin(floor(at + 0.5) * 12.7 + seed) * 43.0))) * (0.85 + 0.25 * t2.g) * (0.86 + 0.2 * step(0.0, -pq.x));
    wood = mix(wood * 0.45, wood, smoothstep(-0.3, 0.5, cut * px * 0.7 + step(5.0, abs(pq.y - 1.0)) * 0.0 + step(pq.y, -2.0) * 2.0));
    r = mix(r, vec4(wood * tint, 1.0), a);
  }
  // below 0 it lies over nothing: it throws a soft shadow on what is behind it
  float far = smoothstep(26.0, -6.0, slab(v - vec2(6.0, 14.0), box.zw, 14.0)) * 0.26 * (1.0 - r.a);
  if (r.a + far < 0.004) discard;
  o = vec4(clamp(r.rgb, 0.0, 1.0), r.a + far);
}`;

export function sheets(kit, { fine }) {
  const { gl } = kit,
    look = kit.program(LOOK(fine), PLACE),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    draw(values) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(look, values);
      gl.bindVertexArray(all);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
  };
}
