/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All the other kites. Each one is flown from a roof and moves as they do: while its string is tight it shoots along the way
// its nose points, and when the string is let go it turns on the spot until the nose points somewhere better.
// Tissue paper on two canes, bent by the wind. The sun shines through it. Each string is one thin line that hangs a little.
import { FRAG, VERT, SKY, LIGHT, out } from './glsl.js';
import { quads } from './stage/swarm.js';
import { random, sin, cos, atan2, hypot, max, min } from './paintbox.js';

// The shape: a square that stands on its corner, and the small fin under it
const FACES = (n) => {
  const list = [],
    at = (i, j) => [i / n - j / n, 1 - (i + j) / n, 0];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      list.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
  list.push([0, -0.86, 1], [-0.2, -1.2, 1], [0.2, -1.2, 1]);
  return list.flat();
};
export const PAPER = `
// tissue paper, seen from the side of the eye: what the sky lays on it, and what the sun sends through it
vec3 tissue(vec3 dye, float layers, float cane, vec3 n, vec3 d, float sun) {
  if (dot(n, d) > 0.0) n = -n;
  float on = max(0.0, dot(n, sunDir)), through = max(0.0, -dot(n, sunDir)), into = max(0.0, dot(d, sunDir));
  vec3 thin = pow(dye, vec3(0.75 + 0.75 * layers));
  vec3 c = dye * (around(n) * 0.72 + sunCol * on * 0.36 * sun);
  c += thin * (sunCol * sun * (through * 0.17 + 0.03 + 0.42 * pow(into, 18.0)) + (horizon + glowCol * 0.5) * 0.30) * (1.0 - 0.86 * cane);
  return mix(c, c * 0.25 + vec3(0.30, 0.19, 0.09) * (around(n) * 0.6 + sunCol * on * 0.4 * sun), cane * 0.7);
}
`;
const PLACE = `${VERT}
in vec3 at;
in vec4 a, b, c; // where, how large | which way the nose, dice | where the string begins, how slack it is
uniform float time;
${SKY}
out vec2 q;
out vec3 p;
flat out vec3 n, haze;
flat out vec3 is;
void main() {
  vec3 to = normalize(c.xyz - a.xyz), up = normalize(b.xyz), side = normalize(cross(up, to));
  n = normalize(cross(side, up));
  float bend = -0.20 * at.x * at.x + 0.03 * sin(time * 17.0 + b.w * 50.0 + at.y * 5.0) * abs(at.x);
  p = a.xyz + a.w * (side * at.x + up * at.y + n * bend);
  q = at.xy;
  float away = length(a.xyz - eye);
  is = vec3(b.w, at.z, a.w / away);
  haze = vec3(veil(eye, a.xyz));
  gl_Position = seen(p);
}`;
const LOOK = (fine) => `${FRAG}
in vec2 q;
in vec3 p;
flat in vec3 n, haze;
flat in vec3 is;
out vec4 o;
uniform vec3 eye;
uniform float dots;
uniform sampler2D tile;
${SKY}
${LIGHT}
${PAPER}
${out(fine)}
vec3 ink(float k) {
  k = fract(k) * 9.0;
  return k < 1.0 ? vec3(0.86, 0.03, 0.20) : k < 2.0 ? vec3(0.95, 0.42, 0.02) : k < 3.0 ? vec3(0.02, 0.42, 0.40) : k < 4.0 ? vec3(0.10, 0.10, 0.52) : k < 5.0 ? vec3(0.90, 0.10, 0.03)
    : k < 6.0 ? vec3(0.95, 0.70, 0.08) : k < 7.0 ? vec3(0.90, 0.86, 0.74) : k < 8.0 ? vec3(0.16, 0.50, 0.08) : vec3(0.44, 0.03, 0.42);
}
void main() {
  float seed = is.x, w = 1.0 / max(3.0, is.z * dots), kind = floor(fract(seed * 13.7) * 8.0);
  vec3 one = ink(seed * 5.3), two = ink(seed * 5.3 + 0.31 + 0.2 * fract(seed * 29.0)), dye = one;
  float r = length(q), far1 = abs(q.x) + abs(q.y), in1 = 0.0;
  if (kind < 1.0) in1 = smoothstep(-w, w, q.x);
  else if (kind < 2.0) in1 = smoothstep(-w, w, -q.y - 0.05);
  else if (kind < 3.0) in1 = smoothstep(w, -w, length(q - vec2(0.0, 0.12)) - 0.36);
  else if (kind < 4.0) in1 = smoothstep(-w, w, far1 - 0.62);
  else if (kind < 5.0) in1 = smoothstep(w, -w, min(length(q - vec2(-0.36, 0.05)), length(q - vec2(0.36, 0.05))) - 0.17);
  else if (kind < 6.0) in1 = step(0.0, q.x * q.y);
  else if (kind < 7.0) in1 = smoothstep(-w, w, abs(fract((q.y - abs(q.x) * 0.9) * 2.4) - 0.5) - 0.25);
  else in1 = smoothstep(w, -w, abs(q.x) - 0.2);
  dye = mix(one, two, in1);
  if (is.y > 0.5) dye = two;
  float t = texture(tile, q * 0.31 + seed).g, line = 0.018 + 0.7 * w;
  // the two canes, and the thread that is glued into the edge
  float bow = abs(q.y - 0.94 + 0.98 * abs(q.x) * abs(q.x) * (0.55 + 0.45 * abs(q.x)));
  float cane = max(smoothstep(line, line * 0.4, abs(q.x)), smoothstep(line * 1.3, line * 0.5, bow)) * (1.0 - is.y) * min(1.0, 0.03 / w);
  vec3 c = tissue(dye * (0.84 + 0.32 * t), 0.7 + 0.5 * smoothstep(0.93, 0.97, far1), cane, n, normalize(p - eye), 1.0);
  c = mix(c, sky(normalize(vec3(p.x - eye.x, max(p.y - eye.y, 0.05), p.z - eye.z))), haze.x);
  o = give(c, 1.0);
}`;
const STRING = (steps) => `${VERT}
in vec3 at;
in vec4 a, b, c;
uniform float dots, beat, slack1;
${SKY}
out float bright1;
out float side1;
flat out float who;
void main() {
  float t = at.x;
  vec3 A = c.xyz, B = a.xyz, d = B - A;
  float all = length(d), h = 1.0 / ${steps.toFixed(1)};
  // a beat of the drum runs up every string
  float s = t * all - beat * 62.0, hit = exp(-s * s * 0.045) * 0.34 * exp(-beat * 0.5);
  float hang = (0.012 + 0.13 * c.w) * all;
  vec3 p = A + d * t + vec3(0.0, -4.0 * t * (1.0 - t) * hang, 0.0);
  vec3 tan1 = normalize(d + vec3(0.0, -4.0 * (1.0 - 2.0 * t) * hang, 0.0));
  vec3 view = normalize(p - eye), out1 = normalize(cross(tan1, view));
  p += out1 * hit;
  float away = max(0.2, dot(p - eye, view)), real = 0.0011, wide = max(real, 0.62 * away / dots);
  p += out1 * wide * at.y;
  side1 = at.y;
  bright1 = clamp(real / wide * 5.0 + 0.16, 0.0, 0.8) * (1.0 - veil(eye, p)) + 0.6 * hit;
  who = b.w;
  gl_Position = seen(p);
}`;
const THREAD = (fine) => `${FRAG}
in float bright1;
in float side1;
flat in float who;
out vec4 o;
${SKY}
${out(fine)}
void main() {
  vec3 dye = fract(who * 7.0) < 0.5 ? vec3(1.0, 0.80, 0.86) : fract(who * 7.0) < 0.75 ? vec3(1.0, 0.86, 0.5) : vec3(0.75, 0.95, 1.0);
  vec3 c = dye * (sunCol * 0.13 + horizon * 0.45 + zenith * 0.4 + moonCol * 0.3);
  o = give(c, clamp(bright1, 0.0, 1.0) * (1.0 - side1 * side1 * 0.6));
}`;

const WIND = 0.12; // the wind blows to the west, as the string of every kite shows
export function kites(kit, { fine, most }) {
  const { gl } = kit,
    steps = fine ? 14 : 8,
    names = ['at', 'a', 'b', 'c'];
  const look = kit.program(LOOK(fine), PLACE, names),
    line = kit.program(THREAD(fine), STRING(steps), names);
  const band = [];
  for (let i = 0; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps;
    band.push(a, -1, 0, b, -1, 0, b, 1, 0, a, -1, 0, b, 1, 0, a, 1, 0);
  }
  const all = quads(gl, { most, parts: [4, 4, 4], shape: { corners: FACES(fine ? 5 : 2), size: 3 } }),
    strings = quads(gl, { most: most + 330, parts: [4, 4, 4], shape: { corners: band, size: 3 } });
  const roll = random(505),
    between = (a, b) => a + (b - a) * roll();
  let list = [],
    still = [];
  const extra = [];
  const pose = (k) => {
    const x = WIND + k.wx + k.a / k.l,
      y = k.h + k.b / k.l,
      l = hypot(x, y, 1);
    const f = [x / l, y / l, -1 / l];
    k.at = f.map((v, i) => k.from[i] + v * k.l);
    // to the right of the string, and up along the sky
    const r = hypot(f[0], f[2]),
      right = [-f[2] / r, 0, f[0] / r],
      up = [right[1] * f[2] - right[2] * f[1], right[2] * f[0] - right[0] * f[2], right[0] * f[1] - right[1] * f[0]],
      s = sin(k.turn),
      c = cos(k.turn);
    k.nose = up.map((v, i) => v * c + right[i] * s);
  }; // prettier-ignore
  return {
    get list() {
      return list;
    },
    string: (from, to, dice, slack = 0) => extra.push([from, to, dice, slack]),
    // each from somebody on a roof: where from, how long its string is
    set(flyers) {
      list = flyers.slice(0, most).map(({ from, l, h = between(0.45, 1.35), wx = between(-0.42, 0.42), size = between(0.42, 0.62) }) => {
        const k = { from, l, h, wx, size, seed: roll(), a: 0, b: 0, turn: between(-0.4, 0.4), v: 2, spin: 0, pull: roll() < 0.7, left: roll(), slack: 0.1, room: l * between(0.12, 0.24), jump: 0, gone: 0 };
        k.a = between(-1, 1) * k.room;
        k.b = between(-0.7, 0.7) * k.room;
        pose(k);
        return k;
      }); // prettier-ignore
    },
    // the ones that nobody here flies: x, y, z, size, which way the nose, dice, what they look at
    rest(lying) {
      still = lying;
    },
    step(dt, wind = 1) {
      for (const k of list) {
        k.left -= dt;
        if (k.pull) {
          k.v += (7.5 * wind - k.v) * min(1, dt * 5);
          k.spin *= 1 - min(1, dt * 7);
          k.slack += (0.05 - k.slack) * min(1, dt * 8);
          if (k.left < 0 || hypot(k.a, k.b * 1.3) > k.room) {
            // let go: it turns
            k.pull = false;
            k.left = between(0.5, 2.4);
            k.way = roll() < 0.5 ? -1 : 1;
            k.to = atan2(-k.a + between(-0.5, 0.5) * k.room, -k.b + between(0.1, 0.7) * k.room);
          }
        } else {
          k.v += (0.7 - k.v) * min(1, dt * 4);
          k.spin += (k.way * 4.6 - k.spin) * min(1, dt * 6);
          k.slack += (0.55 - k.slack) * min(1, dt * 3);
          k.b -= dt * 0.7;
          const off = atan2(sin(k.to - k.turn), cos(k.to - k.turn));
          if (k.left < 0 && Math.abs(off) < 0.35) {
            k.pull = true;
            k.left = between(0.7, 2.2);
          }
        }
        k.turn += k.spin * dt;
        const v = k.v + k.jump * 9;
        k.jump *= 1 - min(1, dt * 5);
        k.a += sin(k.turn) * v * dt;
        k.b += cos(k.turn) * v * dt;
        pose(k);
      }
    },
    // a tug at every string: it reaches each kite when it has run up to it
    beat(since, dt) {
      for (const k of list)
        if (since * 62 >= k.l && (since - dt) * 62 < k.l)
          Object.assign(k, { jump: 1, pull: true, left: 0.8 });
    },
    // how many are still up, the last ones first to go
    draw(values, share = 1) {
      let n = 0;
      for (let i = 0; i < list.length; i++) {
        const k = list[i],
          home = min(1, max(0, (share - i / list.length) * 6));
        if (home <= 0) continue;
        const at = home < 1 ? k.from.map((v, j) => v + (k.at[j] - v) * home) : k.at;
        all.data.set([...at, k.size, ...k.nose, k.seed, ...k.from, k.slack], n * 12);
        n++;
      }
      strings.data.set(all.data.subarray(0, n * 12));
      const flying = n;
      for (const [x, y, z, size, nose, dice, to = [x + 0.6, y + 0.5, z + 4]] of still)
        if (n < most) all.data.set([x, y, z, size, ...nose, dice, ...to, 0], n++ * 12);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      kit.use(look, values);
      all.draw(n);
      n = flying;
      return () => {
        // and whatever else hangs on a string
        for (const [from, to, dice, slack] of extra.splice(0))
          if (n < most + 330) strings.data.set([...to, 0, 0, 1, 0, dice, ...from, slack], n++ * 12);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        kit.use(line, values);
        strings.draw(n);
        gl.disable(gl.BLEND);
      };
    },
  };
}
