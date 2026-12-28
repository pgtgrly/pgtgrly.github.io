/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera's glass: sharp where it is focused, soft discs elsewhere, a glow round what is very bright, then the grade.
import * as T from '../kit/three.min.js';
import { NOISE } from './light.js';
import { Pass, target } from './pass.js';

const GLOWS = 5;

export class Lens {
  constructor(gl) {
    this.gl = gl;
    this.focus = 62; // centimetres from the camera
    this.open = 1; // how shallow it is
    this.glow = 1;
    this.expose = 1;
    this.whip = 0; // how fast the camera is swinging sideways, for the cut from one shot to the next
    const u = {
      uPic: { value: null },
      uDepth: { value: null },
      uNear: { value: 1 },
      uFar: { value: 400 },
      uFocus: { value: 62 },
      uOpen: { value: 1 },
      uPx: { value: new T.Vector2() },
      uTurn: { value: 0 },
    };
    const COC = /* glsl */ `
      uniform sampler2D uPic, uDepth; uniform float uNear, uFar, uFocus, uOpen, uTurn; uniform vec2 uPx;
      float far_(vec2 q){ float z = texture2D(uDepth, q).r * 2. - 1.; return 2. * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
      // what has no depth (the back of the stall, the lamps, the fire) was drawn soft already
      float blur_(vec2 q){ if (texture2D(uDepth, q).r > .99999) return .30; float d = far_(q); return clamp((d - uFocus) / d * uOpen, -1., 1.); }`;
    // colour, with how blurred it is (behind: more than 0, in front: less)
    this.half = new Pass(
      COC +
        `void main(){ float b = blur_(uv_); vec3 c = min(texture2D(uPic, uv_).rgb, vec3(24.)); gl_FragColor = vec4(c, b); }`,
      u,
    );
    this.disc = new Pass(
      COC +
        /* glsl */ `
      void main(){
        vec4 me = texture2D(uPic, uv_); vec3 c = vec3(0.); float w = 0., front = 0.;
        // how far to look: my own disc, or that of something nearer whose disc covers me
        float R = max(abs(me.a) * 26., 1.);
        for (int i = 0; i < 14; i++) { float a = float(i) * 2.39996, l = sqrt((float(i) + .5) / 14.) * 26.; float s = texture2D(uPic, uv_ + vec2(cos(a), sin(a)) * l * uPx).a; if (s < -.05 && -s * 26. > l) R = max(R, -s * 26.); }
        for (int i = 0; i < 48; i++) {
          float a = float(i) * 2.39996 + uTurn, d = sqrt((float(i) + .5) / 48.) * R; vec4 s = texture2D(uPic, uv_ + vec2(cos(a), sin(a)) * d * uPx);
          float r = abs(s.a) * 26., k = smoothstep(d - 1., d + 1., s.a < 0. ? r : min(r, abs(me.a) * 26. + 1.)) / (1. + r * .12), edge = 1. + .5 * smoothstep(.55, .95, d / max(r, 1.));
          if (s.a > -.05 && s.a < me.a * .5) k = 0.; // what is sharp and in front of me does not leak onto me
          c += s.rgb * k * edge; w += k * edge; front += step(s.a, -.05) * smoothstep(d - 1., d + 1., r);
        }
        gl_FragColor = vec4(w > 0. ? c / w : me.rgb, smoothstep(.10, .62, front / 48.));
      }`,
      Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v.value }])),
    );
    // fill the gaps between the samples, as wide as the gaps are
    this.fill = new Pass(
      COC +
        `void main(){ vec4 me = texture2D(uPic, uv_); float r = max(abs(blur_(uv_)), smoothstep(.3, 1., me.a) * .6) * 26. * .17; vec4 c = me; for (int i = 0; i < 8; i++) { float a = float(i) * .785; c += texture2D(uPic, uv_ + vec2(cos(a), sin(a)) * r * (i % 2 == 0 ? 1. : .6) * uPx); } gl_FragColor = c / 9.; }`,
      Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v.value }])),
    );
    this.down = new Pass(
      `uniform sampler2D uPic; uniform vec2 uPx; uniform float uCut; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += texture2D(uPic, uv_ + (vec2(i & 1, i >> 1) - .5) * uPx * 2.).rgb; c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * mix(1., smoothstep(.8, 3.2, l), uCut), 1.); }`,
      { uPic: { value: null }, uPx: { value: new T.Vector2() }, uCut: { value: 0 } },
    );
    this.up = new Pass(
      `uniform sampler2D uPic; uniform vec2 uPx; uniform float uGain; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 9; i++) c += texture2D(uPic, uv_ + (vec2(i % 3, i / 3) - 1.) * uPx).rgb; gl_FragColor = vec4(c / 9. * uGain, 1.); }`,
      { uPic: { value: null }, uPx: { value: new T.Vector2() }, uGain: { value: 1 } },
      { blending: T.AdditiveBlending, transparent: true },
    );
    this.print = new Pass(
      /* glsl */ `
      ${COC}
      uniform sampler2D uBlur, uGlow; uniform float uTime, uGlowGain, uShut, uExpose, uWhip; uniform vec2 uSize; ${NOISE}
      // film: shoulders that roll off, blacks with a little warmth left in them
      vec3 film(vec3 x){ x *= .86; x = clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); return mix(x, x * x * (3. - 2. * x), .28); }
      void main(){
        vec2 c = uv_ - .5; vec4 b = texture2D(uBlur, uv_); vec3 s = vec3(texture2D(uPic, uv_ + c * .0009).r, texture2D(uPic, uv_).g, texture2D(uPic, uv_ - c * .0009).b);
        vec3 p = mix(min(s, vec3(24.)), b.rgb, smoothstep(0., 1., max(b.a, abs(blur_(uv_)) * 26. / 2.2 - .25))) + texture2D(uGlow, uv_).rgb * uGlowGain; p *= uExpose;
        // swinging the camera: everything runs into sideways streaks
        if (abs(uWhip) > .002) { vec3 w = vec3(0.); for (int i = 0; i < 20; i++) { float k = (float(i) + h1(uv_ * uSize)) / 20. - .5; w += min(texture2D(uPic, vec2(clamp(uv_.x + k * uWhip, .001, .999), uv_.y)).rgb, vec3(6.)); } p = mix(p, w / 20. * uExpose, smoothstep(.0, .08, abs(uWhip))); }
        p *= 1. - .42 * smoothstep(.35, .95, length(c * vec2(1.05, 1.15))); float l = dot(p, vec3(.2126, .7152, .0722)); p = mix(vec3(l), p, 1.06); p = film(p);
        p = mix(p, p * vec3(.90, 1.0, 1.10) + vec3(0., .003, .006), (1. - smoothstep(0., .28, l)) * .45); p = pow(p, vec3(1. / 2.2));
        p += (h1(uv_ * uSize + fract(uTime) * 91.) - .5) * .022; gl_FragColor = vec4(p * uShut, 1.);
      }`,
      {
        ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v.value }])),
        uBlur: { value: null },
        uGlow: { value: null },
        uTime: { value: 0 },
        uGlowGain: { value: 0.1 },
        uShut: { value: 1 },
        uExpose: { value: 1 },
        uWhip: { value: 0 },
        uSize: { value: new T.Vector2() },
      },
    );
  }
  size(w, h) {
    if (w === this.w && h === this.h) return;
    this.all?.forEach((t) => t.dispose());
    const depth = new T.DepthTexture(w, h, T.UnsignedIntType),
      hw = Math.max(1, w >> 1),
      hh = Math.max(1, h >> 1);
    this.w = w;
    this.h = h;
    const samples = w * h > 1700000 ? 2 : 4;
    this.pic = target(w, h, { depthBuffer: true, depthTexture: depth, samples });
    this.a = target(hw, hh);
    this.b = target(hw, hh);
    this.glows = Array.from({ length: GLOWS }, (_, i) =>
      target(Math.max(1, hw >> (i + 1)), Math.max(1, hh >> (i + 1))),
    );
    this.all = [this.pic, this.a, this.b, ...this.glows];
  }
  shoot(scene, cam, time) {
    const { gl, pic, a, b, glows } = this;
    gl.setRenderTarget(pic);
    gl.clear();
    gl.render(scene, cam);
    const set = {
      uDepth: pic.depthTexture,
      uNear: cam.near,
      uFar: cam.far,
      uFocus: this.focus,
      uOpen: this.open,
    };
    this.half.draw(gl, a, { ...set, uPic: pic.texture });
    this.disc.u.uPx.value.set(1 / a.width, 1 / a.height);
    this.disc.draw(gl, b, { ...set, uPic: a.texture });
    this.fill.u.uPx.value.set(1 / a.width, 1 / a.height);
    this.fill.draw(gl, a, { ...set, uPic: b.texture });
    let from = a;
    for (const [i, g] of glows.entries()) {
      this.down.u.uPx.value.set(1 / from.width, 1 / from.height);
      this.down.draw(gl, g, { uPic: from.texture, uCut: i ? 0 : 1 });
      from = g;
    }
    const auto = gl.autoClear;
    gl.autoClear = false;
    for (let i = glows.length - 1; i > 0; i--) {
      this.up.u.uPx.value.set(1 / glows[i].width, 1 / glows[i].height);
      this.up.draw(gl, glows[i - 1], { uPic: glows[i].texture, uGain: 1 });
    }
    gl.autoClear = auto;
    this.print.u.uSize.value.set(this.w, this.h);
    this.print.draw(gl, null, {
      ...set,
      uPic: pic.texture,
      uBlur: a.texture,
      uGlow: glows[0].texture,
      uTime: time,
      uExpose: this.expose,
      uWhip: this.whip,
      uGlowGain: 0.075 * this.glow,
    });
  }
}
