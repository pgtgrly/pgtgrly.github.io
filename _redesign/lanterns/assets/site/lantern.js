/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A paper lantern: thin paper over a hoop of bamboo, open below, a flame in the opening. Each one is worked out by the card
// where it is seen, so it is round from every side, and you look into it from below. Thousands of them are one draw. The few
// that carry words are the same lantern, only as big as the window, with everything one sees from so near.
import { FRAG, SKY, VERT, out } from './glsl.js';
import { TOPS } from './clouds.js';
import { quads } from './stage/swarm.js';

// Units: a lantern is 1 high, its widest radius is 0.43. A long one is taller, its curves stay the same
const SHAPE = `
const float CAP = 0.36;
float wide(float y, float tall) {
  float body = mix(tall > 1.3 ? 0.365 : 0.285, 0.43, sin(clamp(y / min(tall * 0.64, 1.1), 0.0, 1.0) * 1.5708));
  float t = clamp((y - tall + CAP) / CAP, 0.0, 1.0);
  return body * pow(max(0.0, 1.0 - t * t * t), 0.44);
}
vec3 fire(float e) {
  return vec3(0.62, 0.150, 0.016) * e + vec3(0.34, 0.215, 0.062) * e * e;
}`;
const PLACE = (words) => `${VERT}
in vec2 at;
in vec4 a; // where its opening is, and how high it is
in vec4 b; // how bright it burns, how it leans, which one it is
uniform float dots, more; // dots for a metre, one metre away. more: room for the glow round it
uniform float tall, time;
uniform sampler2D tile;
${SKY}
${TOPS}
// how much of it the clouds hide
float cloudy(vec3 p, float away) {
  float t = tops(p.xz, time), low = slab.x + 6.0;
  float a = smoothstep(low, low + 26.0, p.y) * smoothstep(-3.0, 12.0, t - p.y), b = smoothstep(low, low + 26.0, eye.y) * smoothstep(-3.0, 12.0, tops(eye.xz, time) - eye.y);
  float past = (p.y - low) * (eye.y - t) < 0.0 && p.y < t ? 1.0 : 0.0; // on the other side of them
  past = eye.y > t && p.y < low ? 1.0 : eye.y < low && p.y > t ? 1.0 : 0.0;
  return max(past, 1.0 - exp(-(a + b) * away * 0.021 - a * (eye.y > t ? 2.4 : 0.6)));
}
out vec3 q;
flat out vec3 e, ex, axis, ez, haze;
flat out float hide;
flat out vec4 is; // brightness, seed, dots high, how much the air hides
out vec2 at1;
void main() {
  float size = a.w;
  axis = normalize(vec3(b.y, 1.0, b.z));
  vec3 mid = a.xyz + axis * size * 0.5 * tall, view = mid - eye;
  float away = length(view);
  view /= away;
  ex = normalize(cross(view, axis));
  vec3 up = cross(ex, view);
  ez = cross(ex, axis);
  float sn = dot(axis, view), cs = sqrt(max(0.0, 1.0 - sn * sn)), dot1 = size * dots / away;
  float edge = 1.5 / max(dot1, 1.0) + more * min(1.0, b.x);
  float hh = 0.5 * tall * cs + 0.43 * abs(sn) + edge, hw = 0.44 + edge;
  ${words ? 'hh *= 1.04; hw *= 1.12;' : ''}
  vec3 p = mid + size * (ex * at.x * hw + up * at.y * hh);
  q = vec3(at.x * hw, 0.5 * tall + at.y * hh * cs, at.y * hh * sn);
  at1 = vec2(at.x * hw, at.y * hh / (hh - edge));
  vec3 to = (eye - a.xyz) / size;
  e = vec3(dot(to, ex), dot(to, axis), dot(to, ez));
  is = vec4(b.x, b.w, dot1, veil(eye, mid));
  haze = air(eye, mid);
  hide = slab.x > 20.0 ? cloudy(mid, away) : 0.0;
  gl_Position = seen(p);
}`;
const FACE = (fine, words) => `${FRAG}
in vec3 q;
in vec2 at1;
flat in vec3 e, ex, axis, ez, haze;
flat in vec4 is;
flat in float hide;
out vec4 o;
uniform sampler2D tile;
uniform float time, more, tall, near2;
${words ? 'uniform sampler2D puppets; uniform vec4 stage; uniform float play, even;' : ''}
${SKY}
${out(fine)}
${SHAPE}
// what falls on the paper from outside: the sky, and the sun, on this side and through from the other
vec3 outside(vec3 n) {
  vec3 w = ex * n.x + axis * n.y + ez * n.z;
  float s = dot(w, sunDir);
  vec3 c = mix(horizon * 0.85 + glowCol * 0.18, zenith * 1.1 + horizon * 0.25, 0.5 + 0.5 * w.y) * 0.75;
  c += sunCol * (max(0.0, s) * 0.17 + max(0.0, 0.25 - s) * vec3(0.150, 0.118, 0.085));
  c += moonCol * max(0.0, dot(w, moonDir)) * 0.22;
  return c;
}
// one that a visitor lets go is red
vec3 red(vec3 c, float seed) { return seed < 1.5 ? c : vec3(c.r * 0.95, c.g * 0.34 + c.r * 0.012, c.b * 0.55 + c.r * 0.05); }
vec3 dye(float seed) {
  if (seed > 1.5) return vec3(0.86, 0.16, 0.12);
  float k = fract(seed * 7.31);
  return k < 0.55 ? vec3(0.92, 0.88, 0.80) : k < 0.85 ? vec3(0.94, 0.76, 0.70) : vec3(0.93, 0.62, 0.50);
}
void main() {
  float lit = is.x, seed = is.y, dots = is.z;
  float flick = 1.0 + 0.10 * sin(time * (7.0 + 3.0 * fract(seed * 3.3)) + seed * 60.0) + 0.07 * sin(time * 17.0 + seed * 90.0);
  lit *= flick;
  vec3 c = vec3(0.0);
  float solid;
  vec3 n;
${
  words
    ? ''
    : `  if (dots < near2) {
    // far away: a small shape, brightest where the flame is
    float y = at1.y * 0.5 + 0.5, w = max(0.03, wide(clamp(y, 0.0, 1.0), 1.0)), x = clamp(q.x / w, -1.0, 1.0);
    solid = clamp(0.6 - (abs(q.x) - w) * dots * 0.7, 0.0, 1.0) * clamp(0.6 - (abs(at1.y) - 1.0) * 0.35 * dots, 0.0, 1.0);
    float up = clamp(-e.y * 0.35, 0.0, 1.0);
    float i = lit * (0.42 + 1.35 * exp(-y * y * 7.0) + 0.75 * exp(-y * 2.6)) * (1.0 - 0.42 * x * x) * (0.86 + 0.28 * fract(seed * 13.7));
    c = fire(i);
    c += vec3(2.2, 1.35, 0.5) * lit * exp(-dot(vec2(q.x * 7.0, (y - 0.05) * 9.0), vec2(q.x * 7.0, (y - 0.05) * 9.0))) * (0.5 + 0.6 * up);
    n = normalize(vec3(x, 0.55 * (y - 0.35), sqrt(max(0.0, 1.0 - x * x))));
    c = red(c, seed) + outside(n) * dye(seed);
  } else`
}
  if (abs(q.x) > 0.45 + 2.0 / dots || abs(at1.y) > 1.04 + 2.0 / dots) solid = 0.0;
  else {
    vec3 d = normalize(q - e), p;
    float best = 9.0, into = 0.0;
    float open = wide(0.0, tall), down = -e.y / d.y;
    vec3 rim = e + d * down;
    if (e.y < 0.0 && d.y > 0.0 && length(rim.xz) < open) {
      into = 1.0;
      p = rim;
      for (int i = 0; i < 7; i++) p += d * max(0.0, wide(clamp(p.y, 0.0, tall), tall) - length(p.xz)) * 0.9;
      best = 0.0;
    } else {
      // from where the ray is nearest to the axis back to the outer skin
      float far1 = dot(-e.xz, d.xz) / max(1e-4, dot(d.xz, d.xz));
      vec2 side = e.xz + d.xz * far1;
      float t = max(0.0, far1 - (0.04 + sqrt(max(0.0, 0.19 - dot(side, side)))) / max(0.12, length(d.xz)));
      p = e + d * t;
      for (int i = 0; i < ${words ? (fine ? 13 : 10) : fine ? 9 : 6}; i++) {
        float f = max(length(p.xz) - wide(clamp(p.y, 0.0, tall), tall), max(-p.y, p.y - tall));
        best = min(best, f);
        if (f < 0.0015) break;
        p += d * f * 0.86;
      }
    }
    solid = 1.0 - smoothstep(0.0, 1.6 / dots, best - 0.003);
    float y = clamp(p.y, 0.0, tall), l = max(1e-3, length(p.xz)), bend = (wide(y + 0.02, tall) - wide(y - 0.02, tall)) / 0.04;
    n = normalize(vec3(p.x / l, -clamp(bend, -6.0, 6.0), p.z / l));
    float turn = atan(p.x, p.z) + seed * 6.283;
    // the paper: soft creases, long fibres, and where two sheets are glued
    vec2 uv = vec2(turn * 0.43, y);
    vec4 k = texture(tile, uv * 0.62 + seed), m = texture(tile, uv * 1.9 + seed * 3.0);
    float crease = (k.z - 0.45) * 0.42 + (m.x - 0.5) * 0.34;
${
  words && fine
    ? `    vec4 z = texture(tile, uv * 0.31 + 0.13 + seed), z2 = texture(tile, uv.yx * 0.47 + 0.6 + seed);
    float hair = (1.0 - smoothstep(0.0, 0.010, abs(z.x - 0.5))) * 0.5 + (1.0 - smoothstep(0.0, 0.012, abs(z2.x - 0.44))) * 0.4 + (1.0 - smoothstep(0.0, 0.02, abs(m.y - 0.52))) * 0.10;
    hair *= smoothstep(0.35, 0.6, k.y);
    crease += (m.y - 0.5) * 0.16 - hair * 0.20;`
    : ''
}
    float seam = abs(fract(turn / 1.5708) - 0.5);
    float glue = smoothstep(0.482, 0.490, seam) - 0.55 * smoothstep(0.494, 0.498, seam);
    vec3 at2 = vec3(0.0, 0.10, 0.0);
    float to = distance(p, at2), cs = abs(dot(n, d));
    float i = 0.20 + 0.50 / (0.20 + to * to * 2.4);
${words ? '    i = mix(i, 0.98 + 0.55 * exp(-y * 3.2), even);' : ''}
    i *= lit * (0.60 + 0.40 * cs) * (1.0 + crease * ${words ? '0.55' : '0.9'}) * (1.0 - 0.26 * glue);
    // the flame shows through as a soft bright place
    vec3 v1 = at2 + vec3(0.0, 0.02, 0.0) - e;
    float off = length(v1 - d * dot(v1, d));
    i += lit * (into > 0.5 ? 0.5 : 0.95) * exp(-off * off * 42.0);
    i *= 1.0 + into * 0.75;
    c = red(fire(i), seed);
${
  words
    ? `    if (play > 0.0 && into < 0.5 && p.z > 0.0) {
      // the front of the paper is nearer than the page: without this the shadows would hang lower than their place in it
      vec2 flat1 = (e - d * (e.z / d.z)).xy;
      vec2 w = (flat1 - stage.xy) / stage.zw + 0.5;
      if (all(greaterThan(w, vec2(0.0))) && all(lessThan(w, vec2(1.0)))) {
        vec4 s = texture(puppets, vec2(w.x, 1.0 - w.y) + (vec2(m.x, k.x) - 0.5) * 0.006);
        c = mix(c, c * s.rgb, s.a * play);
      }
    }`
    : ''
}
    c += outside(n) * dye(seed) * (1.0 + crease * 0.5) * (1.0 - 0.5 * into);
    // the hoop, the wires across it, the burning wax and its flame
    float hoop = (1.0 - smoothstep(0.026, 0.034, y)) * (1.0 - into);
    c = mix(c, vec3(0.10, 0.045, 0.02) * (0.3 + 2.0 * lit), hoop * 0.85);
    if (into > 0.5) {
      float w = 0.004 + 0.9 / dots;
      float wire = 2.0 - smoothstep(w * 0.4, w, abs(rim.x)) - smoothstep(w * 0.4, w, abs(rim.z));
      c *= 1.0 - 0.7 * min(1.0, wire);
      c *= 1.0 - 0.8 * (1.0 - smoothstep(0.044, 0.052, max(abs(rim.x), abs(rim.z))));
    }
    float open1 = into + (1.0 - into) * 0.0;
    vec3 v2 = vec3(0.0, 0.075, 0.0) - e;
    vec3 h = v2 - d * dot(v2, d);
    float tongue = exp(-(dot(h.xz, h.xz) * 900.0 + pow(h.y * 9.0, 2.0) * 1.6));
    c += vec3(6.0, 3.6, 1.4) * lit * tongue * open1;
  }
  c = mix(c, haze, is.w);
  solid *= 1.0 - hide;
${
  fine
    ? '  o = give(c, solid);'
    : `  // one pass has no film to glow on, so each lantern brings its own
  vec2 g = vec2(q.x, at1.y * 0.5);
  float glow = more > 0.0 ? lit * pow(max(0.0, 1.0 - length(g) / (0.43 + more)), 1.8) * 0.36 * (1.0 - is.w) : 0.0;
  o = give(c, solid);
  o.rgb += vec3(1.0, 0.42, 0.12) * glow * (1.0 - solid);`
}
}`;

export function lanterns(kit, { fine, most }) {
  const { gl } = kit;
  const names = ['at', 'a', 'b'];
  const small = kit.program(FACE(fine, false), PLACE(false), names),
    big = kit.program(FACE(fine, true), PLACE(true), names);
  const all = quads(gl, { most, parts: [4, 4] }),
    one = quads(gl, { most: 1, parts: [4, 4] });
  return {
    data: all.data,
    draw(n, values, again) {
      kit.use(small, {
        ...values,
        tall: 1,
        more: fine ? 0 : 0.34,
        near2: values.over < 0 ? 90 : fine ? 26 : 34,
      });
      all.draw(n, again);
    },
    // one that carries words. `at`: the eight numbers of a lantern, `tall`: how many times as high as a plain one of its width
    paper(at, tall, values) {
      one.data.set(at);
      kit.use(big, { ...values, tall, more: 0, near2: 0 });
      one.draw(1);
    },
  };
}
