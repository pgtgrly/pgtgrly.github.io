/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every lamp of the fair, some 2500 of them, in one draw. Each hangs on a joint, so those on a wheel go round with it, and has
// a tempo of its own. Before the first picture they are added up on a map of the ground: that is the light of the fair.
import { FRAG, VERT, JOINT, SKY, out } from './glsl.js';
import { max, hypot } from './paintbox.js';

const MOST = 1.6;
export const WIDE = 150; // metres across on the map
// how a lamp behaves
export const STEADY = 0,
  CHASE = 1,
  STAR = 2,
  NAME = 3,
  CROWN = 4,
  WHEEL = 5,
  ORGAN = 6,
  LAST = 7;
export const HUES = [
  [1, 0.56, 0.2],
  [1, 0.1, 0.05],
  [0.12, 0.8, 0.26],
  [0.16, 0.36, 1],
  [1, 0.36, 0.04],
  [1, 0.78, 0.5],
];

const VERTEX = (fine) => `${VERT}
${JOINT}
${SKY}
in vec2 at;
in vec4 where, how; // place and size | joint, colour, how it behaves, when it is its turn
uniform vec3 right1, up1;
uniform float time, power, reach, crownOn, named, note, dots, puddle, bright;
uniform vec4 rings[8];
uniform sampler2D tile;
out vec2 q;
out vec3 light;
out float core;
void main() {
  vec4 a = joint(how.x, 0), b = joint(how.x, 1);
  vec3 p = turned(a, where.xyz * b.w) + b.xyz;
  float far1 = length(p.xz), k = 1.0, turn = how.w;
  float on = power * smoothstep(reach + 2.0, reach - 2.0, far1);
  if (how.z < 0.5) k = 0.92 + 0.08 * sin(time * 9.0 + turn * 60.0);
  else if (how.z < 1.5) k = 0.25 + 1.1 * pow(1.0 - fract(turn - time * 0.9), 2.0);
  else if (how.z < 2.5) k = 0.35 + 0.9 * step(0.5, fract(turn * 7.0 + time * 0.7));
  else if (how.z < 3.5) { on = smoothstep(turn, turn + 0.03, named); k = 1.0 + 0.35 * sin(time * 5.0 - turn * 46.0); }
  else if (how.z < 4.5) { on = step(turn, crownOn); k = 0.75 + 0.5 * pow(1.0 - fract(turn * 5.0 + time * 0.6), 2.0); }
  else if (how.z < 5.5) k = 0.3 + 1.1 * pow(0.5 + 0.5 * sin(turn * 6.283 * 3.0 - time * 2.2 + where.y * 0.2), 2.0);
  else if (how.z < 6.5) k = 0.5 + 1.2 * note;
  else on = crownOn;
  vec3 hue = ${HUES.map((h, i) => `${i < HUES.length - 1 ? `how.y < ${i}.5 ? ` : ''}vec3(${h.map((v) => v.toFixed(2)).join(', ')})`).join(' : ')};
  if (how.z != 3.0) { vec4 r = rings[int(min(7.0, far1 / 5.5))]; hue = mix(hue, r.rgb, r.a); }
  // in the puddles, for a card that can't draw everything a second time
  float mirrored = 1.0;
  if (puddle > 0.5) {
    float k1 = eye.y / (eye.y + p.y);
    vec2 g = mix(eye.xz, p.xz, k1);
    float n = texture(tile, g * 0.021 + 0.13).r * 0.78 + texture(tile, g * 0.083).r * 0.27;
    mirrored = smoothstep(0.52, 0.6, n) * step(length(g), 52.0) * 0.5;
    p.y = -p.y;
  }
  float l = length(p - eye);
  vec4 c = seen(p);
  // a lamp far away is still a dot, only darker
  float size = where.w * b.w, dot1 = size * dots / max(0.05, c.w), wide = max(dot1, ${fine ? '1.1' : '1.2'});
  k *= min(1.0, dot1 * dot1 / (wide * wide) + 0.1);
  float halo = ${fine ? '3.2' : '6.5'};
  core = 1.0 / halo;
  q = at;
  vec3 s = (right1 * at.x + up1 * at.y * (puddle > 0.5 ? 3.0 : 1.0)) * wide * halo * c.w / dots;
  gl_Position = seen(p + s);
  // a lamp right in front of the eye melts away
  light = hue * on * k * mirrored * exp(-l * thick * 0.8) * smoothstep(0.7, 3.0, l);
  if (on * mirrored < 0.004 || c.w < 0.05) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec2 q;
in vec3 light;
in float core;
out vec4 o;
${out(fine)}
void main() {
  float r = length(q);
  if (r > 1.0) discard;
  float a = smoothstep(core * 1.25, core * 0.7, r), h = (1.0 - r) * (1.0 - r);
  vec3 c = light * (a * ${fine ? '5.0' : '2.6'} + h * h * ${fine ? '0.13' : '0.4'}) + vec3(1.0, 0.8, 0.55) * dot(light, vec3(0.5)) * a * ${fine ? '2.0' : '0.8'};
  o = ${fine ? 'vec4(c * bright, 0.0)' : 'vec4(1.0 - exp(-c * 1.5), 0.0)'};
}`;

export function lampList() {
  const all = [];
  return {
    all,
    inside: [], // lamps that nobody sees, only their light
    add(at, { joint = 0, hue = 0, size = 0.06, as = STEADY, turn = 0, hidden = false } = {}) {
      (hidden ? this.inside : all).push([...at, size, joint, hue, as, turn]);
    },
  };
}

// The map: how much light falls on each spot (rgb), and in the last number how open the ground is there
export function glowMap(list, shades, n) {
  const map = new Float32Array(n * n * 4),
    cell = WIDE / n;
  for (let i = 3; i < map.length; i += 4) map[i] = 1;
  for (const [x, y, z, size, joint, hue, as] of list) {
    if (joint && as !== WHEEL) continue;
    if (y > 9) continue;
    const reach = 7.5,
      i0 = max(0, Math.floor((x + WIDE / 2 - reach) / cell)),
      i1 = Math.min(n - 1, Math.ceil((x + WIDE / 2 + reach) / cell)),
      j0 = max(0, Math.floor((z + WIDE / 2 - reach) / cell)),
      j1 = Math.min(n - 1, Math.ceil((z + WIDE / 2 + reach) / cell));
    const c = HUES[hue],
      k = (size / 0.06) ** 2 * 0.055;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const dx = (i + 0.5) * cell - WIDE / 2 - x,
          dz = (j + 0.5) * cell - WIDE / 2 - z,
          d = hypot(dx, dz);
        if (d > reach) continue;
        const w = (k * (1 - d / reach) ** 2) / (1 + d * d * 0.16),
          at = (j * n + i) * 4;
        map[at] += c[0] * w;
        map[at + 1] += c[1] * w;
        map[at + 2] += c[2] * w;
      }
  }
  // where very many hang together it doesn't get brighter without end
  for (let i = 0; i < map.length; i++) if (i % 4 < 3) map[i] = (map[i] * MOST) / (MOST + map[i]);
  // what stands on the ground takes the light of the sky away from it: [x, z, half wide, half deep, turned, how dark]
  for (const [x, z, a, b, turn, dark] of shades) {
    const r = hypot(a, b) + 2.2,
      s = Math.sin(turn),
      c = Math.cos(turn);
    for (let j = max(0, Math.floor((z - r + WIDE / 2) / cell)); j <= Math.min(n - 1, (z + r + WIDE / 2) / cell); j++)
      for (let i = max(0, Math.floor((x - r + WIDE / 2) / cell)); i <= Math.min(n - 1, (x + r + WIDE / 2) / cell); i++) {
        const dx = (i + 0.5) * cell - WIDE / 2 - x,
          dz = (j + 0.5) * cell - WIDE / 2 - z,
          p = Math.abs(dx * c - dz * s) - a,
          q = Math.abs(dx * s + dz * c) - b,
          d = hypot(max(p, 0), max(q, 0)) + Math.min(0, max(p, q));
        const k = 1 - Math.min(1, max(0, (d + 0.6) / 2.4)),
          at = (j * n + i) * 4 + 3;
        map[at] = Math.min(map[at], 1 - dark * k * k * (3 - 2 * k));
      }
  } // prettier-ignore
  return map;
}

export function lamps(kit, { fine, list, map, size }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX(fine), ['at', 'where', 'how']),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list.flat()), gl.STATIC_DRAW);
  for (let i = 1; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  const glow = kit.texture();
  gl.bindTexture(gl.TEXTURE_2D, glow);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, size, size, 0, gl.RGBA, gl.FLOAT, map);
  return {
    glow,
    draw(v, puddle = 0) {
      kit.use(look, { ...v, first: 0, parts: 0, puddle });
      gl.bindVertexArray(all);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length);
    },
  };
}
