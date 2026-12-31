/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Snow, and the rock under it. It is white only as far as something shines on it. The wind has drawn ripples into it, and
// single grains flash when you go past.
import { AIR, LAMPS, LIGHT } from './lamps.js';
import { POINT } from './land.js';
import { drawSlices } from './slices.js';

const VERTEX = `#version 300 es
precision highp float;
in vec3 at, normal;
in vec2 kind;
uniform vec4 rows[4];
uniform vec3 move;
${LIGHT}
out vec3 p, lit, hue;
out vec4 lean; // from where most of the light comes, over the snow, and how far away this is
out vec2 how;
void main() {
  p = at + move;
  lit = fall(p, normal, 0.06) * kind.x;
  vec3 sum = vec3(0.0), way = vec3(0.0);
  for (int i = 0; i < ${LAMPS}; i++) {
    vec3 l = lampAt[i].xyz - p;
    float d = length(l);
    vec3 c = lampHue[i] / (1.0 + d * d / (lampAt[i].w * lampAt[i].w));
    sum += c;
    way += l / d * (c.r + c.g + c.b);
  }
  hue = sum;
  way = normalize(way + vec3(0.0, 0.001, 0.0));
  lean = vec4(way.xz, way.y, distance(p, eye));
  how = vec2(kind.y, 1.0 - max(0.0, dot(normal, normalize(eye - p))));
  gl_Position = vec4(dot(rows[0], vec4(p, 1.0)), dot(rows[1], vec4(p, 1.0)), dot(rows[2], vec4(p, 1.0)), dot(rows[3], vec4(p, 1.0)));
}`;
const PAINT = `#version 300 es
precision highp float;
uniform sampler2D grain;
uniform float exposure, coarse; // coarse: how large the ripples are. Mountains have large ones
uniform vec3 eyes;
${AIR}
in vec3 p, lit, hue;
in vec4 lean;
in vec2 how;
out vec4 o;
void main() {
  vec2 at = p.xz * coarse;
  float near = exp(-lean.w * 0.035 / coarse * 0.22);
  vec2 off = lean.xy * 0.012;
  vec4 a = texture(grain, at * 0.21), b = texture(grain, at * 0.21 + off);
  vec4 f = texture(grain, at * 1.35);
  float ripple = (a.a - b.a) * 1.5 + (a.r - b.r) * 1.1;
  float bare = smoothstep(0.35, 0.75, how.x + (a.r - 0.5) * 0.9);
  vec3 white = vec3(0.80, 0.87, 0.97) * (0.9 + 0.16 * f.r);
  vec3 c = white * (lit + hue * ripple * (0.6 + 1.3 * near) * (0.35 + 0.65 * how.y));
  c = mix(c, vec3(0.10, 0.11, 0.15) * lit * (0.6 + 0.9 * a.a), bare);
  c += hue * pow(how.y, 4.0) * 0.16 * (1.0 - bare);
  float flash = smoothstep(0.80, 0.98, texture(grain, at * 1.9 + eyes.xz * 0.045).g * f.g * 1.7) * near * (1.0 - bare);
  c += (hue * 2.2 + 0.05) * flash;
  c *= exposure;
  c = c / (1.0 + 0.5 * max(c.r, max(c.g, c.b)));
  o = vec4(air(c, lean.w), 1.0);
}`;

export function snow(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX, ['at', 'normal', 'kind']);
  let rows;
  return {
    load({ data, index, parts }) {
      const vao = gl.createVertexArray(),
        a = gl.createBuffer(),
        b = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, a);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      [3, 3, 2].reduce((from, n, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, POINT * 4, from * 4);
        return from + n;
      }, 0);
      gl.bindVertexArray(null);
      return { vao, parts };
    },
    begin(light, grain, { exposure = 1 } = {}) {
      rows = light.rows;
      kit.use(program, { ...light, eyes: light.eye, grain, exposure, move: [0, 0, 0], coarse: 1 });
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
    },
    draw(piece, move = null, coarse = 1) {
      if (move) {
        gl.uniform3fv(program.where.move.at, move);
        gl.uniform1f(program.where.coarse.at, coarse);
      }
      gl.bindVertexArray(piece.vao);
      drawSlices(gl, piece.parts, rows, move);
      gl.bindVertexArray(null);
    },
  };
}
