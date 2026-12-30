/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The people on the roofs: whoever has a kite pulls hand over hand, the others shout, point, and wave with both arms.
// One mesh for all, with the parts of a man and of a woman in it, and each keeps only its own.
import { FRAG, VERT, SKY, SHADE, LIGHT, out } from './glsl.js';
import { shapes } from './shapes.js';
import { sin, cos } from './paintbox.js';

const SKIN = 0,
  TOP = 1,
  LOW = 2,
  HAIR = 3,
  CLOTH = 4;
// what a part hangs on, and who has it: 0 everybody, 10 men, 20 women
const BODY = 0,
  LEFT = 1,
  RIGHT = 2,
  STEP = 3, // the left leg, and 4 the right one
  MAN = 10,
  WOMAN = 20;

function build(fine) {
  const s = shapes(),
    r = fine ? 7 : 4,
    e = fine ? 7 : 4;
  for (const x of [-1, 1]) {
    s.pipe([[0.09 * x, 0.88, 0], [0.105 * x, 0.46, 0.02], [0.11 * x, 0.05, 0]], (t) => 0.082 - 0.03 * t, LOW, STEP + (x + 1) / 2 + MAN, { round: r, ends: false });
    s.egg([0.11 * x, 0.04, 0.05], [0.05, 0.04, 0.12], HAIR, STEP + (x + 1) / 2 + MAN, { fine: 4 });
  }
  s.egg([0, 1.14, 0], [0.19, 0.33, 0.12], TOP, BODY + MAN, { square: 0.8, fine: e });
  s.pipe([[0, 0.92, 0], [0, 0.72, 0]], (t) => 0.165 + 0.02 * t, TOP, BODY + MAN, { round: r + 2, ends: false });
  // a skirt down to the ground, and the end of the sari over the shoulder
  s.pipe([[0, 1.0, 0], [0, 0.75, 0], [0, 0.4, 0], [0, 0.03, 0]], (t) => 0.115 + 0.18 * t ** 0.8, LOW, BODY + WOMAN, { round: r + 3, ends: false });
  s.egg([0, 1.17, 0], [0.155, 0.25, 0.115], TOP, BODY + WOMAN, { square: 0.85, fine: e });
  s.pipe([[0.12, 1.38, 0.09], [0, 1.2, 0.13], [-0.14, 0.95, 0.06], [-0.2, 0.62, -0.14], [-0.2, 0.4, -0.2]], (t) => 0.05 + 0.05 * t, CLOTH, BODY + WOMAN, { round: 5, ends: false });
  s.pipe([[0, 1.4, 0], [0, 1.52, 0]], 0.05, SKIN, BODY, { round: 5, ends: false });
  s.egg([0, 1.6, 0.01], [0.088, 0.115, 0.1], SKIN, BODY, { fine: e });
  s.egg([0, 1.635, -0.025], [0.1, 0.1, 0.105], HAIR, BODY, { fine: e });
  s.egg([0, 1.5, -0.1], [0.07, 0.1, 0.06], HAIR, BODY + WOMAN, { fine: 4 });
  for (const [x, j] of [[-1, LEFT], [1, RIGHT]]) {
    s.pipe([[0, 0, 0], [0.01 * x, -0.27, 0.02]], (t) => 0.056 - 0.012 * t, TOP, j, { round: r, ends: false });
    s.pipe([[0.01 * x, -0.26, 0.02], [0, -0.42, 0.1], [-0.01 * x, -0.53, 0.2]], (t) => 0.040 - 0.01 * t, SKIN, j, { round: r, ends: false });
    s.egg([-0.01 * x, -0.56, 0.23], [0.036, 0.045, 0.045], SKIN, j, { fine: 4 });
  }
  return { data: s.data, index: s.index };
} // prettier-ignore

const PLACE = `${VERT}
in vec4 at, more; // where on the body, what it is | which way out, what it hangs on
in vec4 a, b; // where it stands, which way it looks | dice, what it does, how tall, its own beat
uniform float time, cheer;
out vec3 p, n;
flat out vec4 is;
vec3 roll1(vec3 v, float x, float z) {
  float c = cos(x), s = sin(x);
  v = vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
  c = cos(z); s = sin(z);
  return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}
void main() {
  float hang = more.w, who = 0.0, woman = step(0.56, fract(b.x * 7.0)), t = time * 2.4 + b.w * 40.0;
  if (hang > 15.0) { hang -= 20.0; who = 1.0 - woman; } else if (hang > 5.0) { hang -= 10.0; who = woman; }
  vec3 q = at.xyz, m = more.xyz;
  float runs = step(2.5, b.y), turn = a.w;
  // children run up and down after a kite that comes down
  vec3 stand = a.xyz;
  if (runs > 0.5) {
    float w = fract(time * 0.11 + b.w), go = w < 0.5 ? 1.0 : -1.0;
    woman = 0.0;
    who = hang > 15.0 || more.w > 15.0 ? 1.0 : 0.0;
    stand.x += (w < 0.5 ? w * 4.0 - 1.0 : 3.0 - w * 4.0) * 4.6;
    turn = go * 1.5708;
  }
  float joy = max(cheer * step(0.25, fract(b.x * 31.0)), step(1.5, b.y) * (1.0 - runs) * (0.5 + 0.5 * sin(t * 0.31 + b.x * 60.0)));
  if (hang > 2.5) {
    float step1 = sin(time * 11.0 + b.w * 20.0) * (hang < 3.5 ? 1.0 : -1.0) * runs * 0.85;
    q = roll1(q - vec3(0.0, 0.88, 0.0), step1, 0.0) + vec3(0.0, 0.88, 0.0);
    m = roll1(m, step1, 0.0);
  } else if (hang > 0.5) {
    float s = hang < 1.5 ? -1.0 : 1.0, up;
    // hand over hand
    float pull = b.y < 0.5 ? -1.55 + 0.55 * sin(t * 1.6 + s * 1.57) : b.y < 1.5 ? -0.15 : -0.5;
    if (runs > 0.5) pull = s > 0.0 ? -2.7 + 0.3 * sin(t * 3.0) : -0.4 + 0.9 * sin(time * 11.0 + b.w * 20.0);
    up = mix(pull, -2.75 + 0.3 * sin(t * 3.0 + s), clamp(joy, 0.0, 1.0));
    float out1 = s * mix(0.10, 0.34, clamp(joy, 0.0, 1.0));
    q = roll1(q, up, out1);
    m = roll1(m, up, out1);
    q += vec3(s * (woman > 0.5 ? 0.165 : 0.2), 1.36, 0.0);
  }
  q.y += joy * 0.06 * abs(sin(t * 3.0)) * step(0.5, q.y);
  q.x += 0.03 * sin(t * 0.7) * q.y;
  q.z -= 0.05 * q.y * q.y * (b.y < 0.5 ? 1.0 : 0.3);
  q *= b.z * (1.0 - who);
  q.y += runs * 0.09 * abs(sin(time * 11.0 + b.w * 20.0));
  float s1 = sin(turn), c1 = cos(turn);
  p = vec3(q.x * c1 + q.z * s1, q.y, -q.x * s1 + q.z * c1) + stand;
  n = vec3(m.x * c1 + m.z * s1, m.y, -m.x * s1 + m.z * c1);
  is = vec4(at.w, b.x, woman, 0.0);
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec3 p, n;
flat in vec4 is;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float lamps;
${SKY}
${SHADE(fine ? 7 : 3)}
${LIGHT}
${out(fine)}
vec3 dye(float k) {
  k = fract(k) * 9.0;
  return k < 1.0 ? vec3(0.72, 0.03, 0.12) : k < 2.0 ? vec3(0.82, 0.34, 0.03) : k < 3.0 ? vec3(0.03, 0.28, 0.30) : k < 4.0 ? vec3(0.70, 0.66, 0.58) : k < 5.0 ? vec3(0.72, 0.05, 0.32)
    : k < 6.0 ? vec3(0.06, 0.10, 0.34) : k < 7.0 ? vec3(0.78, 0.56, 0.08) : k < 8.0 ? vec3(0.12, 0.30, 0.10) : vec3(0.36, 0.42, 0.50);
}
void main() {
  float of = floor(is.x + 0.5), k = is.y;
  vec3 c = of < 0.5 ? mix(vec3(0.34, 0.17, 0.09), vec3(0.20, 0.09, 0.05), fract(k * 17.0)) : of < 1.5 ? dye(k * 5.0) : of < 2.5 ? (is.z > 0.5 ? dye(k * 5.0 + 0.36) : mix(vec3(0.05, 0.06, 0.10), vec3(0.5, 0.46, 0.38), step(0.5, fract(k * 41.0))))
    : of < 3.5 ? vec3(0.02, 0.014, 0.014) : dye(k * 5.0 + 0.36);
  vec3 N = normalize(n), d = normalize(p - eye);
  float s = shade(p, vec3(0.0, 1.0, 0.0), 0.3), sun = max(0.0, dot(N, sunDir));
  vec3 all = c * (around(N) + sunCol * s * (sun + 0.10));
  // the edge that the low sun draws round everybody
  all += (c * 0.6 + 0.12) * sunCol * s * pow(1.0 - abs(dot(N, d)), 2.6) * max(0.0, dot(d, sunDir)) * 0.42;
  all += c * lamps * vec3(1.0, 0.5, 0.2) * 0.16;
  o = give(far(all, eye, p), 1.0);
}`;

export function folk(kit, { fine, most }) {
  const { gl } = kit,
    { data, index } = build(fine),
    look = kit.program(LOOK(fine), PLACE, ['at', 'more', 'a', 'b']);
  const all = gl.createVertexArray(),
    many = new Float32Array(most * 8),
    store = gl.createBuffer();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, many.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 2; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 2) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  let n = 0;
  return {
    corners: index.length,
    // each: x, y, z, which way it looks, dice, what it does (0 flies a kite, 1 looks, 2 shouts, 3 runs), how tall, its own beat
    set(list) {
      n = Math.min(most, list.length);
      for (let i = 0; i < n; i++) many.set(list[i], i * 8);
      gl.bindBuffer(gl.ARRAY_BUFFER, store);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, many, 0, n * 8);
    },
    draw(values) {
      if (!n) return;
      kit.use(look, values);
      gl.bindVertexArray(all);
      gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, n);
      gl.bindVertexArray(null);
    },
  };
}

// Who stands where. Whoever flies a kite looks after it, and so do those beside him
export function crowd(roofs, roll, { flyers, others }) {
  const people = [],
    hands = [],
    between = (a, b) => a + (b - a) * roll();
  const list = roofs.map((r) => [roll() + Math.max(0, -r.z - 60) / 260, r]).sort((a, b) => a[0] - b[0]);
  for (const [, { x, z, w, d, y, free }] of list) {
    if (people.length >= flyers + others) break;
    const n = 1 + Math.floor(roll() ** 1.6 * 4.5);
    for (let i = 0; i < n; i++) {
      const flies = hands.length < flyers && i < 2,
        px = x + free * between(0.0, w / 2 - 0.5) * (i % 2 ? 0.6 : 1),
        pz = z + between(-0.36, 0.44) * d,
        tall = roll() < 0.24 ? between(0.62, 0.8) : between(0.94, 1.06),
        turn = Math.PI + between(-0.7, 0.7);
      people.push([px, y, pz, turn, roll(), flies ? 0 : roll() < 0.5 ? 2 : 1, tall, roll()]);
      if (flies) hands.push([px + 0.35 * sin(turn), y + 1.5 * tall, pz + 0.35 * cos(turn)]);
    }
  }
  return { people, hands };
}
