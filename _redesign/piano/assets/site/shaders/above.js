/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Up above the keys.
import { HEAD } from './common.js';
import { KEYFN } from './keys.js';
import { FREE } from './free.js';

export const ABOVE = `${HEAD}
${FREE}
${KEYFN}
uniform vec3 uA0, uA1;
uniform vec2 uLit;
uniform float uLid; // two candles, their light, how far down the lacquer goes
const vec3 LP = vec3(0., .64, -.768);
int pid;
float table(vec3 p) {
  float e, d = p.y + .16;
  pid = 1; // the lid lies a little lower than the tops of the keys
  d = max(d, p.z + .02);
  float e2 = bx(p - vec3(p.x, -.55, 6.98), vec3(1., .80, .62), .16);
  if (e2 < d) {
    d = e2;
    pid = 2;
  }
  e = bx(p - vec3(p.x, -.10, -.05), vec3(1., .16, .09), .03);
  if (e < d) {
    d = e;
    pid = 3;
  }
  for (int i = 0; i < 2; i++) {
    vec3 q = p - (i == 0 ? uA0 : uA1);
    float r = length(q.xz), y = p.y + .16;
    e = max(abs(y - .10 - .16 * smoothstep(.55, 1.02, r)) - .035, r - 1.06);
    e = min(e, length(vec2(r - 1.04, y - .27)) - .055);
    if (e < d) {
      d = e * .8;
      pid = 4;
    }
    e = max(r - .40 - .03 * sin(atan(q.z, q.x) * 5.) * sat(y), y - 1.5 + .10 * smoothstep(.36, .0, r));
    e = max(e, -y);
    if (e < d) {
      d = e * .8;
      pid = 5;
    }
  }
  return d;
}
float all_(vec3 p, out int k) {
  float a = p.y > 1.1 ? p.y - .60 : p.z > -.7 ? map(p) : max(.12, -.58 - p.z), b = table(p);
  k = a < b ? 0 : pid;
  return min(a, b);
}
float shad(vec3 P, vec3 L, float far, float k) {
  float s = 1., q = .06;
  int z;
  for (int j = 0; j < 16; j++) {
    vec3 r = P + L * q;
    if (r.y > .62 && L.y > 0.) break;
    float d = all_(r, z);
    s = min(s, k * d / q);
    q += clamp(d, .05, .5);
    if (s < .02 || q > far) break;
  }
  return sat(s);
}
void main() {
  vec2 px = vec2(uv.x, 1. - uv.y) * uR;
  vec3 rd = aim(px), E = uCam;
  float t = max(0., (1.62 - E.y) / rd.y);
  bool hit = false;
  int k0;
  for (int i = 0; i < 70; i++) {
    vec3 p = E + rd * t;
    float d = all_(p, k0);
    if (d < .0035) {
      hit = true;
      break;
    }
    t += d * .88;
    if (p.y < -1.6) break;
  }
  vec3 P = E + rd * t, c = vec3(0);
  if (hit) {
    int I = k0;
    map(P);
    int ki = id;
    float kc = cell;
    all_(P, I);
    vec2 e = vec2(.007, 0);
    int z;
    float d0 = all_(P, z);
    vec3 N = normalize(vec3(all_(P + e.xyy, z), all_(P + e.yxy, z), all_(P + e.yyx, z)) - d0);
    float ao = 1.;
    for (int i = 1; i < 4; i++) {
      float h = .07 * float(i * i);
      ao -= (h - all_(P + N * h, z)) * .75 / float(i);
    }
    ao = clamp(ao, .08, 1.);
    Mat m;
    if (I == 0) {
      m = stuff(P, N, ki, kc);
    } else if (I == 1) {
      m = Mat(vec3(.0085, .0058, .0050), .16, 0., 1.);
      float sw = ns(P.xz * vec2(3., 40.));
      m.a *= .7 + .6 * sw;
      // a line of gold leaf, let into the lacquer
      vec2 q = vec2(abs(P.x), -P.z);
      float w = uLid;
      vec2 b = vec2(w, 0.);
      float ln = min(abs(q.y - .62) + step(w, q.x) * 9., abs(q.x - w) + step(q.y, .62) * 9.);
      ln = min(ln, min(abs(q.y - .78) + step(w - .16, q.x) * 9., abs(q.x - w + .16) + step(q.y, .78) * 9.)
        + .012);
      float gl = smoothstep(.030, .012, ln) * (.55 + .45 * smoothstep(.2, .5, fb(P.xz * 4.)));
      m = Mat(mix(m.a, BRASS, gl), mix(.16, .30, gl), gl, 1. - gl);
    } else if (I == 2) m = wood(vec2(P.z * 1.4, P.x), vec3(.050, .013, .007), vec3(.24, .068, .027));
    else if (I == 3) m = Mat(vec3(.42, .02, .022) * (.6 + .6 * ns(P.xz * vec2(30., 44.))), .97, 0., 0.);
    else if (I == 4) m = Mat(BRASS * (.85 + .25 * fb(P.xz * 5.)), .19, 1., 0.);
    else m = Mat(vec3(.88, .78, .58), .40, 0., .3);
    c = room(N, rd, m, ao) * .9;
    {
      vec3 L = normalize(vec3(.25, 1., .55));
      c += one_(N, -rd, L, m, vec3(1., .72, .42) * 1.05) * shad(P + N * .012, L, 3., 5.) * ao
        * (I == 1 ? .25 : 1.);
    }
    vec3 g = vec3(0);
    {
      float k = (P.z + 3.) * 1.;
      vec2 a = vec2(uGo.x + P.x * uGo.z, uGo.y + (P.z - P.y * 1.25) * uGo.z);
      g = thrown(a, .20 + .02 * max(0., P.z));
    }
    float far = 1.;
    if (dot(g, g) > 1e-4) {
      float s = I == 1 ? 1. : shad(P + N * .012, LP, 5., 12.);
      c += one_(N, -rd, LP, m, g * (I == 1 ? 4. : 17.)) * s * mix(.55, 1., ao);
    }
    for (int i = 0; i < 2; i++) {
      vec3 L = (i == 0 ? uA0 : uA1) + vec3(0, 2.05, 0) - P;
      float l = length(L);
      L /= l;
      float s = shad(P + N * .012, L, l, 9.);
      vec3 q = P - (i == 0 ? uA0 : uA1);
      if (length(q.xz) < 1.1) s = mix(s, 1., .6);
      c += one_(N, -rd, L, m, vec3(1., .58, .25) * (i == 0 ? uLit.x : uLit.y) * 230. / (l * l * .8 + 26.)) * s
        * (.3 + .7 * ao);
      if (I == 5) {
        c += vec3(1., .50, .15) * (i == 0 ? uLit.x : uLit.y) * step(length(q.xz), 1.)
          * (.9 * exp(-pow(length(q.xz) / .26, 2.)) + .30);
      }
    }
    if (I == 0 && ki == 1) {
      float a = dw(kc), x = min(P.x - kc, kc + 1. - P.x);
      c *= 1. - a * (.20 + .70 * smoothstep(.36, .03, x));
    } // a key that is down sits in the shadow of the ones beside it
  } else { // far below, the carpet
    float tt = (-11. - E.y) / rd.y;
    P = E + rd * tt;
    vec2 q = P.xz * vec2(.52, .52), g = fract(q) - .5;
    float a = length(g), b = abs(g.x) + abs(g.y);
    vec3 r = vec3(.30, .035, .028);
    r = mix(r, vec3(.055, .045, .11), smoothstep(.02, -.02, abs(b - .40) - .045));
    r = mix(r, vec3(.62, .40, .17), smoothstep(.02, -.02, a - .15) * step(.07, a));
    c = r * (.5 + .7 * ns(P.xz * 9.)) * vec3(1., .7, .45) * .05 * smoothstep(9., 14., P.z);
    t = tt;
  }
  for (int i = 0; i < 2; i++) {
    vec3 q = (i == 0 ? uA0 : uA1) + vec3(0, 1.75, 0) - E;
    float al = dot(q, rd), on = i == 0 ? uLit.x : uLit.y;
    vec3 z = rd * al - q;
    float r = length(z);
    c += on * (vec3(1., .80, .46) * 16. * exp(-pow(r / .17, 2.))
      + vec3(1., .42, .10) * 3. * exp(-pow(r / .34, 2.))
      + vec3(1., .46, .14) * .40 / (1. + r * r * 1.6) * smoothstep(7., 2., r));
  }
  o = vec4(max(c, 0.), t);
}`;
