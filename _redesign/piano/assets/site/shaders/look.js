/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything together: flames, reflections, bloom, smoke and film.
import { HEAD } from './common.js';

export const SUM = `uniform sampler2D tA, tL, tR;
uniform vec4 uF0, uF1;
uniform vec2 uLit;
uniform float uAmb, uFlash, uBoom, uHurt;
uniform vec4 uSpark, uBo;
uniform sampler2D tU, tV, tW;
uniform float uPan, uP2;
uniform vec4 uZc;
uniform float uZz, uZm;
uniform sampler2D tX, tY, tZ, tI;
vec3 flame(vec2 px, vec4 f, float on, float seed) {
  if (on < .01) return vec3(0);
  vec2 q = (px - f.xy) * vec2(1, -1) / f.z;
  if (abs(q.x) > 9. || q.y < -7. || q.y > 11.) return vec3(0);
  float h = 1.9 * (.72 + .28 * on) * (1. + .07 * sin(uT * 11. + seed * 5.) + .05 * sin(uT * 23.7 + seed)),
    y = q.y / h;
  float sway = f.w * y * y * 1.5 + (ns(vec2(uT * 1.6 + seed * 7., y * 1.3 - uT * 1.9)) - .5) * .55 * y * y * on;
  float x = q.x - sway;
  float w = .40 * pow(sat(y + .10), .42) * pow(sat(1. - y), .72) * 1.55;
  float d = abs(x) / max(w, .001);
  float b = smoothstep(1., .30, d) * step(-.10, y) * step(y, 1.);
  float core = smoothstep(.95, .1, d) * smoothstep(-.02, .30, y) * smoothstep(1.02, .55, y);
  vec3 c = vec3(1., .40, .08) * b * 2.6 + vec3(1., .78, .40) * core * 9.;
  c *= smoothstep(-.10, .16, y);
  c += vec3(.05, .16, .9) * b * smoothstep(.24, -.04, y) * 1.5;
  float r = length((q - vec2(sway * .4, h * .42)) * vec2(1., .8));
  c += vec3(1., .46, .14) * (.52 / (1. + r * r * 1.25) + .10 / (1. + r * .9)) * smoothstep(9., 4., r);
  return c * on;
}
vec3 star(vec2 px, vec4 s) {
  vec2 q = px - s.xy;
  float r = length(q) / s.z;
  if (s.w <= 0. || r > 9.) return vec3(0);
  float a = atan(q.y, q.x), k = 0.;
  for (int i = 0; i < 3; i++) {
    float b = float(i) * 1.0472 + uT * 2.;
    vec2 z = vec2(cos(b), sin(b));
    float al = abs(dot(q, z)), ac = abs(dot(q, vec2(-z.y, z.x)));
    k += smoothstep(.20, .05, ac / s.z) * smoothstep(1.15, .85, al / s.z);
  }
  float sp = 0.;
  for (int i = 0; i < 9; i++) {
    float f = float(i), ph = fract(uT * 1.9 + f * .37), an = f * 2.4 + floor(uT * 1.9 + f * .37) * 1.7;
    vec2 p = vec2(cos(an), sin(an)) * ph * s.z * 4.6 + vec2(0, ph * ph * s.z * 2.6);
    sp += exp(-dot(q - p, q - p) / (s.z * s.z * .020)) * (1. - ph);
  }
  return (vec3(1., .90, .68) * min(k, 1.6) * 5. + vec3(1., .55, .18) * sp * 6.
    + vec3(1., .48, .14) * .9 / (1. + r * r * 1.6)) * s.w;
}
vec3 sum(vec2 p, vec2 px) {
  vec3 A, L, R;
  if (px.y > uR.y && uP2 > 0.) {
    vec2 q = vec2(px.x / uR.x, 1. - (px.y - uR.y) / uP2);
    A = texture(tU, q).rgb;
    L = texture(tV, q).rgb;
    R = texture(tW, q).rgb;
  } else {
    A = texture(tA, p).rgb;
    L = texture(tL, p).rgb;
    R = texture(tR, p).rgb;
  }
  const vec3 w = vec3(1., .63, .34);
  return A * uAmb + (L * uLit.x + R * uLit.y) * w + (A * 2. + L + R) * uFlash * vec3(1., .66, .36);
}
vec3 comp(vec2 px) {
  vec2 p = vec2(px.x / uR.x, 1. - px.y / uR.y);
  vec3 c = sum(p, px);
  float ly = uEye - uYl * uU, l1 = uEye - uYl * uU * D / (D - 1.5);
  if (px.y > ly && px.y < l1) { // the ledge is a mirror lying down
    float s = (uEye - px.y) / uU;
    float z = D - D * uYl / s;
    float k = (px.y - ly);
    vec2 g = vec2(px.x + (ns(px * vec2(.05, .4)) - .5) * 1.5, ly - k * 2.6 - 1.);
    vec3 r = vec3(0);
    for (int i = -1; i < 2; i++) {
      vec2 h = g + vec2(float(i) * 2., -abs(float(i)) * k * .3);
      r += sum(vec2(h.x / uR.x, 1. - h.y / uR.y), h) + flame(h, uF0, uLit.x, 1.) + flame(h, uF1, uLit.y, 2.);
    }
    c += r / 3. * (.50 * smoothstep(l1, l1 - 6., px.y));
  }
  return c;
}
vec3 lights(vec2 px) {
  vec3 c = flame(px, uF0, uLit.x, 1.) + flame(px, uF1, uLit.y, 2.);
  if (uSpark.w > 0.) c += star(px, uSpark);
  return c;
}
// while the camera is flying through the paper: the room, the sheet drawn again from near by, and what is behind the hole
vec3 fly(vec2 p, vec2 px) {
  vec3 through = textureLod(tI, p, 0.).rgb;
  if (uZz >= uZm) return through;
  vec2 q = uZc.xy + (px - uZc.zw) / uZz;
  vec4 a = texture(tX, p);
  vec3 c;
  if (a.a < 0.) c = comp(q);
  else {
    const vec3 w = vec3(1., .63, .34);
    c = a.rgb * uAmb + (texture(tY, p).rgb * uLit.x + texture(tZ, p).rgb * uLit.y) * w;
    c += through * a.a * smoothstep(1.3, 6., uZz);
  }
  return c + lights(q) * smoothstep(9., 3., uZz);
}`;

export const GLOW = `${HEAD}
${SUM}
out vec4 o;
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR + vec2(0, uPan);
  o = vec4(min(uZz > 1. ? fly(uv, px) : comp(px) + lights(px), vec3(24.)), 1.);
}`;

export const LOOK = `${HEAD}
${SUM}
uniform sampler2D tG;
uniform float uStill;
out vec4 o;
vec3 film(vec3 x) {
  x *= .92;
  return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.);
}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  if (uFlash > .01 || uHurt > .01) px += vec2(sin(uT * 71.), cos(uT * 63.)) * uHurt * 5.;
  px.y += uPan;
  vec3 c = uZz > 1. ? fly(uv, px) : comp(px);
  // dust in the candle light
  if (uStill < .5 && uZz <= 1.) {
    for (int k = 0; k < 2; k++) {
      float s = k == 0 ? 120. : 74.;
      vec2 g = px + vec2(uT * (4. + float(k) * 3.), uT * (-6. + float(k) * 9.)
        + 14. * sin(uT * .23 + px.x * .01));
      vec2 id = floor(g / s), f = (fract(g / s) - .5) * s;
      float h = h21(id + float(k) * 17.);
      if (h > .60) {
        vec2 o2 = (vec2(h21(id + 3.), h21(id + 7.)) - .5) * s * .7;
        float r = length(f - o2), tw = .5 + .5 * sin(uT * (.6 + h) + h * 40.);
        float n0 = exp(-dot(px - uF0.xy, px - uF0.xy) / 70000.) * uLit.x,
          n1 = exp(-dot(px - uF1.xy, px - uF1.xy) / 70000.) * uLit.y;
        c += vec3(1., .62, .28) * (n0 + n1) * tw * smoothstep(1.5 + float(k), .2, r) * .8;
      }
    }
  }
  vec2 p = vec2(px.x / uR.x, 1. - (px.y - uPan) / uR.y);
  vec3 g = textureLod(tG, p, 1.5).rgb * .30 + textureLod(tG, p, 3.).rgb * .30
    + textureLod(tG, p, 4.5).rgb * .24 + textureLod(tG, p, 6.).rgb * .16;
  c = c * .90 + g * .20 + max(g - .55, 0.) * .16;
  if (uZz <= 1.) c += lights(px);
  // smoke, when something has gone off among the strings
  if (uZz <= 1. && uBoom > 0. && uBoom < 7.) {
    vec2 q = (px - uBo.xy) / uBo.z;
    q.y += uBoom * .32;
    float s = .7 + uBoom * .75, d = length(q) / s;
    float n = fb(q * 3.1 / s + vec2(0., uBoom * .6)) + .5 * fb(q * 7. / s - uBoom * .3);
    float a = smoothstep(1.15, .25, d + (.55 - n) * 1.1) * exp(-uBoom * .55) * min(1., uBoom * 9.);
    vec3 sm = vec3(.30, .25, .21) * (.35 + .9 * n) * (.4 + uLit.x * .5 + uLit.y * .3)
      + vec3(1., .35, .06) * 5. * exp(-uBoom * 5.) * n;
    c = mix(c, sm, a * .92);
  }
  vec2 v = uv - .5;
  c *= 1. - dot(v, v) * .62;
  c = film(c);
  c = pow(c, vec3(.88)) * 1.;
  c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, 1.06);
  c += (h21(px * uDpr + fract(uT) * (1. - uStill) * 91.) - .5) * .022;
  o = vec4(c, 1.);
}`;
