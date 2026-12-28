/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands and falls inside a globe, drawn where water and glass make it appear.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';
import { bake } from './bake.js';
import { APPEAR } from './optics.js';

// shared by everything in the room that is lit by hand
export const light = {
  uLampAt: { value: new T.Vector4(-7, 5, 6, 0.012) },
  uLampC: { value: new T.Vector3(26, 16, 8) },
  uWindowC: { value: new T.Vector3(1.1, 1.7, 2.9) },
  uNight: { value: 0 },
  uTime: { value: 0 },
};

const seen = `uniform vec3 uC, uEye; uniform float uR; ${APPEAR}`;
const solid = {
  vertexShader: `attribute vec4 ink, stuff; varying vec3 vN, vW, vInk; varying vec4 vStuff; varying float vGlow; ${seen}
void main(){ vec3 w = (modelMatrix * vec4(position, 1.)).xyz; vW = w; vN = mat3(modelMatrix) * normal.xyz; vInk = ink.rgb * ink.rgb; vGlow = ink.a * 4.; vStuff = stuff; gl_Position = projectionMatrix * viewMatrix * vec4(appear(w, uC, uR, uEye), 1.); }`,
  fragmentShader: `varying vec3 vN, vW, vInk; varying vec4 vStuff; varying float vGlow; uniform vec3 uC, uEye, uLampC, uWindowC, uUnder; uniform vec4 uLampAt; uniform float uR, uSnow, uLit; uniform vec3 uFlake; uniform sampler2D uShade; uniform mat4 uShadeM; uniform float uShadeOn;
float lit(vec3 q, vec3 n){
  if (uShadeOn < .5) return 1.; vec3 s = (uShadeM * vec4(q + n * .022, 1.)).xyz * .5 + .5; if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) return 1.;
  float a = 0., w = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .0058)))) * 6.28; for (int i = 0; i < 9; i++) { float r = sqrt((float(i) + .5) / 9.) * .014, t = float(i) * 2.4 + w; a += step(s.z - .004, texture2D(uShade, s.xy + vec2(cos(t), sin(t)) * r).r); } return a / 9.;
}
void main(){
  vec3 n = normalize(vN), v = normalize(uEye - vW), up = vec3(0., 1., 0.); if (!gl_FrontFacing) n = -n; vec3 q = (vW - uC) / uR;
  float rough = vStuff.r, metal = vStuff.g, open = vStuff.a; vec3 c = vInk;
  float cover = uSnow * vStuff.b * smoothstep(.95 - uSnow * .75, 1.05 - uSnow * .5, n.y + (open - .8) * .6); c = mix(c, uFlake, cover); rough = mix(rough, .85, cover); metal *= 1. - cover;
  vec3 to = uLampAt.xyz - vW; float far = dot(to, to); vec3 l = normalize(to); vec3 lamp = uLampC * (5.2 / (far * .06 + 3.)) * .24;
  vec3 win = normalize(vec3(.8, .45, .5));
  // the ball gathers the lamp: brighter in the middle, a hot spot on the side away from it
  float gather = .75 + .9 * exp(-5. * dot(q + l * .45, q + l * .45));
  float sun = lit(q, n), wrap = max(0., (dot(n, l) + .1) / 1.1) * sun;
  vec3 d = lamp * wrap * gather * mix(1., open, .6) + uWindowC * .34 * max(0., dot(n, win) * .6 + .4) * open + (vec3(.10, .085, .08) + uLampC * .006) * open * (.6 + .4 * n.y);
  d += uUnder * uLit * open * (.35 + .65 * max(0., .4 - n.y)) * exp(-2.2 * max(0., q.y + .46));
  vec3 h = normalize(l + v); float gloss = mix(260., 6., sqrt(rough)); vec3 f = mix(vec3(.04), c, metal); float fr = pow(1. - max(0., dot(n, v)), 5.);
  vec3 s = sun * lamp * f * pow(max(0., dot(n, h)), gloss) * (gloss * .06 + .5) + uWindowC * (f + fr * .3) * pow(max(0., dot(n, normalize(win + v))), gloss) * (gloss * .03 + .3) + (f + (1. - rough) * fr * .5) * vec3(.10, .09, .10) * open * (metal * 3. + 1.);
  gl_FragColor = vec4(c * (1. - metal) * d + s + vInk * vGlow * (1. - cover * .8), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
};

// the kinds of thing that can fall. Each is a small card turned to you, with an outline worked out from u, -1 to 1 both ways.
export const KINDS = [
  'snow',
  'spark',
  'square',
  'petal',
  'ant',
  'bubble',
  'coin',
  'scrap',
  'star',
  'drop',
  'ring',
];
const flakes = {
  vertexShader: `attribute vec4 way, luck; varying vec2 vU; varying float vLuck, vDim; ${seen}
uniform vec4 uTwist; uniform vec3 uFall; uniform float uTime, uKind;
// way: where it lies when all is still, and how high it is thrown; luck: four numbers of its own
void main(){
  float t = uTwist.x, force = uTwist.y; vec3 p = way.xyz;
  float r = length(p.xz), a = atan(p.z, p.x); float high = way.y + (way.w - way.y) * smoothstep(0., .45 + luck.x * .3, t) * force;
  float down = uFall.x * (.6 + .8 * luck.y); float y = high - down * max(0., t - .3 - luck.z * .5); float still = step(y, way.y);
  if (uFall.y > .5) { float span = 1.35; y = way.y + mod(luck.x * span + uTime * down * -.6, span); still = 0.; force = 1.; if (y * y + r * r > .84) y = -3.; }
  else if (uFall.z > .5) { float span = way.w - way.y + .1; y = way.w - mod(luck.x * span + uTime * down * .5, span); still = 0.; }
  y = max(y, way.y); float air = 1. - still;
  a += uTwist.z * (.6 + .5 * r) * (.75 + .5 * luck.w); r = mix(r, min(.86, r * .7 + .3 * luck.w + .1), air * force * smoothstep(0., .6, t));
  float w = uTime * (1. + luck.w) + luck.x * 40.; p = vec3(cos(a) * r, y, sin(a) * r) + air * .03 * vec3(sin(w), 0., cos(w * .83));
  float l = length(p); if (l > .95) p *= .95 / l;
  vec3 c = (modelMatrix * vec4(p, 1.)).xyz; vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float turn = luck.z * 6.3 + (uKind > 0. ? air * w * .7 : 0.), size = uTwist.w * (.65 + .7 * luck.w) * uR; vec2 q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy; if (uKind > 1.5) q.x *= .35 + .65 * abs(cos(w * 1.3 * air + luck.y * 3.));
  vU = position.xy; vLuck = luck.y; vDim = .55 + .45 * luck.x; gl_Position = projectionMatrix * viewMatrix * vec4(appear(c + (right * q.x + up * q.y) * size, uC, uR, uEye), 1.);
}`,
  fragmentShader: `varying vec2 vU; varying float vLuck, vDim; uniform vec3 uInkA, uInkB, uInkC, uLampC, uWindowC; uniform float uKind, uShine;
float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
void main(){
  float r = length(vU), a = 0.; vec2 u = vU; vec3 c = vLuck < .34 ? uInkA : vLuck < .67 ? uInkB : uInkC; float lit = 1.;
  if (uKind < .5) a = smoothstep(1., .35, r);
  else if (uKind < 1.5) a = exp(-r * r * 5.) * step(r, 1.);
  else if (uKind < 2.5) a = step(max(abs(u.x), abs(u.y)), .72);
  else if (uKind < 3.5) { a = step(r + .35 * abs(u.x) * (1. - u.y), .82); lit = .8 + .3 * u.y; }
  else if (uKind < 4.5) { float d = min(min(length(u * vec2(1., 1.) - vec2(0., .62)) - .26, length(u) - .2), length((u + vec2(0., .55)) * vec2(1.2, .9)) - .34); for (int i = -1; i < 2; i++) { vec2 w = vec2(abs(u.x), u.y); d = min(d, seg(w, vec2(0., float(i) * .12), vec2(.8, float(i) * .5)) - .05); } a = step(d, 0.); }
  else if (uKind < 5.5) { a = smoothstep(1., .9, r) * (.18 + .8 * smoothstep(.6, .95, r)) + smoothstep(.25, .1, length(u - vec2(-.35, .4))); }
  else if (uKind < 6.5) { a = step(r, .9); lit = r > .7 ? 1.3 : .85; }
  else if (uKind < 7.5) { a = step(abs(u.x + .2 * u.y), .7) * step(abs(u.y), .5); lit = .9 + .3 * u.x; }
  else if (uKind < 8.5) { vec2 w = abs(u); a = step(w.x * w.y * 9. + r * .35, .35); }
  else if (uKind < 9.5) a = step(length(vec2(u.x * (1.6 + u.y), u.y)), .8);
  else a = step(abs(r - .7), .16);
  if (a < .04) discard; vec3 l = uLampC * .075 + uWindowC * .16 + .1; gl_FragColor = vec4(c * mix(l * lit * vDim, vec3(1.), uShine), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
};

const hex = (v) => new T.Vector3(...new T.Color(v).toArray());

export class Mini {
  // tiny: the finished box of parts. weather: { kind, ink: [colours], n, size, fall, rise, always, shine }
  constructor(tiny, weather = {}, seed = 1) {
    const { shape, top } = bake(tiny);
    const w = { kind: 'snow', ink: ['#ffffff'], n: 170, size: 0.02, fall: 0.2, shine: 0, ...weather };
    this.weather = w;
    const place = (this.place = {
      uC: { value: new T.Vector3() },
      uR: { value: 1 },
      uEye: { value: new T.Vector3(0, 0, 9) },
    });
    const ink = [0, 1, 2].map((i) => hex(w.ink[i % w.ink.length]));
    this.u = {
      ...light,
      ...place,
      uSnow: { value: w.cover ?? 0 },
      uLit: { value: 0 },
      uUnder: { value: new T.Vector3(2.6, 1.3, 0.5) },
      uFlake: { value: ink[0] },
      uShade: { value: null },
      uShadeM: { value: new T.Matrix4() },
      uShadeOn: { value: 0 },
    };
    this.solid = new T.Mesh(shape, new T.ShaderMaterial({ ...solid, uniforms: this.u }));
    this.group = new T.Group();
    this.group.add(this.solid);
    if (w.n) this.group.add((this.flakes = this.fall(w, top, ink, place, seed)));
    // Each vertex is bent within the globe. Give the flakes the same
    // conservative sphere as the carving, so the camera can omit whole
    // globes beyond the frame, including in the room inside the last one.
    if (this.flakes) this.flakes.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 1.04);
    this.twist = [99, 1, 0]; // seconds since it was shaken, how hard, how far the water has turned
  }

  fall(w, top, ink, place, seed) {
    const roll = rng(seed * 7 + 3);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const [way, luck] = [new Float32Array(w.n * 4), new Float32Array(w.n * 4)];
    for (let k = 0; k < w.n; k++) {
      const [a, r] = [roll() * 6.283, Math.sqrt(roll()) * 0.8];
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const y = Math.min(top(x, z) + 0.012, Math.sqrt(0.88 - r * r));
      way.set([x, y, z, Math.max(y + 0.1, Math.sqrt(0.8 - r * r) * (0.25 + 0.75 * roll()))], k * 4);
      luck.set([roll(), roll(), roll(), roll()], k * 4);
    }
    g.setAttribute('way', new T.InstancedBufferAttribute(way, 4));
    g.setAttribute('luck', new T.InstancedBufferAttribute(luck, 4));
    g.instanceCount = w.n;
    const kind = KINDS.indexOf(w.kind);
    const bright = w.kind === 'spark';
    const mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({
        ...flakes,
        uniforms: {
          ...light,
          ...place,
          uTwist: { value: (this.flakeTwist = new T.Vector4(99, 1, 0, w.size)) },
          uFall: { value: new T.Vector3(w.fall, w.rise ? 1 : 0, w.always ? 1 : 0) },
          uKind: { value: kind },
          uShine: { value: bright ? 1 : w.shine },
          uInkA: { value: ink[0] },
          uInkB: { value: ink[1] },
          uInkC: { value: ink[2] },
        },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: bright ? T.AdditiveBlending : T.NormalBlending,
      }),
    );
    mesh.renderOrder = 2;
    return mesh;
  }

  // stand in a ball at c with radius r, looked at from eye
  stand(c, r, eye) {
    this.place.uC.value.copy(c);
    this.place.uR.value = r;
    this.place.uEye.value.copy(eye);
    this.group.position.copy(c);
    this.group.scale.setScalar(r);
  }
  shake(force = 1) {
    this.twist[0] = 0;
    this.twist[1] = force;
  }
  tick(dt, spin = 0) {
    const w = this.twist;
    w[0] += dt;
    w[2] += (spin + 1.1 * w[1] * Math.exp(-w[0] * 0.7)) * dt;
    this.flakeTwist?.set(w[0], w[1], w[2], this.weather.size);
    const lies = w[0] < 1 ? 0 : Math.min(1, (w[0] - 1) / 7);
    this.u.uSnow.value = (this.weather.cover ?? 0) * lies;
  }
}
