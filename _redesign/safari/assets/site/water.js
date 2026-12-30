/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water: the sky once more, upside down and shaken, and the sun as a road of light. Rings run over it from whatever
// touches it. What stands at its edge is drawn into it by solid.js, on its head.
import { SCENE, LIGHT } from './glsl.js';
import { WATER } from './land.js';

const VERTEX = `#version 300 es
${SCENE}
in vec2 at;
out vec3 P;
void main() {
  P = vec3(at.x, ${WATER.toFixed(3)}, at.y);
  gl_Position = seen(P);
}`;
const FRAGMENT = `#version 300 es
${SCENE}
${LIGHT}
uniform vec4 deep; // its own colour, and how much of the sky it gives back at your feet
in vec3 P;
out vec4 o;
vec2 ringOf(vec4 r) {
  if (r.w <= 0.0) return vec2(0.0);
  vec2 d = P.xz - r.xy;
  float l = length(d), front = r.z * 1.25, k = l - front;
  float wave = sin(k * 9.0) * exp(-k * k * 1.1) * r.w / (1.0 + front * 0.28);
  return d / max(l, 0.01) * wave;
}
void main() {
  vec3 d = P - eye.xyz;
  float far = length(d);
  vec3 v = d / far;
  float t = eye.w, calm = 1.0 / (1.0 + far * 0.03);
  vec4 a = texture(grain, P.xz * vec2(0.09, 0.19) + vec2(t * 0.008, t * 0.013));
  vec4 b = texture(grain, P.xz * vec2(0.21, 0.55) - vec2(t * 0.017, -t * 0.021));
  vec2 slope = ((a.rb - 0.5) * 0.11 + (b.rb - 0.5) * 0.09) * vec2(0.55, 1.0) * mix(0.55, 1.0, calm);
  vec2 rings = ringOf(ring0) + ringOf(ring1) + ringOf(ring2) + ringOf(ring3) + ringOf(ring4) + ringOf(ring5);
  slope += rings * 0.3;
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y)), r = reflect(v, n);
  r.y = abs(r.y);
  float f = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(-v, n)), 4.0);
  f = mix(f, 1.0, deep.w);
  vec3 c = skyAt(r);
  float s = dot(r, sun.xyz);
  // the sun in it: a disc close by, a long road further off
  vec3 x = normalize(cross(orb.xyz, vec3(0.0, 1.0, 0.0)));
  float side = dot(r, x) / orb.w, up = (r.y - orb.y) / orb.w;
  float disc = smoothstep(1.05, 0.9, length(vec2(side, up * 0.75)));
  c += sun.w * vec3(2.6, 1.05, 0.26) * disc * step(0.0, s);
  if (moon.w > 0.0) c += moon.w * vec3(0.8, 0.9, 1.0) * pow(max(0.0, dot(r, moon.xyz)), 340.0) * 1.6;
  vec3 own = deep.rgb * (0.7 + 0.5 * a.r);
  c = mix(own, c, f);
  float lip = max(0.0, dot(rings, normalize(d.xz)));
  c += (sky1.rgb * 0.5 + sunlight.rgb * 0.25 * sun.w) * lip * 0.55;
  if (lampAt.w > 0.0) c += lampInk.rgb * beam(P) * (0.02 + 0.5 * pow(max(0.0, dot(r, normalize(lampAt.xyz - P))), 30.0));
  c += vec3(1.0, 0.86, 0.62) * torchOn(P) * 0.05;
  vec4 air = between(P, gl_FragCoord.xy);
  c = mix(c, air.rgb, air.a * 0.8);
  o = vec4(finish(c, gl_FragCoord.xy), 1.0);
}`;
const FAR = `#version 300 es
precision mediump float;
out vec4 o;
void main() { o = vec4(0.0); }`;

export function water(glass) {
  const { gl } = glass,
    program = glass.program(FRAGMENT, VERTEX, ['at']),
    back = glass.program(FAR, VERTEX.replace('gl_Position = seen(P);', 'gl_Position = seen(P); gl_Position.z = gl_Position.w * 0.99998;'), ['at']); // prettier-ignore
  const vao = gl.createVertexArray(),
    vb = gl.createBuffer(),
    net = [];
  const [nx, nz] = [10, 8],
    X = (i) => -34 + (i / nx) * 110,
    Z = (j) => -24 - (j / nz) * 44;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++)
      net.push(
        X(i),
        Z(j),
        X(i + 1),
        Z(j),
        X(i),
        Z(j + 1),
        X(i),
        Z(j + 1),
        X(i + 1),
        Z(j),
        X(i + 1),
        Z(j + 1),
      );
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(net), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const run = () => {
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, net.length / 2);
    gl.bindVertexArray(null);
  };
  return {
    // `mirror` draws what stands on its head. It may only be seen where water is, and starts behind all that is there
    draw(dark, deep, mirror) {
      gl.enable(gl.STENCIL_TEST);
      gl.stencilMask(1);
      gl.stencilFunc(gl.ALWAYS, 1, 1);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      glass.use(program, { dark, deep });
      run();
      if (mirror) {
        gl.stencilFunc(gl.EQUAL, 1, 1);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
        gl.colorMask(false, false, false, false);
        gl.depthFunc(gl.ALWAYS);
        glass.use(back, {});
        run();
        gl.depthFunc(gl.LEQUAL);
        gl.colorMask(true, true, true, true);
        mirror();
      }
      gl.disable(gl.STENCIL_TEST);
    },
  };
}
