/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two tiles that repeat, made once by the card. The first is noise: soft hills, finer hills, lumps, grains. The second is the
// skin of lava: how far to the next seam, which plate, the folds on it, and grain.
import { FRAG, NOISE } from './glsl.js';

const HEAD = `${FRAG}
in vec2 v;
out vec4 o;
${NOISE}
// two nearest points of a field of them: how far, and which one
vec3 cells(vec2 p, float round) {
  vec2 i = floor(p), f = fract(p);
  float a = 9.0, b = 9.0, id = 0.0;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 g = vec2(x, y), c = mod(i + g, round), q = g + 0.12 + 0.76 * hash2(c + 7.0) - f;
    float d = dot(q, q);
    if (d < a) { b = a; a = d; id = hash1(c + 3.7); } else b = min(b, d);
  }
  return vec3(sqrt(a), sqrt(b), id);
}
float cloud(vec2 p, float round, int n) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < n; i++) {
    float k = exp2(float(i));
    s += a * hills(p * round * k + 0.5 * k, round * k);
    a *= 0.52;
  }
  return s;
}
`;
const HILLS = `${HEAD}
void main() {
  vec3 c = cells(v * 9.0, 9.0), e = cells(v * 23.0, 23.0);
  o = vec4(cloud(v, 4.0, 5) * 0.62 + 0.5, cloud(v + 0.3, 20.0, 4) * 0.62 + 0.5, clamp(1.0 - c.x * 0.75 - e.x * 0.35, 0.0, 1.0), hash1(gl_FragCoord.xy));
}`;
const SKIN = `${HEAD}
void main() {
  // plates drift apart along lines that are never straight
  vec2 bend = vec2(cloud(v, 6.0, 3), cloud(v + 0.37, 6.0, 3));
  vec3 c = cells(v * 7.0 + bend * 0.55, 7.0), s = cells(v * 21.0 + bend * 1.3, 21.0);
  // ropes: the skin was pushed together while it was still soft
  float turn = c.z * 6.28, along = dot(v * 7.0, vec2(cos(turn), sin(turn)));
  float rope = 0.5 + 0.5 * sin((along + cloud(v, 5.0, 4) * 1.5) * 21.0);
  float lump = cloud(v + 0.6, 16.0, 4) * 0.5 + 0.5;
  o = vec4(clamp((c.y - c.x) * 1.15, 0.0, 1.0) * mix(1.0, clamp((s.y - s.x) * 3.0 + 0.55, 0.0, 1.0), 0.35), c.z, clamp(rope * rope * 0.55 + lump * 0.5, 0.0, 1.0), clamp(cloud(v, 40.0, 3) + 0.5, 0.0, 1.0));
}`;
export function tile(kit, { fine }) {
  const { gl } = kit,
    size = fine ? 512 : 256,
    all = [HILLS, SKIN].map((text, i) => ({
      make: kit.program(text),
      t: kit.target(i ? size : 256, i ? size : 256, { round: true }),
    }));
  return {
    t: all[0].t.t,
    skin: all[1].t.t,
    make() {
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      for (const { make, t } of all) {
        kit.onto(t);
        kit.use(make, {});
        kit.fill();
        gl.bindTexture(gl.TEXTURE_2D, t.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST); // prettier-ignore
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      }
      kit.onto(null);
    },
  };
}
