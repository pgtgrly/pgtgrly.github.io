/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From the exposed film to the screen: light that spread in the film, the print's colours, grain, a little dirt.
import * as T from '../kit/three.min.js';
import { pass, target } from './skin.js';

const DOWN = `uniform sampler2D a; uniform vec2 px; uniform float cut;
void main() { vec3 c = vec3(0.); float w = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec3 s = texture(a, vUv + vec2(i, j) * px * 1.1).rgb; float k = (2. - abs(float(i))) * (2. - abs(float(j))); s *= mix(1., smoothstep(cut * .6, cut * 1.6, max(s.r, max(s.g, s.b))), step(.001, cut)); c += s * k; w += k; } o = vec4(c / w, 1.); }`;
const UP = `uniform sampler2D a, b; uniform vec2 px; uniform float k;
void main() { vec3 c = vec3(0.); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += texture(a, vUv + vec2(i, j) * px).rgb * (2. - abs(float(i))) * (2. - abs(float(j))) / 16.; o = vec4(texture(b, vUv).rgb + c * k, 1.); }`;
const PRINT = `uniform sampler2D a, b; uniform vec2 px, weave; uniform float frame, power, aspect; uniform vec3 speck[3]; uniform vec4 hair;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
vec3 curve(vec3 x) { x = max(x, 0.); return (x * (2.45 * x + .06)) / (x * (2.36 * x + .62) + .145); }
void main() {
  vec2 q = vUv + weave * px, d = q - .5; vec3 c = texture(a, q).rgb, l = texture(b, q).rgb;
  c += l * vec3(.075, .05, .034);                                         // light that went through the film and came back, redder
  float v = dot(d * vec2(aspect, 1.) / max(aspect, 1.), d * vec2(aspect, 1.) / max(aspect, 1.)); c *= power * (1. - .85 * v);
  float y = dot(c, vec3(.25, .62, .13)); c = mix(vec3(y), c, 1.08); float top = max(c.r, max(c.g, c.b)) + 1e-4; vec3 a1 = curve(c), a2 = c * (curve(vec3(top)).r / top); c = mix(a1, a2, .55);
  c = mix(c, c * vec3(1.04, 1., .93), .6) + vec3(.012, .009, .012) * (1. - c);                     // warm lights, blacks that are not quite black
  float g = (n(gl_FragCoord.xy * .75 + frame * 17.3) + n(gl_FragCoord.xy * 1.3 - frame * 9.1) - 1.); y = dot(c, vec3(.3, .6, .1)); c += g * .019 * (.35 + 1.3 * y * (1. - y) * 2.);
  vec2 r = vec2((vUv.x - .5) * aspect, vUv.y - .5);
  for (int i = 0; i < 3; i++) { float s = abs(speck[i].z); if (s == 0.) continue; vec2 e = r - speck[i].xy; float a = atan(e.y, e.x), k = smoothstep(1.25, .5, length(e) / (s * (.7 + .3 * sin(a * 3. + speck[i].x * 90.)))); c = mix(c, speck[i].z > 0. ? vec3(.93, .86, .72) : vec3(.05, .035, .03), k * .62); }
  if (hair.z > 0.) { float t = (r.y + .5) / hair.w, x = hair.x + hair.y * (t * t * .8 + .22 * sin(t * 5.)); c *= 1. - hair.z * step(t, 1.) * smoothstep(.0019, .0006, abs(r.x - x) / (1. + abs(hair.y) * 5.)); }
  o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;

export class Develop {
  constructor(gl) {
    this.gl = gl;
    this.down = pass(DOWN, { a: { value: null }, px: { value: new T.Vector2() }, cut: { value: 0 } });
    this.up = pass(UP, {
      a: { value: null },
      b: { value: null },
      px: { value: new T.Vector2() },
      k: { value: 0.9 },
    });
    this.print = pass(PRINT, {
      a: { value: null },
      b: { value: null },
      px: { value: new T.Vector2() },
      weave: { value: new T.Vector2() },
      frame: { value: 1 },
      power: { value: 1 },
      aspect: { value: 1 },
      speck: { value: [0, 1, 2].map(() => new T.Vector3()) },
      hair: { value: new T.Vector4() },
    });
  }
  // what a print picks up: now and then a speck, for one pose, and once in a while a hair that stays in the gate for a few seconds
  dirt(beat) {
    const { speck, hair } = this.print.u,
      r = (k) => (((Math.sin(beat * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1,
      aspect = this.w / this.h;
    speck.value.forEach((s, i) =>
      s.set(
        (r(i) - 0.5) * aspect,
        r(i + 4) - 0.5,
        r(i + 8) < 0.13 ? (0.0012 + 0.0026 * r(i + 12) ** 2) * (r(i + 16) < 0.6 ? 1 : -1) : 0,
      ),
    );
    const turn = Math.floor(beat / 400),
      stay = beat % 400,
      q = (k) => (((Math.sin(turn * 91.7 + k * 37.1) * 9973.1) % 1) + 1) % 1;
    if (turn && stay < 46)
      hair.value.set(
        (0.12 + 0.3 * q(1)) * aspect * (q(2) < 0.5 ? -1 : 1) + 0.0008 * r(20),
        0.05 * (q(3) - 0.5) + 0.03,
        0.55,
        0.06 + 0.05 * q(4) + 0.002 * r(21),
      );
    else hair.value.z = 0;
  }
  resize(w, h) {
    this.w = w;
    this.h = h;
    for (const t of this.small ?? []) t.dispose();
    for (const t of this.back ?? []) t.dispose();
    this.small = Array.from({ length: 6 }, (_, i) =>
      target(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))),
    );
    this.back = this.small.slice(0, -1).map((t) => target(t.width, t.height));
  }
  show(tex, to = null) {
    const { gl, small, back, down, up, print } = this;
    let from = tex,
      w = this.w,
      h = this.h;
    small.forEach((t, i) => {
      down.u.a.value = from;
      down.u.px.value.set(1 / w, 1 / h);
      down.u.cut.value = i ? 0 : 1.3;
      down.run(gl, t);
      from = t.texture;
      w = t.width;
      h = t.height;
    });
    for (let i = back.length - 1; i >= 0; i--) {
      up.u.a.value = from;
      up.u.b.value = small[i].texture;
      up.u.px.value.set(1 / small[i + 1].width, 1 / small[i + 1].height);
      up.run(gl, back[i]);
      from = back[i].texture;
    }
    print.u.a.value = tex;
    print.u.b.value = from;
    print.u.px.value.set(1 / this.w, 1 / this.h);
    print.u.aspect.value = this.w / this.h;
    print.run(gl, to);
  }
}
