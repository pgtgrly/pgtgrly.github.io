/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The washing: cotton and saris on their lines, tied and printed by hand, with the wind in them and the sun behind them.
import { FRAG, VERT, SKY, SHADE, LIGHT, NOISE, out } from './glsl.js';
import { quads } from './stage/swarm.js';

const PLACE = `${VERT}
in vec3 at; // -1 to 1 across, 0 to 1 down
in vec4 a, b; // the middle of its upper edge, how wide | how long, dice, its own beat, how much it swings
uniform float time, wind;
out vec3 p, n;
out vec2 q;
flat out vec2 is;
vec3 spot(vec2 s) {
  float w = s.y * s.y, t = time * 1.7 + b.z * 9.0;
  float folds = sin(s.x * (5.0 + 7.0 * fract(b.y * 3.7)) * min(1.6, a.w) + b.z * 4.0) * 0.035 * (0.35 + s.y);
  float sway = (sin(t + s.y * 2.2 + s.x * 0.8) * 0.5 + sin(t * 2.3 - s.y * 4.0 + s.x * 1.9) * 0.22 + 0.55) * w * b.w * wind;
  return vec3(a.x + s.x * a.w * 0.5 * (1.0 - 0.04 * s.y), a.y - s.y * b.x * (1.0 - 0.14 * min(1.0, sway * sway * 2.0)), a.z - sway * b.x * 0.42 + folds);
}
void main() {
  vec2 s = at.xy;
  p = spot(s);
  vec3 u = spot(s + vec2(0.06, 0.0)) - p, v = spot(s + vec2(0.0, 0.05)) - p;
  n = normalize(cross(v, u));
  q = s;
  is = vec2(b.y, a.w);
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec3 p, n;
in vec2 q;
flat in vec2 is;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float lamps, time;
${NOISE}
${SKY}
${SHADE(fine ? 8 : 4)}
${LIGHT}
${out(fine)}
vec3 dye(float k) {
  k = fract(k) * 8.0;
  return k < 1.0 ? vec3(0.78, 0.03, 0.13) : k < 2.0 ? vec3(0.90, 0.38, 0.02) : k < 3.0 ? vec3(0.03, 0.33, 0.33) : k < 4.0 ? vec3(0.76, 0.05, 0.34) : k < 5.0 ? vec3(0.86, 0.80, 0.68)
    : k < 6.0 ? vec3(0.08, 0.10, 0.42) : k < 7.0 ? vec3(0.88, 0.60, 0.07) : vec3(0.18, 0.40, 0.10);
}
void main() {
  float seed = is.x, away = length(p - eye), px = away * 0.0011 * 2.0;
  vec3 d = (p - eye) / away, N = normalize(n);
  if (dot(N, d) > 0.0) N = -N;
  vec3 c = dye(seed * 3.1), trim = dye(seed * 3.1 + 0.27);
  float x = q.x * is.y * 0.5, kind = fract(seed * 11.0), fine1 = smoothstep(0.03, 0.006, px);
  // tied dots in rings, stripes, or plain with a border
  if (kind < 0.42) {
    vec2 g = vec2(x, q.y * is.y * 1.3) * 9.0, i = floor(g), f = fract(g) - 0.5;
    float ring = mod(length(i - vec2(0.0, 5.0)), 4.0);
    float spot1 = smoothstep(0.24, 0.15, length(f)) * step(ring, 2.2);
    c = mix(c, vec3(0.92, 0.84, 0.64), mix(0.10, spot1, fine1));
  } else if (kind < 0.68) c = mix(c, trim, smoothstep(0.42, 0.58, abs(fract(x * 6.0) - 0.5) * 2.0) * 0.75);
  float border = max(step(0.90, q.y), step(is.y * 0.5 - 0.06, abs(x)));
  c = mix(c, trim * 1.05, border);
  c *= 0.86 + 0.28 * texture(tile, vec2(x, q.y) * 0.9 + seed).g;
  float s = shade(p, -d, 0.5), sun = dot(N, sunDir), into = max(0.0, dot(d, sunDir));
  vec3 thin = pow(c, vec3(1.15));
  vec3 all = c * (around(N) * 0.8 + sunCol * s * max(0.0, sun) * 0.9);
  all += thin * (sunCol * s * (max(0.0, -sun) * 0.30 + 0.06 + 0.32 * pow(into, 12.0)) + (horizon + glowCol * 0.5) * 0.18) * (0.75 + 0.5 * texture(tile, vec2(x * 3.0, q.y * 0.4)).r);
  all += c * lamps * vec3(1.0, 0.5, 0.2) * 0.16;
  o = give(far(all, eye, p), 1.0);
}`;
const GRID = (n, m) => {
  const list = [];
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1, j / m, (j + 1) / m];
      list.push(a, c, 0, b, c, 0, b, d, 0, a, c, 0, b, d, 0, a, d, 0);
    }
  return list;
};

export function washing(kit, { fine, most }) {
  const look = kit.program(LOOK(fine), PLACE, ['at', 'a', 'b']),
    all = quads(kit.gl, {
      most,
      parts: [4, 4],
      shape: { corners: GRID(fine ? 12 : 6, fine ? 10 : 5), size: 3 },
    });
  let n = 0,
    sent = false;
  return {
    // the first ones are the ones that matter. Each: x, y, z of the middle of its upper edge, width, length, dice, beat, swing
    set(list) {
      const near = list.slice(0, most).sort((a, b) => b[2] - a[2]);
      near.forEach(([x, y, z, w, h, dice, beat, swing = 0.5], i) =>
        all.data.set([x, y, z, w, h, dice, beat, swing], i * 8),
      );
      n = near.length;
      sent = false;
    },
    draw(values) {
      kit.gl.disable(kit.gl.CULL_FACE);
      kit.use(look, values);
      all.draw(n, sent);
      sent = true;
    },
  };
}
