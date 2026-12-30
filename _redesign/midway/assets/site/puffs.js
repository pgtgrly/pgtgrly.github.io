/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Steam. Each note of the organ is one puff out of its pipe, and the engine behind the painted sun breathes with its wheel. A
// puff rises, grows, turns, and takes the light of the lamps under it.
import { FRAG, VERT, SKY, SHINE, out } from './glsl.js';
import { random } from './paintbox.js';

const VERTEX = `${VERT}
${SKY}
${SHINE}
in vec2 at;
in vec4 where, how; // place and size | how much of it is left, its turn, its number
uniform vec3 right1, up1;
out vec2 q;
out vec3 light, under1;
out vec2 own;
void main() {
  q = at;
  vec3 p = where.xyz + (right1 * at.x + up1 * at.y) * where.w;
  vec3 up2 = shine(where.xyz, vec3(0.0, 1.0, 0.0)), down = shine(where.xyz, vec3(0.0, -1.0, 0.0));
  vec3 day = sky(vec3(0.0, 0.7, 0.7)) * 0.7;
  light = day + up2 * 0.5;
  under1 = day * 0.6 + down * 1.0 + pool(where.xz).rgb * power * 0.8;
  own = vec2(how.x * smoothstep(0.4, 1.6, length(where.xyz - eye)), how.z);
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec2 q;
in vec3 light, under1;
in vec2 own;
out vec4 o;
uniform sampler2D tile;
uniform float time;
${out(fine)}
void main() {
  float l = length(q);
  if (l > 1.0) discard;
  vec2 n = texture(tile, q * 0.16 + vec2(own.y * 0.37, own.y * 0.61 - time * 0.02)).rg;
  float a = smoothstep(0.0, 0.55, 1.0 - l - (n.r - 0.3) * 0.75 - (n.g - 0.5) * 0.3) * own.x;
  vec3 c = mix(under1, light, clamp(0.5 + q.y * 0.5 + (n.g - 0.5), 0.0, 1.0));
  o = give(c, a);
}`;

export function puffs(kit, { fine, most }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'where', 'how']),
    all = gl.createVertexArray(),
    store = gl.createBuffer(),
    data = new Float32Array(most * 8),
    dice = random(9),
    list = [];
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 1; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  return {
    blow(at, { size = 0.16, speed = 2.6, life = 1.9, thick = 0.8 } = {}) {
      if (list.length >= most) list.shift();
      list.push({ p: [...at], v: [0.25 * (dice() - 0.5), speed, 0.25 * (dice() - 0.5)], size, age: 0, life: life * (0.8 + 0.4 * dice()), thick, id: dice() * 9 }); // prettier-ignore
    },
    step(dt) {
      for (let i = list.length; i--;) {
        const q = list[i];
        q.age += dt;
        if (q.age > q.life) {
          list.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-dt * 1.7);
        q.v[1] = 0.45 + (q.v[1] - 0.45) * drag;
        q.v[0] += dt * 0.22;
        for (let k = 0; k < 3; k++) q.p[k] += q.v[k] * dt;
        q.size += dt * 0.42;
      }
    },
    draw(v) {
      if (!list.length) return;
      // the furthest first
      const e = v.eye,
        far = (q) => (q.p[0] - e[0]) ** 2 + (q.p[1] - e[1]) ** 2 + (q.p[2] - e[2]) ** 2;
      list.sort((a, b) => far(b) - far(a));
      list.forEach((q, i) => {
        const k = q.age / q.life;
        data.set([...q.p, q.size, q.thick * Math.min(1, q.age * 12) * (1 - k) ** 1.4, 0, q.id, 0], i * 8);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, store);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, list.length * 8));
      kit.use(look, v);
      gl.bindVertexArray(all);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length);
    },
  };
}
