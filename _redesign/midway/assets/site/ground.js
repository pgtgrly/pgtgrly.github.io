/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground of the fair: a meadow that ten thousand shoes have made into a road. It rained in the afternoon, so there are
// puddles, and each lamp hangs in them a second time. At the full level the puddles show the picture that was drawn upside
// down for them, at the light level lamps are drawn into them (lamps.js).
import { FRAG, VERT, SKY, SHINE, out } from './glsl.js';

export const REACH = 700; // metres to each side

const VERTEX = `${VERT}
in vec2 at;
out vec3 p;
void main() {
  // close squares near the middle, large ones far out
  p = vec3(at.x, 0.0, at.y);
  gl_Position = seen(p);
}`;
export const WET = `
// how deep the water stands
float wet(vec2 q, float road) {
  float a = texture(tile, q * 0.021 + 0.13).r, b = texture(tile, q * 0.083).r;
  return smoothstep(0.53, 0.63, a * 0.78 + b * 0.27) * road;
}
// where people walk: round the chair ride, along the stalls, and out of the gate
float road(vec2 q, float n) {
  float r = length(q * vec2(1.0, 0.96)) + (n - 0.5) * 9.0;
  float c = smoothstep(56.0, 50.0, r);
  return max(c, smoothstep(5.0, 3.0, abs(q.x - 6.0 + 5.0 * sin(q.y * 0.03)) + (n - 0.5) * 3.0) * step(0.0, q.y));
}
`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
out vec4 o;
uniform vec3 eye;
uniform sampler2D tile, under;
uniform vec2 size;
uniform float time, turned1;
${SKY}
${SHINE}
${WET}
${out(fine)}
void main() {
  vec3 to = p - eye, d = normalize(to);
  float l = length(to);
  vec4 g = texture(tile, p.xz * 0.027), h = texture(tile, p.xz * 0.19), k = texture(tile, p.xz * 1.1);
  float way = road(p.xz, g.r), fade = exp(-l * 0.03);
  vec3 grass = mix(vec3(0.028, 0.055, 0.022), vec3(0.075, 0.1, 0.035), h.g) * (0.6 + 0.8 * mix(0.5, k.g, fade));
  vec3 earth = mix(vec3(0.1, 0.062, 0.043), vec3(0.23, 0.15, 0.1), h.r * 0.55 + 0.45 * mix(0.5, k.r, fade));
  // straw against the mud, and what fell out of paper bags
  earth = mix(earth, vec3(0.42, 0.29, 0.12), smoothstep(0.55, 0.75, k.g * 0.5 + h.g * 0.5) * 0.6);
  float bits = step(0.988, k.a) * fade;
  earth = mix(earth, mix(vec3(0.8, 0.12, 0.12), vec3(0.85, 0.75, 0.5), h.a), bits * 0.8);
  vec3 c = mix(grass, earth, way);
  float water = wet(p.xz, way);
  c *= 1.0 - 0.4 * smoothstep(0.0, 0.3, water);
  vec4 here = pool(p.xz);
  vec3 light = shine(p, normalize(vec3((k.r - 0.5) * 0.5, 1.0, (k.g - 0.5) * 0.5))) + sky(vec3(0.0, 1.0, 0.0)) * 0.7;
  // the crown of the chair ride throws a wheel of light and shade over the ground
  float r = length(p.xz), a = atan(p.x, p.z) + turned1;
  light += big[1].rgb * (0.5 + 0.5 * sin(a * 10.0)) * smoothstep(34.0, 6.0, r) * smoothstep(2.0, 7.0, r) * 0.16;
  c *= light * here.a;
  float f = 0.04 + 0.96 * pow(1.0 - max(0.0, -d.y), 5.0);
  ${
    fine
      ? `vec2 v = gl_FragCoord.xy / size;
  float ripple = 0.0035;
  v += (texture(tile, p.xz * 0.6 + time * 0.02).rg - 0.5) * ripple / (1.0 + l * 0.05);
  vec3 m = texture(under, v).rgb / bright;
  // damp earth mirrors a little of it as well, blurred
  vec3 soft = textureLod(under, v, 4.0).rgb / bright;
  c = mix(c, m * vec3(0.92, 0.95, 1.0), water * min(1.0, 0.16 + f * 1.3));
  c += soft * way * (1.0 - water) * f * 0.5 * here.a;`
      : `vec3 m = reflect(d, vec3(0.0, 1.0, 0.0));
  c = mix(c, sky(m) * 0.9 + here.rgb * power * vec3(0.4, 0.34, 0.3), water * min(1.0, 0.2 + f * 1.2));`
  }
  o = give(far(c, p, eye), 1.0);
}`;
export function ground(kit, fine) {
  const { gl } = kit,
    look = kit.program(FRAGMENT(fine), VERTEX, ['at']),
    all = gl.createVertexArray();
  // squares that get larger further out, so that nothing swims on a weak card
  const lines = [-REACH, -260, -110, -56, -28, -12, 0, 12, 28, 56, 110, 260, REACH],
    data = [],
    index = [],
    n = lines.length;
  for (const z of lines) for (const x of lines) data.push(x, z);
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j;
      index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return (v) => {
    kit.use(look, v);
    gl.bindVertexArray(all);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
  };
}
