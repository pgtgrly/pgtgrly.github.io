/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sea of clouds, and the mist on the lake in the morning. A few looks along each line of sight, on a picture a third as
// wide as the whole one: soft things need no more. The lanterns light them from inside.
import { FRAG, SKY, VERT, out } from './glsl.js';
import { CLOUDS } from './path.js';
import { HEAD } from './stage/card.js';

const [LOW, HIGH] = CLOUDS;
// how high the clouds stand over a place, and where the river of lanterns runs through them: the same as in crowd.js
export const TOPS = `
uniform vec4 slab; // from where, how high at least, how much higher at most, how thick
float tops(vec2 q, float drift) {
  float a = textureLod(tile, q * 0.00125 + drift * 0.0006, 0.0).z, b = textureLod(tile, q * 0.0047 + a * 0.05 - drift * 0.001, 0.0).z;
  return slab.y + slab.z * (a * 1.5 - 0.5 + (b - 0.45) * 0.6);
}`;
export const STREAM = `
vec4 stream(float z) {
  float s = clamp((-120.0 - z) / 640.0, 0.0, 1.0);
  return vec4(-10.0 + 95.0 * s + 58.0 * sin(s * 7.4 + 0.5) * (0.35 + 0.65 * s), ${HIGH - 22}.0 + 118.0 * pow(s, 0.8) + 9.0 * sin(s * 11.0), 15.0 + 46.0 * s, s);
}`;
const MARCH = `${FRAG}
in vec2 v;
out vec4 o;
uniform vec3 eye, front, right, up;
uniform sampler2D tile, deep;
uniform float time, bright, hour, warm, near1;
${SKY}
${TOPS}
${STREAM}
const int LOOKS = 34;
void main() {
  vec2 q = v * 2.0 - 1.0;
  vec3 ray = front + right * q.x + up * q.y;
  float len = length(ray);
  vec3 d = ray / len;
  float z = texture(deep, v).r;
  // back from what the card keeps to metres
  float n = 0.25, f = 3200.0, there = z >= 0.99999 ? 1e5 : (2.0 * n * f / (f + n - (z * 2.0 - 1.0) * (f - n))) * len;
  float ceil1 = slab.y + slab.z * 0.92, from = 0.0, to = min(there, 1500.0);
  if (eye.y > ceil1) from = d.y < -1e-4 ? (ceil1 - eye.y) / d.y : 1e6;
  else if (eye.y < slab.x) from = d.y > 1e-4 ? (slab.x - eye.y) / d.y : 1e6;
  if (d.y > 1e-4 && eye.y < ceil1) to = min(to, (ceil1 - eye.y) / d.y);
  if (d.y < -1e-4 && eye.y > slab.x) to = min(to, (slab.x - eye.y) / d.y);
  if (from >= to) { o = vec4(0.0); return; }
  float grain = 0.03 + 0.97 * texelFetch(tile, ivec2(gl_FragCoord.xy) & 255, 0).w;
  float t = from, step1 = max(1.2, (to - from) / float(LOOKS));
  step1 = min(step1, 9.0 + from * 0.05);
  t += step1 * grain;
  vec3 sum = vec3(0.0), lamp = vec3(1.0, 0.34, 0.075);
  float open = 1.0;
  vec3 toLight = sunDir.y > -0.02 ? sunDir : moonDir, lightCol = sunDir.y > -0.02 ? sunCol : moonCol * 1.25;
  float phase = 0.55 + 1.1 * pow(max(0.0, dot(d, toLight)), 6.0);
  // from below they are dark
  lightCol *= mix(0.16, 1.0, smoothstep(slab.x, slab.y + slab.z * 0.6, eye.y));
  for (int i = 0; i < LOOKS; i++) {
    if (t > to || open < 0.02) break;
    vec3 p = eye + d * t;
    float top = tops(p.xz, time), under = top - p.y;
    float grow = 1.0 + float(i) * 0.05;
    if (under < 0.0) {
      t += max(step1 * grow * 0.7, -under * 0.8);
      continue;
    }
    float fine = textureLod(tile, p.xz * 0.021 + vec2(p.y * 0.013, time * 0.0012), 0.0).z;
    float thick1 = slab.w * smoothstep(0.0, slab.z * 0.30, under - (1.0 - fine) * slab.z * 0.16) * smoothstep(slab.x - 1.0, slab.x + slab.z * 0.22, p.y);
    float go = step1 * grow;
    if (thick1 > 0.0005) {
      // how much cloud lies between here and the light
      vec3 a = p + toLight * slab.z * 0.42, b = p + toLight * slab.z * 1.15;
      float shade = max(0.0, tops(a.xz, time) - a.y) + max(0.0, tops(b.xz, time) - b.y);
      float through = exp(-shade * 4.2 / slab.z);
      float up1 = exp(-under * 3.4 / slab.z);
      vec3 c = lightCol * through * phase * 0.40 + (zenith * 0.75 + horizon * 0.30) * (0.07 + 0.93 * up1) + glowCol * 0.10 * up1 * (0.3 + 0.7 * through);
      vec4 r = stream(p.z);
      float lit = 1.0 - smoothstep(2.86 - 0.36 * r.w - 0.03, 2.86 - 0.36 * r.w + 0.05, hour);
      vec2 e = vec2(p.x - r.x, (p.y - r.y) * 0.8) / (r.z + 9.0);
      c += lamp * warm * lit * 0.62 * mix(0.12, 1.0, smoothstep(slab.x + 8.0, slab.y + slab.z * 0.5, eye.y)) * exp(-dot(e, e) * 0.62) * smoothstep(-60.0, -150.0, p.z);
      c += lamp * near1 * exp(-t * 0.05) * 0.03;
      c = mix(c, air(eye, p), 1.0 - exp(-t * thick * 1.15));
      float a1 = 1.0 - exp(-thick1 * go);
      // right round the eye it is only thin mist
      a1 *= slab.x > 20.0 ? smoothstep(0.0, 26.0, t) : smoothstep(110.0, 330.0, t);
      sum += c * a1 * open;
      open *= 1.0 - a1;
    }
    t += go;
  }
  float all = 1.0 - open;
  o = vec4(sum * bright, all);
}`;
const LAY = `${HEAD}
uniform sampler2D from;
uniform vec2 dot1;
void main() {
  o = texture(from, v) * 0.36 + (texture(from, v + dot1 * vec2(0.9, 0.4)) + texture(from, v + dot1 * vec2(-0.4, 0.9)) + texture(from, v - dot1 * vec2(0.9, 0.4)) + texture(from, v - dot1 * vec2(-0.4, 0.9))) * 0.16;
}`;
export const HILLS = [LOW, LOW + 12, HIGH - LOW - 8, 0.075], // the clouds
  MIST = [-1, 0, 12, 0.009]; // the mist on the lake

export function clouds(kit) {
  const { gl } = kit,
    march = kit.program(MARCH),
    lay = kit.program(LAY);
  return (film, values) => {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    kit.onto(film.mist);
    kit.use(march, { ...values, deep: film.main.d });
    kit.fill();
    kit.onto(film.main);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    kit.use(lay, { from: film.mist, dot1: [1 / film.mist.w, 1 / film.mist.h] });
    kit.fill();
    gl.enable(gl.DEPTH_TEST);
  };
}

/* The light level: the same clouds as one bent sheet with a net of its own, lit once for each place on it */
const SHEET = `${VERT}
in vec2 at; // which way from the eye, and how far
uniform sampler2D tile;
uniform float time;
uniform vec3 front;
${TOPS.replaceAll('0.0).z', '3.0).z')}
out vec3 p, haze;
out float deep1, hide;
${SKY}
void main() {
  float r = 6.0 + 1500.0 * at.y * at.y * at.y, a = atan(front.x, -front.z) + at.x * 1.15;
  vec2 q = eye.xz + vec2(sin(a), -cos(a)) * r;
  // it sinks where the lake is, so that it can be seen from there
  p = vec3(q.x, tops(q, time) - 5.0, q.y);
  deep1 = r;
  // the air between, worked out at the corners of the net
  haze = air(eye, p);
  hide = 1.0 - (1.0 - veil(eye, p)) * (1.0 - 0.75 * (1.0 - exp(-length(p - eye) * 0.0021)));
  gl_Position = seen(p);
}`;
const COVER = `${FRAG}
in vec3 p, haze;
in float deep1, hide;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float time, hour, warm;
${SKY}
${TOPS}
${STREAM}
${out(false)}
void main() {
  vec2 q = p.xz;
  vec3 toLight = sunDir.y > -0.02 ? sunDir : moonDir, lightCol = sunDir.y > -0.02 ? sunCol : moonCol * 1.25;
  float a = texture(tile, q * 0.0047 - time * 0.001, 2.0).z, b = texture(tile, q * 0.0125 + a * 0.05, 1.5).z,
    c1 = texture(tile, (q + normalize(toLight.xz) * 16.0) * 0.0125 + a * 0.05, 1.5).z, w = texture(tile, q * 0.031 + b * 0.05, 1.0).x;
  float t = p.y - slab.y, high = clamp(t / slab.z, 0.0, 1.2);
  float lit1 = clamp(0.40 + 1.15 * (b - c1) + 0.7 * (high - 0.45) + 0.3 * (w - 0.5), 0.0, 1.0);
  float above = smoothstep(-6.0, 10.0, eye.y - p.y);
  vec3 c = lightCol * lit1 * 0.27 * mix(0.2, 1.0, above) + (zenith * 0.75 + horizon * 0.30) * (0.30 + 0.70 * high) * (0.7 + 0.6 * b) + glowCol * 0.06;
  vec4 r = stream(p.z);
  float burn = 1.0 - smoothstep(2.83 - 0.36 * r.w, 2.91 - 0.36 * r.w, hour);
  vec2 e = vec2(p.x - r.x, (p.y - r.y) * 0.8) / (r.z + 9.0);
  c += vec3(1.0, 0.34, 0.075) * warm * burn * 0.42 * exp(-dot(e, e) * 0.62) * smoothstep(-60.0, -150.0, p.z) * above;
  float solid = smoothstep(8.0, 58.0, length(p - eye)) * smoothstep(1300.0, 700.0 + 200.0 * b, deep1) * smoothstep(0.06, 0.34, high * 0.6 + b * 0.5);
  c = mix(c, haze, hide);
  o = give(c, solid);
}`;
export function cover(kit) {
  const { gl } = kit,
    face = kit.program(COVER, SHEET);
  const ACROSS = 56,
    DEEP = 60;
  const at = [],
    order = [];
  for (let j = 0; j <= DEEP; j++) for (let i = 0; i <= ACROSS; i++) at.push((i / ACROSS) * 2 - 1, j / DEEP);
  // the furthest first
  for (let j = DEEP - 1; j >= 0; j--)
    for (let i = 0; i < ACROSS; i++) {
      const a = j * (ACROSS + 1) + i,
        b = a + ACROSS + 1;
      order.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return (values) => {
    kit.use(face, values);
    gl.bindVertexArray(all);
    gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(null);
  };
}
