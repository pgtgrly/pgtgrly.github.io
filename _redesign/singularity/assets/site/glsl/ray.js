/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The numbers the big shader is given, the ray that belongs to a pixel, and how to look its path up in the tables of space/light.js.
import { ANGLES, FAR, STEPS } from '../space/light.js';

export const RAY = `
in vec2 uv;
out vec4 o;
uniform vec2 uRes;
uniform vec3 uE, uR, uU, uF; // from the hole to you, right, up, ahead
uniform float uFar, uFoc, uEdge, uBeta, uW, uGa, uT;
uniform sampler2D uA, uP, uN;
uniform samplerCube uSky;
uniform vec4 uCalm[2]; // where words stand: middle and half size

vec2 s0; // the pixel, in halves of the height
vec3 n; // which way its ray leaves the line to the hole
float th, x, px; // how far it leaves it, where that is in the tables, and how wide a pixel is there
float hole; // 0 when the ray never comes out again
float E, Lz; // its energy, and its turn round the hole, for the colours
vec4 A; // where it leaves for the sky, and where it meets the two shells of the big words
float dark; // how much of the picture is left behind words

vec4 rayA(float x, bool far) {
  float f = x * ${ANGLES - 1}., i = min(floor(f), ${ANGLES - 2}.);
  if (far) {
    i = max(i, ${ANGLES / 2}.);
    f = max(f, i);
  } else {
    i = min(i, ${ANGLES / 2 - 2}.);
  }
  int k = int(i);
  return mix(texelFetch(uA, ivec2(k, 0), 0), texelFetch(uA, ivec2(k + 1, 0), 0), clamp(f - i, 0., 1.));
}
// one over how far from the hole this ray is, after it has gone p round it. 0: it is not there
float uAt(float p) {
  float f = x * ${ANGLES - 1}., g = p / ${FAR.toFixed(6)} * ${STEPS - 1}.;
  if (g >= ${STEPS - 1}. || p < 0.) return 0.;
  ivec2 i = ivec2(min(floor(f), ${ANGLES - 2}.), min(floor(g), ${STEPS - 2}.));
  vec2 w = vec2(f, g) - vec2(i);
  float a = texelFetch(uP, i, 0).r, b = texelFetch(uP, i + ivec2(1, 0), 0).r;
  float c = texelFetch(uP, i + ivec2(0, 1), 0).r, d = texelFetch(uP, i + 1, 0).r;
  if (a * b * c * d <= 0. || max(max(a, b), max(c, d)) > .7) return 0.;
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}
void aim() {
  s0 = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y);
  px = 2. / (uRes.y * uFoc);
  vec3 h = -uE, d = normalize(uR * s0.x + uU * s0.y + uF * uFoc);
  float ct = dot(d, h);
  n = d - ct * h;
  float sn = length(n);
  n /= max(sn, 1e-6);
  th = atan(sn, ct);
  bool far = th > uEdge;
  x = far ? .5 + .5 * pow((th - uEdge) / (PI - uEdge), 1. / 3.) : .5 - .5 * pow((uEdge - th) / uEdge, 1. / 3.);
  A = rayA(x, far);
  hole = smoothstep(uEdge - px, uEdge + px, th);
  float cr = (ct + uW) / (1. + uW * ct), nu = uGa * (1. + uW * ct);
  E = nu * (1. - uBeta * cr);
  Lz = nu * uFar * sqrt(max(0., 1. - cr * cr));
}
// the picture keeps quiet behind words
float quiet() {
  float q = 1.;
  for (int i = 0; i < 2; i++) {
    vec4 c = uCalm[i];
    if (c.z <= 0.) continue;
    vec2 b = abs(s0 - c.xy) - c.zw;
    float out_ = length(max(b, 0.)) + min(max(b.x, b.y), 0.);
    q = min(q, mix(.10, 1., smoothstep(0., 1., i == 0 ? out_ / .42 + .22 : out_ / .20 + .1)));
  }
  return q;
}
// light from a star field: one star at most in each cell, never smaller than a pixel, never brighter for being smaller
vec3 stars(vec3 s, float px, float g) {
  vec3 c = vec3(0.);
  for (int k = 0; k < 4; k++) {
    float S = k == 0 ? 9. : k == 1 ? 23. : k == 2 ? 58. : 120., keep = k == 0 ? .22 : k == 1 ? .16 : k == 2 ? .15 : .13;
    vec3 ce = floor(s * S), h = h33(ce + float(k) * 57.);
    if (h.x > keep) continue;
    vec3 r = h33(ce * 1.7 + 9.);
    vec3 t = normalize(ce + .25 + .5 * h33(ce + 31.));
    float d = length(t - s), m = pow(r.x, 6.), rs = .0007, w = max(rs, px * .85), br = (k == 0 ? 1.7 : k == 1 ? .62 : k == 2 ? .30 : .16) * (.12 + 6. * m) * clamp(.0016 / w, .12, 1.);
    if (w * S > .11) continue;
    float T = mix(3200., 15000., r.y * r.y);
    float spark = exp(-d * d / (w * w));
    c += heat(T * g) * br * spark;
    if (k == 0 && m > .25) c += heat(T * g) * br * .06 * exp(-d / (w * 4.)) * smoothstep(.24 / S, .12 / S, d);
  }
  return c;
}
// what is behind everything: bluer and brighter the deeper you are in
vec3 far_sky() {
  float g = clamp(1. / max(E, .02), .05, 6.);
  vec3 s = cos(A.x) * uE + sin(A.x) * n;
  float fw = clamp(max(length(dFdx(s)), length(dFdy(s))), px * .25, .06);
  vec3 mw = texture(uSky, s).rgb;
  vec3 c = mw * mw * .85 * heat(5200. * g) / heat(5200.) + stars(s, fw, g) * .8 * smoothstep(.02, .006, fw);
  return min(c * mix(min(g * g * g, 2.6), 1., .15), vec3(14.)) * mix(1., dark, .8);
}
`;
