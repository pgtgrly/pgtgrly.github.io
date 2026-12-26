/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hammers, felt, strings and the iron plate, seen through the open front.
import { HEAD, LIGHT } from './common.js';

// hammers, felt, strings and the iron plate
export const ACT = `${HEAD}
${LIGHT}
uniform sampler2D tK;
uniform float uYa, uOf, uYp, uCut;
const float S = .54;
vec4 st(float h) {
  int n = 60 + int(h) + int(h < 0. ? uOf : -uOf);
  return texelFetch(tK, ivec2(clamp(n, 0, 127), 2), 0);
}
int id;
float bx(vec3 p, vec3 b, float r) {
  vec3 a = abs(p) - b + r;
  return length(max(a, 0.)) + min(max(a.x, max(a.y, a.z)), 0.) - r;
}
float cap(vec3 p, vec3 a, vec3 b, float r) {
  vec3 q = p - a, d = b - a;
  return length(q - d * sat(dot(q, d) / dot(d, d))) - r;
}
float map(vec3 p) {
  float d = 1e3, e;
  id = 0;
  float c = floor(p.x / S);
  for (int i = 0; i < 2; i++) {
    float h = i == 0 ? c : c + (fract(p.x / S) > .5 ? 1. : -1.);
    vec4 k = st(h);
    vec3 q = vec3(p.x - (h + .5) * S, p.y - (uYa - 3.1), p.z + 2.5);
    q.x += (h11(h + 9.) - .5) * .02;
    vec3 z = q;
    z.yz = rot(k.x) * z.yz;
    e = cap(z, vec3(0), vec3(0, 2.75, 0), .052);
    if (e < d) {
      d = e;
      id = 1;
    }
    e = bx(z - vec3(0, 3.08, -.02), vec3(.115, .43, .20), .05);
    if (e < d) {
      d = e;
      id = 2;
    }
    vec3 f = z - vec3(0, 3.08, -.52);
    float ff = (length(f * vec3(1., 1. / .50, 1. / .86)) - 1.);
    vec3 fe = f / vec3(1., .50, .80);
    ff = (length(fe.yz) - 1.) * .46;
    ff = max(ff, abs(f.x) - .17);
    ff = max(ff, z.z - .10);
    if (ff < d) {
      d = ff;
      id = 3;
    }
    // back check, its wire, and the tape
    e = cap(q, vec3(0, .2, .75), vec3(0, 1.15, .62), .022);
    if (e < d) {
      d = e;
      id = 4;
    }
    e = bx(q - vec3(0, 1.30, .58), vec3(.13, .17, .075), .03);
    if (e < d) {
      d = e;
      id = 5;
    }
    // damper
    e = bx(q - vec3(0, 1.75 - k.w * .10, -1.95), vec3(.14, .36, .12), .03);
    if (e < d) {
      d = e;
      id = 6;
    }
  }
  e = length(vec2(p.y - (uYa - 1.30), p.z + 1.92)) - .15;
  if (e < d) {
    d = e;
    id = 7;
  }
  e = bx(p - vec3(p.x, uYa - 2.55, -1.6), vec3(1., .20, .42), .06);
  if (e < d) {
    d = e;
    id = 8;
  }
  return d;
}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  vec3 rd = ray(px), E = vec3(0, 0, D);
  float t = (D + .6 - 1.2) / (-rd.z), far = (D + 4.95) / (-rd.z);
  bool hit = false;
  for (int i = 0; i < 40; i++) {
    float d = map(E + rd * t);
    if (d < .004 * 1.) {
      hit = true;
      break;
    }
    t += d * .92;
    if (t > far) break;
  }
  if (hit) {
    vec3 P = E + rd * t;
    map(P);
    int I = id;
    vec2 e = vec2(.008, 0);
    float d0 = map(P);
    vec3 N = normalize(vec3(map(P + e.xyy), map(P + e.yxy), map(P + e.yyx)) - d0);
    float ao = 1.;
    for (int i = 1; i < 4; i++) {
      float h = .10 * float(i * i);
      ao -= (h - map(P + N * h)) * .55 / float(i);
    }
    ao = clamp(ao, .12, 1.);
    float s0 = 1., s1 = 1.;
    for (int i = 0; i < 2; i++) {
      vec3 L = (i == 0 ? uC0 : uC1) - P;
      float l = length(L);
      L /= l;
      float s = 1., q = .10;
      for (int j = 0; j < 9; j++) {
        float d = map(P + N * .02 + L * q);
        s = min(s, 7. * d / q);
        q += clamp(d, .10, .7);
        if (s < .02 || q > l) break;
      }
      s = sat(s);
      if (i == 0) s0 = s;
      else s1 = s;
    }
    Mat m;
    float g = fb(P.xy * vec2(9., 1.5) + h11(floor(P.x / S)) * 30.);
    if (I == 1) m = Mat(vec3(.62, .42, .22) * (.75 + .5 * g), .45, 0., .5);
    else if (I == 2) m = Mat(vec3(.40, .17, .075) * (.7 + .6 * g), .5, 0., .35);
    else if (I == 3) {
      float w = ns(P.zy * vec2(30., 46.));
      m = Mat(mix(vec3(.80, .74, .62), vec3(.60, .10, .075), smoothstep(-2.62, -2.56, P.z) * 0.)
        * (.80 + .34 * w), .95, 0., 0.);
    } else if (I == 4) m = Mat(vec3(.75, .72, .66), .25, 1., 0.);
    else if (I == 5) m = Mat(mix(vec3(.80, .70, .50), vec3(.55, .06, .045), step(uYa - 1.86, P.y))
      * (.8 + .3 * ns(P.xy * 40.)), .9, 0., 0.);
    else if (I == 6) m = Mat(mix(vec3(.015), vec3(.78, .74, .66), step(P.z, -4.50)), .35, 0., .6);
    else if (I == 7) m = Mat(vec3(.52, .035, .03) * (.7 + .5 * ns(P.xy * vec2(26., 40.))), .97, 0., 0.);
    else m = wood(P.yx, vec3(.09, .028, .012), vec3(.34, .12, .045));
    lit(P, N, rd, m, ao, s0, s1);
    return;
  }
  // behind: spruce, plate, strings
  vec3 P = E + rd * (D + 5.3) / (-rd.z);
  float sl = P.x < 0. ? .10 : -.05;
  float xs = P.x + (P.y - uYa) * sl;
  vec3 N = vec3(0, 0, 1);
  Mat m;
  float ao = 1.;
  float sh0 = 1., sh1 = 1.;
  {
    for (int i = 0; i < 2; i++) {
      vec3 L = (i == 0 ? uC0 : uC1) - P;
      L /= length(L);
      float s = 1., q = .5;
      for (int j = 0; j < 7; j++) {
        float d = map(P + L * q);
        s = min(s, 3.6 * d / q + .12);
        q += clamp(d, .25, .9);
      }
      if (i == 0) sh0 = sat(s);
      else sh1 = sat(s);
    }
  }
  float top = P.y - uYp;
  if (top > 0.) { // cast iron, painted gold, with the tuning pins standing in it
    float n = fb(P.xy * 17.);
    m = Mat(vec3(.78, .53, .19) * (.55 + .55 * n), .46, .85, 0.);
    N = normalize(vec3((ns(P.xy * 31.) - .5) * .34, (ns(P.xy * 31. + 9.) - .5) * .34, 1.));
    vec2 g = vec2(P.x / S * 1.5, top / .62);
    float row = floor(g.y);
    g.x += row * .5;
    vec2 c = fract(g) - .5;
    vec2 id2 = floor(g);
    if (top > .5) {
      vec2 q = c * vec2(S / 1.5, .62);
      float r = length(q);
      ao *= smoothstep(.10, .24, r) * .6 + .4;
      float a = h21(id2) * 3.1;
      vec2 k = abs(rot(a) * q);
      if (r < .105) {
        float sq = max(k.x, k.y);
        N = sq < .062 ? vec3(0, 0, 1) : normalize(vec3(q / .105 * .8, .55));
        m = Mat(sq < .062 ? vec3(.62, .66, .72) : vec3(.40, .42, .46), sq < .062 ? .18 : .30, 1., 0.);
        if (r > .075) m.a *= .6 + .8 * step(.5, fract(atan(q.y, q.x) * .5 + r * 30.));
      }
    } else {
      float k = (top - .25) / .25;
      N = normalize(vec3(0, k * 1.2, .8));
      m = Mat(vec3(.75, .74, .70), .16, 1., 0.);
      ao = 1.;
    }
  } else {
    float g = fb(vec2(xs * 9. + fb(P.xy * .7) * 1.6, P.y * .22));
    m = Mat(mix(vec3(.30, .155, .055), vec3(.56, .33, .135), g) * (.88 + .24 * ns(vec2(xs * 70., P.y * .8))),
      .36, 0., .30);
    ao = .55 + .45 * smoothstep(0., -1.6, top);
    // a rib of the plate crossing
    float b = abs(P.x - (P.x < 0. ? -1. : 1.) * (uHp + 3.9) - (P.y - uYa) * .22) - .17;
    if (b < 0. && uPh < .5) {
      m = Mat(vec3(.78, .53, .19) * (.6 + .5 * fb(P.xy * 17.)), .42, .85, 0.);
      N = normalize(vec3((P.x - (P.x < 0. ? -1. : 1.) * (uHp + 3.9) - (P.y - uYa) * .22) / .17 * .8, 0, 1));
    }
  }
  lit(P, N, rd, m, ao, sh0, sh1);
  // strings, three to a note, copper wound in the bass
  {
    vec3 Q = E + rd * (D + 4.75) / (-rd.z);
    float xq = Q.x + (Q.y - uYa) * sl, h = floor(xq / S);
    bool bass = h < -2.;
    vec4 k = st(h);
    float c = fract(xq / S) - .5, cnt = bass ? 2. : 3.;
    float broken = uCut > 0. && h11(h + 3.) < uCut && h < -1. ? 1. : 0.;
    for (float i = 0.; i < cnt; i++) {
      float x0 = (i - (cnt - 1.) * .5) * (bass ? .20 : .15) * S / .54 / S * .54;
      float r = bass ? .038 : .016, pxw = 1.15 / (uU * uDpr);
      float am = k.z * .085 * sin(PI * sat((uYp - Q.y) / 9.));
      float w = max(r, pxw * .6) + am;
      float dx = (c * S - x0 * 1.);
      if (broken > .5) {
        float cut = uYa + .9 + h11(h + i) * 1.4;
        if (Q.y < cut + .25 && Q.y > uYa - 9.) {
          float v = cut - Q.y;
          dx += .35 * sin(v * 7. + i * 2. + h) * smoothstep(-.3, .6, v) * (.3 + .3 * v);
          if (v > .9) continue;
        }
      }
      float cv = smoothstep(w + pxw * .7, w - pxw * .7, abs(dx)) * min(1., r / max(w * .62, pxw * .6));
      if (cv < .004) continue;
      float n = clamp(dx / w, -1., 1.) * .95 * smoothstep(.9, 2.2, r / pxw);
      vec3 N2 = normalize(vec3(n, bass ? .07 * sin(Q.y * uU * 1.1) * smoothstep(1., 2., r / pxw) : 0.,
        sqrt(1. - n * n)));
      vec4 a = oA, b = oL, cc = oR;
      Mat q = Mat(bass ? vec3(.86, .42, .22) : vec3(.80, .80, .78), .24, 1., 0.);
      lit(Q, N2, rd, q, 1., max(sh0, .45), max(sh1, .45));
      oA = mix(a, oA, cv);
      oL = mix(b, oL * 1.5, cv);
      oR = mix(cc, oR * 1.5, cv);
    }
  }
}`;
