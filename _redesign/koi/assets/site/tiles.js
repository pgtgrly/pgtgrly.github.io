/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The four pictures from which the river is made. All of them can be laid side by side without a seam, and the card paints them
// itself, once, behind the loader.
//   waves    which way the surface leans (r, g), how high it stands (b), a grain (a)
//   stuff    the net of light that waves throw on the ground (r), the cells of foam (g), clouds (b), rock (a)
//   stones   the colours of the bed, and how high each pebble stands (a)
//   lie      which way the pebbles lean (r, g), how dark it is between them (b), how wet they shine (a)
import { HEAD } from './glsl.js';

// a phone of the light level gets the same net out of fewer waves
const FINE = '#version 300 es\n#define FINE';
const DICE = `
#ifndef SEA
#define SEA 44
#endif
in vec2 v;
out vec4 o;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float soft(vec2 p, float n) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(mod(i, n)), h1(mod(i + vec2(1, 0), n)), f.x), mix(h1(mod(i + vec2(0, 1), n)), h1(mod(i + 1.0, n)), f.x), f.y);
}
float cloud(vec2 p, float n) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 6; i++) { s += a * soft(p * n + float(i) * 7.0, n); n *= 2.0; a *= 0.5; }
  return s / 0.984;
}
// a sum of waves that all fit into the tile: how high, and its two slopes
vec3 sea(vec2 p, float from, float steep) {
  vec3 s = vec3(0);
  for (int i = 0; i < SEA; i++) {
    float t = float(i), len = mix(from, 17.0, pow(t / float(SEA - 1), 1.35)), a = t * 2.39996 + 0.7 * h1(vec2(t, 3.0));
    vec2 k = floor(vec2(cos(a), sin(a)) * len + 0.5);
    float l = max(1.0, length(k)), much = pow(l, -steep);
    float w = 6.28318 * (dot(k, p) + h1(vec2(t, 9.0)));
    s += much * vec3(cos(w), -sin(w) * k * 6.28318);
  }
  return s;
}
`;
const WAVES = `${HEAD}${DICE}
void main() {
  vec2 p = v;
  // the crests lean over a little, as real ones do
  vec3 s = sea(p, 1.0, 1.75);
  p += s.yz * 0.0030;
  s = sea(p, 1.0, 1.75);
  o = vec4(clamp(s.yz * 0.030 + 0.5, 0.0, 1.0), clamp(s.x * 0.13 + 0.5, 0.0, 1.0), soft(v * 128.0, 128.0) * 0.5 + soft(v * 64.0, 64.0) * 0.5);
}`;
const STUFF = `${HEAD}
#ifndef FINE
#define SEA 24
#endif
${DICE}
float cells(vec2 p, float n, out float edge) {
  vec2 i = floor(p * n), f = fract(p * n);
  float a = 9.0, b = 9.0;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 g = vec2(x, y), c = g + h2(mod(i + g, n)) - f;
    float d = dot(c, c);
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  edge = sqrt(b) - sqrt(a);
  return sqrt(a);
}
void main() {
  // where does the light that arrives here come from? Look for it, and see how much its bundle was squeezed on the way.
  // Twice, for two depths: the net has thin bright threads and a soft glow along them
  float light = 0.0;
#ifdef FINE
  const int DEPTHS = 2, STEPS = 12;
#else
  const int DEPTHS = 1, STEPS = 8;
#endif
  for (int k = 0; k < DEPTHS; k++) {
    float D = DEPTHS == 1 ? 0.0036 : k == 0 ? 0.0040 : 0.0027;
    vec2 x = v;
    for (int i = 0; i < STEPS; i++) x = mix(x, v - D * sea(x, 3.0, 1.9).yz, 0.5);
    float e = 0.0014;
    vec2 a = sea(x + vec2(e, 0), 3.0, 1.9).yz, b = sea(x - vec2(e, 0), 3.0, 1.9).yz, c = sea(x + vec2(0, e), 3.0, 1.9).yz, d = sea(x - vec2(0, e), 3.0, 1.9).yz;
    vec2 dx = (a - b) / (2.0 * e) * D, dy = (c - d) / (2.0 * e) * D;
    float squeezed = abs((1.0 + dx.x) * (1.0 + dy.y) - dx.y * dy.x);
    light += (DEPTHS == 1 ? 1.0 : k == 0 ? 0.55 : 0.45) * clamp(0.24 / (squeezed + 0.16), 0.0, 1.0);
  }
  light = smoothstep(0.08, 1.0, light);
  float e1, e2, e3;
  vec2 w = v + (vec2(cloud(v, 5.0), cloud(v + 0.37, 5.0)) - 0.5) * 0.05;
  cells(w, 11.0, e1); cells(w + 0.31, 23.0, e2); cells(v, 47.0, e3);
  float froth = (1.0 - smoothstep(0.0, 0.42, e1)) * 0.5 + (1.0 - smoothstep(0.0, 0.5, e2)) * 0.34 + (1.0 - smoothstep(0.05, 0.6, e3)) * 0.16;
  froth = clamp(froth * 0.8 + (cloud(v + 0.11, 6.0) - 0.5) * 0.9 + 0.12, 0.0, 1.0);
  float mist = cloud(v, 4.0), rock = cloud(v + (vec2(cloud(v, 6.0), cloud(v + 0.5, 6.0)) - 0.5) * 0.13, 8.0);
  rock = 1.0 - abs(rock * 2.0 - 1.0) * 1.7;
  o = vec4(light, froth, clamp((mist - 0.5) * 1.7 + 0.5, 0.0, 1.0), clamp(rock, 0.0, 1.0));
}`;
// Pebbles in four sizes, thrown on top of each other. The highest one is seen
const STONES = `${HEAD}${DICE}
uniform float lean; // 0 the colours, 1 how they lie
vec3 dye(float a, float b) {
  vec3 c = a < 0.17 ? vec3(0.20, 0.27, 0.33) : a < 0.31 ? vec3(0.36, 0.40, 0.42) : a < 0.44 ? vec3(0.50, 0.42, 0.31) : a < 0.55 ? vec3(0.25, 0.33, 0.29)
    : a < 0.65 ? vec3(0.55, 0.52, 0.45) : a < 0.74 ? vec3(0.42, 0.22, 0.15) : a < 0.83 ? vec3(0.14, 0.17, 0.22) : a < 0.91 ? vec3(0.62, 0.47, 0.30) : vec3(0.72, 0.70, 0.64);
  return c * (0.72 + 0.56 * b);
}
// height and colour of the stones of one size at p
vec4 lay(vec2 p, float n, float much, float tall, float seed) {
  vec2 i = floor(p * n), f = fract(p * n);
  vec4 best = vec4(0, 0, 0, -1);
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 g = vec2(x, y), id = mod(i + g, n) + seed;
    float a = h1(id + 0.5);
    if (a > much) continue;
    vec2 q = g + 0.5 + (h2(id) - 0.5) * 0.72 - f;
    float turn = h1(id + 7.0) * 6.28318, b = h1(id + 13.0), c = h1(id + 19.0);
    q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * q;
    q /= vec2(0.60 + 0.16 * b, 0.42 + 0.14 * c);
    // round, but each in its own way
    float an = atan(q.y, q.x), r = length(q) * (1.0 + 0.06 * sin(an * 3.0 + b * 9.0) + 0.035 * sin(an * 5.0 + c * 20.0));
    if (r >= 1.0) continue;
    float up = pow(1.0 - pow(r, 2.6), 0.5), h = tall * (0.45 + 0.55 * h1(id + 3.0)) * (0.25 + 0.75 * up);
    if (h <= best.w) continue;
    vec3 k = dye(h1(id + 29.0), h1(id + 31.0));
    vec2 own = q * 2.3 + id * 3.7;
    // freckles, and in some a white vein that goes right through
    k *= 0.80 + 0.40 * soft(own * 3.0, 4096.0) ;
    k *= 0.90 + 0.22 * step(0.62, soft(own * 11.0, 4096.0));
    float vein = abs(q.x * 0.3 + q.y + 0.24 * sin(q.x * 3.0 + b * 6.0) - 0.3 + 0.5 * c);
    k = mix(k, vec3(0.78, 0.76, 0.70), smoothstep(0.075, 0.02, vein) * step(0.72, b));
    k *= 0.55 + 0.45 * smoothstep(0.0, 0.55, up);
    best = vec4(k, h);
  }
  return best;
}
vec4 bed(vec2 p) {
  p = fract(p);
  float g = soft(p * 210.0, 210.0), h = soft(p * 96.0, 96.0);
  vec4 c = vec4(mix(vec3(0.32, 0.28, 0.21), vec3(0.52, 0.47, 0.36), g) * (0.62 + 0.5 * h), 0.05 + 0.05 * g);
  vec4 q = lay(p, 34.0, 0.86, 0.22, 0.0);
  if (q.w > c.w) c = q;
  q = lay(p + 0.13, 17.0, 0.74, 0.42, 50.0);
  if (q.w > c.w) c = q;
  q = lay(p + 0.31, 8.0, 0.62, 0.74, 90.0);
  if (q.w > c.w) c = q;
  q = lay(p + 0.57, 4.0, 0.42, 1.0, 130.0);
  if (q.w > c.w) c = q;
  return c;
}
void main() {
#ifdef FINE
  if (lean < 0.5) {
#endif
    vec4 c = bed(v);
    o = vec4(sqrt(c.rgb), c.w);
#ifdef FINE
    return;
  }
  float e = 1.0 / 900.0, h = bed(v).w;
  vec2 s = vec2(bed(v + vec2(e, 0)).w - bed(v - vec2(e, 0)).w, bed(v + vec2(0, e)).w - bed(v - vec2(0, e)).w);
  float open = 0.0;
  for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; open += clamp((bed(v + vec2(cos(a), sin(a)) * 0.014).w - h) * 2.2, 0.0, 1.0); }
  o = vec4(clamp(s * 2.1 + 0.5, 0.0, 1.0), 1.0 - open / 8.0, h);
#endif
}`;
// At the light level how they lie is read off the picture of the stones, which is coarser and costs next to nothing
const LIE = `${HEAD}
in vec2 v;
out vec4 o;
uniform sampler2D was;
float high(vec2 p) { return textureLod(was, p, 0.0).a; }
void main() {
  vec2 e = vec2(1.0 / 512.0, 0.0);
  float h = high(v), open = 0.0;
  vec2 s = vec2(high(v + e.xy) - high(v - e.xy), high(v + e.yx) - high(v - e.yx));
  for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; open += clamp((high(v + vec2(cos(a), sin(a)) * 0.014) - h) * 2.2, 0.0, 1.0); }
  o = vec4(clamp(s * 1.25 + 0.5, 0.0, 1.0), 1.0 - open / 8.0, h);
}`;

export function tiles(kit, { fine }) {
  const { gl } = kit;
  const own = (text) => (fine ? text.replace('#version 300 es', FINE) : text);
  const p = { waves: kit.program(WAVES), stuff: kit.program(own(STUFF)), stones: kit.program(own(STONES)) };
  p.lie = fine ? p.stones : kit.program(LIE);
  const skew = gl.getExtension('EXT_texture_filter_anisotropic');
  function tile(name, size, program, values = {}) {
    const t = kit.texture(true, gl.LINEAR),
      steps = Math.log2(size) + 1;
    gl.texStorage2D(gl.TEXTURE_2D, steps, gl.RGBA8, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (skew) gl.texParameterf(gl.TEXTURE_2D, skew.TEXTURE_MAX_ANISOTROPY_EXT, fine ? 8 : 2);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    kit.onto({ f, w: size, h: size });
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    kit.use(program, values);
    // in strips, so that no single call keeps the card for long
    const many = fine ? 8 : 16;
    gl.enable(gl.SCISSOR_TEST);
    return function* () {
      for (let i = 0; i < many; i++) {
        kit.onto({ f, w: size, h: size });
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, (size / many) * i, size, size / many);
        kit.use(program, values);
        kit.fill();
        gl.disable(gl.SCISSOR_TEST);
        yield;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(f);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
      all[name] = t;
      yield;
    };
  }
  const all = {
    *make() {
      const big = fine ? 1024 : 512;
      yield* tile('waves', 512, p.waves)();
      yield* tile('stuff', 512, p.stuff)();
      yield* tile('stones', big, p.stones, { lean: 0 })();
      yield* tile('lie', big, p.lie, fine ? { lean: 1 } : { was: all.stones })();
    },
  };
  return all;
}
