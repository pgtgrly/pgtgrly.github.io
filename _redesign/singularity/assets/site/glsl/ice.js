/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big words, on a shell round the hole, cut more than twenty layers deep out of ice.
import { LAYER } from '../space/letters.js';
export const ICE = `
uniform sampler2DArray uWords; // every word as a distance from the edge of its ink
uniform sampler2D uTab;
uniform vec4 uRect[2], uWord[2];
uniform mat3 uBase[2];
float word(int j, vec2 p) {
  vec4 W = uRect[j];
  vec2 t = (p - W.xy) / W.zw * .5 + .5;
  if (t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) return -1.;
  return texture(uWords, vec3(t, uWord[j].x)).r * 2. - 1.;
}
// where on the word a ray arrives, once the bent light is taken out
vec2 back(int j, vec3 s, out float ok) {
  vec3 c = uBase[j] * s;
  float ph = acos(clamp(c.z, -1., 1.)), f = ph / PI * 255., i = min(floor(f), 254.);
  int y = int(uWord[j].x);
  float th = mix(texelFetch(uTab, ivec2(int(i), y), 0).r, texelFetch(uTab, ivec2(int(i) + 1, y), 0).r, f - i);
  vec2 n = c.xy / max(length(c.xy), 1e-6);
  vec3 d = vec3(sin(th) * n, cos(th));
  ok = 1.;
  vec2 k = uWord[j].zw;
  float cY = cos(k.x), sY = sin(k.x), cP = cos(k.y), sP = sin(k.y), f2 = cY * d.z - sY * d.x, X = cY * d.x + sY * d.z, Z = cP * f2 + sP * d.y, Yy = cP * d.y - sP * f2;
  ok = step(.05, Z);
  return vec2(X, Yy) / max(Z, .05);
}

// what is written there, and how a face or a cut wall of it is lit by the hole
vec3 ice(int j, vec2 p, float t, float dd, float gone, float aa, vec3 behind) {
  vec4 W = uRect[j];
  vec2 sc = p / W.w;
  float e = W.z * .004, side = step(.02, t);
  vec4 n1 = textureLod(uN, sc * .16, 0.);
  vec4 n2 = textureLod(uN, sc * .42 + n1.xy * .08, clamp(log2(768. * .42 / (W.w * uFoc * uRes.y)), 0., 5.));
  vec2 slope = vec2(word(j, p + vec2(e, 0.)) - word(j, p - vec2(e, 0.)), word(j, p + vec2(0., e)) - word(j, p - vec2(0., e)));
  vec2 nn = -slope / max(length(slope), 1e-4), at = sc * .42 + n1.xy * .08;
  vec2 br = (vec2(textureLod(uN, at + vec2(.006, 0.), 1.).y, textureLod(uN, at + vec2(0., .006), 1.).y) - n2.y) * 5.;
  float bev = smoothstep(.26, .02, dd);
  vec3 N = side > .5 ? normalize(vec3(nn, .12) + vec3(br, 0.) * .3) : normalize(vec3(nn * bev * 1.7 + br, 1.));
  vec2 lv = vec2(tan(uWord[j].z), -tan(uWord[j].w)) - p; // towards the hole
  vec3 Li = normalize(vec3(lv, .16));
  float fall = 1. / (.22 + dot(lv, lv) * 3.2), lit = max(dot(N, Li), 0.) * fall, thin = exp(-dd * 2.2), crack = smoothstep(.62, .80, n2.y);
  vec3 warm = vec3(1., .66, .34), cold = vec3(.36, .66, 1.);
  vec3 c = cold * (.05 + .16 * n1.x * n1.x + .07 * crack) * (1. - .75 * side);
  c += mix(cold, vec3(.75, .95, 1.), .5) * thin * (1. - side) * .16;
  c += (warm * .75 + cold * .20) * lit * (side > .5 ? .62 * (1. - t * .75) * (.35 + 1.1 * n2.y) : .72);
  c += warm * fall * .10 * thin * (1. - .7 * side);
  c += vec3(.16, .52, 1.) * thin * (1. - side) * (.10 + .25 * n1.y);
  c += vec3(1., .895, .79) * pow(max(dot(reflect(vec3(0., 0., -1.), N), Li), 0.), 14.) * fall * .55;
  c += vec3(.8, .92, 1.) * bev * (1. - side) * max(0., .35 + dot(nn, vec2(-.4, .9))) * .42;
  c += vec3(.7, .88, 1.) * crack * crack * .20 * (1. - side) * (.4 + n1.y);
  // somebody lives in there: small lamps behind the face
  vec2 gr = sc * vec2(30., 24.), id = floor(gr), f = fract(gr) - .5;
  float lamp = step(.91, h21(id)) * smoothstep(.13, .04, length(f)) * (1. - side) * smoothstep(.1, .25, dd);
  c += vec3(2.4, 1.68, .816) * lamp * (.6 + .4 * sin(uT * (1. + 3. * h21(id + 5.)) + h21(id) * 40.));
  c += vec3(.8, .92, 1.) * gone * exp(-abs(dd) * 9.) * 1.2;
  c *= 1.3 * mix(1., dark, .35);
  // On the far side the film is negative. A luminous blue core reads as dark ice.
  if (uWord[j].x == ${LAYER.hello}.) c += vec3(.84, 1.12, 1.55) * (1. + .25 * n1.x) * (1. - .65 * side);
  return side < .5 ? mix(behind * .5 + cold * .04, c, smoothstep(0., min(aa, .5) * 1.4, dd)) : c;
}
// motes between you and a word, drifting towards the hole
vec3 motes(int j, vec2 p) {
  vec2 to = vec2(tan(uWord[j].z), -tan(uWord[j].w)), lv = to - p;
  float far = length(lv), dust = 0.;
  vec2 dir = lv / max(far, 1e-3), pr = vec2(dot(-lv, dir), dot(-lv, vec2(-dir.y, dir.x)) / max(far, .1) * .8);
  for (int k = 0; k < 2; k++) {
    float S = k == 0 ? 60. : 120.;
    vec2 g = vec2(pr.y * S, (pr.x - uT * .012 * (1. + float(k))) * S * .32), id = floor(g);
    vec2 f = fract(g) - .5 - (h33(vec3(id, 3.)).xy - .5) * .7;
    dust += step(.72, h21(id + 7.)) * exp(-dot(f, f) * 26.) * (k == 0 ? 1. : .6);
  }
  return vec3(.6, .8, 1.) * dust * smoothstep(-1., 0., word(j, p)) * .16;
}
vec3 words(vec3 col) {
  for (int j = 0; j < 2; j++) {
    float vis = uWord[j].y, ok;
    if (vis <= .001) continue;
    vec4 W = uRect[j];
    vec2 p0 = back(j, cos(A.y) * uE + sin(A.y) * n, ok);
    if (ok < .5 || any(greaterThan(abs(p0 - W.xy), W.zw * 1.12))) continue;
    vec2 e = back(j, cos(A.z) * uE + sin(A.z) * n, ok) - p0, p = p0;
    float t = -1., dd = 0., jit = h21(gl_FragCoord.xy + fract(uT) * 61.), gone = (1. - vis) * 1.9, aa = max(fwidth(word(j, p0)), .001);
    for (int i = 0; i < 22; i++) {
      float k = (float(i) + (i > 0 ? jit * .5 : 0.)) / 21.;
      p = p0 + e * k;
      dd = word(j, p);
      if (gone > 0.) dd -= gone * (.3 + texture(uN, p * 1.4 + .3).x);
      if (dd > 0.) {
        t = k;
        break;
      }
    }
    col = t >= 0. ? ice(j, p, t, dd, gone, aa, col) : col + motes(j, p0) * vis;
  }
  return col;
}
`;
