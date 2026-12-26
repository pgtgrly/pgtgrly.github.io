/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// In among the hammers and strings.
import { HEAD } from './common.js';
import { FREE } from './free.js';

export const INSIDE = `${HEAD}
${FREE}
uniform sampler2D tK;
uniform float uCut;
const float S = .58, ZS = -4.85, PV = -5.4;
const vec3 LD = vec3(.257, .514, .8185);
const vec3 LAMP = vec3(-4.2, 5.2, -1.1);
vec4 st(float h) {
  return texelFetch(tK, ivec2(int(clamp(60. + h + uOf, 0., 127.)), 2), 0);
}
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
float rd2(vec2 a, float r) {
  a += r;
  return min(max(a.x, a.y), 0.) + length(max(a, 0.)) - r;
}
float map(vec3 p) {
  float d = 1e3, e;
  id = 0;
  e = bx(p - vec3(p.x, -5.1, -.95), vec3(1., 2., .62), .10);
  if (e < d) {
    d = e;
    id = 8;
  } // the beam in front
  e = bx(p - vec3(p.x, -2.02, -1.72), vec3(1., .30, .24), .07);
  if (e < d) {
    d = e;
    id = 7;
  } // the rail the hammers rest on
  e = bx(p - vec3(p.x, -2.04, -2.06), vec3(1., .24, .12), .05);
  if (e < d) {
    d = e;
    id = 9;
  }
  e = length(vec2(p.y + 3.1, p.z + 3.3)) - .26;
  if (e < d) {
    d = e;
    id = 10;
  }
  float near = max(max(p.y - 1.05, -p.y - 5.6), max(p.z + 1.75, -p.z - 5.1));
  if (near > .6) return min(d, near);
  float c = floor(p.x / S), s = fract(p.x / S) > .5 ? 1. : -1.;
  for (int i = 0; i < 2; i++) {
    float h = c + (i == 0 ? 0. : s);
    vec4 k = st(h);
    float g = h11(h + 3.7);
    vec3 q = p - vec3((h + .5) * S + (g - .5) * .022, PV, -2.42);
    vec3 z = q;
    z.yz = rot(k.x * .56 + (g - .5) * .008) * z.yz;
    e = cap(z, vec3(0, 0, 0), vec3(0, 5.1, 0), .082);
    if (e < d) {
      d = e;
      id = 1;
      loc = z;
    }
    float b = z.y + PV, a = -z.z;
    b = z.y - 5.4;
    float mh = mix(.46, .05, sat((a + .44) / 1.2));
    e = rd2(vec2(max(abs(b) - mh, max(-a - .44, a - .76)), abs(z.x) - .180), .02);
    if (e < d) {
      d = e;
      id = 2;
      loc = vec3(a, b, z.x);
    }
    float fe = (length(vec2(a - .20, b) / vec2(a > .20 ? 1. : .50, .82 - .10 * sat(a))) - 1.) * .50;
    fe = max(fe, -a - .20);
    e = rd2(vec2(fe, abs(z.x) - .212), .045);
    if (e < d) {
      d = e;
      id = 3;
      loc = vec3(a, b, z.x);
    }
    // the damper lets go of the string while the key is down
    vec3 w = q - vec3(0, 3.42, -1.72 + k.w * .13);
    e = bx(w, vec3(.20, .42, .26), .05);
    if (e < d) {
      d = e;
      id = 5;
      loc = w;
    }
    e = bx(w - vec3(0, 0, -.38), vec3(.17, .36, .14), .05);
    if (e < d) {
      d = e;
      id = 6;
      loc = w;
    }
    e = cap(q, vec3(0, 0, -1.5), vec3(0, 3.2, -1.66 + k.w * .13), .028);
    if (e < d) {
      d = e;
      id = 4;
    }
  }
  return d;
}
float shade_(vec3 P, vec3 L, float far, float k) {
  float s = 1., q = .07;
  for (int j = 0; j < 14; j++) {
    float d = map(P + L * q);
    s = min(s, k * d / q);
    q += clamp(d, .07, .55);
    if (s < .02 || q > far) break;
  }
  return sat(s);
}
vec2 sheet(vec3 P) {
  float k = -P.z / LD.z;
  vec2 a = P.xy + LD.xy * k;
  return vec2(uGo.x + a.x * uGo.z, uGo.y - a.y * uGo.z);
}
vec3 beam(vec3 P, float w) {
  return P.z > -.02 ? vec3(0) : thrown(sheet(P), w);
}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  vec3 rd = aim(px), E = uCam;
  float t = max(0., (E.z + .25) / max(1e-4, -rd.z)) * step(-.25, E.z),
    far = (E.z - ZS + .05) / max(1e-3, -rd.z);
  if (rd.z > -1e-3) far = 40.;
  far = min(far, 40.);
  t += .02;
  bool hit = false;
  for (int i = 0; i < 96; i++) {
    float d = map(E + rd * t);
    if (d < .0009 * t + .0004) {
      hit = true;
      break;
    }
    t += d * .86;
    if (t > far) break;
  }
  vec3 c = vec3(0), P, N;
  float T;
  if (hit) {
    P = E + rd * t;
    map(P);
    int I = id;
    vec3 Lc = loc;
    vec2 e = vec2(.004 + .0006 * t, 0);
    float d0 = map(P);
    N = normalize(vec3(map(P + e.xyy), map(P + e.yxy), map(P + e.yyx)) - d0);
    T = t;
    float ao = 1.;
    for (int i = 1; i < 5; i++) {
      float h = .055 * float(i * i);
      ao -= (h - map(P + N * h)) * .55 / float(i);
    }
    ao = clamp(ao, .10, 1.);
    Mat m;
    float g = fb(P.xy * vec2(9., 1.5) + h11(floor(P.x / S)) * 30.), h = h11(floor(P.x / S) + 1.7);
    if (I == 1) m = Mat(vec3(.66, .44, .23) * (.72 + .5 * g), .42, 0., .35);
    else if (I == 2) {
      float r = ns(vec2(Lc.x * 7. + h * 20., Lc.y * 38.));
      m = Mat(mix(vec3(.44, .20, .085), vec3(.60, .33, .15), r) * (.85 + .3 * h), .45, 0., .25);
    } else if (I == 3) { // felt: cream outside, red under it, showing on the cut sides
      float a = Lc.x, b = Lc.y, lay = length(vec2(a - .20, b) / vec2(a > .20 ? 1. : .50, .82 - .10 * sat(a)));
      float side = step(.17, abs(Lc.z));
      float fz = ns(vec2(a, b) * 44. + h * 9.) * .5 + ns(vec2(a * 20. - b * 11., Lc.z * 60.)) * .5;
      vec3 f = mix(vec3(.80, .73, .60), vec3(.90, .85, .74), fz);
      f *= mix(1., .80 + .25 * ns(vec2(lay * 26., atan(b, a) * 3.)), side);
      f = mix(f, vec3(.50, .045, .040) * (.7 + .6 * fz), side * smoothstep(.64, .61, lay));
      float worn = smoothstep(.97, 1.12, a) * smoothstep(.40, .0, abs(b));
      f *= 1. - worn * .30;
      float gr = 0.;
      for (int j = -1; j < 2; j++)gr = max(gr, smoothstep(.030, .008, abs(Lc.z - float(j) * .11)));
      f *= 1. - .55 * gr * worn;
      m = Mat(f, .96, 0., 0.);
      N = normalize(N + (vec3(ns(P.xy * 61.), ns(P.yz * 61.), ns(P.zx * 61.)) - .5) * .30);
    } else if (I == 4) m = Mat(vec3(.75, .72, .66), .28, 1., 0.);
    else if (I == 5) m = Mat(vec3(.40, .20, .09) * (.7 + .6 * g), .5, 0., .3);
    else if (I == 6) m = Mat(vec3(.76, .70, .58) * (.75 + .4 * ns(P.xy * 50.)), .96, 0., 0.);
    else if (I == 9) m = Mat(vec3(.50, .030, .028) * (.65 + .6 * ns(P.xy * vec2(26., 40.))), .97, 0., 0.);
    else if (I == 10) m = Mat(BRASS * (.8 + .3 * g), .26, 1., 0.);
    else m = wood(P.yx * vec2(1.3, 1.) + (I == 8 ? vec2(3., 0.) : vec2(0.)), I == 8 ? vec3(.026, .008, .005)
      : vec3(.075, .021, .010), I == 8 ? vec3(.105, .030, .014) : vec3(.30, .095, .036));
    vec3 L = LAMP - P;
    float l = length(L);
    L /= l;
    float sa = shade_(P + N * .015, L, l, 8.);
    vec3 G = beam(P, .16 + .05 * abs(P.z));
    float sb = dot(G, G) > 1e-4 ? shade_(P + N * .015, LD, abs(P.z) / LD.z, 10.) : 0.;
    c = room(N, rd, m, ao) * .55 + one_(N, -rd, L, m, vec3(1., .60, .27) * uLamp * 58. / (l * l + 5.)) * sa
      * (.35 + .65 * ao) + one_(N, -rd, LD, m, G * 15.) * sb;
    if (I == 3) c += m.a * vec3(1., .55, .28) * .05 * ao;
  } else { // spruce, iron painted gold, and the strings in front of them
    float tb = (E.z + 6.2) / max(1e-3, -rd.z);
    T = min(tb, 60.);
    P = E + rd * T;
    N = vec3(0, 0, 1);
    Mat m;
    float ao = 1.;
    float xs = P.x + P.y * .06, g = fb(vec2(xs * 5. + P.y * 1.1 + fb(P.xy * .7) * 1.2, P.y * .5 - xs * .2));
    m = Mat(mix(vec3(.26, .130, .045), vec3(.55, .32, .13), g)
      * (.86 + .26 * ns(vec2((xs + P.y * .22) * 46., P.y * 1.2))), .36, 0., .30);
    // the shadow of the strings lies on the wood
    float sx = fract((P.x + .52 + P.y * .05) / S), wS = min(.30, T * .6 / uFoc + .10);
    ao *= 1. - .42 * smoothstep(wS + .12, wS * .3, abs(sx - .5)) * exp(-T * .03);
    float br = abs(P.x - 3.1 - P.y * .16) - .30;
    float top = P.y - 4.1;
    if (br < 0. || top > 0.) {
      float n = fb(P.xy * 13.);
      m = Mat(vec3(.78, .53, .19) * (.50 + .6 * n), .40, .88, 0.);
      N = normalize(vec3((ns(P.xy * 24.) - .5) * .22, (ns(P.xy * 24. + 9.) - .5) * .22, 1.));
      if (br < 0. && top < 0.) N = normalize(N + vec3((P.x - 3.1 - P.y * .16) / .30 * .9, 0, 0));
      if (top > 0. && top < .5) {
        float q = (top - .25) / .25;
        N = normalize(vec3(0, q * 1.3, .8));
        m = Mat(vec3(.78, .77, .73), .15, 1., 0.);
      } else if (top > .7) {
        vec2 a = vec2(P.x / S * 1.5, (top - .7) / .72);
        float row = floor(a.y);
        a.x += row * .5;
        vec2 q = (fract(a) - .5) * vec2(S / 1.5, .72);
        float r = length(q);
        ao *= smoothstep(.10, .26, r) * .7 + .3;
        if (r < .13) {
          N = r < .08 ? vec3(0, 0, 1) : normalize(vec3(q / .13 * .9, .5));
          m = Mat(vec3(.55, .58, .63), r < .08 ? .16 : .28, 1., 0.);
          if (r > .09) m.a *= .55 + .9 * step(.5, fract(atan(q.y, q.x) * .5 + r * 26.));
        }
      }
    } else ao *= .45 + .55 * smoothstep(0., -1.8, top);
    vec3 L = LAMP - P;
    float l = length(L);
    L /= l;
    float sa = shade_(P + L * 1.0, L, l, 5.);
    vec3 G = beam(P, .30);
    float sb = dot(G, G) > 1e-4 ? shade_(P + LD * 1.2, LD, 7., 6.) : 0.;
    c = (room(N, rd, m, ao) * .6 + one_(N, -rd, L, m, vec3(1., .60, .27) * uLamp * 58. / (l * l + 5.))
      * (.12 + .88 * sa) * ao + one_(N, -rd, LD, m, G * 13.) * sb * ao) * .8;
    // strings: three thin steel ones to a note, or fat copper ones in the bass
    float ts = (E.z - ZS) / max(1e-3, -rd.z);
    vec3 Q = E + rd * ts;
    vec2 dv = normalize(rd.xz);
    float h0 = floor((Q.x + Q.y * .05) / S);
    float pw = .75 * ts / (uFoc * uDpr);
    if (ts < 60. && Q.y < 4.5) for (int j = -1; j <= 1; j++) {
      float h = h0 + float(j);
      vec4 k = st(h);
      bool bass = h + uOf < -7.;
      int cnt = bass ? 2 : 3;
      for (int i = 0; i < cnt; i++) {
        float u = float(i) - (float(cnt) - 1.) * .5;
        vec2 A = vec2((h + .5) * S + u * (bass ? .21 : .125) - Q.y * .05, ZS);
        float r = bass ? .066 : .017, am = k.z * .075 * sin(PI * sat((4.2 - Q.y) / 9.));
        vec2 v = A - E.xz;
        float dd = v.x * dv.y - v.y * dv.x;
        float w = r + am + pw * .5, cv = smoothstep(w + pw, w - pw * .6, abs(dd))
          * mix(1., sat(r / (r + am * .55)), step(.002, am));
        cv *= min(1., r / (pw * .55)) * smoothstep(.20, .05, pw);
        if (uCut > 0. && h11(h + 3.) < uCut && bass) cv = 0.;
        if (cv < .004) continue;
        float n = clamp(dd / w, -1., 1.) * .96;
        vec3 sd = vec3(-dv.y, 0, dv.x);
        vec3 N2 = normalize(-vec3(dv.x, 0, dv.y) * sqrt(1. - n * n) - sd * n * -1.);
        if (bass) N2 = normalize(N2 + vec3(0, .5 * sin(Q.y * 150.) * smoothstep(2.6, .5, pw * 150.), 0));
        Mat q = Mat(bass ? vec3(.88, .42, .20) : vec3(.82, .82, .80), bass ? .27 : .22, 1., 0.);
        vec3 L2 = LAMP - Q;
        float l2 = length(L2);
        L2 /= l2;
        float s2 = shade_(Q + vec3(0, 0, .10), L2, l2, 6.);
        vec3 G2 = beam(Q, .24);
        float s3 = dot(G2, G2) > 1e-4 ? shade_(Q + vec3(0, 0, .10), LD, 5.9, 7.) : 0.;
        vec3 cs = room(N2, rd, q, 1.) * 1.1 + one_(N2, -rd, L2, q,
          vec3(1., .60, .27) * uLamp * 58. / (l2 * l2 + 5.)) * (.1 + .9 * s2)
          + one_(N2, -rd, LD, q, G2 * 13.) * s3 + q.a * G2 * s3 * .6 + q.a * vec3(1., .6, .3) * .05 * s2;
        c = mix(c, cs, cv);
        if (cv > .5) T = ts;
      }
    }
  }
  // dust in the beams
  float t0 = max(0., (E.z + .03) / max(1e-3, -rd.z)) * step(-.03, E.z), t1 = min(T, 17.);
  if (uSteps > 1. && t1 > t0) {
    float n = uSteps, dt = (t1 - t0) / n, j = h21(px + uT * 13.);
    vec3 a = vec3(0);
    for (float i = 0.; i < n; i++) {
      vec3 q = E + rd * (t0 + (i + j) * dt);
      a += thrown(sheet(q), .28) * exp(-abs(q.z) * .10)
        * (.55 + .9 * ns(q.xy * 1.3 + vec2(uT * .10, -uT * .05)));
    }
    c += a * dt * .090 * vec3(1., .86, .62);
  }
  c += vec3(1., .52, .2) * .010 * uLamp * exp(-length(cross(rd, LAMP - E)) * .5);
  o = vec4(max(c, 0.), T);
}`;
