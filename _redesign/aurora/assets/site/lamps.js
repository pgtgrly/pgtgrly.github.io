/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The only light there is: the curtain in the sky, as a handful of soft lamps that hang where it burns. Snow, fur, water, ice
// and metal all ask here. Between them it is night, and night is a little blue.
export const LAMPS = 5;
export const LIGHT = `
uniform vec4 lampAt[${LAMPS}];   // where, and how far it reaches
uniform vec3 lampHue[${LAMPS}];
uniform vec3 night;              // from everywhere above
uniform vec3 eye;
// what falls on something that looks along n. 'round' is how far light creeps round it: snow and fur more than tin
vec3 fall(vec3 p, vec3 n, float round) {
  vec3 sum = night * (0.62 + 0.38 * n.y);
  for (int i = 0; i < ${LAMPS}; i++) {
    vec3 l = lampAt[i].xyz - p;
    float d = length(l);
    float w = max(0.0, (dot(n, l) / d + round) / (1.0 + round));
    sum += lampHue[i] * w / (1.0 + d * d / (lampAt[i].w * lampAt[i].w));
  }
  return sum;
}
// what comes through the edge of something soft that stands before a lamp
vec3 behind(vec3 p, vec3 n, float thin) {
  vec3 v = normalize(eye - p), sum = night * 0.4;
  for (int i = 0; i < ${LAMPS}; i++) {
    vec3 l = lampAt[i].xyz - p;
    float d = length(l);
    float w = max(0.0, 0.35 - dot(v, l) / d) * max(0.0, 0.55 + dot(n, l) / d);
    sum += lampHue[i] * w / (1.0 + d * d / (lampAt[i].w * lampAt[i].w));
  }
  return sum * pow(1.0 - abs(dot(n, v)), thin);
}
`;
// what lies between the eye and a thing, and the calm places under the words: there the light is held back
export const CALM = 4;
export const AIR = `
uniform vec4 haze;            // its colour, and how thick it is
uniform vec4 calm[${CALM}];   // boxes of the window, in dots: left, low, right, high
uniform vec4 quiet;           // how soft their edges are, how much of the light stays, and what it never gets brighter than
float hush() {
  float q = 0.0;
  for (int i = 0; i < ${CALM}; i++) {
    vec2 g = gl_FragCoord.xy, low = calm[i].xy - quiet.x, high = calm[i].zw + quiet.x;
    if (g.y < low.y || g.y > high.y || g.x < low.x || g.x > high.x) continue;
    vec2 a = smoothstep(low, calm[i].xy + 0.25 * quiet.x, g) * (1.0 - smoothstep(calm[i].zw - 0.25 * quiet.x, high, g));
    q = max(q, a.x * a.y);
  }
  return q;
}
vec3 air(vec3 c, float d) {
  c = mix(haze.rgb, c, exp(-d * haze.a));
  float q = hush();
  c *= mix(1.0, quiet.y, q);
  return c / (1.0 + q * max(c.r, max(c.g, c.b)) / quiet.z);
}
`;
