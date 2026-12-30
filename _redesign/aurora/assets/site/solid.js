/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws the hard things of forms.js: enamel, tin, glass, stone. Lit by the lamps in the sky, with an edge of light, a shine,
// and what glows by itself.
import { level } from './stage/levels.js';
import { LIGHT } from './lamps.js';
import { SIZE } from './forms.js';

export const BONES = 34;
// A small card works out the soft light at the points of a net, a strong one in every dot
const FEW = level.now === 'full' ? '' : '#define FEW';
const VERTEX = `#version 300 es
${FEW}
precision highp float;
in vec3 at, normal;
in vec4 hue;
in float bone;
uniform vec4 rows[4];
uniform vec4 bones[${BONES * 3}];
out vec3 p, n;
out vec4 tint;
#ifdef FEW
${LIGHT}
out vec3 soft, edge;
#endif
void main() {
  int k = int(bone) * 3;
  float f = fract(bone); // something that bends lies between two bones
  vec4 a = bones[k], b = bones[k + 1], c = bones[k + 2];
  if (f > 0.001) {
    a = mix(a, bones[k + 3], f);
    b = mix(b, bones[k + 4], f);
    c = mix(c, bones[k + 5], f);
  }
  vec4 q = vec4(at, 1.0);
  p = vec3(dot(a, q), dot(b, q), dot(c, q));
  n = vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal));
  tint = hue;
#ifdef FEW
  soft = fall(p, normalize(n), 0.28);
  edge = behind(p, normalize(n), 2.6);
#endif
  gl_Position = vec4(dot(rows[0], vec4(p, 1.0)), dot(rows[1], vec4(p, 1.0)), dot(rows[2], vec4(p, 1.0)), dot(rows[3], vec4(p, 1.0)));
}`;
const PAINT = `#version 300 es
${FEW}
precision highp float;
uniform float exposure, glow; // glow: how strongly what shines by itself does so now
${LIGHT}
in vec3 p, n;
in vec4 tint;
#ifdef FEW
in vec3 soft, edge;
#endif
out vec4 o;
void main() {
  vec3 m = normalize(n), v = normalize(eye - p);
  if (tint.a < 0.0) {
    vec3 c = tint.rgb * -tint.a * glow * (0.75 + 0.4 * max(0.0, dot(m, v)));
    o = vec4(c / (1.0 + 0.4 * max(c.r, max(c.g, c.b))), 1.0);
    return;
  }
#ifndef FEW
  vec3 soft = fall(p, m, 0.28), edge = behind(p, m, 2.6);
#endif
  vec3 c = tint.rgb * soft;
  float slant = pow(1.0 - max(0.0, dot(m, v)), 3.0);
  vec3 r = reflect(-v, m), shine = night * (0.3 + 0.7 * r.y);
  for (int i = 0; i < ${2}; i++) {
    vec3 l = lampAt[i].xyz - p;
    float d = length(l);
    shine += lampHue[i] * pow(max(0.0, dot(r, l) / d), 18.0) * 1.6 / (1.0 + d * d / (lampAt[i].w * lampAt[i].w));
  }
  c += shine * tint.a * (0.35 + 0.9 * slant) + edge * (0.35 + tint.a);
  c *= exposure;
  o = vec4(c / (1.0 + 0.55 * max(c.r, max(c.g, c.b))), 1.0);
}`;

export function solids(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX, ['at', 'normal', 'hue', 'bone']);
  return {
    load({ data, index, count }) {
      const vao = gl.createVertexArray();
      const held = [gl.createBuffer(), gl.createBuffer()];
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, held[0]);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, held[1]);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      [3, 3, 4, 1].reduce((from, n, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, SIZE * 4, from * 4);
        return from + n;
      }, 0);
      gl.bindVertexArray(null);
      return { vao, count, held };
    },
    drop({ vao, held }) {
      gl.deleteVertexArray(vao);
      for (const b of held) gl.deleteBuffer(b);
    },
    draw(thing, bones, { exposure = 1, glow = 1 } = {}, light) {
      if (!thing) return; // not made yet
      kit.use(program, { ...light, bones, exposure, glow });
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(thing.vao);
      gl.drawElements(gl.TRIANGLES, thing.count, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    },
  };
}
