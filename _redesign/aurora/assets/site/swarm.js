/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whatever there are thousands of: stars, flakes in the air, what glows in the sea, a ball of herring, sparks at the end. Each is
// one point with four dice of its own, and the card works out where it is. So a night full of them costs one draw each.
import { AIR } from './lamps.js';
import { ACROSS } from './sky.js';
import { random } from './paintbox.js';

const VERTEX = `#version 300 es
in vec4 seed;
uniform vec4 rows[4];
uniform vec3 eye;
uniform float clock, px;     // px: dots that one unit has at one unit from the eye
uniform float shape;         // the window, wide to high
uniform vec4 kind;           // 0 air, 1 stars, 2 herring; how large; what is added like light; how stretched
uniform vec4 wind;           // which way it all goes, and how large the box is that is filled before the eye
uniform vec3 front;
uniform vec4 ball;           // the herring: the middle, and how far they go round it
uniform vec4 body, along;    // somebody large among them: the middle and how thick, which way and how long
uniform vec3 hueA, hueB;
out vec4 ink;
flat out vec4 form;
const float TAU = 6.2831853;
void main() {
  vec3 p = vec3(0.0);
  float size = kind.y, a = 1.0;
  vec3 hue = mix(hueA, hueB, step(0.5, fract(seed.w * 7.31)));
  form = vec4(1.0, 0.0, kind.x, 0.0);
  if (kind.x < 0.5) {
    vec3 m = eye + front * wind.w * 0.44; // the middle of the box
    vec3 k = seed.xyz + (wind.xyz * clock * (0.55 + 0.9 * seed.w) - m) / wind.w;
    k.xz += 0.03 * sin(clock * (0.5 + seed.wx) + seed.yz * TAU);
    vec3 q = fract(k) - 0.5;
    p = m + q * wind.w;
    float d = length(q) * 2.0, far = length(p - eye);
    a = (1.0 - smoothstep(0.72, 1.0, d)) * (0.35 + 0.65 * seed.w);
    size *= 0.45 + 1.2 * seed.w * seed.w;
    // near the glass they are out of focus
    float soft = 0.022 * max(0.0, 2.0 - far);
    a *= size * size / ((size + soft) * (size + soft));
    size += soft;
    if (kind.w > 0.0) a *= 0.45 + 0.55 * sin(clock * (5.0 + 9.0 * seed.x) + seed.y * TAU);
  } else if (kind.x < 1.5) {
    float b = -1.5708 + (seed.x - 0.5) * 3.0, y = pow(seed.y, 0.85) * 0.93; // only where somebody looks
    vec3 v = vec3(cos(b) * sqrt(1.0 - y * y), y, sin(b) * sqrt(1.0 - y * y));
    const vec3 across = ${ACROSS};
    if (seed.z < 0.42) v = normalize(v - across * dot(v, across) * (0.86 + 0.14 * seed.w));
    p = eye + v * 800.0;
    float big = pow(seed.w, 14.0);
    size = 0.0;
    a = 0.4 + 0.6 * seed.w * seed.w + big;
    a *= 1.0 - 0.45 * (0.5 + 0.5 * sin(clock * (0.8 + 2.4 * seed.z) + seed.x * 90.0)) * smoothstep(1.0, 0.1, y);
    hue = hueA * (seed.z < 0.2 ? vec3(1.0, 0.85, 0.7) : seed.z < 0.5 ? vec3(0.7, 0.83, 1.0) : vec3(0.95, 0.98, 1.0));
    form.w = 1.4 + 3.2 * big + 0.8 * seed.w;
  } else {
    // they go round and round, the outer ones slower, and make way for whoever comes through
    float h = seed.y * 2.0 - 1.0, wide = ball.w * sqrt(1.0 - h * h * 0.9) * (0.35 + 0.65 * sqrt(seed.z));
    float b = seed.x * TAU + clock * (1.5 - 0.7 * seed.z) + h * 1.4;
    vec3 q = vec3(cos(b) * wide, h * ball.w * 0.85 + 0.5 * sin(b * 2.0 + clock * 0.7 + seed.w * 5.0), sin(b) * wide);
    q += 0.35 * sin(vec3(1.7, 2.3, 1.9) * clock + seed.wzx * 40.0);
    p = ball.xyz + q;
    vec3 way = normalize(vec3(-sin(b), 0.3 * cos(b * 2.0 + clock), cos(b)));
    vec3 to = p - body.xyz;
    to -= along.xyz * clamp(dot(to, along.xyz), -along.w, along.w);
    float d = max(1e-3, length(to));
    vec3 out_ = to / d * (sqrt(d * d + body.w * body.w) - d);
    p += out_;
    way = normalize(way + out_ * 0.35);
    vec2 on = vec2(dot(rows[0].xyz, way) * shape, dot(rows[1].xyz, way));
    float l = max(1e-3, length(on));
    form.xy = on / l;
    form.w = clamp(l, 0.35, 1.0);
    // a flank turns to the light and flashes
    float flash = pow(0.5 + 0.5 * sin(b * 3.0 - clock * 1.3 + h * 4.0 + seed.w * 1.7), 6.0);
    hue = mix(hueA, hueB, 0.12 + 0.88 * flash);
    float far = length(p - eye);
    a = exp(-far * 0.045) * smoothstep(0.4, 1.5, far);
    size *= 0.75 + 0.5 * seed.w;
  }
  vec4 h = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], h), dot(rows[1], h), dot(rows[2], h), dot(rows[3], h));
  gl_PointSize = kind.x > 0.5 && kind.x < 1.5 ? form.w * px * 0.0011 : clamp(size * 2.0 * px / max(0.05, gl_Position.w), 1.2, 150.0);
  // what would be smaller than a dot is a fainter dot instead
  if (kind.x < 0.5) a *= min(1.0, size * 2.0 * px / max(0.05, gl_Position.w) / 1.2);
  ink = vec4(hue, a);
}`;
const PAINT = `#version 300 es
precision highp float;
in vec4 ink;
flat in vec4 form;
uniform vec4 kind;
${AIR}
out vec4 o;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  q.y = -q.y;
  float a;
  if (form.z > 1.5) {
    q = vec2(dot(q, form.xy), dot(q, vec2(-form.y, form.x)));
    q.x /= form.w;
    float x = q.x, thick = x > -0.55 ? 0.27 * sqrt(max(0.0, 1.0 - x * x)) * (0.72 + 0.28 * x) + 0.03 : 0.05 + 0.5 * (-0.55 - x);
    a = smoothstep(thick, thick * 0.55, abs(q.y)) * step(abs(x), 1.0);
    if (x > 0.62 && length(q - vec2(0.72, 0.04)) < 0.07) a *= 0.3;
  } else {
    float d = dot(vec2(q.x * (1.0 + kind.w), q.y), vec2(q.x * (1.0 + kind.w), q.y));
    a = max(0.0, 1.0 - d);
    a *= a * (form.z > 0.5 ? 1.0 : 1.5 - 0.5 * a);
  }
  a *= ink.a * mix(1.0, 0.22, hush());
  if (a < 0.004) discard;
  o = vec4(ink.rgb * a, a * (1.0 - kind.z));
}`;

export function swarm(kit, most) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX, ['seed']),
    dice = random(4711);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: most * 4 }, dice), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const NOBODY = { body: [0, -999, 0, 0.01], along: [1, 0, 0, 0] };
  function draw(eye, light, n, values) {
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    kit.use(program, {
      ...light,
      ...NOBODY,
      ball: [0, 0, 0, 1],
      wind: [0, 0, 0, 1],
      px: gl.drawingBufferHeight / 2 / eye.high,
      shape: eye.across / eye.high,
      front: eye.front,
      ...values,
    });
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.POINTS, 0, Math.min(most, n));
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
  return {
    // what is in the air or in the water, in a box round the eye: `size`, `wind`, `box`, two hues, `add` 0 to 1, `tall` for sparks
    air: (eye, light, n, clock, { size, wind, box = 16, hues, add = 0.3, tall = 0 }) =>
      draw(eye, light, n, {
        clock,
        kind: [0, size, add, tall],
        wind: [...wind, box],
        hueA: hues[0],
        hueB: hues[1] ?? hues[0],
      }),
    stars: (eye, light, n, clock, much = 1) =>
      draw(eye, light, n, { clock, kind: [1, 1, 1, 0], hueA: [much, much, much], hueB: [much, much, much] }),
    herring: (eye, light, n, clock, { at, wide, size = 0.2, hues, body, along }) =>
      draw(eye, light, n, {
        clock,
        kind: [2, size, 0, 0],
        ball: [...at, wide],
        hueA: hues[0],
        hueB: hues[1],
        ...(body ? { body, along } : {}),
      }),
  };
}
