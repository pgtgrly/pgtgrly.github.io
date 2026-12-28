/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two brass sconces and their candles, made once and kept as cut-outs.
import { HEAD } from './common.js';

// a brass sconce and its candle, kept as a cut-out
export const CANDLE = `${HEAD}
layout(location = 0) out vec4 oA;
layout(location = 1) out vec4 oL;
layout(location = 2) out vec4 oR;
uniform vec4 uSc;
uniform float uSide; // x, y of the wick, scale, length of arm
vec3 gE(vec3 N, vec3 rd, vec3 a, float r) {
  vec3 R = reflect(rd, N);
  float f = pow(1. - sat(-dot(N, rd)), 5.);
  return envS(R, r) * (a + (1. - a) * f);
}
float px_;
vec4 turn_(vec2 q, float r, float dr) {
  float n = q.x / r;
  return vec4(normalize(vec3(n, -dr, sqrt(max(.001, 1. - n * n)))),
    smoothstep(px_ * .7, -px_ * .7, abs(q.x) - r));
}
void put(vec4 k, vec3 a, vec3 l, vec3 r) {
  oA = mix(oA, vec4(a, 1.), k.w);
  oL = mix(oL, vec4(l, 1.), k.w);
  oR = mix(oR, vec4(r, 1.), k.w);
}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  vec3 rd = ray(px);
  oA = oL = oR = vec4(0);
  vec2 q = (px - uSc.xy) * vec2(1, -1) / uSc.z;
  px_ = 1. / (uSc.z * uDpr);
  float arm = uSc.w;
  // q: 0,0 is the wick; one unit is the width of a candle
  vec3 mine = vec3(1.);
  float wax = -3.6, cup = wax - .05;
  // the arm: an S of brass, going back to the piano
  if (arm != 0.) {
    float s = sign(arm);
    vec2 e = vec2(-arm, cup - 1.55), st = vec2(0, cup - .62);
    float best = 9.;
    vec2 dir = vec2(1, 0), near = st;
    vec2 pr = st;
    for (int i = 1; i <= 22; i++) {
      float t = float(i) / 22.;
      vec2 c = mix(st, e, t);
      c.y += -1.35 * sin(t * PI) * (1. - t * .35) + .55 * sin(t * PI * 2.);
      vec2 d = c - pr, g = q - pr;
      float h = sat(dot(g, d) / dot(d, d));
      vec2 z = g - d * h;
      float l = length(z);
      if (l < best) {
        best = l;
        dir = normalize(d);
        near = z;
      }
      pr = c;
    }
    float r = .115;
    float n = dot(near, vec2(-dir.y, dir.x)) / r;
    vec3 N = normalize(vec3(vec2(-dir.y, dir.x) * n, sqrt(max(.001, 1. - n * n))));
    vec4 k = vec4(N, smoothstep(px_ * .7, -px_ * .7, best - r));
    vec3 b = vec3(.93, .66, .29);
    float up = sat(N.y) * exp(-length(q - st) * .35);
    put(k, gE(N, rd, b, .16), b * (uSide < 0. ? 1. : 0.) * (up * 5. + pow(sat(N.y), 12.) * 6.),
      b * (uSide > 0. ? 1. : 0.) * (up * 5. + pow(sat(N.y), 12.) * 6.));
    // a rose where it meets the wood
    vec2 g = q - e;
    float ro = length(g * vec2(1.5, 1.));
    float rr = .62;
    vec3 N3 = normalize(vec3(g / rr * (1. + .8 * cos(ro * 17.)), .8));
    put(vec4(N3, smoothstep(px_, -px_, ro - rr)), gE(N3, rd, b, .2), b * (uSide < 0. ? .8 : .1) * sat(N3.y),
      b * (uSide > 0. ? .8 : .1) * sat(N3.y));
  }
  // the cup and drip pan
  {
    float y = q.y - cup;
    float r = y > -.10 ? 1.05 - .25 * y : y > -.62 ? mix(.20, .60, smoothstep(-.62, -.10, y)) : 0.;
    if (y < .16 && y > -.62 && r > 0.) {
      float dr = y > -.10 ? (y > .05 ? -2. : .9) : 1.5;
      vec4 k = turn_(q, r, -dr);
      vec3 b = vec3(.93, .66, .29);
      float t = sat(k.y + .35);
      vec3 own = b * (1.8 * t + 7. * pow(sat(k.y), 6.));
      put(k, gE(k.xyz, rd, b, .14), uSide < 0. ? own : b * .05, uSide > 0. ? own : b * .05);
    }
  }
  // the candle: warm all through near the top
  {
    float y = q.y;
    float rn = .47 + .03 * ns(vec2(y * 3. + uSide * 9., q.x * 2.))
      + .05 * smoothstep(-.9, -.3, y) * (ns(vec2(q.x * 6. + 3., 2.)) - .4);
    float lip = -.32 + .10 * cos(q.x * 5. + uSide) + .05 * sin(q.x * 13.);
    if (y < lip && y > wax) {
      vec4 k = turn_(q, rn, 0.);
      float g = exp((y - lip) * .95);
      float run = smoothstep(.42, .6, ns(vec2(q.x * 7. + uSide * 5., y * .6 + 3.)));
      vec3 al = vec3(.90, .82, .66) * (.86 + .24 * run);
      vec3 am = al * envS(k.xyz, .8) * 1.3;
      vec3 own = vec3(1., .52, .17) * (g * 3.4 + .13) * (.55 + .45 * k.z)
        + vec3(1., .7, .4) * pow(sat(k.z), 18.) * .12;
      vec3 oth = al * .10 * sat(-k.x * uSide + .3);
      put(k, am, uSide < 0. ? own : oth, uSide > 0. ? own : oth);
    }
    // the melted pool and the wick
    float d = length((q - vec2(0, -.33)) * vec2(1., 3.2)) - .40;
    if (d < 0.) {
      vec3 own = vec3(1., .62, .24) * (2.2 + 2. * sat(-d * 3.));
      put(vec4(0, 0, 1, smoothstep(0., -px_ * 2., d) * .85), vec3(.05), uSide < 0. ? own : vec3(.02),
        uSide > 0. ? own : vec3(.02));
    }
    float wk = max(abs(q.x - .05 * sin(q.y * 9.)) - .035, abs(q.y + .14) - .20);
    put(vec4(0, 0, 1, smoothstep(px_, -px_, wk)), vec3(.004), vec3(.02, .006, .002), vec3(.02, .006, .002));
  }
}`;

export const STAMP = `#version 300 es
precision highp float;
uniform vec2 uOffset;
uniform sampler2D tA, tL, tR;
layout(location = 0) out vec4 a;
layout(location = 1) out vec4 b;
layout(location = 2) out vec4 c;
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy) - ivec2(uOffset);
  a = texelFetch(tA, here, 0);
  b = texelFetch(tL, here, 0);
  c = texelFetch(tR, here, 0);
  b.a = a.a;
  c.a = a.a;
  if (a.a < .004) discard;
}`;
