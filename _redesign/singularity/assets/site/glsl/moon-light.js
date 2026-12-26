/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How things on the moon are lit: by the ring round the hole, past the hills and the rocks, and by the lamp of the lander.

export const GLOW = `
const vec3 WARM = vec3(1., .60, .29), DAY = vec3(1., .74, .47);
// what the ice sees of the ring: where a straight look from X along d meets the gas, and the bright line round the shadow
vec3 ring(vec3 X, vec3 d, float soft) {
  vec3 Y = uE * uFar + X, c = vec3(0.);
  if (d.y * Y.y < 0.) {
    float s = -Y.y / d.y, r = length((Y + d * s).xz);
    c += vec3(1., .66, .36) * smoothstep(3.5 - soft, 6.8, r) * (1. - smoothstep(8., 17., r)) * 2.2 * (1. - .6 * soft);
  }
  float b = length(cross(Y, d)), to = step(0., -dot(Y, d));
  c = mix(c, c * smoothstep(4.2, 5.6, b), to * (1. - soft));
  c += WARM * to * exp(-pow((b - 6.4) / (1.1 + 3. * soft), 2.)) * (1.5 - soft);
  return c;
}
struct Hit {
  float t, cov, thick;
  int id;
  vec3 p, n;
  float kind;
};
// how much of the hole's light gets to a place: past the hills, then past the rocks and the craft
float sun(vec3 x, vec3 X, vec3 Ll, vec3 L, float w) {
  float s = 1.;
  if (uLift < .4) {
    float d = (.0010 + w * 1.5) * (.75 + .6 * h21(gl_FragCoord.xy));
    for (int i = 0; i < 15; i++) {
      vec3 p = x + Ll * d;
      float r = length(p);
      if (r > 1. + HH) break;
      s = min(s, .5 + 9. * (r - 1. - relief(sheet(p / r), max(w, d * .05))) / d);
      if (s <= 0.) return 0.;
      d *= 1.36;
    }
    s = clamp(s, 0., 1.);
  }
  for (int i = 0; i < uCount; i++) {
    vec4 c = cell(i, 0);
    if (c.w > .11) continue;
    vec3 v = c.xyz - X;
    float l = dot(v, L);
    if (l < c.w * .5) continue;
    float d = length(v - L * l);
    s *= smoothstep(c.w * .42, c.w * .74 + l * .10, d);
  }
  if (uLand.w > 0.) {
    vec3 v = uLand.xyz + uLm[1] * uLand.w * .75 - X;
    float l = dot(v, L);
    if (l > 0.) {
      vec3 k = transpose(uLm) * (X + L * l - uLand.xyz) / uLand.w;
      float b = l * .10 / uLand.w;
      s *= smoothstep(-.02 - b * .3, .12 + b, max(max(abs(k.x), abs(k.z)) - .5, abs(k.y - .72) - .36));
      s *= smoothstep(-.02, .10 + b, max(abs(k.y - .05) - .06, max(abs(k.x), abs(k.z)) - .8));
    }
  }
  if (uPup.w > 0.) {
    vec3 v = uPup.xyz - X;
    float l = dot(v, L);
    if (l > 0.) s *= smoothstep(.22, .62 + l * .1 / uPup.w, length(v - L * l) / uPup.w);
  }
  return s;
}
vec3 lampOn(vec3 X, vec3 N) {
  if (uLand.w <= 0.) return vec3(0.);
  vec3 v = uLand.xyz + uLm * vec3(.2, 1.72, 0.) * uLand.w - X;
  float d = dot(v, v);
  return vec3(1., .70, .36) * max(dot(N, v / sqrt(d)), 0.) * .0013 / (d + .0003);
}
vec3 tri(vec3 p, vec3 n, float S, float w) {
  vec3 b = abs(n);
  b /= b.x + b.y + b.z;
  float l = max(0., log2(w * S * 512.));
  return b.x * textureLod(uN, p.yz * S, l).xyz + b.y * textureLod(uN, p.zx * S + .3, l).xyz + b.z * textureLod(uN, p.xy * S + .6, l).xyz;
}
vec3 rough(vec3 p, vec3 n, float S, float w, float k) {
  float e = max(w, .002 / S);
  vec3 a = tri(p, n, S, w);
  float h = a.y;
  vec3 g = vec3(tri(p + vec3(e, 0., 0.), n, S, w).y, tri(p + vec3(0., e, 0.), n, S, w).y, tri(p + vec3(0., 0., e), n, S, w).y) - h;
  g -= n * dot(g, n);
  return normalize(n - g / e * k / S);
}
`;
