/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a lance becomes. Splinters fly from the place where it broke, turn over, fall, and lie in the sand. Where each of them is
// follows from how long ago that was, so scrolling back puts the lance together again. The same small wedges are the sparks at
// the anvil, and the straw that the hooves throw up.
import { FRAG, VERT, TURN, SKY, out } from './glsl.js';
import { random, sin, cos, TAU, hypot } from './paintbox.js';

const VERTEX = `${VERT}
${TURN}
in vec3 at, way;
in vec4 here, go; // where it starts, its size | how it flies, its own number
uniform vec3 from;
uniform vec2 since; // seconds, and how much slower the air makes them
uniform float floor1, time;
out vec3 n;
out vec3 c;
out vec3 p;
void main() {
  float own = go.w, t = since.x, k = (1.0 - exp(-t * since.y)) / since.y;
  vec3 g = from + here.xyz + go.xyz * k + vec3(0.0, -4.9 * t * t / (1.0 + 0.25 * t), 0.0);
  float down = step(g.y, floor1);
  g.y = max(g.y, floor1);
  vec3 ax = normalize(vec3(sin(own * 91.0), cos(own * 57.0), sin(own * 23.0)));
  float a = (own * 40.0 + t * (6.0 + 16.0 * fract(own * 7.0))) * (1.0 - down) + down * own * 9.0;
  vec4 q = vec4(ax * sin(a * 0.5), cos(a * 0.5));
  float s = here.w * step(0.0, t) * (1.0 - smoothstep(6.0, 9.0, t));
  p = g + turned(q, at * vec3(0.22, 0.16, 1.0 + 1.6 * fract(own * 3.0)) * s);
  n = turned(q, way);
  // bare wood inside, paint on what was outside
  float f = fract(own * 17.0);
  c = way.y > 0.5 ? (f < 0.4 ? vec3(0.55, 0.03, 0.04) : f < 0.8 ? vec3(0.85, 0.72, 0.48) : vec3(0.1, 0.22, 0.55)) : vec3(0.66, 0.42, 0.2);
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 n;
in vec3 c;
in vec3 p;
out vec4 o;
uniform vec3 eye;
${SKY}
${out(fine)}
void main() {
  vec3 N = normalize(n);
  if (dot(N, p - eye) > 0.0) N = -N;
  float nl = dot(N, sun);
  o = give(c * (sunCol * (max(0.0, nl) + 0.22 * max(0.0, -nl)) + mix(earth, mix(skyLow, skyHigh, 0.5) * 0.6, N.y * 0.5 + 0.5)), length(p - eye));
}`;

export function chips(kit, { fine, most }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'way', 'here', 'go']);
  // a wedge
  const a = [-1, -1, -0.5], b = [1, -1, -0.4], c = [1, 1, -0.5], d = [-1, 1, -0.6], e = [0.2, 0, 1]; // prettier-ignore
  const flat = [];
  for (const [x, y, z] of [[a, b, e], [b, c, e], [c, d, e], [d, a, e], [a, c, b], [a, d, c]]) {
    const u = y.map((v, i) => v - x[i]), w = z.map((v, i) => v - x[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n);
    for (const q of [x, y, z]) flat.push(...q, ...n.map((v) => v / l));
  } // prettier-ignore
  const dice = random(12),
    each = [];
  for (let i = 0; i < most; i++) {
    const w = dice() * TAU,
      up = dice() * 2 - 0.75,
      r = 1.2 + 6.5 * dice() ** 1.6,
      side = Math.sqrt(Math.max(0, 1 - up * up * 0.5));
    each.push((dice() - 0.5) * 0.3, (dice() - 0.5) * 0.3, (dice() - 0.5) * 1.4, 0.025 + 0.13 * dice() ** 3.2);
    each.push(r * side * cos(w), r * up * 0.75 + 1.4, r * side * sin(w) + 2.2, dice());
  }
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(flat), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(each), gl.STATIC_DRAW);
  for (const i of [2, 3]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 2) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  return (v, { from, since, slow = 0.7, floor1 = 0.02 }) => {
    if (since < 0 || since > 9) return;
    kit.use(look, { ...v, from, since: [since, slow], floor1 });
    gl.bindVertexArray(all);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, flat.length / 6, most);
  };
}
