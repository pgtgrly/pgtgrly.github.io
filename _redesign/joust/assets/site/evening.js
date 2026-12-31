/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// After the last ride. The helmet lies in the sand with a lantern in it, and what came in through the holes in the morning goes out
// through them now: the name stands on the wall of a tent, large, in points of gold, with the slit above it. All measured in helmets.
import { FRAG, VERT, SKY, out } from './glsl.js';
import { PLATE } from './helmet.js';
import { sin, cos, PI } from './paintbox.js';

export const NIGHT = { at: [40, 0.3, 6], size: 0.25 }; // where it lies in the field, and how large one helmet is there
export const FLAME = [0, -0.98, 0.05]; // the lantern
export const WALL = -4.6; // how far away the cloth hangs
const WIDTH = 9.5,
  HEIGHT = 9.2,
  LOW = -1.25;

const VERTEX = `${VERT}
in vec2 at;
uniform float time;
out vec3 p;
out vec2 q;
void main() {
  q = at;
  float x = at.x * ${WIDTH.toFixed(1)}, y = ${LOW.toFixed(2)} + at.y * ${HEIGHT.toFixed(1)};
  p = vec3(x, y - 0.22 * pow(abs(fract(at.x * 2.0 + 0.5) * 2.0 - 1.0), 2.0) * at.y * at.y - at.y * at.y * at.y * 0.0, ${WALL.toFixed(2)} + 0.035 * x * x + 0.05 * sin(x * 1.4 + 0.5 * sin(time * 0.6)) * (1.0 - at.y) + 0.03 * sin(time * 0.8 + x * 2.0 + y));
  gl_Position = seen(p);
}`;
const FRAGMENT = (fine) => `${FRAG}
in vec3 p;
in vec2 q;
out vec4 o;
uniform vec3 eye, flame;
uniform float struck, burn, time;
uniform sampler2D punch, air;
${SKY}
${out(fine)}
${PLATE}
void main() {
  // where the light that is here came through the steel
  vec3 way = p - flame;
  float a = dot(vec2(way.x / wide, way.z), vec2(way.x / wide, way.z)), b = flame.z * way.z, c1 = flame.z * flame.z - 1.0;
  float k = (-b + sqrt(max(0.0, b * b - a * c1))) / a;
  vec3 at = flame + way * k;
  vec2 s = vec2(atan(at.x / wide, -at.z) * wide, at.y);
  float holes = texture(punch, onSheet(s)).r;
  vec4 hole = texture(punch, onSheet(s));
  float order = floor(hole.g * 255.0 + 0.5), done = step(0.5, order) * clamp(struck - order + 1.0, 0.0, 1.0);
  float spot = smoothstep(0.42, 0.72, hole.r) * done;
  vec4 wide1 = textureLod(punch, onSheet(s), ${fine ? '4.6' : '3.6'}), wide2 = textureLod(punch, onSheet(s), ${fine ? '6.0' : '5.0'});
  float bar = throughSlit(s, 0.035), soft = throughSlit(s, 0.22);
  float fade = 1.0 / (0.55 + 0.02 * dot(way, way));
  // canvas in broad stripes, sewn, with folds
  float stripe = smoothstep(-0.02, 0.02, abs(fract(p.x * 0.31 + 0.25) - 0.5) - 0.25), t = texture(air, p.xy * 0.13).x, w = texture(air, p.xy * vec2(1.9, 0.7)).g;
  float seam = smoothstep(0.03, 0.0, abs(abs(fract(p.x * 0.31 + 0.25) - 0.5) - 0.25));
  vec3 cloth = mix(vec3(0.88, 0.78, 0.62), vec3(0.8, 0.62, 0.42), stripe) * (0.82 + 0.3 * t + 0.16 * (w - 0.5)) * (1.0 - 0.25 * seam);
  float fold = sin(p.x * 1.4) * 0.5 + 0.5;
  vec3 dusk = mix(skyLow, skyHigh, 0.45) * (0.2 + 0.08 * fold) * (0.55 + 0.6 * q.y);
  float breath = 0.93 + 0.05 * sin(time * 7.3) * sin(time * 3.1) + 0.02 * sin(time * 13.0);
  vec3 gold = vec3(1.0, 0.62, 0.2) * burn * breath;
  vec3 c = cloth * (dusk + gold * fade * (spot * 3.2 + bar * 1.25 + soft * 0.2 + (wide1.b * 1.1 + wide2.b * 0.9) * clamp(struck / 40.0, 0.0, 1.0)));
  // over the top of the cloth a cord, and gold where it ends
  c = mix(c, vec3(0.3, 0.12, 0.08) * (dusk * 2.0 + gold * 0.12), smoothstep(0.985, 0.99, q.y));
  o = give(c, length(p - eye) * 0.25);
}`;

// light on its way from the lantern through a hole to the cloth
const RAY = `${VERT}
in vec2 at;
in vec4 here;
${PLATE}
uniform vec3 flame;
uniform float struck;
out vec2 v;
out float lit;
out vec3 p;
void main() {
  float t = here.x / wide;
  vec3 from = vec3(wide * sin(t), here.y, -cos(t)), way = from - flame;
  float far1 = (${WALL.toFixed(2)} + 0.1 - flame.z) / min(way.z, -0.05), k = mix(1.0, min(far1, 9.0), at.y);
  p = flame + way * k;
  vec3 to = eye - p, side = normalize(cross(way, to));
  p += side * at.x * here.z * (1.0 + 0.72 * (k - 1.0));
  v = at;
  lit = clamp(struck - here.w + 1.0, 0.0, 1.0) * step(0.5, here.w);
  gl_Position = seen(p);
}`;
const SHAFT = (fine) => `${FRAG}
in vec2 v;
in float lit;
in vec3 p;
out vec4 o;
uniform sampler2D air;
uniform float time, burn;
${out(fine)}
void main() {
  float a = 1.0 - v.x * v.x;
  float g = texture(air, p.xy * 0.11 + vec2(time * 0.01, -time * 0.016)).r;
  o = shine(vec3(1.0, 0.58, 0.2) * burn * lit * a * a * (0.3 + 0.9 * g) * (0.13 * exp(-v.y * 3.2) + 0.012) * smoothstep(0.0, 0.05, v.y));
}`;

export function evening(kit, { fine }) {
  const { gl } = kit,
    cloth = kit.program(FRAGMENT(fine), VERTEX, ['at']),
    ray = kit.program(SHAFT(fine), RAY, ['at', 'here']);
  const across = fine ? 80 : 32,
    up = fine ? 24 : 8,
    flat = [],
    order = [];
  for (let i = 0; i <= up; i++) for (let j = 0; j <= across; j++) flat.push((j / across) * 2 - 1, i / up);
  for (let i = 0; i < up; i++)
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j,
        b = a + across + 1;
      order.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const net = gl.createVertexArray();
  gl.bindVertexArray(net);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(flat), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return {
    wall(v, helm) {
      kit.use(cloth, { ...v, flame: FLAME, punch: helm.punch, wide: helm.wide, sheet: helm.sheet });
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(net);
      gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    },
    rays(v, helm) {
      if (!(v.burn > 0) || !(v.struck > 0)) return;
      kit.use(ray, { ...v, flame: FLAME, wide: helm.wide, sheet: helm.sheet });
      helm.each(Math.min(helm.holes.length, Math.ceil(v.struck)));
    },
  };
}
// from the lists to here, and back
export const toNight = (p) => p.map((c, i) => (c - NIGHT.at[i]) / NIGHT.size);
export const fromNight = (p) => p.map((c, i) => c * NIGHT.size + NIGHT.at[i]);
void [sin, cos, PI];
