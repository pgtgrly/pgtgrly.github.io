/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The marsh in one pass: sky, mist, sun, four rows of far trees, and the water that shows all of it upside down.
// Everything is measured in the page's own pixels, y going down.
export const VERTEX = `
layout(location = 0) in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`;

export const FRAGMENT = `
uniform vec2 uView;       // the page's size
uniform float uDpr, uTime, uHorizon, uHaze, uSunny, uStars, uRing, uSpan;
uniform vec3 uSun;        // x, y, how big
uniform vec3 uTop, uMiddle, uLow, uGlow, uDisc, uInk;
uniform sampler2D uNoise, uLand, uReeds;
out vec4 colour;

float grain(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

vec3 sky(vec2 q, float sharp) {
  float h = clamp((uHorizon - q.y) / uHorizon, 0., 1.);
  vec4 n = texture(uNoise, vec2(q.x / uSpan * .33 + uTime * .0016, q.y / uSpan * 1.1));
  vec4 m = texture(uNoise, vec2(q.x / uSpan * .71 - uTime * .0009 + .3, q.y / uSpan * 2.6 + .4));
  float bank = (n.r - .5) * .7 + (m.g - .5) * .3;
  float lift = h + bank * .34 * smoothstep(1.1, .1, h);
  vec3 c = mix(uLow, uMiddle, smoothstep(-.02, .42, lift));
  c = mix(c, uTop, smoothstep(.3, 1.05, lift));
  c *= 1. + bank * .2;
  // the light round the sun, wide and thin, then close and strong
  vec2 s = q - uSun.xy;
  float d = length(s * vec2(1., 1.15)) / uSpan;
  float near = exp(-d * 4.2), close = exp(-max(0., length(s) - uSun.z) / uSpan * 17.);
  c = mix(c, uGlow, clamp((near * .62 + close * .42) * uSunny * (1. + bank * .9), 0., .92));
  // stars, only where nothing glows
  if (uStars > .01) {
    vec2 g = q / 3.; vec2 cell = floor(g); float pick = grain(cell);
    float on = step(.9972, pick) * smoothstep(.5, .1, length(fract(g) - .5)) * (.5 + .5 * sin(uTime * (1. + pick * 400.) + pick * 90.));
    c += vec3(.8, .86, 1.) * on * uStars * smoothstep(.12, .5, h) * (1. - near) * (.35 + .65 * grain(cell + 7.));
  }
  // the disc itself. Low down, the mist lies across it in bars
  float r = length(s), edge = smoothstep(uSun.z + sharp, uSun.z - sharp, r);
  float low = smoothstep(uHorizon + 4., uHorizon - uSun.z * 1.5, q.y + bank * uSun.z * .9);
  vec3 disc = uDisc * (1.06 - .22 * smoothstep(.5, 1., r / uSun.z)) + uGlow * .12 * smoothstep(1., -1., s.y / uSun.z);
  c = mix(c, disc, edge * uSunny * mix(.35, 1., low));
  // an ivory ring of ice, the studio's ring
  float ring = smoothstep(uSun.z * 1.03 - sharp, uSun.z * 1.03 + sharp, r) * smoothstep(uSun.z * 1.2 + sharp, uSun.z * 1.2 - sharp, r);
  c = mix(c, vec3(.91, .87, .79), ring * uRing);
  return c;
}

// far trees, one behind another, their feet in the mist
vec3 land(vec3 c, vec2 q, vec3 mist) {
  float up = uHorizon - q.y;
  if (up > uSpan * .16 || up < -uSpan * .02) return c;
  float wide = uSpan * 2.4;
  vec2 at = vec2(q.x / wide, 1. - (up + uSpan * .02) / (uSpan * .18));
  vec4 rows = vec4(texture(uLand, at + vec2(.13, .0)).r, texture(uLand, at * vec2(1.13, 1.) + vec2(.47, .0)).g, texture(uLand, at * vec2(1.3, 1.) + vec2(.81, .0)).b, 0.);
  rows *= vec4(.2, .33, .52, 0.) * smoothstep(vec4(-.02, -.01, .0, 0.) * uSpan, vec4(.075, .06, .05, 1.) * uSpan, vec4(up));
  vec3 dark = mix(uInk, mist, .18);
  c = mix(c, dark, rows.x / uHaze); c = mix(c, dark, rows.y / uHaze); return mix(c, dark, rows.z / uHaze);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uView.y * uDpr - gl_FragCoord.y) / uDpr, q = p;
  float deep = p.y - uHorizon, wet = step(0., deep), dim = 1., sharp = .7 / uDpr + .4;
  vec3 mist = mix(uLow, uGlow, .25);
  if (wet > .5) {
    // small slow ripples, longer and wider the nearer they come
    float far = uView.y - uHorizon, t = deep / far;
    vec4 a = texture(uNoise, vec2(p.x / uSpan * (1.5 - t * .8) + uTime * .004, sqrt(t) * 3.2 - uTime * .010));
    vec4 b = texture(uNoise, vec2(p.x / uSpan * (3.4 - t * 2.) - uTime * .006, sqrt(t) * 7.5 + uTime * .017));
    float wave = (a.b - .5) * .7 + (b.a - .5) * .5;
    q = vec2(p.x + wave * (6. + 46. * t), uHorizon - deep * (1.05 + .4 * t) + wave * (3. + 70. * t));
    q.y = min(q.y, uHorizon - .5);
    dim = 1. - .22 * smoothstep(0., .7, t) + wave * .22;
    sharp += 1.5 + 5. * t;
  }
  vec3 c = land(sky(q, sharp), q, mist);
  if (wet > .5) c = mix(c * dim, mist, .7 * exp(-deep / (uSpan * .03)));
  // mist lying on the water
  float lie = exp(-abs(deep + uSpan * .004) / (uSpan * .026)) * (.55 + .6 * texture(uNoise, vec2(p.x / uSpan * .5 - uTime * .003, uTime * .002)).r);
  c = mix(c, mist, clamp(lie * .62 * uHaze, 0., .9));
  // the reeds in front, which lean in the wind
  vec2 r = vec2(p.x / uView.x, 1. - (uView.y - p.y) / (uSpan * .5));
  if (r.y > 0.) {
    float bow = (1. - r.y); r.x += (sin(uTime * .9 + p.x * .006) + .5 * sin(uTime * 1.7 + p.x * .013)) * bow * bow * 7. / uView.x;
    vec4 reed = texture(uReeds, r);
    c = c * (1. - reed.a) + uInk * reed.a + (uGlow * .9 + .05) * reed.r * uSunny;
  }
  c = pow(max(c, 0.), vec3(1. / 2.2));
  colour = vec4(c + (grain(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .018, 1.);
}`;
