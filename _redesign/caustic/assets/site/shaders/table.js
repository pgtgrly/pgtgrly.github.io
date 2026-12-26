/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light on everything that lies flat, and the marks that a burning glass leaves on it.
import { HEAD, VIEW } from './common.js';

export const TABLE = `${HEAD}
${VIEW}
uniform vec2 uR;
uniform float uY, uT, uU, uRing, uFlash, uPage;
uniform sampler2D tC0, tC1, tL, tM, tBu, tO0, tO1, tO2;
uniform vec4 uO0, uO1, uO2, uP0, uP1, uP2, uHot;
uniform vec3 uK;
uniform vec4 uW0, uW1;
uniform float uWs;
uniform float uEd[6];
out vec4 o;
float edge(int i, float x) {
  return uEd[i] + (i == 4 ? 5. * sin(x / uU * 2.3) + 3. * sin(x / uU * 6.1) : 0.);
}
// the light a glass throws (rgb) and how much of the lamp gets past it (a)
vec4 thrown(sampler2D t, vec4 b, vec2 px) {
  vec2 z = (px - b.xy) / (b.zw - b.xy);
  if (z.x < 0. || z.y < 0. || z.x > 1. || z.y > 1.) return vec4(0, 0, 0, 1);
  vec4 c = texture(t, vec2(z.x, 1. - z.y));
  vec2 e = smoothstep(0., .08, z) * smoothstep(1., .90, z);
  return vec4(c.rgb * e.x * e.y, c.a);
}
float lamp(vec2 px, vec4 p) {
  vec2 a = (px - p.xy) / p.z;
  a.y = a.y * .72 - .10;
  return exp(-dot(a, a) * 1.25) * p.w;
}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  float Y = px.y + uY;
  int m = 0;
  float top = -1e4, low = 1e5;
  for (int i = 1; i < 5; i++) {
    float e = edge(i, px.x);
    if (Y > e) {
      m = i;
      top = e;
    } else {
      low = e;
      break;
    }
  }
  vec2 at = vec2(px.x, Y), sl = vec2(0);
  float d = Y - top;
  if (m == 2 && d > uU * .2) {
    vec2 q = at / uU * 1.15;
    float t = uT * .75;
    for (int i = 0; i < 5; i++) {
      float a = float(i) * 2.4 + .7;
      vec2 w = vec2(cos(a), sin(a));
      float k = 1.6 + float(i) * 1.15;
      sl += w * cos(dot(w, q) * k * 2. + t * (1. + .3 * float(i)) + 1.5 * sin(q.y * 1.1 + float(i) + t * .4))
        * .5 / sqrt(k);
    }
    at += sl * .10 * uU;
    at.y = clamp(at.y, top + uU * .21, low - 2.);
  }
  vec2 c = vec2(at.x / uR.x, at.y / uRing);
  vec4 c0 = texture(tC0, c), c1 = texture(tC1, c);
  vec3 A = c0.rgb * c0.rgb, N = vec3(c1.xy, sqrt(max(0., 1. - dot(c1.xy, c1.xy))));
  float hush = c0.a, G = c1.z, Ro = c1.w;
  vec3 l = normalize(-LL);
  float nl = sat(dot(N, l)) / l.z;
  // direct light: the lamp behind each glass, less their shadows, plus what they did with it
  vec4 g0 = thrown(tO0, uO0, px), g1 = thrown(tO1, uO1, px), g2 = thrown(tO2, uO2, px);
  vec3 E = vec3(1., .70, .40) * (lamp(px, uP0) + lamp(px, uP1) + lamp(px, uP2)) * g0.a * g1.a * g2.a,
    C = g0.rgb * uK.x + g1.rgb * uK.y + g2.rgb * uK.z;
  vec3 W = texture(tL, uv + vec2(N.x, -N.y) * .0008).rgb;
  vec3 near = textureLod(tM, uv, 2.2).rgb * .55 + textureLod(tM, uv, 3.8).rgb * .75;
  if (m == 2) E += vec3(1., .93, .78) * .05;
  // the glass that writes takes its light from the place it writes on
  {
    vec2 a = (px - uW0.xy) / uW0.zw - .5, b = (px - uW1.xy) / uW1.zw - .5;
    float k = mix(exp(-pow(dot(a, a) * 4.6, 2.2)), exp(-pow(dot(b, b) * 4.6, 2.2)), uWs);
    E *= 1. - .86 * k;
  }
  float soft = mix(1., .10, hush);
  W *= soft;
  C *= mix(1., .16, hush);
  E *= mix(1., .55, hush);
  float ed = m == 0 ? 1. : mix(1., smoothstep(-2., uU * .36, d), .88);
  if (m == 2) ed = mix(ed, .35 + .65 * smoothstep(0., uU * .05, d), smoothstep(uU * .20, uU * .19, d));
  float lip = smoothstep(3.5, 0., low - Y);
  vec3 amb = mix(vec3(.030, .021, .016), vec3(.020, .026, .040), .35) * (m == 2 ? 1.35 : 1.)
    * (.72 + .5 * sat(1. - length((uv - .5) * vec2(1.1, 1.2))));
  vec3 Li = (E * .40 + C * .42 + W) * nl * ed;
  if (m == 1) Li -= E * .16 * nl * ed;
  vec3 col = A * (Li + near * .10 * soft + amb * 2.2 * ed + uFlash * vec3(1., .55, .25));
  // gloss: each fibre and scratch throws a little of it back uncoloured
  vec3 h = normalize(l + vec3(0, CE, SE));
  float sp = pow(sat(dot(N, h)), mix(160., 7., Ro));
  col += (E * .6 + C * .35 + W * .9) * ed * (m == 1 ? vec3(.8, .78, .74) : vec3(1)) * G * (sp * 3.2 + .55);
  col += near * G * .35 * soft;
  if (m == 2) {
    float w = smoothstep(uU * .19, uU * .24, d);
    vec3 n = normalize(vec3(sl * .35, 1.));
    vec3 r = reflect(vec3(0, -CE, -SE), n);
    float g = pow(sat(dot(r, l)), 5200.);
    col += w * (g * vec3(1., .9, .72) * .30 * soft
      + vec3(.05, .08, .11) * pow(1. - sat(dot(n, vec3(0, CE, SE))), 3.));
  }
  col += lip * A * (E + W + .10) * .8;
  float b = texture(tBu, vec2(uv.x, Y / uPage)).r;
  col = mix(col, col * vec3(.10, .07, .06), sat(b * 1.5) * (m == 2 ? 0. : 1.));
  if (uHot.w > 0.) {
    vec2 q = px - uHot.xy;
    float r = dot(q, q) / (uHot.z * uHot.z);
    col += uHot.w * (vec3(8., 5.2, 2.6) * exp(-r * 5.)
      + vec3(1.6, .42, .06) * exp(-r * .9) * (m == 2 ? .2 : 1.));
  }
  o = vec4(col, 1.);
}`;
export const BURN = `${HEAD}
uniform float uHeat;
out vec4 o;
void main() {
  float r = length(uv - .5) * 2.;
  float n = fb(uv * 9. + uHeat * 50.);
  o = vec4(vec3(uHeat * smoothstep(1., .15, r + (n - .5) * .55)), 1.);
}`;
