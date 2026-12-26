/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The keyboard: its shape, what it is made of, and the letter tiles that land on it.
import { HEAD, LIGHT } from './common.js';

// one key and all its neighbours: what they are and what they are made of
export const KEYFN = `uniform sampler2D tK, tAb;
uniform float uTile[8], uLate[8]; // each letter tile: how far it has landed, and whether it came after the bang
uniform vec3 uOn; // how many tiles, the key the first one is on, and how many keys apart they are
const float ZB = 1.5, YK = -9.6;
float dw(float w) {
  return texelFetch(tK, ivec2(int(w) + 40, 0), 0).x;
}
bool none(float m) {
  return m < .5 || abs(m - 3.) < .5;
}
// which tile sits on this key, or -1
float tileOn(float k) {
  float n = (k - uOn.y) / uOn.z;
  return n > -.5 && n < uOn.x - .5 && abs(n - floor(n + .5)) < .01 ? floor(n + .5) : -1.;
}
int id;
float cell;
float bx(vec3 p, vec3 b, float r) {
  vec3 a = abs(p) - b + r;
  return length(max(a, 0.)) + min(max(a.x, max(a.y, a.z)), 0.) - r;
}
float map(vec3 p) {
  float w = floor(p.x), f = p.x - w, d = 1e3, e;
  id = 0;
  for (int i = 0; i < 2; i++) {
    float k = i == 0 ? w : w + (f > .5 ? 1. : -1.);
    float a = dw(k);
    vec3 q = p;
    q.x -= k + .5;
    q.y += a * .40 * (p.z + 7.) / 13.2;
    e = bx(q - vec3(0, -.62, 2.85), vec3(.480, .62, 3.37), .045);
    if (e < d) {
      d = e;
      id = 1;
      cell = k;
    }
    float n = tileOn(k);
    if (n > -.5) {
      float u = uTile[int(n)];
      if (u > 0.) {
        float y = (1. - u) * (1. - u) * 9.;
        e = bx(q - vec3(-(k * .022 + .05) * uPh, .075 + y, 5.02),
          vec3(mix(.43, .36, uPh), .085, mix(.50, .43, uPh)), .07);
        if (e < d) {
          d = e;
          id = 3;
          cell = k;
        }
      }
    }
  }
  float b = floor(p.x + .5), m = mod(b, 7.);
  if (!none(m)) {
    float of = m < 1.5 ? -.10 : m < 2.5 ? .10 : m < 4.5 ? -.13 : m < 5.5 ? 0. : .13;
    float a = texelFetch(tK, ivec2(int(b) + 40, 1), 0).x;
    vec3 q = p;
    q.x -= b + of;
    q.y += a * .36 * (p.z + 6.) / 10.;
    float hy = sat(q.y / .50), hw = mix(.285, .205, hy), zf = mix(4.06, 3.74, hy * hy);
    vec3 g = vec3(abs(q.x) - hw, abs(q.y) - .50, max(q.z - zf, -q.z - .6)) + .055;
    e = (length(max(g, 0.)) + min(max(g.x, max(g.y, g.z)), 0.) - .055) * .93;
    if (e < d) {
      d = e;
      id = 2;
      cell = b;
    }
  }
  return d;
}
vec3 nrm(vec3 p) {
  vec2 e = vec2(.006, 0);
  float d = map(p);
  return normalize(vec3(map(p + e.xyy), map(p + e.yxy), map(p + e.yyx)) - d);
}
Mat stuff(vec3 q, vec3 N, int I, float k) {
  if (I == 1) {
    float a = h11(k + 50.), g = ns(vec2(q.x * 46. + k * 7., q.z * .9)) * .6
      + ns(vec2(q.x * 120., q.z * 2.)) * .4;
    vec3 c = mix(vec3(.86, .79, .65), vec3(.74, .64, .46), a * .55
      + .35 * fb(vec2(q.x * 2. + k * 3., q.z * .7)));
    c *= .90 + .16 * g;
    c *= 1. - .10 * smoothstep(3.6, 2., q.z);
    float wear = exp(-pow((q.z - 5.1) / .8, 2.));
    c = mix(c, vec3(.90, .84, .71), wear * .4);
    c *= 1. - .55 * smoothstep(.022, .006, abs(q.z - 4.32));
    if (N.z > .6) c = q.y < -.16 ? vec3(.30, .17, .08) * (.7 + .5 * fb(vec2(q.x * 20., q.y * 3.))) : c * .9;
    return Mat(c, mix(.34, .20, wear), 0., .5);
  }
  if (I == 2) return Mat(vec3(.013, .011, .011) * (1. + .8 * ns(vec2(q.x * 70., q.z * 1.5))), .30, 0., .75);
  float n = tileOn(k);
  vec2 t = vec2(q.x - k - .5 + (k * .022 + .05) * uPh, q.z - 5.02) / mix(vec2(.43, .50), vec2(.36, .43), uPh);
  float A = texture(tAb, vec2((n + .5 + t.x * .5) / 8., .5 + t.y * .5)).r;
  vec3 c = uLate[int(n)] < .5 ? vec3(.93, .92, .88) : vec3(.96, .62, .10);
  return Mat(mix(c, vec3(.03, .07, .24), smoothstep(.35, .65, A) * step(.5, N.y)), .25, 0., .8);
}`;

// the keyboard, and the lacquered board behind it that mirrors the keys
export const KEYS = `${HEAD}
${LIGHT}
${KEYFN}
uniform int uAA;
bool march(vec3 o, vec3 d, out float t, float t0, float t1, int n) {
  t = t0;
  for (int i = 0; i < 44; i++) {
    if (i >= n) break;
    float e = map(o + d * t);
    if (e < .0035) {
      return true;
    }
    t += e * .95;
    if (t > t1) return false;
  }
  return false;
}
float shade_(vec3 P, vec3 N, vec3 C) {
  vec3 L = C - P;
  float l = length(L);
  L /= l;
  float s = 1., q = .05;
  for (int j = 0; j < 14; j++) {
    vec3 r = P + N * .012 + L * q;
    if (r.y > .62) break;
    float d = map(r);
    s = min(s, 9. * d / q);
    q += clamp(d, .05, .5);
    if (s < .01) break;
  }
  return sat(s);
}
void one(vec2 px) {
  vec3 rd = ray(px), E = vec3(0, 0, D), O = E - vec3(0, YK, ZB);
  float a = (.56 - O.y) / rd.y, b = (-1.35 - O.y) / rd.y, back = -O.z / rd.z, t;
  vec3 C0 = uC0 - vec3(0, YK, ZB), C1 = uC1 - vec3(0, YK, ZB);
  bool any = march(O, rd, t, max(a, 0.), min(b, back), 44);
  if (any && (O + rd * t).z > 0.) {
    vec3 q = O + rd * t;
    map(q);
    int I = id;
    float k = cell;
    vec3 N = nrm(q);
    float ao = 1.;
    for (int i = 1; i < 4; i++) {
      float h = .07 * float(i * i);
      ao -= (h - map(q + N * h)) * .75 / float(i);
    }
    ao = clamp(ao, .06, 1.);
    ao *= mix(.35, 1., smoothstep(0., 1.1, q.z));
    Mat m = stuff(q, N, I, k);
    lit(q + vec3(0, YK, ZB), N, rd, m, ao, shade_(q, N, C0), shade_(q, N, C1));
    if (I == 1 && N.z > .7) {
      oA *= .8;
    }
    return;
  }
  vec3 P = O + rd * back;
  float top = uYl - YK; // the board
  if (P.y < .13 && P.y > -.4) {
    Mat m = Mat(vec3(.42, .02, .022) * (.6 + .6 * ns(P.xy * vec2(30., 44.))), .97, 0., 0.);
    lit(P + vec3(0, YK, ZB), normalize(vec3(0, .5, 1)), rd, m, .5, .6, .6);
    return;
  }
  float e = smoothstep(top - .13, top, P.y);
  vec3 N = normalize(vec3(0, .10 + e * 1.6, 1.));
  Mat m = Mat(vec3(.016, .008, .006), .25, 0., 1.);
  float g = fb(vec2(P.x * 1.7, P.y * 6. + 4.));
  m.a *= .6 + .9 * g;
  lit(P + vec3(0, YK, ZB), N, rd, m, .9, 1., 1.);
  vec3 R = reflect(rd, N);
  if (R.y < 0.) {
    float u;
    float a2 = (.56 - P.y) / R.y;
    if (march(P, R, u, max(a2, .05), (-1.2 - P.y) / R.y, 26)) {
      vec3 q = P + R * u;
      map(q);
      int I = id;
      float k = cell;
      vec3 Q = nrm(q);
      Mat w = stuff(q, Q, I, k);
      vec4 A = oA, B = oL, CC = oR;
      lit(q + vec3(0, YK, ZB), Q, R, w, .7, .9, .9);
      float f = .17 + .5 * pow(1. - sat(-dot(N, rd)), 4.);
      oA = A * .8 + oA * f;
      oL = B * .8 + oL * f;
      oR = CC * .8 + oR * f;
    }
  }
}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  if (uAA < 2) {
    one(px);
    return;
  }
  vec4 a = vec4(0), b = a, c = a;
  for (int i = 0; i < 4; i++) {
    vec2 o = (vec2(i&1, i>>1) - .5) * .5 / uDpr;
    one(px + o);
    a += oA;
    b += oL;
    c += oR;
  }
  oA = a * .25;
  oL = b * .25;
  oR = c * .25;
}`;
