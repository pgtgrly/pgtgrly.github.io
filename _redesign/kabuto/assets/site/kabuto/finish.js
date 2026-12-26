/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two finishes everything here has: lacquer, and gold leaf laid over it. Both need the functions of light.js before them.

export const LACQUER = /* glsl */ `
// lacquer: almost no colour of its own, everything it shows is a reflection
vec3 lacquer(vec3 p, vec3 n, vec3 v, vec3 base, float rough, float shade, float lit) {
  vec3 e = arrives(p) * lit, l = normalize(uFlame - p);
  vec3 c = base * e * max(dot(n, l), 0.) * shade;
  c += e * glint(p, n, v, rough) * fresnel(max(dot(normalize(l + v), v), 0.), .045) * 1.6;
  c += room(p, reflect(-v, n), rough) * fresnel(max(dot(n, v), 0.), .045) * 2.2 * mix(.12, 1., shade * shade);
  return c + base * vec3(.03, .036, .05) * uScreen * shade + dawn(n, v) * (.35 + base) * shade;
}
`;

// beaten leaf over red lacquer: tiny creases, laps where one sheet covers another, and bare spots where it has been touched
export const GILT = /* glsl */ `
vec3 gilt(vec3 p, vec3 at, vec3 n, vec3 v, vec3 leaf, float lit) {
  vec3 w = at * 1.3;
  n = normalize(n + (vec3(noise(w), noise(w + 31.), noise(w + 57.)) - .5) * .22 + (vec3(noise(w * 4.), noise(w * 4. + 31.), noise(w * 4. + 57.)) - .5) * .12);
  float crack = smoothstep(.05, .0, abs(noise(at * 1.1 + 5.) - .5)) * noise(at * .5);
  float gone = max(smoothstep(.65, .74, fbm(at * .9 + 3.) + .12 * noise(at * 7.)), crack * .7), rough = .27 + .16 * noise(at * 2.7);
  vec3 e = arrives(p) * lit, l = normalize(uFlame - p), f = mix(leaf, vec3(.05), gone);
  vec3 c = mix(leaf * .16, vec3(.07, .012, .007), gone) * e * max(dot(n, l) * .85 + .15, 0.);
  return c + f * e * glint(p, n, v, rough) * 1.3 + f * f * room(p, reflect(-v, n), rough) * 2.4 + f * dawn(n, v);
}
`;
