/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What hangs in the air round the eye: dust that glows when a lamp is near. A grain close to the eye is a pale disc, as behind
// a lens. They live in a box that goes along with the eye, so there are always as many.
import { FRAG, VERT, SHINE, out } from './glsl.js';
import { random } from './paintbox.js';

const VERTEX = `${VERT}
${SHINE}
in vec4 at; // where in the box, 0 to 1, and how large
uniform float dots, time, tall, glowing;
out vec4 light;
out float soft;
const vec3 BOX = vec3(13.0, 9.0, 13.0);
void main() {
  vec3 q = fract(at.xyz - eye / BOX + 0.03 * vec3(sin(time * 0.31 + at.w * 40.0) + time * 0.12, sin(time * 0.23 + at.x * 50.0) + time * 0.2, cos(time * 0.27 + at.y * 30.0)));
  vec3 p = eye + (q - 0.5) * BOX;
  gl_Position = seen(p);
  float z = gl_Position.w, r = 0.012 * (0.4 + 1.6 * at.w * at.w * at.w) * dots / z;
  float blurred = max(0.0, 2.6 - z) / z * 0.0045 * tall;
  float wide = max(1.3, r + blurred);
  soft = clamp(blurred / wide, 0.0, 1.0);
  gl_PointSize = min(wide * 2.0, 70.0);
  float edge = smoothstep(0.5, 0.36, max(abs(q.x - 0.5), max(abs(q.y - 0.5), abs(q.z - 0.5)))) * smoothstep(0.25, 0.8, z);
  float twinkle = 0.55 + 0.45 * sin(time * (1.0 + 3.0 * at.x) + at.y * 60.0);
  light = vec4((shine(p, vec3(0.0, 1.0, 0.0)) + vec3(0.1, 0.06, 0.04)) * glowing * twinkle * edge * min(1.0, r * r * 3.0 / (wide * wide) + 0.08), 1.0);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec4 light;
in float soft;
out vec4 o;
${out(fine)}
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = mix(exp(-r * r * 3.5) * (1.0 - r), smoothstep(1.0, 0.86, r) * (0.7 + 0.5 * r * r), soft);
  o = vec4(${fine ? 'light.rgb * bright' : 'light.rgb'} * max(0.0, a) * 9.0, 0.0);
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
  return (v) => {
    kit.use(look, v);
    gl.bindVertexArray(all);
    gl.drawArrays(gl.POINTS, 0, most);
  };
}
