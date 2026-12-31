/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The snow, and the sky over it. The slope is a fan of points that goes with the camera and looks up its height as it goes. The
// ridge with the name on it is made once, to fit the window. Both are the same snow: drifts across the wind, crystals that
// flash, light that comes in low from behind and gets under every edge.
import { SCENE, SLOPE, LIT, AIR, NOISE, give } from './glsl.js';
import { range, ACROSS, HIGH } from './range.js';
import { sin, abs, max, min, hypot, ease } from './paintbox.js';

const ROWS = { full: 110, light: 72 },
  COLUMNS = { full: 64, light: 36 },
  NEAREST = 0.9,
  FURTHEST = 430;

// the slope in script, as in glsl.js
export function slopeAt(x, z, dig = 0) {
  const w = x + 2.2 * sin(z * 0.041) + 1.1 * sin(z * 0.093 + 1.7),
    b = max(0, abs(w) - 8),
    bank = (b * b) / (b + 16),
    roll = sin(x * 0.33 + z * 0.21) * sin(z * 0.17 - x * 0.12 + 0.6);
  return (
    (bank * 0.62 + roll * 0.24 * (0.35 + min(1, b * 0.2))) * (1 - dig) +
    dig * (0.5 * sin(x * 0.21 + 1.3) * sin(z * 0.19) + 0.006 * x * x)
  );
}
// where he skis: from gate to gate
export const lineAt = (z, wide = 1) => wide * (2.5 * sin(z * 0.2244) + 0.7 * sin(z * 0.083 + 1));

const VERTEX = `#version 300 es
${SCENE}
${SLOPE}
uniform vec4 fan; // how wide it opens, how far it is moved to the side, its far end
uniform vec4 shift; // of the ridge
in vec4 at; // a point of the ridge and how far it is below the edge. Or a place in the fan, and -1
in vec3 look;
out vec3 P, N;
out float under;
void main() {
  if (at.w < -0.5) {
    float l = ${NEAREST} * pow(fan.z / ${NEAREST}, at.y);
    vec2 q = vec2(eye.x + fan.y * l + at.x * (l * fan.x + 2.5), eye.z - l + 1.0);
    float h = slope(q), e = 0.25 + l * 0.02;
    P = vec3(q.x, h, q.y);
    N = normalize(vec3(h - slope(q + vec2(e, 0.0)), e, h - slope(q + vec2(0.0, e))));
    under = -1.0;
  } else {
    P = at.xyz * shift.w + shift.xyz;
    N = look;
    under = at.w;
  }
  gl_Position = seen(P);
}`;
const snow = (fine) => `#version 300 es
${SCENE}
${LIT}
${NOISE}
${AIR}
${give(fine)}
uniform sampler2D grain;
uniform vec4 crack; // how far it has come (x), how wide, how much the upper part has sunk
in vec3 P, N;
in float under;
out vec4 o;
float line(float z) { return tracks.x * (2.5 * sin(z * 0.2244) + 0.7 * sin(z * 0.083 + 1.0)); }
void main() {
  vec3 to = eye.xyz - P;
  float far = length(to);
  vec3 v = to / far, n = normalize(N);
  vec2 at = gl_FragCoord.xy * size.zw;
  // where the words lie it is smooth
  float calm = smoothstep(run.z + run.w, run.z - run.w, at.y) * smoothstep(words.x - 0.12, words.x + 0.02, at.x) * smoothstep(words.z + 0.12, words.z - 0.02, at.x);
  vec2 q = P.xz + vec2(0.0, under >= 0.0 ? -P.y : 0.0);
  float close = exp(-far * 0.035), fast = clamp(run.x * 0.02, 0.0, 1.0);
  vec4 a = texture(grain, q * vec2(0.022, 0.03)), b = texture(grain, q.yx * vec2(0.11, 0.09) + 0.37), c0 = texture(grain, q * 0.47);
  float rough = (1.0 - 0.72 * calm) * (1.0 - 0.6 * fast * close);
  vec2 d = (a.rg - 0.5) * 0.85 + (b.gr - 0.5) * 0.7 * exp(-far * 0.012) + (c0.rg - 0.5) * 0.55 * close;
  // at speed everything is drawn out along the way
  float streak = texture(grain, vec2(P.x * 0.31, P.z * 0.006 + 0.2)).b - 0.42;
  d.x += streak * 1.3 * fast * close * (1.0 - calm * 0.5);
  n = normalize(n + vec3(d.x, 0.0, d.y) * rough);
  float day = lit(P), s = dot(n, sun.xyz);
  float bare = 0.0;
  if (under >= 0.0) {
    // rock looks out where it is too steep for snow
    bare = smoothstep(0.52, 0.62, a.b + 0.35 * b.b - 0.2) * smoothstep(0.78, 0.5, N.y) * smoothstep(7.0, 16.0, under);
  }
  vec3 own = mix(vec3(0.94, 0.955, 1.0) * (0.93 + 0.14 * b.b), vec3(0.17, 0.13, 0.2) * (0.6 + b.b), bare);
  // the sky, more of it on what looks up
  vec3 c = own * shade.rgb * (0.8 + 0.2 * n.y + (n.z - 0.15) * 0.35);
  float lie = max(0.0, s);
  vec3 e = normalize(v + sun.xyz);
  float back = max(0.0, dot(-v, normalize(vec3(sun.x, 0.0, sun.z))));
  float sheen = pow(max(0.0, dot(n, e)), 22.0) * (1.0 - bare);
  c += glow.rgb * day * own * (lie * 1.5 + 0.1 + 0.22 * back * back * back);
  c += glow.rgb * day * sheen * 0.75 * (1.0 - 0.5 * calm);
  // crystals: only some look at the sun, and always others
  vec2 g = q * 1.9;
  float sp = texture(grain, g).a * texture(grain, g.yx * 0.71 + v.xz * 0.9 + eye.xz * 0.05).a;
  c += (glow.rgb * day + shade.rgb * 0.25) * smoothstep(0.16, 0.4, sp) * (0.35 + 3.0 * sheen + back) * close * (1.0 - bare) * (1.0 - 0.8 * calm) * 2.2;
  if (under < 0.0 && tracks.w > 0.0 && P.z < tracks.z) {
    // two skis went here, and pushed the snow to one side
    float x = P.x - line(P.z), w = 0.05 + far * 0.0016, side = cos(P.z * 0.2244);
    float t = max(smoothstep(w, w * 0.3, abs(x - 0.2)), smoothstep(w, w * 0.3, abs(x + 0.2)));
    float wash = smoothstep(1.3, 0.2, abs(x + side * 0.5)) * (0.4 + b.b);
    c = mix(c, c * vec3(0.5, 0.62, 0.88), min(1.0, t * 0.85 + wash * 0.22) * tracks.w);
    c += glow.rgb * day * smoothstep(w, 0.0, abs(x - side * 0.36)) * 0.4 * tracks.w;
  }
  if (under >= 0.0 && crack.w > 0.0) {
    // a line like that of a pencil, a hand below the letters
    float x = P.x * crack.z, y = 1.9 + (texture(grain, vec2(x * 0.006, 0.31)).b - 0.4) * 9.0 + (texture(grain, vec2(x * 0.041, 0.77)).b - 0.4) * 3.4;
    float w = crack.y * (0.6 + 0.8 * texture(grain, vec2(x * 0.05, 0.12)).b), e1 = under - y;
    float on1 = smoothstep(crack.x, crack.x - 6.0, P.x);
    float k = smoothstep(w + 0.35, w - 0.2, abs(e1)) * on1;
    c = mix(c, shade.rgb * vec3(0.16, 0.13, 0.3), k);
    c += glow.rgb * 0.3 * smoothstep(0.9, 0.0, abs(e1 - w - 0.5)) * on1 * step(0.05, crack.y);
  }
  // the lamps at the gates lie on the snow in pools
  if (white.w > 0.0) {
    vec4 l[5] = vec4[5](lamp0, lamp1, lamp2, lamp3, lamp4);
    for (int i = 0; i < 5; i++) {
      vec3 t = l[i].xyz - P;
      float r = dot(t, t);
      c += own * vec3(1.0, 0.42, 0.1) * l[i].w * max(0.0, dot(n, t) / sqrt(r)) * 16.0 / (5.0 + r);
    }
  }
  c = mix(c, c * run.y, calm);
  c = through(c, P, gl_FragCoord.xy, 1.0);
  o = give(c, 1.0);
}`;

const FAR = `#version 300 es
in vec2 at;
out vec2 v;
void main() { v = at; gl_Position = vec4(at, 1.0, 1.0); }`;
const heaven = (fine) => `#version 300 es
${SCENE}
${NOISE}
${AIR}
${give(fine)}
uniform sampler2D grain, range;
uniform vec4 far; // the mountains: how far they reach up, how much haze lies before them, how clear the high clouds are, how much of the mountains there is
in vec2 v;
out vec4 o;
void main() {
  vec3 d = normalize(ray0.xyz + v.x * rayX.xyz + v.y * rayY.xyz);
  vec2 at = gl_FragCoord.xy * size.zw;
  vec3 c = sky(d);
  float s = dot(d, sun.xyz);
  // thin ice, very high, combed by the wind
  vec2 q = d.xz / (d.y + 0.35);
  float w = texture(grain, q * vec2(0.05, 0.16) + vec2(eye.w * 0.0006, 0.0)).b * 0.6 + texture(grain, q.yx * vec2(0.29, 0.1) + 0.2).b * 0.4;
  float ice = smoothstep(0.42, 0.72, w) * smoothstep(0.02, 0.2, d.y) * far.z;
  c = mix(c, (low.rgb * 0.7 + glow.rgb * (0.12 + 0.6 * pow(max(0.0, s), 6.0))), ice * 0.55);
  // the sun
  float r = acos(clamp(s, -1.0, 1.0));
  c += glow.rgb * (smoothstep(sun.w, sun.w * 0.82, r) * 5.0 + exp(-r * 26.0) * 1.1 * glow.w);
  if (far.w > 0.0) {
    vec2 u = vec2(atan(d.x, -d.z) / ${ACROSS.toFixed(2)} + 0.5, (d.y / length(d.xz) + 0.02) / ${HIGH.toFixed(2)} / far.x);
    if (u.x > 0.0 && u.x < 1.0 && u.y < 1.0) {
      vec4 m = texture(range, u);
      float day = m.r * beam.w;
      vec3 snow1 = shade.rgb * (0.62 + 0.3 * m.r) + glow.rgb * day * day * 0.85;
      vec3 rock = shade.rgb * vec3(0.3, 0.27, 0.36) + glow.rgb * day * 0.12;
      vec3 e = mix(snow1, rock, m.b * 0.75);
      vec3 h = mix(low.rgb, haze.rgb, 0.5) + glow.rgb * 0.16 * pow(max(0.0, s), 6.0);
      e = mix(e, h, clamp(far.y * (0.25 + 0.75 * m.g) + (1.0 - u.y * 2.2) * 0.28, 0.0, 0.96));
      c = mix(c, e, smoothstep(0.35, 0.75, m.a) * far.w);
    }
  }
  c = through(c, eye.xyz + d * 900.0, gl_FragCoord.xy, 0.0);
  o = give(c, 1.0);
}`;

export function land(glass, { level, fine }) {
  const { gl } = glass,
    ground = glass.program(snow(fine), VERTEX, ['at', 'look']),
    over = glass.program(heaven(fine), FAR),
    rows = ROWS[level] ?? ROWS.light,
    columns = COLUMNS[level] ?? COLUMNS.light;
  function mesh(numbers, index) {
    const vao = gl.createVertexArray(),
      vb = gl.createBuffer(),
      ib = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, numbers, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return {
      draw() {
        gl.bindVertexArray(vao);
        gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
        gl.bindVertexArray(null);
      },
      drop() {
        gl.deleteVertexArray(vao);
        gl.deleteBuffer(vb);
        gl.deleteBuffer(ib);
      },
    };
  }
  function net(rows, columns, at) {
    const n = (rows + 1) * (columns + 1),
      numbers = new Float32Array(n * 7),
      index = new Uint16Array(rows * columns * 6);
    for (let i = 0, k = 0; i <= rows; i++)
      for (let j = 0; j <= columns; j++, k += 7) numbers.set(at(i / rows, j / columns), k);
    for (let i = 0, k = 0; i < rows; i++)
      for (let j = 0; j < columns; j++, k += 6) {
        const a = i * (columns + 1) + j,
          b = a + columns + 1;
        index.set([a, a + 1, b, b, a + 1, b + 1], k);
      }
    return mesh(numbers, index);
  }
  const fan = net(rows, columns, (i, j) => [j * 2 - 1, i, 0, -1, 0, 1, 0]);
  let benches = [];

  return {
    range: range(level === 'full' ? { w: 1024, h: 200 } : { w: 512, h: 110 }, (data) => {
      glass.bind('range', glass.picture(level === 'full' ? 1024 : 512, level === 'full' ? 200 : 110, data));
    }),
    // The ridge: a shelf for each row of letters. z, y: its edge. wide: from side to side. foot: how deep down its front goes
    ridge(shelves) {
      for (const b of benches) b.drop();
      benches = shelves.map(({ z, y, wide, foot, seed, fall = 0, half = wide, reach = 1 }) => {
        const wave = (x, k, q = 0) => sin(x * k + seed * 7 + q) + 0.5 * sin(x * k * 2.3 + seed * 3 + q * 2) + 0.25 * sin(x * k * 5.1 + q); // prettier-ignore
        const at = (s, j) => {
          const x = (j - 0.5) * wide,
            // beside the name the ridge goes down
            edge = y + 0.4 * wave(x, 0.07) + 0.2 * wave(x, 0.31, 2) - fall * max(0, abs(x) / half - 0.62) ** 1.6 * 3,
            lip = z + 1.6 * wave(x, 0.05, 1);
          if (s < 0.2) {
            const t = 1 - s / 0.2;
            return [x, edge - t * t * 1.2, lip - 26 * t, 0];
          }
          // a lip of old snow hangs over, then it falls away, steep and then less and less, with ribs in it
          const t = (s - 0.2) / 0.8,
            high = edge - foot,
            rib = (abs(sin(x * 0.115 + seed + 0.6 * sin(x * 0.043))) - 0.5) * 5 + 1.6 * wave(x, 0.21, t * 2),
            down = high * (0.985 * t ** 0.86 + 0.015 * t),
            out = 1.3 * sin(min(1, t * 9) * 3.14) + high * (0.16 * t + 0.95 * t ** 2.6) * reach;
          return [x, edge - down, lip + out + rib * ease(t * 4) * (1 - 0.4 * t), down];
        };
        return net(30, level === 'full' ? 150 : 84, (s, j) => {
          const p = at(s, j),
            e = 0.004,
            a = at(min(1, s + e), j),
            b = at(max(0, s - e), j),
            c = at(s, j + e),
            d = at(s, j - e),
            u = [0, 1, 2].map((i) => a[i] - b[i]),
            r = [0, 1, 2].map((i) => c[i] - d[i]),
            n = [u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]],
            l = hypot(...n) || 1;
          return [...p, n[0] / l, n[1] / l, n[2] / l];
        });
      });
    },
    draw(eye, { cracks = [], ridge = true, shift = [0, 0, 0, 1], far = FURTHEST } = {}) {
      glass.use(ground, { fan: [eye.across * 1.12, eye.aside, far, 0], shift, crack: [0, 0, 1, 0] });
      fan.draw();
      if (ridge)
        benches.forEach((b, i) => {
          glass.use(ground, { crack: cracks[i] ?? [0, 0, 1, 0] });
          b.draw();
        });
    },
    sky(far) {
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(false);
      glass.use(over, { far });
      glass.fill();
      gl.depthMask(true);
    },
  };
}
