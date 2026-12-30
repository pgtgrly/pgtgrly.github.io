/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bed of the river and its banks: one mesh that lies wherever the camera looks. The shape comes from a table (course.js),
// the pebbles from the painted tiles. Under water it is seen through the water, and has the net of light on it.
import { HEAD, RIVER, WATER, FINISH, PLACE, cut } from './glsl.js';

const VERTEX = `${HEAD}${RIVER}
in vec2 at;            // 0 to 1 across and away from us
uniform vec4 lies;     // middle, nearest z, farthest z, how much finer it is near by
uniform vec2 spread;   // half the breadth near by, and how much it grows for each unit
out vec3 p;
${PLACE}
void main() {
  float z = mix(lies.y, lies.z, pow(at.y, lies.w));
  vec2 q = vec2(lies.x + (at.x * 2.0 - 1.0) * (spread.x + spread.y * (lies.y - z)), z);
  p = vec3(q.x, ground(q), q.y);
  gl_Position = seen(p);
}`;
const FRAGMENT = `${HEAD}
in vec3 p;
out vec4 o;
uniform sampler2D stones, lie;
${RIVER}
${WATER}
${FINISH}
void main() {
  vec3 v = eye - p;
  float far = length(v);
  v /= far;
  float deep = max(0.0, -p.y);
  vec2 P = deep > 0.0 ? eye.xz + (p.xz - eye.xz) * eye.y / (eye.y - p.y) : p.xz;
  Top t;
  vec2 q = p.xz;
  if (deep > 0.0) {
    t = top(P, vec2(0));
    q -= t.slope * deep * 0.62;   // the bed swims
  }
  vec3 N = normalize(cross(dFdy(p), dFdx(p)));
  N *= sign(N.y);
  vec4 cloud = texture(stuff, q * 0.031 + 0.17);
  vec2 q1 = q * 0.215, q2 = q.yx * vec2(-0.247, 0.247) + 0.37;
  vec4 a = texture(stones, q1), b = texture(lie, q1), a2 = texture(stones, q2);
  // two beds of the same stones, turned against each other. Whichever stands higher is seen, so nothing is seen twice
  if (a2.w + (cloud.g - 0.42) * 1.5 > a.w) { a = a2; b = texture(lie, q2); b.xy = vec2(b.y, 1.0 - b.x); }
  vec3 c = a.rgb * a.rgb * mix(0.80, 1.25, smoothstep(0.0, 0.9, deep));
  // the light side of the bed is sand, the dark one has been grown over
  c = mix(c, c * vec3(0.62, 0.86, 0.52) + vec3(0.0, 0.012, 0.0), smoothstep(0.52, 0.8, cloud.b) * 0.75);
  c *= 0.75 + 0.6 * cloud.a;
  vec3 n = normalize(N + vec3(-(b.x - 0.5), 0.0, -(b.y - 0.5)) * 1.9);
  float sun = shade(p + vec3(0, 0.03, 0)), nl = max(0.0, dot(n, sunDir));
  float open = b.z * b.z;
  vec3 low = mix(zenith, horizon, 0.45) * (0.30 + 0.35 * n.y) * open;
  if (deep > 0.0) {
    float bright = mix(1.0, net(q - sunDir.xz / sunDir.y * deep * 0.3, deep), river.z * smoothstep(0.03, 0.6, deep));
    c = c * (sunCol * nl * sun * bright + low);
    c = under(c, deep, v, sun);
    // a shore: the last hand's breadth of water carries a line of foam
    if (deep < 0.10) t.foam = max(t.foam, smoothstep(0.10, 0.0, deep) * smoothstep(0.35, 0.7, textureLod(stuff, P * 0.6, 1.0).g) * (0.25 + river.x));
    c = surface(c, P, v, t, sun);
  } else {
    // moss, further up. Near the water everything is wet and dark
    float moss = smoothstep(0.25, 0.75, p.y + (cloud.b - 0.5) * 1.6) * smoothstep(0.35, 0.75, N.y), wet = smoothstep(0.32, 0.05, p.y + (cloud.a - 0.5) * 0.2);
    vec4 fuzz = texture(stuff, p.xz * 0.9);
    float rock = texture(stuff, vec2(p.x + p.z, p.y) * 0.21).a;
    c = mix(c, vec3(0.16, 0.17, 0.16) * (0.4 + 1.2 * rock), smoothstep(0.8, 0.55, N.y));
    c = mix(c, vec3(0.055, 0.092, 0.024) * (0.4 + 1.3 * fuzz.b + 0.6 * fuzz.g), moss * 0.94);
    n = normalize(mix(n, N, moss * 0.6) + vec3(fuzz.b - 0.5, 0, fuzz.g - 0.5) * 0.5 * moss);
    nl = max(0.0, dot(n, sunDir));
    c *= 1.0 - 0.55 * wet;
    c = c * (sunCol * nl * sun + low);
    vec3 h = normalize(v + sunDir);
    c += sunCol * sun * wet * pow(max(0.0, dot(n, h)), 60.0) * 0.5 + horizon * wet * 0.04;
  }
  o = give(haze(c, p), 1.0);
}`;

export function ground(kit, full) {
  const { gl } = kit,
    program = kit.program(cut(FRAGMENT, kit.hdr), VERTEX, ['at']),
    [across, along] = full ? [96, 200] : [48, 104];
  const at = new Float32Array((across + 1) * (along + 1) * 2),
    faces = new Uint16Array(across * along * 6);
  let i = 0;
  for (let b = 0; b <= along; b++)
    for (let a = 0; a <= across; a++) ((at[i++] = a / across), (at[i++] = b / along));
  i = 0;
  // what is nearest comes first
  for (let b = 0; b < along; b++)
    for (let a = 0; a < across; a++) {
      const q = b * (across + 1) + a,
        r = q + across + 1;
      faces.set([q, q + 1, r, q + 1, r + 1, r], i);
      i += 6;
    }
  const all = gl.createVertexArray();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return {
    program,
    // `eye` from view.js: the mesh covers what that camera sees of the river
    draw(values, eye, { W, H }) {
      const spots = [
        [0, 0],
        [W, 0],
        [0, H],
        [W, H],
      ].map(([x, y]) => eye.floor(x, y, -4) ?? null);
      const FAR = 70,
        near = max(...spots.slice(2).map((p) => p?.[1] ?? eye.at[2])) + 1.5,
        farthest = max(near - FAR, min(...spots.slice(0, 2).map((p) => (p && p[1] < near ? p[1] : near - FAR))) - 1.5), // prettier-ignore
        wide = (z) => {
          const ray = eye.ray(W, H / 2),
            d = hypot(eye.at[1] + 4, eye.at[2] - z);
          return (abs(ray[0] - eye.front[0]) + 0.05) * d + abs(eye.front[0]) * d * 0.3;
        };
      const mid = eye.at[0] + eye.front[0] * 6,
        a = max(wide(near), wide(eye.at[2] - 0.01), ...spots.slice(2).map((p) => (p ? abs(p[0] - mid) * 1.12 : 0))) + 1.5, // prettier-ignore
        b = max(0, (wide(farthest) + 1.5 - a) / (near - farthest));
      kit.use(program, { ...values, lies: [mid, near, farthest, near - farthest > 40 ? 1.7 : 1], spread: [a, b] }); // prettier-ignore
      values.shadow(program);
      gl.bindVertexArray(all);
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
    },
  };
}
const { max, min, abs, hypot } = Math;
