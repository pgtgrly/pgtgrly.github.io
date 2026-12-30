/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything on the roofs that a lathe could make: water tanks, clay pots, poles, domes and spires, and the crowns of the trees.
// One mesh of rings. The card bends it into the shape that is asked for.
import { FRAG, VERT, SKY, SHADE, LIGHT, out } from './glsl.js';
import { quads } from './stage/swarm.js';

const PLACE = `${VERT}
in vec3 at; // how far round, how far up
in vec4 a, b; // its foot, how wide | how high, what it is, dice, colour
uniform sampler2D tile;
out vec3 p, n;
out vec2 q;
flat out vec4 is;
float bump(float x) { return exp(-x * x); }
float wide(float t, float round1) {
  float k = b.y;
  if (k < 0.5) return t > 0.86 ? mix(1.0, 0.36, smoothstep(0.86, 0.94, t)) * (t > 0.995 ? 0.0 : 1.0) : 1.0 - 0.045 * abs(sin(t * 18.0)) - 0.12 * bump(t * 14.0);
  if (k < 1.5) return t < 0.74 ? 0.42 + 0.58 * sin(3.1416 * pow(t / 0.80, 0.85)) : t < 0.9 ? 0.50 + 0.10 * bump((t - 0.74) * 12.0) : 0.66;
  if (k < 2.5) return t < 0.22 ? 0.93 : t < 0.86 ? 1.02 * pow(max(0.0, 1.0 - pow((t - 0.22) / 0.66, 2.3)), 0.62) : 0.07 * (1.0 + 1.4 * bump((t - 0.93) * 40.0)) * step(t, 0.99);
  if (k < 3.5) return 1.0;
  if (k < 4.5) return pow(max(0.0, sin(3.1416 * clamp(t * 0.97 + 0.03, 0.0, 1.0))), 0.55) * (0.72 + 0.66 * texture(tile, vec2(round1 * 1.0, t * 0.6) + b.z * 5.0).b);
  if (k < 5.5) return t < 0.88 ? mix(1.0, 0.62, t) + 0.52 * (bump((t - 0.42) * 60.0) + bump((t - 0.68) * 60.0) + bump((t - 0.86) * 60.0)) + 0.03 * sin(round1 * 100.5) : t < 0.985 ? 0.72 * sqrt(max(0.0, 1.0 - pow((t - 0.88) / 0.105, 2.0))) : 0.05;
  if (k < 6.5) return t < 0.88 ? (0.16 + 0.84 * pow(1.0 - t / 0.88, 0.62)) * (0.92 + 0.10 * abs(cos(round1 * 25.13))) : t < 0.93 ? 0.30 : t < 0.985 ? 0.12 : 0.03;
  return 0.78 + 0.22 * sin(3.1416 * t);
}
void main() {
  float ang = at.x * 6.28318, r = wide(at.y, at.x), r2 = wide(min(1.0, at.y + 0.02), at.x) - wide(max(0.0, at.y - 0.02), at.x);
  vec2 c = vec2(cos(ang), sin(ang));
  p = vec3(a.x + c.x * r * a.w, a.y + at.y * b.x, a.z + c.y * r * a.w);
  n = normalize(vec3(c.x, -clamp(r2 * a.w / (0.04 * b.x), -4.0, 4.0), c.y));
  q = vec2(at.x, at.y);
  is = vec4(b.yzw, a.w);
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec3 p, n;
in vec2 q;
flat in vec4 is;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile;
uniform float lamps, time;
${SKY}
${SHADE(fine ? 11 : 5)}
${LIGHT}
${out(fine)}
void main() {
  vec3 d = normalize(p - eye), N = normalize(n), c, own = vec3(0.0);
  float k = is.x, seed = is.y, gloss = 0.0, leaf = 0.0;
  vec4 t1 = texture(tile, vec2(q.x * 2.0, q.y) + seed * 5.0), t2 = texture(tile, vec2(q.x * 5.0, q.y * 3.0) + seed);
  if (k < 0.5) { c = is.z < 0.62 ? vec3(0.018, 0.020, 0.026) : is.z < 0.8 ? vec3(0.60, 0.60, 0.56) : vec3(0.05, 0.16, 0.36); c *= 0.8 + 0.5 * t1.g; gloss = 0.30; }
  else if (k < 1.5) { c = mix(vec3(0.46, 0.17, 0.08), vec3(0.66, 0.56, 0.42), step(0.5, seed) * step(0.6, fract(q.y * 6.0 + 0.1 * sin(q.x * 50.0))) * 0.8) * (0.75 + 0.5 * t1.g); gloss = 0.06; }
  else if (k < 2.5) c = vec3(0.68, 0.62, 0.50) * (0.72 + 0.5 * t1.r);
  else if (k < 3.5) c = vec3(0.36, 0.25, 0.10) * (0.7 + 0.5 * t1.g);
  else if (k < 4.5) { c = mix(vec3(0.035, 0.11, 0.025), vec3(0.16, 0.24, 0.05), t2.b) * (0.4 + 1.1 * t2.g); N = normalize(N + (vec3(t2.r, t2.b, t1.g) - 0.45) * 1.7); leaf = 1.0; }
  else if (k < 5.5) c = vec3(0.60, 0.42, 0.25) * (0.7 + 0.5 * t1.r) * (0.72 + 0.28 * step(0.3, fract(q.y * 34.0)));
  else if (k < 6.5) c = mix(vec3(0.66, 0.50, 0.34), vec3(0.62, 0.30, 0.20), is.z) * (0.62 + 0.7 * t2.g) * (0.68 + 0.32 * step(0.34, fract(q.y * 26.0)));
  else c = vec3(0.4, 0.16, 0.05);
  float sun = dot(N, sunDir), s = shade(p, normalize(n), texture(tile, gl_FragCoord.xy / 256.0).a);
  vec3 light = around(N) * open(p, normalize(n)) + sunCol * s * (max(0.0, sun) + leaf * 0.25 * max(0.0, -sun));
  own += c * vec3(1.0, 0.5, 0.18) * lamps * 0.3 * max(0.0, -N.y + 0.4);
  vec3 all = c * light + own;
  vec3 m = reflect(d, N);
  float f = pow(1.0 - max(0.0, dot(-d, N)), 4.0);
  all += (sky(m) * (0.10 + 0.8 * f) + sunCol * s * pow(max(0.0, dot(m, sunDir)), 40.0) * 0.8) * gloss;
  o = give(far(all, eye, p), 1.0);
}`;
const RINGS = (round, up) => {
  const list = [];
  for (let j = 0; j < up; j++)
    for (let i = 0; i < round; i++) {
      const [a, b, c, d] = [i / round, (i + 1) / round, j / up, (j + 1) / up];
      list.push(a, c, 0, b, d, 0, b, c, 0, a, c, 0, a, d, 0, b, d, 0);
    }
  return list;
};

export function rounds(kit, { fine, most }) {
  const look = kit.program(LOOK(fine), PLACE, ['at', 'a', 'b']),
    all = quads(kit.gl, {
      most,
      parts: [4, 4],
      shape: { corners: RINGS(fine ? 22 : 12, fine ? 26 : 13), size: 3 },
    });
  let n = 0,
    sent = false;
  return {
    set(list) {
      const near = list.slice(0, most).sort((a, b) => b[2] - a[2]);
      near.forEach(([x, y, z, r, h, kind, dice, tint], i) =>
        all.data.set([x, y, z, r, h, kind, dice, tint], i * 8),
      );
      n = near.length;
      sent = false;
    },
    draw(values) {
      kit.use(look, values);
      all.draw(n, sent);
      sent = true;
    },
  };
}
