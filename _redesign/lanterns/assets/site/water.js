/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lake. At the full level the world is painted a second time, seen from under the water, and laid on the waves. At the
// light one that world stands upside down in the same picture already, and the water is a dark, moving skin over it.
import { FRAG, SKY, VERT, out } from './glsl.js';

export const RINGS = 5;
const FLAT = `${VERT}
in vec2 at;
out vec3 p;
void main() {
  // finer near the eye, out to behind the shore
  p = vec3(eye.x * 0.0 + at.x * 620.0, 0.0, at.y * 620.0 - 60.0);
  gl_Position = seen(p);
}`;
const FACE = (fine) => `${FRAG}
in vec3 p;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile, lake;
uniform vec2 size;
uniform float time, calm, dayl;
uniform vec4 ring[${RINGS}]; // a circle that runs over the water: where, how old, how strong
${SKY}
${out(fine)}
void main() {
  vec3 d = eye - p;
  float away = length(d);
  d /= away;
  vec2 q = p.xz;
  vec4 a = texture(tile, q * vec2(0.021, 0.034) + vec2(time * 0.0045, time * 0.0030)),
       b = texture(tile, q * vec2(0.13, 0.19) + vec2(-time * 0.012, time * 0.016));
  float wind = 0.35 + 0.95 * smoothstep(0.38, 0.66, texture(tile, q * 0.0035 + time * 0.0008).x);
  float near = 1.0 / (1.0 + away * 0.018);
  vec2 s = ((a.xy - 0.5) * 0.55 + (b.yx - 0.5) * 0.75 * near) * wind * calm;
  ${fine ? 's += (texture(tile, q * vec2(0.61, 0.83) + vec2(time * 0.05, -time * 0.041)).xy - 0.5) * 0.5 * near * near * wind * calm;' : ''}
  float crest = 0.0;
  for (int i = 0; i < ${RINGS}; i++) {
    if (ring[i].w <= 0.0) continue;
    vec2 e = q - ring[i].xy;
    float r = length(e), w = r - ring[i].z * 2.6;
    float h = ring[i].w * exp(-w * w * 0.9) / (1.0 + r * 0.22);
    s += e / max(r, 0.2) * sin(w * 4.2) * h * 0.5;
  }
  vec3 n = normalize(vec3(-s.x * 0.22, 1.0, -s.y * 0.22));
  float f = 0.035 + 0.965 * pow(1.0 - max(0.0, dot(n, d)), 4.4);
  f = mix(f, 1.0, 0.05 + 0.10 * dayl) * (1.0 - 0.45 * dayl);
  vec3 deep = zenith * (0.10 + 0.10 * dayl) + horizon * 0.05 + vec3(0.0004, 0.0016, 0.0022);
${
  fine
    ? `  vec2 uv = gl_FragCoord.xy / size;
  uv.y = 1.0 - uv.y;
  vec2 off = vec2(s.x * 0.030, s.y * 0.085) * (0.35 + 0.65 * near);
  float tall = (0.003 + 0.020 * wind * calm) * (0.5 + abs(s.y) * 3.0);
  vec3 c = texture(lake, uv + off).rgb * 0.34;
  c += (texture(lake, uv + off * 1.25 + vec2(0.0, tall)).rgb + texture(lake, uv + off * 0.8 - vec2(0.0, tall)).rgb) * 0.21;
  c += (texture(lake, uv + off * 1.5 + vec2(0.0, tall * 2.6)).rgb + texture(lake, uv + off * 0.6 - vec2(0.0, tall * 2.6)).rgb) * 0.12;
  // the mirrored world was painted as bright as the film wants it
  c = mix(deep * bright, c, f) ;
  vec3 g = far(vec3(0.0), eye, p) * bright;
  float hidden = min(1.0, veil(eye, p) * 1.5);
  o = vec4(c * (1.0 - hidden * 0.9) + air(eye, p) * bright * hidden * 0.9, 1.0);`
    : `  float shine = smoothstep(0.10, 0.34, s.y + s.x * 0.4);
  float dark = clamp(1.0 - f + 0.10 + 0.5 * abs(s.y) - 0.2 * shine, 0.0, 0.94);
  o = give(mix(deep, air(eye, p), min(1.0, veil(eye, p) * 1.5)), dark);`
}
}`;
export function water(kit, { fine }) {
  const { gl } = kit,
    face = kit.program(FACE(fine), FLAT);
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const rings = new Float32Array(RINGS * 4);
  let next = 0;
  return {
    drop(x, z, power = 1) {
      rings.set([x, z, 0, power], next * 4);
      next = (next + 1) % RINGS;
    },
    step(dt) {
      for (let i = 0; i < RINGS; i++) {
        rings[i * 4 + 2] += dt;
        rings[i * 4 + 3] = Math.max(0, rings[i * 4 + 3] - dt * 0.28);
      }
    },
    draw(values) {
      kit.use(face, { ...values, ring: rings });
      gl.bindVertexArray(all);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindVertexArray(null);
    },
  };
}
