/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands around the armour: a long wall of old boards with posts in it, the paper screen at the end, and the flame itself.
import * as T from '../kit/three.min.js';
import { whole } from '../kit/detail.js';
import { at, ball, can, turn } from '../kit/geo.js';
import { LIGHT, OWN } from './light.js';
import { ironed, lacquered, matter } from './matter.js';

const BOARD = { wide: 232, long: 2150 }; // in mm

const flat =
  'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';

// boards of cedar, dressed with an adze and blackened by smoke
export function wall(flame, z, from, to, high = 2600) {
  const m = new T.Mesh(
    new T.PlaneGeometry(to - from, high),
    new T.ShaderMaterial({
      uniforms: flame.uniforms,
      vertexShader: flat,
      fragmentShader: /* glsl */ `
${LIGHT}
#define WIDE ${BOARD.wide.toFixed(1)}
#define LONG ${BOARD.long.toFixed(1)}
varying vec3 vP;
struct Wood { float high, dark, gap, iron; };
Wood wood(vec2 p) {
  float y = (p.y + 46.) / WIDE, board = floor(y), k = fract(y) * WIDE;
  // every board has an end. Each is a piece of its own, and no two joints stand above each other
  float far = p.x / LONG + hash(vec2(board, 3.)) + board * .38, piece = floor(far), x = fract(far) * LONG, own = board * 17. + piece * 5.3;
  p.x = x + 900. * hash(vec2(own, 1.));
  // the grain bends round a knot
  vec2 d = vec2(x - (.18 + .64 * hash(vec2(own, 5.))) * LONG, k - (.25 + .5 * hash(vec2(own, 7.))) * WIDE);
  float r = length(d * vec2(.55, 1.)), knot = exp(-r * r / 420.), bend = d.y / (abs(d.y) + 3.) * 24. * exp(-r / 46.);
  float along = k - bend * (1. - knot) + 26. * (noise(vec3(p.x * .0021, k * .006, own)) - .5);
  float ring = along * .052 + 2.6 * noise(vec3(p.x * .0011, along * .021, own)) + .5 * noise(vec3(p.x * .006, along * .05, own)), f = fract(ring), late = smoothstep(.35, .92, f) * smoothstep(1., .94, f) * (.35 + .65 * hash(vec2(floor(ring), own)));
  float fibre = noise(vec3(p.x * .02, k * 1.1, own));
  // the adze leaves shallow scoops, one stroke after another
  float across = k / 61. + .6 * noise(vec3(p.x * .004, own, 2.)), row = floor(across), stroke = p.x / 96. + hash(vec2(row, own)) * 5. + .8 * noise(vec3(p.x * .01, row, own)), s = fract(stroke) * 2. - 1., o = fract(across) * 2. - 1.;
  float scoop = 1. - (1. - s * s) * (1. - o * o) * (.45 + .55 * hash(vec2(floor(stroke), row + own * 9.)));
  // two forged nails at each end, and the rust they have wept
  float end = min(x, LONG - x), under = (k > WIDE * .5 ? WIDE * .77 : WIDE * .23) - k, nail = length(vec2(end - 34., under)), rust = smoothstep(6., 0., abs(end - 34.)) * smoothstep(52., 0., under) * step(0., under);
  Wood w;
  w.iron = smoothstep(6.4, 5.4, nail);
  w.gap = smoothstep(0., 3.4, k) * smoothstep(WIDE, WIDE - 3.4, k) * smoothstep(0., 2.6, end) * mix(smoothstep(6., 8.5, nail), 1., w.iron);
  w.high = mix(late * .3 + fibre * .12 + scoop * 1.5 + knot * 1.4 * (.5 + .5 * sin(r * .9)), 1.6 - nail * nail * .05, w.iron) - (1. - w.gap) * 5.;
  w.dark = mix(.36 + .5 * late + .26 * fibre + .22 * (hash(vec2(own, 11.)) - .5) + .35 * rust, .95, knot * .8);
  return w;
}
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec2 p = vP.xy, e = vec2(max(.7, fwidth(vP.x) * .7), 0.);
  Wood w = wood(p), a = wood(p + e.xy), b = wood(p + e.yx);
  vec3 n = normalize(vec3((w.high - a.high) / e.x, (w.high - b.high) / e.x, 1.)), v = normalize(cameraPosition - vP), l = normalize(uFlame - vP);
  float smoke = fbm(vec3(p * .0045, 4.));
  vec3 base = mix(vec3(.105, .057, .031), vec3(.026, .0135, .0085), w.dark) * mix(.65, 1.2, smoke) * mix(.08, 1., w.gap);
  base = mix(base, vec3(.016, .012, .010), w.iron);
  vec3 light = arrives(vP) * seen(vP, vec3(0., 0., 1.));
  vec3 c = base * light * max(dot(n, l), 0.) + light * glint(vP, n, v, mix(.48 + .2 * w.dark, .42, w.iron)) * mix(.035, .2, w.iron) * w.gap + base * vec3(.028, .034, .05) * uScreen;
  gl_FragColor = vec4(c, 1.);
}`,
    }),
  );
  m.position.set((from + to) / 2, 0, z);
  return m;
}

// the paper screen: a lattice of thin wood with paper behind it, and whatever daylight there is behind that.
// uShade is a picture of a shadow that goes by on the other side: x and y of its middle, its height, and which way it faces
export function screen(flame, { wide, high, shade }) {
  const uniforms = {
    ...flame.uniforms,
    uSize: { value: new T.Vector2(wide, high) },
    tShade: { value: shade },
    uShade: { value: new T.Vector4(0, 0, 1, 1) },
  };
  const m = new T.Mesh(
    new T.PlaneGeometry(wide, high),
    new T.ShaderMaterial({
      uniforms,
      vertexShader:
        'varying vec3 vP;varying vec2 vS;uniform vec2 uSize;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vS=position.xy;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: /* glsl */ `
${LIGHT}
varying vec3 vP;
varying vec2 vS;
uniform vec2 uSize;
uniform vec4 uShade;
uniform sampler2D tShade;
float bars(float x, float every, float half_) { float d = abs(fract(x / every + .5) - .5) * every, w = fwidth(x); return 1. - smoothstep(half_ - w * .5, half_ + w * .5, d); }
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  float rails = max(bars(vS.x, 156., 4.4), bars(vS.y - 20., 208., 4.4)), frame = max(bars(vS.x + 312., 624., 17.), step(uSize.y * .5 - 34., abs(vS.y)));
  float wood = max(rails, frame);
  // paper: long fibres, a cloudy thickness, and one square that has been mended
  float fibre = noise(vec3(vS * vec2(.16, .02), 1.)) * .5 + noise(vec3(vS.yx * vec2(.11, .017), 5.)) * .5, cloud = fbm(vec3(vS * .006, 2.)), square_ = hash(floor(vec2(vS.x / 156., (vS.y - 20.) / 208.)) + 3.);
  float paper = .82 + .16 * fibre + .2 * (cloud - .45) - .1 * step(.93, square_);
  // a bamboo moves outside
  float leaf = 0.;
  for (int i = 0; i < 9; i++) {
    float k = float(i), a = -.5 - 1.1 * hash(vec2(k, 1.)) + .05 * sin(uTime * .6 + k * 1.7);
    vec2 at_ = vec2(uSize.x * (.18 + .3 * hash(vec2(k, 2.))) + 9. * sin(uTime * .5 + k), uSize.y * (.42 - .34 * hash(vec2(k, 3.)))), q = vS - at_;
    q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
    float along = clamp(q.x / 190., 0., 1.), w = 17. * sin(PI * pow(along, .7));
    leaf = max(leaf, smoothstep(9., -9., abs(q.y) - w) * step(0., q.x) * step(q.x, 190.));
  }
  vec2 s = (vS - uShade.xy) / uShade.z * vec2(uShade.w, 1.) + vec2(.5, .5);
  float gone = 0.;
  if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1.) gone = texture2D(tShade, s).a;
  vec3 sky = mix(vec3(1., .80, .60), vec3(.52, .66, .98), smoothstep(-.42, .4, vS.y / uSize.y)) * paper;
  sky *= uDawn * 1.15 * (1. - .42 * leaf) * (1. - .62 * gone) * (.55 + .45 * smoothstep(.56, .1, abs(vS.x / uSize.x)));
  vec3 e = arrives(vP) * seen(vP, vec3(0., 0., 1.)) * max(normalize(uFlame - vP).z, 0.);
  vec3 c = mix(sky + vec3(.42, .36, .27) * e * paper * .5 + vec3(.010, .013, .02), vec3(.05, .026, .014) * e + vec3(.02, .013, .009) * uDawn, wood);
  gl_FragColor = vec4(c, 1.);
}`,
    }),
  );
  m.uniforms = uniforms;
  return m;
}

// the flame, drawn as light: blue at the wick, hollow in the middle, brightest above
function fire(flame, size = 30) {
  const m = new T.Mesh(
    new T.PlaneGeometry(size * 5, size * 5),
    new T.ShaderMaterial({
      uniforms: flame.uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 vU;uniform vec3 uFlame;void main(){vU=(uv-.5)*5.;vec4 p=viewMatrix*vec4(uFlame,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}`,
      fragmentShader: /* glsl */ `
varying vec2 vU;
uniform float uTime, uShadowPass;
void main() {
  if (uShadowPass > .5) discard;
  vec2 p = vU;
  float h = p.y + .42;
  p.x += .05 * sin(uTime * 5. + h * 4.) * h * h;
  float w = .2 * pow(max(h, 0.) * 2.6, .5) * pow(max(1.05 - h, 0.), .8) + .0001, d = abs(p.x) / w;
  float body = smoothstep(1., .55, d) * step(0., h) * smoothstep(1.05, .7, h);
  vec3 c = body * mix(vec3(7., 4., 1.5), vec3(16., 9.5, 3.8), smoothstep(.15, .5, h) * smoothstep(1.1, .3, d));
  c += vec3(.12, .3, 1.) * smoothstep(1., .5, d) * smoothstep(.25, 0., h) * step(0., h);
  c += vec3(1., .5, .18) * .10 * exp(-dot(vU, vU) * 1.6) * smoothstep(2.5, 1.2, length(vU));
  gl_FragColor = vec4(c, 1.);
}`,
    }),
  );
  m.frustumCulled = false;
  return m;
}

// the flame's own candle, on a little iron dish to catch the wax. It stands in its own light, so it casts nothing
export function candle(flame) {
  const group = new T.Group(),
    dish = [
      [0, -61],
      [30, -60],
      [36, -54],
      [34, -53],
      [28, -57],
      [0, -58],
    ];
  const body = new T.Mesh(
    whole([
      lacquered(
        at(
          turn(
            [
              [0, -10],
              [7.5, -10.6],
              [8.4, -13],
              [7, -34],
              [7.6, -56],
              [0, -57],
            ],
            24,
          ),
        ),
        '#efe0bd',
        0.4,
      ),
      ironed(at(can(0.8, 0.8, 9, 8), 0, -9, 0), '#14100e'),
      ironed(at(turn(dish, 30))),
      ironed(at(can(3.4, 4.2, 20, 12), 0, -68, 0)),
      ironed(at(ball(6, 14, 10), 0, -80, 0)),
    ]),
    matter(flame),
  );
  group.wick = fire(flame, 24);
  group.add(group.wick, body);
  group.traverse((m) => m.layers.set(OWN));
  return group;
}
