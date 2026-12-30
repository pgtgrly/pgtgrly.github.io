/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paper. Rows of dried sheets hang on lines along the tray, and at the very end one more is laid on the ink and lifted off
// again, with everything on it. All of them are the same piece of cloth in one shader; the sun shines through.
import { SKY, VERT, FRAG, out } from './glsl.js';
import { WIDE } from './inks.js';

const ACROSS = 6,
  DOWN = 26;
const VERTEX = `${VERT}
in vec2 grid;
in vec4 place, size, print; // where the middle of the upper edge is, and how it is turned; width, height, sway, which sheet; what is on it
uniform float time;
uniform vec4 lift; // the last sheet: height of its upper edge, how soft it bends where it leaves the water, z of the beam, 1
out vec3 site, N;
out vec2 at;
flat out vec4 on;
void main() {
  vec2 g = grid;
  vec3 p, n;
  if (size.w > 0.5) {
    // it hangs down as far as it can, and the rest lies on the water
    float s = g.y * size.y, w = lift.y, y = 0.0, z = 0.0, ds = s / 24.0, slope = 0.0;
    for (int i = 0; i < 24; i++) {
      slope = 1.0 / (1.0 + exp(-(lift.x - (float(i) + 0.5) * ds) / w));
      z += sqrt(max(0.0, 1.0 - slope * slope)) * ds;
    }
    y = lift.x > 6.0 * w + s ? lift.x - s : w * log(1.0 + exp((lift.x - s) / w));
    float free = smoothstep(0.02, 0.5, lift.x) * g.y;
    float wave = free * (0.030 * sin(g.x * 5.0 + time * 1.3 + g.y * 3.0) + 0.016 * sin(g.x * 9.0 - time * 1.9));
    p = vec3((g.x - 0.5) * size.x, y + 0.006, lift.z + z + wave);
    n = normalize(vec3(-free * 0.15 * cos(g.x * 5.0 + time * 1.3 + g.y * 3.0) / size.x, max(0.02, sqrt(max(0.0, 1.0 - slope * slope))), slope));
  } else {
    float a = place.w, c = cos(a), s = sin(a), t = time * 0.9 + size.z * 6.0;
    float swing = g.y * g.y * (0.10 * sin(t) + 0.05 * sin(t * 1.7 + g.x * 3.0)), curl = 0.05 * sin(g.x * 3.1416) * (0.4 + g.y) + 0.03 * g.y * sin(g.x * 6.0 + t);
    vec3 q = vec3((g.x - 0.5) * size.x, -g.y * size.y, swing + curl);
    n = normalize(vec3(-(0.05 * 3.14 * cos(g.x * 3.1416) * (0.4 + g.y)) / size.x, 0.2 * g.y * sin(t), 1.0));
    p = place.xyz + vec3(q.x * c + q.z * s, q.y, -q.x * s + q.z * c);
    n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
  }
  site = p; N = n; at = g; on = vec4(print.xyz, size.w);
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 site, N;
in vec2 at;
flat in vec4 on;
out vec4 o;
uniform vec3 eye;
uniform sampler2D feast, garden, dusk, last;
uniform float faint, soaked, over;
uniform vec4 lamp;
${SKY}
${out(fine)}
void main() {
  vec3 n = normalize(N), v = normalize(eye - site);
  if (over < 0.0) v = normalize(vec3(eye.x, -eye.y, eye.z) - site);
  if (dot(n, v) < 0.0) n = -n;
  vec3 paper = vec3(0.95, 0.88, 0.74) * (0.94 + 0.12 * soft(at * vec2(90.0, 60.0)));
  vec3 c = paper;
  // the edges of handmade paper are never quite straight
  vec2 e = min(at, 1.0 - at);
  float rough = 0.006 + 0.010 * soft(at * 23.0 + on.x * 7.0) , edge = min(e.x, e.y);
  if (edge < rough * 0.7) discard;
  float ink = smoothstep(0.0, 0.012, edge - 0.035 - rough * 0.8);
  if (on.w > 0.5) {
    vec4 t = texture(last, vec2(at.x, at.y));
    vec3 raw = t.rgb * t.rgb;
    // the thin dark ink that lies between the drops
    c = mix(paper, raw + vec3(0.012, 0.035, 0.075) * (1.0 - t.a), soaked * smoothstep(0.0, 0.01, edge - 0.022 - rough));
  } else {
    vec2 q = (at - 0.5) * vec2(0.62, 0.86) + on.xy;
    int how = int(on.z) % 4, which = int(on.z) / 4;
    if (how == 1) { float w = 0.09, x = mod(q.x, w) - 0.5 * w; q.y += 0.36 * exp(-abs(x) / (w * 0.27)); }
    else if (how == 2) { q.x += 0.07 * sin(q.y * 17.0); q.y += 0.2 * exp(-abs(mod(q.x, 0.12) - 0.06) / 0.03); }
    else if (how == 3) { vec2 a = at - 0.5; float l = length(a * vec2(0.8, 1.0)), t = 9.0 * pow(max(0.0, 1.0 - l * 2.1), 2.0); a = mat2(cos(t), sin(t), -sin(t), cos(t)) * a; q = a * vec2(0.62, 0.86) + on.xy; }
    vec2 gx = dFdx(at) * 0.8, gy = dFdy(at) * 0.8;
    q /= ${WIDE.toFixed(2)};
    vec4 t = which == 0 ? textureGrad(feast, q, gx, gy) : which == 1 ? textureGrad(garden, q, gx, gy) : textureGrad(dusk, q, gx, gy);
    c = mix(paper, t.rgb * t.rgb + vec3(0.02, 0.05, 0.08) * (1.0 - t.a), ink);
  }
  float s = dot(n, sunDir), day = sunny(site);
  vec3 amb = mix(horizon, zenith, 0.5) * 0.8;
  vec3 light = amb * (0.75 + 0.25 * n.y) + sunCol * day * max(0.0, s) * 0.9;
  // what comes through from the other side
  float behind = max(0.0, -s), glow = pow(max(0.0, dot(-v, sunDir)), 3.0);
  light += sunCol * day * (behind * 0.62 + glow * 0.75);
  if (lamp.w > 0.0) {
    vec3 to = lamp.xyz - site;
    float l2 = dot(to, to);
    light += vec3(1.0, 0.62, 0.28) * lamp.w * (0.3 + 0.7 * abs(dot(n, to / sqrt(l2)))) / (0.3 + l2);
  }
  vec3 all = c * light;
  float far = length(site - eye);
  all = mix(all, mist(site - eye), hazed(far));
  o = give(all, faint);
}`;

// [x, height of the upper edge, z, turn, width, height, sway, which sheet and how it was combed]
function hung() {
  const all = [];
  let k = 0;
  const rnd = () => ((k = (k * 16807 + 11) % 2147483647), (k % 9973) / 9973);
  k = 271;
  const stops = [-3.7, -8.1, -12.6];
  for (let z = -1.7, i = 0; z > -24; z -= 0.86, i++)
    for (const s of [-1, 1]) {
      const near = i % 3 === 0 ? 0.98 : 1.5 + 0.25 * rnd();
      all.push([
        s * near,
        2.02 + 0.22 * rnd(),
        z - 0.3 * rnd(),
        s * (0.5 + 0.35 * rnd()),
        0.62 + 0.12 * rnd(),
        0.84 + 0.12 * rnd(),
        rnd(),
        Math.floor(rnd() * 4) + 4 * (z > -5 ? 0 : z > -9 ? 1 : 2) * (rnd() < 0.75 ? 1 : 0),
      ]);
      if (i % 3 === 1 && s > 0) {
        const x = (i % 2 ? 1 : -1) * (0.2 + 0.25 * rnd());
        if (stops.every((v) => Math.abs(v - z) > 0.7))
          all.push([x, 2.5, z, 0.25 * (rnd() - 0.5), 0.66, 0.8, rnd(), Math.floor(rnd() * 12)]);
      }
    }
  return all;
}

export function papers(kit, { fine }) {
  const { gl } = kit,
    program = kit.program(FRAGMENT(fine), VERTEX, ['grid', 'place', 'size', 'print']);
  const grid = [],
    index = [];
  for (let j = 0; j <= DOWN; j++) for (let i = 0; i <= ACROSS; i++) grid.push(i / ACROSS, j / DOWN);
  for (let j = 0; j < DOWN; j++)
    for (let i = 0; i < ACROSS; i++) {
      const a = j * (ACROSS + 1) + i,
        b = a + ACROSS + 1;
      index.push(a, b, b + 1, a, b + 1, a + 1);
    }
  const make = (list) => {
    const all = gl.createVertexArray(),
      put = (target, data) => {
        gl.bindBuffer(target, gl.createBuffer());
        gl.bufferData(target, data, gl.DYNAMIC_DRAW);
      };
    gl.bindVertexArray(all);
    put(gl.ARRAY_BUFFER, new Float32Array(grid));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    put(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index));
    put(gl.ARRAY_BUFFER, new Float32Array(list.flat()));
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(1 + i);
      gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, 16 * i);
      gl.vertexAttribDivisor(1 + i, 1);
    }
    gl.bindVertexArray(null);
    return all;
  };
  const list = hung(),
    rows = make(
      list
        .sort((a, b) => b[2] - a[2])
        .map(([x, y, z, turn, w, h, sway, how], i) => [
          x,
          y,
          z,
          turn,
          w,
          h,
          sway,
          0,
          i * 0.37,
          i * 0.71,
          how,
          0,
        ]),
    ),
    zs = list.map((l) => l[2]);
  let wide = 0,
    single = null;
  return {
    list,
    // the ones that hang between here and there, the near ones first
    rows(values, from, to) {
      let a = 0,
        b = zs.length;
      while (a < b && zs[a] > from) a++;
      while (b > a && zs[b - 1] < to) b--;
      if (b <= a) return;
      kit.use(program, { ...values, lift: [0, 1, 0, 0] });
      gl.bindVertexArray(rows);
      // no first instance in WebGL: the places are moved on instead
      gl.bindBuffer(gl.ARRAY_BUFFER, rowBuffer());
      for (let i = 0; i < 3; i++) gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, 48 * a + 16 * i);
      gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, b - a);
      gl.bindVertexArray(null);
    },
    last(values, w, h, lift) {
      if (wide !== w) single = make([[0, 0, 0, 0, (wide = w), h, 0, 1, 0, 0, 0, 0]]);
      kit.use(program, { ...values, lift });
      gl.bindVertexArray(single);
      gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, 1);
      gl.bindVertexArray(null);
    },
  };
  function rowBuffer() {
    return (rowBuffer.b ??= gl.getVertexAttrib(1, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING));
  }
}
