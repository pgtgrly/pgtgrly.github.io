/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A lens: things nearer or further than the focus go soft.
import { HEAD } from './common.js';

// a lens: things nearer or further than the focus go soft
export const LENS = `${HEAD}
uniform sampler2D tC;
uniform float uFocus, uAp, uMost;
out vec4 o;
float coc(float d) {
  return min(uMost, uAp * abs(1. / max(d, .05) - 1. / uFocus));
}
void main() {
  vec4 c = texture(tC, uv);
  float r0 = coc(c.a);
  vec3 a = min(c.rgb, vec3(40.));
  float w = 1.;
  vec2 e = 1. / (uR * uDpr);
  for (int i = 1; i < 46; i++) {
    float f = float(i), r = sqrt(f / 46.) * uMost, an = f * 2.39996;
    vec4 s = texture(tC, uv + vec2(cos(an), sin(an)) * r * uDpr * e);
    float q = coc(s.a);
    if (s.a > c.a) q = min(q, r0 * 1.6);
    float k = smoothstep(r - 1.5, r + .5, q);
    a += min(s.rgb, vec3(40.)) * k;
    w += k;
  }
  o = vec4(a / w, c.a);
}`;
