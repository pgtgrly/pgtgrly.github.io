/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything thin that falls, floats or hangs: petals, leaves, lily pads, spray. Each is one small sheet that the card bends
// and cuts out by itself, so no edge is ever a picture. Thousands of them are one draw.
//
//   const l = leaves(kit, full);
//   const c = l.crowd(most);
//   c.put(kind, x, y, z, size, [turn, tip, roll], dye, seed, blur)      dye 0 to 1, what that means depends on the kind
//   c.put… ; c.send(); l.draw(values, c, { sun })                      c.start() empties it
import { HEAD, RIVER, WATER, LIT, FINISH, PLACE, cut } from './glsl.js';
import { sin, cos } from './paintbox.js';

export const PETAL = 0,
  MAPLE = 1,
  BLADE = 2, // of bamboo
  PAD = 3,
  DROP = 4,
  LOTUS = 5,
  LEAF = 6, // any other tree's
  BLOOM = 7; // a tuft of blossom or leaves, as a tree has them. dye: 0 to 1 blossom, 1 to 2 red leaves, 2 to 3 green ones
const SIZE = 12;

const VERTEX = `${HEAD}
in vec2 at;
in vec4 own0, own1, own2; // place and size; how it is turned; kind, dye, seed, blur
${RIVER}
uniform float asSun, wind;
out vec3 p, n;
out vec2 q;
flat out vec4 mine;
${PLACE}
vec3 turned(vec3 a, vec4 r) { return a + 2.0 * cross(r.xyz, cross(r.xyz, a) + r.w * a); }
void main() {
  int k = int(own2.x + 0.5);
  q = at;
  mine = own2;
  vec3 a = vec3(at.x, 0, at.y), m = vec3(0, 1, 0);
  float cup = k == 0 ? 0.30 + 0.25 * own2.z : k == 5 ? 0.42 : k == 2 ? 0.10 : k == 3 ? 0.05 : 0.16, bend = k == 2 ? -0.28 : k == 1 ? -0.16 : k == 3 ? 0.02 : 0.10 + 0.2 * (own2.z - 0.5);
  if (k == 2) a.x *= 0.2;
  a.y = cup * a.x * a.x * (k == 2 ? 6.0 : 1.0) + bend * a.z * a.z;
  m = normalize(vec3(-2.0 * cup * a.x * (k == 2 ? 6.0 : 1.0), 1.0, -2.0 * bend * a.z));
  if (k == 3) {
    // a pad's edge stands up, and is not quite even
    float r = length(at), an = atan(at.y, at.x);
    a.y = smoothstep(0.72, 1.0, r) * (0.055 + 0.035 * sin(an * 5.0 + own2.z * 20.0));
    m = normalize(vec3(-at.x * smoothstep(0.7, 1.0, r) * 0.5, 1.0, -at.y * smoothstep(0.7, 1.0, r) * 0.5));
  }
  if (k == 4) {
    // a drop is round from everywhere
    vec3 f = normalize(eye - own0.xyz), s = normalize(cross(vec3(0, 0.01, -1), f)), u = cross(f, s);
    p = own0.xyz + (s * at.x + u * at.y) * own0.w;
    n = f;
  } else {
    p = own0.xyz + turned(a, own1) * own0.w;
    n = turned(m, own1);
  }
  if (asSun > 0.5) {
    gl_Position = vec4((vec3(dot(dim[0], p), dot(dim[1], p), dot(dim[2], p)) + dimAt) * 2.0 - 1.0, 1.0);
    return;
  }
  gl_Position = seen(p);
}`;
const FRAGMENT = `${HEAD}
in vec3 p, n;
in vec2 q;
flat in vec4 mine;
out vec4 o;
uniform float asSun;
${RIVER}
${WATER}
${LIT}
${FINISH}
float lobe(float a, float to, float wide) { return exp(-pow((a - to) / wide, 2.0)); }
vec3 tuft = vec3(0);
// below 0 inside of the shape
float cutOut(int k, vec2 q) {
  float t = q.y * 0.5 + 0.5, x = abs(q.x);
  if (k == 0) return x - 0.80 * pow(max(0.0, sin(3.1416 * pow(clamp(t, 0.0, 1.0), 0.72))), 0.62) + smoothstep(0.80, 1.0, t) * exp(-x * x * 40.0) * 0.55;
  if (k == 5) return x - 0.62 * pow(max(0.0, sin(3.1416 * pow(clamp(t, 0.0, 1.0), 0.85))), 0.75);
  if (k == 2) return x - 0.95 * pow(max(0.0, sin(3.1416 * pow(clamp(t, 0.0, 1.0), 0.62))), 0.8);
  if (k == 6) return x - 0.56 * pow(max(0.0, sin(3.1416 * pow(clamp(t, 0.0, 1.0), 0.8))), 0.85) + 0.02 * abs(fract(t * 11.0) - 0.5);
  if (k == 3) { float an = atan(q.x, q.y); return max(length(q) - 0.97 + 0.012 * sin(an * 9.0 + mine.z * 30.0), 0.10 * length(q) + 0.015 - abs(an) * length(q)); }
  if (k == 4) return length(q) - 0.9;
  if (k == 7) {
    // round things of all sizes, close together
    float far = 9.0;
    vec2 g = q * 2.1 + 9.0, i = floor(g), f = fract(g);
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
      vec2 e = vec2(x, y), h = fract(sin(vec2(dot(i + e + mine.z * 40.0, vec2(12.9, 78.2)), dot(i + e, vec2(39.3, 11.1)))) * 43758.5);
      vec2 d = e + 0.2 + 0.6 * h - f, m = (i + e + 0.5 - 9.0) / 2.1;
      if (dot(m, m) > 0.95) continue;
      float l = length(d) - 0.40 - 0.16 * h.x;
      if (l < far) { far = l; tuft = vec3(d, h.y); }
    }
    return far;
  }
  // maple: five long fingers, and two short ones
  vec2 d = q - vec2(0, -0.35);
  float a = abs(atan(d.x, d.y)), r = length(d);
  float w = 0.30 + 0.98 * lobe(a, 0.0, 0.20) + 0.80 * lobe(a, 0.86, 0.19) + 0.52 * lobe(a, 1.62, 0.20) + 0.22 * lobe(a, 2.3, 0.18);
  return r - w * (1.0 - 0.06 * abs(fract(a * 7.0) - 0.5) * 2.0);
}
void main() {
  int k = int(mine.x + 0.5);
  float d = cutOut(k, q), blur = mine.w, w = max(fwidth(d), 0.001), a = smoothstep(w + blur, -blur * 0.6 - w * 0.4, d);
  if (asSun > 0.5) { if (d > 0.0) discard; o = vec4(1); return; }
  if (k == 7) { if (d > 0.0) discard; a = 1.0; }
  if (a < 0.01) discard;
  vec3 v = normalize(eye - p), N = normalize(n), c;
  if (dot(N, v) < 0.0) N = -N;
  float gloss = 0.35, thin = 1.0, t = q.y * 0.5 + 0.5, open = 1.0;
  if (k == 0) {
    float vein = 0.5 + 0.5 * sin(q.x * 16.0 / (0.35 + t));
    c = mix(vec3(0.86, 0.22, 0.38), vec3(0.98, 0.78, 0.82), smoothstep(0.02, 0.62, t));
    c = mix(c, vec3(0.99, 0.90, 0.90), smoothstep(0.5, 1.0, t) * (1.0 - mine.y));
    c *= 0.90 + 0.10 * vein;
    c = mix(c, c * vec3(1.0, 0.72, 0.78), mine.y * 0.7);
    gloss = 0.3;
  } else if (k == 5) {
    c = mix(vec3(0.97, 0.90, 0.86), vec3(0.88, 0.30, 0.42), smoothstep(0.35, 1.0, t) * (0.55 + 0.45 * mine.y));
    c *= 0.88 + 0.12 * sin(q.x * 24.0);
  } else if (k == 4) {
    // spray: light that hangs there
    vec3 r = (sunCol * 0.55 * shade(p) + mix(zenith, horizon, 0.7) * 0.6);
    float s = max(0.0, 1.0 - dot(q, q));
    o = give(r, a * s * mine.y);
    return;
  } else if (k == 7) {
    // each blossom is a little cup of its own
    float r = length(tuft.xy) * 1.9, five = 0.5 + 0.5 * cos(atan(tuft.x, tuft.y) * 5.0 + tuft.z * 6.0), dye = fract(mine.y);
    vec3 pink = mix(vec3(0.70, 0.14, 0.26), vec3(0.95, 0.60, 0.68), smoothstep(0.05, 0.75, r) * (0.45 + 0.55 * dye)), red = mix(vec3(0.50, 0.03, 0.01), vec3(0.95, 0.30, 0.03), dye * 0.8 + 0.2 * tuft.z), green = mix(vec3(0.05, 0.15, 0.03), vec3(0.24, 0.36, 0.06), dye * 0.7 + 0.3 * tuft.z);
    c = (mine.y < 1.0 ? pink : mine.y < 2.0 ? red : green) * (0.66 + 0.40 * five * smoothstep(0.2, 0.9, r)) * (0.55 + 0.55 * tuft.z);
    N = normalize(vec3(-tuft.x, 0.9, -tuft.y) + N * 0.4 + vec3(q.x, 0.0, q.y) * 0.5);
    gloss = 0.2;
    open = 0.75 + 0.25 * r;
  } else if (k == 3) {
    float r = length(q), an = atan(q.x, q.y), ribs = abs(fract(an * 11.0 / 6.2832 + 0.5) - 0.5) / 11.0 * 6.2832 * r;
    vec3 green = mix(vec3(0.045, 0.16, 0.055), vec3(0.10, 0.27, 0.07), mine.y);
    c = green * (0.75 + 0.5 * texture(stuff, q * 0.4 + mine.z).b) * (0.8 + 0.35 * r);
    c = mix(c, vec3(0.20, 0.36, 0.13), smoothstep(0.022, 0.006, ribs) * smoothstep(1.0, 0.4, r) * 0.65);
    c = mix(c, vec3(0.30, 0.05, 0.04), smoothstep(0.86, 0.97, r) * 0.8);
    N = normalize(N + vec3(q.x, 0, q.y) * 0.10 * sin(ribs * 30.0) + vec3(texture(waves, q * 0.5 + mine.z).xy - 0.5, 0).xzy * 0.35);
    gloss = 0.75;
    thin = 0.35;
  } else {
    float mid = smoothstep(0.045, 0.012, abs(q.x)), side = abs(fract((t - abs(q.x) * (k == 2 ? 0.25 : 0.55)) * (k == 2 ? 3.0 : 9.0)) - 0.5) * 2.0;
    vec3 fresh = k == 1 ? mix(vec3(0.62, 0.045, 0.012), vec3(0.92, 0.32, 0.03), mine.y) : k == 2 ? mix(vec3(0.075, 0.20, 0.035), vec3(0.30, 0.40, 0.07), mine.y) : mix(vec3(0.045, 0.14, 0.03), vec3(0.16, 0.30, 0.05), mine.y);
    c = fresh * (0.78 + 0.32 * texture(stuff, q * 0.31 + mine.z).b + 0.14 * smoothstep(0.7, 1.0, side)) * (1.0 + 0.5 * mid);
    if (k == 1) { vec2 e = q - vec2(0, -0.35); float an = abs(atan(e.x, e.y)), rib = min(min(an, abs(an - 0.86)), abs(an - 1.62)) * length(e); c = fresh * (0.8 + 0.3 * texture(stuff, q * 0.31 + mine.z).b + 0.6 * smoothstep(0.030, 0.006, rib)); }
    gloss = 0.6;
    if (blur > 0.0) {
      // close to the glass rain still stands on them
      vec2 g = q * 5.0 + mine.z * 9.0, f = fract(g) - 0.5, i = floor(g);
      vec2 s = vec2(fract(sin(dot(i, vec2(12.9, 78.2))) * 43758.5), fract(sin(dot(i, vec2(39.3, 11.1))) * 24634.6)) - 0.5;
      vec2 e = (f - s * 0.5) / (0.10 + 0.14 * fract(s.x * 13.0));
      float l = dot(e, e);
      if (l < 1.0) { N = normalize(N + vec3(e.x, 0, e.y) * 0.8); gloss = 1.0; c *= 1.25; c += (sunCol * 0.10 + horizon * 0.12) * smoothstep(0.35, 0.0, length(e - vec2(-0.4, -0.4))); }
    }
  }
  float sun = shade(p + vec3(0, 0.03, 0));
  o = give(haze(wet(lit(c, p, N, v, sun, gloss, thin, open), p, v, sun), p), a);
}`;

export function leaves(kit, full) {
  const { gl } = kit,
    program = kit.program(cut(FRAGMENT, kit.hdr), VERTEX, ['at', 'own0', 'own1', 'own2']);
  const side = 4,
    at = [],
    f = [];
  for (let j = 0; j <= side; j++)
    for (let i = 0; i <= side; i++) at.push((i / side) * 2 - 1, (j / side) * 2 - 1);
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const a = j * (side + 1) + i;
      f.push(a, a + 1, a + side + 1, a + 1, a + side + 2, a + side + 1);
    }
  const fine = f.length;
  // and one that is as plain as can be
  f.push(0, side, side * (side + 1), side, side * (side + 2), side * (side + 1));
  const corners = gl.createBuffer(),
    faces = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(f), gl.STATIC_DRAW);
  return {
    crowd(most) {
      const data = new Float32Array(most * SIZE),
        all = gl.createVertexArray(),
        buffer = gl.createBuffer();
      gl.bindVertexArray(all);
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
      for (const i of [1, 2, 3]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, SIZE * 4, (i - 1) * 16);
        gl.vertexAttribDivisor(i, 1);
      }
      gl.bindVertexArray(null);
      return {
        all,
        n: 0,
        start() {
          this.n = 0;
        },
        put(kind, x, y, z, size, [turn, tip, roll], dye = 0, seed = 0, blur = 0) {
          if (this.n >= most) return;
          const o = this.n++ * SIZE;
          // turned round what is up, after it was tipped and rolled
          const [a, b, c, d, e, g] = [cos(turn / 2), sin(turn / 2), cos(tip / 2), sin(tip / 2), cos(roll / 2), sin(roll / 2)]; // prettier-ignore
          const [w, i, j, k] = [c * e, d * e, -d * g, c * g];
          data[o] = x;
          data[o + 1] = y;
          data[o + 2] = z;
          data[o + 3] = size;
          data[o + 4] = a * i + b * k;
          data[o + 5] = a * j + b * w;
          data[o + 6] = a * k - b * i;
          data[o + 7] = a * w - b * j;
          data[o + 8] = kind;
          data[o + 9] = dye;
          data[o + 10] = seed;
          data[o + 11] = blur;
        },
        send() {
          if (!this.n) return;
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, this.n * SIZE);
        },
      };
    },
    // `solid`: nothing in it is half clear, so it can stand in any order
    draw(values, crowds, { sun = false, solid = false } = {}) {
      kit.use(program, { ...values, asSun: sun ? 1 : 0 });
      values.shadow?.(program);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(sun || solid);
      if (sun || solid) gl.disable(gl.BLEND);
      else {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      for (const c of crowds) {
        if (!c.n) continue;
        gl.bindVertexArray(c.all);
        if (solid) gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, fine * 2, c.n);
        else gl.drawElementsInstanced(gl.TRIANGLES, fine, gl.UNSIGNED_SHORT, 0, c.n);
      }
      gl.depthMask(true);
      gl.bindVertexArray(null);
    },
  };
}
