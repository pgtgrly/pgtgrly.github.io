/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Steam, smoke, dust and sparks: soft round things that always face you, all of them in one draw. Steam is lit by whatever is
// played, like everything else, and by the second lamp from inside.
import { LAMP, NOISE, give } from './glsl.js';

const vertex = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location = 0) in vec2 at;
layout(location = 1) in vec4 where; // place and size
layout(location = 2) in vec4 what; // colour and how thick
layout(location = 3) in vec4 more; // turn, seed, how much it glows by itself, how hard its edge is
uniform vec4 rows[4];
uniform vec3 eye, right, up;
${LAMP}
out vec2 q;
out vec4 tone;
out vec3 more1, side;
void main() {
  float c = cos(more.x), s = sin(more.x);
  q = at;
  vec3 P = where.xyz + (right * at.x + up * at.y) * where.w;
  vec3 V = normalize(eye - where.xyz);
  // the side towards the lamp is the bright one
  vec2 near = clamp(onLamp(where.xyz), -0.8, 0.8);
  vec3 L = lampC + lampU * near.x + lampV * near.y - where.xyz;
  float dd = dot(L, L);
  L *= inversesqrt(dd + 1e-3);
  float out1 = -dot(L, lampN);
  out1 = max(out1, -out1 * lampK.y);
  float area = 4.0 * length(lampU) * length(lampV);
  vec3 light = played(near * 0.5 + 0.5, lampK.z + 3.0) * (out1 * lampK.x * area / (area + lampK.w * dd));
  vec3 S = spot.xyz - where.xyz;
  float ds = dot(S, S), e = max(0.0, 1.0 - ds / (spot.w * spot.w));
  light += spotK.rgb * spotK.w * e * e / (0.5 + 6.0 * ds / (spot.w * spot.w));
  light += above * 0.8;
  light /= 1.0 + 0.34 * max(light.r, max(light.g, light.b)); // white, but never a hole in the picture
  tone = vec4(what.rgb * mix(light, vec3(1.0), more.z), what.a);
  vec2 l2 = vec2(dot(L, right), dot(L, up));
  side = vec3(l2, 0.5 + 0.5 * dot(L, V));
  more1 = vec3(more.y, c, s);
  // what comes too close fades away
  float far1 = dot(P - eye, cross(up, right));
  tone.a *= smoothstep(0.12, 0.9, abs(far1));
  q *= 1.0;
  vec4 w = vec4(P, 1.0);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
  tone.rgb *= 1.0;
  if (more.w > 0.5) more1.x = -1.0;
}`;
const fragment = (fine) => `#version 300 es
precision highp float;
in vec2 q;
in vec4 tone;
in vec3 more1, side;
out vec4 o;
${give(fine)}
${NOISE}
void main() {
  float r = dot(q, q);
  if (r > 1.0) discard;
  if (more1.x < 0.0) { float a = (1.0 - r) * tone.a; o = give(tone.rgb, 1.0) * a; return; }
  vec2 p = vec2(q.x * more1.y - q.y * more1.z, q.x * more1.z + q.y * more1.y);
  float n = mist(p * 2.3 + more1.x * 17.0) * 0.6 + mist(p * 5.2 + more1.x * 31.0) * 0.3${fine ? ' + mist(p * 11.0 + more1.x * 7.0) * 0.16' : ' + 0.08'};
  float a = smoothstep(0.0, 0.75, (1.0 - r) * (0.35 + n * 1.25) - 0.16);
  // round, with one bright side, and thin where the light comes through
  float lit = 0.62 + 0.5 * dot(q, side.xy) + (n - 0.5) * 0.7 + (1.0 - side.z) * 0.35 * r;
  a *= tone.a;
  o = give(tone.rgb * max(0.12, lit), a);
}`;

export function puffs(kit, most, fine) {
  const { gl } = kit,
    p = kit.program(fragment(fine), vertex, ['at', 'where', 'what', 'more']),
    inner = fine ? kit.program(fragment(false), vertex, ['at', 'where', 'what', 'more']) : p, // for the picture on the cloth
    data = new Float32Array(most * 12),
    vao = gl.createVertexArray(),
    quad = gl.createBuffer(),
    many = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, many);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 1; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  const list = [];
  const own = {
    // [x, y, z], size, colour, how thick; turn, seed, glow, spark
    put(at, size, colour, thick, turn = 0, seed = 0, glow = 0, spark = 0) {
      if (thick > 0.004 && list.length < most * 3)
        list.push([at, size, colour, thick, turn, seed, glow, spark]);
    },
    draw(cam, values, into) {
      if (!list.length) return;
      const away = ([q]) =>
        (q[0] - cam.eye[0]) * cam.z[0] + (q[1] - cam.eye[1]) * cam.z[1] + (q[2] - cam.eye[2]) * cam.z[2];
      const seen = list.map((q) => [away(q), q]).filter(([d]) => d < -0.05).sort((a, b) => a[0] - b[0]).slice(-most); // prettier-ignore
      seen.forEach(([, [at, size, colour, thick, turn, seed, glow, spark]], i) =>
        data.set([...at, size, ...colour, thick, turn, seed, glow, spark], i * 12),
      );
      list.length = 0;
      if (!seen.length) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, many);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, seen.length * 12);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(into ? inner : p, { ...values, right: cam.x, up: cam.y });
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, seen.length);
      gl.bindVertexArray(null);
      gl.depthMask(true);
    },
    putAway() {
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(quad);
      gl.deleteBuffer(many);
    },
  };
  return own;
}
