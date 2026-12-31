/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the cloth shows what is thrown on it. The lens throws, so a piece that hangs loose has on it what is thrown there and
// not what was on it before. From behind the picture shines through, the wrong way round.
import { NOISE, give } from './glsl.js';

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 at;
layout(location = 1) in vec4 lean;
layout(location = 4) in vec3 uv;
uniform vec4 rows[4];
out vec3 P, N;
out vec2 home;
void main() {
  P = at;
  N = lean.xyz;
  home = uv.xy;
  vec4 w = vec4(at, 1.0);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
}`;
const fragment = (fine) => `#version 300 es
precision highp float;
uniform sampler2D film;
uniform vec3 eye, lens;
uniform vec4 cloth; // middle and half its size
uniform vec4 look; // how bright, how much comes through, how loose it hangs (or how blurred it is), and 1 for a frame that is not thrown but looked through
uniform vec3 above;
in vec3 P, N;
in vec2 home;
out vec4 o;
${give(fine)}
${NOISE}
void main() {
  vec3 n = normalize(N), v = normalize(eye - P);
  bool back = !gl_FrontFacing && look.w < 0.5;
  vec3 hit = lens + (P - lens) * (lens.z / (lens.z - P.z));
  vec2 q = look.w > 0.5 ? home : (hit.xy - cloth.xy) / cloth.zw;
  float in1 = step(max(abs(q.x), abs(q.y)), 1.0);
    vec3 c = texture(film, q * 0.5 + 0.5, look.w > 0.5 ? look.z : 0.0).rgb;
  c *= c * in1;
  float turned = abs(dot(n, normalize(lens - P)));
  // folds: what hangs slanting gets less, and shades what is under it
    float shade = look.w > 0.5 ? 1.0 : mix(1.0, turned * turned, look.z);
  // threads, only seen from near
  float far1 = length(eye - P), near = smoothstep(7.0, 1.5, far1);
  float weave = 1.0 + near * 0.1 * (sin(home.x * 260.0) * sin(home.y * 260.0));
  float hem = look.w > 0.5 ? smoothstep(0.0, 0.04, 1.0 - max(abs(home.x), abs(home.y))) : smoothstep(0.0, 0.05, 1.0 - max(abs(home.x - cloth.x) / cloth.z, abs(home.y - cloth.y) / cloth.w));
  if (back) c = c * look.y * vec3(1.0, 0.86, 0.7) + above * 2.0; else c = c * look.x + above * vec3(1.0, 0.95, 0.9);
  o = give(c * shade * weave * mix(0.35, 1.0, hem), 1.0);
}`;
export function sheet(kit, fine) {
  const { gl } = kit,
    p = kit.program(fragment(fine), VERTEX, ['at', 'lean', 'tint', 'stuff', 'uv']);
  return (it, values) => {
    kit.use(p, values);
    gl.bindVertexArray(it.vao);
    gl.drawElements(gl.TRIANGLES, it.count, it.wide, 0);
    gl.bindVertexArray(null);
  };
}
