/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that flies and burns. The card works out for itself where each spark is: thrown up at the mouth of the mountain,
// falling, once off the face of a letter or the ground, and on. So thousands cost no more than one draw. Lightning and
// whatever else is a line comes through the same program, told from outside.
import { VERT, FRAG, SKY, HOT, out } from './glsl.js';
import { VENT } from './island.js';

const VERTEX = `${VERT}
in vec2 at;
in vec4 a, b; // for a spark: four numbers of luck, and four more | for a line: from and how thick, to and how hot
uniform float time, mode, dots, clock, aspect, power;
uniform vec4 plate[3];
uniform vec3 wind;
out vec2 q;
out float heat, long1;
out vec3 tint;
const vec3 DOWN = vec3(0.0, -19.0, 0.0);
// where a spark is so long after it was thrown
vec3 way(float t, vec3 from, vec3 v, vec3 n, vec3 on, out float over) {
  vec3 p = from + v * t + DOWN * 0.5 * t * t;
  // when does it meet the plane of the letters?
  float k0 = dot(from - on, n), k1 = dot(v, n), k2 = 0.5 * dot(DOWN, n), r = k1 * k1 - 4.0 * k2 * k0;
  over = 0.0;
  if (r <= 0.0) return p;
  float hit = (-k1 - sqrt(r)) / (2.0 * k2);
  if (hit <= 0.05 || t < hit) return p;
  vec3 h = from + v * hit + DOWN * 0.5 * hit * hit, u = v + DOWN * hit;
  over = t - hit;
  u = reflect(u, n) * (0.24 + 0.22 * a.w) + (fract(a.xyz * 17.0) - 0.5) * 9.0;
  return h + u * over + DOWN * 0.5 * over * over;
}
void main() {
  vec3 p0, p1;
  float size, fade = 1.0;
  tint = vec3(0.0);
  if (mode < 0.5) {
    float life = 3.6 + 3.4 * b.y, t0 = (time + b.x * life * 9.0) / life, turn = floor(t0), t = fract(t0) * life;
    vec4 l = fract(a + turn * vec4(0.7549, 0.5698, 0.4301, 0.3247));
    float round1 = l.x * 6.2832, out1 = l.y * l.y;
    // most go straight up, some far out, and more to the south than anywhere else
    vec3 v = vec3(sin(round1) * (3.0 + 17.0 * out1), 24.0 + 34.0 * b.z * (0.4 + 0.6 * l.z), cos(round1) * (3.0 + 17.0 * out1) + 5.0 * out1);
    v.y *= 0.55 + 0.45 * power;
    vec3 n = vec3(plate[0].z, plate[1].z, plate[2].z);
    n = normalize(n);
    vec3 on = vec3(plate[0].w, plate[1].w, plate[2].w) + n * 5.0, from = vec3(${VENT[0].toFixed(1)}, ${(VENT[1] - 6).toFixed(1)}, ${VENT[2].toFixed(1)}) + vec3(l.w - 0.5, 0.0, l.z - 0.5) * 7.0;
    float over, o2;
    vec3 w = wind * t * t * 0.4;
    p0 = way(t, from, v, n, on, over) + w;
    p1 = way(max(0.0, t - 0.055), from, v, n, on, o2) + w;
    // it can't bounce where there are no letters
    float face = step(abs(p0.x), 44.0);
    heat = (1.15 - 0.95 * t / life) * smoothstep(life, life * 0.8, t);
    if (over > 0.0) heat *= face * exp(-over * 0.9) * 1.25;
    // the mountain is in the way of what falls behind it
    size = 0.10 + 0.20 * b.w * b.w;
    fade = smoothstep(0.0, 0.25, t) * step(l.w, power) * step(0.0, clock - 1.9 - t);
  } else {
    p0 = b.xyz;
    p1 = a.xyz;
    size = a.w;
    heat = abs(b.w);
    if (b.w < 0.0) tint = vec3(0.55, 0.68, 1.0) * heat * 5.0;
  }
  vec4 s0 = seen(p0), s1 = seen(p1);
  if (s0.w < 0.3 || s1.w < 0.3 || heat * fade <= 0.001) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 c0 = s0.xy / s0.w * vec2(aspect, 1.0), c1 = s1.xy / s1.w * vec2(aspect, 1.0), e = c0 - c1;
  float l = length(e);
  e = l > 1e-5 ? e / l : vec2(1.0, 0.0);
  float r = size * dots / s0.w, least = ${'1.15'};
  // never thinner than a dot: what is smaller gets darker instead
  fade *= min(1.0, r / least);
  r = max(r, least) * 2.0 / dots; // in heights of half a window
  float k = at.y * 0.5 + 0.5, w1 = mix(s1.w, s0.w, k);
  float grow = 2.6;
  vec2 g = mix(c1, c0, k) + (e * at.y + vec2(-e.y, e.x) * at.x) * r * grow;
  q = vec2(at.x * grow, at.y * (l * 0.5 / r + grow));
  long1 = l * 0.5 / r;
  heat *= fade;
  tint *= fade;
  gl_Position = vec4(g / vec2(aspect, 1.0) * w1, mix(s1.z, s0.z, k), w1);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec2 q;
in float heat, long1;
in vec3 tint;
out vec4 o;
${HOT}
${out(fine)}
void main() {
  float d = length(vec2(q.x, max(0.0, abs(q.y) - long1)));
  float core = smoothstep(1.0, 0.35, d), halo = max(0.0, 1.0 - d / 2.6);
  halo *= halo * halo;
  vec3 c = tint.b > 0.0 ? tint * (core + halo * 0.35) : hotness(heat) * (core * 1.6 + halo * 0.30);
  o = vec4(give(c, 1.0).rgb, 0.0);
}`;

export function sparks(kit, { fine, many, dice }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'a', 'b']),
    LINES = 220;
  const corner = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corner);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const array = (data, use) => {
    const all = gl.createVertexArray(),
      store = gl.createBuffer();
    gl.bindVertexArray(all);
    gl.bindBuffer(gl.ARRAY_BUFFER, corner);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, store);
    gl.bufferData(gl.ARRAY_BUFFER, data, use);
    for (let i = 1; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    return { all, store };
  };
  const luck = new Float32Array(many * 8).map(() => dice()),
    lines = new Float32Array(LINES * 8),
    own = array(luck, gl.STATIC_DRAW),
    told = array(lines, gl.DYNAMIC_DRAW);
  let n = 0;
  return {
    clear: () => (n = 0),
    // a line that glows: from, to, how thick, how hot. Below 0 it is as blue as lightning
    line(from, to, thick, heat) {
      if (n >= LINES) return;
      lines.set([from[0], from[1], from[2], thick, to[0], to[1], to[2], heat], n++ * 8);
    },
    draw(v, part = 1) {
      const some = Math.round(many * part);
      if (some > 0) {
        kit.use(look, { ...v, mode: 0 });
        gl.bindVertexArray(own.all);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, some);
      }
      if (n) {
        gl.bindBuffer(gl.ARRAY_BUFFER, told.store);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, lines.subarray(0, n * 8));
        kit.use(look, { ...v, mode: 1 });
        gl.bindVertexArray(told.all);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      }
      gl.bindVertexArray(null);
    },
  };
}
