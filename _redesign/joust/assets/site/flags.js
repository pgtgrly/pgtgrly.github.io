/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that flies on a pole or a string. One net of cloth, set down over and over: it swings from its fastening, the
// waves get larger towards the loose end, and the sun shines through it.
import { FRAG, VERT, SKY, SHADE, out } from './glsl.js';
import { ARMS } from './bodies.js';
import { random } from './paintbox.js';

const VERTEX = `${VERT}
in vec2 at; // along the cloth from its pole, and down
in vec4 here, size, a, b; // place, turn | long, high, shape, its own time | two colours, a: how
uniform float time, wind;
uniform vec3 blow; // which way the wind goes
out vec3 p;
out vec3 n;
out vec2 q;
out vec3 c1;
out vec3 c2;
flat out vec2 how;
void main() {
  float t = at.x, l = size.x, h = size.y, own = size.w * 20.0;
  vec3 along, down = vec3(0.0, -1.0, 0.0);
  if (size.z > 1.5) {
    // a small one on a string: it hangs, and is pointed below
    float w = sin(time * 3.1 + own + here.x) * 0.5 * wind;
    p = here.xyz + vec3((at.x - 0.5) * l * (1.0 - at.y), -at.y * h * cos(w), at.y * h * sin(w));
    n = normalize(vec3(0.0, sin(w), cos(w)));
  } else {
    vec3 way = normalize(vec3(blow.x, 0.0, blow.z)), side = vec3(-way.z, 0.0, way.x);
    float k = time * (4.2 + size.w) * (0.6 + 0.4 * wind) + own, f = 7.5 / l * 1.6;
    float d = t * l;
    float wave1 = (sin(d * f - k) * 0.13 + sin(d * f * 1.9 - k * 1.3 + at.y * 2.0) * 0.05) * l * 0.55 * t;
    float slope = cos(d * f - k) * 0.13 * f * l * 0.55 * t + 0.13 * sin(d * f - k) * 0.55;
    float fall = d * d / l * (0.34 - 0.26 * wind) + sin(d * f * 0.7 - k * 0.8) * 0.05 * d;
    float high = h * (1.0 - 0.45 * t);
    p = here.xyz + way * d * (0.98 - 0.05 * wind) + side * wave1 + vec3(0.0, -fall - (at.y * high + 0.18 * h * t), 0.0);
    n = normalize(side - way * slope + vec3(0.0, 0.15 * sin(k + at.y * 3.0), 0.0));
  }
  q = at;
  c1 = a.rgb * a.rgb;
  c2 = b.rgb * b.rgb;
  how = vec2(a.w * 255.0, size.z);
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec2 q;
in vec3 c1;
in vec3 c2;
flat in vec2 how;
out vec4 o;
uniform vec3 eye;
${SKY}
${out(fine)}
${SHADE(fine)}
${ARMS}
void main() {
  // cut like a swallow's tail
  if (how.y < 1.5 && q.x > 0.7 + abs(q.y - 0.5) * 0.6) discard;
  vec3 to = p - eye, N = normalize(n);
  float away = length(to);
  vec3 d = to / away;
  if (dot(N, d) > 0.0) N = -N;
  vec3 c = mix(c1, c2, arms(floor(how.x + 0.5), vec2(q.x * 3.0, q.y * 2.0)));
  if (how.y < 1.5) c = mix(c, c2, step(0.42, abs(q.y - 0.5)));
  float nl = dot(N, sun), open = shaded(p);
  vec3 light = sunCol * open * (max(nl, 0.0) * 0.85 + max(-nl, 0.0) * 0.75 + 0.08) + mix(earth, mix(skyLow, skyHigh, 0.55) * 0.5, N.y * 0.5 + 0.6);
  o = give(far(c * light, d, away), away);
}`;

export function flags(kit, { fine, cloth, shades, more = 0 }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'here', 'size', 'a', 'b']);
  const nx = fine ? 18 : 9,
    ny = fine ? 5 : 2,
    net = [],
    order = [],
    dice = random(4);
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= ny; j++) {
      net.push(i / nx, j / ny);
      if (i < nx && j < ny) {
        const k = i * (ny + 1) + j;
        order.push(k, k + 1, k + ny + 1, k + 1, k + ny + 2, k + ny + 1);
      }
    }
  const many = cloth.length + more,
    data = new Float32Array(many * 16);
  const set = (i, { at, size, yaw = 0, look: [a, b], how = 0, shape = 1, own = dice() }) => {
    const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
    data.set([...at, yaw, ...size, shape, own, ...rgb(a), how / 255, ...rgb(b), 1], i * 16);
  };
  cloth.sort((a, b) => a.at[2] - b.at[2]);
  cloth.forEach((q, i) => set(i, q));
  const all = gl.createVertexArray(),
    store = gl.createBuffer();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(net), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i + 1);
    gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16);
    gl.vertexAttribDivisor(i + 1, 1);
  }
  gl.bindVertexArray(null);
  return {
    draw(v) {
      let n = many;
      while (n && data[(n - 1) * 16 + 2] > v.eye[2] + 3) n--;
      if (!n) return;
      shades.use(look, v);
      gl.bindVertexArray(all);
      gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, n);
    },
  };
}
