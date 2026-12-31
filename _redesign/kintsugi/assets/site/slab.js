/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pieces that the words are written on. Each is broken a little larger than its words, floats close to the eye and goes
// along with them. Drawn last, straight onto the page, so the words stay sharp and dark on white whatever the lens does.
import { FRAG, AROUND, DONE } from './glsl.js';
import { METAL } from './gold.js';
import { random, hypot, max } from './paintbox.js';

const THICK = 17, // px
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
  // seen a little from above and from the left, so that one sees how thick it is
  p = mid + (right * (at.x - at.z * 0.34) + up * (at.y + at.z * 0.9) - front * at.z) * px;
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
uniform vec3 right1, up1, front;
uniform vec4 hits[3]; // where a finger was: x, y, seconds since, which star
uniform float many; // how many of them there are, the last ones
uniform vec4 line1; // the mended corner: a place on the line, and the way it runs
uniform float which;
const float THICK = ${THICK.toFixed(1)};
${AROUND}
${METAL}
${DONE}
// cracks from a finger: five rays, each with a way of its own. x: how far from the nearest, y: how far out on it
vec2 star(vec2 q, vec4 at) {
  vec2 r = q - at.xy;
  float l = length(r), best = 99.0;
  if (l > 210.0) return vec2(99.0, l);
  for (float i = 0.0; i < 5.0; i++) {
    float a = at.w + i * 1.2566 + 0.8 * sin(i * 7.1 + at.w * 3.0);
    vec2 e = vec2(cos(a), sin(a));
    float along = dot(r, e), off = dot(r, vec2(-e.y, e.x));
    if (along < 0.0 || along > 90.0 + 110.0 * fract(at.w * 3.7 + i * 0.37)) continue;
    off += (texture(tile, vec2(along * 0.0031 + i * 0.21, at.w)).r - 0.5) * 46.0 * smoothstep(0.0, 60.0, along) + (texture(tile, vec2(along * 0.021, at.w + i * 0.13)).g - 0.5) * 7.0 * smoothstep(0.0, 9.0, along);
    best = min(best, abs(off));
  }
  return vec2(best, l);
}
void main() {
  vec3 d = normalize(p - eye), N = normalize(way.xyz);
  vec2 q = how.xy;
  float in1 = how.w, face = way.w;
  vec3 g = texture(tile, q * 0.0021 + which * 0.37).rgb, g2 = texture(tile, q * 0.017 + how.z * 0.02).rgb;
  vec3 c;
  if (face > 0.5) {
    // the glaze bends down to the break, and has jumped off it here and there
    float chip = smoothstep(2.4, 1.4, in1 - 5.0 * smoothstep(0.66, 0.8, g2.r));
    vec3 n = normalize(N * (1.0 + 1.6 * exp(-in1 * 0.22)) - front);
    n = normalize(n + right1 * (g.r - 0.5) * 0.05 + up1 * (g.g - 0.5) * 0.05);
    // a strip of the country from the rim, along the foot
    float y = (q.y + half1.y) / 104.0, ink = 0.0;
    if (y < 1.0) ink = texture(band, vec2(q.x / 1536.0 + which * 0.217, clamp(y, 0.0, 1.0) * 0.8 + 0.02)).r * smoothstep(1.0, 0.8, y);
    ink *= 0.62 + 0.76 * (g2.g * 0.6 + g2.r * 0.4);
    // two lines from the brush, all the way round
    float brush = smoothstep(1.7, 0.7, abs(in1 - 12.5 + (g.g - 0.5) * 3.0)) + 0.6 * smoothstep(1.0, 0.3, abs(in1 - 17.5 + (g.g - 0.5) * 3.0));
    ink = max(ink, brush * (0.45 + 0.6 * g2.g));
    float light = 0.80 + 0.12 * (q.y / half1.y) + 0.06 * (q.x / half1.x) + (g.g - 0.5) * 0.05;
    c = vec3(0.90, 0.91, 0.90) * card * light * exp(-ink * vec3(4.6, 2.9, 0.8));
    // the window in the glaze. It slides over it while the page goes by
    vec3 m = reflect(d, normalize(n + up1 * 0.16 - right1 * 0.1));
    float f = 0.05 + 0.6 * smoothstep(16.0, 0.0, in1);
    c += min(mirror(p, m, 1.2) * f * 0.5, vec3(0.16) + 0.5 * smoothstep(9.0, 2.0, in1))${fine ? ' + min(lampSeen(p, m, 0.03) * f, vec3(0.6))' : ''};
    c = mix(c, vec3(0.86, 0.82, 0.75) * card * (0.62 + 0.4 * g2.r), chip);
    // gold where a corner came off
    vec2 r = q - line1.xy;
    float along = dot(r, line1.zw);
    vec2 w1 = texture(tile, vec2(along * 0.0016, which * 0.2)).rg - 0.5;
    float v = (dot(r, vec2(-line1.w, line1.z)) + w1.r * 44.0 + w1.g * 6.0) / (2.3 + 1.4 * w1.g), old = 1.0;
    // and where a finger was: dark for a moment, then the gold comes
    for (int i = 3 - int(many); i < 3; i++) {
      vec2 s = star(q, hits[i]);
      float run = smoothstep(0.0, 24.0, hits[i].z * 1900.0 - s.y), gold = smoothstep(0.0, 30.0, (hits[i].z - 0.5) * 260.0 - s.y);
      float w = s.x / mix(0.7, 1.9, gold);
      if (w < abs(v) && run > 0.0) { v = w; old = gold; }
    }
    if (abs(v) < 1.4) {
      vec3 n2 = normalize(N + (right1 * -line1.w + up1 * line1.z) * v * 0.9 + (g2 - 0.5) * 0.4);
      vec3 au = ${fine ? 'metal(p, n2, d, 0.3) * 0.5' : 'vec3(0.3, 0.2, 0.06) * (0.4 + n2.y)'} + vec3(0.66, 0.36, 0.08) * card * (0.5 + 0.7 * sqrt(max(0.0, 1.0 - v * v)));
      c = mix(c, mix(vec3(0.05, 0.04, 0.05), au, old), smoothstep(1.15, 0.85, abs(v)));
    }
  } else {
    // the break: clay like sugar between two skins of glaze
    float deep = -how.z / THICK, skin = smoothstep(0.12, 0.07, deep) + smoothstep(0.9, 0.94, deep);
    N = normalize(N + (g2 - 0.5) * 0.9);
    float up2 = 0.5 + 0.5 * dot(N, vec3(0.0, 1.0, 0.0));
    c = vec3(0.92, 0.87, 0.80) * card * (0.4 + 0.5 * up2) * (0.72 + 0.5 * g2.g);
    c = mix(c, vec3(0.72, 0.82, 0.84) * card * (0.42 + 0.5 * up2), skin * 0.8);
  }
  o = vec4(film(c), 1.0);
}`;

// an outline that was never drawn: some long breaks and some short ones, all of them outside the words
function outline(w, h, seed) {
  const dice = random(seed),
    x = w / 2,
    y = h / 2,
    sx = Math.min(9, w * 0.02),
    sy = 34;
  const rough = [];
  const side = (a, b, out, most, many) => {
    for (let i = 0; i < many; i++) {
      const t = (i + (i ? 0.7 * dice() - 0.35 : 0)) / many,
        k = i ? dice() * most : most * 0.4 * dice();
      rough.push([a[0] + (b[0] - a[0]) * t + out[0] * k, a[1] + (b[1] - a[1]) * t + out[1] * k]);
    }
  };
  side([-x, -y], [x, -y], [0, -1], sy, 3);
  side([x, -y], [x, y], [1, 0], sx, 3);
  side([x, y], [-x, y], [0, 1], sy, 3);
  side([-x, y], [-x, -y], [-1, 0], sx, 3);
  // each break is a shallow bow that wanders a little
  return rough.flatMap((a, i) => {
    const b = rough[(i + 1) % rough.length],
      long = hypot(b[0] - a[0], b[1] - a[1]),
      many = max(1, Math.round(long / 22)),
      bow = (dice() - 0.5) * Math.min(12, long * 0.05);
    return Array.from({ length: many }, (_, k) => {
      const t = k / many,
        j = k ? (dice() - 0.5) * 1.6 + bow * 4 * t * (1 - t) : 0;
      return [
        a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / long) * j,
        a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / long) * j,
      ];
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
      return Object.assign(s, {
        w,
        h,
        which,
        hits: old?.hits ?? [
          [0, 0, 1e9, 0],
          [0, 0, 1e9, 0],
          [0, 0, 1e9, 0],
        ],
        many: sides.length + top.length,
      });
    },
    // a finger, so many px from the middle
    hit(s, x, y, now) {
      s.hits = [...s.hits.slice(1), [x, y, now, (x * 0.37 + y * 0.71 + now) % 6]];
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
        right1: eye.right,
        up1: eye.up,
        line1: s.w > 300 ? [s.w / 2 - 44, s.h / 2 - 10, 0.6, -0.8] : [9e3, 0, 1, 0],
        many: s.hits.filter((h) => h[2] < 1e8).length,
        hits: s.hits.flatMap(([a, b, born, star]) => [a, b, v.now - born, star]),
      });
      gl.bindVertexArray(s.all);
      gl.drawElements(gl.TRIANGLES, s.many, gl.UNSIGNED_SHORT, 0);
    },
  };
}
