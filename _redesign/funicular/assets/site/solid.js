/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws what build.js makes, under the same sun as the mountain and in the same inks. Enamel, brass and glass also throw
// back a little of the sky, and lamps burn by themselves.
import { MAP } from './land.js';
import { AIR, LIT } from './light.js';
import { PLACES } from './build.js';

const VERTEX = `#version 300 es
precision highp float;
in vec3 at, uv;
in vec4 n, colour;
uniform vec4 rows[4], stand[3];
uniform vec4 how; // how much nearer to the eye it counts than it is, whether the mountain's shade falls on it, and lamps
uniform sampler2D seen;
out vec3 p, turned, print;
out vec4 dye;
out vec3 more;
${LIT}${MAP}
void main() {
  vec4 q = vec4(at, 1.);
  p = vec3(dot(stand[0], q), dot(stand[1], q), dot(stand[2], q));
  turned = vec3(dot(stand[0].xyz, n.xyz), dot(stand[1].xyz, n.xyz), dot(stand[2].xyz, n.xyz));
  print = uv;
  dye = colour;
  vec4 s = textureLod(seen, mapped(p.xz), 0.);
  more = vec3(max(0., n.w), mix(1., see(s.rg), how.y), s.a * how.y);
  vec4 w = vec4(p, 1.);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
  // a car that is drawn larger than it is must not get stuck in the mountain
  gl_Position.z -= gl_Position.w * .6 * (1. / max(1., gl_Position.w - how.x) - 1. / max(1., gl_Position.w));
}`;
const PAINT = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 p, turned, print;
in vec4 dye;
in vec3 more;
out vec4 o;
uniform sampler2DArray skin;
uniform vec4 how, tint; // how.w: how many times larger than life it is, and so how much less air is in front of it
uniform vec3 middle, low;
${LIT}${AIR}
void main() {
  vec3 n = normalize(turned), v = normalize(eye - p), r = reflect(-v, n);
  float rim = 1. - max(0., dot(n, v)), glint = max(0., dot(r, sun.xyz));
  // to the power of 26
  glint *= glint;
  float four = glint * glint, eight = four * four;
  glint *= eight * eight * eight;
  vec3 c = dye.rgb * texture(skin, print).rgb * tint.rgb;
  float open = more.y * edge(p, .5);
  vec3 s = shine(c, n, open, 0., .92);
  // the sky in the enamel, brightest just over the horizon
  float sky = smoothstep(-.05, .25, r.y) * (1. - .55 * smoothstep(.35, .95, r.y));
  s += mix(middle, low, .6) * sky * more.x * (.14 + .34 * rim * rim * rim) * (.55 + .7 * open);
  s += sunlight * glint * more.x * open * .8;
  s += c * WARM * lamps * more.z * .8;
  float burn = dye.a * (dye.a > .9 ? max(how.z, .42) : .3 + .75 * how.z);
  // a lamp that is out: how.z is below 0 then
  burn *= 1. + min(0., how.z);
  // what is only a shadow has one colour
  s = mix(tint.rgb, s, tint.a);
  s = mix(s, c * vec3(1.16, 1.06, .92) * (.55 + .5 * how.z), min(1., burn * 1.1));
  s += c * (shade * .3 + WARM * lamps * .13);
  s = mix(air(s, eye + (p - eye) / how.w), s, .75 * burn);
  // lamps shine through the clouds, and the rays of the poster lie in front of them
  o = vec4(mix(veil(s, p), s, max(.6 * burn * step(.985, dye.a), step(5.5, how.w))), 1.);
}`;

const HOME = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
const NO_TINT = [1, 1, 1, 1];

export function solids(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX, PLACES);
  let lamps = 1;
  return {
    begin(values) {
      lamps = values.lamps;
      kit.use(program, { tint: NO_TINT, ...values });
    },
    // `stand`: three rows of four numbers, where it stands. `near`: metres that it counts nearer
    draw(
      { vao, n },
      stand = HOME,
      { near = 0, shade = 1, lamp = lamps, big = 1, tint = null, from = 0, count = n } = {},
    ) {
      const { where } = program;
      gl.uniform4fv(where.stand.at, stand);
      gl.uniform4f(where.how.at, near, shade, lamp, big);
      if (tint) gl.uniform4f(where.tint.at, ...tint, 0);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, from, count);
      if (tint) gl.uniform4f(where.tint.at, 1, 1, 1, 1);
    },
  };
}
// where a thing stands that is turned by three directions and `k` times as large
export const rows = (o, x, y, z, k = 1) => [
  x[0] * k,
  y[0] * k,
  z[0] * k,
  o[0],
  x[1] * k,
  y[1] * k,
  z[1] * k,
  o[1],
  x[2] * k,
  y[2] * k,
  z[2] * k,
  o[2],
];

// the same thing pressed flat along the light `s` onto the slope through `o` with the normal `n`: its shadow
export function fallen(r, s, o, n) {
  const d = s[0] * n[0] + s[1] * n[1] + s[2] * n[2],
    out = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      const over =
        r[j] * n[0] +
        r[4 + j] * n[1] +
        r[8 + j] * n[2] -
        (j < 3 ? 0 : o[0] * n[0] + o[1] * n[1] + o[2] * n[2]);
      out.push(r[4 * i + j] - (s[i] / d) * over);
    }
  return out;
}
