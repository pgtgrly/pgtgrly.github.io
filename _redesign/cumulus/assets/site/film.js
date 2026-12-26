/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything drawn for the window shares: the film it is taken on, the air in between, the wind of the pointer, and how a cloud answers the light of the hour.
/** Film: bright things lose their colour slowly and never clip; the corners are a little darker; there is a grain. */
export const FILM = `
uniform vec2 full; uniform float expose, seed;
float grainy(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031 + seed); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 film(vec3 c){
  c = mat3(.842479, .0423282, .0423757, .0784336, .878469, .0784336, .0792237, .0791661, .879143) * (c * expose);
  c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 a = c * c, b = a * a;
  c = 15.5 * b * a - 40.14 * b * c + 31.96 * b - 6.868 * a * c + .4298 * a + .1191 * c - .00232;
  c = pow(max(c, 0.), vec3(1.12)); float l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * 1.35;
  c = mat3(1.196879, -.0528969, -.0529716, -.0980209, 1.151903, -.0980435, -.0990297, -.0989612, 1.151074) * c;
  vec2 v = gl_FragCoord.xy / full - .5; return clamp(c * (1. - .22 * dot(v, v)) + (grainy(gl_FragCoord.xy) - .5) * .012, 0., 1.);
}`;

/** What the pointer does to the air: how far things are moved, and how much they are thinned. */
export const WIND = `
uniform sampler2D wind;
/** Moved by how much, and how much thinner: only what is near is blown away, and then we see what is behind it. */
vec4 blown(vec2 uv, float far){ vec4 w = texture(wind, uv); w.z *= exp(-far * far / 260.); return w; }
/** What the wind leaves of a cloud: the hollows between its domes (k is low there) go last, but they go. */
float left(vec4 w, float k){ return 1. - smoothstep(.1, .85, w.z * (1.35 + .9 * clamp(k, -.6, .4))); }`;

export const MIST = `
uniform vec3 mist[3]; uniform float haze;
vec3 far(float x){ return x < 0. ? mix(mist[1], mist[0], -x) : mix(mist[1], mist[2], x); }`;

/** s: how much light of the sun, of the moon and from straight ahead a place sends us, and how much sky it sees. */
export const SHADE = `
uniform vec3 beams[3], above, below;
vec3 shade(vec4 s, float lit, float flash){
  return beams[0] * lit * s.r * pow(vec3(clamp(s.r * 2., .03, 2.)), vec3(-.07, 0., .09)) + beams[1] * s.g + beams[2] * s.b + vec3(.62, .7, 1.) * s.b * flash + above * s.a + below * (1. - .5 * s.a);
}`;
