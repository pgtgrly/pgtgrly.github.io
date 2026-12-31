/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything with a body, in one program: letters, trees, gates, the cable car, the two of them. Every piece is drawn once for
// all its copies. The same program, asked for `flat`, lays all of it down on the snow away from the sun: those are the
// shadows, and they are as long as the sun is low.
import { SCENE, SLOPE, LIT, AIR, NOISE, give } from './glsl.js';
import { STRIDE, SNOW, FIR, GLOSS, SCREEN, GLOW, CLOTH } from './sculpt.js';

const PLACES = ['at', 'look', 'ink', 'piece', 'row0', 'row1', 'row2', 'tint', 'more'];
export const NUMBERS = 20; // for each copy: three rows, colour and how much it glows, four of its own

const vertex = (flat) => `#version 300 es
${SCENE}
${SLOPE}
uniform vec4 face; // the front of the ridge: where it begins (z, y), how steep, and where it ends
in vec3 at;
in vec4 look, ink, piece, row0, row1, row2, tint, more;
${flat ? 'out vec2 Q;' : 'out vec3 P, N, O; out vec4 C, T; flat out vec4 W;'}
vec3 roll3(float n) { return fract(sin(vec3(n, n + 1.7, n + 3.1) * vec3(12.9898, 78.233, 37.719)) * 43758.5453); }
vec3 spin(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }
void main() {
  vec3 p = at, n = look.xyz;
  vec3 h = vec3(0.5);
  float loose = more.x, gone = more.y;
  if (loose > 0.0) {
    // cracked: every block sits a little otherwise, and there are gaps
    h = roll3(piece.w + more.z * 17.0);
    p = piece.xyz + (p - piece.xyz) * (1.0 - 0.05 * loose) + (h - 0.5) * vec3(0.03, 0.035, 0.09) * loose;
  }
  vec3 w = vec3(dot(row0, vec4(p, 1.0)), dot(row1, vec4(p, 1.0)), dot(row2, vec4(p, 1.0)));
  n = normalize(vec3(dot(row0.xyz, n), dot(row1.xyz, n), dot(row2.xyz, n)));
  if (gone > 0.0) {
    // each block falls when its time has come, rolls down the front of the ridge and wears away
    vec4 c4 = vec4(piece.xyz, 1.0);
    vec3 c = vec3(dot(row0, c4), dot(row1, c4), dot(row2, c4)), r = w - c;
    float t = max(0.0, gone - piece.y * 0.55 - h.x * 0.5);
    float a = t * (0.5 + 2.4 * h.y), k = 1.0 - smoothstep(1.5, 3.2, t);
    vec3 e = normalize(h - vec3(0.2, 0.5, 0.45));
    r = spin(r, e, a) * k;
    n = spin(n, e, a);
    c.z += t * 9.0 + t * t * (9.0 + 14.0 * h.z);
    c.x += (h.x - 0.5) * 16.0 * t;
    float fall = c.y - 21.0 * t * t, floor1 = max(face.w, face.y - (c.z - face.x) * face.z);
    c.y = max(fall, min(c.y, floor1 + 3.0 * abs(sin(t * 5.0 + h.y * 6.0)) * (1.0 - k * 0.5)));
    w = c + r;
  }
${
  flat
    ? `  float up = max(0.0, w.y - slope(w.xz));
  vec2 q = w.xz - sun.xz * (up / sun.y);
  Q = q;
  gl_Position = seen(vec3(q.x, slope(q) + 0.01, q.y));`
    : `  P = w;
  N = n;
  O = at;
  C = ink;
  T = vec4(tint.rgb, look.w);
  W = vec4(tint.w, piece.w + more.z * 17.0, loose, more.w);
  gl_Position = seen(w);`
}
}`;

const SHADOW = `#version 300 es
${SCENE}
${LIT}
uniform vec3 dark;
in vec2 Q;
out vec4 o;
void main() {
  vec3 p = vec3(Q.x, 0.0, Q.y);
  float l = length(p - eye.xyz);
  float k = lit(p) * (1.0 - smoothstep(60.0, 190.0, l) * 0.35) * smoothstep(1.0, 5.0, l);
  o = vec4(mix(vec3(1.0), dark, k), 1.0);
}`;

const fragment = (fine) => `#version 300 es
${SCENE}
${LIT}
${NOISE}
${AIR}
${give(fine)}
uniform sampler2D grain;
in vec3 P, N, O;
in vec4 C, T;
flat in vec4 W; // how much it glows, the number of the block, how loose, how many metres one is
out vec4 o;
void main() {
  vec3 n = normalize(N), to = eye.xyz - P;
  float far = length(to);
  vec3 v = to / far, own = C.rgb * C.rgb * T.rgb;
  int k = int(C.a * 255.0 + 0.5);
  float day = lit(P), s = dot(n, sun.xyz), thin = max(0.0, T.a), wrap = 0.0, gloss = 0.0, out1 = 0.0;
  float back = max(0.0, dot(-v, sun.xyz)); // looking into the sun
  vec3 through1 = vec3(0.0);
  float rim = pow(1.0 - max(0.0, dot(n, v)), 3.0) * smoothstep(-0.55, 0.35, s);
  if (k == ${SNOW} || (k == ${FIR} && C.g > 0.6)) {
    vec2 q = abs(n.y) > 0.7 ? O.xz : abs(n.x) > 0.7 ? O.zy : O.xy;
    vec4 g = texture(grain, q * W.w * 0.09), g2 = texture(grain, q * W.w * 0.41 + 0.3);
    n = normalize(n + vec3((g.rg - 0.5) * 0.5 + (g2.rg - 0.5) * 0.35, 0.0));
    s = dot(n, sun.xyz);
    own *= 0.86 + 0.28 * g.b;
    if (W.z > 0.0) own *= 0.86 + 0.2 * hash1(vec2(W.y, 3.0));
    wrap = 0.25;
    // the sun shines into snow and comes out again bluer, and where it is thin it comes right through
    through1 = glow.rgb * (thin * thin * vec3(1.0, 0.86, 0.72) * 0.95 + thin * vec3(0.05, 0.16, 0.22)) * (0.35 + 0.65 * back);
    rim *= 1.25;
  } else if (k == ${GLOSS}) gloss = 0.6;
  else if (k == ${SCREEN}) gloss = 0.9;
  else if (k == ${CLOTH}) through1 = own * glow.rgb * 0.55 * max(0.0, -s + 0.25);
  float d = max(0.0, (s + wrap) / (1.0 + wrap));
  // the sky from above, and the snow all round from below
  vec3 soft = shade.rgb * (0.78 + 0.22 * n.y) + (shade.rgb * 0.35 + glow.rgb * 0.16 * day) * shade.w * (0.6 - 0.4 * n.y);
  vec3 c = own * (soft + glow.rgb * d * day) + through1 * day + glow.rgb * rim * day * 0.8 * (0.35 + own);
  if (gloss > 0.0) {
    vec3 r = reflect(-v, n);
    float f = 0.04 + 0.5 * pow(1.0 - max(0.0, dot(n, v)), 4.0);
    vec3 m = r.y > 0.0 ? mix(low.rgb, top.rgb, smoothstep(0.0, 0.7, r.y)) : shade.rgb * 0.9;
    c += m * f * gloss + glow.rgb * pow(max(0.0, dot(r, sun.xyz)), 60.0) * gloss * 1.6 * day;
    // a window with the bright snow in it
    c += vec3(0.55) * gloss * shade.rgb * smoothstep(0.86, 0.9, dot(n, normalize(vec3(-0.5, 0.6, 0.62)))) * 0.7;
  }
  if (k == ${GLOW}) c = own * W.x;
  o = give(through(c, P, gl_FragCoord.xy, 1.0), 1.0);
}`;

export function solids(glass, { most, fine }) {
  const { gl } = glass;
  const paint = glass.program(fragment(fine), vertex(false), PLACES),
    shadow = glass.program(SHADOW, vertex(true), PLACES);
  const models = {},
    numbers = new Float32Array(most * NUMBERS),
    copies = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, copies);
  gl.bufferData(gl.ARRAY_BUFFER, numbers.byteLength, gl.DYNAMIC_DRAW);
  let used = 0;

  function run(m, first, n) {
    gl.bindVertexArray(m.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, copies);
    for (let i = 0; i < 5; i++)
      gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, NUMBERS * 4, (first * NUMBERS + i * 4) * 4);
    gl.drawElementsInstanced(gl.TRIANGLES, m.count, m.type, 0, n);
  }
  function each(which) {
    for (const name in models) {
      const m = models[name],
        l = m.list;
      let i = 0;
      while (i < l.length) {
        while (i < l.length && !which(l[i])) i++;
        const from = i;
        while (i < l.length && which(l[i])) i++;
        if (i > from) run(m, l[from].at, i - from);
      }
    }
    gl.bindVertexArray(null);
  }
  const me = {
    // a mesh from sculpt.js. The same name again: another shape for it
    model(name, mesh) {
      let m = models[name];
      if (!m) {
        m = models[name] = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), list: [] };
        gl.bindVertexArray(m.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
        [
          [3, gl.FLOAT, false, 0],
          [4, gl.BYTE, true, 12],
          [4, gl.UNSIGNED_BYTE, true, 16],
          [4, gl.FLOAT, false, 20],
        ].forEach(([size, type, one, at], i) => {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, size, type, one, STRIDE, at);
        });
        for (let i = 4; i < 9; i++) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribDivisor(i, 1);
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      } else gl.bindVertexArray(m.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.STATIC_DRAW);
      m.count = mesh.index.length;
      m.type = mesh.index.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
      gl.bindVertexArray(null);
    },
    has: (name) => name in models,
    begin() {
      used = 0;
      for (const name in models) models[name].list.length = 0;
    },
    // one copy. rows: from place(). glow: how bright what glows is. more: loose, gone, a number of its own
    put(name, rows, { tint = [1, 1, 1], glow = 1, loose = 0, gone = 0, seed = 0, metre = 1, shade = true, seen = true } = {}) {
      const m = models[name];
      if (m) m.list.push({ rows, tint, glow, loose, gone, seed, metre, shade, seen, at: 0 });
    },
    send() {
      for (const name in models)
        for (const p of models[name].list) {
          if (used >= most) break;
          const k = used * NUMBERS;
          p.at = used++;
          for (let i = 0; i < 12; i++) numbers[k + i] = p.rows[i];
          numbers[k + 12] = p.tint[0];
          numbers[k + 13] = p.tint[1];
          numbers[k + 14] = p.tint[2];
          numbers[k + 15] = p.glow;
          numbers[k + 16] = p.loose;
          numbers[k + 17] = p.gone;
          numbers[k + 18] = p.seed;
          numbers[k + 19] = p.metre;
        }
      gl.bindBuffer(gl.ARRAY_BUFFER, copies);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, numbers, 0, used * NUMBERS);
    },
    draw(face) {
      glass.use(paint, { face });
      each((p) => p.seen);
    },
    // on the snow, each place once however many things stand in front of the sun there
    shadows(face, dark) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      glass.use(shadow, { face, dark });
      each((p) => p.shade);
      gl.disable(gl.STENCIL_TEST);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
    },
  };
  return me;
}
