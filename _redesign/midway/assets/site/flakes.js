/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paper in the air: confetti out of the crown when the name opens, and tickets off the roll. The card works out by itself where
// each one is: thrown up, held back by the air, and then turning over and over on its way down.
import { FRAG, VERT, SKY, SHINE, out } from './glsl.js';
import { random, TAU, sin, cos } from './paintbox.js';

const VERTEX = `${VERT}
${SKY}
${SHINE}
in vec2 at;
in vec4 from, way, how; // from where, when | how fast, how large | colour, its own number
uniform float now;
out vec3 light;
out vec2 q;
void main() {
  float t = now - from.w, k = 2.1, id = how.w;
  vec3 g = vec3(0.35 * sin(t * 2.3 + id * 50.0), -1.25, 0.35 * cos(t * 1.9 + id * 70.0));
  float slow = (1.0 - exp(-k * t)) / k;
  vec3 p = from.xyz + way.xyz * slow + g * (t - slow) * vec3(0.6, 1.0, 0.6);
  float a = t * (3.0 + 5.0 * fract(id * 7.0)) + id * 40.0, b = t * (2.0 + 4.0 * fract(id * 13.0));
  vec3 e = vec3(cos(b), 0.0, sin(b)), f = vec3(-sin(b) * sin(a), cos(a), cos(b) * sin(a)), n = cross(e, f);
  p += (e * at.x + f * at.y * 0.55) * way.w;
  p.y = max(p.y, 0.02 + 0.02 * id);
  if (dot(n, p - eye) > 0.0) n = -n;
  q = at;
  light = how.rgb * (shine(p, n) * 1.2 + sky(vec3(n.x, abs(n.y), n.z)) * 0.8 + 0.25 * power);
  gl_Position = t < 0.0 || t > 9.0 || length(p - eye) < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 light;
in vec2 q;
out vec4 o;
${out(fine)}
void main() { o = give(light, 1.0); }`;

const INKS = [
  [0.75, 0.06, 0.06],
  [0.9, 0.62, 0.25],
  [0.05, 0.4, 0.42],
  [0.95, 0.85, 0.65],
  [0.1, 0.2, 0.65],
];
export function flakes(kit, { fine, most }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'from', 'way', 'how']),
    all = gl.createVertexArray(),
    store = gl.createBuffer(),
    data = new Float32Array(most * 12).fill(-99),
    dice = random(21);
  let next = 0,
    last = -99,
    dirty = true;
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  for (let i = 1; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  return {
    // so many of them from there, out and up with that speed. tickets are all of one colour, and larger
    throw(at, now, { many = most, out: wide = 5, up = 5, ticket = false, round = 0 } = {}) {
      for (let i = 0; i < Math.min(many, most); i++) {
        const a = dice() * TAU,
          v = 0.4 + 0.6 * dice();
        const ink = ticket ? INKS[dice() < 0.5 ? 1 : 3] : INKS[Math.floor(dice() * 5)];
        data.set([at[0] + round * sin(a), at[1], at[2] + round * cos(a), now + 0.25 * dice(), wide * v * sin(a), up * (0.35 + 0.65 * dice()), wide * v * cos(a), ticket ? 0.11 : 0.055 + 0.03 * dice(), ...ink, dice()], next * 12); // prettier-ignore
        next = (next + 1) % most;
      }
      last = now;
      dirty = true;
    },
    clear() {
      last = -99;
    },
    draw(v, now) {
      if (now - last > 9.5) return;
      if (dirty) {
        gl.bindBuffer(gl.ARRAY_BUFFER, store);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
        dirty = false;
      }
      kit.use(look, { ...v, now });
      gl.bindVertexArray(all);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, most);
    },
  };
}
