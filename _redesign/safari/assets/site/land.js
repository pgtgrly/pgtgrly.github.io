/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground, in metres. West is -z, where the sun goes down. From the place where you start (z = 31) the way leads through
// the letters, over their ridge, down to the water hole, along the river and up the far bank into the plain.
//
//   const land = terrain(tall);
//   land.height(x, z)      how high it is there       land.bare(x, z)   0 grass, 1 earth       WATER   how high the water stands
import { SCENE, LIGHT } from './glsl.js';
import { random, min, max, hypot, sin, abs, ease, mix, clip } from './paintbox.js';

export const WATER = -1.15;
export const RIDGE = { tall: 6, wide: 1.5 }; // how high the letters of the first row stand
export const HOLE = { x: 2, z: -45, w: 25, d: 16 };

const roll = random(11),
  bumps = Array.from({ length: 256 }, () => roll());
function wave(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z);
  let a = x - i,
    b = z - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  const g = (p, q) => bumps[((p & 15) + (q & 15) * 16) & 255];
  return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b;
}

export function terrain(tall) {
  const top = tall ? RIDGE.tall : RIDGE.wide;
  // where the river runs that leaves the hole: away to the right
  const river = (x) => HOLE.z + 2 + 5 * sin(x * 0.045) + max(0, x - 20) * 0.12;
  const basin = (x, z) => {
    const a =
        hypot((x - HOLE.x) / HOLE.w, (z - HOLE.z) / HOLE.d) + 0.16 * (wave(x * 0.12 + 5, z * 0.12) - 0.5),
      b = x > HOLE.x ? abs(z - river(x)) / (7.5 + 1.2 * sin(x * 0.17)) : 9;
    return min(a, b * 0.9 + 0.1);
  };
  const height = (x, z) => {
    const soft = (wave(x * 0.07, z * 0.07) - 0.5) * 1.1 + (wave(x * 0.31, z * 0.31) - 0.5) * 0.22;
    // the ridge: steep in front, long behind
    const up = ease((4.8 - z) / 9.2),
      down = 1 - ease((-9 - z) / 15),
      wide = 1 - ease((abs(x) - 17) / 26);
    let y = soft * (1 - 0.75 * up * down) + top * up * down * wide;
    const a = basin(x, z);
    const shore = ease((1.45 - a) / 0.75);
    y = mix(y, WATER + 0.25, min(1, shore * 1.15) * (a > 0.8 ? 1 : 1));
    if (a < 1.06) y = min(y, WATER - 1.7 * ease((1.06 - a) / 0.35) + 0.25 * (1 - ease((1.06 - a) / 0.1)));
    // a tongue of sand on the right, for whoever comes to drink
    const t = hypot((x - 6.6) / 4.4, (z + 34.2) / 2.6);
    y = max(y, WATER + 0.34 * ease((1.15 - t) / 0.4) - 1.6 * (1 - ease((1.5 - t) / 0.5)));
    // and one on the left, further out
    const l = hypot((x + 3.4) / 4.2, (z + 39.5) / 1.9);
    y = max(y, WATER + 0.26 * ease((1.15 - l) / 0.4) - 1.6 * (1 - ease((1.5 - l) / 0.5)));
    return y;
  };
  // earth shows where many feet go, near the water, and in the two tracks of the jeep
  const track = (z) => 1.4 + 1.6 * sin(z * 0.05);
  const bare = (x, z, tracks = true) => {
    const a = basin(x, z),
      shore = ease((1.75 - a) / 0.55);
    // the mesh is too coarse for the tracks: they are drawn dot by dot
    const path = tracks ? 1 - ease((abs(abs(x - track(z)) - 0.85) - 0.22) / 0.5) : 0;
    const patch = ease((wave(x * 0.16 + 3, z * 0.16) - 0.66) / 0.16);
    return clip(max(shore, path * 0.8, patch * 0.8));
  };
  return { tall, top, height, bare, basin, track };
}

const PLACES = ['at', 'look', 'what'];
const VERTEX = `#version 300 es
${SCENE}
in vec3 at, look;
in vec2 what;
out vec3 P, N;
out vec2 W;
void main() {
  P = at;
  N = look;
  W = what;
  gl_Position = seen(at);
}`;
const FRAGMENT = `#version 300 es
${SCENE}
${LIGHT}
in vec3 P, N;
in vec2 W; // how bare, how wet
out vec4 o;
void main() {
  vec3 d = eye.xyz - P, v = normalize(d);
  float far = length(d), near = 1.0 / (1.0 + far * 0.05);
  vec2 g = P.xz + plain.xy;
  vec4 a = texture(grain, g * 0.043), b = texture(grain, g * 0.19 + (a.ra - 0.5) * 0.09), e = texture(grain, g * vec2(0.83, 2.6));
  // the mesh is coarse, a shore isn't
  float dry = plain.z > 0.0 ? 1.0 : P.y - ${WATER.toFixed(2)} - 0.03 - (a.a - 0.4) * 0.3 - (b.a - 0.35) * 0.1 - (e.r - 0.5) * 0.05;
  if (dry < 0.0) discard;
  float bare = W.x;
  // the plain: old tracks, all of them the same way
  if (plain.z > 0.0) bare = 0.1 + 0.55 * texture(grain, g * vec2(0.004, 0.045)).r + 0.25 * texture(grain, g * vec2(0.013, 0.31)).r;
  else bare = max(bare, 0.8 * (1.0 - smoothstep(0.1, 0.55, abs(abs(P.x - 1.4 - 1.6 * sin(P.z * 0.05)) - 0.85) - 0.1)));
  bare = smoothstep(0.32, 0.68, bare + (b.r - 0.5) * 0.7);
  vec3 straw = mix(vec3(0.42, 0.22, 0.05), vec3(0.62, 0.40, 0.12), a.r) * (0.55 + 0.8 * e.b * b.r);
  vec3 soil = mix(vec3(0.30, 0.095, 0.036), vec3(0.42, 0.17, 0.07), b.r) * (0.75 + 0.4 * e.a);
  soil *= mix(1.0, smoothstep(0.0, 0.1, b.g) * 0.34 + 0.66, plain.z > 0.0 ? 0.0 : near * bare);
  vec3 ink = mix(straw, soil, bare) * mix(1.0, 0.42, W.y);
  vec3 n = normalize(N + vec3((b.r - 0.5) * 0.7, 0.0, (a.r - 0.5) * 0.8) * (0.35 + 0.65 * near) + vec3(e.a - 0.5, 0.0, e.r - 0.5) * 0.5 * near);
  // grass stands up: with the sun behind it every blade is a small lamp
  float back = max(0.0, -dot(v, sun.xyz));
  float here = lampAt.w > 0.0 ? 1.0 : mild(P + vec3(0.0, 0.12, 0.0), gl_FragCoord.xy);
  given = here;
  vec3 c = onto(ink, P, n, v, 0.55 + 0.45 * b.r, 0.0, W.y * 0.4, 0.4);
  c += straw * sunlight.rgb * (1.0 - bare) * here * (0.10 + 0.62 * back * back) * (0.4 + 1.2 * e.b);
  // and dust lies on the bare places
  c += soil * sunlight.rgb * bare * here * (0.06 + 0.2 * back * back) * (0.5 + e.a) * (1.0 - W.y);
  if (lampAt.w > 0.0) c += lampInk.rgb * straw * (1.0 - bare) * beam(P) * lit(P + vec3(0.0, 0.2, 0.0)) * (0.2 + 0.5 * e.b);
  // a thin wet edge that the sky lies in
  c += air0.rgb * 0.45 * smoothstep(0.045, 0.0, dry) * step(0.0, 0.9 - plain.z);
  // at your own feet there is less and less of it
  c *= mix(beyond.w, 1.0, smoothstep(2.0, 15.0, far));
  vec4 air = between(P, gl_FragCoord.xy);
  c = mix(c, air.rgb, air.a);
  o = vec4(finish(c, gl_FragCoord.xy), 1.0);
}`;

export function ground(glass, level) {
  const { gl } = glass,
    program = glass.program(FRAGMENT, VERTEX, PLACES);
  const [vao, vb, ib] = [gl.createVertexArray(), gl.createBuffer(), gl.createBuffer()];
  let count = 0;
  // the plain is flat, and goes on for ever
  const flat = gl.createVertexArray();
  gl.bindVertexArray(flat);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const net = [];
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 8; i++)
      for (const [p, q] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) net.push(-400 + (i + p) * 100, 0, 60 - (j + q) * 45, 0, 1, 0, 0, 0); // prettier-ignore
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(net), gl.STATIC_DRAW);
  layout();
  gl.bindVertexArray(null);
  function layout() {
    [
      [3, 0],
      [3, 12],
      [2, 24],
    ].forEach(([size, at], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, 32, at);
    });
  }
  return {
    *make(land) {
      const [nx, nz] = level === 'full' ? [92, 210] : [70, 160];
      // close together in the middle, where the way is
      const X = (i) => {
          const k = (i / nx) * 2 - 1;
          return 26 * k + 64 * k * k * k;
        },
        Z = (j) => 40 - (j / nz) * 205;
      const data = new Float32Array((nx + 1) * (nz + 1) * 8),
        index = new Uint16Array(nx * nz * 6);
      let k = 0;
      for (let j = 0; j <= nz; j++) {
        for (let i = 0; i <= nx; i++) {
          const x = X(i),
            z = Z(j),
            y = land.height(x, z),
            e = 0.4,
            dx = y - land.height(x + e, z),
            dz = y - land.height(x, z + e),
            l = hypot(dx, e, dz);
          data.set(
            [x, y, z, dx / l, e / l, dz / l, land.bare(x, z, false), ease((WATER + 0.55 - y) / 0.5)],
            k,
          );
          k += 8;
        }
        if (j % 16 === 15) yield;
      }
      k = 0;
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const a = i + j * (nx + 1),
            b = a + nx + 1;
          // no ground where only water is seen
          if (max(...[a, a + 1, b, b + 1].map((q) => data[q * 8 + 1])) < WATER - 0.5) continue;
          index.set([a, a + 1, b, b, a + 1, b + 1], k);
          k += 6;
        }
      count = k;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      layout();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index.subarray(0, k), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
    },
    draw(dark, plain) {
      if (!count && !plain) return;
      glass.use(program, { dark });
      if (plain) {
        gl.bindVertexArray(flat);
        gl.drawArrays(gl.TRIANGLES, 0, net.length / 8);
        gl.bindVertexArray(null);
        return;
      }
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    },
  };
}
