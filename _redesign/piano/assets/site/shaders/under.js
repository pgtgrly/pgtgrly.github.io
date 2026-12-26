/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the keys, where the roll ends: the panel is off, so you can see the treadles work the bellows and the bellows turn the wheel.
import { HEAD, LIGHT } from './common.js';

// under the keys, where the roll ends: the panel is off, so you can see the treadles work the bellows and the bellows turn the wheel
export const UNDER = `${HEAD}
${LIGHT}
uniform vec2 uPed;
uniform float uP2, uStep;
const float FL = -20.6;
int id;
vec3 loc;
float bx(vec3 p, vec3 b, float r) {
  vec3 a = abs(p) - b + r;
  return length(max(a, 0.)) + min(max(a.x, max(a.y, a.z)), 0.) - r;
}
float cap(vec3 p, vec3 a, vec3 b, float r) {
  vec3 q = p - a, d = b - a;
  return length(q - d * sat(dot(q, d) / dot(d, d))) - r;
}
vec3 trd(vec3 p, float s, float a) {
  vec3 q = p - vec3(s * 1.95, FL + .42, 5.7);
  q.yz = rot(-(.36 + a)) * q.yz;
  return q + vec3(0, 0, 1.75);
}
float map(vec3 p) {
  float d = p.y - FL, e;
  id = 0;
  float wide = uPh > .5 ? 5.4 : 9.2;
  e = p.z - .2;
  vec3 m = p - vec3(0, -16.45, .2);
  float hole = bx(m, vec3(wide, 2.95, 4.4), .5);
  e = max(e, -hole);
  e = max(e, -p.z - 3.6) * 1.;
  e = min(e, p.z + 3.5);
  if (e < d) {
    d = e;
    id = p.z < -2. ? 5 : 1;
  }
  e = max(abs(hole - .02) - .10, abs(p.z - .24) - .10);
  if (e < d) {
    d = e;
    id = 8;
  }
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? -1. : 1., a = i == 0 ? uPed.x : uPed.y;
    vec3 q = trd(p, s, a);
    e = bx(q, vec3(1.62, .13, 1.90), .08);
    if (e < d) {
      d = e;
      id = 2;
    }
    float rib = .035 * cos(q.z * 13.);
    e = bx(q - vec3(0, .16, 0), vec3(1.36, .07 + rib, 1.60), .05);
    if (e < d) {
      d = e * .8;
      id = 3;
    }
    // bellows: a board that rises and falls on eight folds of leather
    float h = 1.55 + (a - .06) * 4.4, cx = s * (uPh > .5 ? 3.1 : 4.7);
    vec3 b = p - vec3(cx, -19.05, -1.55);
    float top = 2. * h;
    if (p.z < 1.2) {
      float y = b.y;
      float f = abs(fract(y / top * 7.) - .5) * 2.;
      float in_ = .30 * f;
      vec3 w = b - vec3(0, h, 0);
      e = bx(w, vec3((uPh > .5 ? 1.55 : 2.55) - in_, h, 1.15 - in_), .05) * .62;
      if (e < d) {
        d = e;
        id = 9;
        loc = vec3(b.x, y / top * 7., b.z);
      }
      e = bx(b - vec3(0, top + .12, 0), vec3(uPh > .5 ? 1.75 : 2.75, .13, 1.32), .05);
      if (e < d) {
        d = e;
        id = 10;
      }
      e = bx(b - vec3(0, -.12, 0), vec3(uPh > .5 ? 1.75 : 2.75, .13, 1.32), .05);
      if (e < d) {
        d = e;
        id = 10;
      }
      e = cap(p, vec3(s * 1.95, FL + .95 + (a - .06) * 1.2, 2.3),
        vec3(cx - s * (uPh > .5 ? 1.2 : 2.2), -18.95 + top, -.1), .085);
      if (e < d) {
        d = e;
        id = 7;
      }
    }
  }
  // the wheel, with a crank to each side
  {
    vec3 q = p - vec3(0, -16.15, -1.9);
    q.xy = rot(uStep) * q.xy;
    float r = length(q.xy), R = uPh > .5 ? 1.05 : 1.75;
    e = length(vec2(r - R, q.z)) - .15;
    float an = atan(q.y, q.x), k = floor(an / 1.2566 + .5) * 1.2566;
    vec2 z = rot(k) * q.xy;
    e = min(e, max(length(vec2(z.y, q.z)) - .075, abs(z.x - R * .5) - R * .5));
    e = min(e, max(r - .32, abs(q.z) - .30));
    e = min(e, length(q - vec3(R * .55, 0, .30)) - .20);
    if (e < d) {
      d = e;
      id = 7;
    }
  }
  float w = uR.x * .5 / uU, lx = uPh > .5 ? w * .98 : min(w * .985, 15.);
  vec3 l = vec3(abs(p.x) - lx, p.y, p.z - 6.3);
  float y = p.y - FL;
  float r = .52 + .26 * smoothstep(1.2, 3.2, y) + .14 * smoothstep(.12, .0, abs(y - 1.3))
    + .14 * smoothstep(.10, .0, abs(y - 3.6)) + .12 * sin(y * 2.1) * smoothstep(1.4, 2.4, y);
  if (y < 1.1) r = .34;
  e = (length(l.xz) - r) * .7;
  if (e < d) {
    d = e;
    id = 6;
  }
  e = length(vec3(l.x, (y - .46), l.z)) - .46;
  if (e < d) {
    d = e;
    id = 11;
  }
  return d;
}
void main() {
  vec2 px = vec2(uv.x * uR.x, uR.y + (1. - uv.y) * uP2);
  vec3 rd = ray(px), E = vec3(0, 0, D);
  float t = (D - 7.72) / (-rd.z);
  vec3 P = E + rd * t;
  oA = oL = oR = vec4(0, 0, 0, 1);
  float edge = 8.1, y2 = (E + rd * (D - edge) / (-rd.z)).y;
  if (y2 > -12.7 && y2 < -10.42) {
    vec3 Q = E + rd * (D - edge) / (-rd.z);
    float u = (y2 + 11.56) / 1.14;
    float n = sign(u) * smoothstep(.86, 1., abs(u)) * 1.3;
    Mat m = wood(vec2(Q.y * 1.5 + 3., Q.x * .7), vec3(.050, .013, .007), vec3(.22, .062, .025));
    lit(Q, normalize(vec3(0, n + .05, 1.)), rd, m, .95, 1., 1.);
    float ln = smoothstep(.035, .015, abs(abs(u) - .72));
    oA.rgb += ln * vec3(.16, .09, .03);
    oL.rgb *= 1.8;
    oR.rgb *= 1.8;
    return;
  }
  if (P.y > -10.36) {
    float f = fract(P.x);
    float g = smoothstep(0., .035, min(f, 1. - f));
    vec3 c = P.y > -9.86 ? vec3(.76, .68, .52)
      : vec3(.34, .20, .10) * (.7 + .6 * fb(vec2(P.x * 14., P.y * 3.)));
    lit(P, vec3(0, 0, 1), rd, Mat(c, .5, 0., .2), (.2 + .8 * g) * .85, g, g);
    return;
  }
  if (y2 > -10.6) {
    return;
  }
  // down here you are sitting on the floor
  float y0 = uEye + 12.7 * uU * D / (D - edge), room_ = uR.y + uP2 - y0, k = (px.y - y0) / room_;
  E = vec3(0, -12.4, D);
  rd = normalize(vec3((px.x - uR.x * .5) / uU, (.5 - k) * room_ / uU, -D * min(.92, room_ / uU / 9.9)));
  rd.yz = rot(.236) * rd.yz;
  t = (D - 9.6) / (-rd.z);
  bool hit = false;
  for (int i = 0; i < 90; i++) {
    float d = map(E + rd * t);
    if (d < .006) {
      hit = true;
      break;
    }
    t += d * .88;
    if (t > 60.) break;
  }
  if (!hit) return;
  P = E + rd * t;
  map(P);
  int I = id;
  vec3 lc = loc;
  vec2 e = vec2(.012, 0);
  float d0 = map(P);
  vec3 N = normalize(vec3(map(P + e.xyy), map(P + e.yxy), map(P + e.yyx)) - d0);
  float ao = 1.;
  for (int i = 1; i < 5; i++) {
    float h = .16 * float(i * i) * .6;
    ao -= (h - map(P + N * h)) * .42 / float(i);
  }
  ao = clamp(ao, .05, 1.);
  Mat m;
  if (I == 0) { // a worn red carpet
    vec2 c = P.xz * vec2(.52, .60);
    vec2 g = fract(c) - .5, k = floor(c);
    float a = length(g), b = abs(g.x) + abs(g.y);
    vec3 r = vec3(.30, .035, .028);
    r = mix(r, vec3(.055, .045, .11), smoothstep(.02, -.02, abs(b - .40) - .045));
    r = mix(r, vec3(.62, .40, .17), smoothstep(.02, -.02, a - .15) * step(.07, a));
    r = mix(r, vec3(.055, .045, .11), smoothstep(.02, -.02, a - .06));
    r *= .60 + .65 * ns(P.xz * vec2(34., 20.));
    m = Mat(r, .97, 0., 0.);
  } else if (I == 1) m = wood(P.xy, vec3(.045, .012, .006), vec3(.20, .056, .022));
  else if (I == 5) m = wood(P.yx, vec3(.07, .026, .012), vec3(.20, .085, .036));
  else if (I == 2 || I == 8) m = Mat(BRASS * (.8 + .3 * fb(P.xz * 8.)), .24, 1., 0.);
  else if (I == 3) {
    m = Mat(vec3(.022, .020, .019) * (.8 + .8 * ns(P.xz * 40.)), .55, 0., .12);
  } else if (I == 6) m = wood(P.xy, vec3(.050, .013, .007), vec3(.24, .068, .027));
  else if (I == 9) {
    float f = abs(fract(lc.y) - .5) * 2.;
    m = Mat(mix(vec3(.30, .115, .050), vec3(.085, .030, .015), f) * (.65 + .7 * fb(P.xy * vec2(5., 9.)))
      * (.8 + .3 * ns(P.xy * 34.)), .48, 0., .25);
    float st_ = smoothstep(.10, .0, f) * step(.5, fract(P.x * 5.));
    m.a = mix(m.a, vec3(.70, .56, .34), st_ * .6);
  } else if (I == 10) m = wood(P.yx * vec2(2., 1.), vec3(.16, .070, .028), vec3(.44, .23, .095));
  else m = Mat(BRASS, .2, 1., 0.);
  // the light that finds its way down here comes from the front, and there is a lamp in with the works
  vec3 L = normalize(vec3(-3. - P.x * .3, 7., 17.) - vec3(0, P.y - FL, P.z) * .5);
  float s = 1., q = .15;
  for (int j = 0; j < 18; j++) {
    float d = map(P + N * .02 + L * q);
    s = min(s, 7. * d / q);
    q += clamp(d, .1, 1.);
    if (s < .02 || q > 12.) break;
  }
  s = sat(s);
  lit(P, N, rd, m, ao, s, s);
  float bed = mix(.30, 1., smoothstep(1.2, 6., P.z));
  vec3 f = m.a * (1. - m.m * .6) * sat(dot(N, L)) * s * bed;
  vec3 H = normalize(L - rd);
  float sp = pow(sat(dot(N, H)), mix(160., 8., m.r)) * (1. - m.r) * s * 2.;
  oA.rgb = oA.rgb * 1.2 + f * vec3(1., .72, .46) * .62
    + sp * mix(vec3(.5), m.a, m.m) * vec3(1., .72, .46) * bed;
  oL.rgb += f * .55;
  oR.rgb += f * .55;
  vec3 G = vec3(0, -13.9, .55) - P;
  float gd = length(G);
  G /= gd;
  s = 1.;
  q = .12;
  for (int j = 0; j < 12; j++) {
    float d = map(P + N * .02 + G * q);
    s = min(s, 6. * d / q);
    q += clamp(d, .1, .8);
    if (s < .02 || q > gd) break;
  }
  s = sat(s);
  H = normalize(G - rd);
  oA.rgb += (m.a * (1. - m.m * .7) * sat(dot(N, G)) + m.a * m.m * pow(sat(dot(N, H)), 26.) * 2.6
    + (1. - m.m) * pow(sat(dot(N, H)), 50.) * (1. - m.r) * .5) * s * vec3(1., .60, .28) * 78. / (gd * gd + 7.);
}`;
