/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two large surfaces with a life of their own: the skin of the whale, with its furrows and scars, and old ice, which is
// clear and dark inside, cracked, and lit up from behind. Both are nets of points with a place on themselves (u, v), and
// both can bend along a chain of bones.
import { level } from './stage/levels.js';
import { AIR, LAMPS, LIGHT } from './lamps.js';
import { drawSlices, slices } from './slices.js';

export const CHAIN = 14;
export const SKIN = 0,
  ICE = 1;
const VERTEX = `#version 300 es
precision highp float;
in vec3 at, normal;
in vec4 kind; // u, v, bone, how much of the pale side or of the snow
uniform vec4 rows[4];
uniform vec4 bones[${CHAIN * 3}];
${LIGHT}
out vec3 p, n, lit, edge;
out vec3 on;
void main() {
  int k = min(int(kind.z), ${CHAIN - 2}) * 3;
  float f = kind.z - float(k / 3);
  vec4 a = mix(bones[k], bones[k + 3], f), b = mix(bones[k + 1], bones[k + 4], f), c = mix(bones[k + 2], bones[k + 5], f);
  vec4 q = vec4(at, 1.0);
  p = vec3(dot(a, q), dot(b, q), dot(c, q));
  n = normalize(vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal)));
  lit = fall(p, n, 0.35);
  edge = behind(p, n, 2.0);
  on = vec3(kind.xy, kind.w);
  q = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}`;
// each of the two has a program of its own, so that no dot is worked out for both
const PAINT = (material) => `#version 300 es
precision highp float;
${level.now === 'full' ? '#define MUCH' : ''}
uniform sampler2D grain;
uniform float exposure, clock;
uniform vec4 lampAt[${LAMPS}];
uniform vec3 lampHue[${LAMPS}];
uniform vec3 eye;
${AIR}
in vec3 p, n, lit, edge;
in vec3 on;
out vec4 o;
void main() {
  vec3 v = normalize(eye - p), m = normalize(n), c;
  vec3 hue = lampHue[1] + lampHue[2] + lampHue[3];
  ${
    material === SKIN
      ? `
    vec4 a = texture(grain, on.xy * vec2(3.0, 2.0)), b = texture(grain, on.xy * vec2(11.0, 6.0) + 0.3);
    float pale = smoothstep(0.35, 0.75, on.z + (a.r - 0.5) * 0.7);
    // the furrows run from the chin to the belly
    float where = smoothstep(0.42, 0.62, on.z) * smoothstep(0.62, 0.5, on.x);
    float g = abs(fract(on.y * 64.0 + 0.12 * a.r) - 0.5) * 2.0;
    float furrow = mix(1.0, 0.34 + 0.8 * smoothstep(0.12, 0.62, g), where);
    vec3 base = mix(vec3(0.075, 0.105, 0.15), vec3(0.46, 0.54, 0.60), pale * 0.8) * (0.72 + 0.55 * b.r);
    float scar = smoothstep(0.80, 0.93, texture(grain, on.xy * vec2(1.3, 7.0)).a);
    base += scar * 0.10;
    c = base * lit * (0.55 + 0.45 * smoothstep(-0.6, 0.7, m.y)) * furrow;
    // light that came through the waves runs over the back
    if (p.y < 0.3) {
      float net = pow(texture(grain, p.xz * 0.075 + vec2(clock * 0.02, clock * 0.013)).a, 5.0) * 2.4;
      c += hue * net * max(0.0, m.y) * 0.30;
    }
    c += edge * (0.55 + 0.3 * b.r) * furrow;
    // out of the water it runs down her in white strings
    if (p.y > 0.0) {
      float runs = texture(grain, vec2(p.x * 0.55 + 0.02 * sin(p.y * 2.0), p.y * 0.03 + clock * 0.21)).a * (0.4 + texture(grain, vec2(p.x * 0.13, p.y * 0.02 + clock * 0.1)).r);
#ifdef MUCH
      runs *= 1.0 - 0.6 * smoothstep(0.7, 0.4, texture(grain, vec2(p.x * 0.05 + 0.4, clock * 0.02)).r);
#endif
      c += lit * smoothstep(0.42, 0.9, runs) * 0.6 * smoothstep(0.0, 1.5, p.y);
    }
  `
      : `
    vec4 a = texture(grain, on.xy * 0.16), b = texture(grain, on.yx * 0.43 + a.r * 0.08);
    vec2 slip = (m.xy - v.xy) * 0.05;
    vec4 inside = texture(grain, on.xy * 0.16 + slip + 0.4);
    float snow = smoothstep(0.35, 0.8, on.z + (a.r - 0.5) * 0.6);
    float crack = smoothstep(0.80, 0.97, b.a) * 0.8 + smoothstep(0.83, 0.99, inside.a) * 0.5;
    vec3 body = vec3(0.045, 0.16, 0.25) * (0.35 + 1.0 * inside.r) * (lit + 0.10) * 2.1;
    // the lights stand behind it, and come through where it is clear
    float ray = texture(grain, vec2(p.x * 0.021 + slip.x + clock * 0.004, 0.31)).b;
    body += hue * mix(vec3(0.10, 0.34, 0.42), vec3(0.4, 0.3, 0.36), smoothstep(0.55, 0.8, ray)) * pow(inside.r, 2.0) * (0.3 + 1.5 * ray * ray);
    body += (lit * 0.6 + hue * 0.12) * crack * 0.42;
#ifdef MUCH
    float bubble = smoothstep(0.9, 1.0, texture(grain, on.xy * 0.9).g);
    body += lit * bubble * 0.3;
#endif
    c = mix(body, vec3(0.78, 0.87, 0.98) * lit * (0.86 + 0.2 * a.a), snow) + edge * 0.9;
  `
  }
  vec3 h = normalize(v + normalize(lampAt[0].xyz - p));
  c += lampHue[2] * pow(max(0.0, dot(m, h)), 40.0) * 0.5;
  c *= exposure;
  c = c / (1.0 + 0.5 * max(c.r, max(c.g, c.b)));
  o = vec4(air(c, distance(p, eye)), 1.0);
}`;

export function hides(kit) {
  const { gl } = kit,
    programs = [SKIN, ICE].map((material) => kit.program(PAINT(material), VERTEX, ['at', 'normal', 'kind']));
  const still = new Float32Array(CHAIN * 12);
  for (let i = 0; i < CHAIN; i++) still.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], i * 12);
  return {
    still,
    // a list of nets: { nu, nv, f(u, v) → [place, u and v, bone, pale] }. Which way it looks is worked out from the net
    *load(nets) {
      const data = [],
        index = [],
        parts = [];
      let first = 0;
      for (const { nu, nv, f, flip = 1 } of nets) {
        const at = [];
        for (let j = 0; j <= nv; j++) {
          for (let i = 0; i <= nu; i++) at.push(f(i / nu, j / nv));
          if (j % 12 === 11) yield;
        }
        const P = (i, j) => at[Math.min(nv, Math.max(0, j)) * (nu + 1) + Math.min(nu, Math.max(0, i))][0];
        for (let j = 0; j <= nv; j++)
          for (let i = 0; i <= nu; i++) {
            const [p, uv, bone, pale] = at[j * (nu + 1) + i];
            const [a, b, c, d] = [P(i + 1, j), P(i - 1, j), P(i, j + 1), P(i, j - 1)];
            const x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
              y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
            const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
              l = (Math.hypot(...n) || 1) * flip;
            data.push(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, uv[0], uv[1], bone, pale);
          }
        const cut = slices(nu + 1, nv + 1, P, { from: first, before: index.length });
        for (const i of cut.index) index.push(i);
        parts.push(...cut.parts);
        first += (nu + 1) * (nv + 1);
        yield;
      }
      const vao = gl.createVertexArray();
      const held = [gl.createBuffer(), gl.createBuffer()];
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, held[0]);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, held[1]);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(index), gl.STATIC_DRAW);
      [3, 3, 4].reduce((from, n, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, from * 4);
        return from + n;
      }, 0);
      gl.bindVertexArray(null);
      return { vao, count: index.length, parts, held };
    },
    drop({ vao, held }) {
      gl.deleteVertexArray(vao);
      for (const b of held) gl.deleteBuffer(b);
    },
    draw(piece, bones, { material = SKIN, exposure = 1, clock = 0 }, light, grain) {
      if (!piece) return; // not made yet
      kit.use(programs[material], { ...light, bones: bones ?? still, exposure, clock, grain });
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(piece.vao);
      if (bones) gl.drawElements(gl.TRIANGLES, piece.count, gl.UNSIGNED_INT, 0);
      else drawSlices(gl, piece.parts, light.rows);
      gl.bindVertexArray(null);
    },
  };
}
