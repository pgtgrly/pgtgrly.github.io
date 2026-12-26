/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light with a shape that moves: the robot's and the dog's, drawn by the page (stage.js) and thrown on the table here.
import { HEAD } from './common.js';

export const DRAWN = `${HEAD}
uniform sampler2D tD;
uniform vec4 uAt; // the picture in the window: x, y, wide, high
uniform vec2 uR;
uniform float uT, uU, uGain, uPool; // uPool: where the water begins, in the window
out vec4 o;
// the net that all light through a moving surface makes
float net(vec2 p, float t) {
  vec2 i = p;
  float c = 0.;
  for (int n = 1; n < 4; n++) {
    float s = t * (1. - 3.1 / float(n + 1));
    i = p + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + s) * 200.), p.y / (cos(i.y + s) * 200.)));
  }
  return pow(sat(1.17 - pow(c / 3., 1.4)), 8.);
}
vec4 lit(vec2 q, float lod) {
  vec4 c = textureLod(tD, q, lod);
  return vec4(c.rgb * c.rgb, c.a);
}
void main() {
  vec2 z = vec2(uv.x, 1. - uv.y);
  if (textureLod(tD, z, 4.).a < .003) discard;
  vec2 px = uAt.xy + z * uAt.zw, q = px / uU;
  float wet = smoothstep(uPool, uPool + uU * .3, px.y);
  vec2 sway = vec2(sin(q.y * 5.1 + uT * 1.3) + .6 * sin(q.y * 11. - uT * 1.9), cos(q.x * 4.7 - uT * 1.1)
    + .6 * cos(q.x * 9.7 + uT * 1.6));
  vec2 a = z + sway * mix(.0085, .042, wet) * uU / uAt.zw, e = vec2(.012, .026) * uU / uAt.zw;
  // red is bent least, blue most
  vec4 r = lit(a - e, 0.), g = lit(a, 0.), b = lit(a + e, 0.), wide = lit(a, 3.2), far = lit(a, 5.);
  vec3 c = vec3(r.r, g.g, b.b), edge = max(vec3(0), vec3(r.a, g.a, b.a) - wide.a);
  float w = net(mod(q * 2.3, 6.2832) - 250., uT * .5 + 23.);
  c *= .42 + 1.9 * w + edge * 2.6;
  o = vec4((c + wide.rgb * .10 + far.rgb * .10) * uGain, 1.);
}`;
