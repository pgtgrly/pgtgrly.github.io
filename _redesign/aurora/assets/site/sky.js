/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The night behind everything: nearly black above, a little green and blue where it touches the land, and the haze that the
// curtain lights up round itself. The stars are sprites and stay where they are.
import { random } from './paintbox.js';
import { DOT, FLAKE, SPARK } from './sprites.js';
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

export function sky(kit, cut, most) {
  const { gl } = kit,
    program = kit.program(PAINT, VERTEX);
  const stars = cut.list(most),
    dice = random(909),
    band = [0.42, 0.55, -0.72];
  const n = Math.hypot(...band);
  for (let i = 0; i < most; i++) {
    let v;
    // most lie loosely about, some along the milky way
    for (let k = 0; k < 9; k++) {
      const a = dice() * Math.PI * 2,
        y = dice() ** 0.8;
      v = [Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)];
      if (i % 3 || Math.abs((v[0] * band[0] + v[1] * band[1] + v[2] * band[2]) / n) < 0.09) break;
    }
    const big = dice() ** 9,
      hue = dice() < 0.25 ? [1, 0.84, 0.66] : dice() < 0.5 ? [0.72, 0.84, 1] : [0.95, 0.97, 1];
    stars.face([v[0] * 800, v[1] * 800, v[2] * 800], big > 0.4 ? 11 : 1.5 + 2.4 * dice(), {
      shape: big > 0.62 ? FLAKE : big > 0.4 ? SPARK : DOT,
      hue,
      alpha: big > 0.4 ? 0.9 : 0.25 + 0.6 * dice(),
      add: 1,
      twinkle: 0.001 + dice() * 0.99,
    });
  }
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
    // they go along with whoever looks
    stars(eye, clock) {
      const r = eye.rows4,
        away = r.slice();
      for (let i = 0; i < 4; i++)
        away[i * 4 + 3] = i === 2 ? r[11] + r[8] * eye.at[0] + r[9] * eye.at[1] + r[10] * eye.at[2] : 0;
      stars.draw({ rows4: away, right: eye.right, up: eye.up }, { clock });
    },
  };
}
