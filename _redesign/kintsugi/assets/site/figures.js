/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, thrown and glazed like the plate and nearly as tall: he orange, his dog ivory and sea green.
// With them what else stands in the room: the bench, and the lamp, a globe of thin porcelain on a cord.
import { FRAG, VERT, TURN, AROUND, out } from './glsl.js';
import { SHADOW } from './porcelain.js';
import { shapes } from './shapes.js';

// what a thing is made of
const ORANGE = 0,
  IVORY = 1,
  GREEN = 2,
  GLASS = 3,
  EYE = 4,
  WIRE = 5,
  WOOD = 6,
  LAMP = 7,
  DARK = 8,
  CREAM = 9,
  BLUE = 10;
// what it hangs on
export const JOINTS = ['botch', 'head', 'eyeL', 'eyeR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'fetch', 'nose', 'lookL', 'lookR', 'ear', 'tail', 'legA', 'legB', 'jaw', 'bench', 'wheel', 'lamp', 'cord']; // prettier-ignore
const J = Object.fromEntries(JOINTS.map((n, i) => [n, i]));

function build(fine) {
  const s = shapes(),
    f = fine ? 20 : 10,
    g = fine ? 12 : 7;
  // Botch. His feet are at 0, he looks along z
  for (const x of [-1, 1]) {
    s.pipe([[13 * x, 30, 0], [14 * x, 9, 1]], 8, DARK, J.botch, { round: g });
    s.egg([15 * x, 6, 6], [13, 7, 17], ORANGE, J.botch, { square: 0.8, fine: g });
  }
  s.egg([0, 47, 0], [28, 29, 23], ORANGE, J.botch, { square: 0.76, fine: f });
  s.ring([0, 74, 0], 13, 4, DARK, J.botch);
  s.egg([0, 30, 0], [44, 37, 38], ORANGE, J.head, { square: 0.7, fine: f });
  s.egg([0, 30, 15], [36, 28, 25.4], GLASS, J.head, { square: 0.68, fine: f });
  for (const x of [-1, 1]) {
    s.egg([45 * x, 30, -1], [6, 12, 12], CREAM, J.head, { square: 0.7, fine: g });
    s.egg([0, 0, 0], [6, 11.5, 2.6], EYE, x < 0 ? J.eyeL : J.eyeR, { square: 0.8, fine: g });
  }
  s.pipe([[9, 64, 0], [10, 78, 0], [15, 86, 0], [23, 91, 0], [30, 90, 0]], 2.1, WIRE, J.head, { round: 7 });
  s.egg([32, 89, 0], [6.4, 6.4, 6.4], CREAM, J.head, { fine: g });
  for (const n of ['L', 'R']) {
    s.pipe([[0, 0, 0], [0, 1, 0]], 5, DARK, J['arm' + n], { round: g, ends: false });
    s.egg([0, 0, 0], [7.5, 7.5 / 30, 7.5], ORANGE, J['arm' + n], { fine: g });
    s.pipe([[0, 0, 0], [0, 1, 0]], 5.4, DARK, J['fore' + n], { round: g, ends: false });
    s.egg([0, 0, 0], [12, 13, 10], ORANGE, J['hand' + n], { square: 0.8, fine: g });
    s.egg([9 * (n === 'L' ? 1 : -1), 1, 4], [5, 8, 5], ORANGE, J['hand' + n], { fine: g });
  }
  // Fetch. Four feet at 0, looks along z as well
  s.egg([0, 48, -12], [23, 22, 38], IVORY, J.fetch, { square: 0.8, fine: f });
  for (const [x, z, j] of [[-13, 14, J.legA], [13, 14, J.legB], [-13, -36, J.legB], [13, -36, J.legA]]) {
    s.pipe([[x, 40, z], [x, 24, z + 2], [x, 9, z]], 7.4, IVORY, j, { round: g });
    s.egg([x, 6, z + 4], [9.5, 6.5, 12], GREEN, j, { square: 0.85, fine: g });
  } // prettier-ignore
  s.pipe([[0, 56, 12], [0, 70, 22]], 14, IVORY, J.fetch, { round: f });
  s.ring([0, 68, 21], 15.5, 4, ORANGE, J.fetch, 0.5);
  s.egg([0, 14, 12], [30, 25, 27], IVORY, J.nose, { square: 0.74, fine: f });
  s.egg([0, 19, 24], [23, 16, 17], GLASS, J.nose, { square: 0.7, fine: f });
  s.egg([0, 0, 36], [13, 9.5, 17], IVORY, J.nose, { square: 0.85, fine: f });
  s.egg([0, 6, 51], [5.4, 4.2, 4], DARK, J.nose, { fine: g });
  s.egg([0, 0, 12], [10, 4, 15], IVORY, J.jaw, { square: 0.85, fine: g });
  for (const x of [-1, 1]) s.egg([0, 0, 0], [4.4, 7.6, 2.2], EYE, x < 0 ? J.lookL : J.lookR, { square: 0.85, fine: g });
  s.egg([0, -20, 0], [6, 25, 12], GREEN, J.ear, { square: 0.9, fine: g });
  s.egg([23, 41, 8], [6, 17, 10], GREEN, J.nose, { square: 0.9, fine: g, tilt: -0.35 });
  s.pipe([[0, 0, 0], [0, 10, -9], [0, 14, -20], [0, 24, -22], [0, 30, -32], [0, 42, -33]], 2.6, WIRE, J.tail, { round: 7 });
  s.egg([0, 44, -33], [5, 5, 5], ORANGE, J.tail, { fine: g });
  // the bench
  s.box([-820, -26, -620], [820, 0, 0], WOOD, J.bench);
  s.box([-780, -62, -600], [780, -26, -26], WOOD, J.bench);
  for (const x of [-520, 520]) s.box([x - 30, -400, -80], [x + 30, -62, -30], WOOD, J.bench);
  // the bowl of cobalt, and the brush in it: the plate was painted while the page was loading
  const bowl = (t) => 7 + 11 * Math.sqrt(t),
    b = fine ? 32 : 16;
  s.pipe(Array.from({ length: 9 }, (_, i) => [-71, 17 * (i / 8) ** 1.6, -20]), (t) => bowl(t ** 1.6), IVORY, J.bench, { round: b, ends: false });
  for (const y of [7, 9.5]) s.ring([-71, y, -20], bowl(y / 17) + 0.1, 0.5, BLUE, J.bench);
  s.ring([-71, 17, -20], 17.8, 0.8, CREAM, J.bench);
  s.egg([-71, 16, -20], [17, 0.7, 17], BLUE, J.bench, { fine: g });
  s.pipe([[-70, 14, -18], [-98, 76, -26]], 1.9, WIRE, J.bench, { round: 7 });
  // the wheel that a plate is painted and mended on
  s.pipe([[0, 0, 0], [0, 3, 0], [0, 16, 0], [0, 18, 0]], (t) => (t < 0.05 ? 60 : t > 0.95 ? 82 : 85), DARK, J.wheel, { round: fine ? 72 : 36, ends: false });
  // the lamp
  s.egg([0, 0, 0], [30, 28, 30], LAMP, J.lamp, { square: 0.96, fine: f });
  s.pipe([[0, 26, 0], [0, 36, 0]], 9, WIRE, J.lamp, { round: g });
  s.pipe([[0, 0, 0], [0, 1, 0]], 1.5, DARK, J.cord, { round: 6, ends: false });
  return { data: s.data, index: s.index };
} // prettier-ignore

const VERTEX = (fine) => `${VERT}
${TURN}
${fine ? '' : AROUND}
in vec4 at, more;
uniform sampler2D joints;
out vec3 p;
out vec3 n;
out vec4 rest;
${fine ? '' : 'out vec3 soft1;'}
void main() {
  int i = int(more.w + 0.5);
  vec4 a = texelFetch(joints, ivec2(0, i), 0), b = texelFetch(joints, ivec2(1, i), 0), c = texelFetch(joints, ivec2(2, i), 0);
  vec3 q = at.xyz;
  q *= c.xyz;
  p = turned(a, q * b.w) + b.xyz;
  n = turned(a, more.xyz / c.xyz);
  rest = at;
  ${fine ? '' : 'soft1 = room(p, normalize(n), 7.0);'}
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec4 rest;
${fine ? '' : 'in vec3 soft1;'}
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float gleam;
${AROUND}
${out(fine)}
${fine ? SHADOW : 'float shaded(vec3 p) { return 1.0; }'}
void main() {
  vec3 to = p - eye, d = normalize(to), N = normalize(n);
  float of = floor(rest.w + 0.5);
  vec2 t = texture(tile, rest.xy * 0.011 + rest.z * 0.013).rg - 0.5;
  vec3 body = vec3(0.86, 0.84, 0.78);
  float gloss = 1.0, base = 0.045, metal1 = 0.0;
  vec3 own = vec3(0.0);
  if (of < 0.5) {
    // persimmon: rust where the glaze ran thin over an edge
    body = mix(vec3(0.86, 0.23, 0.035), vec3(0.4, 0.07, 0.015), smoothstep(0.02, 0.22, t.x + t.y * 0.4));
  } else if (of < 1.5) body = mix(vec3(0.88, 0.85, 0.77), vec3(0.72, 0.66, 0.54), smoothstep(0.05, 0.3, t.y));
  else if (of < 2.5) body = mix(vec3(0.03, 0.3, 0.29), vec3(0.01, 0.13, 0.15), smoothstep(-0.05, 0.2, t.x));
  else if (of < 3.5) body = vec3(0.006, 0.008, 0.012);
  else if (of < 4.5) { body = vec3(0.5, 0.6, 0.6); own = vec3(0.72, 1.0, 0.95) * 1.7; }
  else if (of < 5.5) { body = vec3(1.0, 0.68, 0.3); metal1 = 1.0; }
  else if (of < 6.5) {
    float ring = texture(tile, vec2(rest.x * 0.0009, rest.y * 0.012 + rest.z * 0.009)).g;
    body = mix(vec3(0.2, 0.075, 0.03), vec3(0.42, 0.19, 0.08), smoothstep(0.3, 0.72, ring));
    gloss = 0.5;
    N = normalize(N + vec3(0.0, (ring - 0.5) * 0.2, 0.0));
  } else if (of < 7.5) {
    // thin porcelain round a flame: hills in cobalt that the light shines through
    float rim1 = pow(max(0.0, dot(N, -d)), 0.6);
    float hill = smoothstep(0.02, -0.02, rest.y / 28.0 + 0.32 - 0.2 * sin(atan(rest.x, rest.z) * 3.0 + 1.0) - 0.7 * t.x);
    own = lampCol * glare * (0.16 + 0.5 * rim1) * mix(vec3(1.0), vec3(0.12, 0.2, 0.55), hill * 0.85) * 0.5;
    body = vec3(0.4);
  } else if (of < 8.5) body = vec3(0.035, 0.03, 0.032);
  else if (of < 9.5) body = vec3(0.8, 0.7, 0.5);
  else body = vec3(0.012, 0.03, 0.3);
  N.xy += t * 0.03 * gloss;
  N = normalize(N);
  vec3 l = lamp - p;
  float ll = length(l), k = 90000.0 / (ll * ll);
  l /= ll;
  float s = ${fine ? 'shaded(p + N * 2.0)' : '1.0'}, nl = max(0.0, dot(N, l));
  vec3 day = sky(0.35);
  vec3 light = lampCol * k * nl * s + day * 0.36 * smoothstep(-0.35, 1.0, dot(N, vec3(0.0, 0.2, 0.98))) + ${fine ? 'room(p, N, 7.0)' : 'soft1'} * 1.1 + bounce * (0.6 - 0.4 * N.y);
  // the gold lights their faces from below when nothing else does
  light += gleam * vec3(1.0, 0.56, 0.2) * (0.62 - 0.38 * N.y) * smoothstep(0.7, -0.9, N.z);
  vec3 m = reflect(d, N);
  float f = gloss * (base + (1.0 - base) * pow5(1.0 - clamp(dot(N, -d), 0.0, 1.0)));
  vec3 mirrored = room(p, m, mix(3.0, 0.8, gloss)) + lampSeen(p, m, 0.014) * mix(0.3, 1.0, s) * gloss;
  vec3 c = mix(body * light * (1.0 - f) + mirrored * f, body * (mirrored * 1.2 + light * 0.25), metal1) + own;
  o = give(c, 1.0);
}`;
const ONLY = `${FRAG}
out vec4 o;
void main() { o = vec4(1.0); }`;

export function figures(kit, { fine }) {
  const { gl } = kit,
    { data, index } = build(fine),
    look = kit.program(FRAGMENT(fine), VERTEX(fine), ['at', 'more']),
    only = fine ? kit.program(ONLY, VERTEX(fine), ['at', 'more']) : null;
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
  }
  gl.bindVertexArray(null);
  const joints = kit.texture(false, gl.NEAREST),
    many = JOINTS.length,
    numbers = new Float32Array(many * 12);
  gl.bindTexture(gl.TEXTURE_2D, joints);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, many, 0, gl.RGBA, gl.FLOAT, numbers);
  const paint = (program, v) => {
    kit.use(program, { ...v, joints });
    gl.bindVertexArray(all);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  };
  return {
    // where a joint is: its turn, its place, how large, and how stretched each way
    set(name, q, at, size = 1, stretch = [1, 1, 1]) {
      numbers.set([...q, ...at, size, ...stretch, 0], J[name] * 12);
    },
    send() {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, joints);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, many, gl.RGBA, gl.FLOAT, numbers);
    },
    draw: (v) => paint(look, v),
    shadow: (v) => paint(only, v),
  };
}
