/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fjord. From above it is a dark mirror that draws the lights out into long streaks. From below it is a bright roof
// that never keeps still.
import { AIR, LAMPS } from './lamps.js';

const RINGS = [0, 0.02, 0.1, 0.4, 1],
  ROUND = 24;
const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 rows[4];
uniform vec3 eye;
uniform float level;
out vec3 p;
void main() {
  p = vec3(eye.x + at.x * 700.0, level, eye.z + at.y * 700.0);
  vec4 q = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}`;
const PAINT = `#version 300 es
precision highp float;
uniform sampler2D grain;
uniform vec3 eye, deep, sky;
uniform vec4 glow[${LAMPS}];
uniform vec3 glowHue[${LAMPS}];
uniform vec4 rings[4]; // where something fell in: x, z, seconds since, how hard
uniform float clock, level;
uniform sampler2D mirror; // what stands over the water, upside down
uniform vec3 over;        // its size in dots of the window, and whether there is one just now
${AIR}
in vec3 p;
out vec4 o;
void main() {
  vec3 to = p - eye;
  float d = length(to), flat_ = 1.0 / (1.0 + d * 0.02);
  to /= d;
  vec2 a = p.xz * 0.055 + vec2(clock * 0.011, clock * 0.017), b = p.zx * 0.023 - vec2(clock * 0.008, -clock * 0.005);
  vec4 ga = texture(grain, a), gb = texture(grain, b), gc = texture(grain, a * 3.7 + gb.r * 0.2);
  vec2 n = (vec2(ga.r, gb.r) - 0.5) * 0.5 + (vec2(gc.a, ga.a) - 0.55) * 0.22;
  for (int i = 0; i < 4; i++) {
    vec2 r = p.xz - rings[i].xy;
    float l = length(r), t = rings[i].z;
    float w = sin(l * 3.4 - t * 9.0) * exp(-abs(l - t * 2.6) * 0.7 - t * 0.7) * rings[i].w;
    n += r / max(0.2, l) * w * 0.5;
  }
  vec3 c;
  if (eye.y > level) {
    vec3 r = reflect(to, normalize(vec3(n.x * 0.22, 1.0, n.y * 0.5) * vec3(flat_ + 0.25, 1.0, flat_ + 0.25)));
    r.y = abs(r.y);
    float skim = 0.17 + 0.83 * pow(1.0 - max(0.0, -to.y), 4.0);
    c = sky * (0.6 + 0.6 * gb.r);
    for (int i = 0; i < ${LAMPS}; i++) {
      vec2 side = normalize(r.xz + 1e-5) - normalize(glow[i].xz + 1e-5);
      c += glowHue[i] * 9.0 * exp(-dot(side, side) * 26.0) * (0.25 + 1.5 * gc.a * ga.r) * (0.35 + 0.65 * smoothstep(0.0, 0.2, r.y));
    }
    // what is really up there, pulled long by the waves
    vec2 q = gl_FragCoord.xy / over.xy + vec2(n.x * 0.09 + (gc.r - 0.5) * 0.03, n.y * 0.34);
    vec3 up = texture(mirror, clamp(q, 0.002, 0.998)).rgb;
    c = mix(c, up * (0.45 + 1.1 * gc.a * (0.5 + gb.r)) + c * 0.16, over.z);
    skim = mix(skim, mix(0.2, 0.46, clamp((eye.y - 8.0) * 0.1, 0.0, 1.0)) + 0.54 * pow(1.0 - max(0.0, -to.y), 3.5), over.z);
    c = mix(deep, c, skim);
  } else {
    float roof = pow(gc.a, 3.0) * 1.7 + pow(ga.a, 4.0) * 1.2;
    vec3 all_ = vec3(0.0);
    for (int i = 0; i < ${LAMPS}; i++) all_ += glowHue[i];
    c = deep * 1.6 + all_ * (1.1 + 5.5 * roof) * (0.35 + 0.65 * abs(to.y));
  }
  c = c / (1.0 + 0.5 * max(c.r, max(c.g, c.b)));
  o = vec4(air(c, d), 1.0);
}`;

export function water(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX),
    vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  // rings round whoever looks, close ones near and wide ones far away
  const strip = [];
  for (let k = 0; k < RINGS.length - 1; k++)
    for (let i = 0; i <= ROUND; i++) {
      const a = (i / ROUND) * Math.PI * 2;
      for (const r of [RINGS[k], RINGS[k + 1]]) strip.push(Math.cos(a) * r, Math.sin(a) * r);
    }
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const rings = new Float32Array(16);
  let next = 0;
  return {
    rings,
    ring(x, z, power) {
      rings.set([x, z, 0, power], next * 4);
      next = (next + 1) % 4;
    },
    step(dt) {
      for (let i = 0; i < 4; i++) rings[i * 4 + 2] += dt;
    },
    draw(light, more) {
      kit.use(program, { ...light, ...more, rings });
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, strip.length / 2);
      gl.bindVertexArray(null);
    },
  };
}
