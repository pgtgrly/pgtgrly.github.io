/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the graphics card is told: how light falls on paper, through it, and past it on to the page.
export const PARTS = 25, // small sheets there is room for
  CELLS = 5; // their prints share one picture, so many in a row
export const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec2 q;
layout(location=3) in float k;
uniform mat4 uV;
uniform mat4 uM;
out vec3 P;
out vec3 N;
out vec2 st, own;
out float K;
flat out int part;
void main() {
  vec4 w = uM * vec4(p, 1.);
  P = w.xyz;
  N = mat3(uM) * n;
  own = vec2(q.x + q.y, q.y - q.x) * .5;
  part = int(k / 10.) - 1;
  K = k - 10. * float(part + 1);
  st = own + .5;
  if (part >= 0) st = (vec2(part % ${CELLS}, part / ${CELLS}) + st) / float(${CELLS});
  gl_Position = uV * w;
}
`;
// what is printed on the paper, and the two faces on it: Botch's on the big sheet, Fetch's on one of the small ones. uEyes: how far each eye is open, and where they look
const INK = `
uniform sampler2D tFront, tBack;
uniform vec3 uFront, uBack, uIvory;
uniform vec3 uFronts[${PARTS}], uBacks[${PARTS}];
uniform vec4 uEyes[2];
uniform vec2 uHappy;
uniform float uBotch;
uniform int uFetch;
float eyes(vec2 own, vec4 e, float happy, float big) {
  vec2 m = own * vec2(-1.41421, 1.41421) * big - e.zw;
  float open = m.x < 0. ? e.x : e.y;
  vec2 p = vec2(abs(m.x) - .19, m.y);
  float h = max(.02, .155 * open), w = .064 * (.75 + .25 * max(1., open)), r = min(w, h);
  vec2 d = abs(p) - vec2(w, h) + r;
  float box = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r, arc = max(abs(length(p + vec2(0., .05)) - .1) - .032, -p.y - .035), k = mix(box, arc, happy);
  return 1. - smoothstep(-.004, .008, k);
}
vec3 ink(bool front, vec2 st, float k) {
  bool big = part < 0;
  if (k > 4.5) return vec3(1., .17, .03) * 1.4;
  if (k > 2.5) return uIvory;
  vec4 t = front ? texture(tFront, st) : texture(tBack, st);
  vec3 c = big ? (front ? uFront : uBack) : (front ? uFronts[part] : uBacks[part]);
  c = c * (1. - t.a) + t.rgb;
  if (front || k > .5) return c;
  if (big && uBotch > .5) return mix(c, uIvory, eyes(own, uEyes[0], uHappy.x, 1.));
  if (part == uFetch) return mix(c, uIvory, eyes(own, uEyes[1], uHappy.y, 1.22));
  return c;
}
`;
export const FS_SHADOW = `#version 300 es
precision highp float;
in vec3 P;
in vec3 N;
in vec2 st, own;
in float K;
flat in int part;
out vec4 o;
${INK} void main() {
  o = vec4(sqrt(ink(gl_FrontFacing, st, K)), 1.);
}
`;
export const FS = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 P;
in vec3 N;
in vec2 st, own;
in float K;
flat in int part;
out vec4 o;
${INK} uniform sampler2DShadow tS;
uniform sampler2D tC, tCrease, tFibre;
uniform vec3 uX[16], uY[16], uD[16], uAt, uEye, uPageA, uPageB, uKey, uWave;
uniform vec4 uBox;
uniform float uR, uFrame, uEdge, uGround, uWear, uLive, uTexel, uH, uGlow;
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
}
float hit(int i, vec3 p, float r, vec2 j, out vec3 c) {
  vec3 d = (p - uAt) / uR;
  vec2 a = vec2(dot(d, uX[i]), dot(d, uY[i])) + j * r;
  c = vec3(0.);
  if (max(abs(a.x), abs(a.y)) > .985) return 1.;
  vec2 t = (a * .495 + .5 + vec2(i & 3, i >> 2)) * .25;
  float z = min(.9995, .5 - .5 * dot(d, uD[i]));
  float v = texture(tS, vec3(t, z - .0009));
  if (v < .98) {
    c = texture(tC, t).rgb;
    c *= c;
  }
  return v;
}
vec3 srgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
}
void main() {
  float an = ign(gl_FragCoord.xy + 5.588 * uFrame) * 6.2832;
  vec2 j = vec2(cos(an), sin(an)), jj = vec2(-j.y, j.x);
  if (uGround > .5) {
    // the page itself: only what the paper takes away from it, or gives back
    vec3 lit = vec3(0.);
    float all = 0.;
    for (int i = 0; i < 16; i++) {
      bool key = i < 6;
      float w = (key ? uKey.x / 6. : uKey.y) * uD[i].z;
      vec3 c;
      vec2 jt = i % 2 == 0 ? j : jj;
      float v;
      if (key) {
        float r = clamp(.085 * uAt.z / uR, .005, .055);
        vec3 c2;
        v = (hit(i, P, r, jt * (float(i) * .12 + .3), c) + hit(i, P, r, -jt.yx * (1. - float(i) * .1), c2)) * .5;
        c = (c + c2) * .5;
    }  else v = hit(i, P, .05, jt, c);
      lit += w * (v + (1. - v) * c * (key ? .10 : .42));
      all += w;
    }
    vec2 fd = abs(P.xy - uBox.xy) / uBox.zw;
    vec3 S = mix(lit / all, vec3(1.), smoothstep(.72, 1., max(fd.x, fd.y)));
    if (uWave.z > 0.) {
      float r = length(P.xy - uWave.xy), a = 0.;
      for (int k = 0; k < 3; k++) {
        float c = uWave.z * 1.1 - float(k) * .34;
        if (c > 0.) a += sin((r - c) * 34.) * exp(-pow((r - c) * 7., 2.)) * exp(-c * 1.15);
      }
      S *= 1. - .16 * a;
    }
    vec3 page = (uH - gl_FragCoord.y) < uEdge ? uPageA : uPageB;
    vec3 c = srgb(page * S), b = srgb(page);
    vec3 q = c / max(b, .004);
    float a = clamp(1. - min(q.r, min(q.g, q.b)), 0., 1.);
    o = vec4(clamp(c - (1. - a) * b, 0., a), a) ;
    o.rgb += max(vec3(0.), c - b) * .5;
    return;
  }
  vec3 n = normalize(N), V = normalize(uEye - P);
  bool front = gl_FrontFacing;
  vec3 g = front ? n : -n;
  if (dot(g, V) < .0) g = normalize(g - V * dot(g, V) * 1.02);
  vec3 f = texture(tFibre, st * 7.).rgb, f2 = texture(tFibre, st * 1.7 + .37).rgb;
  float hair = texture(tFibre, st * 11. + .21).g;
  vec4 cr = K < .5 || K > 1.5 && K < 2.5 ? texture(tCrease, st) : vec4(0.);
  vec3 alb = ink(front, st, K);
  if (K > .5 && K < 1.5) {
    alb = mix(alb, vec3(.93, .90, .83), .92);
}    else if (K < 2.5) {
    float e = 1.2 / 512.;
    vec2 h = vec2(texture(tFibre, st * 7. + vec2(e, 0.)).g - f.g, texture(tFibre, st * 7. + vec2(0., e)).g - f.g);
    vec2 tilt = cr.xy * uWear * (front ? 1. : -1.) + h * .55 + (f2.r - .5) * .10;
    // tilt is in sheet axes: carry it into the world
    vec3 dp1 = dFdx(P), dp2 = dFdy(P);
    vec2 a1 = dFdx(st), a2 = dFdy(st);
    float D = a1.x * a2.y - a1.y * a2.x;
    if (abs(D) > 1e-12) {
      vec3 T = normalize((dp1 * a2.y - dp2 * a1.y) / D), B = normalize((dp2 * a1.x - dp1 * a2.x) / D);
      g = normalize(g - (T * tilt.x + B * tilt.y));
    }
    alb *= 1. + (f2.r - .5) * .16 + (hair - .5) * .16;
    float w = clamp(cr.z * uWear * (.35 + 1.5 * smoothstep(.40, .62, f.r * .5 + hair * .5)), 0., 1.);
    if (K > 1.5) w = max(w, .16 + .5 * smoothstep(.45, .6, hair));
    alb = mix(alb, vec3(.94, .90, .82), w * .72);
  }
  vec3 geo = normalize(cross(dFdx(P), dFdy(P)));
  if (dot(geo, V) < 0.) geo = -geo;
  vec3 p = P + geo * .0032;
  vec3 sum = vec3(0.), thru = vec3(0.);
  float spec = 0.;
  for (int i = 0; i < 16; i++) {
    bool key = i < 6;
    float w = key ? uKey.x / 6. : uKey.y, d = dot(g, uD[i]), dg = dot(geo, uD[i]);
    vec3 c;
    vec2 jt = i % 2 == 0 ? j : jj;
    if (dg > 0.) {
      float v = hit(i, p, key ? .0045 : .022, jt, c);
      sum += w * max(d, 0.) * (v + (1. - v) * c * (key ? .10 : .55));
      if (key) {
        vec3 H = normalize(uD[i] + V);
        spec += v * pow(max(dot(g, H), 0.), 26.) / 6.;
      }
  }      else {
      float v = hit(i, P - geo * .0045, key ? .0045 : .02, jt, c);
      thru += w * v * min(-dg * 1.4, 1.);
    }
  }
  vec3 page = (uH - gl_FragCoord.y) < uEdge ? uPageA : uPageB;
  float up = .5 - .5 * g.z;
  sum += page * up * uKey.z + .05;
  vec3 col = alb * sum + alb * sqrt(alb) * thru * .30 + spec * .035;
  if (K > 2.5) col = alb * (.75 + .3 * sum) + uGlow * alb;
  col = mix(col, .78 + .22 * tanh((col - .78) / .22), step(.78, col));
  o = vec4(srgb(col), 1.);
}
`;
export const VS_CREASE = `#version 300 es
precision highp float;
layout(location=0) in vec4 ab;
layout(location=1) in vec4 sw;
uniform vec4 uCell;
out vec2 q;
flat out vec4 s;
flat out vec2 d;
flat out float L;
void main() {
  vec2 a = vec2(ab.x + ab.y, ab.y - ab.x) * .5 + .5, b = vec2(ab.z + ab.w, ab.w - ab.z) * .5 + .5;
  a = uCell.xy + a * uCell.z;
  b = uCell.xy + b * uCell.z;
  float l = length(b - a);
  d = (b - a) / l;
  L = l / uCell.w;
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  float W = .12;
  q = vec2(mix(-.004, L + .004, c.x * .5 + .5), c.y * W);
  s = sw;
  gl_Position = vec4((a + (d * q.x + vec2(-d.y, d.x) * q.y) * uCell.w) * 2. - 1., 0., 1.);
}
`;
export const FS_CREASE = `#version 300 es
precision highp float;
in vec2 q;
flat in vec4 s;
flat in vec2 d;
flat in float L;
out vec4 o;
float h(float x) {
  return fract(sin(x * 127.1 + s.z * 31.7) * 43758.5);
}
float n(float x) {
  float i = floor(x), f = fract(x);
  f = f * f * (3. - 2. * f);
  return mix(h(i), h(i + 1.), f);
}
void main() {
  float end = smoothstep(-.004, .02, q.x) * smoothstep(-.004, .02, L - q.x), y = q.y + (n(q.x * 60.) - .5) * .0016, a = abs(y), w = s.y;
  float t = (exp(-a / .010) * .34 + exp(-a / .045) * .085 * (.6 + .8 * n(q.x * 9.))) * sign(y) * s.x * w * smoothstep(.12, .08, a);
  float l = exp(-pow(a / .0013, 2.)) * w * (.45 + .75 * n(q.x * 110.) * n(q.x * 23. + 5.));
  o = vec4(vec2(-d.y, d.x) * t * mix(.5, 1., end), l * end, exp(-a / .008) * w);
}
`;
export const VS_FULL = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.);
}
`;
export const FS_COPY = `#version 300 es
precision highp float;
uniform sampler2D t;
uniform float a;
out vec4 o;
void main() {
  o = texelFetch(t, ivec2(gl_FragCoord.xy), 0) * a;
}
`;
