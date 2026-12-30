/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything at the fair is made of, and the one shader that draws all solid things: lacquer, gold leaf, canvas with a
// light behind it, planks, brass, walls with windows. At the full level the light is worked out for every dot, at the light
// level for every corner.
import { FRAG, VERT, JOINT, SKY, SHINE, LAMPS, out } from './glsl.js';

// colour, gloss | metal, how much light comes through or out of it, which pattern
const PLAIN = 0,
  PAINTED = 1,
  GRAIN = 2,
  WINDOWS = 3,
  DAPPLE = 4,
  LEAVES = 5,
  CLOTH = 6,
  NAMED = 7;
const STUFF = {
  tint: [1, 1, 1, 0.7, 0, 0, PLAIN],
  cream: [0.82, 0.66, 0.42, 0.75, 0, 0, PLAIN],
  crimson: [0.5, 0.028, 0.04, 0.9, 0, 0, PLAIN],
  gold: [1, 0.62, 0.2, 1, 1, 0, PLAIN],
  green: [0.02, 0.2, 0.13, 0.9, 0, 0, PLAIN],
  blue: [0.03, 0.09, 0.42, 0.9, 0, 0, PLAIN],
  wood: [0.34, 0.17, 0.075, 0.35, 0, 0, GRAIN],
  iron: [0.045, 0.04, 0.05, 0.6, 0, 0, PLAIN],
  steel: [0.62, 0.62, 0.66, 0.9, 1, 0, PLAIN],
  paint: [1, 1, 1, 0.8, 0, 0.03, PAINTED],
  red: [0.62, 0.05, 0.045, 0.06, 0, 0.55, CLOTH],
  pale: [0.88, 0.74, 0.52, 0.06, 0, 0.6, CLOTH],
  sea: [0.03, 0.28, 0.32, 0.06, 0, 0.5, CLOTH],
  honey: [0.85, 0.42, 0.06, 0.06, 0, 0.55, CLOTH],
  mirror: [0.85, 0.86, 0.9, 1, 1, 0, PLAIN],
  house: [0.2, 0.16, 0.19, 0, 0, 0, WINDOWS],
  roof: [0.07, 0.05, 0.075, 0, 0, 0, PLAIN],
  leaf: [0.05, 0.09, 0.045, 0, 0, 0, LEAVES],
  skin: [0.55, 0.31, 0.2, 0.15, 0, 0, PLAIN],
  dark: [0.06, 0.05, 0.07, 0.1, 0, 0, PLAIN],
  horse: [1, 1, 1, 0.85, 0, 0, DAPPLE],
  hoof: [0.05, 0.035, 0.03, 0.9, 0, 0, PLAIN],
  orange: [0.86, 0.2, 0.022, 0.95, 0, 0, PLAIN],
  ivory: [0.84, 0.78, 0.66, 0.9, 0, 0, PLAIN],
  teal: [0.015, 0.2, 0.2, 0.9, 0, 0, PLAIN],
  screen: [0.006, 0.008, 0.014, 1, 0, 0, PLAIN],
  eye: [0.6, 0.95, 0.9, 0.2, 0, 2.4, PLAIN],
  jewel: [0.7, 0.02, 0.12, 1, 0, 0.12, PLAIN],
  mane: [0.95, 0.8, 0.55, 0.6, 0, 0, PLAIN],
  hill: [0.05, 0.055, 0.08, 0, 0, 0, LEAVES],
  tint2: [1, 1, 1, 0.12, 0, 0, PLAIN],
  brass: [0.95, 0.55, 0.18, 0.9, 1, 0, PLAIN],
  face: [0.62, 0.36, 0.16, 0.5, 0, 0, NAMED],
};
export const OF = Object.fromEntries(Object.keys(STUFF).map((n, i) => [n, i]));
const MANY = Object.keys(STUFF).length;
export const stuff = Object.values(STUFF).flatMap(([r, g, b, gloss, metal, through, kind]) => [
  r,
  g,
  b,
  gloss,
  metal,
  through,
  kind,
  0,
]);

const VERTEX = (fine) => `${VERT}
${JOINT}
${fine ? '' : SKY + SHINE}
in vec4 at, more;
in vec2 uv;
uniform vec4 stuff[${MANY * 2}];
uniform float time;
out vec3 p;
out vec3 n;
out vec2 w;
flat out vec4 body, how;
flat out vec3 own;
${fine ? '' : 'out vec3 lit;'}
void main() {
  vec4 a = joint(more.w, 0), b = joint(more.w, 1), c = joint(more.w, 2);
  vec3 q = at.xyz;
  int of = int(at.w + 0.5);
  body = stuff[of * 2];
  how = stuff[of * 2 + 1];
  own = b.xyz;
  // people walk: their uv says how far a point swings, and round which height
  if (c.w > 0.0) {
    float s = sin(c.w);
    q.z += s * uv.x;
    q.y += abs(uv.x) * max(0.0, cos(c.w) * sign(uv.x)) * 0.35 + 0.03 * abs(cos(c.w));
  }
  if (of == ${OF.tint} || of == ${OF.horse}) body.rgb = c.rgb;
  if (of == ${OF.tint2}) body.rgb = fract(c.rgb * vec3(3.1, 5.3, 4.7)) * 0.22 + 0.02;
  p = turned(a, q * b.w) + b.xyz;
  n = turned(a, more.xyz);
  w = uv;
  ${
    fine
      ? ''
      : `vec3 N = normalize(n);
  if (dot(N, p - eye) > 0.0) N = -N;
  if (how.y > 0.2) N = normalize(p - eye) * -0.5 + N * 0.5;
  lit = shine(p, N) + sky(vec3(N.x, abs(N.y) + 0.12, N.z)) * (0.5 + 0.35 * N.y) + west * 0.7 * max(0.0, dot(N, westDir));`
  }
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec2 w;
flat in vec4 body, how;
flat in vec3 own;
${fine ? '' : 'in vec3 lit;'}
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile, sheet;
uniform float time, wind;
${SKY}
${SHINE}
${out(fine)}
// what lacquer and brass mirror: the sky above, the dark ground below, and between them the lamps of the fair all around
vec3 around(vec3 d, float rough) {
  vec3 c = sky(d) * smoothstep(-0.25, 0.1, d.y);
  float band = exp(-d.y * d.y * 26.0);
  vec2 q = vec2(d.x, d.z) / (abs(d.x) + abs(d.z) + 0.01);
  float t = texture(tile, vec2(q.x * 0.9 + sign(d.z) * 0.31, d.y * 1.3)).b;
  float lamps = mix(smoothstep(0.32, 0.08, t) * 4.0, 0.7, rough);
  return c + vec3(1.0, 0.55, 0.2) * band * lamps * power * 1.1 + pool(p.xz).rgb * power * smoothstep(0.1, -0.8, d.y) * 0.25;
}
void main() {
  vec3 to = p - eye, d = normalize(to), N = normalize(n), c = body.rgb;
  if (dot(N, d) > 0.02) N = -N;
  float gloss = body.a, metal = how.x, through = how.y, kind = how.z;
  vec3 glowing = vec3(0.0);
  float t = 0.5;
  if (kind > 0.5) {
    if (kind < 1.5) {
      vec4 s = texture(sheet, w);
      c = s.rgb * s.rgb;
      // gold leaf on the painted boards is gold
      metal = smoothstep(0.12, 0.3, c.r - c.b) * smoothstep(0.24, 0.36, c.g / (c.r + 0.01)) * smoothstep(0.95, 0.75, c.g / (c.r + 0.01));
    } else if (kind < 2.5) {
      vec2 g = texture(tile, vec2(w.x * 0.11, w.y * 1.7)).rg;
      float board = abs(fract(w.y * 3.2) - 0.5);
      c *= (0.45 + 1.1 * g.g) * (0.35 + 0.65 * smoothstep(0.5, 0.46, board)) * (0.75 + 0.5 * texture(tile, vec2(floor(w.y * 3.2) * 0.37, 0.3)).a);
    } else if (kind < 3.5) {
      // a town goes to bed: fewer windows are lit the later it gets
      vec2 q = w * vec2(0.42, 0.36), i = floor(q), f = fract(q);
      float h = texture(tile, i * 0.0137 + 0.003).a;
      float pane = step(0.3, f.x) * step(f.x, 0.7) * step(0.25, f.y) * step(f.y, 0.78);
      glowing = pane * step(0.52, h) * mix(vec3(1.0, 0.5, 0.16), vec3(1.0, 0.72, 0.4), fract(h * 7.0)) * (0.5 + 1.4 * fract(h * 13.0));
      c *= 0.8 + 0.4 * texture(tile, w * 0.05).r;
      c = mix(c, vec3(0.03, 0.04, 0.07), pane);
    } else if (kind < 4.5) {
      float s = texture(tile, w * 0.55).b, l = smoothstep(0.7, 0.2, w.y + 0.25);
      c = mix(c, c * vec3(0.45, 0.42, 0.45), smoothstep(0.5, 0.2, s) * 0.55 * l);
    } else if (kind < 5.5) {
      float s = texture(tile, p.xz * 0.12 + p.y * 0.1).g;
      c *= 0.35 + 1.4 * s * s * 2.0;
      N = normalize(N + (texture(tile, p.xy * 0.3 + p.z * 0.2).rgb - 0.5) * 1.6);
    } else if (kind > 6.5) {
      // a letter: enamel between gold rims, crimson round the side
      float inner = smoothstep(0.024, 0.032, w.x) * step(0.4, w.y), side = smoothstep(0.62, 0.54, w.y);
      metal = 1.0 - max(inner, side);
      c = mix(mix(vec3(1.0, 0.6, 0.18), vec3(0.42, 0.02, 0.03), side), body.rgb * (0.85 + 0.3 * texture(tile, w * 3.0 + own.xz).g), inner);
      gloss = mix(1.0, 0.5, inner);
      through = 0.0;
      // its own lamps shine on it
      glowing = c * vec3(1.0, 0.6, 0.26) * inner * 0.5 * power;
    } else {
      t = texture(tile, w * vec2(0.6, 0.35)).r;
      c *= 0.8 + 0.4 * t;
    }
  }
  ${
    fine
      ? `vec3 light = shine(p, N) + sky(vec3(N.x, abs(N.y) + 0.12, N.z)) * (0.5 + 0.35 * N.y) + west * 0.7 * max(0.0, dot(N, westDir));
  // old lacquer is never quite even
  vec2 wear = texture(tile, p.xz * 0.7 + p.y * vec2(0.5, 0.8)).rg - 0.5;
  N = normalize(N + vec3(wear.x, wear.y, -wear.x) * 0.05 * gloss);`
      : 'vec3 light = lit;'
  }
  vec3 m = reflect(d, N);
  float f = gloss * (0.05 + 0.95 * pow(1.0 - clamp(dot(N, -d), 0.0, 1.0), 5.0));
  vec3 seen1 = around(m, mix(0.75, 0.12, gloss));
  ${
    fine
      ? `for (int i = 0; i < ${LAMPS}; i++) {
    vec3 l = big[i * 2].xyz - p;
    float far1 = length(l), k = big[i * 2].w;
    seen1 += big[i * 2 + 1].rgb * pow(max(0.0, dot(m, l / far1)), 60.0) * 7.0 * k * k / (k * k + far1 * far1);
  }`
      : `vec3 l0 = normalize(big[0].xyz - p);
  seen1 += big[1].rgb * pow(max(0.0, dot(m, l0)), 24.0) * 1.6 * big[0].w * big[0].w / (big[0].w * big[0].w + dot(big[0].xyz - p, big[0].xyz - p));`
  }
  vec3 q = mix(c * light * (1.0 - f) + seen1 * f, c * (seen1 * 1.15 + light * 0.32), metal);
  // canvas with lamps under it glows by itself, brightest where they hang
  if (kind > 5.5 && kind < 6.5) q += c * through * vec3(1.0, 0.66, 0.34) * (pool(p.xz).rgb * 1.1 + 0.08) * power * (0.55 + 0.8 * t);
  else q += c * through * (kind > 0.5 ? power : 1.0);
  q += glowing;
  o = give(far(q, p, eye), 1.0);
}`;

export const solid = (kit, fine) => kit.program(FRAGMENT(fine), VERTEX(fine), ['at', 'more', 'uv']);

// Shadows of what hangs on the chair ride, thrown on the ground by the lamps in its crown. The same shapes, pressed flat
const FLAT = `${VERT}
${JOINT}
in vec4 at, more;
uniform vec3 crown;
out float soft;
void main() {
  vec4 a = joint(more.w, 0), b = joint(more.w, 1);
  vec3 p = turned(a, at.xyz * b.w) + b.xyz, l = p - crown;
  p = crown + l * (crown.y - 0.03) / max(0.4, crown.y - p.y);
  soft = smoothstep(46.0, 14.0, length(p.xz));
  gl_Position = seen(p);
}`;
const DARK = `${FRAG}
in float soft;
out vec4 o;
uniform vec4 dark;
void main() { o = vec4(dark.rgb, dark.a * soft); }`;
export const shadow = (kit) => kit.program(DARK, FLAT, ['at', 'more', 'uv']);
