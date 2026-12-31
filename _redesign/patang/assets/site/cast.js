/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, turned from wood and lacquered as they do it in this part of the country: he orange with rings of gold, his
// dog ivory and sea green. With them what they hold: the reel, the drum, a kite to write on, and whoever sits beside them.
import { FRAG, VERT, SKY, SHADE, LIGHT, out } from './glsl.js';
import { shapes } from './shapes.js';
import { sin, cos, PI, TAU } from './paintbox.js';

export const TURN = `
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
`;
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
  PINK = 10,
  SKIN = 11,
  FUR = 12,
  PARROT = 13,
  RED = 14; // 15 is paper // prettier-ignore
// what it hangs on
export const JOINTS = ['botch', 'head', 'eyeL', 'eyeR', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'fetch', 'nose', 'lookL', 'lookR', 'ear', 'tail', 'legA', 'legB', 'jaw', 'reel', 'drum', 'stickL', 'stickR', 'monkey', 'face', 'lash', 'parrot', 'beak', 'lamp', 'brush']; // prettier-ignore
const J = Object.fromEntries(JOINTS.map((n, i) => [n, i]));

function build(fine) {
  const s = shapes(),
    f = fine ? 18 : 9,
    g = fine ? 11 : 6;
  // Botch. His feet are at 0, he looks along z. A hundred is a metre
  for (const x of [-1, 1]) {
    s.pipe([[13 * x, 30, 0], [14 * x, 9, 1]], 8, DARK, J.botch, { round: g });
    s.egg([15 * x, 6, 6], [13, 7, 17], ORANGE, J.botch, { square: 0.8, fine: g });
  }
  s.egg([0, 47, 0], [28, 29, 23], ORANGE, J.botch, { square: 0.76, fine: f });
  s.ring([0, 40, 0], 28, 3.4, PINK, J.botch);
  s.ring([0, 74, 0], 13, 4, DARK, J.botch);
  s.egg([0, 30, 0], [44, 37, 38], ORANGE, J.head, { square: 0.7, fine: f });
  s.egg([0, 30, 15], [36, 28, 25.4], GLASS, J.head, { square: 0.68, fine: f });
  for (const x of [-1, 1]) {
    s.egg([45 * x, 30, -1], [6, 12, 12], CREAM, J.head, { square: 0.7, fine: g });
    s.egg([0, 0, 0], [6, 11.5, 2.6], EYE, x < 0 ? J.eyeL : J.eyeR, { square: 0.8, fine: g });
  }
  // his turban: one long cloth, wound round and round, its end hanging down behind
  for (let i = 0; i < 4; i++) {
    const a = i % 2 ? 0.2 : -0.16,
      r = [35, 32, 25, 14][i],
      y = [57, 64, 71, 76][i];
    const line = Array.from({ length: 21 }, (_, k) => {
      const t = (k / 20) * TAU;
      return [r * 1.08 * cos(t), y + r * a * cos(t + i), -3 + r * 0.95 * sin(t)];
    });
    s.pipe(line, [8.5, 8, 7.5, 7][i], i === 1 ? WIRE + 100 : PINK, J.head, { round: g - 1, ends: false });
  }
  s.egg([0, 74, -3], [19, 9, 17], PINK, J.head, { fine: g });
  s.pipe([[14, 62, -34], [20, 48, -43], [17, 30, -47], [22, 10, -50]], (t) => 6 - 1.5 * t, PINK, J.head, { round: 6 });
  s.pipe([[9, 78, 0], [10, 92, 0], [15, 100, 0], [23, 105, 0], [30, 104, 0]], 2.1, WIRE, J.head, { round: 7 });
  s.egg([32, 103, 0], [6.4, 6.4, 6.4], CREAM, J.head, { fine: g });
  for (const n of ['L', 'R']) {
    s.pipe([[0, 0, 0], [0, 1, 0]], 5, DARK, J['arm' + n], { round: g, ends: false });
    s.egg([0, 0, 0], [7.5, 7.5 / 30, 7.5], ORANGE, J['arm' + n], { fine: g });
    s.pipe([[0, 0, 0], [0, 1, 0]], 5.4, DARK, J['fore' + n], { round: g, ends: false });
    s.egg([0, 0, 0], [12, 13, 10], ORANGE, J['hand' + n], { square: 0.8, fine: g });
    s.egg([9 * (n === 'L' ? 1 : -1), 1, 4], [5, 8, 5], ORANGE, J['hand' + n], { fine: g });
    // tape round his fingers: the string cuts
    s.ring([9 * (n === 'L' ? 1 : -1), 3, 4], 5, 1.6, CREAM, J['hand' + n]);
  }
  // Fetch. Four feet at 0, looks along z as well
  s.egg([0, 48, -12], [23, 22, 38], IVORY, J.fetch, { square: 0.8, fine: f });
  for (const [x, z, j] of [[-13, 14, J.legA], [13, 14, J.legB], [-13, -36, J.legB], [13, -36, J.legA]]) {
    s.pipe([[x, 40, z], [x, 24, z + 2], [x, 9, z]], 7.4, IVORY, j, { round: g });
    s.egg([x, 6, z + 4], [9.5, 6.5, 12], GREEN, j, { square: 0.85, fine: g });
  }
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
  // marigolds round his neck
  for (let i = 0; i < (fine ? 16 : 9); i++) {
    const a = (i / (fine ? 16 : 9)) * TAU;
    s.egg([19 * cos(a), 60 + 5 * sin(a) - 3 * cos(a * 2), 20 + 15 * sin(a)], [5, 5, 5], i % 2 ? WIRE + 100 : ORANGE + 100, J.fetch, { fine: 4 });
  }
  s.pipe([[0, 0, 0], [0, 10, -9], [0, 14, -20], [0, 24, -22], [0, 30, -32], [0, 42, -33]], 2.6, WIRE, J.tail, { round: 7 });
  s.egg([0, 44, -33], [5, 5, 5], ORANGE, J.tail, { fine: g });
  // the reel: an axle with two wheels, and the string between them. It lies along x
  const h = fine ? 20 : 11;
  s.pipe([[-44, 0, 0], [44, 0, 0]], (t) => 2.6 + 1.1 * Math.abs(sin(t * 22)), WOOD, J.reel, { round: g });
  for (const x of [-1, 1]) {
    s.pipe([[13.5 * x, 0, 0], [13.6 * x, 0, 0], [16.4 * x, 0, 0], [16.5 * x, 0, 0]], (t) => (t < 0.2 || t > 0.8 ? 2 : 15), ORANGE, J.reel, { round: h, ends: false });
    s.pipe([[13.2 * x, 0, 0], [16.8 * x, 0, 0]], 15.4, WIRE, J.reel, { round: h, ends: false });
  }
  s.pipe([[-13.4, 0, 0], [-10, 0, 0], [0, 0, 0], [10, 0, 0], [13.4, 0, 0]], (t) => 9.5 + 2.6 * sin(t * PI), PINK, J.reel, { round: h, ends: false });
  // the drum, along x
  s.pipe([[-34, 0, 0], [-24, 0, 0], [-12, 0, 0], [0, 0, 0], [12, 0, 0], [24, 0, 0], [34, 0, 0]], (t) => 18 + 7.5 * sin(t * PI), ORANGE, J.drum, { round: h, ends: false });
  for (const x of [-1, 1]) {
    s.pipe([[34.1 * x, 0, 0], [34.4 * x, 0, 0]], (t) => (x * (t - 0.5) > 0 === x > 0 ? 0.1 : 18), SKIN, J.drum, { round: h, ends: false });
    s.pipe([[31.5 * x, 0, 0], [35 * x, 0, 0]], 18.9, WIRE, J.drum, { round: h, ends: false });
  }
  for (let i = 0; i < (fine ? 18 : 10); i++) {
    const n = fine ? 18 : 10,
      a = (i / n) * TAU,
      b = ((i + 0.5) / n) * TAU,
      c = ((i + 1) / n) * TAU,
      at = (x, q, r) => [x, r * cos(q), r * sin(q)];
    s.pipe([at(-32, a, 19), at(0, (a + b) / 2, 27), at(32, b, 19)], 0.8, CREAM, J.drum, { round: 4, ends: false });
    s.pipe([at(32, b, 19), at(0, (c + b) / 2, 27), at(-32, c, 19)], 0.8, CREAM, J.drum, { round: 4, ends: false });
  }
  for (const n of ['L', 'R']) {
    s.pipe([[0, -8, 0], [0, 14, 0], [0, 30, 0], [0, 36, 4]], (t) => 1.7 - 0.6 * t, WOOD, J['stick' + n], { round: 6 });
  }
  // a langur: long tail, black face, and the manners of somebody who lives here
  s.egg([0, 24, -2], [13, 25, 13], FUR, J.monkey, { fine: g });
  for (const x of [-1, 1]) {
    s.pipe([[8 * x, 14, 0], [15 * x, 27, 14], [11 * x, 4, 17]], (t) => 5.5 - 2 * t, FUR, J.monkey, { round: 6 });
    s.egg([11 * x, 2, 21], [3.6, 2.2, 7], DARK, J.monkey, { fine: 5 });
    s.pipe([[10 * x, 40, 2], [17 * x, 28, 12], [9 * x, 24, 24]], (t) => 4 - 1.4 * t, FUR, J.monkey, { round: 6 });
    s.egg([9 * x, 23, 25], [3, 3, 4], DARK, J.monkey, { fine: 4 });
  }
  s.egg([0, 0, -2], [14, 13, 12], FUR, J.face, { fine: g });
  s.egg([0, -1, 5], [9, 9, 7], DARK, J.face, { fine: g });
  s.egg([0, -4, 11], [5, 3.6, 3], DARK, J.face, { fine: 5 });
  s.egg([0, 9, 6], [11, 4, 6], CREAM, J.face, { fine: g });
  for (const x of [-1, 1]) {
    s.egg([3.8 * x, 1.5, 11], [1.9, 2.3, 1.4], WIRE + 100, J.face, { fine: 5 });
    s.egg([13.5 * x, 1, -1], [2, 4.4, 3.6], DARK, J.face, { fine: 5 });
  }
  s.pipe([[0, 0, 0], [3, -12, -10], [10, -36, -12], [16, -62, -6], [12, -84, 2], [2, -92, 8], [-6, -84, 8]], (t) => 2.6 - 0.6 * t, FUR, J.lash, { round: 6 });
  // a parakeet
  s.egg([0, 13, 0], [6, 11, 7], PARROT, J.parrot, { fine: g, nod: 0.35 });
  s.pipe([[0, 6, -5], [0, -10, -13], [0, -26, -19]], (t) => 3.4 - 3 * t, PARROT, J.parrot, { round: 6 });
  for (const x of [-1, 1]) s.egg([5 * x, 12, -3], [2.2, 10, 6], PARROT, J.parrot, { fine: 6, nod: 0.5 });
  s.egg([0, 0, 0], [5.6, 5.6, 6], PARROT, J.beak, { fine: g });
  s.ring([0, -3.4, 0], 4.8, 0.8, PINK, J.beak);
  s.egg([0, -0.5, 6.5], [2.2, 3, 2.8], RED, J.beak, { fine: 6 });
  for (const x of [-1, 1]) s.egg([4.4 * x, 1.6, 3], [1.3, 1.5, 1.5], EYE, J.beak, { fine: 5 });
  // a paper lantern, the kind that goes up on a string at night
  s.pipe([[0, -13, 0], [0, -12, 0], [0, -6, 0], [0, 0, 0], [0, 6, 0], [0, 12, 0], [0, 13, 0]], (t) => (t < 0.05 || t > 0.95 ? 6 : 8 + 6 * sin(t * PI)), LAMP, J.lamp, { round: fine ? 12 : 8, ends: false });
  for (const y of [-13, 13]) s.ring([0, y, 0], 6.4, 0.9, WIRE, J.lamp);
  s.pipe([[0, 14, 0], [0, 24, 0]], 0.6, DARK, J.lamp, { round: 4 });
  // the brush, and the kite that he writes on is one of the others
  s.pipe([[0, 0, 0], [0, 26, 0]], (t) => 1.3 + 0.5 * t, WOOD, J.brush, { round: 6 });
  s.egg([0, -3, 0], [2, 5, 2], PINK, J.brush, { fine: 5 });
  return { data: s.data, index: s.index };
} // prettier-ignore

const VERTEX = (fine) => `${VERT}
${TURN}
in vec4 at, more;
uniform sampler2D joints;
out vec3 p;
out vec3 n;
out vec4 rest;
flat out float who;
void main() {
  int i = int(more.w + 0.5);
  vec4 a = texelFetch(joints, ivec2(0, i), 0), b = texelFetch(joints, ivec2(1, i), 0), c = texelFetch(joints, ivec2(2, i), 0);
  p = turned(a, at.xyz * c.xyz * b.w) + b.xyz;
  n = turned(a, more.xyz / c.xyz);
  rest = at;
  who = more.w;
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec4 rest;
flat in float who;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float lamps, glow;
${SKY}
${SHADE(fine ? 9 : 4)}
${LIGHT}
${out(fine)}
void main() {
  vec3 to = p - eye, d = normalize(to), N = normalize(n);
  float of = floor(rest.w + 0.5), gloss = 1.0, base = 0.05, metal = 0.0, soft = 0.0;
  if (of > 99.0) { of -= 100.0; gloss = 0.0; } // the same colour, but petals or cloth
  vec4 t = texture(tile, rest.xy * 0.013 + rest.z * 0.017);
  vec3 body, own = vec3(0.0);
  vec3 gold = vec3(0.86, 0.47, 0.10);
  if (of < 0.5) {
    body = mix(vec3(0.78, 0.16, 0.012), vec3(0.42, 0.05, 0.008), smoothstep(0.45, 0.72, t.r));
    // rings of gold and rows of leaves, as on a cradle or a chair from there
    float y = who > 18.5 && who < 20.5 ? rest.x * 1.2 : rest.y, a = who > 18.5 && who < 20.5 ? atan(rest.y, rest.z) : atan(rest.x, rest.z);
    float band = abs(fract(y / 19.0 + 0.24) - 0.5) * 19.0;
    float ring = smoothstep(0.75, 0.45, abs(band - 3.6)), leaf = smoothstep(0.62, 0.42, length(vec2((fract(a * 2.86) - 0.5) * 2.0, band * 0.42)));
    metal = gloss * max(ring, leaf * 0.9);
  } else if (of < 1.5) body = mix(vec3(0.80, 0.74, 0.62), vec3(0.62, 0.52, 0.38), smoothstep(0.5, 0.75, t.g));
  else if (of < 2.5) body = vec3(0.02, 0.24, 0.24);
  else if (of < 3.5) { body = vec3(0.006, 0.008, 0.012); base = 0.06; }
  else if (of < 4.5) { body = vec3(0.4, 0.5, 0.5); own = vec3(0.80, 1.0, 0.92) * 1.9; gloss = 0.2; }
  else if (of < 5.5) { body = gold; metal = gloss; if (gloss < 0.5) body = vec3(0.92, 0.46, 0.02); }
  else if (of < 6.5) { body = mix(vec3(0.24, 0.09, 0.03), vec3(0.42, 0.19, 0.07), t.g); gloss = 0.4; }
  else if (of < 7.5) {
    body = vec3(0.9, 0.38, 0.06);
    gloss = 0.0;
    own = vec3(1.0, 0.42, 0.09) * glow * (0.5 + 1.7 * exp(-rest.y * rest.y * 0.02)) * (0.55 + 0.45 * step(0.12, abs(fract(atan(rest.x, rest.z) * 1.273) - 0.5)));
  } else if (of < 8.5) { body = vec3(0.025, 0.02, 0.022); gloss = 0.5; }
  else if (of < 9.5) { body = vec3(0.78, 0.68, 0.48); gloss = 0.4; }
  else if (of < 10.5) { body = vec3(0.80, 0.03, 0.22) * (0.75 + 0.5 * sin(rest.x * 1.3 + rest.y * 2.6) * 0.3 + 0.2 * t.g); gloss = 0.0; soft = 1.0; }
  else if (of < 11.5) { body = vec3(0.72, 0.58, 0.40) * (0.7 + 0.5 * t.g) * (1.0 - 0.75 * smoothstep(7.5, 6.5, length(rest.yz))); gloss = 0.15; }
  else if (of < 12.5) { body = mix(vec3(0.50, 0.44, 0.36), vec3(0.24, 0.20, 0.17), t.g) ; gloss = 0.0; soft = 1.0; }
  else if (of < 13.5) { body = mix(vec3(0.08, 0.42, 0.05), vec3(0.03, 0.26, 0.10), t.g); gloss = 0.1; soft = 0.6; }
  else body = vec3(0.75, 0.05, 0.02);
  body = mix(body, gold, metal * 0.8);
  float sun = dot(N, sunDir), s = shade(p, N, 0.4), up = open(p, N);
  vec3 light = around(N) * mix(up, 1.0, 0.5) + sunCol * s * max(0.0, sun) * 0.85;
  // the lamp beside them, at night
  light += vec3(1.0, 0.46, 0.14) * glow * (0.55 - 0.45 * N.y + 0.35 * N.z) * 0.62;
  vec3 m = reflect(d, N);
  float f = gloss * (base + (1.0 - base) * pow(1.0 - clamp(dot(N, -d), 0.0, 1.0), 5.0));
  vec3 mirrored = sky(vec3(m.x, abs(m.y), m.z)) * smoothstep(-0.35, 0.2, m.y) + around(m) * 0.35 * smoothstep(0.2, -0.3, m.y);
  // the sheen of lacquer: a window of light, soft at its edges
  float shine = pow(max(0.0, dot(m, normalize(vec3(-0.35, 0.72, 0.6)))), 38.0) * 0.8 * (dayl + 0.25);
  vec3 c = mix(body * light * (1.0 - f) + mirrored * f + shine * gloss * (horizon + 0.2), body * (mirrored * 1.5 + light * 0.45) + shine * gold, metal) + own;
  // the low sun draws a bright edge round everybody
  float rim = pow(1.0 - abs(dot(N, d)), 3.0);
  c += (body * 0.7 + 0.10) * sunCol * s * rim * (0.16 + 0.3 * soft) * smoothstep(-0.2, 0.8, dot(d, sunDir));
  o = give(far(c, eye, p), 1.0);
}`;

export function figures(kit, { fine }) {
  const { gl } = kit,
    { data, index } = build(fine),
    look = kit.program(FRAGMENT(fine), VERTEX(fine), ['at', 'more']);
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
  return {
    corners: index.length,
    // where a joint is: its turn, its place, how large, and how stretched each way
    set(name, q, at, size = 0.01, stretch = [1, 1, 1]) {
      numbers.set([...q, ...at, size, ...stretch, 0], J[name] * 12);
    },
    draw(v) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, joints);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, many, gl.RGBA, gl.FLOAT, numbers);
      kit.use(look, { ...v, joints });
      gl.bindVertexArray(all);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    },
  };
}
