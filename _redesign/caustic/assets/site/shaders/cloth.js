/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies on the table: walnut, scratched steel, a tiled pool, velvet, linen. Slow to work out and always the same,
// so cloth.js draws each row of it once, when it comes into the window, and keeps it.
import { HEAD } from './common.js';

export const CLOTH = `${HEAD}
uniform vec2 uR;
uniform float uFrom, uTall, uU;
uniform vec4 uTx[20];
uniform float uEd[6];
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
vec3 al;
float hi, sheen, rough;
float edge(int i, float x) {
  return uEd[i] + (i == 4 ? 5. * sin(x / uU * 2.3) + 3. * sin(x / uU * 6.1) : 0.);
}
void mat(int m, vec2 p) {
  sheen = .05;
  rough = .4; // p in units of about a hundred pixels
  if (m == 0) {
    vec2 q = vec2(p.x * .55, p.y * 5.5);
    float bend = fb(vec2(p.x * .35, p.y * .8)) * 2.2;
    float g = fb(vec2(q.x * 1.2, q.y + bend * 5.)), r = .5
      + .5 * sin((p.y * 3.1 + bend * 4.6 + .35 * g) * 6.283 * .55), f = ns(vec2(p.x * 1.1, p.y * 120.)) * .6
      + ns(vec2(p.x * 2.3, p.y * 47.)) * .4;
    al = mix(vec3(.050, .019, .008), vec3(.170, .072, .028), .62 * g + .38 * r) * (.80 + .34 * f);
    float seam = abs(fract(p.y / 2.9 + .42) - .5);
    float s = smoothstep(.0045, .0, .5 - seam);
    al *= 1. - .85 * s;
    float pore = smoothstep(.62, .86, ns(vec2(p.x * 1.7 + ns(vec2(p.x * 2., p.y * 9.)), p.y * 88.))) * .55;
    al *= 1. - pore * .5;
    hi = .10 * g + .05 * f - .12 * pore - s * .6;
    sheen = .045;
    rough = .26;
  } else if (m == 1) {
    vec2 c = p * vec2(1., 1.);
    float w = fb(c * .9), s = 0.;
    for (int i = 0; i < 4; i++) {
      float a = float(i) * .83 + .2;
      vec2 d = vec2(cos(a), sin(a));
      s += smoothstep(.80, .98, ns(vec2(dot(c, d) * .8 + float(i) * 9., dot(c, vec2(-d.y, d.x)) * 95.)))
        * (.4 + .6 * ns(c * .7 + float(i) * 5.));
    }
    float ring = length(c - vec2(3.3, 3.4)) - 1.05 + .05 * w;
    float st = smoothstep(.05, .0, abs(ring)) * smoothstep(.35, .7, fb(c * 2. + 8.));
    al = vec3(.056, .062, .070) * (.55 + .75 * w) * (1. - .25 * st) + .05 * s;
    hi = .05 * w + .10 * s;
    sheen = .16 + .1 * s;
    rough = .34;
  } else if (m == 2) {
    vec2 g = p * 4.2, c = floor(g), f = abs(fract(g) - .5);
    float r = h1(c), t = smoothstep(.475, .435, max(f.x, f.y));
    vec3 a = mix(vec3(.010, .135, .215), vec3(.020, .260, .330), r);
    a = mix(a, vec3(.03, .34, .38), step(.86, r));
    a = mix(a, vec3(.006, .070, .150), step(r, .10));
    a *= .85 + .3 * fb(g * 1.3);
    al = mix(vec3(.19, .30, .32), a, t);
    hi = .35 * t + .05 * r;
    sheen = .05;
    rough = .2;
  } else if (m == 3) {
    float w = fb(p * .55 + 3.), d = fb(p * .9 + vec2(w * 2.6, 0.));
    al = mix(vec3(.045, .006, .030), vec3(.155, .020, .085), smoothstep(.25, .8, d))
      * (.82 + .36 * ns(p * 46.));
    hi = 1.9 * d + .02 * ns(p * 46.);
    sheen = .012;
    rough = .9;
  } else {
    float a = ns(vec2(p.x * 2.6, p.y * 52.)), b = ns(vec2(p.x * 52., p.y * 2.6)), n = ns(p * vec2(9., 60.)),
      th = .5 * a + .5 * b;
    float fo = fb(p * vec2(.42, .62) + 11.);
    al = vec3(.270, .208, .150) * (.52 + .42 * a + .42 * b) * (.88 + .24 * n) * (.80 + .4 * fo);
    al = mix(al, vec3(.22, .05, .045), smoothstep(.03, .0,
      abs(abs(p.x - uR.x / uU * .5) - uR.x / uU * .5 + .55) - .05) * .8);
    hi = .10 * th + 2.4 * fo;
    sheen = .012;
    rough = .8;
  }
}
void main() {
  float Y = uFrom + uv.y * uTall;
  vec2 px = vec2(uv.x * uR.x, Y);
  int m = 0;
  float top = -1e4;
  for (int i = 1; i < 5; i++) {
    float e = edge(i, px.x);
    if (Y > e) {
      m = i;
      top = e;
    } else break;
  }
  vec2 p = px / uU;
  mat(m, p);
  vec3 A = al;
  float H = hi, G = sheen, Ro = rough;
  vec2 e = vec2(m == 4 ? .018 : .012, 0);
  mat(m, p + e.xy);
  float hx = hi;
  mat(m, p + e.yx);
  float hy = hi;
  float bump = m == 0 ? .9 : m == 1 ? .35 : m == 2 ? .45 : m == 3 ? .10 : .085;
  vec3 N = normalize(vec3((H - hx) / e.x * bump * .10, (H - hy) / e.x * bump * .10, 1.));
  // the stone rim of the pool
  if (m == 2) {
    float cop = smoothstep(uU * .20, uU * .19, Y - top);
    if (cop > 0.) {
      float jn = smoothstep(.012, .0, abs(fract(p.x / 1.9) - .5) - .488);
      A = mix(A, vec3(.34, .27, .20) * (.6 + .6 * fb(p * 3.)) * (1. - .7 * jn), cop);
      N = mix(N, vec3(0, 0, 1), cop);
    }
  }
  // words stay readable: the light is held back a little where there is print
  float hush = 0.;
  for (int i = 0; i < 20; i++) {
    vec4 t = uTx[i];
    if (t.z <= t.x) break;
    vec2 d = max(max(t.xy - px, px - t.zw), 0.);
    hush = max(hush, exp(-dot(d, d) / (uU * uU * .30)));
  }
  o0 = vec4(sqrt(A), hush);
  o1 = vec4(N.xy, G, Ro);
}`;
