/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The banner behind the glider, with the posts on it. It hangs exactly behind the words of the page, and only its folds
// and its edges move, so the words stay easy to read.
const ACROSS = 26,
  DOWN = 12;

const vertex = `#version 300 es
uniform vec4 box;    // left, top, width, height, in px of the window
uniform vec4 window; // its size, seconds, how strong the wind is
out vec2 q;
out float fold;
void main() {
  int cell = gl_VertexID / 6, k = gl_VertexID % 6;
  vec2 corner = k == 0 ? vec2(0.) : k == 1 || k == 3 ? vec2(1., 0.) : k == 2 || k == 5 ? vec2(0., 1.) : vec2(1.);
  if (k == 3) corner = vec2(1., 0.);
  if (k == 4) corner = vec2(1.);
  q = (vec2(cell % ${ACROSS}, cell / ${ACROSS}) + corner) / vec2(${ACROSS}., ${DOWN}.);
  float t = window.z, a = q.x * 9. - t * 2.1 + q.y * 1.7, b = q.x * 21. - t * 3.3 - q.y * 3.;
  fold = cos(a) * .7 + cos(b) * .3;
  vec2 p = box.xy + q * box.zw;
  p += window.w * vec2(sin(a * .7 + q.y * 5.) * 4. * q.y, (sin(a) * 5. + sin(b) * 1.6) * (.35 + .65 * q.y));
  gl_Position = vec4(p.x / window.x * 2. - 1., 1. - p.y / window.y * 2., 0., 1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 q;
in float fold;
uniform vec4 box;
uniform vec3 daylight;
out vec4 o;
void main() {
  vec2 p = q * box.zw, edge = min(p, box.zw - p);
  float near = min(edge.x, edge.y);
  float weave = sin(p.x * 2.4) * sin(p.y * 2.4);
  vec3 c = vec3(.47, .085, .065) * (.8 + .23 * fold + .03 * weave);
  c = mix(c, vec3(.36, .055, .06), smoothstep(12., 9., near));
  float stitch = step(.45, fract((edge.x < edge.y ? p.y : p.x) / 11.)) * smoothstep(1.1, .5, abs(near - 11.));
  c = mix(c, vec3(.95, .72, .4), stitch * .8);
  float ring = length(vec2(edge.x, p.y) - 9.);
  c = mix(c, vec3(.95, .75, .45), smoothstep(5.4, 4.6, ring));
  c = mix(c, vec3(.1, .03, .04), smoothstep(2.7, 2., ring));
  c += vec3(.1, .035, .01) * smoothstep(.5, 1., fold) * (1. - q.y);
  o = vec4(c * daylight, 1.);
}`;

export function cloth(kit) {
  const { gl } = kit,
    program = kit.program(fragment, vertex, []);
  return (box, s, daylight, wind) => {
    kit.use(program, { box: [box.x, box.y, box.w, box.h], window: [s.W, s.H, s.t, wind], daylight });
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    gl.drawArrays(gl.TRIANGLES, 0, ACROSS * DOWN * 6);
  };
}
