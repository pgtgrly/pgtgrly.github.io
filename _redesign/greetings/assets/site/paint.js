/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Gouache: how everything in the town takes the light. One hard sun, shadows that have a colour of their own,
// roundness put on with an airbrush, and the marks of a dry brush where light and shadow meet.
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';

T.ColorManagement.enabled = false; // colours stay as the painter mixed them

// five inks on cream card, and what they make when one is printed over another
export const INK = {
  cream: '#fcf3df',
  butter: '#f9d983',
  coral: '#ec6a50',
  mint: '#a9dec6',
  teal: '#23898c',
  navy: '#1f2b50',
  orange: '#f3a353',
  rose: '#f4ab94',
  leaf: '#79b886',
  grass: '#8fc67c',
  lime: '#cfd976',
  pine: '#2f7a6c',
  deep: '#1d5a62',
  sand: '#f4dca6',
  wood: '#c78154',
  bark: '#7d4c48',
  brick: '#cc5a47',
  plum: '#6d3a57',
  stone: '#d9cbbd',
  slate: '#6f8a9a',
  road: '#dccdc4',
  sky: '#7fc9c6',
};

export const SUN = new T.Vector3(-0.56, 0.6, 0.57).normalize();

// Noise that repeats, so it can be laid out like cloth: long strokes in red, blotches in green, a finer stroke in blue.
function brushes(n = 256) {
  const grid = (a, b, seed) => {
    const v = new Float32Array(a * b);
    for (let i = 0; i < v.length; i++) {
      const h = Math.imul(i + 1 + seed * 7919, 2654435761) ^ (i * 40503 + seed);
      v[i] = ((h ^ (h >>> 15)) >>> 0) / 4294967296;
    }
    return (x, y) => {
      x *= a;
      y *= b;
      const i = Math.floor(x),
        j = Math.floor(y),
        s = (t) => t * t * (3 - 2 * t),
        u = s(x - i),
        w = s(y - j),
        g = (p, q) => v[(((q % b) + b) % b) * a + (((p % a) + a) % a)];
      return mix(mix(g(i, j), g(i + 1, j), u), mix(g(i, j + 1), g(i + 1, j + 1), u), w);
    };
  };
  const a = grid(5, 48, 1),
    b = grid(11, 110, 2),
    c = grid(6, 6, 3),
    d = grid(13, 13, 4),
    e = grid(29, 29, 5),
    f = grid(9, 200, 6),
    g = grid(23, 64, 7);
  const out = new Uint8Array(n * n * 4);
  for (let y = 0, k = 0; y < n; y++)
    for (let x = 0; x < n; x++, k += 4) {
      const u = x / n,
        v = y / n;
      out[k] = 255 * (a(u, v) * 0.55 + b(u, v) * 0.45);
      out[k + 1] = 255 * (c(u, v) * 0.5 + d(u, v) * 0.32 + e(u, v) * 0.18);
      out[k + 2] = 255 * (f(u, v) * 0.6 + g(u, v) * 0.4);
      out[k + 3] = 255;
    }
  const t = new T.DataTexture(out, n, n, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// what every paint in the town shares: the brushes, the sun, two shadow pictures (near and far), the eye and the air
export const air = {
  tBrush: { value: null },
  uSun: { value: SUN },
  tNear: { value: null },
  tFar: { value: null },
  mNear: { value: new T.Matrix4() },
  mFar: { value: new T.Matrix4() },
  uTexel: { value: new T.Vector2(1 / 1024, 1 / 2048) },
  uEye: { value: new T.Vector3() },
  uTime: { value: 0 },
  uHaze: { value: 1 / 1300 },
  uFlip: { value: 0 }, // 1 while the lake looks up at it all
};
export const ready = () => (air.tBrush.value ??= brushes());

export const LIGHT = /* glsl */ `
uniform sampler2D tBrush, tNear, tFar;
uniform mat4 mNear, mFar;
uniform vec3 uSun, uEye;
uniform vec2 uTexel;
uniform float uTime, uHaze, uFlip;
vec4 stroke(vec3 p, vec3 n, float size) {
  vec3 w = abs(n);
  vec2 q = w.y > max(w.x, w.z) ? p.xz : w.x > w.z ? p.zy : p.xy;
  return texture2D(tBrush, q * size) - .5;
}
float seen(sampler2D t, vec3 q, float px, float bias) {
  vec2 f = fract(q.xy / px - .5), b = (floor(q.xy / px - .5) + .5) * px;
  vec4 d = vec4(texture2D(t, b).r, texture2D(t, b + vec2(px, 0.)).r, texture2D(t, b + vec2(0., px)).r, texture2D(t, b + px).r);
  d = step(vec4(q.z - bias), d);
  return mix(mix(d.x, d.y, f.x), mix(d.z, d.w, f.x), f.y);
}
// 0 where something stands between here and the sun. The edge is as ragged as the brush
float sunlit(vec3 p, vec3 n, vec4 b) {
  vec3 q = (mNear * vec4(p + n * .05, 1.)).xyz * .5 + .5;
  vec2 e = abs(q.xy - .5);
  if (max(e.x, e.y) < .49 && q.z < 1.) return smoothstep(.36, .6, seen(tNear, q + vec3(b.rb * 5. * uTexel.x, 0.), uTexel.x, .0012));
  q = (mFar * vec4(p + n * .3, 1.)).xyz * .5 + .5;
  e = abs(q.xy - .5);
  if (max(e.x, e.y) > .49) return 1.;
  return smoothstep(.36, .6, seen(tFar, q + vec3(b.rb * 1.6 * uTexel.y, 0.), uTexel.y, .0012));
}
// the same paint with navy and plum stirred in: warm colours go to wine, cool ones to deep water
vec3 shade(vec3 c) {
  float l = dot(c, vec3(.3, .59, .11));
  vec3 s = c * mix(vec3(.50, .47, .66), vec3(.42, .60, .74), smoothstep(-.12, .2, c.g - c.r)) + vec3(.015, .02, .06);
  return mix(vec3(dot(s, vec3(.3, .59, .11))), s, 1.18);
}
vec3 far(vec3 c, vec3 p) {
  float d = 1. - exp(-max(0., length(p - uEye) - 80.) * uHaze);
  return mix(c, vec3(.74, .90, .85), d * .8);
}
// soft: 0 for a flat board, 1 for something as round as a cloud. gloss: paint, or enamel
vec3 gouache(vec3 c, vec3 n, vec3 p, float soft, float gloss) {
  vec3 v = normalize(uEye - p);
  vec4 b = stroke(p, n, .13), s = stroke(p, n, .021);
  float l = dot(n, uSun) + b.r * mix(.1, .3, soft) , w = mix(.03, .42, soft);
  float day = smoothstep(-w * .55, w, l) * sunlit(p, n, b);
  c *= 1. + s.g * .1 + b.b * .035;
  vec3 low = shade(c);
  low = mix(low, low * 1.16 + vec3(.05, .05, .03), clamp(.5 - n.y * .5, 0., 1.) * .8);
  float rim = pow(1. - clamp(dot(n, v), 0., 1.), 2.4) * soft;
  low = mix(low, low * .6 + vec3(.26, .42, .42), rim * .7);
  vec3 q = mix(low, c * 1.02, day);
  q = mix(q, mix(low, c, .55), (1. - abs(day * 2. - 1.)) * .35 * soft);
  float shine = dot(n, normalize(v + uSun)) + b.r * .02;
  q = mix(q, vec3(1., .97, .9), smoothstep(.975, .985, shine) * gloss * day * .85);
  return q;
}
`;

const VERT = /* glsl */ `
attribute vec3 aM;
varying vec3 vC, vN, vP, vM, vO;
#include <common>
void main() {
  vec4 p = vec4(position, 1.);
  vec3 n = normal;
  vC = color;
  #ifdef USE_INSTANCING
  p = instanceMatrix * p;
  n = mat3(instanceMatrix) * (n / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
  #endif
  #ifdef USE_INSTANCING_COLOR
  vC *= instanceColor;
  #endif
  vec4 w = modelMatrix * p;
  vN = normalize(mat3(modelMatrix) * n);
  vP = w.xyz;
  vM = aM;
  vO = position;
  BEND
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;

// What a thing is made of is told by its third number: 1 clapboards, 2 shingles, 3 bricks, 4 grass, 5 striped cloth
const FRAG = /* glsl */ `
varying vec3 vC, vN, vP, vM, vO;
${LIGHT}
EXTRA
float line(float x, float w, float px) { // a painted line that thins out before it can shimmer
  float f = abs(fract(x - .5) - .5);
  return (1. - smoothstep(w, w + px, f)) * (1. - smoothstep(.12, .42, px));
}
void main() {
  if (uFlip > .5 && vP.y < 0.) discard;
  vec3 n = normalize(vN), c = vC;
  if (!gl_FrontFacing) n = -n;
  float kind = floor(vM.z + .5);
  if (kind == 1.) c *= 1. - .2 * line(vP.y * 3.4, .05, fwidth(vP.y * 3.4));
  if (kind == 2.) {
    float r = floor(vP.y * 2.6), x = (abs(n.x) > abs(n.z) ? vP.z : vP.x) * 1.7 + r * .5;
    c *= 1. - .2 * max(line(vP.y * 2.6, .06, fwidth(vP.y * 2.6)), line(x, .04, fwidth(x)));
  }
  if (kind == 3.) {
    float r = floor(vP.y * 5.), x = (abs(n.x) > abs(n.z) ? vP.z : vP.x) * 2. + r * .5;
    c = mix(c, vec3(.98, .86, .74), .45 * max(line(vP.y * 5., .07, fwidth(vP.y * 5.)), line(x, .05, fwidth(x))));
  }
  if (kind == 4.) {
    vec4 g = texture2D(tBrush, vP.xz * .012), f = texture2D(tBrush, vP.zx * vec2(.09, .05));
    c = mix(c, vec3(.86, .87, .55), smoothstep(.52, .6, g.g + (f.r - .5) * .14) * .42);
    c = mix(c, vec3(.42, .69, .54), smoothstep(.56, .64, texture2D(tBrush, vP.xz * .019 + .37).g + (f.b - .5) * .16) * .5);
  }
  COAT
  gl_FragColor = vec4(far(gouache(c, n, vP, vM.x, vM.y), vP), 1.);
}`;

// The paint for things with colours of their own (kit paint(): rough is how round it is, metal its gloss, glow its make).
// bend moves points in the world (flags, water weed), coat changes the colour, before the light falls on it.
export const gouache = ({ bend = '', coat = '', extra = '', uniforms = {}, side = T.FrontSide } = {}) =>
  new T.ShaderMaterial({
    vertexColors: true,
    uniforms: { ...air, ...uniforms },
    vertexShader: VERT.replace('BEND', bend).replace(
      'attribute vec3 aM;',
      `attribute vec3 aM;\nuniform float uTime;\n${extra}`,
    ),
    fragmentShader: FRAG.replace('COAT', coat).replace('EXTRA', extra),
    side,
  });
