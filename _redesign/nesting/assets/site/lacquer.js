/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How light falls on wood, lacquer and gold leaf. One program draws all that is solid, a second one what is only light or shade.
//
// There is one sun. It comes through a window into the room, and through the gap between two halves into a doll. Both are
// worked out on the spot: a line from the thing to the sun either ends in the gap or on the wall. The same sum with the
// line that a shiny thing sends back shows the gap, or the window, in the lacquer. So nothing is drawn twice.

export const PLACES = ['at', 'normal', 'skin', 'm0', 'm1', 'm2', 'dye', 'cell', 'timber', 'more'];

export const VERTEX = `#version 300 es
precision highp float;
in vec3 at, normal, skin;
in vec4 m0, m1, m2, dye, cell, timber, more;
uniform vec4 rows[4];
out vec3 p, n;
out vec3 uv;
flat out vec4 colour, sheet, wood, how;
void main() {
  vec4 q = vec4(at, 1.0);
  p = vec3(dot(m0, q), dot(m1, q), dot(m2, q));
  vec3 k = normal / max(m0.xyz * m0.xyz + m1.xyz * m1.xyz + m2.xyz * m2.xyz, 1e-9);
  n = vec3(dot(m0.xyz, k), dot(m1.xyz, k), dot(m2.xyz, k));
  uv = skin;
  colour = dye;
  sheet = cell;
  wood = timber;
  how = more;
  vec4 w = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
}`;

const LIGHT = `
uniform vec3 eye, sun, day, sky, ground, glass, across, upright, air;
uniform vec4 pane;            // the window: where it is, seen from the sun, and half its size
uniform vec4 hall[2], gap[2];// the hollow around the first and the second doll: x, z, radius, 1 for the open room; from, to, softness, brightness
uniform vec3 beyond[2], bark[2]; // what is seen through the gap, and the wood around
uniform vec4 stand[2], girth[2]; // who stands in the light there: x, z, height of shoulder and crown; how wide she is at both
uniform vec4 calm[2], quiet[2];  // where words lie on her, how quiet it is there and how soft the edge
uniform vec4 lamps[2];           // a small lamp in her belly, and how bright it is
uniform vec2 dots;
uniform float time;

// how high a line meets the round wall
float meets(vec3 p, vec3 l, vec4 r) {
  vec2 d = p.xz - r.xy, f = l.xz;
  float a = max(dot(f, f), 1e-4), b = dot(d, f), c = dot(d, d) - r.z * r.z;
  return p.y + l.y * (sqrt(max(0.0, b * b - a * c)) - b) / a;
}
float between(float y, vec4 g, float soft) {
  return smoothstep(g.x - soft, g.x + soft, y) * smoothstep(g.y + soft, g.y - soft, y);
}
// a window of two by three panes. The leaves outside move a little
float window(vec2 q, float soft) {
  vec2 a = abs(q);
  float w = smoothstep(1.0 + soft, 1.0 - soft, a.x) * smoothstep(1.0 + soft, 1.0 - soft, a.y);
  w *= smoothstep(0.04 - soft * 0.6, 0.06 + soft, a.x) * smoothstep(0.03 - soft * 0.5, 0.05 + soft, abs(a.y - 0.36));
  return w;
}
float leaves(vec2 q, float t) {
  q += vec2(sin(t * 0.7 + q.y * 2.0), cos(t * 0.53 + q.x)) * 0.05;
  vec2 g = q * mat2(2.1, 1.3, -1.2, 2.3);
  float a = sin(g.x * 2.3 + sin(g.y * 1.7)) * sin(g.y * 2.9 + sin(g.x * 2.1 + 2.0));
  a += 0.6 * sin(g.x * 5.1 + 1.0 + a) * sin(g.y * 4.3);
  return smoothstep(-0.1, 0.55, a + 0.62 - 0.75 * smoothstep(-0.2, 1.3, q.y - q.x * 0.6));
}
float behind(vec3 p, vec4 s, vec4 g) {
  if (g.x <= 0.0) return 1.0;
  vec2 d = s.xy - p.xz, f = sun.xz;
  float a = dot(f, f), t = dot(d, f) / a;
  if (t <= g.x * 0.4) return 1.0;
  float y = p.y + sun.y * t, off = length(d - f * t), blur = 0.12 * g.x + 0.05 * t;
  float r = mix(g.x, g.y, smoothstep(s.z - g.y * 0.5, s.z + g.y * 0.4, y)), low = smoothstep(s.w + blur, s.w - g.y * 0.8, y);
  return mix(1.0, smoothstep(r * low - blur, r * low + blur, off), low);
}
// how much of the sun gets here
float reaches(vec3 p, int k) {
  if (hall[k].w > 0.5) {
    vec2 q = (vec2(dot(p, across), dot(p, upright)) - pane.xy) / pane.zw;
    return window(q, 0.05) * mix(0.35, 1.0, leaves(q, time));
  }
  return between(meets(p, sun, hall[k]), gap[k], gap[k].z);
}
// what a shiny thing shows
vec3 mirror(vec3 p, vec3 r, int k, float rough) {
  if (hall[k].w > 0.5) {
    float f = dot(r, glass);
    vec2 q = vec2(dot(r, normalize(vec3(glass.z, 0.0, -glass.x))), dot(r, cross(glass, normalize(vec3(glass.z, 0.0, -glass.x))))) / max(f, 0.01);
    float w = f > 0.0 ? window(q * vec2(-3.1, -2.2), 0.06 + rough) : 0.0;
    vec3 c = mix(ground * 1.1, sky * 0.55, smoothstep(-0.14, 0.1, r.y));
    c += sky * 0.7 * smoothstep(0.2, 1.0, r.y);
    return c + day * w * 2.6 * (0.55 + 0.45 * smoothstep(1.0, -1.0, q.y));
  }
  float y = meets(p, r, hall[k]), mid = (gap[k].x + gap[k].y) * 0.5, wide = (gap[k].y - gap[k].x) * 0.5;
  // of the ring itself a shiny thing shows a narrow line of light, not all its breadth
  // and more of it on the side of the sun: the ring is no neon tube
  float way = 0.22 + 0.78 * smoothstep(-0.35, 0.9, dot(normalize(r.xz + 1e-4), normalize(sun.xz)));
  float on = way * exp(-pow(abs(y - mid) / (wide * 0.3 + gap[k].z * (0.35 + rough * 6.0)), 2.0)) * smoothstep(0.0, gap[k].z * 2.0, wide);
  float near = exp(-max(0.0, abs(y - mid) - wide) / (hall[k].z * 0.42));
  return mix(bark[k] * (0.12 + 0.9 * near * gap[k].w * way), beyond[k] * gap[k].w * 2.3, on);
}
vec3 finish(vec3 c) {
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  c = sqrt(clamp(c, 0.0, 1.0));
  vec2 q = gl_FragCoord.xy / dots - 0.5;
  c *= mix(vec3(1.0), vec3(0.5, 0.36, 0.42), dot(q, q) * 0.62);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  return c + grain / 160.0;
}
`;

export const SOLID = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray skins;
in vec3 p, n;
in vec3 uv;
flat in vec4 colour, sheet, wood, how;
out vec4 o;
${LIGHT}
void main() {
  vec3 N = normalize(n), v = normalize(eye - p);
  float shine = how.x, far = how.y, soft = how.z, glow = fract(how.w) * 2.0;
  bool own = uv.z < 0.5;
  // 0 and 1: all of it is in the first or the second hollow. 2: her skin is in the first, her hollow is the second
  // 4 more: it stands in the light of the lamp in her belly
  bool lamplit = how.w >= 4.0;
  int k = int(mod(how.w, 4.0));
  if (k > 1) k = own ? 0 : 1;
  bool open = hall[k].w > 0.5;
  // the skin, or the bare wood with the marks of the chisel
  vec4 t = own ? texture(skins, vec3(sheet.xy + uv.xy * sheet.zw, colour.w)) : vec4(1.0);
  vec3 c = t.rgb * colour.rgb;
  if (!own) {
    vec2 g = uv.xy * vec2(1.0, sheet.w * 0.5);
    c = texture(skins, vec3(g, 6.0)).rgb * wood.rgb;
    float turn = uv.y * wood.w, each = fwidth(turn);
    float mark = smoothstep(0.9, 0.2, each);
    N = normalize(N + vec3(0.0, cos(turn * 6.2832) * 0.2 * mark, 0.0));
    c *= 1.0 - 0.13 * mark * (0.5 + 0.5 * sin(turn * 6.2832));
    shine = uv.z > 1.5 ? how.x * 0.6 : 0.25;
  }
  c *= c;
  // gold leaf is known by its colour
  float most = max(c.r, c.g), gold = own ? smoothstep(0.62, 0.8, (min(c.r, c.g * 1.75) - c.b * 1.6) / max(most, 0.02)) * smoothstep(0.24, 0.42, c.r) : 0.0;
  float hush = 0.0;
  // only on her front: what stands behind her keeps its colours
  if (quiet[k].x > 0.0 && own && p.z > stand[k].y) {
    vec2 e = min(p.xy - calm[k].xy, calm[k].zw - p.xy);
    hush = quiet[k].x * smoothstep(-quiet[k].y, quiet[k].y, min(e.x, e.y));
  }
  float nl = dot(N, sun), nv = abs(dot(N, v));
  float lit = 0.0;
  if (nl > -0.06) lit = smoothstep(-0.06, 0.95, nl) * reaches(p, k) * behind(p, stand[k], girth[k]);
  float up = N.y * 0.5 + 0.5;
  vec3 light = mix(ground, sky, up);
  float edge = pow(1.0 - nv, 3.0);
  if (!open) {
    // the ring of day all round, stronger near it, and what the wood throws back
    float mid = (gap[k].x + gap[k].y) * 0.5, wide = (gap[k].y - gap[k].x) * 0.5;
    float near = exp(-max(0.0, abs(p.y - mid) - wide) / (hall[k].z * 0.36)) * smoothstep(0.0, gap[k].z * 3.0, wide) * gap[k].w;
    // paint keeps its own colour better than the wood that throws the light
    vec3 thrown = own ? mix(bark[k], vec3(dot(bark[k], vec3(0.34)) * 1.25), 0.62) : bark[k];
    light = thrown * (0.24 + 0.5 * near) * (0.5 + 0.55 * up) + beyond[k] * near * (0.34 + 0.4 * (1.0 - abs(N.y))) * 0.55;
    edge *= 0.35 + near;
  }
  if (lamplit) {
    vec3 to = lamps[k].xyz - p;
    float d = length(to) / abs(lamps[k].w);
    float on = max(0.0, (dot(N, normalize(to)) + 0.35) / 1.35) / (0.35 + 1.3 * d * d);
    light = vec3(0.2, 0.13, 0.15) * (0.7 + 0.5 * up) + vec3(1.25, 0.86, 0.46) * on;
    edge *= 0.3;
  } else light += day * lit * (1.0 - 0.55 * hush);
  vec3 r = reflect(-v, N);
  vec3 seen = vec3(0.0);
  if (lamplit) seen = vec3(0.1, 0.05, 0.03) + vec3(9.0, 6.5, 3.6) * smoothstep(0.93, 0.985, dot(r, normalize(lamps[k].xyz - p)));
  else if (own) seen = mirror(p, r, k, 0.02 + 0.3 * (1.0 - shine));
  else if (nv < 0.4) seen = mirror(p, r, k, 0.02 + 0.3 * (1.0 - shine)) * smoothstep(0.4, 0.25, nv); // bare wood only shines from the side
  // a thin line of light on the side of the window, not a halo
  float side = smoothstep(-0.1, 0.8, dot(normalize(N.xz + 1e-4), normalize(sun.xz)));
  float fresnel = 0.045 + (0.05 + 0.3 * side) * edge * edge;
  vec3 painted = c * light + seen * fresnel * shine * (1.0 - 0.86 * hush);
  painted += (open ? sky * 0.3 : beyond[k] * 0.1) * edge * side * shine * max(0.0, 1.0 - far) * (own ? 1.0 : 0.2);
  if (gold > 0.0) painted = mix(painted, c * (light * 0.42 + (lamplit ? seen + light * 0.5 : mirror(p, r, k, 0.35) * 1.15)), gold);
  c = painted;
  c = mix(c, colour.rgb * colour.rgb * glow * 2.0 * t.rgb, step(0.01, glow));
  // haze stops just short of 1: what has only begun to fade is not to turn into air for a moment
  c = mix(c, air, far < 0.9995 ? far : 0.0);
  // under dark words the wood is paler, under light ones the lacquer is deeper
  float calmer = hush * quiet[k].z;
  c = mix(c, vec3(0.86, 0.68, 0.44), max(0.0, calmer)) * (1.0 - 0.1 * hush * step(calmer, 0.0) + min(0.0, calmer));
  float a = t.a * (1.0 - max(0.0, far - 1.0)) * mix(1.0, smoothstep(0.0, soft, nv), step(0.001, soft));
  o = vec4(finish(c) * a, a);
}`;

// Shade on the table, glow in the air, dust, a flower that somebody left. A square that faces us or lies flat
export const THIN = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray skins;
in vec3 p, n;
in vec3 uv;
flat in vec4 colour, sheet, wood, how;
out vec4 o;
${LIGHT}
void main() {
  vec2 q = uv.xy * 2.0 - 1.0;
  float d = dot(q, q), a = 0.0;
  int kind = int(how.x);
  if (kind == 0) a = exp(-d * 3.2) - 0.04; // shade
  else if (kind == 1) a = pow(max(0.0, 1.0 - d), 2.0); // glow
  else if (kind == 2) a = max(0.0, 1.0 - q.x * q.x) * smoothstep(-1.0, -0.4, q.y) * smoothstep(1.0, how.y, q.y); // a shaft
  else if (kind == 3) a = smoothstep(1.0, 0.72, d); // a mote
  else if (kind == 4) a = smoothstep(0.16, 0.0, abs(sqrt(d) - 0.84)) ; // a ring
  a = clamp(a, 0.0, 1.0) * wood.w;
  // light is added, shade covers
  o = vec4(colour.rgb * a, a * (1.0 - how.z));
}`;
