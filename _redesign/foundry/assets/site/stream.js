/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Iron on its way through the air and along the troughs between two boxes: a band along a path, as thick as the path says,
// that always turns its broad side to the eye. The path is sent to the card once. What moves is a number, how far the head
// has got, and the noise that runs down with it.
import { FRAG, HOT, LIGHT, VERT, out } from './glsl.js';
import { hypot } from './paintbox.js';

const BAND = `${VERT}
in vec3 at, dir;
in vec4 how; // which side, how far along, how wide, how loose
uniform vec3 eye;
uniform vec3 shift;
uniform float small;
out vec3 q;
out vec3 p;
out float wide1;
void main() {
  vec3 v = small == 1.0 ? vec3(0, 0, -1) : normalize(at + shift - eye);
  vec3 s = normalize(cross(dir, v) + vec3(1e-4, 0, 0));
  p = at + shift + s * how.x * how.z * AROUND;
  q = vec3(how.x * AROUND, how.y, how.w);
  wide1 = how.z;
  gl_Position = seen(p);
}`;
const PAINT = (fine) => `${FRAG}
in vec3 q, p;
in float wide1;
out vec4 o;
${HOT}${LIGHT}${out(fine)}
uniform sampler2D crust;
uniform float px, time, head, tail, small, heat;
void main() {
  float run = q.y - time * 620.0 * px;
  vec4 n = texture(crust, vec2(q.x * 0.11 + 0.2, run / (560.0 * px))), m = texture(crust, vec2(q.x * 0.3 + 0.7, run / (170.0 * px)));
  float w = 1.0 - q.z * 0.32 + (n.a - 0.5) * (0.5 + q.z * 1.1) + (m.b - 0.5) * 0.35;
  float x = abs(q.x) / max(w, 0.05), soft = fwidth(q.x) * 1.4;
  float a = smoothstep(1.0 + soft, 1.0 - soft, x);
  // further down it tears into drops
  a *= smoothstep(-0.1, 0.12, m.a + 0.62 - q.z * 0.95 - x * x * 0.2);
  a *= smoothstep(0.0, 9.0 * px, head - q.y - q.x * q.x * wide1 * 0.9) * smoothstep(0.0, 9.0 * px, q.y - tail);
  float t = heat - x * x * 0.10 + (m.a - 0.5) * 0.16 - (1.0 - m.r) * 0.05;
  vec3 c = hot(t);
  if (small > 1.5) {
    // the glow that the eye makes of it. Painted before the iron, and where two parts of a band cross, only the brighter one counts
    float g = 0.8 * exp(-max(abs(q.x) - 0.7, 0.0) * 1.7) * smoothstep(3.4, 1.2, abs(q.x)) * smoothstep(-34.0 * px, 10.0 * px, head - q.y) * smoothstep(-34.0 * px, 10.0 * px, q.y - tail);
    vec3 halo = vec3(1.0, 0.42, 0.10) * g * (0.6 + 0.4 * n.b);
    GIVE
  } else if (small > 0.5) o = vec4(c * WARM * a, a);
  else o = give(c, a);
}`;

// places: [x, y, z, how wide, how loose]. The corners are rounded, and short steps in between make it bend
export function path(places, step) {
  const out = [];
  let long = 0,
    last = null;
  const n = places.length - 1;
  const at = (i, t) => {
    const [a, b, c, d] = [places[Math.max(0, i - 1)], places[i], places[i + 1], places[Math.min(n, i + 2)]];
    return b.map((v, k) => {
      if (k > 2) return v + (c[k] - v) * t;
      const [p, q] = [(c[k] - a[k]) / 2, (d[k] - v) / 2].map((g) => g * 0.8);
      return (2 * v - 2 * c[k] + p + q) * t ** 3 + (-3 * v + 3 * c[k] - 2 * p - q) * t * t + p * t + v;
    });
  };
  for (let i = 0; i < n; i++) {
    const far = hypot(...[0, 1, 2].map((k) => places[i + 1][k] - places[i][k])),
      many = Math.max(1, Math.ceil(far / step));
    for (let j = i ? 1 : 0; j <= many; j++) {
      const q = at(i, j / many);
      if (last) long += hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]);
      out.push({ p: q.slice(0, 3), wide: q[3] ?? 10, loose: q[4] ?? 0, long });
      last = q;
    }
  }
  out.forEach((q, i) => {
    const [a, b] = [out[Math.max(0, i - 1)].p, out[Math.min(out.length - 1, i + 1)].p],
      l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
    q.d = [0, 1, 2].map((k) => (b[k] - a[k]) / l);
  });
  return Object.assign(out, { long });
}

export function streams(kit, { fine }) {
  const { gl } = kit,
    paint = kit.program(
      PAINT(fine).replace(
        'GIVE',
        fine ? 'o = vec4((1.0 - exp(-halo * 0.4 * bright)), 0.0);' : 'o = vec4(film(halo * bright), 0.0);',
      ),
      BAND.replaceAll('AROUND', '3.4'),
      ['at', 'dir', 'how'],
    );
  return {
    band(places, step) {
      const way = path(places, step),
        data = new Float32Array(way.length * 20);
      way.forEach((q, i) =>
        [-1, 1].forEach((side, j) =>
          data.set([...q.p, ...q.d, side, q.long, q.wide, q.loose], i * 20 + j * 10),
        ),
      );
      const vao = gl.createVertexArray(),
        buffer = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      [
        [3, 0],
        [3, 12],
        [4, 24],
      ].forEach(([n, at], i) => {
        // prettier-ignore
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at);
      });
      gl.bindVertexArray(null);
      return {
        way,
        long: way.long,
        vao,
        n: way.length * 2,
        head: -1,
        tail: -1e4,
        heat: 1.06,
        drop() {
          gl.deleteVertexArray(vao);
          gl.deleteBuffer(buffer);
        },
        // the place so far along
        at(d) {
          let i = way.findIndex((q) => q.long >= d);
          if (i < 0) i = way.length - 1;
          return way[i];
        },
      };
    },
    draw(list, common, small = 0) {
      if (!small) {
        gl.blendEquation(gl.MAX);
        this.draw(list, common, 2);
        gl.blendEquation(gl.FUNC_ADD);
      }
      kit.use(paint, { ...common, small, shift: [0, 0, 0], heat: 1.06 });
      for (const b of list) {
        if (!(b.head > 0)) continue;
        gl.uniform1f(paint.where.head.at, b.head);
        gl.uniform1f(paint.where.tail.at, b.tail);
        gl.uniform1f(paint.where.heat.at, b.heat);
        gl.uniform3fv(paint.where.shift.at, b.shift ?? [0, 0, 0]);
        gl.bindVertexArray(b.vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, b.n);
      }
      gl.bindVertexArray(null);
    },
  };
}
