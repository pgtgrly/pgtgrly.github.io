/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Chains, ropes and wires. Each piece is a strip that always turns its broad side to the eye, never thinner than one dot: what
// is thinner than that gets paler instead, so nothing flickers. A chain that is close enough shows its links.
import { FRAG, VERT, JOINT, SKY, SHINE, out } from './glsl.js';

export const CHAIN = 0,
  ROPE = 1,
  GILT = 2;

const VERTEX = `${VERT}
${JOINT}
in vec2 at;
in vec4 from, to; // place and thickness | the other end, and which kind
in float hang;
uniform float dots;
out vec2 q;
out vec3 p, across;
out float thin;
flat out float kind;
void main() {
  vec4 a = joint(hang, 0), b = joint(hang, 1);
  vec3 s = turned(a, from.xyz * b.w) + b.xyz, e = turned(a, to.xyz * b.w) + b.xyz, w = e - s;
  float reaching = length(w);
  p = mix(s, e, at.y);
  vec3 d = p - eye;
  across = normalize(cross(w, d) + 1e-5);
  float z = max(0.05, seen(p).w), r = from.w, least = 0.62 * z / dots;
  thin = min(1.0, r / least);
  r = max(r, least);
  p += across * at.x * r;
  q = vec2(at.x, at.y * reaching / from.w);
  kind = to.w;
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec2 q;
in vec3 p, across;
in float thin;
flat in float kind;
out vec4 o;
uniform vec3 eye;
${SKY}
${SHINE}
${out(fine)}
void main() {
  vec3 d = normalize(p - eye), N = normalize(across * q.x - d * sqrt(max(0.05, 1.0 - q.x * q.x)));
  float a = thin;
  vec3 c = kind < 0.5 ? vec3(0.62, 0.55, 0.47) : kind < 1.5 ? vec3(0.09, 0.06, 0.05) : vec3(1.0, 0.6, 0.2);
  if (kind < 0.5 && thin > 0.99) {
    // links: every other one is seen from its edge
    float t = q.y / 5.2, f = (fract(t) - 0.5) * 2.0, flat1 = step(0.5, fract(t * 0.5));
    float y = f * 1.22, ring = flat1 > 0.5 ? abs(length(vec2(q.x * 1.05, max(0.0, abs(y) - 0.55) * 1.6)) - 0.74) - 0.24 : max(abs(q.x) - 0.3, abs(y) - 1.18);
    a *= smoothstep(0.08, -0.06, ring);
    N = normalize(N + vec3(0.0, 0.5 * f, 0.0));
  }
  vec3 light = shine(p, N) + sky(vec3(N.x, abs(N.y), N.z)) * 0.6 + west * 0.4 * max(0.0, dot(N, westDir));
  vec3 l = normalize(big[0].xyz - p), m = reflect(d, N);
  if (kind != 1.0) light += (big[1].rgb * pow(max(0.0, dot(m, l)), 12.0) * 1.4 + sky(m) * 0.5) * step(0.5, 1.0 - abs(kind - 1.0) + 0.6);
  o = give(far(c * light, p, eye), a);
}`;

export function lines(kit, { fine, list }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'from', 'to', 'hang']),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list.flat()), gl.STATIC_DRAW);
  [4, 4, 1].forEach((n, i) => {
    gl.enableVertexAttribArray(i + 1);
    gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, 36, i * 16);
    gl.vertexAttribDivisor(i + 1, 1);
  });
  gl.bindVertexArray(null);
  return (v) => {
    kit.use(look, { ...v, first: 0, parts: 0 });
    gl.bindVertexArray(all);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  };
}
