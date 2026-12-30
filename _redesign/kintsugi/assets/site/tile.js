/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One tile of noise that repeats, made once by the card: soft hills, finer hills, drops with a sharp edge, and grains.
import { FRAG, NOISE } from './glsl.js';

const MAKE = `${FRAG}
in vec2 v;
out vec4 o;
${NOISE}
float cells(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p);
  float a = 9.0, b = 9.0;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 g = vec2(x, y), q = g + hash2(mod(i + g, round) + 7.0) - f;
    float d = dot(q, q);
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  return sqrt(b) - sqrt(a);
}
void main() {
  float soft = 0.0, fine = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    float k = exp2(float(i));
    soft += a * hills(v * 4.0 * k + 0.5 * k, 4.0 * k);
    fine += a * hills(v * 20.0 * k + 11.0, 20.0 * k);
    a *= 0.52;
  }
  o = vec4(soft * 0.62 + 0.5, fine * 0.62 + 0.5, clamp(cells(v * 12.0, 12.0), 0.0, 1.0), hash1(gl_FragCoord.xy));
}`;
export function tile(kit, { fine }) {
  const { gl } = kit,
    make = kit.program(MAKE),
    t = kit.target(256, 256, { round: true });
  return {
    t: t.t,
    make() {
      kit.onto(t);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      kit.use(make, {});
      kit.fill();
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    },
  };
}
