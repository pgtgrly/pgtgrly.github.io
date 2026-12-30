/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pieces that the words are written on. Each is broken a little larger than its words, floats close to the eye and goes
// along with them. Drawn last, straight onto the page, so the words stay sharp and dark on white whatever the lens does.
import { FRAG, AROUND, DONE } from './glsl.js';
import { METAL } from './gold.js';
import { random, hypot, max } from './paintbox.js';

const THICK = 15, // px
  AWAY = 60; // how far in front of the eye
const VERTEX = `#version 300 es
precision highp float;
in vec4 at, more; // px from the middle of the words, y up, z towards the eye, how far from the edge | the way out, 1 on the glaze
uniform vec4 rows[4];
uniform vec3 mid, right, up, front;
uniform float px;
out vec3 p;
out vec4 how;
out vec4 way;
void main() {
  p = mid + (right * at.x + up * at.y - front * at.z) * px;
  how = at;
  way = vec4(right * more.x + up * more.y - front * more.z, more.w);
  vec4 q = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec4 how;
in vec4 way;
out vec4 o;
uniform vec3 eye, card;
uniform sampler2D tile, band;
uniform vec2 half1;
uniform vec4 line1; // the mended corner: a place on the line, and the way it runs
uniform float which, bright;
${AROUND}
${METAL}
${DONE}
void main() {
  vec3 d = normalize(p - eye), N = normalize(way.xyz);
  vec2 q = how.xy;
  float in1 = how.w, face = way.w;
  vec3 g = texture(tile, q * 0.0021 + which * 0.37).rgb, g2 = texture(tile, q * 0.017 + how.z * 0.02).rgb;
  vec3 white = vec3(0.90, 0.905, 0.89), c;
  if (face > 0.5) {
    // the glaze bends down to the break, and has jumped off it here and there
    float chip = smoothstep(5.0, 3.4, in1 + (g2.g - 0.5) * 9.0);
    vec3 n = normalize(N + (g - 0.5).x * 0.06 - 0.5 * exp(-in1 * 0.16) * N);
    // a strip of the country from the rim, along the foot
    float y = (q.y + half1.y) / 96.0;
    float ink = 0.0;
    if (y < 1.0) ink = texture(band, vec2(q.x / 1536.0 + which * 0.217, clamp(y, 0.0, 1.0) * 0.8 + 0.02)).r * smoothstep(1.0, 0.8, y);
    ink *= 0.62 + 0.76 * (g2.g * 0.6 + g2.r * 0.4);
    float light = 0.95 + 0.1 * (q.y / half1.y) * 0.5 + (g.g - 0.5) * 0.05;
    c = white * card * light * exp(-ink * vec3(4.3, 2.65, 0.72));
    vec3 m = reflect(d, normalize(n + vec3(g.r - 0.5, 0.0, g.g - 0.5) * 0.05));
    c += min(room(p, m, 1.6) * 0.05, vec3(0.1)) + min(lampSeen(p, m, 0.03) * 0.04, vec3(0.5));
    c = mix(c, vec3(0.84, 0.8, 0.73) * card * (0.7 + 0.4 * g2.r), chip);
    c *= 1.0 - 0.12 * exp(-in1 * 0.1);
    // gold where a corner came off
    vec2 r = q - line1.xy;
    float along = dot(r, line1.zw), off = dot(r, vec2(-line1.w, line1.z)) + (texture(tile, vec2(along * 0.0016, which * 0.2)).r - 0.5) * 34.0 + (texture(tile, vec2(along * 0.012, which * 0.3)).g - 0.5) * 7.0;
    float wide = 2.1 + 1.6 * (texture(tile, vec2(along * 0.006, 0.7)).g - 0.4), v = off / wide;
    if (abs(v) < 1.4) {
      vec3 n2 = normalize(N + (vec3(1.0, 0.0, 0.0) * -line1.w + vec3(0.0, 1.0, 0.0) * line1.z) * v * 0.9 + (g2 - 0.5) * 0.4);
      c = mix(c, metal(p, n2, d, 0.3) * 0.55 + vec3(0.62, 0.32, 0.07) * card * (0.55 + 0.6 * sqrt(max(0.0, 1.0 - v * v))), smoothstep(1.15, 0.85, abs(v)));
    }
  } else {
    float deep = -how.z / ${THICK.toFixed(1)}, skin = smoothstep(0.14, 0.09, deep) + smoothstep(0.88, 0.93, deep);
    N = normalize(N + (g2 - 0.5) * 0.9);
    float up1 = 0.5 + 0.5 * dot(N, vec3(0.0, 1.0, 0.0));
    c = vec3(0.86, 0.8, 0.72) * card * (0.3 + 0.55 * up1) * (0.75 + 0.5 * g2.g);
    c = mix(c, vec3(0.62, 0.72, 0.72) * card * (0.5 + 0.5 * up1), skin * 0.7);
  }
  o = vec4(film(c), 1.0);
}`;

// an outline that was never drawn: some long breaks and some short ones, all of them outside the words
function outline(w, h, seed) {
  const dice = random(seed),
    x = w / 2,
    y = h / 2,
    sx = Math.min(9, w * 0.02),
    sy = 26;
  const rough = [];
  const side = (a, b, out, most, many) => {
    for (let i = 0; i < many; i++) {
      const t = (i + (i ? 0.7 * dice() - 0.35 : 0)) / many,
        k = i ? dice() * most : most * 0.4 * dice();
      rough.push([a[0] + (b[0] - a[0]) * t + out[0] * k, a[1] + (b[1] - a[1]) * t + out[1] * k]);
    }
  };
  side([-x, -y], [x, -y], [0, -1], sy, 4);
  side([x, -y], [x, y], [1, 0], sx, 4);
  side([x, y], [-x, y], [0, 1], sy, 4);
  side([-x, y], [-x, -y], [-1, 0], sx, 4);
  // each break wanders a little
  return rough.flatMap((a, i) => {
    const b = rough[(i + 1) % rough.length],
      long = hypot(b[0] - a[0], b[1] - a[1]),
      many = max(1, Math.round(long / 26));
    return Array.from({ length: many }, (_, k) => {
      const t = k / many,
        j = k ? (dice() - 0.5) * 5 : 0;
      return [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / long) * j, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / long) * j];
    });
  });
}

export function slabs(kit, { fine }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at', 'more']);
  return {
    // a piece for an element of this size
    make(w, h, which, old) {
      if (old && Math.abs(old.w - w) < 1 && Math.abs(old.h - h) < 1) return old;
      const ring = outline(w, h, which * 71 + 5),
        n = ring.length,
        data = [],
        sides = [],
        top = [];
      let many = 0;
      const put = (...v) => {
        data.push(...v);
        return many++;
      };
      const out = ring.map((p, i) => {
        const a = ring[(i - 1 + n) % n],
          b = ring[(i + 1) % n],
          l = hypot(b[0] - a[0], b[1] - a[1]);
        return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      });
      ring.forEach((p, i) => {
        const k = (i + 1) % n,
          b = ring[k],
          l = hypot(b[0] - p[0], b[1] - p[1]) || 1,
          o = [(b[1] - p[1]) / l, -(b[0] - p[0]) / l];
        const q = [[p, 0], [b, 0], [p, -THICK], [b, -THICK]].map(([v, z]) => put(...v, z, 0, ...o, 0, 0)); // prettier-ignore
        sides.push(q[0], q[1], q[2], q[2], q[1], q[3]);
      });
      // the glaze: the edge, a line 22 px inside, and the rest
      const rim = ring.map((p, i) => put(...p, 0, 0, out[i][0] * 0.4, out[i][1] * 0.4, 1, 1)),
        inner = ring.map((p, i) => put(p[0] - out[i][0] * 22, p[1] - out[i][1] * 22, 0, 22, 0, 0, 1, 1)),
        middle = put(0, 0, 0, 99, 0, 0, 1, 1);
      ring.forEach((_, i) => {
        const k = (i + 1) % n;
        top.push(rim[i], rim[k], inner[i], inner[i], rim[k], inner[k], inner[i], inner[k], middle);
      });
      const s = old ?? { all: gl.createVertexArray(), data: gl.createBuffer(), index: gl.createBuffer() };
      gl.bindVertexArray(s.all);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.data);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([...sides, ...top]), gl.STATIC_DRAW);
      for (let i = 0; i < 2; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      }
      gl.bindVertexArray(null);
      return Object.assign(s, { w, h, which, many: sides.length + top.length });
    },
    // x and y: its middle in the window, in px
    draw(s, { x, y, W, H, eye, v }) {
      const px = (2 * eye.high * AWAY) / H;
      kit.use(look, {
        ...v,
        mid: eye.place((x / W) * 2 - 1, 1 - (y / H) * 2, AWAY),
        right: eye.right,
        up: eye.up,
        front: eye.front,
        px,
        half1: [s.w / 2, s.h / 2],
        which: s.which,
        line1: [s.w / 2 - 40, s.h / 2 - 10, 0.55, -0.835],
      });
      gl.bindVertexArray(s.all);
      gl.drawElements(gl.TRIANGLES, s.many, gl.UNSIGNED_SHORT, 0);
    },
  };
}
