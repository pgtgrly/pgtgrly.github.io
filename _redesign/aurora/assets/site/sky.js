/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The night behind everything: nearly black above, a little green and blue where it touches the land, and the haze that the
// curtain lights up round itself. Where no lights hang there is the band of the Milky Way, and most of the stars lie in it.
import { LAMPS } from './lamps.js';

export const ACROSS = 'vec3(0.892, -0.446, -0.067)'; // the band goes round at right angles to this
const VERTEX = `#version 300 es
in vec2 at;
uniform vec3 front, right, up;
uniform vec2 open; // how far the window reaches to the side and up, at one from the eye
out highp vec3 way;
void main() {
  way = front + right * at.x * open.x + up * at.y * open.y;
  gl_Position = vec4(at, 1.0, 1.0);
}`;
const PAINT = `#version 300 es
precision highp float;
in vec3 way;
uniform vec3 high, low;            // the two ends of the night
uniform vec4 glow[${LAMPS}];       // which way the haze burns, and how wide
uniform vec3 glowHue[${LAMPS}];
uniform sampler2D grain;
uniform float milk;                // how much of the band can be seen
out vec4 o;
void main() {
  vec3 w = normalize(way);
  float u = clamp(w.y * 1.5, 0.0, 1.0);
  vec3 c = mix(low, high, sqrt(u));
  for (int i = 0; i < ${LAMPS}; i++) c += glowHue[i] * exp((dot(w, glow[i].xyz) - 1.0) * glow[i].w);
  if (milk > 0.0) {
    const vec3 across = ${ACROSS};
    vec2 q = vec2(dot(w, vec3(0.447, 0.894, 0.0)), dot(w, across));
    vec4 a = texture(grain, q * vec2(0.55, 1.1) + 0.21), b = texture(grain, q * vec2(1.7, 2.9));
    float off = q.y + 0.10 * (a.r - 0.5), wide = exp(-off * off * 38.0), core = exp(-off * off * 170.0);
    // clouds of stars, and the dark dust that lies before them
    float dust = smoothstep(0.30, 0.72, 0.62 * a.r + 0.45 * b.r + 0.35 * smoothstep(0.0, 0.07, abs(off + 0.02)) - 0.08);
    vec3 veil = vec3(0.062, 0.082, 0.155) * wide * (0.45 + 0.9 * a.r) + vec3(0.200, 0.170, 0.205) * core * (0.4 + b.r);
    c += veil * dust * milk * smoothstep(-0.02, 0.22, w.y);
  }
  c *= 1.0 + 0.85 * min(0.0, w.y);
  // a grain finer than the steps of the screen
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - 0.5) / 255.0;
  o = vec4(c, 1.0);
}`;

export function sky(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX);
  return {
    draw(eye, { high, low, glow, glowHue, grain = null, milk = 0 }) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(false);
      kit.use(program, {
        front: eye.front,
        right: eye.right,
        up: eye.up,
        open: [eye.across, eye.high],
        high,
        low,
        glow,
        glowHue,
        milk: grain ? milk : 0,
        ...(grain ? { grain } : {}),
      });
      kit.fill();
      gl.depthMask(true);
    },
  };
}
