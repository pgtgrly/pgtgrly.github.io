/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two tiles that repeat, made once by the card. The first is noise: soft hills, finer hills, cells, grains. The second is steel
// as a hammer leaves it: which way a dent leans (two numbers), how deep it is, and scratches.
import { FRAG, NOISE } from './glsl.js';

const CELLS = `
// the nearest and the next nearest middle, and the way to the nearest
vec4 cells(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p), way = vec2(0.0);
  float a = 9.0, b = 9.0;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 g = vec2(x, y), q = g + 0.15 + 0.7 * hash2(mod(i + g, round) + 7.0) - f;
    float d = dot(q, q);
    if (d < a) { b = a; a = d; way = q; } else b = min(b, d);
  }
  return vec4(sqrt(a), sqrt(b), way);
}
`;
const AIR = `${FRAG}
in vec2 v;
out vec4 o;
${NOISE}
${CELLS}
void main() {
  float soft = 0.0, fine = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    float k = exp2(float(i));
    soft += a * hills(v * 4.0 * k + 0.5 * k, 4.0 * k);
    fine += a * hills(v * 20.0 * k + 11.0, 20.0 * k);
    a *= 0.52;
  }
  vec4 c = cells(v * 12.0, 12.0);
  o = vec4(soft * 0.62 + 0.5, fine * 0.62 + 0.5, clamp(c.y - c.x, 0.0, 1.0), hash1(gl_FragCoord.xy));
}`;
const STEEL = `${FRAG}
in vec2 v;
out vec4 o;
${NOISE}
${CELLS}
float high(vec2 v) {
  // blow beside blow: each a shallow bowl, flatter where two of them met
  vec2 w = v + 0.012 * vec2(hills(v * 6.0, 6.0), hills(v * 6.0 + 3.0, 6.0));
  vec4 a = cells(w * 9.0, 9.0), b = cells(w * 5.0 + 0.4, 5.0);
  // no sharp ridge between two of them: the next blow has flattened it
  float r1 = a.x * a.x, r2 = b.x * b.x;
  r1 = min(r1, 0.24) - 0.5 * smoothstep(0.16, 0.0, a.y - a.x) * 0.09;
  r2 = min(r2, 0.3) - 0.5 * smoothstep(0.2, 0.0, b.y - b.x) * 0.1;
  float h = r1 * 0.8 + r2 * 0.5;
  return h + 0.022 * hills(v * 26.0, 26.0) + 0.005 * hills(v * 90.0, 90.0);
}
void main() {
  float e = 1.0 / 256.0, h = high(v);
  vec2 n = vec2(high(v + vec2(e, 0.0)) - h, high(v + vec2(0.0, e)) - h) / e * 0.055;
  // what sand and rust left: short lines, most of them one way
  float s = 0.0;
  for (int i = 0; i < 3; i++) {
    float k = float(i), l = hills(vec2(v.x * 3.0 + v.y * (2.0 + k), v.y * (70.0 + 23.0 * k) + v.x * (5.0 * k - 4.0)), 1000.0);
    s = max(s, smoothstep(0.55, 0.9, l) * smoothstep(-0.1, 0.5, hills(v * 7.0 + k * 3.0, 7.0)));
  }
  o = vec4(clamp(n * 0.5 + 0.5, 0.0, 1.0), clamp(h * 0.9, 0.0, 1.0), s);
}`;

export function tiles(kit, { fine }) {
  const { gl } = kit,
    wide = fine ? 512 : 256;
  const both = [AIR, STEEL].map((text, i) => ({
    program: kit.program(text),
    t: kit.target(i ? wide : 256, i ? wide : 256, { round: true }),
  }));
  return {
    air: both[0].t.t,
    steel: both[1].t.t,
    make() {
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      for (const { program, t } of both) {
        kit.onto(t);
        kit.use(program, {});
        kit.fill();
        gl.bindTexture(gl.TEXTURE_2D, t.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(
          gl.TEXTURE_2D,
          gl.TEXTURE_MIN_FILTER,
          fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      }
    },
  };
}
