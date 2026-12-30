/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The kite with the name. The letters are cut out of tissue paper and as tall as the kite is where they stand, so the two
// words are the kite: the first name its upper half, the last name its lower one.
import { FRAG, VERT, SKY, LIGHT, out } from './glsl.js';
import { PAPER } from './kites.js';
import { font } from './faces.js';
import { sin, cos, PI } from './paintbox.js';

// ---- the paper, painted once: colours, borders, letters
const INK = { rose: '#d3084f', wine: '#8c0b3a', blue: '#1b2a93', deep: '#121a5e', sun: '#ffb400', cream: '#fff0c4', leaf: '#00897c', fire: '#ff5a1f' }; // prettier-ignore
export function* painting(rows, size) {
  const e = document.createElement('canvas');
  e.width = e.height = size;
  const c = e.getContext('2d'),
    h = size / 2;
  const half = (up, k, fill) => {
    c.beginPath();
    c.moveTo(h - h * k, h);
    c.lineTo(h, up ? h - h * k : h + h * k);
    c.lineTo(h + h * k, h);
    c.fillStyle = fill;
    c.fill();
  };
  c.fillStyle = INK.sun;
  c.fillRect(0, 0, size, size);
  for (const up of [true, false]) {
    half(up, 0.985, up ? INK.fire : INK.leaf);
    half(up, 0.945, INK.cream);
    half(up, 0.925, up ? INK.rose : INK.blue);
  }
  yield;
  // small leaves along the four edges
  for (const [sx, sy] of [[1, -1], [-1, -1], [1, 1], [-1, 1]])
    for (let i = 0; i < 27; i++) {
      const k = (i + 0.5) / 27,
        r = 0.873;
      c.save();
      c.translate(h + sx * k * r * h, h + sy * (1 - k) * r * h);
      c.rotate((sx * sy * PI) / 4);
      c.beginPath();
      c.ellipse(0, 0, size * 0.0085, size * 0.0042, i % 2 ? 0.6 : -0.6, 0, 7);
      c.fillStyle = i % 2 ? INK.sun : INK.cream;
      c.fill();
      c.restore();
    } // prettier-ignore
  yield;
  // the letters: each column of a word is drawn as tall as the kite is there
  const word = document.createElement('canvas'),
    w = word.getContext('2d'),
    K = 0.85;
  for (const [n, text] of rows.entries()) {
    const up = !n;
    word.width = size;
    word.height = Math.round(size * 0.4);
    w.font = font(size * 0.36);
    const letters = [...text.toUpperCase()],
      sizes = letters.map((l) => w.measureText(l)),
      wide = sizes.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
      gap = size * 0.02,
      all = wide.reduce((a, b) => a + b, 0) + gap * (letters.length - 1),
      tall = Math.max(...sizes.map((m) => m.actualBoundingBoxAscent)),
      full = 2 * K * h * 0.83,
      k = full / all;
    w.setTransform(k, 0, 0, word.height / tall, 0, 0);
    w.fillStyle = '#fff';
    let x = 0;
    letters.forEach((l, i) => {
      w.fillText(l, x + sizes[i].actualBoundingBoxLeft, tall);
      x += wide[i] + gap;
    });
    w.setTransform(1, 0, 0, 1, 0, 0);
    // marigold above, cream below, each paling towards the edge
    w.globalCompositeOperation = 'source-in';
    const g = w.createLinearGradient(0, 0, 0, word.height);
    g.addColorStop(0, up ? '#ffd34d' : '#fff6da');
    g.addColorStop(1, up ? '#ffab00' : '#ffd98a');
    w.fillStyle = g;
    w.fillRect(0, 0, size, word.height);
    w.globalCompositeOperation = 'source-over';
    yield;
    const mid = 0.022 * size,
      step = Math.max(1, size / 1024);
    c.shadowColor = up ? '#5c0426' : '#0a0f3f';
    for (let q = 0; q < full; q += step) {
      const px = h - full / 2 + q,
        far = Math.abs(px + step / 2 - h),
        high = K * h - far;
      if (high < 2) continue;
      const y = up ? h - mid - high : h + mid;
      c.drawImage(word, q, 0, step, word.height, px, y, step + 0.6, high);
      if (Math.round(q / step) % 256 === 255) yield;
    }
    c.shadowColor = 'transparent';
  }
  // the band between the two words
  c.fillStyle = INK.cream;
  c.fillRect(h - h * 0.9, h - size * 0.006, h * 1.8, size * 0.012);
  return e;
}; // prettier-ignore

// ---- the kite itself: paper on two canes, with the wind in it
const PLACE = `${VERT}
in vec3 at; // across, up, and 1 for the tail
uniform vec3 mid, nose, side, back;
uniform float half1, time, billow, shake;
out vec2 q;
out vec3 p, n;
out float tail;
vec3 spot(vec2 s) {
  float r = abs(s.x), wing = r * r, edge = 1.0 - smoothstep(0.0, 0.5, 1.0 - (abs(s.x) + abs(s.y)));
  // the bow bends back, the paper between the canes fills with wind, and its free edges shiver
  float deep = -0.17 * wing * (1.0 + 0.5 * billow) + 0.055 * (0.6 + billow) * sin(min(1.0, r * 1.9) * 3.1416) * (1.0 - s.y * s.y)
    + (0.006 + 0.016 * shake) * sin(time * 21.0 + s.x * 9.0 - s.y * 13.0) * edge * step(0.05, r) + 0.03 * s.y * s.y;
  return mid + half1 * (side * s.x + nose * s.y + back * -deep);
}
void main() {
  q = at.xy;
  tail = at.z;
  vec2 s = at.xy;
  p = spot(s);
  if (at.z > 0.5) p += back * half1 * (0.05 + 0.10 * sin(time * 9.0 + s.x * 6.0)) * (-0.84 - s.y) + side * half1 * 0.05 * sin(time * 6.0) * (-0.84 - s.y);
  vec3 a = spot(s + vec2(0.03, 0.0)) - spot(s - vec2(0.03, 0.0)), b = spot(s + vec2(0.0, 0.03)) - spot(s - vec2(0.0, 0.03));
  n = normalize(cross(a, b));
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec2 q;
in vec3 p, n;
in float tail;
out vec4 o;
uniform vec3 eye;
uniform float half1, dots, time, lamps;
uniform sampler2D tile, paint;
${SKY}
${LIGHT}
${PAPER}
${out(fine)}
void main() {
  vec3 d = normalize(p - eye), N = normalize(n);
  float w = length(p - eye) / (half1 * dots), far1 = abs(q.x) + abs(q.y);
  // tissue is never smooth: long creases from the canes, and small ones
  vec2 t1 = texture(tile, q * vec2(0.35, 0.9) + q.yx * 0.25).rg, t2 = texture(tile, q * 1.7).gb;
  N = normalize(N + vec3(t1 - 0.5, 0.0) * 0.55 + vec3(t2 - 0.5, 0.0) * 0.2);
  vec3 dye = texture(paint, q * vec2(0.5, -0.5) + 0.5).rgb;
  dye = dye * dye * (0.80 + 0.40 * t2.x);
  if (tail > 0.5) dye = mix(vec3(0.9, 0.35, 0.02), vec3(0.75, 0.02, 0.16), step(0.5, fract(q.x * 14.0)));
  // the canes are bamboo: one straight, one bent like a bow
  float bow = q.y - 0.93 + 0.99 * abs(q.x) * abs(q.x) * (0.5 + 0.5 * abs(q.x));
  float r1 = 0.0095 + 0.3 * w, soft = w * 1.2 + 0.001;
  float a = abs(q.x) / r1, b = abs(bow) / (r1 * 0.85);
  float cane = max(1.0 - smoothstep(1.0 - soft / r1, 1.0 + soft / r1, a), 1.0 - smoothstep(1.0 - soft / r1, 1.0 + soft / r1, b)) * (1.0 - tail);
  float layers = 0.72 + 0.5 * smoothstep(0.92, 0.95, far1);
  vec3 c = tissue(dye, layers, 0.0, N, d, 1.0);
  // seen through the paper a cane is a dark line with a bright edge
  vec3 wood = vec3(0.36, 0.20, 0.07) * (around(N) * 0.8 + sunCol * 0.05) * (0.5 + 0.7 * sqrt(max(0.0, 1.0 - min(1.0, min(a, b) * min(a, b)))));
  c = mix(c, wood * 0.8 + c * 0.22, cane * 0.85);
  // tissue that was folded and flown: lighter along the creases, and never the same twice
  float crease = smoothstep(0.02, 0.0, abs(t1.x - 0.5)) * 0.10 + smoothstep(0.018, 0.0, abs(texture(tile, q * 0.55 + 0.4).r - 0.52)) * 0.12;
  c *= (0.80 + 0.42 * smoothstep(0.32, 0.68, t1.y)) * (1.0 + crease) * (1.0 - 0.22 * smoothstep(0.55, 1.0, far1));
  // it shines a little where it is tight
  vec3 m = reflect(d, dot(N, d) > 0.0 ? -N : N);
  c += (sunCol * pow(max(0.0, dot(m, sunDir)), 18.0) * 0.05 + sky(vec3(m.x, abs(m.y), m.z)) * 0.035);
  c += dye * lamps * vec3(1.0, 0.55, 0.25) * 0.10;
  float edge = smoothstep(1.0, 1.0 - 1.5 * w, far1) * (1.0 - tail) + tail;
  o = give(far(c, eye, p), edge);
}`;

const GRID = (n) => {
  const list = [],
    at = (i, j) => [i / n - j / n, 1 - (i + j) / n, 0];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      list.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
  for (let i = 0; i < 6; i++) {
    const a = -0.16 + 0.32 * (i / 6),
      b = -0.16 + 0.32 * ((i + 1) / 6);
    list.push([0, -0.86, 1], [a, -1.2, 1], [b, -1.2, 1]);
  }
  return list.flat();
};

export function nameKite(kit, { fine }) {
  const { gl } = kit,
    corners = new Float32Array(GRID(fine ? 30 : 14)),
    look = kit.program(LOOK(fine), PLACE, ['at']),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    // `pose`: mid, half its height, how it is turned round the way of sight, and how it leans: up (nod) and to the side (yaw)
    draw(values, { mid, half1, roll, nod, yaw, billow = 0.4, shake = 0.3 }, eye) {
      const { right, up, front } = eye,
        c = cos(roll),
        s = sin(roll);
      const r = right.map((v, i) => v * c + up[i] * s),
        u = up.map((v, i) => v * c - right[i] * s);
      // leaning: the nose goes away from the eye, one side comes nearer
      const nose = u.map((v, i) => v * cos(nod) + front[i] * sin(nod)),
        away = front.map((v, i) => v * cos(nod) - u[i] * sin(nod));
      const side = r.map((v, i) => v * cos(yaw) + away[i] * sin(yaw)),
        back = away.map((v, i) => v * cos(yaw) - r[i] * sin(yaw));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(look, { ...values, mid, nose, side, back, half1, billow, shake });
      gl.bindVertexArray(all);
      gl.drawArrays(gl.TRIANGLES, 0, corners.length / 3);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      return { nose, side, back };
    },
  };
}
