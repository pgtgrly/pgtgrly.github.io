/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From the lit table to the screen: the glasses that stand on it, the glow of the brightest places, and the camera.
import { HEAD } from './common.js';

export const SMALL = `${HEAD}
uniform sampler2D tI;
out vec4 o;
void main() {
  vec2 e = .5 / vec2(textureSize(tI, 0)) * 3.;
  o = max(vec4(0), (texture(tI, uv + e) + texture(tI, uv - e) + texture(tI, uv + vec2(e.x, -e.y))
    + texture(tI, uv + vec2(-e.x, e.y))) * .25);
}`;

// a glass, standing: the table seen through it, bent, plus the room it mirrors
export const STAND = `${HEAD}
uniform sampler2D tI, t0, t1, t2;
uniform vec4 uPart, uAt;
uniform vec2 uR;
uniform float uLamp;
out vec4 o;
void main() {
  vec4 a = texture(t0, uv), b = texture(t1, uv), c = texture(t2, uv);
  if (b.a < .004) discard;
  float k = 1. / b.a;
  vec2 s = mix(uPart.xy, uPart.zw, vec2(uv.x, 1. - uv.y));
  vec2 px = uAt.xy + (s + a.xy * k) * uAt.z;
  vec2 q = vec2(px.x / uR.x, 1. - px.y / uR.y);
  vec2 e = smoothstep(vec2(-.10), vec2(.02), q) * smoothstep(vec2(1.10), vec2(.98), q);
  vec3 t = min(textureLod(tI, clamp(q, .002, .998), 0.).rgb, vec3(6.)) * e.x * e.y
    + vec3(.012, .008, .006) * (1. - e.x * e.y);
  o = vec4(t * b.rgb + c.rgb * uLamp, b.a);
}`;
export const GLOW = `${HEAD}
uniform sampler2D tI;
out vec4 o;
void main() {
  vec2 e = 1. / vec2(textureSize(tI, 0));
  vec3 s = vec3(0);
  float w = 0.;
  for (int y = -1; y < 2; y++)for (int x = -1; x < 2; x++) {
    vec3 c = min(texture(tI, uv + vec2(x, y) * e * 2.).rgb, vec3(14.));
    float k = 1. / (1. + .25 * max(c.r, max(c.g, c.b)));
    s += c * k;
    w += k;
  }
  o = vec4(s / w, 1.);
}`;
export const LOOK = `${HEAD}
uniform sampler2D tI, tG;
uniform vec2 uR;
uniform float uT, uStill, uHurt;
uniform vec4 uSmoke;
out vec4 o;
void main() {
  vec2 u = uv + vec2(sin(uT * 67.), cos(uT * 59.)) * uHurt * .004;
  vec3 c = texture(tI, u).rgb;
  vec3 g = textureLod(tG, u, 1.).rgb * .30 + textureLod(tG, u, 2.3).rgb * .34
    + textureLod(tG, u, 3.6).rgb * .22 + textureLod(tG, u, 5.).rgb * .14;
  c += max(vec3(0), g - .03) * .26;
  if (uSmoke.w > 0.) {
    vec2 p = vec2(uv.x, 1. - uv.y) * uR - uSmoke.xy;
    float h = -p.y / uSmoke.z;
    if (h > 0. && h < 3.2) {
      float x = p.x / uSmoke.z + (fb(vec2(h * 1.6 - uT * .9, uT * .2)) - .5) * h * .9;
      float w = .05 + .13 * h;
      float s = exp(-x * x / (w * w)) * smoothstep(3.2, .6, h) * smoothstep(0., .12, h)
        * (.3 + .9 * fb(vec2(x * 5., h * 3. - uT * 1.6)));
      c = mix(c, vec3(.17, .14, .12) + g * .6, s * uSmoke.w * .55);
    }
  }
  vec2 v = (uv - .5) * vec2(1., .9);
  c *= 1. - .62 * smoothstep(.18, .72, dot(v, v) * 2.);
  c *= 1.30;
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  c = mix(c, c * c * (3. - 2. * c), .22);
  c += (h1(gl_FragCoord.xy + floor(uT * 24.) * (1. - uStill) * 7.) - .5) * .022;
  o = vec4(c, 1.);
}`;
