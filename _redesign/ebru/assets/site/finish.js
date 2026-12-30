/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How things look under the glass roof: enamel that was dipped into the ink, brass, wood, and wet hair. Kinds (the fourth
// number of the colour): 0 dipped enamel, 2 gives light, 3 brass and steel, 5 dark glass, 6 cloth and hair, 7 wood, 8 plain enamel.
import { SKY, VERT, FRAG, out } from './glsl.js';

export const vertex = `${VERT}
in vec3 position;
in vec3 normal;
in float cut;
in vec4 right;
in vec4 up;
in vec4 front;
in vec4 dye;
in float power;
out vec3 N, site, local;
flat out vec3 enamel;
flat out vec3 is;
void main() {
  mat3 B = mat3(right.xyz, up.xyz, front.xyz);
  vec3 scale = vec3(dot(B[0], B[0]), dot(B[1], B[1]), dot(B[2], B[2]));
  N = normalize(B * (normal / scale));
  site = B * position + vec3(right.w, up.w, front.w);
  gl_Position = seen(site);
  local = position * sqrt(scale);
  enamel = dye.rgb * dye.rgb;
  is = vec3(dye.w, cut, power);
}`;
export const fragment = (fine) => `${FRAG}
in vec3 N, site, local;
flat in vec3 enamel;
flat in vec3 is;
out vec4 o;
uniform vec3 eye;
uniform float over, faint;
uniform sampler2D feast;
uniform vec4 lamp;
${SKY}
${out(fine)}
void main() {
  if (is.x > 1.5 && is.x < 2.5) { o = give(enamel * is.z, faint); return; }
  vec3 n = normalize(N), v = normalize(eye - site);
  if (over < 0.0) v = normalize(vec3(eye.x, -eye.y, eye.z) - site);
  vec3 c = enamel;
  float gloss = 1.0, wet = 60.0, bright = 1.0;
  if (is.x > 7.5) { gloss = 0.8; }
  else if (is.x > 6.5) {
    float grain = soft(vec2(local.x * 9.0, local.y * 70.0 + local.z * 55.0)) * 0.5 + soft(vec2(local.x * 2.0, local.z * 16.0 + local.y * 21.0)) * 0.5;
    c *= 0.62 + 0.62 * grain;
    gloss = 0.35; wet = 24.0;
  } else if (is.x > 5.5) {
    c *= 0.8 + 0.4 * soft(vec2(atan(local.y, local.x) * 9.0, local.z * 3.0));
    gloss = 0.12; wet = 9.0;
  } else if (is.x > 4.5) { bright = 0.35; gloss = 2.2; wet = 220.0; }
  else if (is.x > 2.5) { bright = 0.35; gloss = 5.0; wet = 90.0; }
  else if (is.z > 0.0) {
    // dipped: the ink of the tray lies round it, thin where its own colour is strongest
    vec3 w = pow(abs(n), vec3(4.0));
    vec2 q = w.x > max(w.y, w.z) ? local.zy : w.y > w.z ? local.xz : local.xy;
    vec4 t = texture(feast, q * 1.25 + is.z * 0.37);
    vec3 ink = t.rgb * t.rgb;
    float m = dot(ink, vec3(0.4, 0.5, 0.1));
    c = mix(c, c * 0.42, smoothstep(0.17, 0.09, m) * 0.75);
    c = mix(c, vec3(1.0, 0.88, 0.66), smoothstep(0.55, 0.62, m) * 0.85);
  }
  float high = 0.5 + 0.5 * n.y;
  // from below comes what the ink throws back
  vec3 amb = mix(vec3(0.17, 0.075, 0.07) * (sunCol * 0.45 + horizon * 0.5), mix(horizon, zenith, 0.5) * 0.8, smoothstep(0.0, 0.9, high));
  float s = dot(n, sunDir), day = sunny(site);
  vec3 light = amb + sunCol * (max(0.0, s) * 0.95 + max(0.0, 0.35 + s * 0.65) * 0.14) * day;
  vec3 r = reflect(-v, n), shine = vec3(0);
  float f = pow(1.0 - max(0.0, dot(n, v)), 4.0);
  vec3 h = normalize(sunDir + v);
  shine += sunCol * day * pow(max(0.0, dot(n, h)), wet) * 1.1 * step(0.0, s);
  shine += (r.y > 0.0 ? min(roof(site, r, 0.03), vec3(3.0)) : vec3(0.22, 0.10, 0.09) * (horizon + sunCol * 0.4)) * (0.05 + 0.5 * f);
  if (lamp.w > 0.0) {
    vec3 to = lamp.xyz - site;
    float l2 = dot(to, to);
    to /= sqrt(l2);
    vec3 warm = vec3(1.0, 0.62, 0.28) * lamp.w / (0.1 + l2);
    light += warm * (0.25 + max(0.0, dot(n, to)));
    shine += warm * pow(max(0.0, dot(n, normalize(to + v))), wet) * 0.8;
  }
  vec3 all = c * light * bright + shine * gloss * (is.x > 2.5 && is.x < 3.5 ? enamel * 1.6 : vec3(0.6));
  float far = length(site - eye);
  all = mix(all, mist(site - eye), hazed(far));
  o = give(all, faint);
}`;
