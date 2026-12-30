/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ink on the water, for every dot of the picture. A dot goes back the way the ink came: out of the pools where words
// are read, out of the last drops, the nests, the waves, the teeth of the comb and the tulips, past the letters of the name,
// to the sheet of drops as they fell. Nothing is remembered from one picture to the next. So when the comb goes back,
// everything is where it was.
import { FILL } from './stage/card.js';
import { FRAG, SKY, out } from './glsl.js';
import { FALLING, WIDE } from './inks.js';
import { FAR } from './letters.js';

export const POOLS = 7,
  DROPS = 7,
  RINGS = 5,
  EDGE = 2.5; // half the tray, from side to side
// where one ink gives way to the next along the tray, in its own length: z grows towards the visitor
export const SOILS = [-2.75, -6.75];

export const fragment = (fine) => `${FRAG}
in vec2 v;
out vec4 o;
uniform vec3 eye, front, right, up;
uniform vec2 page; // the window in px
uniform sampler2D feast, garden, dusk, name;
uniform vec4 pool[${POOLS}]; // where words are: the middle and half the size, in px
uniform float open[${POOLS}];
uniform vec4 fresh[${DROPS}], mine[${DROPS}]; // drops as they fall now, and as they lie in the ink since then: x, z, size, colour
uniform vec4 ring[${RINGS}]; // x, z, seconds, how strong
uniform float comb, now, still, breath; // how far the comb has come, seconds of rain, 1: nothing falls any more
uniform vec4 beam; // the comb over the ink: z, height, half its depth, how dark its shadow is
uniform vec3 riders[2];
uniform vec4 box; // where the picture of the name lies, in px
uniform float afloat, em; // how much of the name is there, and how large its letters are
uniform vec3 eye0, front0, right0, up0;
uniform vec4 taken; // the water that a sheet of paper has cleared: half its width, from this z to that one, how much
uniform vec4 plate; // for the picture that is printed on it: from where and how far, and no light at all
uniform sampler2D play;
uniform vec4 stage; // the toys: the middle and half the size, in px
uniform vec2 stir; // how far they are stirred, and how much of them is there
uniform vec4 lamp;
${SKY}
${out(fine)}
${FALLING}
const float SPAN = ${WIDE.toFixed(2)}, EDGE = ${EDGE.toFixed(2)};
#define ink(n) inks[n]

vec3 ray(vec2 s) { return front + right * s.x + up * s.y; }
vec2 onto(vec3 from, vec3 d) { return from.xz - d.xz * (from.y / min(d.y, -0.0005)); }

/* the ink where it is now, and how it got there. gx, gy: how far one dot reaches */
vec2 q, gx, gy;
void shear(float dx, float slope) { q.y += dx; gx.y += slope * gx.x; gy.y += slope * gy.x; }

// an ink tulip in its own square, one unit is its height. Gives colour and cover, and moves what is around it
vec4 tulip(inout vec2 p, float k, float who) {
  float open1 = smoothstep(0.0, 0.55, k), pull = smoothstep(0.35, 1.0, k);
  float bend = 0.035 * sin(p.y * 7.0 + who * 9.0) * pull;
  vec2 b = p - vec2(0.035 * sin(0.24 * 7.0 + who * 9.0) * pull, 0.24);
  float R = 0.165 * open1;
  vec2 f = b;
  // three pulls of the needle upwards, one down to the stalk
  float top = smoothstep(-0.06, 0.13, f.y);
  f.y -= pull * top * (0.15 * exp(-abs(f.x) / 0.026) + 0.17 * exp(-abs(abs(f.x) - 0.105) / 0.022));
  f.y += pull * 0.09 * smoothstep(0.05, -0.14, f.y) * exp(-abs(f.x) / 0.035);
  float l = length(f * vec2(1.0, 0.84));
  vec3 deep = who < 0.34 ? ink(0) : who < 0.6 ? vec3(0.36, 0.03, 0.10) : who < 0.8 ? vec3(0.80, 0.30, 0.02) : vec3(0.30, 0.05, 0.28);
  vec3 lit = who < 0.34 ? vec3(0.86, 0.09, 0.05) : who < 0.6 ? vec3(0.80, 0.10, 0.16) : who < 0.8 ? vec3(1.0, 0.56, 0.06) : vec3(0.62, 0.16, 0.44);
  if (who < 0.34) deep = vec3(0.42, 0.02, 0.02);
  if (l < R) {
    float e = l / R, w = 0.02;
    vec3 c = mix(vec3(1.0, 0.86, 0.55), vec3(0.98, 0.45, 0.06), smoothstep(0.22 - w, 0.22 + w, e));
    c = mix(c, lit, smoothstep(0.42 - w, 0.42 + w, e));
    c = mix(c, deep, smoothstep(0.82 - w, 0.82 + w, e));
    return vec4(c, 1.0);
  }
  // the stalk and two leaves
  float grown = smoothstep(0.15, 0.7, k), y0 = -0.46, x = p.x - bend;
  if (p.y < 0.2 && p.y > mix(0.1, y0, grown) && abs(x) < 0.011) return vec4(0.05, 0.22, 0.11, 1.0);
  for (float s = -1.0; s < 2.0; s += 2.0) {
    vec2 a = p - vec2(s * 0.085, -0.2);
    a = vec2(a.x * 0.93 - s * a.y * 0.37, a.y * 0.93 + s * a.x * 0.37);
    a.x += s * 0.9 * a.y * a.y;
    float t = clamp(1.0 - abs(a.y) / (0.27 * grown + 1e-3), 0.0, 1.0), w = 0.055 * grown * t * (0.5 + 0.7 * t);
    if (abs(a.x) < w) return vec4(mix(vec3(0.04, 0.20, 0.10), vec3(0.16, 0.46, 0.18), smoothstep(0.2, 0.5, abs(a.x) / w)), 1.0);
  }
  float d = length(b);
  p = p - b + b * sqrt(max(0.0, 1.0 - R * R / (d * d) * (1.0 - smoothstep(1.4, 3.0, d / max(R, 1e-3)))));
  p.x -= sign(x) * 0.05 * grown * exp(-abs(x) / 0.06) * smoothstep(0.0, 0.14, p.y - mix(0.1, y0, grown)) * smoothstep(0.2, 0.0, p.y);
  return vec4(0.0);
}

// the name, in the picture of the page as it was at the start
vec4 lettered(float dot1) {
  vec3 d = vec3(q.x, 0.0, q.y) - eye0;
  float z = dot(d, front0);
  vec2 s = vec2(dot(d, right0) / dot(right0, right0), dot(d, up0) / dot(up0, up0)) / z;
  vec2 px = vec2(s.x * 0.5 + 0.5, 0.5 - s.y * 0.5) * page;
  vec2 uv = (px - box.xy) / box.zw;
  if (z < 0.0 || uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  vec4 t = texture(name, uv);
  float wide = (t.r * 255.0 - 128.0) / 127.0 * ${FAR.toFixed(1)}, thin = em * 0.085;
  float edge = t.a > 0.02 && t.a < 0.98 ? (t.a * 255.0 - 128.0) / 20.0 : wide;
  // they swell from a thread to their full strength
  float grow = (1.0 - afloat) * thin;
  edge -= grow;
  float soft1 = max(0.6, dot1);
  float a = smoothstep(-soft1, soft1, edge), rim = em * 0.034 * afloat, gold = em * 0.018 * afloat;
  float r = smoothstep(-soft1, soft1, edge + rim), g = smoothstep(-soft1, soft1, edge + rim + gold);
  // what was there has gone aside
  float out1 = max(0.0, -edge - rim - gold);
  vec2 n = (t.gb * 255.0 - 128.0) / 127.0;
  px -= n * afloat * em * 0.17 * exp(-out1 / (em * 0.2)) * step(0.0, -edge) * smoothstep(0.0, 0.12, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  q = onto(eye0, front0 + right0 * (px.x / page.x * 2.0 - 1.0) + up0 * (1.0 - px.y / page.y * 2.0));
  if (g < 0.004) return vec4(0.0);
  vec3 c = mix(vec3(0.90, 0.40, 0.03), vec3(0.012, 0.03, 0.075), r);
  return vec4(mix(c, vec3(1.0, 0.90, 0.68), a) * g, g);
}

// where one ink ends and the next begins: a row of large drops of the next one has been pressed into the last
float border(vec2 q) {
  float x = q.x / 0.3, y = q.y, best = 9.0;
  for (float i = -1.0; i < 2.0; i++) {
    float id = floor(x) + i, r = 0.15 + 0.11 * hash1(vec2(id, 3.0));
    vec2 a = vec2((x - id - 0.5) * 0.3 + 0.1 * (hash1(vec2(id, 5.0)) - 0.5), 0.0);
    best = min(best, abs(a.x) < r ? -sqrt(r * r - a.x * a.x) - 0.09 * hash1(vec2(id, 9.0)) : 9.0);
  }
  return y + (best < 9.0 ? best : 0.0);
}

vec4 sheet(sampler2D t, vec2 p) {
  vec4 c = textureGrad(t, p / SPAN, gx / SPAN, gy / SPAN);
  return vec4(c.rgb * c.rgb, c.a);
}
vec4 one(vec4 d, vec2 a, float l) {
  float e = l / d.z;
  int n = int(d.w);
  return vec4(e < 0.34 ? ink((n + 4) % 8) : e < 0.62 ? ink(n) : e < 0.7 ? ink(4) : ink(n), 1.0);
}

// what lies at q, once it has gone all the way back
vec4 inked(float z) {
  vec4 c = vec4(0);
  bool done = false;
  for (int i = 0; i < ${DROPS} && !done; i++) {
    vec4 d = fresh[i];
    if (d.z <= 0.0) continue;
    vec2 a = q - d.xy;
    float l = length(a);
    if (l < d.z) { c = one(d, a, l); done = true; }
    else q = d.xy + a * sqrt(max(0.0, 1.0 - d.z * d.z / (l * l) * (1.0 - smoothstep(2.0, 5.0, l / d.z))));
  }
  if (!done) {
    float behind = smoothstep(comb - 0.03, comb + 0.5, z);
    if (z < -10.7 && behind > 0.0) {
      // the nests: a stick goes round and round
      const float S = 1.02;
      vec2 cell = q / vec2(S, S * 0.88);
      cell.x += 0.5 * mod(floor(cell.y), 2.0);
      vec2 id = floor(cell);
      vec2 mid = (id + 0.5) * vec2(S, S * 0.88);
      mid.x -= 0.5 * S * mod(id.y, 2.0);
      mid += (vec2(hash1(id), hash1(id + 7.0)) - 0.5) * 0.1;
      vec2 a = q - mid;
      float R = 0.43 + 0.06 * hash1(id + 3.0), l = length(a), k = max(0.0, 1.0 - l / R);
      float turn = 13.0 * smoothstep(comb + 0.2, comb + 2.2, mid.y) * smoothstep(-10.9, -11.4, mid.y) * (hash1(id + 5.0) < 0.5 ? -1.0 : 1.0);
      float t = turn * k * k * (1.0 - 0.35 * k), slope = l < R ? -turn * (2.0 * k - 1.05 * k * k) / R : 0.0;
      float co = cos(t), si = sin(t);
      vec2 e = a / max(l, 1e-4), b = vec2(-e.y, e.x) * l * slope;
      gx += b * dot(e, gx); gy += b * dot(e, gy);
      mat2 M = mat2(co, si, -si, co);
      gx = M * gx; gy = M * gy;
      q = mid + M * a;
    }
    float waves = smoothstep(-7.0, -7.7, z) * smoothstep(-11.2, -10.2, z) * behind;
    if (waves > 0.0) {
      float k = 9.5, t = q.y * k + 1.4 * sin(q.x * 0.9);
      q.x += waves * 0.17 * sin(t);
      gx.x += waves * 0.17 * k * cos(t) * gx.y; gy.x += waves * 0.17 * k * cos(t) * gy.y;
    }
    float teeth = max(smoothstep(-2.6, -2.0, z), waves);
    if (teeth * behind > 0.0) {
      float w = mix(0.112, 0.15, waves), a = mix(0.42, 0.5, waves) * teeth * behind, w2 = 0.27 * w;
      float x = mod(q.x + 0.5 * w, w) - 0.5 * w, e = exp(-abs(x) / w2);
      shear(a * e, -a * sign(x) / w2 * e);
    }
    // the garden
    if (z < -2.5 && z > -7.2) {
      const vec2 S = vec2(0.56, 1.0);
      vec2 cell = q / S;
      cell.x += 0.5 * mod(floor(cell.y), 2.0);
      vec2 id = floor(cell);
      vec2 mid = (id + 0.5) * S;
      mid.x -= 0.5 * S.x * mod(id.y, 2.0);
      float who = hash1(id + 11.0), big = 0.72 + 0.14 * hash1(id + 2.0);
      mid += (vec2(hash1(id), hash1(id + 7.0)) - 0.5) * vec2(0.09, 0.07);
      float k = smoothstep(0.0, 1.0, (mid.y - comb - 0.2 - 0.4 * hash1(id + 4.0)) / 1.0) * step(-6.75, mid.y) * step(mid.y, -2.9);
      if (k > 0.0) {
        vec2 p = (q - mid) / big;
        p.y = 0.07 - p.y; // it reaches further up than down
        // drawn finer than one dot, so that no stalk breaks
        vec4 sum = vec4(0);
        vec2 kept = p;
        ${
          fine
            ? `for (int i = 0; i < 4; i++) {
          vec2 p1 = p + (vec2(i & 1, i >> 1) - 0.5) * 0.5 * (gx + gy) * vec2(1.0, -1.0) / big;
          vec4 t = tulip(p1, k, who);
          sum += t * 0.25;
          if (i == 0) kept = p1;
        }`
            : `vec4 t = tulip(p, k, who);
        sum = t;
        kept = p;`
        }
        // half way to the next flower nothing is pushed any more, so that the ink of two of them meets
        vec2 room = smoothstep(vec2(0.0), vec2(0.2, 0.16), 0.5 - abs(fract(cell) - 0.5));
        if (sum.a < 1.0) q = mix(q, mid + vec2(kept.x, 0.07 - kept.y) * big, room.x * room.y);
        c = sum;
        done = sum.a > 0.99;
      }
    }
    if (!done) {
      vec4 lay = c;
      c = vec4(0);
      for (int i = 0; i < ${DROPS} && !done; i++) {
        vec4 d = mine[i];
        if (d.z <= 0.0) continue;
        vec2 a = q - d.xy;
        float l = length(a);
        if (l < d.z) { c = one(d, a, l); done = true; }
        else q = d.xy + a * sqrt(max(0.0, 1.0 - d.z * d.z / (l * l) * (1.0 - smoothstep(2.0, 5.0, l / d.z))));
      }
      if (!done) {
        vec4 word = afloat > 0.0 && q.y > -2.4 ? lettered(max(length(gx), length(gy)) * page.y / (2.0 * length(up0) * length(eye0))) : vec4(0);
        if (word.a < 0.996) {
          float soil = border(q);
          vec2 p = q + vec2(0.3, 0.2);
          if (soil > ${SOILS[0].toFixed(2)}) c = still > 0.5 ? sheet(feast, p) : falling(p, now);
          else if (soil > ${SOILS[1].toFixed(2)}) c = sheet(garden, p);
          else c = sheet(dusk, p);
        }
        c = word + c * (1.0 - word.a);
      }
      c = lay + c * (1.0 - lay.a);
    }
  }
  return c;
}

void main() {
  if (plate.z > 0.0) {
    q = plate.xy + vec2(v.x, v.y) * plate.zw;
    gx = vec2(plate.z / 1024.0, 0.0);
    gy = vec2(0.0, plate.w / 1024.0);
    vec4 c = inked(q.y);
    o = vec4(sqrt(c.rgb), c.a);
    gl_FragDepth = 1.0;
    return;
  }
  vec2 s = v * 2.0 - 1.0, px = vec2(v.x, 1.0 - v.y) * page;
  vec3 d0 = ray(s);
  float per = 2.0 * length(up) / page.y; // how far one px reaches, one unit in front

  // the pools: the ink draws back from the words, and stands thick around them
  float dry = 1e3, under = 1e3;
  vec2 aside = vec2(0);
  for (int i = 0; i < ${POOLS}; i++) {
    vec4 b = pool[i];
    if (open[i] <= 0.0) continue;
    vec2 a = px - b.xy;
    vec2 size1 = b.zw * open[i];
    float r = min(min(size1.x, size1.y), 74.0);
    vec2 h = abs(a) - size1 + r, m = max(h, 0.0);
    float l = length(m), d = l + min(max(h.x, h.y), 0.0) - r;
    d += 4.5 * sin(a.x * 0.021 + breath * 0.7 + float(i) * 2.0) + 4.0 * sin(a.y * 0.024 - breath * 0.6 + float(i));
    vec2 n = (l > 0.0 ? m / l : (h.x > h.y ? vec2(1, 0) : vec2(0, 1))) * sign(a);
    float strong = min(r, 60.0);
    aside -= n * strong * exp(-max(d, 0.0) / (strong * 1.35));
    dry = min(dry, d);
    // the same edge as the light throws it on the bottom
    vec2 h2 = abs(a - vec2(9.0, 15.0)) - size1 + r;
    under = min(under, length(max(h2, 0.0)) + min(max(h2.x, h2.y), 0.0) - r);
  }
  vec3 d1 = dry < 900.0 ? ray(s + aside / page * vec2(2.0, -2.0)) : d0;
  vec3 dir = normalize(d0);

  // words always stand in front of everything: here nothing that has a body is painted
  float wet = 1.0 - smoothstep(-1.5, 1.5, dry), lip = exp(-pow((dry - 1.5) / 2.2, 2.0));
  gl_FragDepth = wet > 0.5 ? 0.0 : 1.0;
  vec3 dark = vec3(0.006, 0.030, 0.045) * 0.6 + mix(horizon, zenith, 0.5) * vec3(0.012, 0.024, 0.028);
  if (d0.y > -0.004) {
    vec3 c = wet > 0.99 ? vec3(0) : roof(eye, dir, per);
    o = give(mix(c, dark, wet) + lip * (0.18 * horizon + 0.1 * sunCol), 1.0);
    return;
  }
  vec2 at = onto(eye, d0);
  float far = length(vec3(at.x, 0.0, at.y) - eye);
  q = onto(eye, d1);
  gx = dFdx(at); gy = dFdy(at);
  float grain = far * per;

  /* what moves on the surface */
  vec2 tilt = vec2(0);
  tilt.x = 0.010 * sin(at.y * 7.0 + breath * 1.1 + 2.0 * sin(at.x * 2.0 + breath * 0.3)) + 0.006 * sin(at.x * 17.0 - breath * 1.7 + at.y * 5.0);
  tilt.y = 0.010 * sin(at.x * 6.0 - breath * 0.9 + 2.0 * sin(at.y * 2.3 - breath * 0.4)) + 0.006 * sin(at.y * 15.0 + breath * 1.5);
  for (int i = 0; i < ${RINGS}; i++) {
    vec4 r = ring[i];
    if (r.w <= 0.0) continue;
    vec2 a = at - r.xy;
    float l = length(a), front1 = r.z * 0.55;
    float w = cos((l - front1) * 62.0) * exp(-pow((l - front1) * 11.0, 2.0)) * r.w * exp(-r.z * 1.3);
    tilt += a / max(l, 1e-3) * w * 0.55;
  }
  // the comb leaves a wake
  float past = at.y - comb;
  if (past > -0.05 && past < 1.2 && still > 0.5) {
    float tooth = abs(fract(at.x / 0.1) - 0.5) * 2.0;
    tilt.x += 0.05 * sin((tooth * 4.0 - past * 22.0)) * exp(-past * 5.0) * smoothstep(-0.05, 0.02, past);
  }
  vec3 n = normalize(vec3(-tilt.x, 1.0, -tilt.y));

  /* the way back */
  q += 0.022 * vec2(sin(q.y * 1.7 + breath * 0.31), sin(q.x * 1.9 - breath * 0.27)) + 0.011 * vec2(sin(q.y * 4.3 - breath * 0.5), cos(q.x * 4.7 + breath * 0.43));
  vec4 c = inked(q.y);

  /* light */
  vec3 p = vec3(at.x, 0.0, at.y);
  float sun = max(0.0, sunDir.y) * sunny(p);
  vec2 lean = sunDir.xz / max(sunDir.y, 0.25);
  float dz = at.y - (beam.x - lean.y * beam.y);
  float shade = 1.0 - beam.w * smoothstep(beam.z + 0.05 + beam.y * 0.12, beam.z - 0.02, abs(dz));
  for (int i = 0; i < 2; i++) {
    vec2 a = at - (riders[i].xy - lean * (beam.y + 0.2));
    shade *= 1.0 - beam.w * 0.8 * smoothstep(riders[i].z * 1.5, riders[i].z * 0.5, length(a * vec2(1.0, 0.62)));
  }
  vec3 amb = mix(horizon, zenith, 0.6) * (0.62 + 0.38 * shade) * 0.72;
  vec3 light = amb + sunCol * sun * shade;
  vec3 glow = vec3(0);
  if (lamp.w > 0.0) {
    vec3 to = lamp.xyz - p;
    float l2 = dot(to, to);
    glow = vec3(1.0, 0.62, 0.28) * lamp.w * (to.y / sqrt(l2)) / (0.12 + l2);
    light += glow;
  }
  c *= 1.0 - wet;
  if (taken.w > 0.0) {
    // what the paper has taken leaves a rim behind
    vec2 e = vec2(taken.x - abs(at.x), min(at.y - taken.y, taken.z - at.y)) + 0.02 * (soft(at * 9.0) - 0.5);
    c *= 1.0 - taken.w * smoothstep(0.0, 0.03, min(e.x, e.y));
  }
  float cover = c.a;
  // the water, and the bottom of the tray under it
  vec2 w1 = at * 3.1 + tilt * 6.0;
  float ca = abs(sin(w1.x + 1.7 * sin(w1.y * 1.3 + breath * 0.5)) + sin(w1.y * 1.2 - breath * 0.37 + 1.4 * sin(w1.x * 0.9)));
  vec3 deep = (vec3(0.006, 0.030, 0.045) + vec3(0.010, 0.035, 0.040) * exp(-ca * 6.0) * (1.0 - 0.5 * wet)) * (0.35 + 0.65 * light);
  deep *= wet > 0.0 ? 0.42 + 0.58 * smoothstep(26.0, -10.0, under) : 1.0;
  vec3 col = deep * (1.0 - cover) + c.rgb * light;
  // no lamp and no sunbeam is ever brighter under the words than they can stand
  float most = max(col.r, max(col.g, col.b));
  col *= mix(1.0, 0.05 / max(0.05, most), wet);
  if (wet > 0.0 && stir.y > 0.0) {
    // the toys: ink on this water, with its shadow under it
    vec2 a = (px - stage.xy) / stage.zw;
    if (max(abs(a.x), abs(a.y)) < 1.0) {
      float l = min(1.0, length(a * vec2(1.0, 0.9))), t = stir.x * 9.0 * (1.0 - l) * (1.0 - l);
      vec2 b = mat2(cos(t), sin(t), -sin(t), cos(t)) * a;
      b += 0.006 * vec2(sin(a.y * 9.0 + breath * 1.3), sin(a.x * 8.0 - breath * 1.1));
      vec4 f = texture(play, b * 0.5 + 0.5) * stir.y, g = texture(play, (b - vec2(0.045, 0.075)) * 0.5 + 0.5) * stir.y;
      f.rgb *= f.rgb / max(f.a, 0.01);
      col *= 1.0 - 0.6 * g.a;
      col = col * (1.0 - f.a) + f.rgb * mix(light, vec3(1.0), 0.45);
    }
  }
  // its edge stands up a little and catches the light
  col += lip * (0.18 * horizon + 0.25 * sunCol * sun);

  /* the gloss: the roof, seen in it */
  vec3 r = reflect(dir, n);
  r.y = abs(r.y);
  float f = 0.018 + 0.5 * pow(1.0 - max(0.0, dot(-dir, n)), 5.0);
  vec3 seen1 = min(roof(p, r, per * 2.0 + 0.004), vec3(9.0));
  float words = 1.0 - 0.72 * wet;
  col += min(seen1 * f * mix(1.5, 1.0, cover), vec3(9.0 - 8.96 * wet)) * words;
  if (lamp.w > 0.0) {
    vec3 to = normalize(lamp.xyz - p);
    col += vec3(1.0, 0.7, 0.4) * lamp.w * (1.0 - wet) * (pow(max(0.0, dot(r, to)), 900.0) * 3.0 + pow(max(0.0, dot(r, to)), 60.0) * 0.06);
  }
  // the wood along the tray, the floor, and the wall behind it
  float side = abs(at.x) - EDGE;
  if (side > 0.0) {
    vec3 other;
    float t = (WALL * sign(dir.x) - eye.x) / dir.x;
    if (side < 0.16) {
      float board = soft(vec2(at.x * 40.0, at.y * 1.6)) * 0.6 + 0.5;
      other = vec3(0.42, 0.23, 0.11) * board * light * (0.7 + 0.5 * smoothstep(0.0, 0.05, side));
    } else {
      vec2 tile1 = abs(fract(at * 0.9) - 0.5);
      float seam = smoothstep(0.5, 0.485 - grain, max(tile1.x, tile1.y));
      float pale = mod(floor(at.x * 0.9) + floor(at.y * 0.9), 2.0);
      other = mix(vec3(0.16, 0.075, 0.05), vec3(0.34, 0.27, 0.2), pale) * light * 0.55 * (0.6 + 0.4 * seam) * smoothstep(0.1, 0.9, side) + seen1 * f * 0.25;
      if (t < far) { other = wall(eye, dir, t, per); far = t; }
    }
    col = mix(other, dark, wet) + lip * (0.18 * horizon + 0.25 * sunCol * sun);
  }
  col = mix(col, mist(dir), hazed(far) * (1.0 - wet));
  o = give(col, 1.0);
}`;

export function ink(kit, { fine }) {
  const program = kit.program(fragment(fine), FILL);
  return (values) => {
    kit.use(program, values);
    kit.fill();
  };
}
