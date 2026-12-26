/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fire behind the wok: hot gas moving in a flat sheet, worked out on the card. Fuel comes out of the ring, burns where it is hot enough,
// and what burns lifts and curls. It is out of focus behind the food, so a small grid is enough.
import * as T from '../kit/three.min.js';
import { NOISE } from './light.js';
import { Pass, target } from './pass.js';

const W = 288,
  H = 224;
// the part of the world the sheet covers, in centimetres
export const SHEET = { x: 104, y: 81, low: -14, z: -23 };

const HEAD = /* glsl */ `
uniform sampler2D uV, uG, uP; uniform vec2 uPx; uniform float uDt, uTime, uFeed;
${NOISE}
`;
const SHAPE = `const vec2 SIZE = vec2(${SHEET.x.toFixed(1)}, ${SHEET.y.toFixed(1)}); const float LOW = ${SHEET.low.toFixed(1)};
vec2 at_(vec2 u){ return vec2((u.x - .5) * SIZE.x, u.y * SIZE.y + LOW); }`;

export class Fire {
  constructor() {
    const px = new T.Vector2(1 / W, 1 / H),
      u = () => ({
        uV: { value: null },
        uG: { value: null },
        uP: { value: null },
        uPx: { value: px },
        uDt: { value: 0 },
        uTime: { value: 0 },
        uFeed: { value: 1 },
      }),
      two = () => [target(W, H), target(W, H)];
    this.v = two(); // speed, in grid widths a second
    this.g = two(); // heat, fuel, soot, how hard it is burning
    this.p = two();
    this.feed = 1;
    this.time = 0;
    this.moveV = new Pass(
      HEAD +
        SHAPE +
        `void main(){
        vec2 v = texture2D(uV, uv_).xy, q = uv_ - v * uDt; vec4 s = texture2D(uV, q); vec2 w = s.xy; vec4 g = texture2D(uG, uv_); vec2 p = at_(uv_);
        float l = texture2D(uV, uv_ - vec2(uPx.x, 0.)).z, r = texture2D(uV, uv_ + vec2(uPx.x, 0.)).z, b = texture2D(uV, uv_ - vec2(0., uPx.y)).z, t = texture2D(uV, uv_ + vec2(0., uPx.y)).z, c = texture2D(uV, uv_).z;
        vec2 n = vec2(abs(r) - abs(l), abs(t) - abs(b)); n /= length(n) + 1e-4; w += vec2(n.y, -n.x) * c * .30 * uDt * 60. * uPx; // keep the curls that the grid would lose
        w.y += g.x * uDt * 3.4; w.x += (vn(vec3(p * .20, uTime * 1.6)) - .5) * uDt * 5. * g.x;
        w.x += sign(p.x) * smoothstep(5., 14., abs(p.x)) * smoothstep(30., 20., abs(p.x)) * smoothstep(5., 0., abs(p.y + 8.)) * uDt * 2.2; // the wok turns the flames outward
        w.y += uDt * .10; w *= exp(-uDt * .55); gl_FragColor = vec4(w, 0., 1.); }`,
      u(),
    );
    this.curl = new Pass(
      HEAD +
        `void main(){ vec4 v = texture2D(uV, uv_); float a = texture2D(uV, uv_ + vec2(uPx.x, 0.)).y - texture2D(uV, uv_ - vec2(uPx.x, 0.)).y, b = texture2D(uV, uv_ + vec2(0., uPx.y)).x - texture2D(uV, uv_ - vec2(0., uPx.y)).x;
        gl_FragColor = vec4(v.xy, (a / uPx.x - b / uPx.y) * .5, 1.); }`,
      u(),
    );
    this.press = new Pass(
      HEAD +
        `void main(){ float l = texture2D(uP, uv_ - vec2(uPx.x, 0.)).x, r = texture2D(uP, uv_ + vec2(uPx.x, 0.)).x, b = texture2D(uP, uv_ - vec2(0., uPx.y)).x, t = texture2D(uP, uv_ + vec2(0., uPx.y)).x;
        float d = (texture2D(uV, uv_ + vec2(uPx.x, 0.)).x - texture2D(uV, uv_ - vec2(uPx.x, 0.)).x) / uPx.x + (texture2D(uV, uv_ + vec2(0., uPx.y)).y - texture2D(uV, uv_ - vec2(0., uPx.y)).y) / uPx.y;
        gl_FragColor = vec4((l + r + b + t - d * .5) * .25, 0., 0., 1.); }`,
      u(),
    );
    this.free = new Pass(
      HEAD +
        `void main(){ vec2 v = texture2D(uV, uv_).xy; v -= vec2((texture2D(uP, uv_ + vec2(uPx.x, 0.)).x - texture2D(uP, uv_ - vec2(uPx.x, 0.)).x) * uPx.x, (texture2D(uP, uv_ + vec2(0., uPx.y)).x - texture2D(uP, uv_ - vec2(0., uPx.y)).x) * uPx.y) * .5;
        gl_FragColor = vec4(v, 0., 1.); }`,
      u(),
    );
    this.moveG = new Pass(
      HEAD +
        SHAPE +
        `void main(){
        vec2 v = texture2D(uV, uv_).xy, q = uv_ - v * uDt; vec4 g = texture2D(uG, q), old = texture2D(uG, uv_);
        vec2 p = at_(uv_); float ring = smoothstep(29., 22., abs(p.x)) * mix(.8, 1.15, smoothstep(8., 16., abs(p.x))) * smoothstep(2.6, 0., abs(p.y + 9.)) * smoothstep(.28, .72, vn(vec3(p.x * .22, uTime * 1.7, 3.))) * (.4 + 1.2 * vn(vec3(p.x * .06, uTime * .7, 9.)));
        g.y += ring * uDt * 9. * uFeed; g.x = max(g.x, ring * .7 * min(1., uFeed * 3.));
        // it burns where fuel and air meet: at the skin of each tongue, not in the middle of it
        float y = min(g.y, 1.), burn = min(g.y, uDt * smoothstep(.10, .45, g.x) * (1.1 * y + 7.5 * y * (1. - y))); g.y -= burn; g.x += burn * 1.9; g.z += burn; g.w = mix(g.w, burn / max(uDt, 1e-4), .5);
        g.x -= uDt * (.9 * g.x + 1.5 * g.x * g.x * g.x + .12); g.z *= exp(-uDt * 2.6); g.y *= exp(-uDt * .25); float side = smoothstep(0., .06, uv_.x) * smoothstep(1., .94, uv_.x) * smoothstep(1., .9, uv_.y);
        gl_FragColor = clamp(g, 0., 4.) * vec4(side, side, side, side); }`,
      u(),
    );
    this.tex = { value: null };
  }
  // one beat of dt seconds of flame time
  step(gl, dt) {
    this.time += dt;
    const { v, g, p } = this,
      base = { uDt: dt, uTime: this.time, uFeed: this.feed },
      flip = (a) => a.reverse()[0].texture;
    this.curl.draw(gl, v[1], { ...base, uV: v[0].texture });
    flip(v);
    this.moveV.draw(gl, v[1], { ...base, uV: v[0].texture, uG: g[0].texture });
    flip(v);
    for (let i = 0; i < 14; i++) {
      this.press.draw(gl, p[1], { uV: v[0].texture, uP: p[0].texture });
      flip(p);
    }
    this.free.draw(gl, v[1], { uV: v[0].texture, uP: p[0].texture });
    flip(v);
    this.moveG.draw(gl, g[1], { ...base, uV: v[0].texture, uG: g[0].texture });
    flip(g);
    this.tex.value = g[0].texture;
  }
  // the sheet itself, to be put in the scene. gain: how bright; z: where
  sheet({ gain = 1, z = SHEET.z, flip = 1, wide = 1, tall = 1, soft = 0.004 } = {}) {
    const m = new T.Mesh(
      new T.PlaneGeometry(SHEET.x * wide, SHEET.y * tall),
      new T.ShaderMaterial({
        uniforms: { uG: this.tex, uGain: { value: gain }, uSoft: { value: soft }, uFlip: { value: flip } },
        vertexShader:
          'varying vec2 uv_; void main(){ uv_ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */ `
        varying vec2 uv_; uniform sampler2D uG; uniform float uGain, uSoft, uFlip;
        void main(){
          vec2 q = vec2(uFlip > 0. ? uv_.x : 1. - uv_.x, uv_.y); vec4 g = vec4(0.);
          for (int i = 0; i < 12; i++) { float a = float(i) * 2.4; g += texture2D(uG, q + vec2(cos(a), sin(a)) * sqrt((float(i) + .5) / 12.) * uSoft); } g /= 12.;
          // where the fuel meets the air it is brightest; inside, thinner and redder
          float skin = g.w * .42, soot = g.z * smoothstep(.15, .9, g.x), hot = smoothstep(.25, 1.5, g.x);
          vec3 c = vec3(1., .15, .010) * skin * 1.15 + vec3(1., .27, .025) * soot * 1.5 + vec3(1., .50, .10) * soot * hot * hot * 2.0;
          // up behind the letters it is cooler, so that gold always stands on red or on dark
          c *= mix(vec3(1.), vec3(.62, .34, .30), smoothstep(.16, .42, uv_.y)); c /= 1. + .55 * max(c.r - .5, 0.);
          float e = smoothstep(0., .08, uv_.x) * smoothstep(1., .92, uv_.x) * smoothstep(1., .8, uv_.y); gl_FragColor = vec4(c * uGain * e, 1.);
        }`,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    m.position.set(0, SHEET.low + (SHEET.y * tall) / 2, z);
    m.renderOrder = -5;
    return m;
  }
}
