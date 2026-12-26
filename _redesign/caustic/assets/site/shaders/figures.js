/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, blown in glass: a robot in amber with a mug of coffee, and a dog in milk glass with one teal ear.
// They stand on the table and never move. FIGURE(5) is the robot, FIGURE(6) the dog.
import { NOISE, ROOM, VIEW } from './common.js';

const PARTS = `float near;
int part;
mat2 ro(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
float box(vec3 p, vec3 b, float r) {
  vec3 a = abs(p) - b + r;
  return length(max(a, 0.)) + min(max(a.x, max(a.y, a.z)), 0.) - r;
}
float egg(vec3 p, vec3 r) {
  float k = length(p / r), m = length(p / (r * r));
  return k * (k - 1.) / max(m, 1e-4);
}
float rod(vec3 p, vec3 a, vec3 b, float r) {
  vec3 q = p - a, d = b - a;
  return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r;
}
float join(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
void put(float d, int i) {
  if (d < near) {
    near = d;
    part = i;
  }
}
// parts: 1 amber, 2 deep amber, 3 smoked black, 4 the light of the eyes, 5 orange, 6 teal, 7 milk, 8 dark coffee
const vec3 EATS[9] = vec3[9](vec3(0), vec3(.30, 2.6, 11.), vec3(.7, 4.8, 15.), vec3(26., 30., 34.), vec3(1),
  vec3(.3, 6., 16.), vec3(9., 1.3, 2.2), vec3(1.2, 1.5, 2.1), vec3(20., 30., 40.));
const vec3 SKIN[9] = vec3[9](vec3(0), vec3(1., .30, .035), vec3(.86, .17, .02), vec3(.012, .010, .011),
  vec3(1., .93, .78), vec3(1., .30, .035), vec3(.04, .52, .47), vec3(.92, .84, .70), vec3(.05, .02, .01));
const float MILK[9] = float[9](0., .16, .22, .85, 1., .42, .34, .90, 1.);
#if KIND == 5
float q(vec3 p) {
  near = 9.;
  part = 0;
  vec3 m = vec3(abs(p.x), p.yz);
  put(egg(m - vec3(.115, .06, .04), vec3(.10, .135, .05)), 5);
  put(rod(m, vec3(.10, .01, .06), vec3(.10, -.01, .20), .048), 2);
  put(join(box(p - vec3(0, -.01, .30), vec3(.185, .150, .145), .125),
    egg(p - vec3(0, 0, .24), vec3(.19, .16, .12)), .05), 1);
  put(egg(p - vec3(0, .135, .31), vec3(.115, .045, .098)), 7);
  // the head, tipped back: it looks up at whoever is looking down
  vec3 h = p - vec3(0, .02, .66);
  h.yz = ro(.62) * h.yz;
  vec3 a = vec3(abs(h.x), h.yz);
  put(egg(a - vec3(.365, -.01, 0), vec3(.055, .105, .105)), 2);
  put(box(h, vec3(.350, .205, .245), .165), 1);
  put(box(h - vec3(0, .175, -.005), vec3(.275, .060, .172), .055), 3);
  put(rod(a, vec3(.112, .232, -.048), vec3(.112, .232, .048), .034), 4);
  put(min(rod(h, vec3(-.02, -.02, .23), vec3(-.10, -.02, .345), .017),
    rod(h, vec3(-.10, -.02, .345), vec3(.015, -.02, .42), .017)), 2);
  vec3 t = h - vec3(.045, -.02, .45);
  t.xz = ro(.35) * t.xz;
  put(box(t, vec3(.052), .014), 5);
  // one arm holds the coffee, the other is up
  put(min(rod(p, vec3(-.17, .02, .37), vec3(-.31, .10, .27), .040),
    rod(p, vec3(-.31, .10, .27), vec3(-.27, .24, .29), .040)), 2);
  put(min(rod(p, vec3(.17, .02, .37), vec3(.33, .06, .33), .040),
    rod(p, vec3(.33, .06, .33), vec3(.42, .10, .47), .040)), 2);
  put(egg(p - vec3(.435, .105, .50), vec3(.055)), 1);
  vec3 c = p - vec3(-.275, .305, .30);
  float cup = max(length(c.xy) - .078, abs(c.z) - .078) - .008;
  put(max(cup, -max(length(c.xy) - .062, .05 - c.z)), 7);
  put(max(length(c.xy) - .066, abs(c.z - .045) - .008), 8);
  vec3 g = c - vec3(-.095, 0, 0);
  put(length(vec2(length(g.xz) - .042, g.y)) - .014, 7);
  return near;
}
#else
float q(vec3 w) {
  near = 9.;
  part = 0;
  // he sits half turned to you: x is the way he faces, y the side you see
  vec3 p = vec3(dot(w.xy, vec2(-.80, .60)), dot(w.xy, vec2(.60, .80)), w.z);
  p.x += .06;
  vec3 m = vec3(p.x, abs(p.y), p.z);
  float body = join(rod(p, vec3(-.13, 0, .19), vec3(.09, 0, .36), .150),
    egg(p - vec3(.10, 0, .36), vec3(.125, .125, .16)), .08);
  body = join(body, egg(m - vec3(-.10, .125, .135), vec3(.150, .075, .130)), .04);
  body = join(body, rod(p, vec3(.10, 0, .42), vec3(.15, 0, .57), .088), .06);
  put(body, 7);
  put(egg(m - vec3(.045, .15, .036), vec3(.105, .050, .036)), 7);
  put(min(rod(m, vec3(.15, .070, .34), vec3(.185, .078, .05), .042),
    egg(m - vec3(.215, .078, .034), vec3(.070, .046, .034))), 7);
  // the pad on his hip
  vec3 k = p - vec3(-.10, .196, .165);
  put(min(box(k, vec3(.020, .014, .062), .006), box(k, vec3(.062, .014, .020), .006)), 6);
  vec3 c = p - vec3(.137, 0, .515);
  c.xz = ro(.32) * c.xz;
  put(length(vec2(length(c.xy) - .098, c.z)) - .030, 5);
  // tail: a bent wire
  put(min(rod(p, vec3(-.26, 0, .17), vec3(-.40, .02, .20), .019),
    rod(p, vec3(-.40, .02, .20), vec3(-.44, .05, .40), .019)), 6);
  put(length(p - vec3(-.445, .055, .435)) - .044, 5);
  // the head turns further to you, and up
  vec3 h = p - vec3(.165, .015, .715);
  h.xy = ro(.62) * h.xy;
  h.xz = ro(.46) * h.xz;
  vec3 a = vec3(h.x, abs(h.y), h.z);
  put(join(box(h, vec3(.175, .175, .150), .125), box(h - vec3(.215, 0, -.062), vec3(.130, .088, .074), .068),
    .05), 7);
  put(egg(h - vec3(.345, 0, -.020), vec3(.034, .046, .034)), 3);
  put(box(h - vec3(.130, 0, .045), vec3(.062, .148, .088), .055), 3);
  put(rod(a, vec3(.178, .064, .014), vec3(.178, .064, .078), .027), 4);
  put(min(rod(h, vec3(-.03, 0, .14), vec3(-.075, 0, .235), .015), length(h - vec3(-.08, 0, .27)) - .040), 5);
  // one ear, and it flops
  vec3 e = h - vec3(-.055, .185, .02);
  e.yz = ro(.20) * e.yz;
  put(egg(e, vec3(.075, .034, .150)), 6);
  return near;
}
#endif
vec3 normal(vec3 p) {
  vec2 e = vec2(.0018, -.0018);
  return normalize(e.xyy * q(p + e.xyy) + e.yyx * q(p + e.yyx) + e.yxy * q(p + e.yxy) + e.xxx * q(p + e.xxx));
}
// how much lamplight is left after the glass between here and the lamp
vec3 through(vec3 p, vec3 rd, float far, int most) {
  vec3 dark = vec3(0);
  float t = .012;
  for (int i = 0; i < most; i++) {
    float d = q(p + rd * t), s = max(abs(d), .012);
    if (d < 0.) dark += EATS[part] * s * (1. + 2. * MILK[part]);
    t += s;
    if (t > far) break;
  }
  return exp(-dark);
}`;

export const FIGURE = (k) => `#version 300 es
precision highp float;
precision highp int;
#define KIND ${k}
in vec2 uv;
uniform vec4 uPart;
uniform float uMode;
${NOISE}
${VIEW}
${ROOM}
${PARTS}
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
layout(location = 2) out vec4 o2;
void main() {
  vec2 s = mix(uPart.xy, uPart.zw, vec2(uv.x, 1. - uv.y));
  vec3 lamp = -LL;
  o1 = o2 = vec4(0);
  if (uMode > .5) { // the light that comes through them, in their colours, on the table
    vec3 p = vec3(s.x, s.y / SE, .002), c = through(p, lamp, 2.4, 70);
    float touched = 1. - min(c.r, min(c.g, c.b)), far = smoothstep(1.25, .35, length(p.xy));
    o0 = vec4(c * vec3(1., .74, .46) * touched * 1.6 * far, mix(1., .04, sat(touched * 1.4)));
    return;
  }
  vec3 v = vec3(0, CE, SE), rd = -v, p = vec3(s.x, s.y / SE, 0) + v * 1.75;
  float t = 0., d = 0.;
  bool hit = false;
  for (int i = 0; i < 130; i++) {
    d = q(p + rd * t);
    if (d < .0012) {
      hit = true;
      break;
    }
    t += d * .9;
    if (t > 2.4) break;
  }
  o0 = vec4(0);
  if (!hit) return;
  p += rd * t;
  int me = part;
  vec3 n = normal(p);
  float c = sat(-dot(n, rd)), F = .045 + .955 * pow(1. - c, 5.);
  vec3 shine = room(reflect(rd, n)) * F * (me == 3 ? 1.7 : 1.5);
  // onward through the glass, bent, down to the table
  vec3 in2 = refract(rd, n, 1. / 1.5), dark = vec3(0), x = p - n * .006;
  for (int i = 0; i < 40; i++) {
    d = q(x);
    float g = max(abs(d), .010);
    if (d < 0.) dark += EATS[part] * g;
    else if (d > .02) break;
    x += in2 * g;
  }
  vec3 left = exp(-dark);
  vec2 way = vec2(0);
  if (in2.z < -.05) {
    vec3 h = x + in2 * max(0., -x.z / in2.z);
    way = vec2(h.x, h.y * SE) - s;
  }
  // the lamp stands behind them, so what lights them up comes from inside
  vec3 lit = through(p - n * .03, lamp, .75, 26);
  float day = .5 + .5 * n.z, side = sat(dot(n, lamp)), milk = MILK[me];
  vec3 skin = SKIN[me];
  float edge = pow(1. - c, 2.2);
  // clear glass glows where the lamp gets through and is deep where it is thick; milk glass scatters it all over
  vec3 glow = skin * mix(lit * lit * vec3(3.4, 2.7, 1.9) + .10 * day + .16 * side + .55 * edge * lit,
    lit * vec3(1.3, 1.02, .74) + vec3(1., .72, .45) * (.50 * side + .16 * day), smoothstep(.2, .9, milk))
    + skin * vec3(.35, .45, .6) * .14 * sat(n.y * .8 + n.z * .3);
  if (me == 4) glow = vec3(1.25, 1.12, .88);
  if (me == 3) glow = skin;
  // a dark line where one part meets another keeps them apart
  float shut = sat(q(p + n * .05) / .05);
  glow *= .35 + .65 * shut;
  vec3 clear = left * (1. - F) * (1. - milk);
  o0 = vec4(clamp(way, -3., 3.), 0, 1);
  o1 = vec4(clear, 1);
  o2 = vec4(min(glow * mix(.8, 1., milk) + shine, vec3(30)), 1);
}`;
