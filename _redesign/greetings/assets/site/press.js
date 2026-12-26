/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The printer. A painting goes in; five inks on linen card come out: dots at their own angles, one ink a hair out of
// place, threads that catch the light when the card tilts. All of it is measured in millimetres of card.
import * as T from './kit/three.min.js';
import { air } from './paint.js';

const PAPER = [0.992, 0.957, 0.882],
  // what each ink lets through: butter, coral, teal, and navy instead of black
  INKS = [
    [0.985, 0.85, 0.42],
    [0.93, 0.4, 0.33],
    [0.1, 0.54, 0.57],
    [0.11, 0.16, 0.31],
  ];
// how much of the first three makes a colour: the sums of a printer, done once
const unmix = () => {
  const l = INKS.slice(0, 3).map((k) => k.map((v) => -Math.log(v)));
  return new T.Matrix3()
    .set(l[0][0], l[1][0], l[2][0], l[0][1], l[1][1], l[2][1], l[0][2], l[1][2], l[2][2])
    .invert();
};
const v3 = (a) => `vec3(${a.map((x) => x.toFixed(4)).join(',')})`;

export const PRINT = /* glsl */ `
uniform sampler2D tBrush;
uniform mat3 uSep;
uniform float uPx, uDots, uSlip, uWorn;
uniform vec2 uTilt;
const vec3 PAPER = ${v3(PAPER)};
vec3 amounts(vec3 c) { return clamp(uSep * -log(clamp(c / PAPER, .015, 1.)), 0., 1.15); }
float screen(vec2 mm, float turn, float a) {
  float cell = .36, px = cell * uPx, s = sin(turn), k = cos(turn);
  vec2 q = mat2(k, -s, s, k) * mm / cell * 6.28318;
  float spot = (cos(q.x) + cos(q.y)) * .25 + .5, w = clamp(1.6 / px, .05, .6);
  float on = smoothstep(spot - w, spot + w, a * (1. + 2. * w) - w);
  return mix(a, on, uDots * smoothstep(2.6, 7., px));
}
// art: the painting here; slipped: the painting where the coral plate thinks it is
vec3 printed(vec3 art, vec3 slipped, vec2 mm) {
  vec3 n = texture2D(tBrush, mm * .031).rgb - .5, g = texture2D(tBrush, mm * vec2(.21, .27)).rgb - .5;
  vec3 a = amounts(art), m = amounts(slipped);
  vec3 q = vec3(a.x, m.y, a.z);
  float dark = min(q.x, min(q.y, q.z)), k = smoothstep(.28, 1., dark) * .92;
  q -= k * .8 * dark;
  q *= 1. + n.g * .1 + g.g * .12;
  // ink that did not take, down in the weave
  float miss = smoothstep(.17, .33, g.r) * .22;
  q *= 1. - miss * smoothstep(.5, 1., max(q.x, max(q.y, q.z)));
  vec3 c = PAPER * (1. + n.g * .03);
  c *= mix(vec3(1.), ${v3(INKS[0])}, screen(mm, 0., q.x));
  c *= mix(vec3(1.), ${v3(INKS[1])}, screen(mm, 1.309, q.y));
  c *= mix(vec3(1.), ${v3(INKS[2])}, screen(mm, .2618, q.z));
  c *= mix(vec3(1.), ${v3(INKS[3])}, screen(mm, .7854, k));
  return c;
}
// the linen pressed into the card, with the light on it
float linen(vec2 mm) {
  float f = 6.28318 / .44, wob = (texture2D(tBrush, mm * .05).g - .5) * 1.5;
  float see = smoothstep(2.2, 4.5, .44 * uPx);
  vec2 d = vec2(cos(mm.x * f + wob), cos(mm.y * f - wob));
  d *= .62 + .38 * vec2(sin(mm.y * f * .5), sin(mm.x * f * .5));
  return dot(d, normalize(vec2(-.6, .8) + uTilt * 1.4)) * .022 * see;
}
`;
export const plates = () => ({
  ...air,
  uSep: { value: unmix() },
  uPx: { value: 9 },
  uDots: { value: 0.75 },
  uSlip: { value: 0.12 },
  uWorn: { value: 0 },
  uTilt: { value: new T.Vector2() },
});

// The whole window: what is on the card gets printed, what is round it (alpha 0) stays as real as it was.
export function press() {
  const uniforms = {
    ...plates(),
    tArt: { value: null },
    uRes: { value: new T.Vector2() },
    uMm: { value: new T.Matrix3() }, // from the window to millimetres of card
    uScope: { value: 0 }, // 1 with an eye at the telescope
    uRim: { value: 0 }, // the bare edge of a card that fills the window, in dots of the screen
  };
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `${PRINT}
        uniform sampler2D tArt; uniform vec2 uRes; uniform mat3 uMm; uniform float uRim, uScope; varying vec2 vUv;
        void main() {
          vec3 h = uMm * vec3(vUv * 2. - 1., 1.); vec2 mm = h.xy / h.z;
          vec3 w = texture2D(tBrush, mm * .045).rgb - .5;
          float near = min(uPx, 14.);
          vec2 e = w.rb * .16 * near / uRes; // a hand cut these edges
          // two round holes, one for each eye
          vec2 g = (vUv - .5) * uRes / min(uRes.x, uRes.y); float apart = clamp((uRes.x / uRes.y - 1.) * .42, 0., .27);
          vec2 eye = vec2(abs(g.x) - apart, g.y); float hole = mix(1.6, .455, uScope), out_ = length(eye) - hole;
          vec2 bow = uScope > 0. ? g * dot(g, g) * .012 * uScope : vec2(0.);
          vec4 art = texture2D(tArt, vUv + e + bow);
          vec3 off = texture2D(tArt, vUv + e + bow * 1.35 + vec2(uSlip, -uSlip * .6) * near / uRes).rgb;
          vec2 p = vUv * 2. - 1.;
          vec2 q = abs(vUv - .5) * uRes - uRes * .5 + uRim * 2.2;
          float rim = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRim * 1.2 + w.g * uRim * .16;
          if (uRim > 0.) { float r = smoothstep(-.7, .7, rim); art.rgb = mix(art.rgb, PAPER, r); off = mix(off, PAPER, smoothstep(-.7, .7, rim + .1 * near)); }
          if (uScope > 0.) { float s = 1.5 / min(uRes.x, uRes.y), k = smoothstep(-.06, .0, out_);
            art.rgb *= 1. - k * .42; off *= 1. - k * .42;
            // the inside of the barrel: navy enamel, turned in rings, a brass lip where the glass sits
            float dark = smoothstep(-s, s, out_ + w.g * .006), ring = pow(abs(sin(out_ * 46.)), 24.) * exp(-out_ * 5.), lit = .5 + .5 * dot(normalize(eye * vec2(sign(g.x), 1.)), vec2(-.6, .8));
            vec3 tube = mix(vec3(.17, .23, .42), vec3(.10, .13, .27), smoothstep(0., .5, out_)) * (.82 + .3 * lit) + vec3(.10, .13, .2) * ring * lit;
            tube = mix(tube, mix(vec3(.62, .38, .25), vec3(1., .86, .58), lit * lit), smoothstep(.017, .013, abs(out_ - .013)));
            art = mix(art, vec4(tube, 0.), dark); }
          vec3 c = art.rgb;
          if (art.a > .004) {
            vec3 k = printed(art.rgb, off, mm);
            k *= 1. + linen(mm);
            k += vec3(1., .95, .82) * .055 * smoothstep(1.4, 0., length(p - vec2(-.5, .7) - uTilt * 3.));
            c = mix(c, k, art.a);
          }
          if (art.a < .996) c = mix(c * (1. + (texture2D(tBrush, gl_FragCoord.xy / 256.).b - .5) * .05), c, art.a);
          gl_FragColor = vec4(c, 1.);
        }`,
    }),
  );
  quad.frustumCulled = false;
  const scene = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(quad);
  return { uniforms, scene, eye };
}
