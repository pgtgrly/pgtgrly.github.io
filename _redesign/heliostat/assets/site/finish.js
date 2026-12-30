/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light on enamel, brass and glass. The same boxes and wheels carry the beams and flares, which only add light.
export const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float cut;
layout(location=3) in vec4 right;
layout(location=4) in vec4 up;
layout(location=5) in vec4 front;
layout(location=6) in vec4 dye;
layout(location=7) in float power;
uniform vec4 rows[4];
out vec3 N;
out vec3 site;
out vec3 local;
flat out vec3 enamel;
flat out int mode;
flat out int surface;
flat out float strength;
void main() {
  mat3 B = mat3(right.xyz, up.xyz, front.xyz);
  vec3 scale = vec3(dot(B[0], B[0]), dot(B[1], B[1]), dot(B[2], B[2]));
  N = normalize(B * (normal / scale));
  site = B * position + vec3(right.w, up.w, front.w);
  vec4 w = vec4(site, 1.);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
  local = position;
  mode = int(dye.w);
  surface = int(cut);
  enamel = dye.rgb;
  strength = power;
}`;

export const fragment = `#version 300 es
precision highp float;
in vec3 N;
in vec3 site;
in vec3 local;
flat in vec3 enamel;
flat in int mode;
flat in int surface;
flat in float strength;
uniform vec3 eye;
uniform vec3 toSun;
uniform vec3 daylight;                    // how light it is
uniform vec3 zenith, middle, horizon, sand;
uniform vec4 heat;                        // where something is so hot that everything near it glows, and how much
out vec4 pixel;
float shine(float x, float w) { return w / (w + x * x); }
vec3 around(vec3 r) {
  vec3 c = mix(horizon, middle, smoothstep(-.02, .28, r.y));
  c = mix(c, zenith, smoothstep(.2, .9, r.y));
  float hill = r.y + .03 - .05 * sin(r.x * 7. + 1.);
  return mix(sand * .55, c, smoothstep(-.03, .03, hill));
}
void main() {
  if (mode >= 7) {
    vec2 q = 2. * local.xy;
    float a = 0.;
    if (mode == 11) {
      pixel = vec4(enamel * strength * smoothstep(1., .82, dot(q, q)), 0.);
      return;
    }
    if (mode == 10) {
      a = max(0., 1. - dot(q, q));
      pixel = vec4(enamel, 1.) * a * strength;
      return;
    }
    if (mode == 7) {
      float d = dot(q, q);
      a = .42 * max(0., 1. - d) / (1. + d * 9.) + 1.7 * max(0., 1. - d * 68.);
      a += max(0., 1. - abs(q.x)) * shine(q.y, .00014) * 1.14;
      a += max(0., 1. - abs(q.y) * 2.) * shine(q.x, .00042) * .91;
    } else if (mode == 8) {
      a = (.2 * max(0., 1. - q.y * q.y) + .75 * shine(q.y, .006) * max(0., 1. - q.y * q.y)) * (1. - smoothstep(.75, 1., abs(q.x)));
    } else {
      a = max(0., 1. - dot(q, q));
      a = a * a;
    }
    pixel = vec4(enamel * a * strength, 0.);
    return;
  }
  vec3 n = normalize(N), v = normalize(eye - site), r = reflect(-v, n);
  float diffuse = max(0., dot(n, toSun)), f = pow(max(0., dot(r, toSun)), 33.);
  float rim = pow(max(0., 1. - abs(dot(n, v))), 3.);
  vec3 warm = vec3(1., .8, .52);
  vec3 base = enamel * (vec3(.5, .55, .64) + .24 * n.y + diffuse * vec3(.72, .56, .38));
  base += rim * horizon * .45 + f * warm * .5;
  if (mode == 2) {
    pixel = vec4(enamel * strength, 1.);
    return;
  }
  if (mode == 3) {
    base = surface == 1 ? around(r) * enamel / max(daylight, .2) + f * warm : base * vec3(.29, .28, .39);
  } else if (mode == 4) {
    vec3 gold = around(r) / max(daylight, .2);
    base = base * .32 + enamel * (.25 + gold) * .75 + f * .6;
  } else if (mode == 5) {
    base = mix(enamel, vec3(.045, .284, .365), max(0., n.y * .55 + .04)) + f * .6 + rim * .32;
  } else if (mode == 6) {
    base = mix(enamel, base, .4) + .16 * rim;
  }
  base *= daylight;
  if (heat.w > 0.) {
    vec3 d = heat.xyz - site;
    float near = dot(d, d);
    base += vec3(1., .72, .4) * heat.w * (.25 + max(0., dot(n, normalize(d)))) / (1. + near * .12);
  }
  pixel = vec4(base, 1.);
}`;
