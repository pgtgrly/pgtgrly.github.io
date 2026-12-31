/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything with a body: animals, letters, trees, the jeep. One program for all of them and one that only makes shadows. Each
// model is drawn once for all its copies, and every copy hangs on its own row of bones (rig.js).
import { SCENE, LIGHT } from './glsl.js';
import { STRIDE } from './sculpt.js';
import {
  HIDE,
  PATCHES,
  STRIPES,
  FUR,
  HARD,
  SCREEN,
  EARTH,
  GLOW,
  SCALES,
  LEAVES,
  BARK,
  ROSES,
} from './stuffs.js';

const PLACES = ['at', 'look', 'ink', 'hang', 'who', 'tint', 'stand'];
export const NUMBERS = 12; // for each copy: row, seed, glow, size - 1, colour and alpha, and where it stands on its own: x y z yaw

const vertex = (shadow) => `#version 300 es
${SCENE}
precision highp sampler2D;
uniform highp sampler2D bones;
uniform vec4 flip; // under water everything stands on its head: -1, twice the height of the water, how much it trembles
in vec3 at;
in vec4 look, ink, hang, who, tint, stand;
${
  shadow
    ? ''
    : `out vec3 P, N, R, S;
out vec4 C;
flat out vec4 W;
flat out float kind;
out vec2 T;`
}
void main() {
  int i = int(hang.x * 255.0 + 0.5) * 3, j = int(hang.y * 255.0 + 0.5) * 3, row = int(who.x + 0.5);
  mat3x4 a = mat3x4(texelFetch(bones, ivec2(i, row), 0), texelFetch(bones, ivec2(i + 1, row), 0), texelFetch(bones, ivec2(i + 2, row), 0));
  if (hang.z < 0.998) {
    mat3x4 b = mat3x4(texelFetch(bones, ivec2(j, row), 0), texelFetch(bones, ivec2(j + 1, row), 0), texelFetch(bones, ivec2(j + 2, row), 0));
    a = a * hang.z + b * (1.0 - hang.z);
  }
  vec3 p = vec4(at, 1.0) * a;
  // one of many that share a row of bones: it is somewhere else, and turned
  vec2 q2 = vec2(sin(stand.w), cos(stand.w));
  p *= 1.0 + who.w;
  p = vec3(p.x * q2.y + p.z * q2.x, p.y, p.z * q2.y - p.x * q2.x) + stand.xyz;
  // hair moves in the wind, more at its end: hang.w grows along it
  if (int(ink.w * 255.0 + 0.5) == ${FUR} && hang.w > 0.02) p += vec3(1.0, 0.25, 0.5) * hang.w * 0.05 * (sin(eye.w * 1.9 + at.x * 3.0 + at.y * 4.0) + 0.6 * sin(eye.w * 4.3 + at.y * 9.0 + at.z * 6.0));
${
  shadow
    ? `  vec4 q = vec4(p, 1.0);
  vec4 s = vec4(dot(dark0, q), dot(dark1, q), dot(dark2, q), dot(dark3, q));
  gl_Position = vec4(s.xyz * 2.0 - s.w, s.w);`
    : `  vec3 n = normalize(vec4(look.xyz, 0.0) * a);
  n = vec3(n.x * q2.y + n.z * q2.x, n.y, n.z * q2.y - n.x * q2.x);
  if (flip.x < 0.0) {
    p.y = flip.y - p.y;
    n.y = -n.y;
    float deep = flip.y * 0.5 - p.y;
    p.x += flip.z * (sin(p.y * 9.0 + eye.w * 2.1 + p.z) + 0.6 * sin(p.y * 23.0 - eye.w * 3.0)) * min(1.0, deep * 2.0);
  }
  P = p;
  N = n;
  R = at;
  S = look.xyz;
  C = vec4(ink.rgb * tint.rgb, look.w);
  kind = ink.w * 255.0;
  W = who;
  T = vec2(hang.w, tint.w);
  gl_Position = seen(p);`
}
}`;

const FRAGMENT = `#version 300 es
${SCENE}
${LIGHT}
uniform vec4 flip;
uniform vec4 wet; // the colour of the water that a mirrored thing is seen in
in vec3 P, N, R, S;
in vec4 C;
flat in vec4 W; // row, a number of its own, how much it glows
flat in float kind;
in vec2 T;
out vec4 o;

// a dent of depth h, without a map of directions
vec3 dented(vec3 n, float h) {
  vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, n), b = cross(n, dx);
  float d = dot(dx, a);
  // a dent that is smaller than a dot or two only flickers
  float fine = min(1.0, 0.0075 / (length(dx) + length(dy)));
  return normalize(abs(d) * n - sign(d) * fine * (dFdx(h) * a + dFdy(h) * b));
}
// the grain laid on from the side and from the front, whichever the place looks at
vec2 shift = vec2(0.0);
vec4 wrap(vec2 k) {
  float s = smoothstep(0.35, 0.75, abs(S.x));
  vec2 u = R.zy * k + shift, v = R.xy * k + shift;
  if (abs(S.y) > 0.75) v = R.xz * k + shift;
  return s > 0.99 ? texture(grain, u) : s < 0.01 ? texture(grain, v) : mix(texture(grain, v), texture(grain, u), s);
}
void main() {
  if (flip.x < 0.0 && P.y > flip.y * 0.5) discard;
  vec3 n = normalize(N), v = normalize(eye.xyz - P), ink = C.rgb * C.rgb;
  if (!gl_FrontFacing) n = -n;
  body = n;
  int k = int(kind + 0.5);
  float gloss = 0.0, wool = 1.0, near = length(eye.xyz - P);
  vec3 own = vec3(0.0);
  if (k == ${HIDE}) {
    vec4 a = wrap(vec2(0.5, 0.36));
    float w = smoothstep(0.0, 0.2, a.g);
    if (near < 14.0) {
      // close by there are folds round legs and trunk, a net between them, and it is all quite soft
      shift = (a.ra - 0.5) * 0.02;
      vec4 b = wrap(vec2(1.7, 1.3) + 0.01);
      float close = 1.0 - near / 14.0, slim = max(smoothstep(1.5, 1.0, R.y), smoothstep(1.55, 1.95, R.z));
      float fold = 0.5 + 0.5 * sin(R.y * 74.0 + a.r * 9.0 + 2.0 * sin(R.x * 9.0 + R.z * 7.0));
      w = mix(w, mix(w, 1.0, 0.45) * mix(1.0, smoothstep(-0.05, 0.22, b.g), 0.6), close);
      w *= 1.0 - 0.5 * slim * close * smoothstep(0.55, 1.0, fold) * smoothstep(0.3, 0.6, b.r);
      n = dented(n, w * 0.012 + b.r * 0.016);
    }
    ink *= 0.5 + 0.5 * w + 0.5 * (a.r - 0.5);
    // the red dust of the place lies on their backs
    ink = mix(ink, vec3(0.42, 0.13, 0.055), 0.4 * smoothstep(0.2, 0.9, S.y) * (0.5 + a.r));
  } else if (k == ${PATCHES}) {
    vec4 a = wrap(vec2(0.35));
    float m = smoothstep(0.075, 0.15, a.g + (a.a - 0.5) * 0.03);
    m *= smoothstep(0.7, 1.15, R.y) * C.w;
    vec3 brown = mix(vec3(0.24, 0.075, 0.018), vec3(0.4, 0.15, 0.04), a.r) * mix(1.3, 0.75, smoothstep(0.1, 0.5, a.g));
    ink = mix(ink, brown, m);
    if (near < 9.0) n = dented(n, a.b * 0.006);
  } else if (k == ${ROSES}) {
    // rings with a hole in them, small and full on the legs and the head
    vec4 a = wrap(vec2(1.15, 1.35)), b = wrap(vec2(2.6, 2.6) + 0.02);
    float limbs = smoothstep(0.72, 0.6, R.y) + smoothstep(0.86, 0.98, R.z);
    float ring = smoothstep(0.05, 0.1, a.g) * (1.0 - smoothstep(0.2, 0.27, a.g)) * smoothstep(0.3, 0.42, b.r + 0.1);
    float dot1 = smoothstep(0.11, 0.17, b.g);
    float m = mix(ring, dot1, clamp(limbs, 0.0, 1.0)) * smoothstep(0.58, 0.68, C.w + 0.2);
    ink = mix(ink, ink * vec3(0.72, 0.5, 0.36), smoothstep(0.16, 0.24, a.g) * (1.0 - clamp(limbs, 0.0, 1.0)));
    ink = mix(ink, vec3(0.018, 0.01, 0.008), m * 0.94);
    if (near < 9.0) n = dented(n, b.b * 0.005);
    wool = 1.4;
  } else if (k == ${STRIPES}) {
    float y = R.y, z = R.z, x = z * 21.0 + sin(y * 5.0) * 1.2;
    float legs = y * 46.0, rump = (y * 0.8 + z * 0.75) * 27.0;
    float s = y < 0.78 ? legs : z < -0.42 ? rump : x;
    float m = smoothstep(-0.25, 0.2, sin(s + 1.3 * sin(y * 9.0 + z * 4.0)));
    ink = mix(ink * 0.03 + 0.008, ink, m);
  } else if (k == ${FUR}) {
    vec4 a = wrap(vec2(1.1, 1.1));
    float hair = a.b;
    if (near < 9.0) hair = mix(mix(a.b, wrap(vec2(7.3, 3.4) + 0.02).b, 0.7), a.b, near / 9.0);
    ink *= 0.72 + 0.56 * hair;
    if (near < 8.0) n = dented(n, hair * 0.007);
    wool = 1.5;
  } else if (k == ${HARD}) {
    gloss = 0.55;
    wool = 0.7;
  } else if (k == ${SCREEN}) {
    // the glass, and two bars of light in it. W.y says how far the lids are shut
    gloss = 0.35;
    wool = 0.3;
  } else if (k == ${EARTH}) {
    vec4 a = wrap(vec2(0.21, 0.13)), b = wrap(vec2(0.83, 0.55));
    float h = a.r * 0.6 + b.r * 0.22 + smoothstep(0.0, 0.1, b.g) * 0.1;
    n = dented(n, h * 0.2);
    ink *= 0.4 + 1.1 * a.r * (0.45 + 0.7 * b.r);
    ink = mix(ink, ink * vec3(0.55, 0.45, 0.5), smoothstep(0.62, 0.8, b.a) * 0.6);
    wool = 1.3;
  } else if (k == ${GLOW}) {
    own = ink * W.z * 3.0;
    ink *= 0.5;
  } else if (k == ${SCALES}) {
    vec4 a = wrap(vec2(1.5, 1.5));
    n = dented(n, smoothstep(0.0, 0.3, a.g) * 0.03);
    ink *= 0.35 + 1.1 * smoothstep(0.02, 0.4, a.g);
    gloss = 0.22;
  } else if (k == ${LEAVES}) {
    vec4 a = wrap(vec2(0.9, 0.9));
    ink *= 0.4 + 1.2 * a.r;
    n = normalize(n + (a.rga - 0.5) * 0.9);
    wool = 1.8;
  } else if (k == ${BARK}) {
    vec4 a = wrap(vec2(1.2, 0.3));
    n = dented(n, a.b * 0.05);
    ink *= 0.5 + 0.9 * a.b;
  }
  vec3 c = onto(ink, P, n, v, C.w, T.x * mix(1.0, 0.12, smoothstep(5.0, 22.0, near)), gloss, wool) + own;
  vec4 air = between(P, gl_FragCoord.xy);
  c = mix(c, air.rgb, air.a);
  if (flip.x < 0.0) {
    float deep = clamp((flip.y * 0.5 - P.y) * 0.16, 0.0, 1.0);
    c = mix(c, wet.rgb, wet.w + (1.0 - wet.w) * deep);
  }
  o = vec4(finish(c, gl_FragCoord.xy), T.y);
}`;

export function solids(glass, bones) {
  const { gl } = glass;
  const paint = glass.program(FRAGMENT, vertex(false), PLACES),
    shade = glass.program('#version 300 es\nprecision mediump float;\nvoid main() {}', vertex(true), PLACES);
  const models = [],
    room = 1900,
    numbers = new Float32Array(room * NUMBERS),
    copies = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, copies);
  gl.bufferData(gl.ARRAY_BUFFER, numbers.byteLength, gl.DYNAMIC_DRAW);
  let n = 0;

  function layout(vao, vb, ib) {
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    [
      [3, gl.FLOAT, false, 0],
      [4, gl.BYTE, true, 12],
      [4, gl.UNSIGNED_BYTE, true, 16],
      [4, gl.UNSIGNED_BYTE, true, 20],
    ].forEach(([size, type, one, at], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, type, one, STRIDE, at);
    });
    for (const i of [4, 5, 6]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bindVertexArray(null);
  }
  function each(what, make) {
    for (const m of models) {
      const list = m.puts;
      if (!list.length) continue;
      // those that are wanted for this pass lie next to each other
      let i = 0;
      while (i < list.length) {
        while (i < list.length && !what(list[i])) i++;
        const from = i;
        let count = 0;
        while (i < list.length && what(list[i])) count += list[i++].n;
        if (count) make(m, list[from].at, count);
      }
    }
  }
  function run(m, first, count) {
    gl.bindVertexArray(m.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, copies);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, NUMBERS * 4, first * NUMBERS * 4);
    gl.vertexAttribPointer(5, 4, gl.FLOAT, false, NUMBERS * 4, first * NUMBERS * 4 + 16);
    gl.vertexAttribPointer(6, 4, gl.FLOAT, false, NUMBERS * 4, first * NUMBERS * 4 + 32);
    gl.drawElementsInstanced(gl.TRIANGLES, m.count, m.type, 0, count);
  }
  const NONE = [1, 0, 0, 0];

  return {
    // a mesh from sculpt.js onto the card
    model(mesh) {
      const m = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), puts: [] };
      m.count = mesh.index.length;
      m.type = mesh.index.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
      layout(m.vao, m.vb, m.ib);
      models.push(m);
      return m;
    },
    drop(m) {
      const i = models.indexOf(m);
      if (i < 0) return;
      models.splice(i, 1);
      gl.deleteVertexArray(m.vao);
      gl.deleteBuffer(m.vb);
      gl.deleteBuffer(m.ib);
    },
    begin() {
      n = 0;
      for (const m of models) m.puts.length = 0;
    },
    // one copy on row `row`. `shades`: throws a shadow. `seen`: is drawn. `mirror`: also in the water
    put(m, row, { tint, seed = 0, glow = 0, alpha = 1, shades = true, seen = true, mirror = false } = {}) {
      if (!m) return;
      m.puts.push({ row, tint, seed, glow, alpha, shades, seen, mirror, at: 0, n: 1 });
    },
    // `n` copies at once, their numbers already in a row
    crowd(m, data, n, { shades = true, seen = true, mirror = false } = {}) {
      if (m && n) m.puts.push({ data, n, shades, seen, mirror, at: 0 });
    },
    // everything that was put goes over at once
    send() {
      for (const m of models)
        for (const p of m.puts) {
          if (n + p.n > room) break;
          const k = n * NUMBERS,
            t = p.tint;
          p.at = n;
          n += p.n;
          if (p.data) {
            numbers.set(p.n * NUMBERS < p.data.length ? p.data.subarray(0, p.n * NUMBERS) : p.data, k);
            continue;
          }
          numbers[k] = p.row;
          numbers[k + 1] = p.seed;
          numbers[k + 2] = p.glow;
          numbers[k + 3] = 0;
          numbers[k + 4] = t ? t[0] : 1;
          numbers[k + 5] = t ? t[1] : 1;
          numbers[k + 6] = t ? t[2] : 1;
          numbers[k + 7] = p.alpha;
          numbers.fill(0, k + 8, k + 12);
        }
      gl.bindBuffer(gl.ARRAY_BUFFER, copies);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, numbers, 0, n * NUMBERS);
    },
    shadows() {
      glass.use(shade, { bones, flip: NONE });
      each((p) => p.shades, run);
      gl.bindVertexArray(null);
    },
    draw(dark) {
      glass.use(paint, { bones, dark, flip: NONE, wet: NONE });
      each((p) => p.seen, run);
      gl.bindVertexArray(null);
    },
    mirror(dark, height, ink) {
      glass.use(paint, { bones, dark, flip: [-1, height * 2, 0.02, 0], wet: ink });
      gl.frontFace(gl.CW);
      each((p) => p.mirror, run);
      gl.frontFace(gl.CCW);
      gl.bindVertexArray(null);
    },
  };
}
