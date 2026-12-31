/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several shaders share. The water is not a sheet that is laid over the rest: everything that lies in it says itself how
// it looks from up here, with the same few functions. So one picture is enough, and nothing is painted twice.
//
//   under(c, p, P, sun)    how something at p, below the surface, looks through the water. P: where we see it through the surface
//   surface(c, P, v, t)    what lies on the surface there: the sky in it, glitter where it is broken, foam
//
// The stream comes towards negative z, up the page. Stones part it: `rocks` bends the lines along which everything runs.
export const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
`;
export const ROCKS = 6;

export const RIVER = `
uniform vec4 rows[4];
uniform vec3 eye, sunDir, sunCol, zenith, horizon, scatter, absorb, leafy;
uniform vec4 river;   // how rough the water is, foam, how strong the net of light on the bed is, how much of the sky leaves hide
uniform vec4 flow;    // how far the water has run, seconds, how strongly things below swim, glitter
uniform float moon;
uniform vec4 rocks[${ROCKS}]; // where stones part the stream: x, z, how wide, how much foam
uniform vec2 pace;     // one dot of that map
uniform vec4 traced;  // the part of the river that the small map of rings and wakes shows: x, z, 1 / wide, 1 / long
uniform vec3 dim[3];  // the sun's own camera
uniform vec3 dimAt;
uniform sampler2D waves, stuff, course;
uniform vec4 bank;    // the table of the river's shape: from where on, 1 / how long, how far the shore is out of the water, seed
uniform sampler2D trace;

// far away everything goes over into the light of the sky
vec3 haze(vec3 c, vec3 at) { return mix(c, mix(horizon, zenith, 0.25) * 0.9, 1.0 - exp(-max(0.0, distance(at, eye) - 21.0) * 0.032)); }
// the river at z: its middle, half its breadth, its depth, how steep the banks are
vec4 shape(float z) { return texture(course, vec2((z - bank.x) * bank.y, 0.25)); }
vec4 mood(float z) { return texture(course, vec2((z - bank.x) * bank.y, 0.75)); } // how rough, how much foam there
float ground(vec2 q) {
  vec4 s = shape(q.y);
  float a = (q.x - s.x) / s.y, r = abs(a), bend = (textureLod(stuff, q * vec2(0.021, 0.017), 2.0).b - 0.5);
  r += bend * 0.34;
  float low = -s.z * (1.0 - smoothstep(0.35, 1.02, r));
  float high = s.w * smoothstep(0.94, 1.0 + 0.1 * s.w, r) + 0.45 * max(0.0, r - 0.98);
  float n = textureLod(stuff, q * 0.071, 3.0).b - 0.5, m = textureLod(stuff, q * 0.19 + 0.3, 3.0).b - 0.5;
  return low + high + n * (0.5 + 0.9 * step(0.0, low) * min(s.w, 2.0)) + m * (0.16 + 0.3 * high);
}
`;

// everything that happens on the surface
export const WATER = `
uniform highp sampler2DShadow dark;
struct Top { vec2 slope; float foam, rough, fine; };

float shade(vec3 p) {
  vec3 q = vec3(dot(dim[0], p), dot(dim[1], p), dot(dim[2], p)) + dimAt;
  vec2 e = abs(q.xy - 0.5);
  if (max(e.x, e.y) > 0.495 || q.z > 1.0) return 1.0;
#ifdef FULL
  float a = texture(dark, q) * 0.2, w = 1.6 / float(textureSize(dark, 0).x);
  a += (texture(dark, q + vec3(w, w * 0.4, 0)) + texture(dark, q + vec3(-w * 0.4, w, 0)) + texture(dark, q + vec3(-w, -w * 0.4, 0)) + texture(dark, q + vec3(w * 0.4, -w, 0))) * 0.2;
#else
  float a = texture(dark, q);
#endif
  // at night a shadow is only a little darker than the rest
  return mix(a, 1.0, moon * 0.07);
}
// where the water that is here now comes from, along the lines on which it flows: across, and down the stream
vec3 stream(vec2 P) {
  vec2 q = vec2(P.x, -P.y);
  float white = 0.0;
  for (int i = 0; i < ${ROCKS}; i++) {
    vec4 k = rocks[i];
    if (k.z <= 0.0) break;
    vec2 d = vec2(P.x - k.x, k.y - P.y);
    float rr = k.z * k.z, l2 = dot(d, d), m = rr / max(l2, rr);
    q += vec2(-d.x, d.y) * m;
    float l = sqrt(l2) / k.z;
    // a cushion in front of the stone, and a tail behind it
    white += k.w * smoothstep(1.5, 1.02, l) * smoothstep(0.35, -0.6, d.y / k.z);
    float tail = d.y / k.z, side = abs(d.x) / k.z;
    white += k.w * 0.9 * smoothstep(0.2, 1.0, tail) * exp(-tail * 0.32) * smoothstep(1.05 + tail * 0.12, 0.55, side) * smoothstep(0.0, 0.5 + 0.2 * tail, side + 0.35);
  }
  return vec3(q, white);
}
Top top(vec2 P, vec2 far) {
  Top t;
  vec3 s = stream(P);
  vec4 m = mood(P.y);
  t.rough = clamp(river.x + m.x, 0.0, 1.4);
  vec2 q = vec2(s.x, s.y - flow.x), still = vec2(s.x, s.y - flow.x * 0.35);
  float sec = flow.y;
  vec4 a = texture(waves, still * 0.083 + vec2(sec * 0.011, -sec * 0.017));
  vec4 b = texture(waves, q * vec2(0.26, 0.17) + vec2(-sec * 0.013, 0.0));
  vec4 c = texture(waves, q.yx * vec2(0.42, 0.61) + vec2(0.31, sec * 0.03));
  // at night the water stands so still that it is a mirror
  float calm = 1.0 - 0.125 * min(moon, 6.0);
  t.slope = (a.xy - 0.5) * (0.16 * calm + 0.34 * t.rough) + (b.xy - 0.5) * (0.10 * calm + 1.15 * t.rough) + (c.yx - 0.5) * (0.05 * calm + 0.95 * t.rough);
#ifdef FULL
  t.fine = texture(waves, q * 0.71 + vec2(sec * 0.05, 0.0)).a * 0.5 + texture(waves, q * 0.53 - vec2(0.3, sec * 0.04)).a * 0.5;
#else
  t.fine = texture(waves, q * 0.71 + vec2(sec * 0.05, 0.0)).a * 0.72 + 0.14;
#endif
  vec2 e = (P - traced.xy) * traced.zw;
  vec4 mark = texture(trace, e);
  mark.xy = vec2(texture(trace, e + vec2(pace.x, 0)).r, texture(trace, e + vec2(0, pace.y)).r) - mark.r;
  vec2 inside = smoothstep(vec2(0.5), vec2(0.44), abs(e - 0.5));
  mark *= inside.x * inside.y;
  t.slope += mark.xy * 2.6;
  // foam: cells that open and close, drawn out along the stream
  float fall = clamp(m.y - 1.0, 0.0, 1.0);
  float f = river.y * 0.55 + min(m.y, 1.0) + s.z * (0.16 + 0.55 * t.rough) + mark.b;
  float cells = texture(stuff, q * vec2(0.23, 0.13)).g, fine = texture(stuff, q * vec2(0.71, 0.45) + 0.37).g;
  float net = cells * 0.6 + fine * 0.4 + (b.z - 0.5) * 0.5;
  f = clamp(f, 0.0, 1.0);
  t.foam = smoothstep(1.02 - f, 1.30 - f * 0.75, net) * smoothstep(0.02, 0.2, f);
  // where it falls it is all long white threads, and much faster
  if (fall > 0.0) {
    vec2 w = vec2(s.x * 0.36, s.y * 0.030 - flow.x * 0.075);
    float one = texture(stuff, w).g, two = texture(stuff, w * vec2(2.7, 1.6) + 0.3).g;
    float thread = smoothstep(0.16, 0.66, one * 0.62 + two * 0.52);
    t.foam = mix(t.foam, 0.16 + 0.84 * thread, fall);
    t.slope.x += (one - two) * 0.9 * fall;
    t.fine = mix(t.fine, two, fall * 0.7);
  }
  return t;
}
// the net of light on the bed: bright where waves above bring the light together
float net(vec2 q, float deep) {
  float sec = flow.y;
  vec2 d = vec2(0.0, flow.x * 0.5);
  float a = texture(stuff, (q + d) * 0.135 + vec2(sec * 0.012, sec * 0.007)).r;
  float b = texture(stuff, (q.yx + d.yx) * 0.112 + vec2(-sec * 0.009, sec * 0.013) + 0.43).r;
  return 0.42 + 2.6 * a * b + 1.5 * min(a, b) * min(a, b) + 0.35 * (a + b);
}
vec3 under(vec3 c, float deep, vec3 v, float sun) {
  float far = deep / max(0.25, abs(v.y));
  vec3 gone = exp(-absorb * far);
  vec3 lit = scatter * (0.35 + 0.65 * sun);
  return c * gone + lit * (1.0 - exp(-(absorb * 0.6 + 0.12) * far));
}
// what the water mirrors: the sky, the sun's haze, and the leaves that hang over the river
vec3 sky(vec3 r, vec2 P) {
  vec3 c = mix(horizon, zenith, pow(clamp(r.y, 0.0, 1.0), 0.6));
  float s = max(0.0, dot(r, sunDir));
  c += sunCol * (pow(s, 6.0) * (0.10 - 0.013 * moon) + pow(s, 90.0) * (0.30 - 0.03 * moon));
  vec2 q = P + r.xz / max(r.y, 0.2) * 7.0;
#ifdef FULL
  float l = texture(stuff, q * 0.043).b * 0.65 + texture(stuff, q * 0.17).b * 0.35;
#else
  float l = texture(stuff, q * 0.05).b * 0.8 + 0.1;
#endif
  float leaves = smoothstep(0.62 - river.w * 0.35, 0.70 - river.w * 0.35, l);
  return mix(c, leafy, leaves * min(1.0, river.w * 1.6));
}
vec3 surface(vec3 c, vec2 P, vec3 v, Top t, float sun) {
  vec3 n = normalize(vec3(-t.slope.x, 1.0, -t.slope.y));
  float nv = max(dot(n, v), 0.03), f = 0.025 + 0.975 * pow(1.0 - nv, 5.0);
  vec3 r = reflect(-v, n);
  r.y = abs(r.y);
  c = mix(c, sky(r, P), min(1.0, f * 1.4 + 0.035));
  // at night the moon itself lies on the water, whole as long as nothing moves there
  if (moon > 0.0) {
    vec3 q = reflect(-v, normalize(vec3(-t.slope.x * 0.05, 1.0, -t.slope.y * 0.05)));
    float m = dot(q, sunDir), face = smoothstep(0.99868, 0.99888, m);
    if (face > 0.0) face *= 0.030 + 0.105 * smoothstep(0.25, 0.75, textureLod(stuff, q.xz * 1.5 + 0.2, 0.0).b);
    c += moon * vec3(1.0, 0.95, 0.84) * (face + 0.010 * pow(max(m, 0.0), 260.0));
  }
  // glitter: only where the water is broken, small stars that come and go
  vec3 h = normalize(v + sunDir);
  float g = max(0.0, dot(normalize(vec3(-t.slope.x * 1.3, 1.0, -t.slope.y * 1.3)), h));
  float star = smoothstep(0.60, 0.78, t.fine);
  c += sunCol * (pow(g, 260.0) * (0.10 + 6.0 * star) + pow(g, 28.0) * star * 0.5 * t.rough) * flow.w * sun;
  // foam is lit like snow, and is a little blue on its dark side
  vec3 white = sunCol * (0.16 + 0.40 * max(0.0, dot(normalize(n + vec3(0.0, 0.3, 0.0)), sunDir))) * sun + mix(zenith, horizon, 0.5) * 0.42 + scatter * 0.6;
  white *= 0.72 + 0.40 * t.fine;
  return mix(c, white, t.foam * 0.9);
}
`;

// How a solid thing is lit. c its colour, N where it faces, v to the eye, sun how much of the sun gets there
export const LIT = `
vec3 lit(vec3 c, vec3 p, vec3 N, vec3 v, float sun, float gloss, float thin, float open) {
  float nl = dot(N, sunDir), up = N.y * 0.5 + 0.5;
  vec3 low = mix(mix(zenith, horizon, 0.5) * 0.32, zenith * 0.5 + horizon * 0.32, up) * open;
  // the water throws light back up at everything that stands in it
  float dance = net(p.xz + p.y * 0.7, 1.0);
  low += (scatter * 2.2 + sunCol * 0.045 * dance) * (1.0 - up) * exp(-max(0.0, p.y) * 0.5) * open;
  float bright = p.y < 0.0 ? mix(1.0, dance, river.z * smoothstep(0.0, 0.5, -p.y)) : 1.0;
  vec3 r = c * (low + sunCol * max(0.0, mix(nl, nl * 0.7 + 0.3, thin)) * sun * bright);
  r += c * c * sunCol * max(0.0, -nl) * (0.3 + 0.7 * sun) * thin * 0.9;
  vec3 back = reflect(-v, N), h = normalize(v + sunDir);
  float rim = pow(1.0 - max(0.0, dot(N, v)), 3.0);
  r += mix(horizon, zenith, clamp(back.y, 0.0, 1.0)) * gloss * (0.05 + 0.55 * rim) * open;
  r += sunCol * sun * step(0.0, nl) * pow(max(0.0, dot(N, h)), mix(10.0, 240.0, gloss * gloss)) * gloss * gloss * 0.9;
  return r + horizon * rim * 0.10 * open;
}
// the same, seen through the water if it lies below
vec3 wet(vec3 c, vec3 p, vec3 v, float sun) {
  if (p.y >= 0.0) return c;
  vec2 P = eye.xz + (p.xz - eye.xz) * eye.y / (eye.y - p.y);
  return surface(under(c, -p.y, v, sun), P, v, top(P, vec2(0)), sun);
}
`;

// How a picture is finished. At the full level the light itself is kept, and film.js does the rest.
export const FINISH = `
uniform vec2 dots;
uniform vec4 grade;   // exposure, how dark the corners are, where words begin (from below), saturation
vec3 finish(vec3 c) {
  // whatever goes on behind words, they can be read
  c = max(c * grade.x, 0.0) * (1.0 - 0.87 * smoothstep(grade.z + 0.05, grade.z - 0.05, gl_FragCoord.y / dots.y));
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  c = pow(clamp(c, 0.0, 1.0), vec3(0.4545));
  c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, grade.w);
  vec2 q = gl_FragCoord.xy / dots - 0.5;
  c *= mix(vec3(1.0), vec3(0.36, 0.40, 0.52), min(1.0, dot(q, q) * grade.y));
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  return c + g / 160.0;
}
#ifdef FULL
vec4 give(vec3 c, float a) { return vec4(min(c, vec3(60.0)) * a, a); }
#else
vec4 give(vec3 c, float a) { return vec4(finish(c) * a, a); }
#endif
`;
export const PLACE = `
vec4 seen(vec3 p) { vec4 q = vec4(p, 1.0); return vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q)); }
// what lies below swims
vec3 swims(vec3 p) {
  if (p.y >= 0.0) return p;
  vec2 P = eye.xz + (p.xz - eye.xz) * eye.y / max(0.01, eye.y - p.y);
  vec2 s = textureLod(waves, vec2(P.x, -P.y - flow.x) * vec2(0.26, 0.17), 2.0).xy - 0.5;
  p.xz += s * min(0.5, -p.y) * (0.2 + 0.7 * river.x) * flow.z;
  return p;
}
// the point of the surface through which p is seen
vec2 through(vec3 p) { return p.y >= 0.0 ? p.xz : eye.xz + (p.xz - eye.xz) * eye.y / max(0.01, eye.y - p.y); }
`;
export const cut = (text, full) =>
  full ? text.replace('#version 300 es', '#version 300 es\n#define FULL') : text;
