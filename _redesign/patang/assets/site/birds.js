/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The birds, who would rather have this day over: pigeons that sit on our wall until the kite is caught above them, a flock
// that goes round and round over the roofs, and green parakeets on their way home through the last sun.
import { FRAG, VERT, SKY, LIGHT, out } from './glsl.js';
import { quads } from './stage/swarm.js';
import { random, sin, cos, mix, clip, ease } from './paintbox.js';

// x: along the wing, y: forwards, z: 1 for what doesn't beat
const BIRD = [
  [0, 0.62, 1], [-0.13, 0.05, 1], [0.13, 0.05, 1],
  [-0.13, 0.05, 1], [0, -0.75, 1], [0.13, 0.05, 1],
  [0.05, 0.3, 0], [0.05, -0.22, 0], [0.62, 0.22, 0],
  [0.62, 0.22, 0], [0.05, -0.22, 0], [1.15, -0.2, 0],
  [-0.05, 0.3, 0], [-0.62, 0.22, 0], [-0.05, -0.22, 0],
  [-0.62, 0.22, 0], [-1.15, -0.2, 0], [-0.05, -0.22, 0],
].flat(); // prettier-ignore
const PLACE = `${VERT}
in vec3 at;
in vec4 a, b; // where, how large | which way, what it is, its beat
${SKY}
${LIGHT}
out vec3 c;
void main() {
  vec3 f = normalize(b.xyz + 1e-4);
  float kind = floor(b.w), beat = fract(b.w) * 6.283, folded = step(1.5, kind);
  vec3 r = normalize(vec3(-f.z, 0.0, f.x) + 1e-5), u = cross(r, f);
  float wing = (1.0 - at.z) * (1.0 - folded), x = at.x * mix(1.0, 0.16, folded * (1.0 - at.z));
  float flap = sin(beat) * 0.85 + 0.15;
  vec3 p = a.xyz + a.w * (r * x * mix(1.0, cos(flap), wing) + f * at.y + u * abs(at.x) * sin(flap) * wing);
  vec3 n = normalize(u - r * sign(at.x) * sin(flap) * wing);
  float k = mod(kind, 2.0);
  vec3 dye = k < 0.5 ? mix(vec3(0.34, 0.36, 0.42), vec3(0.80, 0.78, 0.76), step(0.6, fract(a.w * 91.0))) * (0.75 + 0.5 * at.z) : mix(vec3(0.10, 0.46, 0.05), vec3(0.04, 0.24, 0.10), abs(at.x));
  c = dye * (around(n) + sunCol * (max(0.0, dot(n, sunDir)) * 0.7 + max(0.0, -dot(n, sunDir)) * 0.3));
  c = far(c, eye, p);
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec3 c;
out vec4 o;
${out(fine)}
void main() { o = give(c, 1.0); }`;

export function birds(kit, { fine }) {
  const look = kit.program(LOOK(fine), PLACE, ['at', 'a', 'b']),
    roll = random(9),
    FLOCKS = fine ? [22, 60, 34] : [9, 18, 12],
    most = FLOCKS.reduce((a, b) => a + b),
    all = quads(kit.gl, { most, parts: [4, 4], shape: { corners: BIRD, size: 3 } });
  const each = FLOCKS.flatMap((n, flock) =>
    Array.from({ length: n }, (_, i) => ({ flock, i, n, a: roll(), b: roll(), c: roll(), d: roll() })),
  );
  // where the middle of a flock is
  const middle = [
    (s) => [
      mix(0.4, 26, ease(s / 5)) * cos(s * 0.42) - 2 + s * 0.4,
      14.2 + 9 * ease(s / 4),
      -13 - mix(0, 34, ease(s / 5)) - 9 * sin(s * 0.42),
    ],
    (s) => [-12 + 34 * cos(s * 0.31), 31 + 5 * sin(s * 0.5), -168 + 40 * sin(s * 0.31)],
    (s) => [22 - s * 7, 23.5 + 2.4 * sin(s * 0.9), -262 - 6 * sin(s * 0.3)],
  ];
  function where(q, s) {
    const lag = q.a * 1.4,
      m = middle[q.flock](Math.max(0, s - lag)),
      wide = [2.6, 9, 5][q.flock],
      w = s * (0.8 + q.b) + q.c * 40;
    return [
      m[0] + (q.b - 0.5) * wide + 0.8 * sin(w),
      m[1] + (q.c - 0.5) * wide * 0.5 + 0.5 * sin(w * 1.3),
      m[2] + (q.d - 0.5) * wide + 0.8 * cos(w * 0.8),
    ];
  }
  return {
    // `up`: seconds since the pigeons on our wall were frightened, `home`: how far the parakeets are on their way, in seconds
    draw(values, { t, u, up, home }) {
      let n = 0;
      for (const q of each) {
        if ([u > 0.9, u < 0.9 || u > 2.95, u < 2.15 || u > 2.98][q.flock]) continue;
        const size = [0.24, 0.3, 0.3][q.flock] * (0.85 + 0.3 * q.d);
        if (!q.flock && up < q.a * 0.35) {
          // on the wall, side by side
          all.data.set(
            [-2.2 + (q.i / q.n) * 7.4 + q.b * 0.2, 13.15, -11.7, size, q.c - 0.5, 0.45, 1, 2 + 0.2],
            n++ * 8,
          );
          continue;
        }
        const s = [up - q.a * 0.35, t, home][q.flock],
          p = where(q, s),
          next = where(q, s + 0.05),
          beat = (t * (q.flock === 2 ? 3.4 : 2.7) * (0.9 + 0.2 * q.b) + q.c * 9) % 1,
          start = q.flock ? 1 : clip((up - q.a * 0.35) * 2);
        const seat = [-2.2 + (q.i / q.n) * 7.4 + q.b * 0.2, 13.15, -11.7];
        all.data.set(
          [
            ...(start < 1 ? p.map((v, i) => mix(seat[i], v, start)) : p),
            size,
            ...next.map((v, i) => v - p[i]),
            (q.flock === 2 ? 1 : 0) + Math.min(0.99, beat),
          ],
          n++ * 8,
        );
      }
      if (!n) return;
      kit.use(look, values);
      all.draw(n);
    },
  };
}
