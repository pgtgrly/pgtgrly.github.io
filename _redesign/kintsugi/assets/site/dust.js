/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Dust in the light of the lamp: grains of glaze and clay that hang in the air round the eye. A grain close to it is a pale
// disc, as behind a lens. They live in a box that goes along with the eye, so there are always as many.
import { FRAG, VERT, out } from './glsl.js';
import { random } from './paintbox.js';

const VERTEX = `${VERT}
in vec4 at; // where in the box, 0 to 1, and how large
uniform vec3 box, drift, lamp, lampCol, skyHigh, warm;
uniform float burst;
uniform float dots, time, focus, open, tall, size;
out vec4 light;
out float soft;
void main() {
  vec3 q = fract(at.xyz + (drift - eye) / box + 0.02 * vec3(sin(time * 0.31 + at.w * 40.0), sin(time * 0.23 + at.x * 50.0) - time * 0.06, cos(time * 0.27 + at.y * 30.0)));
  vec3 p = eye + (q - 0.5) * box;
  gl_Position = seen(p);
  float z = gl_Position.w, r = size * (0.4 + 1.6 * at.w * at.w * at.w) * (1.0 + burst * 0.7) * dots / z;
  float blurred = abs((z - focus) / z) * open * tall;
  float wide = max(1.6, r + blurred);
  soft = clamp(blurred / wide, 0.0, 1.0);
  gl_PointSize = min(wide * 2.0, 90.0);
  vec3 l = lamp - p;
  float k = 90000.0 / (dot(l, l) + 9000.0) * (1.0 + 2.0 * burst), near = smoothstep(0.02, 0.1, z / box.z);
  float edge = smoothstep(0.5, 0.4, max(abs(q.x - 0.5), max(abs(q.y - 0.5), abs(q.z - 0.5))));
  float twinkle = 0.55 + 0.45 * sin(time * (1.0 + 3.0 * at.x) + at.y * 60.0);
  light = vec4((lampCol * k * 1.5 + skyHigh * 0.25 + warm) * twinkle * near * edge * min(1.0, pow(r * 1.6 / wide, 1.4) * 5.0), 1.0);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec4 light;
in float soft;
out vec4 o;
${out(fine)}
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = mix(exp(-r * r * 3.5) * (1.0 - r), smoothstep(1.0, 0.86, r) * (0.7 + 0.5 * r * r), soft);
  o = vec4(${fine ? 'light.rgb * bright' : 'film(light.rgb * bright)'} * max(0.0, a), 0.0);
}`;

export function dust(kit, { fine, most }) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at']),
    dice = random(3),
    all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: most * 4 }, dice), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  gl.bindVertexArray(null);
  return (v, many = most) => {
    kit.use(look, v);
    gl.bindVertexArray(all);
    gl.drawArrays(gl.POINTS, 0, Math.min(most, Math.round(many)));
  };
}
