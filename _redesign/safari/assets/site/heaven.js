/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sky: the sun in it, far too large, with the haze in bars across it. Hills that get paler with every row. Later the
// moon, the stars, and the bright road they make. It is painted last, only where nothing stands in front of it.
import { SCENE, LIGHT } from './glsl.js';
import { FILL } from './stage/card.js';

const FRAGMENT = `#version 300 es
${SCENE}
${LIGHT}
uniform vec4 rayX, rayY, rayZ; // the direction of the middle, and how it changes across and up
uniform vec4 flash; // the last light, green: how much
in vec2 v;
out vec4 o;
float cloud(vec2 q) { return texture(grain, q).r * 0.62 + texture(grain, q * 2.7 + 0.31).r * 0.38; }
// the outline of the hills all round. Every row is another walk through the same noise
float hill(float a, float k) {
  return textureLod(grain, vec2(a * (0.11 + k * 0.05) + k * 0.37, 0.21 + k * 0.17), 0.0).r * 0.7
       + textureLod(grain, vec2(a * (0.5 + k * 0.2) + k * 0.7, 0.63), 0.0).r * 0.24
       + textureLod(grain, vec2(a * 3.1 + k, 0.13), 0.0).r * 0.05;
}
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 e = v * 2.0 - 1.0;
  vec3 d = normalize(vec3(rayX.x + rayX.y * e.x + rayX.z * e.y, rayY.x + rayY.y * e.x + rayY.z * e.y, rayZ.x + rayZ.y * e.x + rayZ.z * e.y));
  float turn = atan(d.x, -d.z), night = above.w;
  vec3 c = skyAt(d);
  // long clouds, lit from underneath while there is a sun
  float s = max(0.0, dot(d, sun.xyz)), h = max(d.y, 0.0);
  vec2 q = vec2(turn * 0.42, h * 3.4 - turn * 0.12);
  float a = cloud(q + vec2(eye.w * 0.0008, 0.0)), b = cloud(q + vec2(eye.w * 0.0008, -0.035));
  float m = smoothstep(0.5, 0.76, a) * smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.55, 1.0, h));
  float under = clamp((a - b) * 5.0 + 0.45, 0.0, 1.0);
  vec3 cl = mix(sky2.rgb * 1.1 + sky1.rgb * 0.12, sky1.rgb * 1.2 + air1.rgb * (0.35 + 1.2 * s * s), under);
  c = mix(c, cl, m * mix(0.8, 0.25, night));
  // stars, and the road
  if (night > 0.01) {
    vec2 g = vec2(turn * 34.0, d.y * 40.0);
    float road = exp(-pow((d.y - 0.42 - turn * 0.52) * 3.0, 2.0));
    float dust = cloud(vec2(turn * 0.5 + d.y * 0.2, d.y * 0.7));
    vec3 st = vec3(0.045, 0.06, 0.12) * road * (0.3 + 1.7 * dust * dust) + vec3(0.09, 0.05, 0.07) * road * road * smoothstep(0.45, 0.8, dust);
    st -= vec3(0.03, 0.035, 0.05) * road * smoothstep(0.5, 0.68, cloud(vec2(turn * 1.1 - d.y * 0.8, d.y * 1.7 + 0.3)));
    for (int i = 0; i < 2; i++) {
      vec2 cell = floor(g), f = fract(g) - 0.5;
      float r = hash(cell + float(i) * 71.0);
      if (r > 0.80 - 0.22 * road) {
        vec2 at = vec2(hash(cell + 3.0), hash(cell + 9.0)) - 0.5;
        float l = length(f - at * 0.7), k = fract(r * 77.0);
        k = 0.12 + k * k * k * k * 1.6;
        float tw = 0.75 + 0.25 * sin(eye.w * (1.0 + 2.0 * hash(cell + 5.0)) + r * 90.0);
        st += mix(vec3(0.65, 0.8, 1.0), vec3(1.0, 0.82, 0.6), hash(cell + 11.0)) * k * tw * smoothstep(0.14 + 0.05 * k, 0.0, l);
      }
      g = g * 1.9 + 17.0;
    }
    c += max(vec3(0.0), st) * night * smoothstep(0.0, 0.22, h) * (1.0 - 0.8 * m);
    if (moon.w > 0.0) {
      float t = dot(d, moon.xyz), r = 0.052;
      vec3 x = normalize(cross(moon.xyz, vec3(0.0, 1.0, 0.0))), y = cross(x, moon.xyz);
      vec2 f = vec2(dot(d, x), dot(d, y)) / r;
      float l = length(f);
      if (t > 0.0) {
        float disc = smoothstep(1.03, 0.97, l), seas = cloud(f * 0.17 + 0.4);
        c += vec3(0.32, 0.45, 0.75) * (0.16 / (0.4 + l * l) * step(0.0, t)) * moon.w;
        c = mix(c, vec3(1.0, 0.97, 0.86) * (1.5 - 0.9 * smoothstep(0.42, 0.62, seas)) * (0.75 + 0.25 * sqrt(max(0.0, 1.0 - l * l))), disc * min(1.0, moon.w * 1.5));
      }
    }
  }
  // the sun: paler on top, redder below, trembling where it comes near the ground
  if (sun.w > 0.0 || flash.x > 0.0) {
    vec3 x = normalize(cross(orb.xyz, vec3(0.0, 1.0, 0.0))), y = cross(x, orb.xyz);
    vec2 f = vec2(dot(d, x), dot(d, y)) / orb.w;
    float low = smoothstep(0.16, 0.0, d.y);
    f.x += low * 0.012 * sin(d.y * 190.0 + eye.w * 1.7) + low * 0.008 * sin(d.y * 83.0 - eye.w);
    float l = length(f);
    if (s > 0.0) {
      float disc = smoothstep(1.006, 0.99, l);
      float rise = f.y * 0.5 + 0.5;
      vec3 hot = mix(vec3(1.7, 0.27, 0.035), vec3(2.3, 1.2, 0.2), smoothstep(0.05, 1.0, rise + 0.1 * orb.y / orb.w));
      hot = mix(hot, vec3(1.5, 0.13, 0.03), smoothstep(0.3, -0.9, orb.y / orb.w));
      float bars = smoothstep(0.52, 0.7, texture(grain, vec2(turn * 0.16 + 0.1, d.y * 5.2 - eye.w * 0.0011)).r);
      hot *= 1.0 - bars * vec3(0.3, 0.55, 0.5) * smoothstep(0.95, 0.1, rise) - 0.12 * smoothstep(0.6, 1.0, l);
      c = mix(c, hot, disc);
      c += vec3(1.0, 0.34, 0.08) * (1.0 - disc) * exp(-(l - 1.0) * 5.0) * 0.55 * sun.w;
    }
    c += vec3(0.05, 1.5, 0.5) * flash.x * exp(-abs(f.x) * 2.4) * exp(-abs(d.y - 0.028) * 60.0);
  }
  // three rows of hills
  for (int i = 0; i < 3; i++) {
    float k = float(i), top = hill(turn + eye.x * (0.0006 + 0.0012 * k), k) * (0.115 - 0.026 * k) - 0.012 * k - 0.018;
    float in_ = smoothstep(top + size.z, top - size.z, d.y);
    if (in_ > 0.0) {
      vec3 far = hazeAt(d), dim = mix(beyond.rgb * 0.22 + above.rgb * 0.1, far, 0.72 - 0.2 * k);
      dim += far * 0.25 * smoothstep(0.03, 0.0, top - d.y) * (1.0 - night);
      c = mix(c, dim, in_);
    }
  }
  c = mix(c, hazeAt(d), smoothstep(0.045, -0.02, d.y) * 0.75 * (1.0 - night * 0.7));
  // rays in front of all this, where letters and herds stand before the sun
  if (air1.w > 0.0) {
    vec4 air = between(eye.xyz + d * 60.0, gl_FragCoord.xy);
    c = mix(c, air.rgb, air.a * 0.5 * smoothstep(0.7, 0.0, h));
  }
  o = vec4(finish(c, gl_FragCoord.xy), 1.0);
}`;
const VERTEX = FILL.replace('vec4(at, 0.0, 1.0)', 'vec4(at, 0.99999, 1.0)');

export function heaven(glass) {
  const program = glass.program(FRAGMENT, VERTEX);
  return {
    draw(dark, eye, flash = 0) {
      const { front, right, up, across, high } = eye;
      const row = (i) => [front[i], right[i] * across, up[i] * high, 0];
      glass.use(program, { dark, rayX: row(0), rayY: row(1), rayZ: row(2), flash: [flash, 0, 0, 0] });
      glass.fill();
    },
  };
}
