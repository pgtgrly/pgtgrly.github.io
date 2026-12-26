/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The moon as you see it: every ray is stepped along its bent path near you, and meets the plates, rocks and slabs there.
// A thing is a set of flat sides, so the thickness of its ice is known for every ray. A plate of the moon has hills on top.
import { GROUND } from './moon-ground.js';
import { GLOW } from './moon-light.js';
import { LANDER } from './moon-lander.js';
import { SHADE } from './moon-shade.js';

export const SIDES = 12; // flat sides a thing can have
export const COLS = 6 + SIDES; // its row in the table: where, how it is turned, what it is, then its sides
export const ROWS = 64;

const GIVEN = `
in vec2 uv;
out vec4 o;
uniform vec2 uRes;
uniform vec3 uE, uR, uU, uF, uSide, uMc;
uniform mat3 uMm, uLm; // how the moon and the lander are turned
uniform float uFoc, uBeta, uW, uFar, uT, uLift, uChips, uFire, uOld, uGrid, uDeep;
uniform sampler2D uBits, uRel, uN, uCrew;
uniform sampler2DArray uWords;
uniform int uCount;
uniform vec4 uCut, uCalm[2], uLand, uPup; // the word in the ground, quiet places, the lander, Fetch: where and how large
uniform vec2 uPath;
const float DS = .75, HH = .036, HL = .024; // one step along a ray; the highest hill, the deepest hole
const vec3 COLD = vec3(.020, .046, .10);
const int NS = 13;
vec3 X_[14], V_[14]; // the ray: places and ways
float px;
`;

const MEET = `
void bend(vec3 d) {
  vec3 h = -uE;
  float ct = dot(d, h);
  vec3 n = d - ct * h;
  n /= max(length(n), 1e-6);
  float cr = (ct + uW) / (1. + uW * ct);
  vec3 v = normalize((cr - uBeta) * h + sqrt(max(0., 1. - cr * cr)) * n), x = vec3(0.), y0 = uE * uFar, cx = cross(y0, v);
  float h2 = dot(cx, cx);
  X_[0] = x;
  V_[0] = v;
  for (int i = 1; i <= NS; i++) {
    vec3 y = x + y0;
    float r2 = dot(y, y);
    if (r2 > 6.) {
      v += -1.5 * h2 * y / (r2 * r2 * sqrt(r2)) * DS;
      x += v * DS;
      y = x + y0;
      r2 = max(dot(y, y), 5.);
      v += -1.5 * h2 * y / (r2 * r2 * sqrt(r2)) * DS;
    }
    X_[i] = x;
    V_[i] = v;
  }
}
// one flat side of a thing cuts the ray short: from here on it is inside, or outside again
void clip(vec4 P, vec3 O, vec3 V, inout float tn, inout float tf, inout vec3 nn, inout bool in_) {
  float dn = dot(P.xyz, V), q = P.w - dot(P.xyz, O);
  if (abs(dn) < 1e-6) {
    if (q < 0.) tf = -1e3;
    return;
  }
  float t = q / dn;
  if (dn >= 0.) tf = min(tf, t);
  else if (t > tn) {
    tn = t;
    nn = P.xyz;
    in_ = true;
  }
}
// a plate of the moon, between tn and tf: its broken side, or the hills on top of it
bool plate(inout Hit H, vec3 O, vec3 V, vec3 nn, float tc, float tn, float tf, float w, bool in_) {
  if (tf < tn) return false;
  float bb = dot(O, V), cc = dot(O, O), ro = 1. + HH, di = bb * bb - cc + ro * ro;
  if (di < 0.) return false;
  float ta = -bb - sqrt(di), tb = -bb + sqrt(di);
  float s = max(tn, ta);
  if (s > min(tf, tb)) return false;
  vec3 p = O + V * s;
  float g = up(p, w);
  if (in_ && tn >= ta && g < 0.) {
    H.t = tn + tc;
    H.p = O + V * tn;
    H.n = nn;
    H.kind = 2.;
    float ri = bb * bb - cc + 1.;
    H.thick = max(0., min(tf, ri > 0. ? -bb + sqrt(ri) : tn) - tn);
  } else {
    float lo = 1. - HL, dl = bb * bb - cc + lo * lo, end = min(tf, dl > 0. && -bb - sqrt(dl) > s ? -bb - sqrt(dl) + .002 : tb), near = 1e9, ps = s;
    bool got = false;
    for (int k = 0; k < 80; k++) {
      float wt = px * max(s + tc, .01);
      if (g < wt * .3) {
        got = true;
        break;
      }
      near = min(near, g / wt);
      ps = s;
        s += max(g * (cutd(sheet(normalize(p))) > -.9 ? .36 : .62), wt * .6);
      if (s > end) break;
      p = O + V * s;
      g = up(p, wt);
    }
    if (!got && end < tf - 1e-4 && dl > 0. && end < tb - 1e-4) {
      got = true;
      s = min(s, end);
    }
    if (!got) {
      if (near > 1. || tf < tb) return false;
      H.cov = 1. - near;
      s = ps;
    } else if (g < 0.) for (int k = 0; k < 4; k++) {
      float m = mix(ps, s, .5);
      if (up(O + V * m, px * max(m + tc, .01)) < 0.) s = m;
      else ps = m;
    }
    H.t = s + tc;
    H.p = O + V * s;
    H.kind = 0.;
    H.n = normalize(H.p);
    H.thick = 1.;
  }
  return true;
}
// thing i of the table, if the ray meets it: the nearest two are kept
void meet(int i, vec3 v0, inout Hit A, inout Hit B) {
  vec4 c0 = cell(i, 0);
  float tc = dot(c0.xyz, v0);
  if (tc < -c0.w) return;
  vec3 O, V;
  tc = max(tc, 0.);
  at(tc, O, V);
  O -= c0.xyz;
  float b = dot(O, V), w = px * max(tc, .02);
  if (dot(O, O) - b * b > (c0.w + w) * (c0.w + w)) return;
  vec4 a1 = cell(i, 1), a2 = cell(i, 2), a3 = cell(i, 3), a4 = cell(i, 4);
  mat3 M = mat3(a1.xyz, a2.xyz, a3.xyz);
  O = O * M + a4.xyz;
  V = V * M;
  float tn = -tc, tf = 1e3;
  vec3 nn = -V;
  int np = int(a2.w);
  Hit H;
  H.id = i;
  H.kind = 1.;
  H.cov = 1.;
  bool in_ = false;
  for (int k = 0; k < 12; k++) {
    if (k >= np) break;
    vec4 P = cell(i, 6 + k);
    clip(P, O, V, tn, tf, nn, in_);
  }
  float ragged = a4.w > .9 ? 1. : 0.;
  if (ragged > 0. && tf > tn - .02) {
    vec3 p = O + V * tn;
    tn = -tc;
    tf = 1e3;
    for (int k = 0; k < 12; k++) {
      if (k >= np) break;
      vec4 P = cell(i, 6 + k);
      float side_ = 1. - smoothstep(.75, .95, abs(P.z));
      vec2 e = abs(P.x) > abs(P.y) ? p.yz : p.xz;
      P.w -= side_ * c0.w * (.060 * textureLod(uN, e * .9 + a1.w * .31 + float(k) * .17, 2.5).y + .035 * textureLod(uN, e * 3.7 + float(k) * .3, 1.5).w - .045);
      clip(P, O, V, tn, tf, nn, in_);
    }
  }
  if (a3.w > .5) {
    if (!plate(H, O, V, nn, tc, tn, tf, w, in_)) return;
  } else {
    float tm = .5 * (tn + tf), dm = -1e3;
    vec3 p = O + V * tm;
    for (int k = 0; k < 12; k++) {
      if (k >= np) break;
      vec4 P = cell(i, 6 + k);
      dm = max(dm, dot(P.xyz, p) - P.w);
    }
    if (ragged > 0.) dm = max(dm, (tn - tf) * .5);
    w = px * max(tm + tc, .02);
    if (dm > w * .5 || tf < -tc) return;
    H.cov = clamp(.5 - dm / w, 0., 1.);
    if (tn > tf) tn = tf = tm;
    H.t = tn + tc;
    H.p = O + V * tn;
    H.n = nn;
    H.thick = max(0., tf - tn);
    if (tn <= -tc) return;
  }
  if (H.t < A.t) {
    B = A;
    A = H;
  } else if (H.t < B.t) B = H;
}
// Fetch waits here too, on a card that always faces you
vec4 pup(vec3 v0, out float when) {
  when = dot(uPup.xyz, v0);
  if (uPup.w <= 0. || when <= 0.) return vec4(0.);
  vec3 O, V;
  at(when, O, V);
  vec2 t = vec2(dot(O - uPup.xyz, uR), dot(O - uPup.xyz, uU)) / uPup.w * .5 + .5;
  if (min(t.x, t.y) < .01 || max(t.x, t.y) > .99) return vec4(0.);
  return texture(uCrew, vec2((t.x + 1.) * .5, t.y));
}`;

const MAIN = `
void main() {
  vec2 s0 = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y);
  px = 2. / (uRes.y * uFoc);
  bend(normalize(uR * s0.x + uU * s0.y + uF * uFoc));
  vec3 v0 = V_[0], col = vec3(0.);
  Hit A, B;
  A.t = B.t = 1e9;
  A.cov = B.cov = 0.;
  for (int i = 0; i < uCount; i++) meet(i, v0, A, B);

  // from near to far: the two solid things, with the lander and Fetch wherever they belong between them
  float T = 1., when[2];
  vec4 extra[2];
  extra[0] = uLand.w > 0. ? lander(v0, when[0]) : vec4(0.);
  extra[1] = pup(v0, when[1]);
  for (int k = 0; k < 3; k++) {
    Hit H = A;
    if (k == 1) H = B;
    if (k == 2) H.t = 1e9;
    for (int j = 0; j < 2; j++) if (extra[j].a > 0. && when[j] < H.t) {
      col += T * extra[j].rgb;
      T *= 1. - extra[j].a;
      extra[j].a = 0.;
    }
    if (H.t > 1e8 || T < .02) continue;
    vec3 O, V;
    at(H.t, O, V);
    col += T * H.cov * shade(H, V);
    T *= 1. - H.cov;
  }
  float dark = 1.;
  for (int i = 0; i < 2; i++) {
    vec4 c = uCalm[i];
    if (c.z <= 0.) continue;
    vec2 b = abs(s0 - c.xy) - c.zw;
    dark *= mix(i == 0 ? .34 : .22, 1., smoothstep(-.02, i == 0 ? .30 : .12, length(max(b, 0.)) + min(max(b.x, b.y), 0.)));
  }
  col *= dark;
  if (uLand.w > 0.) col += lamps(v0, A.t);
  chips(A.t, dark, col, T);
  o = vec4(min(max(col, 0.), vec3(40.)), 1. - T);
}`;

export const MOON = GIVEN + GROUND + GLOW + SHADE + LANDER + MEET + MAIN;
