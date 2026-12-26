/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Silk cord. Every visible bit of cord is one short piece from hole to hole; a real suit has thousands of them.
// A piece knows its two ends, which way is out, how far it stands off, and its colour. The braid itself is worked out in the shader.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';
import { LIGHT } from './light.js';
import { crowd, net } from './many.js';

const VERTEX = /* glsl */ `
attribute vec3 aFrom, aTo, aOut;
attribute vec4 aShape; // stands off, sinks at the start, sinks at the end, width
attribute vec4 aDye; // colour, and a number of its own
attribute vec4 aWhen; // when it is laced, how loose it hangs, how far it is squeezed at the start and at the end
uniform float uLaced, uTime;
uniform vec4 uPull; // where somebody is pulling (x, y), how far, how wide
varying vec3 vP, vN, vT, vB, vU; // vU: across, along in mm, along 0 to 1
varying vec4 vDye;
varying float vEnd;
const float PI = 3.14159265;
// how far the cord stands off the plate at t: up out of one hole, over, and down into the next
float lift(float t, float slack) {
  float d0 = 1. - smoothstep(0., .16, t), d1 = smoothstep(.84, 1., t);
  float m = 2. * t - 1.;
  return aShape.x * (1. - m * m * m * m) + slack * sin(t * PI) - aShape.y * d0 * d0 - aShape.z * d1 * d1;
}
void main() {
  float t = uv.y, a = uv.x * 2. - 1., n0 = aDye.a, w = aShape.w * .5;
  // on its way: the tip runs down to the next hole, then the cord is drawn tight
  float on = clamp(uLaced - aWhen.x, 0., 1.), reach = smoothstep(0., .5, on), tight = smoothstep(.4, 1., on);
  vec3 to = mix(aFrom, aTo, max(reach, .02)) + aOut * (1. - reach) * 7.;
  vec3 path = to - aFrom, dir = normalize(path), side = normalize(cross(dir, aOut)), off = normalize(cross(side, dir));
  // a pulled row comes loose: every cord in it stands off and hangs, most where the hand is
  vec2 mid = (aFrom.xy + aTo.xy) * .5 - uPull.xy;
  float pulled = uPull.z * exp(-mid.x * mid.x / (uPull.w * uPull.w)) * exp(-mid.y * mid.y / 130.);
  float slack = aWhen.y * (1. + .3 * sin(uTime * 1.1 + n0 * 40.)) + (1. - tight) * (1. - tight) * 8. + pulled * (.75 + .5 * fract(n0 * 57.));
  float high = lift(t, slack), wander = sin(t * 5. + n0 * 40.) * .12 * w + sin(t * PI) * min(slack, 9.) * .25 * sin(n0 * 90.);
  // a flat braid with round edges; it narrows a little where it goes through a hole
  float narrow = 1. - aWhen.z * pow(1. - smoothstep(0., .22, t), 1.6) - aWhen.w * pow(smoothstep(.8, 1., t), 1.6), ang = a * 1.45;
  vec3 p = mix(aFrom, to, t) + off * high + side * (wander + sin(ang) / sin(1.45) * w * narrow) + off * (cos(ang) - .1) * w * .52;
  p.y -= slack * sin(t * PI) * smoothstep(1.5, 8., slack) * .8;
  mat3 turn = mat3(modelMatrix);
  vP = (modelMatrix * vec4(p, 1.)).xyz;
  vec3 along = normalize(path * .01 + off * (lift(t + .01, slack) - high));
  vN = normalize(turn * (side * sin(ang) * .9 + normalize(cross(side, along)) * cos(ang)));
  vT = normalize(turn * along);
  vB = normalize(turn * side);
  vDye = aDye;
  vU = vec3(a, t * length(path) + n0 * 30., t);
  vEnd = min(smoothstep(0., .2, t), smoothstep(1., .84, t));
  gl_Position = on > 0. ? projectionMatrix * viewMatrix * vec4(vP, 1.) : vec4(0., 0., 2., 1.);
}`;

const FRAGMENT = /* glsl */ `
${LIGHT}
varying vec3 vP, vN, vT, vB, vU;
varying vec4 vDye;
varying float vEnd;
// one half of the braid. Its strands run in from one edge, cross the middle, and dive; each a little sooner or later than the last.
// Gives how high it is, where on the strand we are, and which strand
vec3 half_(float s) {
  float x = s * vU.x, f = vU.y * 1.02 + x * 3.3 + (s > 0. ? .5 : 0.), id = floor(f), c = fract(f) * 2. - 1.;
  float dive = -.02 + (hash(vec2(id, vDye.a * 71. + s)) - .5) * .30;
  return vec3(sqrt(max(1. - c * c, 0.)) - max(dive - x, 0.) * 2.3, c, id);
}
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec3 A = half_(-1.), B = half_(1.), top = A.x > B.x ? A : B;
  float s = A.x > B.x ? -1. : 1., x = abs(vU.x), id = top.z, c0 = top.y, over = abs(A.x - B.x);
  vec3 n = normalize(vN), t = normalize(vT), b = normalize(vB), v = normalize(cameraPosition - vP);
  float wide = fwidth(vU.y) * 1.02 + fwidth(vU.x) * 3.3, fade = smoothstep(.75, .25, wide);
  float curve = c0 * fade, strand = mix(.8, (.35 + .65 * sqrt(max(1. - c0 * c0, 0.))) * mix(.5, 1., smoothstep(0., .45, over)), fade);
  vec3 lean = normalize(t * .8 + b * s * .88), fibre = normalize(t * .88 - b * s * .8);
  n = normalize(n + lean * curve * .6 - b * s * smoothstep(.12, -.2, s * vU.x) * .5 * fade);
  // single filaments of floss, never quite parallel
  float q = (c0 * .5 + .5) * 9. + id * 17.3, fl = noise(vec3(q, vU.y * .5 - x * .5, vDye.a * 60.)) * .6 + noise(vec3(q * 2.7, vU.y * .8, 4.)) * .4, fine = smoothstep(.6, .12, wide * 10.);
  n = normalize(n + lean * (fl - .5) * .75 * fine);
  fibre = normalize(fibre + lean * (fl - .5) * 1.1 * fine + n * (hash(vec2(id, vDye.a * 91.)) - .5) * .3);
  vec3 l = normalize(uFlame - vP), h = normalize(l + v), e = arrives(vP) * seen(vP, normalize(vN));
  float nl = dot(n, l);
  float shade = mix(.28, 1., sqrt(max(1. - x * x * .97, 0.))) * mix(.35, 1., vEnd) * mix(1., .4 + .6 * strand, fade);
  vec3 dye = vDye.rgb * (.88 + .24 * hash(vec2(vDye.a * 77., 3.))) * mix(1., .55 + .9 * fl, fine);
  vec3 c = dye * e * max((nl + .22) / 1.22, 0.) * shade;
  c += dye * dye * e * .1 * shade; // light that has been through the silk comes out deeper
  float th = dot(fibre, h), sh = sqrt(max(1. - th * th, 0.));
  c += e * (mix(dye, vec3(1.), .3) * pow(sh, 60.) * .5 + mix(dye, vec3(1.), .06) * pow(sh, 10.) * .34) * smoothstep(-.1, .35, nl) * shade * mix(1., .1 + 1.8 * fl, fine);
  // moonlight from the paper screen, and the dark
  c += dye * (vec3(.05, .066, .095) * uScreen * max(dot(n, normalize(vec3(.8, .25, .55))) * .6 + .4, 0.) + vec3(.012, .008, .006)) * shade;
  c += mix(dye, vec3(.6), .2) * pow(1. - max(dot(normalize(vN), v), 0.), 3.) * .05 * (e * .5 + .1) * shade; // fuzz
  gl_FragColor = vec4(c + dye * dawn(normalize(vN), v) * 1.5, 1.);
}`;

const LAYOUT = [
  ['aFrom', 3],
  ['aTo', 3],
  ['aOut', 3],
  ['aShape', 4],
  ['aDye', 4],
  ['aWhen', 4],
];

// far away, and for the shadow: a cord only bends where it comes out of a hole and goes into the next
const SHAPES = {
  plain: net([0, 0.5, 1], [0, 0.13, 0.32, 0.68, 0.87, 1]),
  dark: net([0, 0.5, 1], [0, 0.2, 0.8, 1]),
};

export class Cords {
  // detail: how finely each piece is cut, across and along. Small or distant lacing needs far less
  constructor(flame, { detail = [5, 9], seed = 11 } = {}) {
    this.list = [];
    this.any = rng(seed);
    this.uniforms = {
      ...flame.uniforms,
      uLaced: { value: 1e3 },
      uPull: { value: new T.Vector4(0, 0, 0, 60) },
    };
    this.detail = detail;
  }
  // from, to and out are Vector3; dye is linear red, green, blue
  add(
    from,
    to,
    out,
    {
      off = 1.4,
      sink = [2, 2],
      width = 6.6,
      dye,
      seed = this.any(),
      when = -9,
      loose = 0,
      squeeze = [0.5, 0],
    },
  ) {
    this.list.push([...from, ...to, ...out, off, ...sink, width, ...dye, seed, when, loose, ...squeeze]);
  }
  mesh() {
    const [across, along] = this.detail;
    return crowd(
      { ...SHAPES, usual: new T.PlaneGeometry(1, 1, across, along) },
      LAYOUT,
      this.list,
      new T.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: this.uniforms,
        side: T.DoubleSide,
      }),
    );
  }
}
