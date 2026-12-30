/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is behind everything: the end of the hall, too far away to see, and the smoke that hangs in it. The last thing that is
// painted, and only where nothing stands in front of it.
import { FRAG, HOT, LIGHT, out } from './glsl.js';

const FAR = `#version 300 es
in vec2 at;
out vec2 v;
void main() {
  v = at * 0.5 + 0.5;
  gl_Position = vec4(at, 0.99999, 1.0);
}`;
const AIR = (fine) => `${FRAG}
in vec2 v;
out vec4 o;
${HOT}${LIGHT}${out(fine)}
uniform sampler2D crust;
uniform vec4 pane; // the window on the page: left, low, width, height
uniform float px, time;
void main() {
  vec2 p = pane.xy + v * pane.zw, q = (p * vec2(1.0, 0.55) + vec2(0.0, eye.y * 0.35)) / (760.0 * px);
  float n = texture(crust, q + vec2(time * 0.004, -time * 0.011)).a, m = texture(crust, q * 2.3 + vec2(-time * 0.006, -time * 0.02) + n * 0.12).b;
  float smoke = smoothstep(0.2, 0.85, n * 0.6 + m * 0.5);
  vec2 s = spot(p);
  vec3 l = texture(wide, s).rgb * scale.x * (0.03 + 0.16 * smoke) + texture(mid, s).rgb * scale.x * 0.03 * smoke;
  o = give(cold * (0.35 + 0.75 * smoke) + l + air(p), 1.0);
}`;

export function air(kit, { fine }) {
  const far = kit.program(AIR(fine), FAR);
  return {
    draw(common) {
      kit.use(far, common);
      kit.fill();
    },
  };
}
