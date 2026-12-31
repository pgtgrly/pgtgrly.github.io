/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How solid things look: painted wood, cloth with arms on it, steel, stone, hair. A corner may hang on two joints, whose turns
// and places come as a small sheet of numbers: that is how a horse bends.
import { FRAG, VERT, TURN, SKY, SHADE, ONLY, out } from './glsl.js';
import { solidMesh, PLACES } from './solids.js';

const VERTEX = `${VERT}
${TURN}
in vec3 at, way;
in vec4 tintA, tintB, joint;
uniform sampler2D joints;
uniform float first, time, breeze; // first: below 0 for what stands still
out vec3 p;
out vec3 n;
out vec3 rest;
out vec3 a;
out vec3 b;
flat out vec3 is; // what it is, how, gloss
void main() {
  vec3 q = at;
  float kind = floor(tintA.w + 0.5);
  if (kind == 8.0) q += breeze * 0.05 * vec3(sin(time * 2.3 + at.y * 9.0 + at.z * 5.0), 0.3 * sin(time * 1.7 + at.y * 7.0), sin(time * 2.9 + at.y * 6.0)) * abs(at.x * 3.0 + 0.3);
  if (first < 0.0) { p = q; n = way; }
  else {
    int i = int(joint.x + first + 0.5), j = int(joint.y + first + 0.5);
    vec4 q1 = texelFetch(joints, ivec2(0, i), 0), t1 = texelFetch(joints, ivec2(1, i), 0);
    p = turned(q1, q * t1.w) + t1.xyz;
    n = turned(q1, way);
    if (joint.z > 0.5) {
      vec4 q2 = texelFetch(joints, ivec2(0, j), 0), t2 = texelFetch(joints, ivec2(1, j), 0);
      p = mix(p, turned(q2, q * t2.w) + t2.xyz, joint.z / 255.0);
      n = mix(n, turned(q2, way), joint.z / 255.0);
    }
  }
  rest = at;
  a = tintA.rgb / 255.0;
  b = tintB.rgb / 255.0;
  a *= a;
  b *= b;
  is = vec3(kind, floor(tintB.w + 0.5), joint.w / 255.0);
  gl_Position = seen(p);
}`;

// Arms and stripes. Gives how much of the second colour is at a place, soft over one dot
export const ARMS = `
float line1(float v, float w) { return smoothstep(-w, w, v); }
float arms(float how, vec2 q) {
  vec2 w = fwidth(q) * 0.8 + 1e-4;
  if (how < 0.5) return 0.0;
  if (how < 1.5) { float v = abs(fract(q.x) - 0.5) - 0.25; return line1(v, w.x); }
  if (how < 2.5) { vec2 v = (abs(fract(q) - 0.5) - 0.25) / w; v = clamp(v, -1.0, 1.0); return 0.5 - 0.5 * v.x * v.y; }
  if (how < 3.5) { vec2 r = vec2(q.x + q.y * 0.6, q.x - q.y * 0.6), v = (abs(fract(r) - 0.5) - 0.25) / (w.x + w.y); v = clamp(v, -1.0, 1.0); return 0.5 - 0.5 * v.x * v.y; }
  if (how < 4.5) {
    // small stars, row after row
    vec2 r = q * 1.5; r.x += 0.5 * floor(mod(r.y, 2.0)); r = fract(r) - 0.5;
    float a = atan(r.x, r.y), l = length(r), s = 0.2 + 0.085 * cos(a * 5.0);
    return line1(s - l, w.x * 1.5);
  }
  if (how < 5.5) return line1(abs(fract(q.y * 1.0) - 0.5) - 0.25, w.y);
  if (how < 6.5) return line1(abs(fract(q.y * 0.8 + abs(fract(q.x * 0.5) - 0.5) * 1.6) - 0.5) - 0.25, (w.x + w.y));
  return line1((fract(q.x * 0.5) - 0.5) * (fract(q.y * 0.5) - 0.5), 0.5 * (w.x + w.y) * 0.5);
}
`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec3 rest;
in vec3 a;
in vec3 b;
flat in vec3 is;
out vec4 o;
uniform vec3 eye;
uniform sampler2D air;
uniform vec4 lamp; // a fire: where, and how strong
${SKY}
${out(fine)}
${SHADE(fine)}
${ARMS}
void main() {
  vec3 to = p - eye, N = normalize(n), c = a, own = vec3(0.0);
  float away = length(to), kind = is.x, how = is.y, gloss = is.z;
  vec3 d = to / away;
  if (dot(N, d) > 0.0 && kind != 0.0) N = -N;
  vec2 g = texture(air, rest.xz * 0.31 + rest.y * vec2(0.23, 0.37)).rg - 0.5;
  float thin = 0.0, wrap = 0.0;
  if (kind == 1.0) {
    float hem = step(16.0, how) * step(how, 31.0), set = mod(how, 16.0);
    float round1 = rest.z - abs(rest.x) * 1.15;
    vec2 q = hem > 0.5 ? vec2(round1 * 3.1, rest.y * 3.1) : abs(dot(vec3(n.xz, 0.0), vec3(1.0, 0.0, 0.0))) > 0.7 ? rest.zy * 1.6 : rest.xy * 1.6;
    c = mix(a, b, arms(set, q));
    if (hem > 0.5) {
      float y = rest.y - 0.02 * sin(round1 * 9.0), e = fwidth(y);
      c = mix(c, b, smoothstep(0.68 + e, 0.68 - e, y));
      c = mix(c, a * 0.6, smoothstep(e, -e, abs(y - 0.655) - 0.012));
    }
    c *= 0.86 + 0.5 * g.y;
    wrap = 0.25;
    N = normalize(N + vec3(g.x, 0.0, g.y) * 0.25);
  } else if (kind == 7.0) { thin = 0.55; wrap = 0.2; c *= 0.9 + 0.4 * g.y; }
  else if (kind == 0.0) {
    if (how > 31.0) {
      // the shield: quarters, a star on them, and what other lances left
      vec2 q = rest.xy - vec2(0.26, 2.06);
      float e = fwidth(q.x) + 1e-4, m = smoothstep(-e, e, q.x) * 2.0 - 1.0, k = smoothstep(-e, e, q.y + 0.02) * 2.0 - 1.0;
      c = mix(a, b, 0.5 - 0.5 * m * k);
      vec2 r = q - vec2(0.0, -0.015);
      float w = atan(r.x, r.y), l = length(r), s = 0.115 + 0.035 * cos(w * 8.0);
      c = mix(c, vec3(0.12, 0.03, 0.02), smoothstep(e, -e, l - s - 0.012));
      c = mix(c, vec3(0.86, 0.42, 0.05), smoothstep(e, -e, l - s));
      c = mix(c, vec3(0.6, 0.02, 0.03), smoothstep(e, -e, l - 0.042));
      float cut = texture(air, vec2(q.x * 0.9 + q.y * 0.5, q.y * 0.14 + 0.3)).g;
      c = mix(c, vec3(0.4, 0.26, 0.14), smoothstep(0.7, 0.76, cut));
    }
    c *= 0.88 + 0.5 * g.x + 0.3 * g.y;
  } else if (kind == 6.0) c = mix(a, b, smoothstep(-0.05, 0.25, g.x + g.y)) * (0.92 + 0.2 * smoothstep(0.0, 0.5, fract(rest.y * 0.33)));
  else if (kind == 8.0) { c *= 0.8 + 0.5 * texture(air, vec2(rest.x * 4.0 + rest.z * 3.0, rest.y * 0.7)).g; wrap = 0.35; N = normalize(N + vec3(g.x, 0.0, g.y) * 0.8); }
  else if (kind == 3.0) own = c * how * 0.05;
  float open = shaded(p + N * 0.04), nl = dot(N, sun), up = N.y * 0.5 + 0.5;
  vec3 round = mix(earth, mix(skyLow, skyHigh, 0.55) * 0.5, up);
  vec3 light = sunCol * open * (max(0.0, nl + wrap * (1.0 - nl)) / (1.0 + wrap)) + round;
  light += lamp.w * vec3(1.0, 0.42, 0.12) * max(0.0, dot(N, normalize(lamp.xyz - p)) * 0.7 + 0.3) / (0.4 + dot(lamp.xyz - p, lamp.xyz - p));
  // the sun behind a cloth shines through it in its own colour
  if (thin > 0.0) light += sunCol * thin * max(0.0, -nl * 0.8 + 0.35) * c * 1.5;
  vec3 r = reflect(d, N);
  float s = max(0.0, dot(r, sun)), f = 1.0 - max(0.0, dot(N, -d));
  f *= f; f *= f;
  vec3 col;
  if (kind == 2.0) {
    // steel shows the sky above and the sand below, and a dark line where they meet
    N = normalize(N + vec3(g, g.x) * 0.1);
    r = reflect(d, N);
    vec3 low = earth * 2.2 + sunCol * 0.1, seen1 = mix(low, sky(r) * 1.15, smoothstep(-0.12, 0.2, r.y)) * (0.5 + 0.5 * smoothstep(0.0, 0.25, abs(r.y - 0.02)));
    s = max(0.0, dot(r, sun));
    float s2 = s * s; s2 *= s2; s2 *= s2; s2 *= s2; float s3 = s2 * s2; s3 *= s3;
    col = c * (seen1 * 1.05 + light * 0.18) + sunCol * open * c * (s2 * 0.35 + s3 * 3.0);
  } else {
    float s2 = s * s; s2 *= s2; s2 *= s2; s2 *= s2;
    col = c * light + (skyLow * f * 0.35 * (0.3 + gloss) + sunCol * open * s2 * gloss * 0.5) + own;
  }
  o = give(far(col, d, away), away);
}`;
const SHADOW = VERTEX.replace(/out vec3 (n|rest|a|b);/g, 'vec3 $1;').replace('flat out vec3 is;', 'vec3 is;').replace('out vec3 p;', 'vec3 p;'); // prettier-ignore

export function bodies(kit, solid, { fine, joints: many, shades }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, PLACES),
    only = kit.program(ONLY, SHADOW, PLACES),
    paint = solidMesh(kit, solid);
  const joints = kit.texture(false, gl.NEAREST),
    numbers = new Float32Array(many * 8);
  gl.bindTexture(gl.TEXTURE_2D, joints);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 2, many, 0, gl.RGBA, gl.FLOAT, numbers);
  return {
    // where a joint is: its turn, its place, how large
    set(i, q, t, size = 1) {
      numbers.set(q, i * 8);
      numbers.set(t, i * 8 + 4);
      numbers[i * 8 + 7] = size;
    },
    send() {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, joints);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2, many, gl.RGBA, gl.FLOAT, numbers);
    },
    // `first`: where the joints of these groups begin, or -1 when they stand still
    draw(v, first, ...groups) {
      shades.use(look, { ...v, joints, first });
      paint(...groups);
    },
    shadow(v, first, ...groups) {
      kit.use(only, { ...v, joints, first });
      paint(...groups);
    },
  };
}
