/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mirrors in the valley: six-sided plates on posts, each with a small picture of the sky in it. Each one belongs to a
// spot on the rock and turns half as far as the spot moves, so when the spots swim the whole field turns with them.
import { quads } from './stage/swarm.js';

const MANY = { full: 1000, light: 220, still: 220 };
const AWAY = 30; // metres: how far behind the rock a mirror thinks its spot is, so that small ways are still seen

const vertex = `#version 300 es
layout(location=0) in vec3 at;
layout(location=1) in vec4 stand;  // middle, half the size
layout(location=2) in vec4 face;   // where it looks, dust
uniform vec4 rows[4];
uniform vec3 eye;
out vec2 q;
out vec3 seen;
flat out vec3 n;
flat out float dirt;
flat out float post;
flat out vec4 mine;
void main() {
  vec3 side = normalize(cross(vec3(0., 1., 0.), face.xyz)), up = cross(face.xyz, side);
  vec3 p = stand.xyz;
  if (at.z < .5) p += stand.w * (at.x * side + at.y * up);
  else p += vec3(at.x * stand.w * .09, at.y * stand.y - .1 * stand.w, -.12 * stand.w);
  q = at.xy;
  seen = p - eye;
  n = face.xyz;
  dirt = face.w;
  post = at.z;
  mine = stand;
  vec4 w = vec4(p, 1.);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 q;
in vec3 seen;
flat in vec3 n;
flat in float dirt;
flat in float post;
flat in vec4 mine;
uniform vec3 zenith, middle, horizon, sand, stone;
uniform vec4 sun;   // where the sun is for the mirrors, how strong
uniform vec4 hour;
uniform vec3 wiped; // Botch's cloth: from which angle on the glass is clean, where he is now
out vec4 o;
float line(float d, float w, float e) { return 1. - smoothstep(w - e, w + e, abs(d)); }
void main() {
  float lit = .35 + .65 * smoothstep(hour.y - 2.5, hour.y + 2.5, mine.z) * hour.x;
  vec3 haze = horizon * .5 + stone * .3;
  float away = clamp(length(seen) * .004, 0., .5);
  if (post > .5) {
    vec3 c = mix(sand * .34, horizon * .75, line(q.x - .5, .16, .2) * .8) * lit;
    o = vec4(mix(c, haze, away), 1.);
    return;
  }
  vec3 v = normalize(seen);
  vec2 a = abs(q);
  float hex = max(a.y * 1.1547, a.x + a.y * .57735), e = fwidth(hex);
  if (dot(v, n) > 0.) {
    vec3 c = sand * .2 + horizon * .14 * (1. - hex) + horizon * .5 * line(hex - .9, .05, e);
    o = vec4(mix(c * lit, haze, away), 1.);
    return;
  }
  vec3 m = normalize(n + .19 * vec3(q.x * .5, q.y, 0.));
  vec3 r = reflect(v, m);
  vec3 c = mix(horizon, middle, smoothstep(-.03, .2, r.y));
  c = mix(c, zenith, smoothstep(.16, .85, r.y));
  float hill = r.y - .05 - .035 * sin(r.x * 9. + 1.) - .02 * sin(r.x * 23.);
  c = mix(sand * (.35 + .4 * lit) + stone * .25, c, smoothstep(-.012, .012, hill));
  float s = max(0., dot(r, sun.xyz));
  c += (pow(s, 60.) * .55 + pow(s, 700.) * 2.6) * vec3(1., .86, .6) * sun.w;
  c = c * .93 + .03;
  float seam = min(min(abs(q.x), abs(q.x * .5 + q.y * .866)), abs(q.x * .5 - q.y * .866));
  c *= 1. - .5 * (1. - smoothstep(.008, .008 + e, seam)) * step(hex, .9);
  c += .16 * line(q.x * .6 + q.y - .35, .05, .05) * lit;
  if (dirt > 0.) {
    float g = atan(q.y, q.x) - wiped.x, clean = smoothstep(-.06, .06, g) * wiped.y;
    float grit = .88 + .12 * sin(q.x * 9. + 4. * sin(q.y * 7.)) + .1 * q.y;
    c = mix(mix(c, sand * (.55 + .35 * lit) * grit, dirt * .93), c, clean);
    c += .8 * line(g, .03, .03) * wiped.y * horizon;
  }
  float frame = smoothstep(.9 - e, .9 + e, hex);
  vec3 steel = mix(sand * .3, horizon + .1, .5 + .5 * q.y) * (.4 + .6 * lit);
  c = mix(c, steel, frame);
  o = vec4(mix(c, haze, away), 1.);
}`;

// six corners round a middle, and a post of two triangles
function plate() {
  const out = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i - 0.5) * Math.PI) / 3,
      b = ((i + 0.5) * Math.PI) / 3;
    out.push(0, 0, 0, Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0, Math.cos(b) * 1.02, Math.sin(b) * 1.02, 0);
  }
  out.push(-0.5, -1, 1, 0.5, -1, 1, 0.5, 0, 1, -0.5, -1, 1, 0.5, 0, 1, -0.5, 0, 1);
  return { corners: out, size: 3 };
}

export function field(kit, level, random) {
  const program = kit.program(fragment, vertex, ['at', 'stand', 'face']);
  const most = MANY[level];
  const sheet = quads(kit.gl, { most: most + 4, parts: [4, 4], shape: plate() });
  const stand = [];
  let n = 0;
  return {
    most,
    stand,
    // `ways` are the stretches along the cliff that somebody sees: from, to, how near the camera may come
    plant(ways, avoid) {
      stand.length = 0;
      const long = ways.reduce((sum, w) => sum + (w.to - w.from) * w.many, 0);
      for (const w of ways) {
        const many = Math.round((most * (w.to - w.from) * w.many) / long),
          area = (w.to - w.from) * (w.deep - w.first),
          gap = Math.sqrt(area / many),
          size = Math.min(1.75, gap * 0.36);
        const across = Math.max(1, Math.round((w.to - w.from) / gap)),
          rows = Math.ceil(many / across);
        for (let k = 0; k < many; k++) {
          const row = Math.floor(k / across),
            x =
              w.from +
              ((k % across) + (row % 2) * 0.5 + 0.25 + 0.3 * (random() - 0.5)) * ((w.to - w.from) / across),
            z = w.first + ((row + 0.5 + 0.3 * (random() - 0.5)) / rows) * (w.deep - w.first);
          if (avoid(x, z)) continue;
          stand.push({ x, y: size * (1.15 + 0.35 * random()), z, size, turn: random() });
        }
      }
      stand.sort((a, b) => a.z - b.z);
    },
    clear: () => (n = 0),
    // a mirror, and the direction it looks in: as a turn to the side and up
    put(x, y, z, size, side, up, dust = 0) {
      if (n >= most + 4) return;
      const d = sheet.data,
        i = n++ * sheet.stride,
        c = Math.cos(up);
      d[i] = x;
      d[i + 1] = y;
      d[i + 2] = z;
      d[i + 3] = size;
      d[i + 4] = Math.sin(side) * c;
      d[i + 5] = Math.sin(up);
      d[i + 6] = Math.cos(side) * c;
      d[i + 7] = dust;
    },
    // turned towards a place on the rock
    aim(m, x, y, lift) {
      this.put(
        m.x,
        m.y,
        m.z,
        m.size,
        Math.atan((x - m.x) / AWAY) * 0.95,
        0.1 + 0.5 * Math.atan((y - 8) / AWAY) + lift,
      );
    },
    draw(values) {
      kit.use(program, values);
      sheet.draw(n);
    },
  };
}
