/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cloud over the mountain, and the sky behind it. A few looks along each line of sight into a tall body of smoke, on a
// picture a third as wide as the whole one: soft things need no more. The fire lights it from below, lightning from inside.
import { FRAG, SKY, HOT, out } from './glsl.js';
import { HEAD } from './stage/card.js';
import { VENT } from './island.js';

const MARCH = (looks) => `${FRAG}
in vec2 v;
out vec4 o;
uniform vec3 eye, front, right, up;
uniform sampler2D tile;
uniform float time, grown, smoke;
${SKY}
// noise in space, from two looks at a flat tile
float puff(vec3 q) {
  float i = floor(q.y), f = fract(q.y);
  f = f * f * (3.0 - 2.0 * f);
  vec2 a = q.xz + i * vec2(0.37, 0.71), b = a + vec2(0.37, 0.71);
  return mix(textureLod(tile, a, 0.0).b, textureLod(tile, b, 0.0).b, f);
}
// how thick the smoke is. It rises, rolls over at its edge, and the wind takes the top along
float smoky(vec3 p, bool fine2) {
  float h = p.y - ${VENT[1].toFixed(1)}, k = max(0.0, h);
  float top = 420.0 * grown;
  float r = 6.0 + k * 0.21 + 26.0 * smoothstep(110.0, 260.0, k);
  vec2 c = vec2(0.00095, -0.0004) * k * k + 4.0 * vec2(sin(k * 0.021 - time * 0.25), cos(k * 0.017 - time * 0.2)) * min(1.0, k * 0.02);
  float d = 1.0 - length(p.xz - c) / r;
  if (d < -0.75 || h < -3.0) return 0.0;
  vec3 q = vec3(p.x - c.x, p.y - time * (13.0 - k * 0.018), p.z - c.y);
  float a = puff(q * vec3(0.0105, 0.055, 0.0105)), b = fine2 ? puff(q * vec3(0.026, 0.14, 0.026) + 0.4) : 0.5;
  return clamp(d * 1.25 + (a - 0.55) * 2.4 + (b - 0.55) * 1.15, 0.0, 1.0) * smoothstep(top, top * 0.72, h + 60.0 * a);
}
void main() {
  vec2 q = v * 2.0 - 1.0;
  vec3 ray = front + right * q.x + up * q.y;
  float len = length(ray);
  vec3 d = ray / len;
  // only near the axis of the cloud is there anything to see
  vec2 e = eye.xz - vec2(20.0, -10.0);
  float a = dot(d.xz, d.xz), b = dot(e, d.xz), c = dot(e, e) - 150.0 * 150.0, z = b * b - a * c;
  o = vec4(0.0);
  if (z <= 0.0 || smoke <= 0.0) return;
  z = sqrt(z);
  float from = max(0.0, (-b - z) / a), to = (-b + z) / a;
  // and not under the mouth
  if (d.y < 0.0) to = min(to, (${(VENT[1] - 4).toFixed(1)} - eye.y) / d.y);
  else from = max(from, (${(VENT[1] - 4).toFixed(1)} - eye.y) / d.y);
  if (from >= to) return;
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  const int LOOKS = ${looks};
  float go = (to - from) / float(LOOKS), t = from + go * grain, open = 1.0;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < LOOKS; i++) {
    vec3 p = eye + d * t;
    float s = smoky(p, true);
    if (s > 0.01) {
      vec3 f = blaze.xyz - p, l = bolt.xyz - p;
      float df = length(f), dl = length(l);
      // how much smoke is in the way of the fire, of the sky, and of the lightning
      float below = smoky(p + f / df * 13.0, false), above = smoky(p + vec3(-0.5, 0.75, 0.45) * 17.0, false);
      vec3 c = vec3(1.0, 0.24, 0.035) * blaze.w * (0.10 + 1.0 * exp(-below * 3.0)) * 5200.0 / (900.0 + df * df);
      c += vec3(1.0, 0.45, 0.1) * blaze.w * 2.6 * exp(-df * 0.045);
      c += (zenith * 1.2 + horizon * 0.5) * (0.35 + 1.1 * exp(-above * 2.6));
      c += sunCol * 0.4 * exp(-above * 3.0);
      c += vec3(0.60, 0.70, 1.0) * bolt.w * (0.35 + exp(-s * 1.2)) * 3000.0 / (260.0 + dl * dl);
      float a1 = 1.0 - exp(-s * go * 0.075 * smoke);
      sum += c * a1 * open;
      open *= 1.0 - a1;
      if (open < 0.03) break;
    }
    t += go;
  }
  o = vec4(sum, 1.0 - open);
  o.rgb = sqrt(o.rgb / 6.0);
}`;
// sky, stars, moon behind the smoke
const FAR = (fine) => `${HEAD}
uniform vec3 front, right, up, eye;
uniform sampler2D tile, cloud;
uniform vec2 dot1;
uniform float time, stars, smoke, shiver, sea1;
${SKY}
${HOT}
${out(fine)}
void main() {
  vec2 q = v * 2.0 - 1.0;
  vec3 d = normalize(front + right * q.x + up * q.y);
  vec3 c = sky(d);
  float s1 = max(0.0, dot(d, sunDir));
  c += sunCol * smoothstep(0.99955, 0.9998, s1) * 9.0;
  vec2 w = d.xz / (abs(d.y) + 0.35);
  if (stars > 0.0) {
    float s = texture(tile, w * 1.9).a, t = texture(tile, w * 0.51 + 0.2).r;
    c += vec3(0.75, 0.82, 1.0) * smoothstep(0.988, 1.0, s) * stars * smoothstep(0.0, 0.25, d.y) * (0.5 + 0.9 * t);
  }
  // high thin clouds
  float a = texture(tile, w * vec2(0.17, 0.42) + time * 0.0008).r, b = texture(tile, w * vec2(0.6, 1.3) - time * 0.0012).g;
  float thin = smoothstep(0.44, 0.78, a * 0.75 + b * 0.35) * smoothstep(0.02, 0.22, d.y);
  c = mix(c, sky(vec3(d.x, 0.04, d.z)) * 1.15 + sunCol * 0.05 * s1 * s1 + vec3(1.0, 0.25, 0.04) * blaze.w * 0.020, thin * 0.55);
  // glow of the fire in the air over the mountain
  vec3 f = normalize(blaze.xyz + vec3(0.0, 14.0, 0.0) - eye);
  float g = max(0.0, dot(d, f));
  c += vec3(1.0, 0.20, 0.025) * blaze.w * (0.05 * pow(g, 14.0) + 0.16 * pow(g, 120.0));
  if (smoke > 0.0) {
    vec2 h = v + shiver * 0.35 * vec2(sin(v.y * 90.0 + time * 5.0), 0.0) * smoothstep(0.92, 0.999, g);
    vec4 k = (texture(cloud, h + dot1 * vec2(0.7, 0.3)) + texture(cloud, h + dot1 * vec2(-0.3, 0.7)) + texture(cloud, h - dot1 * vec2(0.7, 0.3)) + texture(cloud, h - dot1 * vec2(-0.3, 0.7))) * 0.25;
    k.rgb *= k.rgb * 6.0;
    c = c * (1.0 - k.a) + k.rgb;
  }
  o = give(far(c, eye + d * 900.0, eye), 1.0);
}`;

export function plume(kit, fine) {
  const { gl } = kit,
    march = kit.program(MARCH(fine ? 30 : 14)),
    look = kit.program(FAR(fine));
  let small = null;
  return {
    size(w, h) {
      const k = fine ? 3 : 6;
      small = kit.target(Math.ceil(w / k), Math.ceil(h / k), small ? { reuse: small } : {});
    },
    get dots() {
      return small.w * small.h;
    },
    // before the scene
    march(v) {
      if (v.smoke <= 0) return;
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      kit.onto(small);
      kit.use(march, v);
      kit.fill();
      gl.enable(gl.DEPTH_TEST);
    },
    sky(v) {
      kit.use(look, { ...v, cloud: small, dot1: [1 / small.w, 1 / small.h] });
      kit.fill();
    },
  };
}
