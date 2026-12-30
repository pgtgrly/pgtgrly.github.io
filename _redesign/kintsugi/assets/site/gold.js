/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The gold in the cracks: a band that stands up a little, creeps along each crack from the middle of the plate, and goes on
// glowing when the lamp is out. The cracks that a finger makes are in here too: black at first, then they fill.
import { FRAG, VERT, TURN, AROUND, out } from './glsl.js';
import { ribbon, dome } from './plate.js';

const KEPT = 40, // cracks from a finger that stay
  ROOM = 560; // points for each

// how gold looks, wherever it lies
export const METAL = `
const vec3 GOLD = vec3(1.0, 0.71, 0.29);
vec3 metal(vec3 p, vec3 n, vec3 d, float rough) {
  float f = pow5(1.0 - clamp(dot(n, -d), 0.0, 1.0));
  vec3 tint = mix(GOLD, vec3(1.0, 0.93, 0.78), f), m = reflect(d, n), l = lamp - p;
  float k = 90000.0 / dot(l, l);
  // it makes everything that it mirrors golden, a blue window as well
  vec3 e = room(p, m, 1.5 + rough * 4.0) * 1.35 + lampSeen(p, m, 0.05 + rough * 0.3);
  vec3 c = tint * vec3(1.0, 0.88, 0.66) * mix(e, vec3(dot(e, vec3(0.3, 0.55, 0.15))), 0.75), warm = mix(lampCol, vec3(dot(lampCol, vec3(0.45, 0.45, 0.1))), 0.55);
  return c + tint * warm * k * (0.12 + 0.34 * max(0.0, dot(n, normalize(l)))) + tint * 0.12 * sky(0.4) * (0.5 + 0.5 * n.z);
}
`;
const VERTEX = `${VERT}
${TURN}
in vec4 at, more, when; // place, across | way across, bold, piece | order in the name, how far the gold has to come, born, drop
uniform sampler2D poses;
uniform float fill, night, now, pen;
out vec3 p;
out vec3 n;
out vec4 how; // across, bold, order, how much gold
void main() {
  int i = int(more.w + 0.5);
  vec4 a = texelFetch(poses, ivec2(0, i), 0), b = texelFetch(poses, ivec2(1, i), 0), c = texelFetch(poses, ivec2(2, i), 0);
  float mine = step(0.0, when.z), old = now - when.z;
  // a finger's crack runs first, dark and thin, and the gold comes after it
  float run = mine > 0.5 ? smoothstep(0.0, 0.05, old * 5.0 - when.y) : 1.0;
  float ahead = mine > 0.5 ? (old - 0.55) * 1.7 - when.y : (fill - when.y) * 0.12;
  float gold = smoothstep(0.0, 0.3, ahead), name = step(0.99, more.z);
  // before the name is written its cracks are thinner than all the others
  float wide = mix(mix(0.55 + 0.45 * more.z, mine > 0.5 ? 0.8 : 0.42 - 0.2 * name, night), 1.3, name * night * smoothstep(0.0, 0.03, pen - when.x));
  wide *= 1.0 + 0.22 * sin(at.x * 0.9 + at.y * 1.3) * sin(at.x * 0.37 - at.y * 0.61) + 0.5 * exp(-ahead * ahead * 30.0) * gold;
  wide = mix(0.16, wide * mix(1.0, 1.15, when.w), gold) * run;
  float v = at.w, up = sqrt(max(0.0, 1.0 - v * v));
  // what a finger made runs over the edges of the glaze as well, so it lies a little higher
  vec3 rest = vec3(at.xy + more.xy * v * wide, at.z + up * wide * 0.62 * gold + 0.4 * mine);
  p = turned(a, (rest - c.xyz) * b.w) + b.xyz;
  n = turned(a, vec3(more.xy * v, 0.25 + up));
  how = vec4(v, more.z, when.x, gold);
  gl_Position = seen(p);
  // a straight piece of gold on a bent plate would dip under the glaze here and there
  gl_Position.z -= mix(0.0001, 0.0004, mine) * gl_Position.w;
  if (mine < 0.5 && gold <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec3 n;
in vec4 how;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float night, ember, pen, time;
${AROUND}
${METAL}
${out(fine)}
void main() {
  vec3 d = normalize(p - eye), N = normalize(n);
  vec2 w = texture(tile, p.xz * 0.09 + p.y * 0.07).rg - 0.5;
  N = normalize(N + vec3(w.x, w.y, w.x) * 0.5);
  vec3 c = metal(p, N, d, 0.12);
  // in the dark it glows by itself, first where the hand began to write
  float name = step(0.99, how.y), mine = step(0.7, how.y) * (1.0 - name), written = mix(1.0, smoothstep(0.0, 0.05, pen - how.z), name);
  float core = pow(1.0 - how.x * how.x, 1.6), beaten = 0.5 + 1.0 * texture(tile, p.xy * 0.035 + p.z * 0.02).g;
  float glint = exp(-pow((fract(time * 0.11) * 1.5 - 0.2 - how.z) * 16.0, 2.0)) * name;
  c += ember * (0.2 + 0.8 * name + 0.55 * mine) * written * beaten * vec3(1.0, 0.52, 0.14) * (0.16 + 1.0 * core + 0.7 * w.x * core + 1.8 * glint);
  c = mix(vec3(0.012, 0.009, 0.008), c, smoothstep(0.0, 0.5, how.w));
  o = give(c, 1.0);
}`;

export function gold(kit, { fine, band }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'more', 'when']),
    all = gl.createVertexArray(),
    data = gl.createBuffer(),
    index = gl.createBuffer(),
    first = band.many,
    start = band.index.length;
  const most = first + KEPT * ROOM;
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, data);
  gl.bufferData(gl.ARRAY_BUFFER, most * 48, gl.DYNAMIC_DRAW);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(band.data));
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, (start + KEPT * ROOM * 5) * 4, gl.DYNAMIC_DRAW);
  gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, new Uint32Array(band.index));
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16);
  }
  gl.bindVertexArray(null);
  let made = 0;
  return {
    get cracks() {
      return made;
    },
    // a crack from a finger: { at, id, lines: [{ line: [[x, y], …], far, id }] }. far: how far from the finger a line begins
    crack({ at, id, lines }, now) {
      const g = { data: [], index: [], many: 0 },
        slot = made++ % KEPT;
      dome(g, at, { bold: 0.9, order: 0, from: 0, id, born: now });
      for (const { line, far: begins = 0, id: on = id } of lines) {
        let far = begins * 0.03;
        const from = line.map(
          (p, i) => (far += i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) * 0.03 : 0),
        );
        if (g.many + line.length * 5 <= ROOM)
          ribbon(g, line, { bold: 0.9, order: 0, from, id: on, born: now });
      }
      while (g.index.length < ROOM * 5) g.index.push(0);
      const begin = first + slot * ROOM;
      gl.bindBuffer(gl.ARRAY_BUFFER, data);
      gl.bufferSubData(gl.ARRAY_BUFFER, begin * 48, new Float32Array(g.data));
      gl.bindVertexArray(all);
      gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, (start + slot * ROOM * 5) * 4, new Uint32Array(g.index.slice(0, ROOM * 5).map((i) => i + begin))); // prettier-ignore
      gl.bindVertexArray(null);
    },
    // `cracks` false: only the ones that a finger made
    draw(v, cracks = true) {
      kit.use(look, v);
      gl.bindVertexArray(all);
      const own = Math.min(KEPT, made) * ROOM * 5;
      if (cracks) gl.drawElements(gl.TRIANGLES, start + own, gl.UNSIGNED_INT, 0);
      else if (own) gl.drawElements(gl.TRIANGLES, own, gl.UNSIGNED_INT, start * 4);
    },
  };
}
