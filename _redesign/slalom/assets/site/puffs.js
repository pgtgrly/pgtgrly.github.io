/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Powder: the cloud, what flies off the skis, flakes, and the shine of lamps. All of it are flat squares that look at you, with
// a picture on them that knows which way it bulges, so the sun gets hold of every knob. A puff is worked out like a
// cauliflower: balls on balls on balls. What lies behind it gets a little of its shadow, and that is what makes a wall of them.
import { SCENE, give } from './glsl.js';
import { random, sin, cos, hypot, min, max, PI, TAU } from './paintbox.js';

const ROW = 4, // pictures side by side
  NUMBERS = 16; // for each: x y z size | turn, picture, how solid, how much sun | colour, kind | how long for its width
export const WISP = 8,
  SHINE = 9,
  FLAKE = 10,
  STREAK = 11,
  KNOBS = 8; // so many different puffs
export const CLOUD = 0, // has a bright and a dark side
  LAMP = 1; // is light, and adds to what is there

const VERTEX = `#version 300 es
${SCENE}
in vec2 at;
in vec4 where, how, ink, more;
out vec2 uv, q;
flat out vec4 H, I;
flat out vec2 turn;
out vec3 P;
void main() {
  vec2 c = at * 2.0 - 1.0;
  q = c;
  float t = how.x;
  turn = vec2(cos(t), sin(t));
  vec2 k = c * vec2(more.x, 1.0) * where.w;
  k = vec2(k.x * turn.x - k.y * turn.y, k.x * turn.y + k.y * turn.x);
  P = where.xyz + normalize(rayX.xyz) * k.x + normalize(rayY.xyz) * k.y;
  float n = how.y;
  uv = (vec2(mod(n, ${ROW}.0), floor(n / ${ROW}.0)) + 0.5 + c * 0.488) / ${ROW}.0;
  H = how;
  I = ink;
  gl_Position = seen(P);
}`;
const fragment = (fine) => `#version 300 es
${SCENE}
${give(fine)}
uniform sampler2D puffs;
uniform float store;
in vec2 uv, q;
flat in vec4 H, I;
flat in vec2 turn;
in vec3 P;
out vec4 o;
void main() {
  vec4 t = texture(puffs, uv);
  if (I.w > 0.5) {
    float a = t.a * H.z;
    o = store > 0.5 ? vec4(sqrt(I.rgb) * 0.5 * a, a * 0.5) : vec4(I.rgb * a, 0.0);
    return;
  }
  vec2 m = t.rg * 2.0 - 1.0;
  vec3 n = vec3(m.x * turn.x - m.y * turn.y, m.x * turn.y + m.y * turn.x, 0.0);
  n.z = sqrt(max(0.0, 1.0 - dot(n.xy, n.xy)));
  vec3 l = normalize(vec3(sun.x, sun.y + 0.25, sun.z * 0.5));
  float body = smoothstep(0.4, 0.7, t.a), rim = 1.0 - smoothstep(0.55, 0.95, t.a);
  float d = dot(n, l), day = smoothstep(-0.05, 0.95, d);
  float deep = mix(0.5, 1.12, t.b);
  vec3 c = shade.rgb * I.rgb * (0.66 + 0.3 * n.y + 0.14 * n.z) * deep;
  c += glow.rgb * H.w * (day * 1.25 * t.b + rim * 0.5 + 0.05);
  // the dark that it leaves on what is behind it
  float dim = (1.0 - body) * t.a * 0.95;
  float a = (body + dim) * H.z;
  c = (c * body + shade.rgb * I.rgb * vec3(0.2, 0.26, 0.4) * dim) / max(body + dim, 1e-3);
  o = store > 0.5 ? vec4(sqrt(max(c, 0.0)) * 0.5 * a, a) : give(c, a);
}`;

// one picture of a puff: how high it stands out, and which way each place looks
function* knob(seed, T) {
  const roll = random(seed),
    high = new Float32Array(T * T),
    nx = new Float32Array(T * T),
    ny = new Float32Array(T * T),
    balls = [];
  const add = (x, y, z, r, level) => {
    balls.push([x, y, z, r, level]);
    if (level > 3) return;
    const many = [10, 9, 6, 0][level - 1] ?? 0;
    for (let i = 0; i < many; i++) {
      // all over the half that is seen
      const a = roll() * TAU,
        up = roll() * 1.15 - 0.15,
        s = Math.sqrt(max(0, 1 - up * up)),
        k = r * [0.46, 0.4, 0.4][level - 1] * (0.7 + 0.6 * roll()),
        e = r * 0.86;
      add(x + cos(a) * s * e, y + sin(a) * s * e, z + up * e, k, level + 1);
    }
  };
  add(0, 0, 0, 0.5, 1);
  // none may stick out of the picture
  const most = max(...balls.map(([x, y, , r]) => hypot(x, y) + r)),
    fit = 0.8 / most;
  let n = 0;
  for (const [bx, by, bz, br] of balls) {
    const x = (bx * fit * 0.5 + 0.5) * T,
      y = (by * fit * 0.5 + 0.5) * T,
      r = br * fit * 0.5 * T,
      z = bz * fit * 0.5 * T;
    for (let j = max(0, Math.ceil(y - r)); j <= min(T - 1, y + r); j++)
      for (let i = max(0, Math.ceil(x - r)); i <= min(T - 1, x + r); i++) {
        const dx = i - x,
          dy = j - y,
          d = r * r - dx * dx - dy * dy;
        if (d <= 0) continue;
        const h = z + Math.sqrt(d) + T,
          k = i + j * T;
        if (h <= high[k]) continue;
        high[k] = h;
        nx[k] = (dx / r) * 0.72 + ((i / T - 0.5) * 2 * 0.5) / 0.8;
        ny[k] = (dy / r) * 0.72 + ((j / T - 0.5) * 2 * 0.5) / 0.8;
      }
    if (++n % 90 === 0) yield;
  }
  return { high, nx, ny };
}
function soften(from, T, r) {
  let a = from;
  for (let pass = 0; pass < 2; pass++)
    for (const across of [true, false]) {
      const b = new Float32Array(T * T),
        step = across ? 1 : T,
        line = across ? T : 1;
      for (let j = 0; j < T; j++) {
        let sum = 0;
        const s = j * line;
        for (let i = -r; i < T; i++) {
          if (i + r < T) sum += a[s + (i + r) * step];
          if (i - r - 1 >= 0) sum -= a[s + (i - r - 1) * step];
          if (i >= 0) b[s + i * step] = sum / (2 * r + 1);
        }
      }
      a = b;
    }
  return a;
}

export function puffs(glass, { most, fine, size }) {
  const { gl } = glass,
    program = glass.program(fragment(fine), VERTEX, ['at', 'where', 'how', 'ink', 'more']),
    numbers = new Float32Array(most * NUMBERS),
    vao = gl.createVertexArray(),
    corners = gl.createBuffer(),
    copies = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, copies);
  gl.bufferData(gl.ARRAY_BUFFER, numbers.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 1; i < 5; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  let used = 0;

  return {
    // the sheet with all pictures, one after the other
    *paint() {
      const T = size,
        W = T * ROW,
        data = new Uint8Array(W * W * 4);
      const dot = (tile, i, j, r, g, b, a) => {
        const k = ((tile % ROW) * T + i + (Math.floor(tile / ROW) * T + j) * W) * 4;
        data[k] = r;
        data[k + 1] = g;
        data[k + 2] = b;
        data[k + 3] = a;
      };
      for (let q = 0; q < KNOBS; q++) {
        const { high, nx, ny } = yield* knob(311 + q * 97, T);
        const cover = high.map((h) => (h ? 1 : 0)),
          tight = soften(cover, T, max(1, Math.round(T * 0.012))),
          wide = soften(cover, T, Math.round(T * 0.05));
        yield;
        const hill = soften(high, T, Math.round(T * 0.05)),
          near = soften(high, T, max(1, Math.round(T * 0.016))),
          sx = soften(nx, T, 1),
          sy = soften(ny, T, 1);
        for (let j = 0; j < T; j++)
          for (let i = 0; i < T; i++) {
            const k = i + j * T,
              c = max(0.001, wide[k]);
            // lower than what is round it: there the light gets lost
            const dent = high[k] ? min(1, max(0, 0.62 + ((high[k] - hill[k] / c) / T) * 3.4 + ((high[k] - near[k] / max(0.001, tight[k])) / T) * 7)) : 0.5; // prettier-ignore
            dot(q, i, j, 128 + 127 * max(-1, min(1, sx[k])), 128 + 127 * max(-1, min(1, sy[k])), dent * 255, (0.45 * tight[k] + 0.55 * wide[k]) * 255); // prettier-ignore
          }
        yield;
      }
      const roll = random(5),
        net = Float32Array.from({ length: 24 * 24 }, () => roll());
      const wave = (x, y) => {
        const i = Math.floor(x),
          j = Math.floor(y),
          a = x - i,
          b = y - j,
          u = a * a * (3 - 2 * a),
          v = b * b * (3 - 2 * b),
          g = (p, r) => net[((p % 24) + 24) % 24 + ((r + 24) % 24) * 24]; // prettier-ignore
        return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v;
      };
      for (let j = 0; j < T; j++)
        for (let i = 0; i < T; i++) {
          const x = (i / T) * 2 - 1,
            y = (j / T) * 2 - 1,
            r = hypot(x, y);
          // loose powder, thin and torn
          const w = wave(i / T * 6, j / T * 6) * 0.6 + wave(i / T * 13 + 3, j / T * 13) * 0.4, // prettier-ignore
            thin = max(0, 1 - r) ** 0.8 * max(0, w * 2.1 - 0.45);
          dot(WISP, i, j, 128 + x * 90, 128 + y * 90, 200 * w + 60, min(1, thin) * 178);
          const g = max(0, 1 - r);
          dot(SHINE, i, j, 128, 128, 255, 255 * min(1, g ** 3 + 0.6 * max(0, 1 - r * 7) ** 2));
          dot(FLAKE, i, j, 128, 128, 255, 255 * min(1, max(0, (0.62 - r) * 9)) * (0.72 + 0.28 * min(1, r * 2)));
          dot(STREAK, i, j, 128, 128, 255, 255 * max(0, 1 - Math.abs(y) ** 1.2) ** 2 * cos(x * PI * 0.5));
        }
      yield;
      glass.bind('puffs', glass.picture(W, W, data, { small: true }));
    },
    begin() {
      used = 0;
    },
    get used() {
      return used;
    },
    get room() {
      return most - used;
    },
    put(x, y, z, big, picture, { turn = 0, solid = 1, sun = 1, ink = [1, 1, 1], kind = CLOUD, long = 1 } = {}) { // prettier-ignore
      if (used >= most) return;
      const k = used++ * NUMBERS;
      numbers[k] = x;
      numbers[k + 1] = y;
      numbers[k + 2] = z;
      numbers[k + 3] = big;
      numbers[k + 4] = turn;
      numbers[k + 5] = picture;
      numbers[k + 6] = solid;
      numbers[k + 7] = sun;
      numbers[k + 8] = ink[0];
      numbers[k + 9] = ink[1];
      numbers[k + 10] = ink[2];
      numbers[k + 11] = kind;
      numbers[k + 12] = long;
    },
    send() {
      gl.bindBuffer(gl.ARRAY_BUFFER, copies);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, numbers, 0, used * NUMBERS);
    },
    // those from `first` on, `n` of them. `store`: into the small picture of the cloud
    draw(first, n, store = false) {
      if (n < 1) return;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      glass.use(program, { store: store ? 1 : 0 });
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, copies);
      for (let i = 0; i < 4; i++)
        gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, NUMBERS * 4, first * NUMBERS * 4 + i * 16);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.bindVertexArray(null);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
    },
  };
}
