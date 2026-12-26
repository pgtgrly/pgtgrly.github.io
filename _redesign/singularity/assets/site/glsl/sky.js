/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two pictures that are made once: a tile of cloud, four different ones in one, that repeats without a seam;
// and the far sky without its stars, the Milky Way with its dust, on the six faces of a cube.
export const NOISE = `in vec2 uv;
out vec4 o;
float vn(vec2 p, float n, float s) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec2 a = mod(i, n), b = mod(i + 1., n);
  return mix(mix(h21(a + s), h21(vec2(b.x, a.y) + s), f.x), mix(h21(vec2(a.x, b.y) + s), h21(b + s), f.x), f.y);
}
float fb(vec2 p, float s) {
  float v = 0., a = .5, n = 8.;
  for (int i = 0; i < 6; i++) {
    v += a * vn(p * n, n, s + float(i) * 17.);
    a *= .55;
    n *= 2.;
  }
  return v / 1.08;
}
float rd(vec2 p, float s) {
  float v = 0., a = .5, n = 6.;
  for (int i = 0; i < 6; i++) {
    v += a * (1. - abs(2. * vn(p * n, n, s + float(i) * 13.) - 1.));
    a *= .55;
    n *= 2.;
  }
  return v / 1.08;
}
void main() {
  o = vec4(fb(uv, 3.), rd(uv, 91.), fb(uv, 171.), rd(uv, 263.));
}`;

export const SKY = `in vec2 uv;
out vec4 o;
uniform mat3 face;
float vn(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  #define Q(a) h33(i + a).x
  return mix(mix(mix(Q(vec3(0)), Q(vec3(1, 0, 0)), f.x), mix(Q(vec3(0, 1, 0)), Q(vec3(1, 1, 0)), f.x), f.y), mix(mix(Q(vec3(0, 0, 1)), Q(vec3(1, 0, 1)), f.x), mix(Q(vec3(0, 1, 1)), Q(vec3(1)), f.x), f.y), f.z);
}
float fb(vec3 p, int n) {
  float v = 0., a = .5;
  for (int i = 0; i < 7; i++) {
    if (i >= n) break;
    v += a * vn(p);
    p = p * 2.03 + 7.1;
    a *= .52;
  }
  return v;
}
void main() {
  vec3 d = normalize(face * vec3(uv * 2. - 1., 1.)), ax = normalize(vec3(.42, .78, -.46)), cn = normalize(cross(ax, vec3(.2, .1, 1.)));
  float lat = dot(d, ax), lon = dot(d, cn), warp = fb(d * 2.3 + 4., 5) - .5, y = lat + warp * .16, core = exp(-pow(max(0., 1. - lon) * 1.25, 2.) * 2.6);
  float bandw = exp(-pow(y / (.10 + .13 * core), 2.)), cl = fb(d * 5. + warp * 2., 7), fine = fb(d * 21., 6);
  float lane = smoothstep(.44, .70, fb(d * vec3(4.2) + warp * 3. + 11., 7) + .34 * exp(-pow((y + .012) / .045, 2.)) - .06), wisps = smoothstep(.52, .78, fb(d * 8.5 + 31., 7));
  vec3 c = mix(vec3(.34, .40, .55), vec3(1., .74, .50), clamp(core * 1.15, 0., 1.)) * bandw * (.35 + 1.3 * cl * cl) * (.55 + fine * .9) * (.30 + 1.25 * core);
  c *= mix(vec3(1.), vec3(.10, .055, .035), lane * bandw * .96);
  c += vec3(.55, .13, .13) * pow(max(0., fb(d * 6.3 + 50., 6) - .50), 2.) * 4. * exp(-pow(y / .12, 2.)) * (1. - lane);
  c += vec3(.03, .05, .09) * wisps * .3 * (1. - bandw) + vec3(.0035, .0045, .0085);
  o = vec4(sqrt(max(c * .55, 0.)), 1.);
}`;
