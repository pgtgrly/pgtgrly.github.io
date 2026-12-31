/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The northern lights: one cloth, high up, whose lower hem goes through all of it. Straight rays stand on the hem. Where a
// fold is seen along its edge the light of many rays lies on top of each other, and so it is brightest there, as it is in
// the sky. The hem can hang in wide folds, run along both sides of an alley, or go through the letters of a name.
import { AIR } from './lamps.js';
import { hem } from './letters.js';

export const HIGH = 90, // over the snow
  TAPS = 8;
const TALL = 120, // the longest ray
  FAR = 560; // nothing hangs further away

const PLACE = (n) => `
uniform highp sampler2D written;  // the hem as letters: place, how bright; how tall, how far across the window
uniform vec4 state;   // letters, alley, how tall, how much light
uniform vec4 span;    // where the folds hang: x, z, how wide, how deep
uniform vec4 alley;   // where the alley begins: x, z, how wide, how long
uniform vec4 front;   // how far it is torn open, how soft its front is, from the left or the right, how far one is into the alley
uniform vec4 race;    // two bright places that run along, and how bright they are
uniform vec4 taps[${TAPS}]; // where on the hem, seconds since, how strong, on or off
uniform float clock, high;
uniform vec4 rows[4];
vec4 look(float s, int row) {
  float f = clamp(s, 0.0, 1.0) * ${n - 1}.0;
  int i = min(int(f), ${n - 2});
  return mix(texelFetch(written, ivec2(i, row), 0), texelFetch(written, ivec2(i + 1, row), 0), f - float(i));
}
vec3 place(float s) {
  float a = s * 6.2832, t = clock;
  vec3 p = vec3((s - 0.5) * span.z, 0.0, 0.0);
  p.x += span.z * (0.05 * sin(a * 5.0 + t * 0.13) + 0.022 * sin(a * 12.0 - t * 0.21));
  p.z = span.w * (0.5 * sin(a * 1.3 + t * 0.05) + 0.3 * sin(a * 3.1 - t * 0.09 + 1.0) + 0.17 * sin(a * 7.3 + t * 0.16) + 0.06 * sin(a * 19.0 - t * 0.3));
  p += vec3(span.x, high, span.y);
  if (state.y > 0.001) {
    float side = s < 0.5 ? -1.0 : 1.0, q = 1.0 - abs(s - 0.5) * 2.0; // 0 at the mouth, 1 at the far end
    float wide = alley.z * (1.0 - pow(q, 7.0)) * (1.0 + 0.35 * sin(q * 14.0 + side + front.w) + 0.16 * sin(q * 37.0 + front.w * 2.3 + side * 2.0));
    vec3 h = vec3(alley.x + side * wide, high, alley.y - q * alley.w);
    h.x += alley.z * 0.8 * sin(q * 5.0 + t * 0.07);
    p = mix(p, h, state.y);
  }
  if (state.x > 0.001) {
    vec4 l = look(s, 0);
    l.xz += vec2(sin(a * 31.0 + t * 0.9), cos(a * 23.0 - t * 0.7)) * high * 0.0035;
    p = mix(p, l.xyz, state.x);
  }
  for (int i = 0; i < ${TAPS}; i++) {
    float d = (s - taps[i].x) * 34.0;
    p.z += taps[i].w * high * 0.09 * exp(-d * d - taps[i].y * 1.1) * sin(taps[i].y * 5.0 - abs(d) * 2.0);
  }
  return p;
}
// how brightly it burns at this place, how tall it stands, and how much the front has just passed
vec3 burn(float s) {
  vec4 l = look(s, 0), m = look(s, 1);
  float across = mix(s, m.y, max(state.x, state.y > 0.5 ? 0.0 : state.x));
  if (front.z < 0.0) across = 1.0 - across;
  float open = smoothstep(0.0, front.y, front.x - across);
  float fresh = open * (1.0 - smoothstep(front.y, front.y + 0.45, front.x - across));
  float bright = mix(1.0, l.w, state.x) * open;
  float r1 = (s - race.x) * 9.0, r2 = (s - race.y) * 14.0;
  bright *= 1.0 + race.z * exp(-r1 * r1) + race.w * exp(-r2 * r2) + 0.6 * fresh;
  float tall = mix(1.0, m.x, state.x) * (0.25 + 0.75 * open + 0.5 * fresh);
  for (int i = 0; i < ${TAPS}; i++) {
    float d = (s - taps[i].x) * mix(160.0, 420.0, state.x);
    float w = taps[i].w * exp(-d * d) * smoothstep(0.0, 0.07, taps[i].y);
    tall += w * (0.9 + 1.4 * exp(-taps[i].y * 1.6));
    bright += w * open * (0.9 + 3.0 * exp(-taps[i].y * 2.2));
  }
  return vec3(bright * state.w, tall * state.z, fresh);
}
vec4 seen(vec3 p) {
  vec4 q = vec4(p, 1.0);
  return vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}`;

const SHEET = (n) => `#version 300 es
precision highp float;
in vec2 at; // along the hem and up
uniform vec3 eye;
${PLACE(n)}
out vec4 how; // along, how high in rays, how bright, how much fold
void main() {
  vec3 p = place(at.x), q = place(at.x + ${(1.4 / n).toFixed(5)}), b = burn(at.x);
  vec2 along = normalize(q.xz - p.xz + 1e-5), to = normalize(eye.xz - p.xz);
  b.x *= mix(1.0, 0.12 + 0.88 * smoothstep(3.0, 15.0, length(eye.xz - p.xz)), state.y); // right before the eye it is only fog
  p += vec3(0.03, 1.0, 0.05) * at.y * ${TALL}.0 * b.y;
  how = vec4(at.x, at.y, b.x, along.x * to.y - along.y * to.x);
  gl_Position = seen(p);
}`;
const RAYS = `#version 300 es
precision highp float;
uniform sampler2D grain;
uniform highp float clock;
${AIR}
uniform vec4 weave;  // how fine the rays are, how unequal, how thin the hem is, how little folds shine
uniform vec3 low, mid, other, top; // from the hem up. Some folds have another colour in the middle
in highp vec4 how;
out vec4 o;
void main() {
  float y = how.y;
  vec2 a = vec2(how.x * weave.x + clock * 0.006, 0.12 + clock * 0.013),
       b = vec2(how.x * weave.x * 0.29 - clock * 0.009, 0.61 + clock * 0.007);
  float fine = texture(grain, a).b, wide = texture(grain, b).b;
  float ray = mix(1.0, fine * (0.35 + 1.3 * wide) * 1.7, weave.y);
  float reach = 0.3 + 0.7 * smoothstep(0.1, 0.9, 0.6 * wide + 0.4 * fine); // no two rays end at the same height
  float h = y / reach;
  float fold = 1.0 / (abs(how.w) + weave.w);
  vec3 c = low * exp(-h * h / (weave.z * weave.z)) * 1.25
         + mix(mid, other, smoothstep(0.47, 0.6, texture(grain, vec2(how.x * weave.x * 0.11 + 0.3, 0.27)).b)) * smoothstep(0.0, weave.z * 2.2, h) * exp(-h * 4.6)
         + top * smoothstep(0.12, 0.5, h) * exp(-h * h * 2.6) * 0.42;
  c *= smoothstep(0.0, 0.004, y) * (1.0 - smoothstep(0.72, 1.0, h)) * ray * fold * how.z * (1.0 - 0.8 * hush());
  o = vec4(c * 1.25 / (1.0 + 1.1 * max(c.r, max(c.g, c.b))), 1.0); // where it burns it keeps its colour
}`;

const EDGE = (n) => `#version 300 es
precision highp float;
in vec2 at; // along the hem, and which side of it
uniform vec4 pen; // half its width in parts of the window's height, width over height, how strong, how much of the letters only
${PLACE(n)}
out vec4 how;
void main() {
  vec4 p = seen(place(at.x)), q = seen(place(at.x + ${(1.2 / n).toFixed(5)}));
  vec2 a = p.xy / max(0.01, p.w), b = q.xy / max(0.01, q.w), d = (b - a) * vec2(pen.y, 1.0);
  d = dot(d, d) > 1e-9 ? normalize(d) : vec2(1.0, 0.0);
  vec3 burning = burn(at.x);
  vec2 off = vec2(-d.y, d.x) * at.y * pen.x * 2.0 * (1.0 + burning.z * 0.2);
  how = vec4(at.y, -off.y / (pen.x * 2.0), burning.x * pen.z, burning.z);
  gl_Position = vec4((a + off / vec2(pen.y, 1.0)) * p.w, p.zw);
  if (p.w < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const LINE = `#version 300 es
precision highp float;
${AIR}
uniform vec3 low, mid;
in highp vec4 how;
out vec4 o;
void main() {
  float q = how.x * how.x;
  float core = exp(-q * 70.0), glow = exp(-q * 7.0) * 0.34 * (1.0 - q);
  vec3 side = mix(mid, low, smoothstep(-0.25, 0.3, how.y));
  vec3 c = (mix(side, vec3(1.0), 0.72 + 0.2 * how.w) * core * 1.3 + side * glow) * how.z * (1.0 - 0.85 * hush());
  o = vec4(c / (1.0 + 0.25 * max(c.r, max(c.g, c.b))), 1.0);
}`;

export function curtain(kit, places) {
  const { gl } = kit,
    sheet = kit.program(RAYS, SHEET(places)),
    edge = kit.program(LINE, EDGE(places));
  const mesh = (low, high) => {
    const vao = gl.createVertexArray(),
      data = new Float32Array(places * 4);
    for (let i = 0; i < places; i++) data.set([i / (places - 1), low, i / (places - 1), high], i * 4);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    return vao;
  };
  const up = mesh(0, 1),
    line = mesh(-1, 1);
  // two names at most: the one at the beginning and the one at the end
  const names = [0, 1].map(() => {
    const t = kit.texture(false, gl.NEAREST);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA32F,
      places,
      2,
      0,
      gl.RGBA,
      gl.FLOAT,
      new Float32Array(places * 8),
    );
    return t;
  });
  return {
    places,
    // `eye` is where it is read from. Each place of the hem goes up its ray until it is as high as the lights hang
    write(which, rows, eye, W, height, tall = [1, 0.5]) {
      const line = hem(rows, places),
        data = new Float32Array(places * 8);
      const left = Math.min(...line.map((p) => p[0])),
        wide = Math.max(...line.map((p) => p[0])) - left;
      line.forEach(([x, y, bright, row], i) => {
        const r = eye.ray(x, y),
          k = Math.min(FAR, (height - eye.at[1]) / Math.max(0.02, r[1]));
        data.set([eye.at[0] + k * r[0], eye.at[1] + k * r[1], eye.at[2] + k * r[2], bright], i * 4);
        data.set([tall[row] ?? 1, (x - left) / wide, 0, 0], (places + i) * 4);
      });
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, names[which]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, places, 2, 0, gl.RGBA, gl.FLOAT, data);
    },
    // `now`: { name, letters, alley, tall, light, span, hall, front, race, taps, clock, high, weave, hues, pen }
    draw(eye, now, grain, { line: thin = true } = {}) {
      if (now.state[3] <= 0.003) return;
      const values = { ...now, written: names[now.name], rows: eye.rows4, eye: eye.at, grain };
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); // it adds up and never quite burns out
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      kit.use(sheet, values);
      gl.bindVertexArray(up);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, places * 2);
      if (thin && now.pen[2] > 0.01) {
        kit.use(edge, values);
        gl.bindVertexArray(line);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, places * 2);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
    },
  };
}
