/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The night behind everything: nearly black above, a little green and blue where it touches the land, and the haze that the
// curtain lights up round itself.
import { LAMPS } from './lamps.js';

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
out vec4 o;
void main() {
  vec3 w = normalize(way);
  float u = clamp(w.y * 1.5, 0.0, 1.0);
  vec3 c = mix(low, high, sqrt(u));
  for (int i = 0; i < ${LAMPS}; i++) c += glowHue[i] * exp((dot(w, glow[i].xyz) - 1.0) * glow[i].w);
  c *= 1.0 + 0.85 * min(0.0, w.y);
  // a grain finer than the steps of the screen
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - 0.5) / 255.0;
  o = vec4(c, 1.0);
}`;

export function sky(kit) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX);
  return {
    draw(eye, { high, low, glow, glowHue }) {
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
      });
      kit.fill();
      gl.depthMask(true);
    },
  };
}
