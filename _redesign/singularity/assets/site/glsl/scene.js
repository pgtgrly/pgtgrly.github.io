/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big picture, put together: the sky, the words, the things, the disc in front of and behind them, and what is inside.
import { FLY } from './things.js';
import { GAS } from './gas.js';
import { ICE } from './ice.js';
import { RAY } from './ray.js';

const SPARKS = `
uniform float uInside, uSince;
// inside: everything that fell in is still going off. Three rounds of sparks, each fades as the next one opens
vec3 sparks() {
  vec3 col = vec3(0.);
  for (int k = 0; k < 3; k++) {
    float fk = float(k), t = uSince - fk * .55;
    if (t < 0.) continue;
    vec2 c = vec2(sin(fk * 2.4) * .62, .26 + .20 * cos(fk * 1.9)), v = s0 - c;
    float l = length(v), an = atan(v.y, v.x), R = 1.05 * (1. - exp(-t * 1.5)), fall = exp(-t * .55);
    vec3 ink = fk < .5 ? vec3(1., .32, .06) : fk < 1.5 ? vec3(1., .86, .62) : vec3(.55, 1., .42);
    for (int m = 0; m < 3; m++) {
      float fm = float(m), N = 46. + 18. * fm, id = floor((an / TAU + .5) * N), h0 = h11(id + fm * 91. + fk * 17.);
      float aa = ((id + .5) / N - .5) * TAU + (h0 - .5) * .06, rr = R * (.35 + .65 * h11(id * 3.1 + fm)) * (1. - fm * .18);
      vec2 p = c + vec2(cos(aa), sin(aa)) * rr - vec2(0., t * t * .035);
      float d = seg(s0, p, mix(p, c, .16 * fall));
      col += ink * exp(-d * d * 26000. * uFoc) * 7. * fall * (.4 + h0);
    }
    col += vec3(1., .7, .4) * exp(-l * l * 18.) * exp(-t * 3.) * 6.;
  }
  return col * uInside;
}`;

const MAIN = `
uniform sampler2D uMoon; // the moon is drawn before, by its own shader
uniform float uMoonOn;
void hold(vec4 c, inout vec3 L, inout float T) {
  L += T * c.rgb;
  T *= 1. - c.a;
}
void main() {
  // Keep this mask with the HDR picture in the spare alpha channel.
  // The final pass can then control glare after the whole sky blooms.
  s0 = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y);
  dark = quiet();
  vec4 moon = uMoonOn > .5 ? texelFetch(uMoon, ivec2(gl_FragCoord.xy), 0) : vec4(0.);
  if (moon.a > .996) {
    o = vec4(moon.rgb, dark);
    return;
  }
  aim();
  vec3 behind = hole > 0. ? far_sky() : vec3(0.);
  // The secondary image around the rim can cross the first sentence
  // on a short screen. Fade the ice where the reader's copy stands.
  if (hole > .5 && dark > .22) behind = mix(behind, words(behind), smoothstep(.22, .52, dark));

  // from the eye outwards: T is the light that still gets through, L what has been gathered
  float tilt = length(vec2(uE.y, n.y)), first = mod(atan(-uE.y, n.y), PI), T = 1.;
  float jit = h21(gl_FragCoord.xy * 1.37 + fract(uT * 1.7) * 91.);
  vec3 L = vec3(0.);
  vec4 held[3];
  fly(first, held);
  hold(held[0], L, T);
  vec4 line = rope();
  hold(vec4(line.rgb * line.a, line.a), L, T);
  for (int k = 0; k < 3; k++) {
    if (T > .02) cross_disc(k, first + float(k) * PI, tilt, jit, L, T);
    if (k < 2) hold(held[k + 1], L, T);
  }
  vec3 col = behind * hole * T + L * mix(1., dark, .85) + jets(tilt) * dark;
  if (uInside > 0.) col += sparks();
  o = vec4(min(max(col, 0.), vec3(60.)) * (1. - moon.a) + moon.rgb, dark);
}`;

export const SCENE = RAY + ICE + GAS + FLY + SPARKS + MAIN;
