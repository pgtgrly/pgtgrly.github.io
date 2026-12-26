/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room behind the player, and the parts of the piano that never move.
import { HEAD, LIGHT } from './common.js';

// the dark room behind the player, as the lacquer and the brass see it
export const ENV = `${HEAD}
out vec4 o;
void main() {
  float az = (uv.x - .5) * 2. * PI, el = (uv.y - .5) * PI;
  vec3 d = vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el));
  vec3 c = mix(vec3(.030, .019, .013), vec3(.085, .052, .032), smoothstep(-.5, .7, d.y));
  c += vec3(.10, .045, .018) * exp(-pow(abs(az - 1.3) / .8, 2.) - pow((el - .1) / .7, 2.));
  // a wainscot, a picture rail and frames
  c *= mix(1., .62, step(el, -.12)) * (1. - .35 * smoothstep(.02, .0, abs(el + .12)));
  for (int i = 0; i < 4; i++) {
    float a = -2.6 + float(i) * 1.55, w = .16 + .05 * float(i % 2);
    vec2 q = abs(vec2(az - a, el - .28)) - vec2(w, .20);
    float f = max(q.x, q.y);
    c = mix(c, vec3(.16, .09, .035), smoothstep(.02, .0, abs(f + .015)));
  }
  // the window, dusk outside
  vec2 w = vec2(az + .72, el - .26);
  vec2 q = abs(w) - vec2(.36, .42);
  float in_ = smoothstep(.02, -.01, max(q.x, q.y));
  vec2 g = abs(fract((w + vec2(.36, .42)) / vec2(.24, .28)) - .5);
  float mull = smoothstep(.45, .42, max(g.x, g.y));
  vec3 sky = mix(vec3(.62, .40, .30), vec3(.16, .27, .52), smoothstep(-.35, .35, w.y)) * 1.9;
  c = mix(c, sky * mull + .004, in_);
  // the lamp by the door
  vec2 l = vec2(az - 1.02, el - .12);
  float sh = smoothstep(.02, -.02, max(abs(l.x) - .13 - .07 * (.10 - l.y) / .2, abs(l.y) - .10));
  c += vec3(2.6, 1.35, .48) * sh * (.7 + .3 * smoothstep(.1, -.1, l.y));
  c += vec3(.55, .26, .09) * exp(-dot(l, l) * 7.);
  o = vec4(c * 1.7, 1.);
}`;

// posts, rails and the ledge: things that never move
export const CASE = `${HEAD}
${LIGHT}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  vec3 rd = ray(px), E = vec3(0, 0, D);
  float s = 1. / (-rd.z);
  vec3 P = E + rd * s * D;
  float x = abs(P.x), sg = sign(P.x);
  oA = oL = oR = vec4(0, 0, 0, 1);
  if (P.y < uYl) { // the ledge, flat, going away from you
    float t = (uYl) / rd.y;
    vec3 Q = E + rd * t;
    if (Q.z > 1.5) {
      Q = E + rd * s * (D - 1.5);
    }
    float e = smoothstep(1.36, 1.5, Q.z);
    vec3 N = normalize(vec3(0, 1. - e * .9, .02 + e));
    Mat m = Mat(vec3(.020, .010, .007), .22, 0., 1.);
    float ao = .35 + .65 * smoothstep(0., .8, Q.z);
    lit(Q, N, rd, m, ao, ao, ao);
    return;
  }
  float r0 = uHp + .30, r1 = uHp + 1.18;
  float w = uR.x * .5 / uU;
  if (x > r0 && x < r1) { // the posts beside the roll: reeded, polished
    float u = (x - r0) / (r1 - r0), n = 0.;
    vec3 N;
    float ed = smoothstep(.0, .10, u) * smoothstep(1., .90, u);
    if (u < .16 || u > .84) {
      float k = (u < .5 ? u : u - .84) / .16 * 2. - 1.;
      n = k * .9;
    } else {
      float k = fract((u - .16) / .68 * 3.) * 2. - 1.;
      n = k * .62;
    }
    N = normalize(vec3(n * sg, 0., 1.));
    float gr = u < .16 || u > .84 ? 1. : 1. - .5 * pow(abs(n) / .62, 6.);
    Mat m = wood(vec2(P.x * 1.3, P.y), vec3(.055, .014, .007), vec3(.26, .075, .028));
    lit(P + vec3(0, 0, .3), N, rd, m, gr * .9, gr, gr);
    return;
  }
  if (x > w - .95) {
    float u = (x - (w - .95)) / .95;
    float n = mix(-.9, .25, smoothstep(0., .35, u));
    vec3 N = normalize(vec3(n * sg, 0, 1.));
    Mat m = wood(vec2(P.x * 1.3, P.y + 9.), vec3(.045, .011, .006), vec3(.20, .055, .022));
    lit(P + vec3(0, 0, .3), N, rd, m, .9, .9, .9);
    return;
  }
}`;
