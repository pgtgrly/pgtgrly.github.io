/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything small, in one draw: sparks, flakes of scale, smoke and steam, the blue flames over the vents, and what plays in
// the games. Each is a small square in space that looks at the eye.
import { FRAG, HOT, LIGHT, VERT, out } from './glsl.js';

export const SPARK = 0,
  FLAKE = 1,
  SMOKE = 2,
  FLAME = 3,
  BLOB = 4,
  CAST = 5,
  PICTURE = 6,
  FIELD = 7,
  CLOD = 8;
const EACH = 14; // numbers: place (3), half width and height, angle, kind, heat, how solid, a number of its own, cut (4)

const SQUARE = `${VERT}
in vec2 at;
in vec4 one, two, cut4;
in vec2 three;
out vec2 q, u;
out vec4 k; // kind, heat, how solid, its own number
out vec3 p;
void main() {
  float s = sin(two.y), c = cos(two.y);
  vec2 d = at * vec2(one.w, two.x);
  p = one.xyz + vec3(c * d.x - s * d.y, s * d.x + c * d.y, 0.0);
  q = at;
  u = mix(cut4.xy, cut4.zw, vec2(at.x, -at.y) * 0.5 + 0.5);
  k = vec4(two.zw, three);
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec2 q, u;
in vec4 k;
in vec3 p;
out vec4 o;
${HOT}${LIGHT}${out(fine)}
uniform sampler2D crust, atlas, field;
uniform vec2 cells;
uniform float px, time, small;
void main() {
  vec3 c = vec3(0);
  float a = 0.0, r = length(q), solid = 0.0;
  if (k.x < 0.5) {
    // a spark: a head, and what the eye keeps of its way
    a = smoothstep(1.0, 0.0, abs(q.y)) * smoothstep(-1.0, 0.7, q.x) * smoothstep(1.0, 0.75, q.x);
    c = hot(k.y + 0.12 * smoothstep(0.2, 0.9, q.x)) * k.z * a;
  } else if (k.x < 1.5) {
    // a flake of scale: black, and hot where it broke off
    vec4 n = texture(crust, q * 0.13 + k.w);
    float e = max(abs(q.x + 0.35 * q.y), abs(q.y - 0.3 * q.x)) + 0.25 * r + (n.b - 0.5) * 0.5;
    solid = smoothstep(1.0, 0.86, e) * k.z;
    c = (hot(k.y) * smoothstep(0.45, 1.0, e + (n.a - 0.5) * 0.7) + hot(k.y - 0.26) * n.b + texture(mid, spot(p.xy)).rgb * scale.x * 0.04) * solid;
  } else if (k.x < 2.5) {
    vec4 n = texture(crust, q * 0.17 + vec2(k.w, k.w * 3.7 - time * 0.02)), m = texture(crust, q * 0.31 + vec2(k.w * 2.3 + time * 0.013, k.w));
    float f = smoothstep(1.0, 0.1, r + (n.a - 0.5) * 1.1) * smoothstep(0.25, 0.75, m.b * 0.6 + n.a * 0.5);
    solid = f * k.z;
    vec2 s = spot(p.xy);
    vec3 l = texture(mid, s).rgb * 0.05 + texture(wide, s).rgb * 0.16 + texture(tight, s).rgb * 0.02;
    c = (l * scale.x * (0.6 + m.b * 0.8) * (1.0 + k.y * 0.9) + cold * k.y + vec3(1.0, 0.36, 0.085) * u.x * (0.25 + m.b * 1.1)) * solid;
    solid *= 0.8;
  } else if (k.x < 3.5) {
    float n = texture(crust, vec2(q.x * 0.12 + k.w, q.y * 0.1 - time * 0.42 + k.w)).b - 0.5, y = q.y * 0.5 + 0.5;
    float w = (1.0 - y) * (0.35 + 0.65 * smoothstep(0.0, 0.35, y)) * 0.9, x = abs(q.x + n * y * 1.6);
    a = smoothstep(w, w * 0.25, x) * smoothstep(0.0, 0.12, y) * k.z;
    c = mix(vec3(0.12, 0.42, 2.2), vec3(1.7, 0.5, 0.12), smoothstep(0.35, 0.95, y + n * 0.6)) * a * 1.2 + vec3(0.5, 0.8, 1.6) * a * smoothstep(w * 0.5, 0.0, x) * (1.0 - y) * 0.6;
  } else if (k.x < 4.5) {
    a = pow(max(1.0 - r, 0.0), 2.4) * k.z;
    c = hot(k.y) * WARM * a;
  } else if (k.x < 5.5) {
    // a small casting out of the atlas: d is how far it is to its edge, in shares of the square
    float d = texture(atlas, u).a - 0.5, w = max(fwidth(d), 1e-3);
    solid = smoothstep(-w, w, d) * k.z;
    vec2 g = vec2(dFdx(d), dFdy(d)) / max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
    vec4 n = texture(crust, p.xy / (150.0 * px) + k.w);
    float skin = 1.0 - smoothstep(0.6, 0.92, k.y), t = k.y - skin * 0.16 * smoothstep(0.05, 0.3, n.r) - exp(-d * 22.0) * 0.12 + (n.b - 0.5) * 0.12;
    vec3 nn = normalize(vec3(-g * exp(-max(d, 0.0) * 9.0) * 1.2, 1.0));
    c = (hot(t) + lit(glow(p.xy), nn, 24.0 * px, px) * 0.10 * skin + cold * 0.3 * max(nn.y, 0.0)) * solid;
    if (small > 0.5) c *= 0.8;
  } else if (k.x > 7.5) {
    // a clod of sand, that crumbles
    vec4 n = texture(crust, q * 0.21 + k.w), m = texture(crust, q * 0.5 + k.w * 3.0);
    float e = r + (n.a - 0.5) * 1.0 + (m.b - 0.5) * 0.35;
    solid = smoothstep(0.86, 0.74, e) * k.z;
    vec3 nn = normalize(vec3(q * 1.1 + (m.rg - 0.5), 0.7));
    c = vec3(0.17, 0.115, 0.085) * (0.5 + m.b) * (lit(glow(p.xy), nn, 40.0 * px, px) + cold * (2.0 + 2.0 * nn.y)) * solid;
  } else if (k.x > 6.5) {
    // shot, poured into the hollow: each layer has cooled a little more than the one that lies on it
    vec2 g = u * cells;
    float f = texelFetch(field, ivec2(clamp(g, vec2(0), cells - 1.0)), 0).r * 255.0;
    if (f < 0.5 || f > 250.0) discard;
    vec4 n = texture(crust, floor(g) * 0.137);
    float d = length(fract(g) - 0.5);
    solid = smoothstep(0.62, 0.42, d);
    c = hot(1.04 - mod(f - 1.0, 4.0) * 0.14 - d * 0.22 + (n.b - 0.5) * 0.2) * (0.35 + 0.65 * solid);
    solid = 1.0;
  } else {
    vec4 t = texture(atlas, u);
    solid = t.a * k.z;
    vec3 l = texture(mid, spot(p.xy)).rgb * 0.5 + texture(wide, spot(p.xy)).rgb * 0.8;
    c = t.rgb * t.rgb * (l * scale.x + cold * 2.0 + 0.05) * k.z;
  }
  if (small > 0.5) { o = vec4(c * WARM * (k.x < 0.5 ? 2.5 : 1.0) * step(0.5, abs(k.x - 2.0)) * (step(k.x, 5.5) + step(6.5, k.x) * step(k.x, 7.5)), solid); return; }
  float m = max(solid, 0.001);
  o = solid > 0.0 ? vec4(FILM(c * bright / m) * m, solid) : vec4(FILM(c * bright), 0.0);
}`;

export function bits(kit, { fine, most }) {
  const { gl } = kit,
    look = kit.program(LOOK(fine).replaceAll('FILM', fine ? 'kept' : 'film'), SQUARE, [
      'at',
      'one',
      'two',
      'cut4',
      'three',
    ]);
  const data = new Float32Array(most * EACH),
    vao = gl.createVertexArray(),
    square = gl.createBuffer(),
    buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, square);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [
    [1, 4, 0],
    [2, 4, 16],
    [4, 2, 32],
    [3, 4, 40],
  ].forEach(([i, n, at]) => {
    // prettier-ignore
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, EACH * 4, at);
    gl.vertexAttribDivisor(i, 1);
  });
  gl.bindVertexArray(null);
  let n = 0;
  return {
    most,
    begin: () => (n = 0),
    put(kind, x, y, z, w, h, turn = 0, heat = 1, solid = 1, own = 0, cut) {
      if (n >= most) return;
      const i = n++ * EACH;
      data[i] = x;
      data[i + 1] = y;
      data[i + 2] = z;
      data[i + 3] = w;
      data[i + 4] = h;
      data[i + 5] = turn;
      data[i + 6] = kind;
      data[i + 7] = heat;
      data[i + 8] = solid;
      data[i + 9] = own;
      if (cut) data.set(cut, i + 10);
    },
    send() {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (n) gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * EACH);
    },
    draw(common, small = 0) {
      if (!n) return;
      kit.use(look, { ...common, small });
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.bindVertexArray(null);
    },
  };
}
