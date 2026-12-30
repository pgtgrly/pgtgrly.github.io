/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sky behind it all: from the dark top to the bright edge, the sun's glow behind the crest, flat clouds, two chains of
// mountains further off, the stars and the moon. Only painted where nothing stands in front of it.
import { HEAD } from './stage/card.js';
import { SEA, AIR } from './light.js';

const PAINT = `${HEAD}
uniform vec4 border;
uniform vec3 front, right, up;
uniform vec3 top, middle, low, sunlight, shade;
uniform vec4 sun;
uniform vec4 heaven; // stars, glow, seconds, dots for a step of one
uniform vec4 moon;
uniform sampler2D grain;
${AIR}${SEA}
float dice(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float chain(float a, float s) {
  float r = texture(grain, vec2(a * s, .23 + s)).x - .5, q = texture(grain, vec2(a * s * 2.7, .71)).x - .5;
  return r * 1.5 + q * .5 - abs(fract(a * s * 9.) - .5) * .12;
}
void main() {
  vec2 q = v * 2. - 1.;
  vec3 d = normalize(front + q.x * right + q.y * up);
  float flat1 = length(d.xz), e = d.y / flat1, a = atan(d.x, -d.z);
  vec3 g = texture(grain, gl_FragCoord.xy / 256.).rgb - .5;
  float h = e + g.z * .018;
  vec3 c = mix(low, middle, smoothstep(-.05, .30, h));
  c = mix(c, top, smoothstep(.22, .80, h));
  // where the sun is, the air burns
  vec2 s = vec2(atan(sun.x, -sun.z), sun.y);
  float to = length(vec2(a - s.x, (e - s.y) * 1.25));
  c = mix(c, low * vec3(1.02, .95, .84), heaven.y * (1. - smoothstep(.05, .95, to + g.z * .05)) * .75);
  // clouds are strips of paper, lit from below
  vec2 w = vec2(a * .62 + heaven.z * .0011, e * 2.6);
  float t = texture(grain, w * vec2(1., 1.9)).x * .62 + texture(grain, w * vec2(2.3, 5.1) + .4).x * .38;
  float band = smoothstep(.0, .12, e) * (1. - smoothstep(.55, .9, e));
  float cloud = smoothstep(.565, .585, t + g.z * .02) * band, belly = smoothstep(.61, .625, t);
  vec3 paper = mix(mix(middle, low, .72), mix(middle, low, .3), belly);
  c = mix(c, paper, cloud * .62);
  if (heaven.x > 0.) {
    vec2 f = vec2(a * flat1, d.y) * 34., i = floor(f);
    for (int k = 0; k < 2; k++) {
      float r = dice(i + float(k) * 71.);
      vec2 o = fract(f) - .2 - .6 * vec2(dice(i + 3.1), dice(i + 9.7));
      float big = step(.93, r) * .08 + .045;
      c += vec3(1., .94, .82) * heaven.x * step(.62, r) * smoothstep(big, big * .35, length(o)) * (.45 + .55 * fract(r * 77.)) * (.8 + .2 * sin(heaven.z * (1. + 2. * r) + r * 90.)) * smoothstep(.02, .3, e);
      f = f * .53 + 17.; i = floor(f);
    }
    float m = length(vec2(a - moon.x, e - moon.y)) / moon.z, bite = length(vec2(a - moon.x - moon.z * .42, e - moon.y - moon.z * .2)) / moon.z;
    c += moon.w * vec3(.35, .42, .6) * exp(-m * .55) * .8;
    c = mix(c, vec3(1., .95, .80), moon.w * smoothstep(1.02, .98, m) * smoothstep(.86, .9, bite));
  }
  // the mountains behind
  float one = (152. + 190. * chain(a, .55) - eye.y) / 1050., two = (96. + 130. * chain(a + 3., .8) - eye.y) / 620.;
  float side = smoothstep(-.004, .004, texture(grain, vec2(a * 2.2 + e * 1.4, .4)).x - .5 + g.z * .1);
  if (e < one) c = mix(mix(low, middle, .55), far, .45) * mix(1., .93, side);
  if (e < two) c = mix(mix(far, shade, .42), middle, .25) * mix(1.04, .92, side);
  c = mix(c, far * .96, smoothstep(two, two - .16, e));
  if (layer.z > 0.) c = sea(c, eye + d * 900., 0.);
  o = vec4(c + g.y * .012, 1.);
}`;

export function sky(kit) {
  const { gl } = kit,
    // at the far end of the depth, so that a card can leave out what is hidden
    paint = kit.program(
      PAINT,
      '#version 300 es\nin vec2 at;\nout vec2 v;\nvoid main() { v = at * .5 + .5; gl_Position = vec4(at, 1., 1.); }',
    );
  return {
    draw(values) {
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(false);
      kit.use(paint, values);
      kit.fill();
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
    },
  };
}
