/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glasses. trace() follows a ray through real media (air, glass, water, spirits, ice), bending it at each skin.
// The eye uses it (what you see in a glass) and so does the lamp (where its light comes down on the table).
import { NOISE, ROOM, VIEW } from './common.js';

const SHAPES = `
uniform float uSpin, uWide, uCrack;
uniform sampler2D tF;
mat2 ro(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
float rb(vec3 p, vec3 b, float r) {
  vec3 a = abs(p) - b + r;
  return length(max(a, 0.)) + min(max(a.x, max(a.y, a.z)), 0.) - r;
}
float rb2(vec2 p, vec2 b, float r) {
  vec2 a = abs(p) - b + r;
  return length(max(a, 0.)) + min(max(a.x, a.y), 0.) - r;
}
float ell(vec2 p, vec2 r) {
  float k = length(p / r), m = length(p / (r * r));
  return k * (k - 1.) / max(m, 1e-4);
}
// media: 0 air, 1 glass, 2 liquid, 3 ice, 4 brass, 5 wood
#if KIND==0
vec2 q(vec3 p) {
  float e = .016 * sin(p.x * 3.1 + 1.) + .010 * sin(p.x * 7.3 + p.z * 2.) + .012 * sin(p.z * 5. + p.x * 1.7);
  float d = rb(p - vec3(0, 0, .5 + e * .8), vec3(uWide + e * .9, .150 + e * .7, .5), .085) * .94;
  return vec2(abs(d), d < 0. ? 1. : 0.);
}
#elif KIND==1
float ice(vec3 p) {
  p -= vec3(.06 + .02 * sin(uSpin), -.03, .545 + .015 * sin(uSpin * 1.7));
  p.xy = ro(uSpin) * p.xy;
  p.xz = ro(.42 + .1 * sin(uSpin * .7)) * p.xz;
  p.yz = ro(.3) * p.yz;
  return rb(p, vec3(.155, .15, .15), .045) + .006 * sin(p.x * 21.) * sin(p.y * 17. + 1.);
}
vec2 q(vec3 p) {
  float rd = length(p.xy), z = p.z, R = .40 + .045 * z
    - .011 * (.5 + .5 * cos(atan(p.y, p.x) * 14.)) * smoothstep(.46, .36, z),
    o = rb2(vec2(rd, z - .53), vec2(R, .53), .028), c = rb2(vec2(rd, z - 1.18), vec2(R - .050, 1.), .085);
  if (o > 0. || c < 0. && z > 1.06) return vec2(max(o, -c), 0);
  if (c > 0.) return vec2(min(-o, c), 1);
  float d = -c, b = ice(p);
  if (b < 0.) return vec2(min(d, -b), 3);
  if (z < .60) return vec2(min(min(d, .60 - z), b), 2);
  return vec2(min(min(d, z - .60), b), 0);
}
#elif KIND==2
vec2 q(vec3 p) {
  float rd = length(p.xy), z = p.z;
  float foot = rb2(vec2(rd, z - .012), vec2(.30, .012), .011),
    st = max(rd - (.024 + .05 * exp(-z * 16.) + .03 * exp(-(.60 - z) * 13.)), max(z - .62, -z)),
    o = ell(vec2(rd, z - .93), vec2(.325, .40)), c = ell(vec2(rd, z - .935), vec2(.311, .375));
  o = max(o, z - 1.22);
  float g = min(foot, st);
  bool in_ = c < 0. && z < 1.24;
  if (o > 0. && g > 0.) return vec2(min(g, max(o, -c)), 0);
  if (!in_) return vec2(g < 0. ? (o < 0. ? min(max(-g, -o), max(c, .002)) : -g) : min(-o, c), 1);
  float d = -c;
  if (z < .93) return vec2(min(d, .93 - z), 2);
  return vec2(min(d, z - .93), 0);
}
#elif KIND==3
vec2 q(vec3 p) {
  p.xy = ro(uSpin) * p.xy;
  float a = atan(p.y, p.x), r = length(p.xy);
  const float w = .785398;
  float b = mod(a + w * .5, w) - w * .5, c = mod(a, w) - w * .5;
  float x = r * cos(b), y = r * cos(c), z = p.z - .30;
  float d = max(z - .34, -z - .30);
  d = max(d, x * .62 + z * .785 - .445);
  d = max(d, y * .80 + z * .60 - .505);
  d = max(d, y * .40 + z * .917 - .418);
  d = max(d, x * .985 - .50);
  d = max(d, x * .76 - z * .65 - .44);
  d = max(d, y * .90 - z * .44 - .485);
  return vec2(abs(d), d < 0. ? 1. : 0.);
}
#else
vec2 q(vec3 p) {
  vec3 l = p - vec3(0, 0, .13);
  float r = length(l.xy), d = max(length(l - vec3(0, 0, -1.71)) - 1.80, length(l - vec3(0, 0, 1.71)) - 1.80);
  float t = length(vec2(r - .555, l.z)) - .045;
  t = min(t, rb2(vec2(r - .555, l.z), vec2(.022, .075), .02));
  vec2 u = normalize(vec2(.66, .75));
  float s = dot(p.xy, u), n = dot(p.xy, vec2(-u.y, u.x));
  float f = max(length(vec2(n, l.z)) - .045 - .012 * cos((s - .7) * 60.) * step(.62, s), abs(s - .70) - .12);
  float k = length(vec3(max(abs(s - 1.22) - .38, 0.), n, l.z)) - .072 - .018 * cos((s - 1.22) * 3.4);
  t = min(t, f);
  if (d < 0.) return vec2(min(-d, abs(t)), 1);
  if (t < 0.) return vec2(-t, 4);
  if (k < 0.) return vec2(-k, 5);
  return vec2(min(d, min(t, k)), 0);
}
#endif
vec3 nor(vec3 p) {
  vec2 e = vec2(.0016, -.0016);
  return normalize(e.xyy * q(p + e.xyy).x + e.yyx * q(p + e.yyx).x + e.yxy * q(p + e.yxy).x
    + e.xxx * q(p + e.xxx).x);
}
float ior(float m, float l) {
  return m < .5 ? 1. : m < 1.5 ? (KIND == 3 ? 1.68 + .045 * l : 1.50 + .012 * l) : m < 2.5 ? 1.345 + .004 * l
    : 1.31;
}
vec3 soak(float m) {
  return m < .5 ? vec3(0) : m < 1.5 ? (KIND == 0 ? vec3(.62, .20, .30) : vec3(.10, .06, .08)) : m < 2.5
    ? (KIND == 1 ? vec3(.18, 1.35, 5.2) : vec3(1.7, 9., 8.)) : vec3(.10, .05, .03);
}
float hash3(vec3 p) {
  return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5);
}
vec3 crackN(vec3 n, vec3 p) {
  if (uCrack < .01) return n;
  vec3 c = floor(p * 5. + .6 * sin(p.yzx * 7.));
  return normalize(n + uCrack * .55 * (vec3(hash3(c), hash3(c + 7.), hash3(c + 19.)) - .5));
}`;
// one ray through everything. thr: what is left of it, add: light picked up on the way. Returns where it is when it is done
const TRACE = `bool stuck;
bool touched;
bool fin;
vec3 thr, add;
vec2 wayN;
vec3 brass(vec3 p, vec3 n, vec3 rd, float m) {
  vec3 r = reflect(rd, n);
  if (m > 4.5) {
    float g = fb(vec2(dot(p.xy, vec2(.66, .75)) * 9., dot(p.xy, vec2(-.75, .66)) * 70.));
    return mix(vec3(.02, .008, .004), vec3(.10, .035, .014), g) * (.25 + 1.2 * sat(dot(n, -LL)))
      + room(r) * (.03 + .3 * pow(1. - sat(-dot(rd, n)), 5.));
  }
  return vec3(.95, .66, .27) * (room(r) * .9 + .35 * sat(dot(n, -LL)) + .04);
}
vec3 trace(vec3 p, inout vec3 rd, float lam, float far) {
  thr = vec3(1);
  add = vec3(0);
  stuck = false;
  touched = false;
  fin = false;
  vec2 a = q(p);
  float m = a.y;
  int ev = 0;
  float gone = 0.;
  for (int i = 0; i < STEPS; i++) {
    float s = max(a.x * .93, .0016);
    p += rd * s;
    gone += s;
    thr *= exp(-soak(m) * s);
    if (p.z < 0. && m < .5 || gone > far) {
      fin = true;
      break;
    }
    a = q(p);
    if (a.y != m) {
      float u = -s, v = 0.;
      for (int k = 0; k < 5; k++) {
        float c = (u + v) * .5;
        if (q(p + rd * c).y == m) u = c;
        else v = c;
      }
      vec3 x = p + rd * u;
      vec3 n = nor(x - rd * .0045);
      if (dot(n, rd) > 0.) n = -n;
      if (!touched) wayN = vec2(x.z, -dot(n, rd));
      touched = true;
      float m2 = a.y;
      if (m2 > 3.5) {
        add += thr * brass(x, n, rd, m2);
        thr = vec3(0);
        stuck = true;
        p = x;
        break;
      }
      if (KIND == 0 && abs(n.y) > .8) {
        vec2 t = vec2(x.x / uWide * .5 + .5, x.z);
        vec2 g = vec2(texture(tF, t + vec2(.004, 0)).r - texture(tF, t - vec2(.004, 0)).r,
          texture(tF, t - vec2(0, .008)).r - texture(tF, t + vec2(0, .008)).r);
        n = normalize(n + vec3(g.x, 0, g.y) * uWave);
      }
      n = crackN(n, x);
      float e = ior(m, lam) / ior(m2, lam);
      float c0 = sat(-dot(n, rd)), r0 = (1. - e) / (1. + e);
      r0 *= r0;
      vec3 t = refract(rd, n, e);
      bool tir = dot(t, t) < .5;
      float F = tir ? 1. : r0 + (1. - r0) * pow(1. - (e > 1. ? sqrt(max(0., 1. - e * e * (1. - c0 * c0))) : c0),
        5.);
      if (!tir && ev < 3) add += thr * F * (m < .5 || m2 < .5 ? 1. : .4) * room(reflect(rd, n));
      if (tir) {
        rd = reflect(rd, n);
        p = x - rd * 0. + n * .005;
      } else {
        thr *= 1. - F;
        rd = t;
        p = x - n * .005;
        m = m2;
      }
      a = q(p);
      if (a.y != m) a = vec2(.004, m);
      if (++ev > 10) {
        thr *= .0;
        break;
      }
    }
  }
  return p;
}`;
// a glass as the eye sees it, or (uMode 1) its shadow
export const SEEN = (k) => `#version 300 es
precision highp float;
precision highp int;
#define KIND ${k}
#define STEPS 300
in vec2 uv;
uniform vec4 uPart;
uniform float uMode, uWave;
${NOISE}
${VIEW}
${SHAPES}
${ROOM}
${TRACE}
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
layout(location = 2) out vec4 o2;
void main() {
  vec2 s = mix(uPart.xy, uPart.zw, vec2(uv.x, 1. - uv.y));
  if (uMode > .5) { // the shadow: does the lamp see this bit of table?
    vec3 p = vec3(s.x, s.y / SE, .002), l = -LL;
    float d = 1., t = .01;
    for (int i = 0; i < 70; i++) {
      vec2 a = q(p + l * t);
      if (a.y > .5) {
        d = 0.;
        break;
      }
      d = min(d, 14. * a.x / t);
      t += clamp(a.x, .006, .2);
      if (t > 3.6) break;
    }
    o0 = vec4(0, 0, 0, sat(d));
    o1 = o2 = vec4(0);
    return;
  }
  vec3 v = vec3(0, CE, SE), rd = -v, p = vec3(s.x, s.y / SE, 0);
  float top = 1.4 / SE;
  p += v * top;
  vec3 e = trace(p, rd, 0., 8.);
  if (!touched) {
    o0 = o1 = o2 = vec4(0);
    return;
  }
  if (stuck) {
    o0 = vec4(0, 0, 0, 1);
    o1 = vec4(0, 0, 0, 1);
    o2 = vec4(add, 1);
    return;
  }
  if (rd.z < -.02) {
    vec3 h = e + rd * (-e.z / rd.z);
    vec2 t = vec2(h.x, h.y * SE);
    o0 = vec4(clamp(t - s, -3., 3.), 0, 1);
    o1 = vec4(thr, 1);
    o2 = vec4(min(add, vec3(30.)), 1);
  } else {
    o0 = vec4(0, 0, 0, 1);
    o1 = vec4(0, 0, 0, 1);
    o2 = vec4(min(add + thr * room(rd), vec3(30.)), 1);
  }
}`;
// the lamp's light through a glass: a sheet of rays, GRID across, each followed down to the table
export const RAYS = (k) => `#version 300 es
precision highp float;
precision highp int;
#define KIND ${k}
#define STEPS 420
uniform ivec2 uGrid;
uniform vec4 uPart, uBeam;
uniform float uWave;
uniform float uLam[5];
uniform vec3 uCol[5];
${NOISE}
${VIEW}
${SHAPES}
${ROOM}
${TRACE}
out vec2 src;
out vec4 col;
flat out vec2 first;
out vec2 here;
void main() {
  int i = gl_VertexID % uGrid.x, j = gl_VertexID / uGrid.x;
  vec2 g = vec2(i, j) / vec2(uGrid - 1);
  vec3 r = normalize(cross(LL, vec3(0, 0, 1))), u = cross(r, LL);
  vec2 b = mix(uBeam.xy, uBeam.zw, g);
  vec3 p = vec3(0, 0, .5) + r * b.x + u * b.y - LL * 2., rd = LL;
  vec3 e = trace(p, rd, uLam[gl_InstanceID], 7.);
  vec2 t = vec2(9.);
  float ok = 0.;
  if (touched && fin && !stuck && rd.z < -.05 && wayN.y > .16 && (KIND != 1 || wayN.x < .94)
    && (KIND != 2 || wayN.x < 1.12)) {
    vec3 h = e.z > 0. ? e + rd * (-e.z / rd.z) : e;
    t = vec2(h.x, h.y * SE);
    ok = 1.;
    if (KIND == 1) thr *= smoothstep(1.05, .60, h.y);
  }
  src = b;
  col = vec4(uCol[gl_InstanceID] * thr, ok);
  vec2 z = (t - uPart.xy) / (uPart.zw - uPart.xy);
  first = here = t;
  gl_Position = vec4(z.x * 2. - 1., 1. - z.y * 2., 0., 1.);
}`;
export const RAYSF = `#version 300 es
precision highp float;
in vec2 src;
in vec4 col;
flat in vec2 first;
in vec2 here;
uniform vec2 uPx;
uniform float uFar;
out vec4 o;
void main() {
  if (col.a < .995 || distance(first, here) > uFar) discard;
  vec2 a = dFdx(src), b = dFdy(src);
  float i = abs(a.x * b.y - a.y * b.x) / (uPx.x * uPx.y) / .625 * .76;
  o = vec4(col.rgb * min(i, 26.), 0.);
}`;
