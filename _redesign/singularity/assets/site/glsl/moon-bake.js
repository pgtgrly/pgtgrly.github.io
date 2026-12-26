/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hills of the moon, made once as a map: height, cracks, stones, and bare ice that mirrors.
export const SPAN = 0.9; // how much of the ball the map covers, from its middle

export const BAKE = `
in vec2 uv;
out vec4 o;
uniform vec4 uCut;
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y);
}
float fb(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 6; i++) {
    v += a * vn(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    a *= .5;
  }
  return v;
}
float rd(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 6; i++) {
    float n = 1. - abs(2. * vn(p) - 1.);
    v += a * n * n;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    a *= .5;
  }
  return v;
}
float pits(vec2 q, float S, float k, float keep) {
  vec2 g = q * S, i = floor(g), f = g - i;
  float h = 0.;
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) {
    vec2 c = vec2(a, b);
    vec3 r = h33(vec3(i + c, k));
    if (r.z > keep) continue;
    float R = .16 + .26 * r.x * r.y, d = length(f - c - .2 - .6 * r.xy) / R;
    if (d < 1.9) {
      float bowl = d < 1. ? (d * d - 1.) * .5 : 0., rim = .24 * exp(-pow((d - 1.02) / .22, 2.));
      h += (bowl + rim) * R * (.55 + .45 * smoothstep(1.9, 1.2, d));
    }
  }
  return h / S;
}
vec2 stones(vec2 q, float S, float k, float keep) {
  vec2 g = q * S, i = floor(g), f = g - i;
  vec2 h = vec2(0.);
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) {
    vec2 c = vec2(a, b);
    vec3 r = h33(vec3(i + c, k));
    if (r.z > keep) continue;
    float R = .10 + .24 * r.x * r.x;
    vec2 v = f - c - .3 - .4 * r.yx;
    float an = atan(v.y, v.x), d = length(v) / R * (1. + .14 * sin(an * 2. + r.x * 9.) + .08 * sin(an * 3. + r.y * 40.));
    if (d < 1.) {
      float up = R * (.35 + .55 * r.y) * sqrt(1. - d * d) * (.8 + .4 * vn(g * 9.));
      if (up > h.x) h = vec2(up, .5 + .5 * r.y);
    }
  }
  return vec2(h.x / S, h.y);
}
vec2 cells(vec2 q) {
  vec2 i = floor(q), f = q - i;
  float a = 9., b = 9.;
  for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) {
    vec2 c = vec2(x, y);
    vec3 r = h33(vec3(i + c, 5.));
    float d = length(f - c - .5 - (r.xy - .5) * .9);
    if (d < a) {
      b = a;
      a = d;
    } else b = min(b, d);
  }
  return vec2(a, b);
}
void main() {
  vec2 q = (uv * 2. - 1.) * ${SPAN}, w = q + (vec2(fb(q * 5.), fb(q * 5. + 9.)) - .5) * .09;
  float l = length(q), here = smoothstep(.08, .34, l), word = smoothstep(.9, 2.3, length((q - uCut.xy) / uCut.zw)), calm = min(mix(.07, 1., here), mix(.07, 1., word));
  float h = (rd(w * 5.5) - .42) * .034 * mix(.3, 1., calm) + (fb(w * 17.) - .5) * .011 * calm + (rd(w * 46.) - .4) * .0021 * mix(.35, 1., calm);
  h += pits(w, 3.1, 2., .55) * .55 * calm + pits(q, 8., 7., .5) * .8 * calm + pits(q, 25., 11., .45) * .9 * mix(.2, 1., word);
  vec2 c = cells(w * 3.4), c2 = cells(w * 11. + 4.);
  float e = c.y - c.x, cr = smoothstep(.055, .0, e), ridge = smoothstep(.22, .05, e) * (1. - cr);
  float fine = smoothstep(.05, .0, c2.y - c2.x) * step(.45, fb(q * 6. + 20.));
  h += ridge * .0045 * calm - cr * .008 * mix(.35, 1., calm) - fine * .0020 * mix(.3, 1., word);
  float mirror = smoothstep(.56, .66, fb(q * 4.2 + 31.)) * calm;
  h = mix(h, floor(h * 90.) / 90., mirror * .8);
  float clear = (1. - smoothstep(-.012, .004, uCut.y - uCut.w * .5 - q.y) * smoothstep(.30, .22, abs(q.x)) * smoothstep(-.2, -.15, q.y)) * min(smoothstep(.03, .09, l), smoothstep(.85, 1.25, length((q - uCut.xy) / uCut.zw)));
  vec2 a = stones(q, 11., 3., .16) * clear, b = stones(q + 3., 31., 4., .20) * clear, d = stones(q + 7., 80., 5., .30) * smoothstep(.62, 1.1, length((q - uCut.xy) / uCut.zw)) * step(.01, clear);
  vec2 s = a;
  if (b.x > s.x) s = b;
  if (d.x > s.x) s = d;
  h += s.x * .8;
  bool slim = uCut.z < .07;
  float led = uCut.y - uCut.w * (slim ? .85 : .5) - q.y + (fb(q * 26. + 2.) - .5) * .018 + .012 * sin(q.x * 9. + 1.);
  h -= (slim ? .125 : .036) * (1. - exp(-max(led, 0.) * (slim ? 5. : 22.))) * smoothstep(.62, .30, abs(q.x)) * smoothstep(-.42, -.10, q.y);
  o = vec4(h, max(cr, fine * .7), s.y, mirror * (1. - step(.01, s.y)));
}`;
