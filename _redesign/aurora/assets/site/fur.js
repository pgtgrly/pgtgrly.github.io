/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A coat: the same skin drawn several times, each time a little further out and with more holes, until only the tips are left.
// The hairs lie along the comb of the body, and they hang on to the light that comes from behind them.
import { level } from './stage/levels.js';
import { LIGHT } from './lamps.js';
import { random } from './paintbox.js';

export const BONES = 34;
const PLACES = ['at', 'normal', 'comb', 'bone', 'pull', 'kind'],
  PARTS = [3, 3, 4, 4, 4, 2];
const SIDE = 128, // dots of the picture of the hairs
  HAIRS = 620;

const VERTEX = `#version 300 es
precision highp float;
in vec3 at, normal;
in vec4 comb, bone, pull;
in vec2 kind;
uniform vec4 rows[4];
uniform vec4 bones[${BONES * 3}];
uniform float shells, size;
uniform vec3 wind;
${LIGHT}
out vec3 lit, edge;
out vec4 uv;
out vec3 how; // which shell, tone, how much of the side picture
vec3 carried(vec4 p) {
  vec3 q = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    int k = int(bone[i]) * 3;
    q += pull[i] * vec3(dot(bones[k], p), dot(bones[k + 1], p), dot(bones[k + 2], p));
  }
  return q;
}
void main() {
  float h = float(gl_InstanceID) / max(1.0, shells - 1.0);
  vec3 n = normalize(carried(vec4(normal, 0.0)));
  vec3 lie = carried(vec4(comb.xyz, 0.0)) / size;
  vec3 out_ = normalize(n + (lie + wind) * (0.35 + h));
  vec3 p = carried(vec4(at, 1.0)) + out_ * comb.w * h * size;
  vec3 m = normalize(mix(n, out_, 0.45 * h));
  float open = mix(0.42, 1.0, kind.x);
  lit = fall(p, m, 0.45) * open;
  edge = behind(p, m, 1.6) * open;
  uv = vec4(at.xy * 3.1 + at.z * vec2(0.7, 0.4), at.zy * 3.1 + at.x * vec2(0.5, 0.2)) - h * comb.w * vec4(comb.xy, comb.zy) * 2.2;
  how = vec3(h, kind.y, smoothstep(0.55, 0.8, abs(normal.z)));
  gl_Position = vec4(dot(rows[0], vec4(p, 1.0)), dot(rows[1], vec4(p, 1.0)), dot(rows[2], vec4(p, 1.0)), dot(rows[3], vec4(p, 1.0)));
}`;

const PAINT = `#version 300 es
precision mediump float;
uniform sampler2D hairs;
uniform float exposure;
in vec3 lit, edge;
in vec4 uv;
in vec3 how;
out vec4 o;
void main() {
  vec2 hair = mix(texture(hairs, uv.zw).rg, texture(hairs, uv.xy).rg, how.z);
  float h = how.x;
  float a = h < 0.01 ? 1.0 : smoothstep(h - 0.16, h + 0.2, hair.r * 1.12);
  vec3 coat = mix(vec3(0.92, 0.94, 0.98), vec3(0.02, 0.025, 0.05), how.y);
  float deep = mix(0.55, 1.12, h) * (0.8 + 0.36 * hair.g);
  vec3 c = coat * lit * deep + edge * (0.35 + 1.5 * h) * mix(vec3(1.0), coat, 0.3);
  c *= exposure;
  c = c / (1.0 + 0.55 * max(c.r, max(c.g, c.b)));
  o = vec4(c, 1.0) * a;
}`;

// strands as soft dots of different heights, and tufts that a few of them make together
function picture(kit) {
  const { gl } = kit,
    dice = random(77),
    tall = new Float32Array(SIDE * SIDE),
    tufts = new Float32Array(SIDE * SIDE);
  const dab = (into, x, y, r, v) => {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        const d = Math.hypot(i - x, j - y) / r;
        if (d >= 1) continue;
        const k = ((j + SIDE) % SIDE) * SIDE + ((i + SIDE) % SIDE);
        into[k] = Math.max(into[k], v * (1 - d * d));
      }
  };
  for (let i = 0; i < 90; i++) dab(tufts, dice() * SIDE, dice() * SIDE, 9 + dice() * 8, 0.55 + 0.45 * dice());
  for (let i = 0; i < HAIRS; i++)
    dab(tall, dice() * SIDE, dice() * SIDE, 2.4 + dice() * 1.8, 0.5 + 0.5 * dice());
  const out = new Uint8Array(SIDE * SIDE * 4);
  for (let i = 0; i < tall.length; i++) {
    out[i * 4] = 255 * Math.min(1, tall[i] * (0.45 + 0.65 * tufts[i]));
    out[i * 4 + 1] = 255 * tufts[i];
    out[i * 4 + 3] = 255;
  }
  const t = kit.texture(true, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    level.now === 'full' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
  );
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SIDE, SIDE, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

export function furrier(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX, PLACES),
    hairs = picture(kit);
  return {
    // hands the finished skin of a body to the card
    coat(body) {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, body.data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, body.index, gl.STATIC_DRAW);
      let from = 0;
      PARTS.forEach((n, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, body.stride * 4, from * 4);
        from += n;
      });
      gl.bindVertexArray(null);
      return { vao, count: body.count };
    },
    draw(coat, bones, { shells, size = 1, wind = [0, 0, 0], exposure = 1 }, light) {
      kit.use(program, { ...light, bones, shells, size, wind, exposure, hairs });
      gl.bindVertexArray(coat.vao);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.drawElementsInstanced(gl.TRIANGLES, coat.count, gl.UNSIGNED_SHORT, 0, 1);
      // the first one is solid; the others are see-through and leave no trace in the depth
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.drawElementsInstanced(gl.TRIANGLES, coat.count, gl.UNSIGNED_SHORT, 0, shells);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(null);
    },
  };
}
