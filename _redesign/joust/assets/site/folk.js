/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everybody who came to see it, and the trees behind them. One small figure and one round tree, set down over and over. People
// look, sway, throw their arms up when something happens near them, and a wave runs along the stands.
import { FRAG, VERT, SKY, SHADE, out } from './glsl.js';
import { solids, BYTES } from './solids.js';
import { random, TAU } from './paintbox.js';

const VERTEX = `${VERT}
in vec3 at, way;
in vec4 part; // colours: 0 skin, 1 coat, 2 hat, 3 an arm, 4 a tree, 5 its trunk
in vec4 here, who; // place and turn | coat, hat, how lively, size
uniform float time;
uniform vec4 joy; // where something happens, and how much
uniform float glad; // everywhere
out vec3 p;
out vec3 n;
out vec3 c;
out float tree;
vec3 dye(float k) {
  k = floor(k + 0.5);
  if (k < 1.0) return vec3(0.62, 0.05, 0.06);
  if (k < 2.0) return vec3(0.05, 0.14, 0.42);
  if (k < 3.0) return vec3(0.82, 0.5, 0.08);
  if (k < 4.0) return vec3(0.05, 0.28, 0.16);
  if (k < 5.0) return vec3(0.8, 0.72, 0.52);
  if (k < 6.0) return vec3(0.34, 0.07, 0.24);
  if (k < 7.0) return vec3(0.16, 0.42, 0.55);
  return vec3(0.72, 0.24, 0.08);
}
void main() {
  float is = floor(part.x + 0.5), live = who.z;
  vec3 q = at;
  tree = step(4.0, is);
  if (is < 4.0) {
    float d = distance(here.xyz, joy.xyz), up = clamp(glad + joy.w * exp(-d * d * 0.012), 0.0, 1.0);
    // a wave goes through the rows every ten seconds
    float w = fract(here.z * 0.011 + time * 0.1) - 0.5;
    up = max(up, 0.85 * exp(-w * w * 900.0));
    up *= 0.55 + 0.45 * live;
    float hop = abs(sin(time * (5.0 + 2.0 * live) + live * 40.0)) * up;
    if (is == 3.0) {
      // arms hang, or go up and wave
      float side = sign(q.x), a = up * (2.5 + 0.3 * sin(time * 9.0 + live * 30.0));
      vec2 r = vec2((abs(q.x) - 0.17), q.y - 0.68);
      q.xy = vec2(side * (0.17 + r.x * cos(a) - r.y * sin(a)), 0.68 + r.x * sin(a) + r.y * cos(a));
    }
    q.y += hop * 0.16;
    q.x += sin(time * (0.8 + live) + live * 20.0) * 0.04 * q.y;
    q *= 0.95 + 0.2 * live;
    // some sit, some stand
    q.y -= step(0.45, fract(live * 7.7)) * 0.3 * (1.0 - up);
  } else {
    q *= who.w;
    q.xz += sin(time * 0.7 + here.x + at.y * 2.0) * 0.012 * who.w * at.y;
  }
  float a = here.w, s = sin(a), k = cos(a);
  mat2 m = mat2(k, -s, s, k);
  q.xz = m * q.xz;
  p = q + here.xyz;
  n = way;
  n.xz = m * n.xz;
  c = is == 0.0 ? mix(vec3(0.78, 0.46, 0.3), vec3(0.3, 0.14, 0.08), step(0.6, fract(live * 13.0))) : is == 1.0 || is == 3.0 ? dye(who.x) : is == 2.0 ? dye(who.y) : is == 4.0 ? mix(vec3(0.06, 0.15, 0.03), vec3(0.2, 0.27, 0.05), live) * (0.55 + 0.75 * at.y) : vec3(0.16, 0.09, 0.05);
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec3 c;
in float tree;
out vec4 o;
uniform vec3 eye;
uniform sampler2D air;
${SKY}
${out(fine)}
${SHADE(fine)}
void main() {
  vec3 to = p - eye, N = normalize(n);
  float away = length(to);
  vec3 d = to / away, body = c;
  if (tree > 0.5) {
    vec2 g = texture(air, p.xy * 0.11 + p.zx * 0.09).rg - 0.5;
    N = normalize(N + vec3(g.x, g.y, -g.x) * 2.2);
    body *= 0.8 + 1.2 * g.y + g.x;
  }
  float nl = max(0.0, dot(N, sun) * 0.8 + 0.2), open = shaded(p + N * 0.05);
  vec3 light = sunCol * nl * open + mix(earth, mix(skyLow, skyHigh, 0.55) * 0.5, N.y * 0.5 + 0.5);
  float f = 1.0 - max(0.0, dot(N, -d));
  o = give(far(body * light + skyLow * f * f * f * 0.12, d, away), away);
}`;
const ONLY = `${FRAG}
out vec4 o;
void main() { o = vec4(1.0); }`;

export function folk(kit, { fine, seats, trees, shades }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'way', 'part', 'here', 'who']),
    only = kit.program(ONLY, VERTEX.replace(/out (vec3 [pnc]|float tree);/g, '$1;'), ['at', 'way', 'part', 'here', 'who']); // prettier-ignore
  const g = solids(3000),
    dice = random(9),
    r = fine ? 8 : 4;
  const part = (k) => g.look({ a: [k, 0, 0], b: [0, 0, 0], kind: 0 });
  g.group('man');
  part(1);
  g.pipe(fine ? [[0, 0, 0], [0, 0.4, 0], [0, 0.72, 0]] : [[0, 0, 0], [0, 0.72, 0]], (t) => 0.22 - 0.09 * t, { round: r, ends: false }); // prettier-ignore
  part(0);
  g.egg([0, 0.92, 0], [0.115, 0.14, 0.12], { fine: fine ? 6 : 4 });
  part(2);
  g.pipe(fine ? [[0, 0.96, -0.01], [0, 1.02, -0.02], [0, 1.14, -0.05]] : [[0, 0.96, -0.01], [0, 1.16, -0.05]], (t) => 0.135 - (fine ? 0.09 : 0.12) * t, { round: r, ends: fine }); // prettier-ignore
  part(3);
  for (const x of [-1, 1]) g.pipe([[0.17 * x, 0.68, 0], [0.24 * x, 0.36, 0.05]], 0.045, { round: fine ? 4 : 3, ends: false }); // prettier-ignore
  g.group('tree');
  part(5);
  g.pipe([[0, 0, 0], [0, 0.4, 0]], 0.03, { round: 4, ends: false }); // prettier-ignore
  part(4);
  for (const [x, y, z, s] of fine
    ? [
        [0, 0.62, 0, 0.36],
        [0.2, 0.5, 0.1, 0.24],
        [-0.2, 0.52, -0.05, 0.25],
        [0.02, 0.84, 0.03, 0.23],
      ]
    : [[0, 0.62, 0, 0.42]])
    // prettier-ignore
    g.egg([x, y, z], [s, s * 0.95, s], { fine: fine ? 7 : 4 });
  g.group('');

  // from the far end to the near one, so that whoever is behind the eye can be left out
  const far = (a, b) => a[2] - b[2];
  seats.sort(far);
  trees.sort(far);
  const crowd = seats.flatMap(([x, y, z, turn, live]) => [x, y, z, turn + (dice() - 0.5) * 0.7, Math.floor(dice() * 8), Math.floor(dice() * 8), live, 1]); // prettier-ignore
  const wood = trees.flatMap(([x, y, z, s, live]) => [x, y - 0.3, z, live * TAU, 0, 0, live, s]);
  const make = (name, numbers) => {
    const all = gl.createVertexArray();
    gl.bindVertexArray(all);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    for (const [i, n, kind, norm, from] of [[0, 3, gl.FLOAT, false, 0], [1, 3, gl.BYTE, true, 12], [2, 4, gl.UNSIGNED_BYTE, false, 16]]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, kind, norm, BYTES, from);
    } // prettier-ignore
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
    for (const [i, from] of [[3, 0], [4, 16]]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, from);
      gl.vertexAttribDivisor(i, 1);
    } // prettier-ignore
    gl.bindVertexArray(null);
    const [first, many] = g.groups[name];
    return (z) => {
      let n = numbers.length / 8;
      while (n && numbers[(n - 1) * 8 + 2] > z) n--;
      gl.bindVertexArray(all);
      if (n) gl.drawElementsInstanced(gl.TRIANGLES, many, gl.UNSIGNED_INT, first * 4, n);
    };
  };
  const corners = gl.createBuffer(),
    order = gl.createBuffer();
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STATIC_DRAW);
  const people = make('man', crowd),
    woods = make('tree', wood);
  return {
    draw(v) {
      shades.use(look, v);
      people(v.eye[2] + 3);
      woods(v.eye[2] + 3);
    },
    shadow(v) {
      kit.use(only, v);
      people(1e3);
    },
  };
}
