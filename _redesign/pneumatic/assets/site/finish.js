/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How things look: the shaders. One light from the left, shadows, the colour of the room on everything, and brass that shows
// the room it hangs in. All colours are squared before they are added up, so that light adds up as light does.
export const ROOMS = 6;

const WORLD = `
uniform vec4 rows[4];
vec4 seen(vec3 p) { vec4 q = vec4(p, 1.0); return vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q)); }`;
const OUT = `
out vec3 P, Nn;
out vec4 paint, stuff;
out vec2 uv;
out float air;
flat out int room;`;

// what every solid thing is seen by
export const LOOK = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
precision highp sampler2DArray;
in vec3 P, Nn;
in vec4 paint, stuff;
in vec2 uv;
in float air;
flat in int room;
#ifdef PIPE
flat in float letter;
in vec3 inside, along, across;
in vec2 level;
in float next, glass;
uniform sampler2D relief;
#endif
#ifdef GOLD
in vec3 rightward, upward, outward;
in float rise;
flat in float which;
uniform sampler2DArray slopes;
#endif
uniform vec3 eye, sun, up[ROOMS], down[ROOMS], ray[ROOMS];
uniform vec4 holes[ROOMS], haze;
uniform vec4 shadeRows[4];
uniform sampler2DArray around;
uniform sampler2D print, blinds, live;
uniform sampler2DShadow shade;
uniform float time;
out vec4 o;
const float PI = 3.14159265;
float lit(vec3 p, float slope) {
  vec4 q = vec4(p, 1.0);
  vec3 s = vec3(dot(shadeRows[0], q), dot(shadeRows[1], q), dot(shadeRows[2], q));
  if (max(abs(s.x), abs(s.y)) > 1.0) return 1.0;
  s = s * 0.5 + 0.5;
  s.z -= 0.0012 + 0.003 * slope;
  float e = BLUR;
#ifdef QUICK
  // once is enough for what is far behind the wall
  if (p.z < -20.0) return texture(shade, s);
  return (texture(shade, s + vec3(e, e * 0.25, 0.0)) + texture(shade, s + vec3(-e * 0.7, e * 0.75, 0.0)) + texture(shade, s + vec3(-e * 0.3, -e, 0.0))) / 3.0;
#else
  // eight places around it make a soft edge
  float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 2.4, r = e * (0.45 + 0.13 * float(i));
    sum += texture(shade, s + vec3(cos(a) * r, sin(a) * r, 0.0));
  }
  return sum / 8.0;
#endif
}
vec3 mirror(vec3 d, float rough) {
  vec2 q = vec2(atan(d.x, d.z) / (2.0 * PI) + 0.5, acos(clamp(-d.y, -1.0, 1.0)) / PI);
  q.y = clamp(1.0 - q.y, 0.02, 0.98);
  vec3 c = textureLod(around, vec3(q.x, q.y, float(room)), rough * 5.0).rgb;
#ifdef PIPE
  // between two rooms it shows a little of both
  if (next > 0.01) c = mix(c, textureLod(around, vec3(q.x, q.y, float(room + 1)), rough * 5.0).rgb, next);
#endif
  return c * c * 3.2;
}
void main() {
  vec3 N = normalize(Nn), V = normalize(eye - P);
  vec4 c = paint;
#ifdef GOLD
  // the skin is made of few pieces, its slopes are known much finer
  vec4 fine = texture(slopes, vec3(uv, which));
  vec2 lean = (fine.yz - 0.502) / 1.6;
  N = normalize(rightward * -lean.x + upward * lean.y + outward * (0.17 * fine.x + 0.004) * (rise < 0.0 ? -1.0 : 1.0));
#endif
  float rough = stuff.x, metal = stuff.y, gloss = stuff.z, open = air, there = 1.0;
#ifdef PIPE
  // the letter that travels inside is pressed through the brass: a satin face with a step around it
  float ridge = 0.0, under = 0.0;
  if (letter > -0.5) {
    vec2 q = inside.xy, cell = vec2(mod(letter, 4.0), floor(letter / 4.0));
    float on = inside.z * step(max(abs(q.x), abs(q.y)), 1.0);
    vec4 h = texture(relief, (cell + clamp(q * 0.5 + 0.5, 0.0, 1.0)) * 0.25) * on;
    vec2 g = (h.yz - 0.502 * on) * 2.0;
    vec3 steep = across * (g.x * level.x - g.y * level.y) + along * (g.x * level.y + g.y * level.x);
    float face = smoothstep(0.35, 0.65, h.x);
    // its own shadow, away from the sun
    vec2 to = vec2(dot(across, sun), dot(along, sun));
    q += vec2(to.x * level.x + to.y * level.y, to.y * level.x - to.x * level.y) * 0.13;
    under = on * (1.0 - face) * texture(relief, (cell + clamp(q * 0.5 + 0.5, 0.0, 1.0)) * 0.25).x;
    ridge = -dot(steep, sun);
    N = normalize(N * (1.0 + 0.6 * face) - steep * 0.9);
    c.rgb = mix(c.rgb * (1.0 - 0.5 * h.a), vec3(1.0, 0.82, 0.46), face);
    rough = mix(rough, mix(0.3, 0.42, face), clamp(h.a * 2.0, 0.0, 1.0));
  }
  bool facingFront = dot(normalize(Nn), V) > 0.0;
  if (glass > 0.5) {
    // clear glass: only its edges are seen, and the bright windows of the house in sharp strips
    if (!facingFront) discard;
    float side = dot(N, across), rim = 1.0 - max(dot(N, V), 0.0), bar = step(0.07, fract(dot(P, along) / 210.0));
    float strips = (smoothstep(-0.84, -0.80, side) - smoothstep(-0.63, -0.60, side)) * bar * 0.85
      + (smoothstep(0.70, 0.72, side) - smoothstep(0.77, 0.79, side)) * 0.6
      + (smoothstep(-0.50, -0.47, side) - smoothstep(-0.42, -0.39, side)) * bar * 0.4;
#ifdef QUICK
    float r = 0.35;
#else
    float r = dot(mirror(reflect(-V, N), 0.05), vec3(0.33));
#endif
    o = vec4(mix(vec3(0.60, 0.93, 0.95), vec3(1.0), strips), clamp(0.05 + 0.75 * rim * rim * rim + strips + 0.16 * r, 0.0, 0.95) * there);
    return;
  }
#ifdef FINE
  if (glass < 0.5) there = clamp(dot(normalize(Nn), V) / max(fwidth(dot(normalize(Nn), V)), 0.02) + 0.5, 0.0, 1.0);
#endif
#endif
#ifndef PIPE
  // a glow of one stands for the small sheet that changes while it is looked at
  bool lively = paint.a > 0.995;
  if (stuff.w > 0.75) {
    vec4 ink = lively ? texture(live, uv) : texture(print, uv);
    // white stands for no paper: only the print is seen
    if (min(c.r, min(c.g, c.b)) > 0.99) {
      if (ink.a < 0.02) discard;
      there = ink.a;
      c.rgb = ink.rgb * ink.rgb / max(ink.a * ink.a, 0.01);
    } else c.rgb = c.rgb * (1.0 - ink.a) + ink.rgb * ink.rgb / max(ink.a, 0.01);
  }
#endif
  float facing = max(dot(N, V), 0.0), sunny = dot(N, sun);
  // the sun comes through a window, or through leaves
  vec4 w = holes[room];
  vec2 g = (P.xy - sun.xy / sun.z * P.z) * w.w;
  vec3 b = texture(blinds, g + vec2(0.0, 0.0)).rgb;
  float gap = clamp(1.0 - dot(w.xyz, 1.0 - b), 0.0, 1.0);
  float s = sunny > 0.0 ? lit(P + N * 3.0, 1.0 - sunny) * gap : 0.0;
  vec3 air_ = mix(down[room], up[room], N.y * 0.5 + 0.5) * (0.35 + 0.65 * open);
  vec3 body = c.rgb * (air_ + ray[room] * max(sunny, 0.0) * s) * (1.0 - metal);
  // what mirrors: all of it for brass, a thin coat for varnish
  vec3 R = reflect(-V, N);
  float thin = pow(1.0 - facing, 5.0);
  vec3 f = mix(vec3(0.04 * gloss), c.rgb, metal);
  f += (1.0 - f) * thin * mix(0.55 * gloss, 0.8, metal);
  // a plain wall seen from the front mirrors nothing to speak of, and most of the picture is that
  vec3 shine = max(f.r, max(f.g, f.b)) < 0.012 ? vec3(0.0) : mirror(R, rough) * (0.42 + 0.58 * open) * (0.62 + 0.38 * s);
  vec3 H = normalize(V + sun);
  float a = max(rough * rough, 0.012), nh = max(dot(N, H), 0.0), d = nh * nh * (a * a - 1.0) + 1.0;
  float spark = min(a * a / (PI * d * d) * 0.25, 9.0) * max(sunny, 0.0) * s;
  vec3 light = body + f * (shine + ray[room] * spark);
#ifdef GOLD
  // it glows from inside, deeper at the edge
  light = light * (1.0 - 0.6 * min(paint.a, 1.0)) + mix(vec3(0.85, 0.10, 0.01), vec3(1.0, 0.42, 0.05), facing * facing) * paint.a * 1.25;
#else
  light += c.rgb * (paint.a > 0.995 ? 0.0 : paint.a) * 1.6;
#endif
  float far = clamp((haze.w - P.z) * 0.00022, 0.0, 0.92);
  light = mix(light, haze.rgb, far * step(P.z, haze.w) * (1.0 - step(0.55, paint.a)));
#ifdef PIPE
  light *= (1.0 - 0.62 * under) * (1.0 + (ridge > 0.0 ? 1.5 : 0.95) * ridge);
#endif
  light = light / (1.0 + max(light - 0.75, 0.0) * 0.55);
  o = vec4(sqrt(light), there);
}`;

export const SOLID = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec3 at;
layout(location=1) in vec4 face;
layout(location=2) in vec4 colour;
layout(location=3) in vec4 kind;
layout(location=4) in vec2 cut;
layout(location=5) in float bone;${WORLD}${OUT}
uniform sampler2D bones;
void main() {
  int b = int(bone + 0.5);
  vec4 r0 = texelFetch(bones, ivec2(0, b), 0), r1 = texelFetch(bones, ivec2(1, b), 0), r2 = texelFetch(bones, ivec2(2, b), 0);
  vec4 more = texelFetch(bones, ivec2(3, b), 0);
  vec4 q = vec4(at, 1.0);
  P = vec3(dot(r0, q), dot(r1, q), dot(r2, q));
  vec3 cx = vec3(r0.x, r1.x, r2.x), cy = vec3(r0.y, r1.y, r2.y), cz = vec3(r0.z, r1.z, r2.z);
  Nn = cross(cy, cz) * face.x + cross(cz, cx) * face.y + cross(cx, cy) * face.z;
  paint = vec4(colour.rgb * colour.rgb * (1.0 + more.rgb), more.a == 0.0 ? colour.a : clamp(colour.a + more.a, 0.0, 0.99));
  stuff = vec4(kind.x, kind.y, kind.w, step(0.0001, cut.x + cut.y));
  uv = cut;
  air = face.w;
  room = int(kind.z * 255.0 + 0.5);
  gl_Position = seen(P);
}`;

// a slice of the pipe: a ring here, a ring there, and the skin between them
export const PIPE = `#version 300 es
precision highp float;
layout(location=0) in vec2 at;
layout(location=1) in vec4 p0;
layout(location=2) in vec4 n0;
layout(location=3) in vec4 t0;
layout(location=4) in vec4 a0;
layout(location=5) in vec4 b0;
layout(location=6) in vec4 p1;
layout(location=7) in vec4 n1;
layout(location=8) in vec4 t1;
layout(location=9) in vec4 a1;
layout(location=10) in vec4 b1;${WORLD}${OUT}
uniform float apart;
flat out float letter;
out vec3 inside, along, across;
out vec2 level;
out float next, glass;
void main() {
  vec4 p = mix(p0, p1, at.y), a = mix(a0, a1, at.y), b = mix(b0, b1, at.y);
  vec3 n = normalize(mix(n0.xyz, n1.xyz, at.y)), t = normalize(mix(t0.xyz, t1.xyz, at.y)), s = cross(t, n);
  float w = at.x * 6.2831853, co = cos(w), si = sin(w), r = p.w * a.x;
  // pinched flat between two fingers it gets as much wider as it gets thinner
  float thin = 1.0 - 0.8 * b.x, wide = 1.0 + 0.5 * b.x;
  vec3 o1 = n * co * thin + s * si * wide;
  float dent = b.y * exp(-pow((w > 3.14159 ? w - 6.2831853 : w) * 1.15, 2.0));
  P = p.xyz + o1 * r * (1.0 - 0.42 * dent);
  Nn = n * co * wide + s * si * thin - t * a.y * p.w;
  along = t;
  across = s;
  letter = a0.z;
  float size = max(b.w, 1.0);
  float angle = w > 3.14159 ? w - 6.2831853 : w;
  // upright on the page, however the pipe lies
  vec2 high = normalize(vec2(s.y, t.y) + 1e-4), q = vec2(angle * r, a0.w + at.y * apart);
  level = vec2(high.y, -high.x);
  inside = vec3(vec2(dot(q, level), dot(q, high)) / size, step(abs(angle), 1.9));
  paint = vec4(1.0, 0.70, 0.27, 0.0);
  paint.rgb = mix(paint.rgb, vec3(0.86, 0.13, 0.08), b.z);
  stuff = vec4(mix(0.17, 0.42, b.z), 1.0 - b.z, 0.4 * b.z, 0.0);
  uv = vec2(0.0);
  air = 1.0;
  room = int(n0.w);
  glass = mix(t0.w, t1.w, at.y);
  next = clamp(mix(n0.w, n1.w, at.y) - float(room), 0.0, 1.0);
  gl_Position = seen(P);
#ifdef DARKEN
  // the sun goes through glass
  if (glass > 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
#endif
}`;
// the ten soft letters: each is bent by a net of three by four places
export const GOLD = `#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0) in vec4 at;
layout(location=1) in vec3 face;${WORLD}${OUT}
uniform sampler2D net;
uniform float puff;
out vec3 rightward, upward, outward;
out float rise;
flat out float which;
vec3 knot(int i, int k) { return texelFetch(net, ivec2(i + k * 3, int(at.w)), 0).xyz; }
void main() {
  // the curve through three places, and the one through four
  float x = at.x * 2.0, y = (0.5 - at.y) * 3.0;
  vec3 a = vec3(x * (x - 1.0) * 0.5, 1.0 - x * x, x * (x + 1.0) * 0.5), da = vec3(x - 0.5, -2.0 * x, x + 0.5);
  float y1 = y - 1.0, y2 = y - 2.0, y3 = y - 3.0;
  vec4 b = vec4(-y1 * y2 * y3 / 6.0, y * y2 * y3 / 2.0, -y * y1 * y3 / 2.0, y * y1 * y2 / 6.0);
  vec4 db = vec4(-(y2 * y3 + y1 * y3 + y1 * y2) / 6.0, (y2 * y3 + y * y3 + y * y2) / 2.0,
    -(y1 * y3 + y * y3 + y * y1) / 2.0, (y1 * y2 + y * y2 + y * y1) / 6.0);
  vec3 p = vec3(0.0), dx = p, dy = p;
  for (int k = 0; k < 4; k++) {
    vec3 l = knot(0, k), m = knot(1, k), r = knot(2, k), line = l * a.x + m * a.y + r * a.z;
    p += line * b[k];
    dy -= line * db[k] * 3.0;
    dx += (l * da.x + m * da.y + r * da.z) * b[k] * 2.0;
  }
  vec4 how = texelFetch(net, ivec2(12, int(at.w)), 0);
  vec3 dz = normalize(cross(dx, dy)) * puff * how.x;
  P = p + dz * at.z;
  rightward = normalize(cross(dy, dz));
  upward = normalize(cross(dz, dx));
  outward = normalize(dz);
  Nn = rightward * face.x + upward * face.y + outward * face.z;
  rise = at.z;
  which = at.w;
  paint = vec4(mix(vec3(1.0, 0.70, 0.22), vec3(0.86, 0.13, 0.08), how.z), how.y);
  stuff = vec4(0.13, 1.0 - 0.9 * how.z, 1.0, 0.0);
  uv = vec2(at.x + 0.5, 0.5 - at.y);
  air = 0.45 + 0.55 * smoothstep(0.0, 0.7, abs(at.z));
  room = int(how.w + 0.5);
  gl_Position = seen(P);
}`;
export const DARK = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(1.0); }`;
