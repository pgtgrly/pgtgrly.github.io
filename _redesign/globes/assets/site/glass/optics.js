/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Water in a ball of glass, worked out and not faked: where something inside appears to be, and what the glass shows of the room.
export const WATER = '1.333';

// where the point p, inside a ball of water, appears to be when you look from e. The light bends once, at the surface,
// so there is one spot on the ball that the ray goes through; halving and then a few straight-line steps find it.
export const APPEAR = `
vec3 appear(vec3 p, vec3 c, float R, vec3 e){
  vec3 E = e - c, P = p - c; float D = length(E); vec3 ez = E / D; float h = dot(P, ez); vec3 side = P - ez * h; float s = length(side);
  if (D < R * 1.02) return p;
  vec3 ex = s > 1e-5 ? side / s : vec3(0.);
  float a = 0., b = acos(R / D) * .9995, t = 0., ga = 0., gb = 0.;
  #define BEND(T) (D * sin(T) / length(vec2(R * sin(T), R * cos(T) - D)) - ${WATER} * (s * cos(T) - h * sin(T)) / max(1e-5, length(vec2(s - R * sin(T), h - R * cos(T)))))
  ga = BEND(a); gb = BEND(b);
  if (gb <= 0.) t = b; else for (int i = 0; i < 9; i++) { t = i < 4 ? (a + b) * .5 : clamp(a - ga * (b - a) / (gb - ga), a, b); float g = BEND(t); if (g < 0.) { a = t; ga = g; } else { b = t; gb = g; } }
  vec3 S = ex * R * sin(t) + ez * R * cos(t); vec3 d = S - E;
  return e + d + normalize(d) * length(P - S);
}`;

// the room as the glass sees it: a box with a window on one side, a lamp, a wall, a bench. p in the room, d where the ray goes.
export const ROOM = `
uniform vec4 uLampAt; uniform vec3 uLampC, uWindowC; uniform float uNight;
vec3 room(vec3 p, vec3 d, float soft){
  vec3 lo = vec3(-19., -9.2, -.4), hi = vec3(19., 15., 30.);
  vec3 k = (mix(lo, hi, step(0., d)) - p) / (sign(d) * max(abs(d), vec3(1e-4))); float t = min(k.x, min(k.y, k.z)); vec3 q = p + d * max(t, 0.); vec3 c;
  float near = 1. / (1. + dot(q - uLampAt.xyz, q - uLampAt.xyz) * .012);
  if (t == k.y) c = d.y < 0. ? vec3(.17, .085, .04) * (near * 1.6 + .05) * (.8 + .2 * sin(q.x * 2.4)) : vec3(.012, .013, .02) + vec3(.05, .03, .015) * near;
  else if (t == k.z) c = d.z < 0. ? vec3(.055, .05, .055) * (near * 1.5 + .12) : vec3(.02, .014, .012);
  else c = vec3(.03, .026, .03) * (near + .3);
  if (t == k.x && d.x > 0.) { vec2 w = (vec2(q.z, q.y) - vec2(9., 5.)) / vec2(6.5, 6.6); vec2 a = abs(w); float e = .02 + soft * .12;
    float pane = smoothstep(1. + e, 1. - e, a.x) * smoothstep(1. + e, 1. - e, a.y); vec2 b = abs(fract(w * vec2(1., 1.5) + vec2(0., .25)) - .5) ; float bar = smoothstep(.47 + e, .47 - e, b.x) * smoothstep(.46 + e, .46 - e, b.y);
    c += uWindowC * pane * mix(.25, 1., bar) * (.75 + .35 * w.y); }
  vec3 l = uLampAt.xyz - p; float m = clamp(dot(normalize(l), d), 0., 1.); c += uLampC * (smoothstep(1. - uLampAt.w * (1. + soft * 3.), 1. - uLampAt.w * .55, m) / (1. + soft * 4.) + pow(m, 90.) * .05);
  return c;
}`;

// how much a smooth surface mirrors, by the angle it is seen at
export const MIRROR =
  'float mirror(float c){ float f = 1. - clamp(c, 0., 1.); return .04 + .96 * f * f * f * f * f; }';
