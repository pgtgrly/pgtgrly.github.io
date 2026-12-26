/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two places behind the paper share. Both are lit by the paper: whatever is cut in it is thrown on them as light.
import { BRASS_ } from './common.js';

export const FREE = `layout(location = 0) out vec4 o;
uniform vec3 uCam;
uniform mat3 uAim;
uniform float uFoc, uRows, uSteps, uLamp, uPitch, uMar, uOf;
uniform vec2 uMid;
uniform vec4 uGo;
uniform vec3 uTis[8];
uniform highp sampler2D tH;
struct Mat {
  vec3 a;
  float r;
  float m;
  float k;
};
${BRASS_}
vec3 aim(vec2 px) {
  return uAim * normalize(vec3((px.x - uMid.x) / uFoc, (uMid.y - px.y) / uFoc, -1.));
}
// light that has come through the paper. a: where on the sheet, in its own px. w: how soft, in tracks
vec3 thrown(vec2 a, float w) {
  float f = (a.x - uMar) / uPitch, t = floor(f);
  vec3 c = vec3(0);
  if (f < -1. || f > 89.) return c;
  int row = int(clamp(a.y / 4., 0., uRows - 1.));
  for (int j = -1; j < 2; j++) {
    float T = t + float(j);
    if (T < 0. || T > 87.) continue;
    vec4 s = texelFetch(tH, ivec2(int(T), row), 0);
    if (s.y <= s.x) continue;
    float ax = smoothstep(.42 + w, .42 - w, abs(f - T - .5)), e = w * uPitch;
    float ay = smoothstep(-e, e, a.y - s.x) * smoothstep(-e, e, s.y - a.y);
    c += ax * ay * (s.z < .5 ? vec3(1., .90, .70) : uTis[int(s.z + .5)] * 1.15);
  }
  return c;
}
float D_(float nh, float r) {
  float a = r * r;
  a *= a;
  float d = nh * nh * (a - 1.) + 1.;
  return a / (PI * d * d);
}
vec3 one_(vec3 N, vec3 V, vec3 L, Mat m, vec3 E) {
  float nl = sat(dot(N, L));
  vec3 H = normalize(L + V);
  float nh = sat(dot(N, H)), vh = sat(dot(V, H)), nv = sat(dot(N, V)) + .05;
  vec3 F0 = mix(vec3(.04), m.a, m.m), F = F0 + (1. - F0) * pow(1. - vh, 5.);
  float k = m.r * .5 + .08;
  vec3 s = F * D_(nh, max(m.r, .09)) / (4. * mix(nl, 1., k) * mix(nv, 1., k));
  float cc = m.k * (.04 + .96 * pow(1. - vh, 5.));
  return E * nl * (m.a * (1. - m.m) * .318 * (1. - cc) + min(s, vec3(14.)) + cc * min(D_(nh, .10) * .25, 30.));
}
vec3 room(vec3 N, vec3 rd, Mat m, float ao) {
  vec3 R = reflect(rd, N);
  float nv = sat(-dot(N, rd)), f = pow(1. - nv, 5.);
  vec3 F0 = mix(vec3(.04), m.a, m.m), F = F0 + (max(vec3(1. - m.r), F0) - F0) * f;
  return m.a * (1. - m.m) * (envS(N, .9) + vec3(.05, .034, .022)) * ao + envS(R, m.r) * F * sat(ao * 1.3)
    + envS(R, .04) * m.k * (.04 + .96 * f) * ao;
}
Mat wood(vec2 q, vec3 dark, vec3 light) {
  float g = fb(vec2(q.x * 7. + fb(q * vec2(.6, .16)) * 5., q.y * .30)), f = ns(vec2(q.x * 90., q.y * 1.6));
  return Mat(mix(dark, light, smoothstep(.25, .75, g)) * (.78 + .4 * f), .42, 0., .8);
}`;
