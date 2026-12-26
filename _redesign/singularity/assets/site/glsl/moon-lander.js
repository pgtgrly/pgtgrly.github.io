/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small craft that brought you, its lamp and its engine; and the chips that come off when the moon breaks.
export const LANDER = `
float cap(vec3 p, vec3 a, vec3 b, float r) {
  vec3 q = p - a, v = b - a;
  return length(q - v * clamp(dot(q, v) / dot(v, v), 0., 1.)) - r;
}
float oct(vec2 p, float r) {
  p = abs(p);
  return max(max(p.x, p.y), (p.x + p.y) * .7071) - r;
}
vec2 craft(vec3 p) {
  vec2 d = vec2(max(oct(p.xz, .60), abs(p.y - .46) - .15), 1.), e;
  e = vec2(max(oct(p.xz, .44 - .30 * max(0., p.y - .82)), abs(p.y - .84) - .24), 2.);
  if (e.x < d.x) d = e;
  e = vec2(length(vec3(p.x + .05, p.y - .86, p.z - .42) * vec3(1., 1., 1.4)) - .13, 3.);
  if (e.x < d.x) d = e;
  vec3 q = vec3(abs(p.x), p.y, abs(p.z));
  e = vec2(min(cap(q, vec3(.40, .56, .40), vec3(.74, .05, .74), .032), cap(q, vec3(.42, .33, .42), vec3(.66, .18, .66), .022)), 4.);
  if (e.x < d.x) d = e;
  e = vec2(length((q - vec3(.75, .03, .75)) * vec3(1., 2.4, 1.)) - .13, 1.);
  if (e.x < d.x) d = e;
  e = vec2(cap(p, vec3(.2, 1., 0.), vec3(.2, 1.66, 0.), .016), 4.);
  if (e.x < d.x) d = e;
  vec3 c = p - vec3(-.22, 1.30, .1);
  vec3 ax = normalize(vec3(-.4, .75, -.5));
  e = vec2(max(abs(length(c - ax * .26) - .30) - .012, dot(c, ax) - .08), 2.);
  if (e.x < d.x) d = e;
  e = vec2(length(p - vec3(.2, 1.72, 0.)) - .06, 5.);
  if (e.x < d.x) d = e;
  e = vec2(max(abs(length(p.xz) - .16 - .3 * max(0., .33 - p.y)) - .015, abs(p.y - .22) - .10), 4.);
  if (e.x < d.x) d = e;
  return d * vec2(.8, 1.);
}
// what the ray meets of it: colour, how much of it, and how far away
vec4 lander(vec3 v0, out float when) {
  when = 1e9;
  vec3 cc = uLand.xyz + uLm[1] * uLand.w * .85, O, V;
  float tc = dot(cc, v0);
  if (tc <= 0.) return vec4(0.);
  at(tc, O, V);
  O -= cc;
  float b = dot(O, V), far = uLand.w * 1.35;
  if (dot(O, O) - b * b > far * far) return vec4(0.);
  vec3 p = O * uLm / uLand.w + vec3(0., .85, 0.), q = V * uLm;
  float s = -1.4, e = px * tc / uLand.w, near = 1e9;
  vec2 k;
  bool got = false;
  for (int i = 0; i < 46; i++) {
    k = craft(p + q * s);
    if (k.x < e * .5) {
      got = true;
      break;
    }
    near = min(near, k.x / e);
    s += k.x;
    if (s > 1.4) break;
  }
  if (!got && near >= 1.) return vec4(0.);
  vec3 P = p + q * s;
  vec2 f = vec2(max(e, .004), 0.);
  vec3 m = normalize(vec3(craft(P + f.xyy).x, craft(P + f.yxy).x, craft(P + f.yyx).x) - craft(P).x + 1e-6);
  if (k.y < 1.5) m = normalize(m + (tri(P, m, 1.3, .001) - .5) * .9);
  when = tc + s * uLand.w;
  vec3 X = cc + O + V * s * uLand.w;
  vec3 N = uLm * m, L = normalize(uSide - uE * uFar - X);
  float dl = max(dot(N, L), 0.);
  vec3 alb = k.y < 1.5 ? vec3(.95, .62, .22) : k.y < 2.5 ? vec3(.70, .70, .72) : k.y < 3.5 ? vec3(.03) : vec3(.30);
  vec3 lc = alb * (WARM * 2.6 * dl + vec3(.05, .09, .18) * .5 + vec3(1., .6, .3) * .05 * max(0., -N.y));
  vec3 R = reflect(V, N);
  lc += ring(X, R, .5) * (k.y < 1.5 ? vec3(1., .7, .34) * .55 : vec3(.12));
  if (k.y > 2.5 && k.y < 3.5) lc += vec3(1., .74, .42) * .9;
  if (k.y > 4.5) lc = vec3(1., .74, .42) * 7.;
  else lc += alb * vec3(1., .70, .36) * .30 * max(0., N.y) * step(.9, P.y);
  lc = mix(lc, vec3(1.5, .34, .10) * dot(lc, vec3(.4, .4, .2)), uOld * .88);
  return vec4(lc, 1.) * (got ? 1. : 1. - near);
}
vec3 lamps(vec3 v0, float first) {
  vec3 col = vec3(0.);
  vec3 lp = uLand.xyz + uLm * vec3(.2, 1.72, 0.) * uLand.w;
  float tc = dot(lp, v0);
  if (tc > 0. && tc < first + uLand.w * .5) {
    vec3 O, V;
    at(tc, O, V);
    float dd = length(O - lp) / uLand.w;
    col += mix(vec3(1., .66, .32), vec3(1., .16, .04), uOld) * (.020 / (dd * dd + .012) * exp(-dd * 1.1)) * .55;
  }
  if (uFire > 0.) {
    vec3 a = uLand.xyz + uLm[1] * uLand.w * .15, O, V;
    float tf = dot(a, v0);
    at(max(tf, 0.), O, V);
    vec3 e = (O - a) * uLm / uLand.w;
    float l = -e.y, wd = .10 + .10 * max(l, 0.);
    if (l > -.3) col += vec3(.45, .66, 1.) * uFire * exp(-dot(e.xz, e.xz) / (wd * wd)) * smoothstep(-.2, .1, l) * exp(-l * 1.1) * 2.2;
  }
  return col;
}
void chips(float first, float dark, inout vec3 col, inout float T) {
  if (uChips > 0.) for (int k = 0; k < 4; k++) {
    float fk = float(k), t = 1.55 + fk * .9 + fk * fk * .3;
    if (t > first) break;
    vec3 O, V;
    at(t, O, V);
    vec2 g = vec2(dot(O, uR), dot(O, uU)) / t * (5. + fk * 3.5) + vec2(fk * 3.7 + uT * .010 * (1. + fk * .3), fk * 1.9 - uT * .014) - vec2(uLift * 1.2, uLift * 1.5);
    vec2 id = floor(g);
    vec3 r = h33(vec3(id, fk + 2.));
    if (r.z > uChips * .55) continue;
    vec2 f = fract(g) - .3 - .4 * r.xy;
    float an = r.x * 6.28 + uT * (.2 + .3 * r.y) * (r.y > .5 ? 1. : -1.), ca = cos(an), sa = sin(an);
    f = mat2(ca, sa, -sa, ca) * f;
    float R = .018 + .06 * r.y * r.y, e = max(abs(f.x) * (1.2 + r.x) + abs(f.y) * .7, abs(f.y) * 1.1) - R, aa = px * (5. + fk * 3.5) * 1.2, al = smoothstep(aa, -aa, e);
    vec3 c = mix(vec3(.05, .09, .16), WARM * 1.6, smoothstep(-.2, 1., dot(normalize(vec2(f.x, f.y)), vec2(ca, -sa)) * .5 + .5 * r.x)) * (.5 + .8 * r.z);
    col = col * (1. - al) + c * al * dark;
    T *= 1. - al;
  }
}
`;
