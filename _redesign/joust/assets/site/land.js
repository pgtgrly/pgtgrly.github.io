/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground and the sky. The ground is one round net that gets finer towards the middle: sand where horses run, grass, and
// hills behind. The sky is far away everywhere, with clouds from the tile of noise.
import { FRAG, VERT, SKY, SHADE, out } from './glsl.js';
import { height } from './field.js';
import { cos, sin, TAU } from './paintbox.js';

const GROUND = `${VERT}
in vec3 at;
out vec3 p;
void main() {
  p = at;
  gl_Position = seen(p);
}`;
const SOIL = (fine) => `${FRAG}
in vec3 p;
out vec4 o;
uniform vec3 eye;
uniform sampler2D air;
uniform vec4 lamp;
${SKY}
${out(fine)}
${SHADE(fine)}
void main() {
  vec3 to = p - eye;
  float away = length(to), r = length(p.xz);
  vec3 d = to / away;
  vec4 t = texture(air, p.xz * 0.021), g = texture(air, p.xz * 0.23), h = texture(air, p.xz * 1.9);
  float close = exp(-away * 0.06);
  // the lists are strewn with sand, and torn up where the horses run
  float edge = max(abs(p.x + 0.8) - 4.7, abs(p.z) - 57.0) + (g.x - 0.5) * 1.3 + (t.x - 0.5) * 1.6;
  float sand = smoothstep(0.5, -0.4, edge);
  float lane = exp(-pow(min(abs(p.x - 0.1), abs(p.x + 2.4)) * 1.3, 2.0));
  // mown in stripes, darker in the hollows
  vec3 grass = mix(vec3(0.11, 0.22, 0.03), vec3(0.24, 0.33, 0.06), clamp(t.x * 1.5 - 0.25 + 0.25 * step(0.5, fract(p.x * 0.09 + p.z * 0.02)) * step(r, 130.0), 0.0, 1.0));
  grass *= 0.72 + 0.6 * g.y * close + 0.28 * (1.0 - close) + (h.g - 0.5) * 0.9 * close;
  grass = mix(grass, vec3(0.34, 0.36, 0.09), smoothstep(0.62, 0.8, t.y) * 0.5);
  // small flowers in the grass
  grass = mix(grass, h.a > 0.5 ? vec3(0.85, 0.78, 0.5) : vec3(0.7, 0.2, 0.2), step(0.86, h.z * (0.6 + t.x)) * close * step(r, 90.0) * 0.6);
  // fields and woods further out
  float plot = smoothstep(0.52, 0.55, texture(air, p.xz * 0.0031 + 0.2).x);
  grass = mix(grass, mix(vec3(0.42, 0.37, 0.12), vec3(0.1, 0.2, 0.045), plot), smoothstep(110.0, 260.0, r) * 0.7);
  vec3 dust = mix(vec3(0.62, 0.43, 0.24), vec3(0.78, 0.58, 0.35), t.y + (g.x - 0.5) * 0.7);
  dust *= 0.8 + 0.42 * g.y * close + (h.x - 0.5) * 0.9 * close + 0.2 * (1.0 - close);
  dust *= 1.0 - 0.32 * lane * smoothstep(0.35, 0.7, g.x * 0.6 + h.z * 0.5);
  // earth under the armourer's tent, and straw on it
  float in1 = smoothstep(6.4, 5.2, length(p.xz - vec2(0.1, 84.0)) + (g.x - 0.5) * 1.2);
  vec2 k1 = p.xz + (g.xy - 0.5) * 0.7;
  float s1 = texture(air, vec2(k1.x * 1.6 + k1.y * 0.9, k1.y * 0.22 - k1.x * 0.12)).g, s2 = texture(air, vec2(k1.y * 1.5 - k1.x * 0.7, k1.x * 0.2 + k1.y * 0.1) + 0.4).g;
  float heap = smoothstep(0.35, 0.75, g.x * 0.6 + t.y * 0.5);
  vec3 straw = mix(vec3(0.17, 0.1, 0.055), vec3(0.24, 0.15, 0.085), h.y);
  straw = mix(straw, vec3(0.5, 0.34, 0.13), (smoothstep(0.62, 0.74, s1) + 0.8 * smoothstep(0.64, 0.74, s2)) * heap * 0.75);
  vec3 c = mix(mix(grass, dust, sand), straw * (0.7 + 0.6 * h.x), in1);
  float open = shaded(p + vec3(0.0, 0.03, 0.0));
  float slope = 0.85 + 0.6 * (g.x - 0.5) * close + 0.5 * (h.y - 0.5) * close;
  vec3 light = sunCol * max(0.0, sun.y * slope + (t.x - 0.5) * 0.25) * open + mix(skyLow, skyHigh, 0.55) * 0.5;
  light += lamp.w * vec3(1.0, 0.42, 0.12) / (0.6 + dot(lamp.xyz - p, lamp.xyz - p));
  o = give(far(c * light, d, away), away);
}`;
const OVER = `${VERT}
in vec2 at;
uniform vec3 front, right, up;
uniform float rise;
out vec3 way;
void main() {
  way = front + right * at.x + up * (at.y - rise);
  gl_Position = vec4(at, 0.99999, 1.0);
}`;
const HEAVEN = (fine) => `${FRAG}
in vec3 way;
out vec4 o;
uniform sampler2D air;
uniform float time, cloudy, stars;
uniform vec3 cloud;
${SKY}
${out(fine)}
void main() {
  vec3 d = normalize(way);
  vec3 c = sky(d);
  float y = max(d.y, 0.012);
  vec2 q = d.xz / (y + 0.22) * 0.11 + vec2(time * 0.0009, 0.0);
  float a = texture(air, q).x * 0.62 + texture(air, q * 2.7 + 0.3).x * 0.28 + texture(air, q * 6.1).y * 0.14;
  ${fine ? 'a += (texture(air, q * 14.0 + 0.1).y - 0.5) * 0.07;' : ''}
  float there = smoothstep(cloudy, cloudy + 0.17, a), thick = smoothstep(cloudy + 0.05, cloudy + 0.32, a);
  // looked through a little nearer to the sun: is there less cloud, then this side of it is lit
  float b = texture(air, q + sun.xz * 0.012 + vec2(0.0, 0.008)).x * 0.62 + texture(air, (q + sun.xz * 0.012) * 2.7 + 0.3).x * 0.28 + 0.07;
  float s = max(dot(d, sun), 0.0), s2 = s * s, s8 = s2 * s2 * s2 * s2;
  vec3 lit = cloud * (0.72 + 1.6 * clamp(a - b, -0.12, 0.3)) + sunCol * s8 * 0.5 * (1.0 - thick * 0.7);
  c = mix(c, mix(lit, skyLow * 0.8 + cloud * 0.12, thick * 0.35), there * smoothstep(0.015, 0.16, d.y) * 0.92);
  float s64 = s8 * s8; s64 *= s64; s64 *= s64;
  float disc = smoothstep(0.99955, 0.9997, s);
  c += sunCol * (s64 * 0.35 + disc * 14.0) * (1.0 - there * 0.8);
  if (stars > 0.0) {
    vec2 k = d.xz / (0.4 + y) * 60.0, i = floor(k), f = fract(k) - 0.5;
    float h = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453);
    c += stars * vec3(0.8, 0.9, 1.0) * step(0.93, h) * smoothstep(0.16 * h, 0.0, length(f)) * smoothstep(0.1, 0.5, d.y) * (1.0 - there);
  }
  o = give(c, 9000.0);
}`;

export function land(kit, { fine, shades }) {
  const { gl } = kit,
    soil = kit.program(SOIL(fine), GROUND, ['at']),
    heaven = kit.program(HEAVEN(fine), OVER);
  const rings = fine ? 54 : 34,
    round = fine ? 96 : 56,
    at = [],
    index = [];
  for (let i = 0; i <= rings; i++)
    for (let j = 0; j <= round; j++) {
      const r = 1600 * (i / rings) ** 3.1,
        a = (j / round) * TAU,
        x = r * cos(a),
        z = r * sin(a);
      at.push(x, height(x, z), z);
      if (i < rings && j < round) {
        const k = i * (round + 1) + j,
          l = k + round + 1;
        index.push(k, k + 1, l, k + 1, l + 1, l);
      }
    }
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    ground(v) {
      shades.use(soil, v);
      gl.bindVertexArray(all);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    },
    // last of all, only where nothing else is
    sky(v) {
      kit.use(heaven, v);
      kit.fill();
    },
  };
}
