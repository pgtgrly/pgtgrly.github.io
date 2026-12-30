/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light on its way from the lens to the cloth, seen in the smoke. It is a pyramid with its point at the lens, and in every
// slice of it stands the whole picture, so the letters of the name go through the air above everybody's heads.
import { FILM, NOISE } from './glsl.js';

const VERTEX = `#version 300 es
precision highp float;
in vec3 at;
uniform vec4 rows[4];
out vec3 P;
void main() {
  P = at;
  vec4 w = vec4(at, 1.0);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
}`;
const fragment = (fine) => `#version 300 es
precision highp float;
uniform vec3 eye, lens; // the point of the pyramid
uniform vec4 cloth; // middle of the picture, and half its size
uniform sampler2D film;
uniform vec4 how; // how thick the smoke is, the time, how blurred, and how bright
uniform float bright;
in vec3 P;
out vec4 o;
${FILM}
${NOISE}
#define STEPS ${fine ? 14 : 6}
void main() {
  vec3 d = normalize(P - eye);
  // inside the four slanted walls: |x - x at this depth| < half the size at this depth
  float t0 = 0.05, t1 = 1e3;
  for (int i = 0; i < 4; i++) {
    float s = i < 2 ? 1.0 : -1.0;
    vec2 ax = i == 0 || i == 2 ? vec2(1, 0) : vec2(0, 1);
    float wide = dot(ax, cloth.zw), mid = dot(ax, cloth.xy) - dot(ax, lens.xy), L = lens.z;
    // s * (p - lens - mid * k) < wide * k, with k = (L - z) / L
    float a = s * (dot(ax, eye.xy) - dot(ax, lens.xy)), b = s * dot(ax, d.xy);
    float k0 = (L - eye.z) / L, k1 = -d.z / L, m = wide + s * mid;
    float A = m * k1 - b, B = a - m * k0;
    // it is inside where A * t > B
    if (A > 1e-6) t0 = max(t0, B / A); else if (A < -1e-6) t1 = min(t1, B / A); else if (B > 0.0) t1 = -1.0;
  }
  if (d.z < 0.0) t1 = min(t1, -eye.z / d.z);
  if (d.z > 0.0) t1 = min(t1, (lens.z - 0.2 - eye.z) / d.z);
  float l = t1 - t0;
  if (l <= 0.0) { o = vec4(0); return; }
  // a pattern of the screen instead of chance: it does not show as grain
  float jump = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))));
  vec3 c = vec3(0);
  ${fine ? '' : 'vec3 m = eye + d * (t0 + l * 0.6);\n  float smoke = mist(m.xy * 0.5 + vec2(how.y * 0.11, m.z * 0.16 - how.y * 0.07)) * 0.75 + mist(m.xy * 1.4 + vec2(how.y * 0.13, m.z * 0.1)) * 0.42;\n  smoke = smoke * smoke * 1.8 + 0.12;'}
  for (int i = 0; i < STEPS; i++) {
    float t = t0 + l * (float(i) + jump) / float(STEPS);
    vec3 p = eye + d * t;
    float k = (lens.z - p.z) / lens.z;
    vec2 q = ((p.xy - lens.xy) / k + lens.xy - cloth.xy) / cloth.zw;
    vec2 e = 1.0 - smoothstep(0.93, 1.0, abs(q));
    ${
      fine
        ? `float smoke = mist(p.xy * 0.5 + vec2(how.y * 0.11, p.z * 0.16 - how.y * 0.07)) * 0.75 + mist(q * 5.0 + vec2(how.y * 0.13, p.z * 0.1)) * 0.42;
    smoke = smoke * smoke * 1.8 + 0.12;`
        : ''
    }
    vec3 f = textureLod(film, q * 0.5 + 0.5, how.z).rgb;
    c += f * f * (smoke * e.x * e.y / (0.25 + k * k));
  }
  c *= how.x * how.w * min(l, 14.0) / float(STEPS);
  o = vec4(${fine ? 'c * bright' : 'film1(c * bright) * 0.9'}, 0.0);
}`;

export function beam(kit, r, fine) {
  const { gl } = kit,
    p = kit.program(fragment(fine), VERTEX, ['at']),
    [x, y, z] = r.lens,
    a = r.a,
    k = 0.012; // a little of the point is cut off
  const corner = (sx, sy, end) => {
    const px = sx * a,
      py = sy > 0 ? r.top : r.low;
    return end ? [x + (px - x) * k, y + (py - y) * k, z - z * k] : [px, py, 0.02];
  };
  const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; // prettier-ignore
  const at = [];
  for (let i = 0; i < 4; i++) {
    const [p0, p1] = [S[i], S[(i + 1) % 4]];
    const [A, B, C, D] = [corner(...p0, 0), corner(...p1, 0), corner(...p1, 1), corner(...p0, 1)];
    at.push(...A, ...B, ...C, ...A, ...C, ...D);
  }
  const [A, B, C, D] = S.map((q) => corner(...q, 0));
  at.push(...A, ...C, ...B, ...A, ...D, ...C);
  const vao = gl.createVertexArray(),
    points = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    // only its far walls are drawn, so each dot is worked out once
    draw(values) {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, fine ? gl.ONE : gl.ONE_MINUS_SRC_COLOR);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      kit.use(p, { lens: r.lens, cloth: [0, (r.low + r.top) / 2, r.a, (r.top - r.low) / 2], ...values });
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, at.length / 3);
      gl.bindVertexArray(null);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
    },
    putAway() {
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(points);
    },
  };
}
