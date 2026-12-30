/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The half of the wire that is on your side of the flame. Room.js only knows the far half: what hangs here is seen against the
// light, as large as a lampshade before your nose, with the flame shining through its films and holes.
import { quads } from './stage/swarm.js';
import { RING, TAU } from './size.js';

const COLUMNS = 56;
const PUT = `#version 300 es
precision highp float;
in vec2 at;
in vec4 where; // the angle of its middle, half its width
uniform vec4 rows[4];
uniform vec3 eye;
out vec3 p;
out float a;
void main() {
  a = where.x + at.x * where.y;
  p = vec3(sin(a) * ${RING[0]}, ${RING[1]} + (at.y * 0.5 + 0.5) * ${RING[2]}, -cos(a) * ${RING[0]});
  vec4 c = vec4(p, 1.0);
  gl_Position = vec4(dot(rows[0], c), dot(rows[1], c), dot(rows[2], c), dot(rows[3], c));
  vec2 m = vec2(sin(where.x), -cos(where.x)); // a whole column is seen or isn't
  if (dot(eye.xz, m) < ${RING[0]}) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const CARD = `#version 300 es
precision highp float;
in vec3 p;
in float a;
uniform sampler2D ring, paper;
uniform vec2 part;
uniform vec3 eye, flame;
uniform vec2 how; // how bright the flame is, how much of this is seen
out vec4 o;
float seen(vec2 at) { return textureLod(ring, at, 0.0).a; }
void main() {
  float x = fract(a / 6.2831853 + 0.5 - part.x + 0.5) - 0.5;
  vec2 at = vec2(x * part.y + 0.5, (p.y - ${RING[1]}) / ${RING[2]});
  if (at.x < 0.0 || at.x > 1.0) discard;
  vec4 g = textureLod(ring, at, 0.0);
  if (g.a < 0.004) discard;
  vec3 k = g.rgb / g.a;
  float film = smoothstep(0.24, 0.6, max(k.r, k.g));
  // how near to the flame the line of sight goes by
  vec3 d = normalize(p - eye), to = flame - p;
  float by = length(cross(to, d)), glow = how.x * (0.32 / (0.3 + by * 3.2) + 0.9 * exp(-by * by * 60.0));
  // light creeps round every edge of the card
  vec2 e = vec2(0.0035 * part.y, 0.0075);
  float rim = 1.0 - 0.25 * (seen(at + vec2(e.x, 0.0)) + seen(at - vec2(e.x, 0.0)) + seen(at + vec2(0.0, e.y)) + seen(at - vec2(0.0, e.y)));
  vec3 card = vec3(0.17, 0.02, 0.035) + vec3(0.62, 0.085, 0.03) * glow * (0.6 + 0.8 * textureLod(paper, vec2(a * 0.6, p.y * 1.1), 0.0).g) + rim * vec3(1.4, 0.62, 0.2) * (0.3 + glow);
  vec3 c = mix(card, k * (0.62 + 0.75 * glow) + glow * vec3(0.2, 0.12, 0.05), film);
  o = vec4(min(c, vec3(1.0)), 1.0) * g.a * how.y;
}`;

export function front(kit) {
  const { gl } = kit,
    program = kit.program(CARD, PUT, ['at', 'where']),
    q = quads(gl, { most: COLUMNS, parts: [4] });
  for (let i = 0; i < COLUMNS; i++)
    q.data.set([((i + 0.5) / COLUMNS) * TAU, (TAU / COLUMNS / 2) * 1.002], i * q.stride);
  let sent = false;
  return {
    draw(eye, values) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(program, { rows: eye.rows.flat(), eye: eye.at, ...values });
      q.draw(COLUMNS, sent);
      sent = true;
      gl.disable(gl.BLEND);
    },
  };
}
