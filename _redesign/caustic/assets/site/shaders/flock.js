/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of the words: where each of its photons lands, and the net they are caught in.
import { HEAD } from './common.js';

// from word A to word B, with whatever the visitor and the water do to it on the way
export const LAND = `${HEAD}
uniform sampler2D tA, tB, cA, cB, tW;
uniform vec4 uA, uB, uG;
uniform vec2 uH, uH0;
uniform vec2 uM;
uniform float uS, uT, uK, uCrack, uCalm, uRise, uWavy, uNet, uHerd, uKeep, uFlow;
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
vec2 gr(sampler2D t, ivec2 i, float w) {
  ivec2 m = ivec2(255, 127);
  vec2 a = texelFetch(t, min(i + ivec2(1, 0), m), 0).rg - texelFetch(t, max(i - ivec2(1, 0), ivec2(0)), 0).rg,
    b = texelFetch(t, min(i + ivec2(0, 1), m), 0).rg - texelFetch(t, max(i - ivec2(0, 1), ivec2(0)), 0).rg;
  float k = clamp(uM.x + uM.y * sin(float(i.x) * .031 + uT * .83)
    * sin(float(i.y) * .043 - uT * .61 + float(i.x) * .012), 0., 1.05);
  return vec2(mix(a.r, a.g, k), mix(b.r, b.g, k)) * .5 / vec2(w / 256., 1. / 128.);
}
vec2 roll(vec2 p, float t) {
  vec2 s = vec2(0);
  float k = 1.;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 2.399 + .4;
    vec2 d = vec2(cos(a), sin(a));
    float f = dot(d, p) * k + t * (.7 + .23 * float(i))
      + 1.7 * sin(dot(vec2(-d.y, d.x), p) * k * .6 + t * .31 + float(i));
    s += d * cos(f) / k;
    k *= 1.33;
  }
  return s;
}
void main() {
  ivec2 i = ivec2(gl_FragCoord.xy);
  vec2 u = gl_FragCoord.xy / vec2(256., 128.);
  if (uNet > 0.) {
    vec2 b = uA.xy + u * uA.zw, q = (b + vec2(0, uH0.y)) / uH.x;
    vec2 e = texture(tW, u).yz;
    o0 = vec4(b + roll(q * 4.4, uT * .9) * uNet - e * uWavy, b);
    o1 = vec4(1., .97, .86, 1.);
    return;
  }
  vec2 da = gr(tA, i, uA.z / uA.w) * uA.w, db = gr(tB, i, uB.z / uB.w) * uB.w, ba = uA.xy + u * uA.zw,
    bb = uB.xy + u * uB.zw;
  float n = ns(u * vec2(9., 6.) + 3.) * .6 + ns(u * vec2(26., 17.)) * .4,
    s = smoothstep(0., 1., sat(uS * 1.7 - .7 * n));
  // the dog fetches it: what he has run past is home. Below zero he comes from the right
  if (uHerd != 0.) s = smoothstep(0., 1., sat(uS * 2.9 - 1.9 * sat((uHerd < 0. ? 1. - u.x : u.x) + (n - .5) * .12)));
  vec2 pa = ba + da * uK, pb = bb + db * uK, b = mix(ba, bb, s), p = mix(pa, pb, s);
  float fly = sin(3.14159 * s) * mix(1., smoothstep(.46, .60, u.y), uKeep);
  vec2 q = u * vec2(uB.z / uB.w, 1.);
  p += roll(q * 2.6, uT * .8) * uH.y * .30 * max(fly, uRise)
    + vec2(sin(q.y * 5. + uT), cos(q.x * 3. - uT * .7)) * uH.y * .05 * fly;
  // The moving rays draw in, swing round or fall like rain. Keep the final image sharp.
  if(uFlow>0.) {
    vec2 z=(u-.5)*uB.zw;
    if(uFlow<1.5) p+=vec2(-z.x*.72,z.y*.26)*fly;
    else if(uFlow<2.5) p+=vec2(-z.y,z.x)*fly*.82*uHerd;
    else if(uFlow<3.5) p.y+=uB.w*fly*(.12+.24*n);
    else p+=z*fly*.55;
  }
  p += roll(q * 8.5 + 3., uT * 1.15) * uCalm;
  vec4 w = texture(tW, u);
  p -= w.yz * uWavy;
  if (uCrack > .001) {
    float far = uCrack * mix(1., smoothstep(.30, .60, u.y), uKeep * .6) * (uHerd != 0. ? 1. - s : 1.);
    vec2 g = q * vec2(3.4, 3.);
    vec2 c = floor(g);
    float d = 9.;
    vec2 id = c;
    vec2 ctr = g;
    for (int y = -1; y < 2; y++)for (int x = -1; x < 2; x++) {
      vec2 k = c + vec2(x, y);
      vec2 o = k + .1 + .8 * vec2(h1(k + .3), h1(k + 7.7));
      float e = length(o - g);
      if (e < d) {
        d = e;
        id = k;
        ctr = o;
      }
    }
    vec2 r = vec2(h1(id + 2.1), h1(id + 5.4)) - .5;
    float a = (h1(id + 9.) - .5) * .55 * far;
    vec2 z = (g - ctr) / vec2(3.4, 3.) * uB.w;
    p += r * far * uH.y * .13 + (mat2(cos(a), sin(a), -sin(a), cos(a)) * z - z);
  }
  if (uG.w > 0.) {
    vec2 d = uG.xy - p;
    float k = exp(-dot(d, d) / (uG.z * uG.z));
    p += d * uG.w * k;
  }
  vec2 ta = (pa - uA.xy) / uA.zw, tb = (pb - uB.xy) / uB.zw;
  vec3 a = texture(cA, ta).rgb, c = texture(cB, tb).rgb;
  a *= a;
  c *= c;
  vec2 e = smoothstep(vec2(0.), vec2(.09, .13), u) * smoothstep(vec2(0.), vec2(.09, .13), 1. - u);
  o0 = vec4(p, b);
  o1 = vec4(mix(a, c, s), e.x * e.y);
}`;
// a net through all of them: where it is squeezed, it is bright. Drawn twice, the warm part of the light bent less than the cold
export const MESH = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D tP, tC;
uniform vec2 uR;
uniform float uCell, uDis, uGain, uMost;
uniform int uStep;
out vec3 col;
vec2 at(int x, int y, float d) {
  vec4 a = texelFetch(tP, clamp(ivec2(x, y), ivec2(0), ivec2(255, 127)), 0);
  return a.zw + (a.xy - a.zw) * d;
}
void main() {
  int wide = 256 / uStep, i = (gl_VertexID % wide) * uStep, j = (gl_VertexID / wide) * uStep, l = gl_InstanceID;
  float d = 1. + uDis * float(l * 2 - 1);
  vec2 p = at(i, j, d), a = at(i + uStep, j, d) - at(i - uStep, j, d), b = at(i, j + uStep, d)
    - at(i, j - uStep, d);
  float k = (i == 0 || i >= 256 - uStep ? 1. : .5)
    * (j == 0 || j >= 128 - uStep ? 1. : .5) / float(uStep * uStep);
  float A = abs(a.x * b.y - a.y * b.x) * k;
  vec4 c = texelFetch(tC, ivec2(i, j), 0);
  col = c.rgb * c.a * uGain * uCell / max(A, uCell / uMost) * (l == 0 ? vec3(1., .46, 0.) : vec3(0., .54, 1.));
  gl_Position = vec4(p.x / uR.x * 2. - 1., 1. - p.y / uR.y * 2., 0., 1.);
}`;
export const MESHF = `#version 300 es
precision highp float;
in vec3 col;
out vec4 o;
void main() {
  o = vec4(min(col, vec3(60.)), 1.);
}`;
// the soft skin of the glass: height and speed, pushed by a finger. y and z carry its slope
export const WAVE = `${HEAD}
uniform sampler2D tW;
uniform vec4 uPush;
uniform float uAsp, uStir;
out vec4 o;
void main() {
  vec2 e = 1. / vec2(128., 64.);
  vec4 c = texture(tW, uv);
  float a = texture(tW, uv + vec2(e.x, 0)).x, b = texture(tW, uv - vec2(e.x, 0)).x,
    d = texture(tW, uv + vec2(0, e.y)).x, f = texture(tW, uv - vec2(0, e.y)).x;
  float v = c.w + ((a + b + d + f) * .25 - c.x) * .55;
  v *= .984;
  v -= c.x * .012;
  vec2 q = (uv - uPush.xy) * vec2(uAsp, 1.);
  v += uPush.z * exp(-dot(q, q) / (uPush.w * uPush.w));
  float h = c.x + v;
  h *= .997;
  o = vec4(h, (a - b) * .5, (d - f) * .5, v);
}`;
