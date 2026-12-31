/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the houses look: plaster in washed colours, carved shutters, cornices with their shadows, roofs with stains and tiles.
// Everything is one box, and the card works out the rest where it is seen. At night some windows are lit.
import { FRAG, VERT, NOISE, SKY, SHADE, LIGHT, out } from './glsl.js';
import { quads } from './stage/swarm.js';
import { FIELD } from './town.js';

const PLACE = `${VERT}
in vec3 at;
in vec4 a, b, c; // where its middle is, and its turn | half its size, what it is | dice, colour, its foot, more
out vec3 p, l;
flat out vec3 n, size1;
flat out vec4 is;
void main() {
  int face = gl_VertexID / 6;
  vec3 m = face == 0 ? vec3(0, 0, 1) : face == 1 ? vec3(0, 0, -1) : face == 2 ? vec3(1, 0, 0) : face == 3 ? vec3(-1, 0, 0) : face == 4 ? vec3(0, 1, 0) : vec3(0, -1, 0);
  vec3 q = at * b.xyz;
  if (b.w == 5.0) {
    if (at.y > 0.0) q.z *= 0.03;
    if (face < 2) m = normalize(vec3(0.0, b.z, m.z * b.y * 2.0));
  }
  float s = sin(a.w), k = cos(a.w);
  mat2 t = mat2(k, s, -s, k);
  l = q;
  q.xz = t * q.xz;
  m.xz = t * m.xz;
  p = q + a.xyz;
  n = m;
  size1 = b.xyz;
  is = vec4(b.w, c.xy, c.w);
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec3 p, l;
flat in vec3 n, size1;
flat in vec4 is;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float time, lamps, beat;
${NOISE}
${SKY}
${SHADE(fine ? 11 : 4)}
${LIGHT}
${out(fine)}
float slab(vec2 v, vec2 b) { vec2 d = abs(v) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
// the washed colours of the town
vec3 wash(float k) {
  k *= 9.0;
  return k < 1.0 ? vec3(0.62, 0.40, 0.17) : k < 2.0 ? vec3(0.66, 0.55, 0.38) : k < 3.0 ? vec3(0.17, 0.40, 0.40) : k < 4.0 ? vec3(0.60, 0.22, 0.19) : k < 5.0 ? vec3(0.70, 0.63, 0.48)
    : k < 6.0 ? vec3(0.16, 0.24, 0.45) : k < 7.0 ? vec3(0.33, 0.45, 0.27) : k < 8.0 ? vec3(0.66, 0.36, 0.13) : vec3(0.58, 0.30, 0.31);
}
vec3 timber(float k) { return k < 0.45 ? vec3(0.12, 0.045, 0.022) : k < 0.65 ? vec3(0.03, 0.15, 0.13) : k < 0.82 ? vec3(0.05, 0.11, 0.24) : vec3(0.26, 0.085, 0.03); }
void main() {
  vec3 to = p - eye;
  float away = length(to), kind = is.x, seed = is.y;
  vec3 d = to / away, N = n;
  float side = step(0.5, abs(n.z)), top = step(0.5, n.y);
  // a place on the face, in metres. Across, and up from its foot
  vec2 uv = top > 0.5 ? l.xz : vec2(side > 0.5 ? l.x : l.z, l.y);
  vec2 half1 = top > 0.5 ? size1.xz : vec2(side > 0.5 ? size1.x : size1.z, size1.y);
  float px = max(0.004, away * 0.0011 / max(0.12, abs(dot(n, d))) ${fine ? '' : '* 1.9'});
  float near = smoothstep(0.35, 0.05, px);
  vec4 t1 = texture(tile, uv * 0.11 + seed * 7.0), t2 = texture(tile, uv * 0.67 + seed * 3.0);
  vec3 c = wash(fract(is.z * 3.7)), own = vec3(0.0);
  float gloss = 0.0, dark = 1.0;
  float rain = texture(tile, vec2(uv.x * 0.9 + seed, uv.y * 0.05)).g;
  if (kind < 0.5 && top < 0.5) {
    // ---- the front of a house
    float foot = uv.y + half1.y, wide = half1.x * 2.0, bays = max(1.0, floor(wide / 2.15 + 0.5)), bw = wide / bays, fh = 3.1;
    float x = uv.x + half1.x;
    vec2 cell = vec2(floor(x / bw), floor(foot / fh)), q = vec2(x - (cell.x + 0.5) * bw, foot - cell.y * fh);
    vec2 key = cell + floor(seed * 97.0);
    float r = hash1(key), r2 = hash1(key * 1.7 + 3.1), arch = step(0.45, fract(seed * 7.7)), style = fract(seed * 3.3);
    float brick1 = smoothstep(0.66, 0.70, t1.r + (t2.g - 0.5) * 0.25);
    vec3 bricks = vec3(0.42, 0.17, 0.09) * (0.7 + 0.6 * texture(tile, floor(vec2(uv.x * 4.0 + mod(floor(uv.y * 12.0), 2.0) * 0.5, uv.y * 12.0)) * 0.173).a);
    c *= 0.78 + 0.44 * t1.g;
    c = mix(c, bricks, brick1 * 0.8);
    c *= mix(1.0, 0.55 + 0.9 * rain, 0.55); // rain ran down here for years
    c = mix(c, c * vec3(0.55, 0.5, 0.48), smoothstep(3.4, 0.2, foot));
    vec3 wood = timber(fract(seed * 5.3));
    // windows: a carved frame, shutters folded back, dark behind it, and a lamp at night
    vec2 w = vec2(min(0.56, bw * 0.27), 0.80 + 0.1 * style), m = q - vec2(0.0, 1.62);
    vec2 v2 = vec2(side > 0.5 ? d.x : d.z, d.y) / max(0.25, abs(dot(n, d)));
    float dome = arch * (w.x - sqrt(max(0.0, w.x * w.x - m.x * m.x)));
    float hole = max(abs(m.x) - w.x, max(-m.y - w.y, m.y - w.y + dome * 0.9));
    float closed = step(r, 0.16);
    float frame = smoothstep(px, -px, hole - 0.17) * step(r, 0.93), in1 = smoothstep(px, -px, hole) * step(r, 0.93);
    vec3 carve = wood * (0.55 + 1.5 * smoothstep(0.35, 0.65, texture(tile, q * vec2(2.3, 2.3)).g) * near + 0.4);
    // shutters beside it
    float leaf = smoothstep(px, -px, slab(vec2(abs(m.x) - w.x * 1.55 - 0.13, m.y), vec2(w.x * 0.46, w.y))) * step(0.42, style) * step(r2, 0.72) * step(r, 0.93);
    vec3 shutter = timber(fract(seed * 11.9)) * 1.9 * (0.72 + 0.4 * step(0.5, fract(m.y * 9.0)) * near + 0.2 * (1.0 - near));
    c = mix(c, shutter, leaf);
    c = mix(c, carve, frame);
    // seen a little from the side, the room lies deeper
    vec2 deep = m + v2 * 0.34;
    float inside = smoothstep(px, -px, max(abs(deep.x) - w.x, abs(deep.y) - w.y));
    vec3 room = mix(vec3(0.035, 0.018, 0.014), carve * 0.5, 1.0 - inside);
    float lattice = max(step(0.42, abs(fract(m.x * 5.5) - 0.5)), step(0.42, abs(fract(m.y * 5.5) - 0.5)));
    vec3 pane = mix(room, wood * 1.3, max(closed * 0.9, lattice * 0.8 * near * step(0.6, fract(seed * 9.1 + r))));
    c = mix(c, pane, in1);
    float lamp1 = step(r2, 0.50 * lamps) * in1 * (1.0 - closed);
    vec3 warm = mix(vec3(1.0, 0.42, 0.10), vec3(1.0, 0.66, 0.30), fract(r * 7.0));
    own += lamp1 * warm * (0.8 + 1.5 * exp(-dot(deep - vec2(0.1, 0.5), deep - vec2(0.1, 0.5)) * 3.0)) * (1.0 - 0.75 * lattice * near) * (0.5 + r) * 1.15;
    // the light that falls out on the frame and the wall
    own += c * warm * step(r2, 0.50 * lamps) * step(r, 0.93) * (1.0 - closed) * 0.7 * exp(-max(0.0, hole) * 3.4) * (1.0 - in1);
    // a sill, a cornice on every floor, and what they throw below them
    float sill = smoothstep(px, -px, slab(m + vec2(0.0, w.y + 0.12), vec2(w.x + 0.24, 0.06))) * step(r, 0.93);
    c = mix(c, vec3(0.62, 0.52, 0.38), sill * 0.8);
    float drop = 0.18 + 0.5 * max(0.0, sunDir.y);
    dark *= 1.0 - 0.5 * smoothstep(drop, 0.0, fh - q.y) - 0.45 * smoothstep(0.3, 0.0, w.y - m.y - dome) * in1;
    float band = smoothstep(px, -px, abs(q.y - 0.1) - 0.12);
    vec3 frieze = mix(wood * 2.2, vec3(0.62, 0.50, 0.33), step(0.5, style)) * (0.7 + 0.6 * step(0.5, fract(x * 3.2)) * near);
    c = mix(c, frieze, band * 0.9);
    N = normalize(N + vec3(0.0, 0.35 * smoothstep(0.08, 0.24, q.y) * band, 0.0));
    gloss = in1 * (1.0 - inside * 0.4) * 0.35;
  } else if (kind < 0.5 || kind == 8.0) {
    // ---- a flat roof: lime, broken white tiles, or red ones, and what the rain left
    float style = fract(seed * 4.7);
    vec3 lime = vec3(0.36, 0.30, 0.235), china = vec3(0.44, 0.43, 0.40), red = vec3(0.36, 0.14, 0.075);
    vec2 g = fract(uv * 2.6) - 0.5;
    float joint = smoothstep(0.47 - px * 2.0, 0.49, max(abs(g.x), abs(g.y))) * near;
    float chip = texture(tile, uv * 1.9).a;
    c = style < 0.42 ? lime : style < 0.68 ? mix(china * (0.8 + 0.3 * chip * near), lime * 0.7, joint * 0.35) : mix(red * (0.8 + 0.4 * texture(tile, floor(uv * 2.6) * 0.137).a), red * 0.4, joint);
    // many are painted, against the rain and because somebody liked the colour
    if (style > 0.30 && style < 0.42) c = vec3(0.10, 0.25, 0.27);
    else if (style > 0.60 && style < 0.68) c = mix(vec3(0.40, 0.19, 0.17), vec3(0.42, 0.36, 0.26), joint * 0.6);
    else if (style < 0.09) c = vec3(0.16, 0.24, 0.17);
    if (kind == 8.0) c = mix(vec3(0.46, 0.19, 0.11) * (0.8 + 0.4 * texture(tile, floor(uv * 2.6) * 0.137).a), vec3(0.2, 0.09, 0.06), joint);
    c *= 0.30 + 1.05 * t1.r;
    c = mix(c, c * 0.45, smoothstep(0.50, 0.66, t2.r) * 0.7);
    // where the water stands after the rain, and the paths that feet have made
    c = mix(c, c * vec3(0.62, 0.66, 0.60), smoothstep(0.55, 0.63, texture(tile, uv * 0.045 + seed * 2.0).g));
    float rim = min(half1.x - abs(uv.x), half1.y - abs(uv.y));
    c *= 0.6 + 0.4 * smoothstep(0.1, 0.9, rim + (t2.g - 0.5) * 0.6);
  } else if (kind == 1.0) {
    // ---- the wall round a roof, sometimes with a row of holes in the shape of leaves
    c = mix(c, vec3(0.66, 0.58, 0.46), 0.45) * (0.7 + 0.6 * t1.g) * mix(1.0, 0.5 + rain, 0.5);
    float x = fract(uv.x / 0.44) - 0.5, y = (uv.y + 0.02) / 0.44;
    float leaf = max(length(vec2(x + 0.24, y)) , length(vec2(x - 0.24, y))) - 0.40;
    if (fract(seed * 5.0) > 0.55 && top < 0.5) { float h1 = smoothstep(px * 2.0, -px * 2.0, leaf); c = mix(c, c * vec3(0.16, 0.13, 0.15), h1 * 0.92); }
    c *= 0.75 + 0.25 * smoothstep(-half1.y, -half1.y + 0.35, uv.y);
  } else if (kind == 7.0) {
    vec2 g = vec2(uv.x * 4.0, uv.y * 11.0);
    g.x += mod(floor(g.y), 2.0) * 0.5;
    float joint = max(step(0.43, abs(fract(g.x) - 0.5)), step(0.40, abs(fract(g.y) - 0.5))) * near;
    c = mix(vec3(0.44, 0.17, 0.09) * (0.65 + 0.7 * texture(tile, floor(g) * 0.137).a), vec3(0.42, 0.36, 0.29), joint);
    c *= 0.75 + 0.5 * t1.r;
  } else if (kind == 2.0) {
    // ---- the hut over the stairs: a painted foot, a row of holes for the air, and its door with marigolds over it
    c = mix(c, vec3(0.58, 0.50, 0.38), 0.45) * (0.62 + 0.55 * t1.g + 0.25 * t2.r) * mix(1.0, 0.45 + 1.05 * rain, 0.6);
    float foot = uv.y + half1.y, front1 = side * (1.0 - top);
    vec3 paint1 = fract(seed * 7.0) < 0.5 ? vec3(0.40, 0.09, 0.05) : vec3(0.07, 0.17, 0.30);
    c = mix(c, paint1 * (0.7 + 0.6 * t1.g), smoothstep(px, -px, foot - 0.52) * (1.0 - top));
    c = mix(c, vec3(0.74, 0.66, 0.50), smoothstep(px, -px, abs(foot - 0.56) - 0.03) * (1.0 - top));
    vec2 g = vec2(fract(uv.x / 0.24) - 0.5, (half1.y - uv.y - 0.26) / 0.24);
    c = mix(c, c * vec3(0.14, 0.11, 0.12), smoothstep(px * 4.0, -px * 4.0, abs(g.x) + abs(g.y) - 0.36) * (1.0 - top) * step(abs(uv.x), half1.x - 0.22));
    vec2 m = vec2(uv.x + (seed - 0.5) * half1.x * 0.5, foot - 0.94);
    float round2 = 0.42 - sqrt(max(0.0, 0.1764 - m.x * m.x));
    float door = max(abs(m.x) - 0.42, max(-m.y - 0.94, m.y - 0.94 + round2 * 0.8)), in1 = smoothstep(px, -px, door) * front1;
    vec3 wood = timber(fract(seed * 17.0)) * 2.0;
    float board = abs(fract(m.x * 4.2) - 0.5), panel = max(abs(abs(m.x) - 0.2) - 0.12, abs(abs(m.y + 0.1) - 0.42) - 0.32);
    c = mix(c, wood * (0.72 + 0.3 * t2.g) * (1.0 - 0.45 * smoothstep(0.03, 0.0, abs(panel)) * near) * (1.0 - 0.6 * smoothstep(px + 0.008, 0.0, abs(m.x))), in1);
    c = mix(c, vec3(0.62, 0.50, 0.32) * (0.8 + 0.4 * step(0.5, fract((m.x + m.y) * 7.0))), smoothstep(px, -px, abs(door - 0.07) - 0.055) * front1);
    float loop1 = m.y - 0.98 + 0.10 * abs(sin(m.x * 9.5)), bead = step(0.5, fract(m.x * 16.0));
    c = mix(c, mix(vec3(0.85, 0.33, 0.01), vec3(0.88, 0.58, 0.03), bead), smoothstep(px, -px, abs(loop1) - 0.045) * front1 * step(abs(m.x), 0.56));
    dark *= 1.0 - 0.4 * smoothstep(0.35, 0.0, half1.y - uv.y) * (1.0 - top);
    float bulb = length(vec2(m.x, m.y - 1.22));
    own += vec3(1.0, 0.62, 0.26) * lamps * step(fract(seed * 23.0), 0.6) * front1 * (smoothstep(0.05 + px, 0.03, bulb) * 5.0 + 0.7 * c * exp(-bulb * 1.2));
  } else if (kind == 3.0) {
    vec4 g = texture(tile, uv.yx * vec2(1.7, 0.31) + seed);
    c = timber(is.z) * (1.2 + 1.7 * g.g);
    gloss = 0.12;
  } else if (kind == 4.0) {
    c = mix(c, vec3(0.72, 0.64, 0.52), 0.6) * (0.75 + 0.5 * t1.g);
    if (half1.x > 4.2 && half1.x < 5.0 && side > 0.5) {
      // the edge of a roof where somebody stands is painted: leaves between two lines
      float y = uv.y / half1.y, x = fract(uv.x / 0.34) - 0.5, leaf = max(length(vec2(x + 0.30, y * 0.42)), length(vec2(x - 0.30, y * 0.42))) - 0.46;
      vec3 dye = fract(is.z * 7.0) < 0.5 ? vec3(0.50, 0.07, 0.06) : vec3(0.05, 0.14, 0.30);
      c = vec3(0.72, 0.58, 0.36) * (0.62 + 0.6 * t1.g) * (0.6 + 0.6 * rain);
      c = mix(c, dye * (0.7 + 0.7 * t2.g), smoothstep(px * 3.0, -px * 3.0, leaf) * 0.92);
      c = mix(c, vec3(0.72, 0.36, 0.04), smoothstep(px * 3.0, -px * 3.0, leaf + 0.24) * 0.9);
      c = mix(c, dye * 0.8, smoothstep(px, -px, abs(abs(y) - 0.86) * half1.y - 0.012));
    }
  } else if (kind == 9.0) {
    // ---- the lanes: stones and dust, awnings over the stalls, and heads
    c = vec3(0.30, 0.22, 0.155) * (0.45 + 0.9 * t1.g) * (0.75 + 0.5 * t2.r);
    vec2 s = uv * vec2(0.42, 0.55), i = floor(s), f = fract(s) - 0.5;
    float h = hash1(i), stall = slab(f + (hash2(i) - 0.5) * 0.2, vec2(0.30 + 0.12 * h, 0.27));
    vec3 cover = h < 0.2 ? vec3(0.62, 0.08, 0.10) : h < 0.35 ? vec3(0.75, 0.46, 0.07) : h < 0.5 ? vec3(0.05, 0.28, 0.33) : vec3(0.60, 0.52, 0.38);
    cover *= 0.65 + 0.5 * step(0.5, fract(f.x * 5.0 + h)) + 0.2 * t2.g;
    c *= 1.0 - 0.55 * smoothstep(0.16, 0.0, stall) * step(h, 0.62);
    c = mix(c, cover, smoothstep(px * 0.5, -px * 0.5, stall) * step(h, 0.62));
    vec2 w = uv * 1.25 + vec2(0.0, time * 0.25 * (step(0.5, fract(floor(uv.x * 1.25) * 0.5)) * 2.0 - 1.0)), j = floor(w);
    float h2 = hash1(j + 7.0), head = length(fract(w) - 0.5 - (hash2(j) - 0.5) * 0.5);
    vec3 coat = h2 < 0.15 ? vec3(0.65, 0.09, 0.16) : h2 < 0.3 ? vec3(0.72, 0.60, 0.36) : vec3(0.08, 0.22, 0.38);
    c = mix(c, mix(vec3(0.03), coat, smoothstep(0.11, 0.15, head)), smoothstep(0.30, 0.24, head) * step(h2, 0.42) * step(0.0, stall) * smoothstep(0.30, 0.10, px));
    own += vec3(1.0, 0.52, 0.18) * lamps * (0.05 + 0.5 * step(h, 0.5) * exp(-max(0.0, stall) * 9.0)) * (0.5 + t1.g);
  }
  else if (kind == 5.0) {
    // ---- red tiles in rows, every one bent
    float row = uv.y * 2.4, x = fract(uv.x * 3.1) - 0.5, step1 = fract(row);
    c = vec3(0.46, 0.15, 0.07) * (0.55 + 0.9 * texture(tile, vec2(floor(uv.x * 3.1), floor(row)) * 0.173).a) * (0.75 + 0.5 * t1.r);
    c *= mix(1.0, (0.55 + 0.45 * smoothstep(0.0, 0.25, step1)) * (0.7 + 0.6 * cos(x * 3.0)), near);
    N = normalize(N + vec3(x * 0.9, 0.0, 0.0) * near);
  } else {
    // ---- red chillies on a cloth, or a quilt in squares
    if (is.z < 0.5) {
      float edge = smoothstep(0.0, 0.3, min(half1.x - abs(uv.x), half1.y - abs(uv.y)) + (t2.r - 0.5) * 0.5);
      c = mix(vec3(0.62, 0.55, 0.42), vec3(0.55, 0.03, 0.02) * (0.45 + 1.4 * texture(tile, uv * 3.1).g), edge);
    } else {
      vec2 g = floor(uv * 3.4);
      float h = hash1(g + seed * 9.0);
      c = h < 0.25 ? vec3(0.62, 0.07, 0.16) : h < 0.5 ? vec3(0.75, 0.42, 0.06) : h < 0.75 ? vec3(0.05, 0.27, 0.32) : vec3(0.7, 0.62, 0.48);
      c *= 0.6 + 0.4 * smoothstep(0.5, 0.35, max(abs(fract(uv.x * 3.4) - 0.5), abs(fract(uv.y * 3.4) - 0.5)));
    }
  }
  // edges are worn, and a little brighter
  vec2 e = half1 - abs(uv);
  float worn = smoothstep(0.05 + px, 0.0, min(e.x, e.y)) * near;
  c *= 1.0 + 0.35 * worn;
  N = normalize(N + (vec3(t2.r, 0.5, t2.g) - 0.5) * 0.18);
  float sun = max(0.0, dot(N, sunDir)), s = sun > 0.0 ? shade(p, n, texture(tile, gl_FragCoord.xy / 256.0).a) : 0.0;
  float sees = open(p, n);
  vec3 light = around(N) * sees * dark + sunCol * sun * s * mix(1.0, dark, 0.6);
  // in the lanes the lamps of the shops colour the walls from below
  own += c * vec3(1.0, 0.45, 0.14) * lamps * 0.55 * (1.0 - sees) * (0.6 + 0.8 * t1.r);
  vec3 all = c * light + own;
  float f = pow(1.0 - max(0.0, dot(-d, N)), 5.0);
  all += sunCol * s * pow(max(0.0, dot(reflect(d, N), sunDir)), 24.0) * (0.03 + gloss * 0.4) + ${fine ? 'sky(reflect(d, N))' : 'horizon'} * gloss * (0.06 + 0.6 * f);
  o = give(far(all, eye, p), 1.0);
}`;

// two triangles for each side
const CUBE = [
  [0, 1, 2, 1, 1],
  [0, 1, 2, -1, -1],
  [2, 1, 0, 1, -1],
  [2, 1, 0, -1, 1],
  [0, 2, 1, 1, -1],
  [0, 2, 1, -1, 1],
].flatMap(([u, v, w, s, round1]) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, -1],
    [1, 1],
    [-1, 1],
  ].flatMap(([c, b]) => {
    // prettier-ignore
    const q = [0, 0, 0],
      a = c * round1; // seen from outside every side goes round the same way
    q[u] = a;
    q[v] = b;
    q[w] = s;
    return q;
  }),
);

const TOGETHER = 250; // so many boxes are one draw

export function walls(kit, { fine, most }) {
  const { gl } = kit,
    look = kit.program(LOOK(fine), PLACE, ['at', 'a', 'b', 'c']),
    rows = Array.from({ length: Math.ceil(most / TOGETHER) }, () => ({
      all: quads(gl, { most: TOGETHER, parts: [4, 4, 4], shape: { corners: CUBE, size: 3 } }),
      n: 0,
      last: 0, // how far west the most western of them reaches
      sent: false,
    }));
  return {
    // The nearest first: what stands behind them is then not even worked out
    set(boxes) {
      const list = boxes.slice(0, most).sort((a, b) => b[2] - a[2]);
      rows.forEach((row, k) => {
        const mine = list.slice(k * TOGETHER, (k + 1) * TOGETHER);
        mine.forEach((q, i) => row.all.data.set(q, i * 12));
        row.last = Math.min(...mine.map((q) => q[2] - Math.hypot(q[4], q[6])));
        row.n = mine.length;
        row.sent = false;
      });
    },
    draw(values) {
      kit.use(look, values);
      for (const row of rows) {
        // it always looks west, so whatever is behind the eye can wait. But all of it is on the card before anybody scrolls
        if (row.sent && row.last > values.eye[2]) continue;
        row.all.draw(row.n, row.sent);
        row.sent = true;
      }
    },
    ground(heights) {
      const t = kit.texture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, FIELD.cols, FIELD.rows, 0, gl.RG, gl.UNSIGNED_BYTE, heights);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      return t;
    },
  };
}
