/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Bowls: glazed, with broth in them. The broth carries rings of oil that slide about, and run together when it is stirred.
import * as T from '../kit/three.min.js';
import { paint, turn } from '../kit/geo.js';
import { lit } from './light.js';
import { thing, ware } from './ware.js';

// the inside of a bowl r wide: how high it is at d from the middle
export const hollow = (r, high) => (d) => high * 0.06 + high * 0.94 * Math.min(1, d / r) ** 2.3;

const BROTH = /* glsl */ `
uniform vec3 uEye, uBroth; uniform float uWide; uniform vec4 uStir; varying vec3 vP, vL;
void main(){
  vec3 v = normalize(uEye - vP); vec2 p = vL.xz; float r = length(p); if (r > uWide) discard;
  // stirring turns the middle further than the rim
  float a = uStir.z * exp(-r * r / (uWide * uWide * .35)); p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p; p += (vec2(vn(vec3(p * .35, uTime * .05)), vn(vec3(p * .35 + 9., uTime * .05))) - .5) * 1.4;
  // oil: round islands that merge where they meet
  float f = 0.; for (int k = 0; k < 2; k++) { float c = k == 0 ? 1.5 : .72; vec2 i = floor(p / c), g = p / c - i; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec3 h = h3(vec3(i + vec2(x, y), float(k) + 3.)); vec2 o = vec2(x, y) + .5 + .45 * sin(uTime * (.12 + .2 * h.xy) + h.yx * 6.3) - g; float R = (.14 + .30 * h.z) * step(.25, h.z); f += R * R / (dot(o, o) + .012); } }
  float oil = smoothstep(.92, 1.02, f), rim = smoothstep(.90, .97, f) * smoothstep(1.35, 1.02, f);
  vec2 e = vec2(.05, 0.); vec3 q = vec3(vP.xz * 1.1, uTime * .5); vec3 n = normalize(vec3((vn(q + e.xyy) - vn(q - e.xyy)) * .55, 1., (vn(q + e.yyx) - vn(q - e.yyx)) * .55)); n = normalize(n + vec3(p.x, 0., p.y) / max(r, .1) * rim * .28 + vec3(vL.x, 0., vL.z) / uWide * -.5 * smoothstep(uWide * .93, uWide, r));
  float lit = lamp(vP, vec3(0., 1., 0.)), fr = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.), sky = open_(vP + vec3(0., .2, 0.), vec3(0., 1., 0.));
  float clear_ = smoothstep(uWide, uWide * .7, r), herb = smoothstep(.80, .83, vn(vec3(p * 5.5, 2.)));
  vec3 c = uBroth * mix(vec3(1.5, 1.35, 1.2), vec3(.75), clear_) * (uKeyCol * (.12 + .30 * lit) + uFireCol * .06 + uSoftCol * .6) * mix(.35, 1., sky); c = mix(c, c * vec3(1.5, 1.15, .7) + uKeyCol * vec3(.05, .022, .003) * lit, oil * .75); c = mix(c, vec3(.05, .11, .02) * uKeyCol * .4, herb * .6);
  vec3 to = reflect(-v, n); c = mix(c, room(to, mix(.03, .06, oil)) * 1.35 * mix(.4, 1., sky), fr); vec3 h = normalize(uKey + v); c += uKeyCol * lit * pow(max(dot(n, h), 0.), 700.) * 5.;
  gl_FragColor = vec4(c, 1.);
}`;

export class Bowl {
  // r: at the lip. high: how deep. fill: where the broth stands, 0 to 1
  constructor(
    eye,
    {
      r = 7.6,
      high = 6,
      tone = '#6d2414',
      lip = '#2a140c',
      broth = '#8a4313',
      fill = 0.72,
      finish = 'glaze',
      more = '',
      uniforms = {},
    } = {},
  ) {
    this.r = r;
    this.high = high;
    this.floor = hollow(r, high);
    this.group = new T.Group();
    const inside = [],
      out = [];
    for (let i = 0; i <= 26; i++) {
      const d = (i / 26) * r;
      inside.push([d, this.floor(d)]);
      if (d > r * 0.42) out.push([d + 0.35, this.floor(d) - 0.45 - (1 - d / r) * 0.3]);
    }
    const foot = r * 0.42 + 0.3,
      shape = turn(
        [
          ...inside,
          [r + 0.16, high + 0.16],
          [r + 0.34, high + 0.04],
          ...out.reverse(),
          [foot, -0.6],
          [foot - 0.45, -0.6],
          [foot - 0.5, -0.1],
          [0, -0.15],
        ],
        110,
      );
    this.shell = thing(
      paint(shape, tone, 0.1, 0, 1),
      ware(eye, finish, {
        head: 'uniform vec3 uLip; uniform float uHigh;' + (uniforms.head ?? ''),
        more: `float edge_ = smoothstep(uHigh - .5, uHigh + .05, vL.y + .35 * (vn(vL * 2.) - .5)); c = mix(c, uLip, edge_ * .85); ${more}`,
        uniforms: { uLip: { value: new T.Color(lip) }, uHigh: { value: high }, ...(uniforms.own ?? {}) },
      }),
    );
    this.wet = {
      uEye: eye,
      uBroth: { value: new T.Color(broth) },
      uWide: { value: r },
      uStir: { value: new T.Vector4() },
    };
    this.broth = new T.Mesh(
      new T.CircleGeometry(r, 90).rotateX(-Math.PI / 2),
      lit(
        'varying vec3 vP, vL; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vL = position; gl_Position = projectionMatrix * viewMatrix * p; }',
        BROTH,
        this.wet,
      ),
    );
    this.group.add(this.shell, this.broth);
    this.fill(fill);
  }
  // how far across the broth is when it stands this high
  fill(f) {
    const y = this.high * f;
    this.level = y;
    this.broth.position.y = y;
    this.broth.visible = f > 0.075;
    this.wet.uWide.value = Math.max(
      0.01,
      this.r * Math.min(1, Math.max(0, (f - 0.06) / 0.94) ** (1 / 2.3)) + 0.02,
    );
  }
  stir(by) {
    this.wet.uStir.value.z += by;
  }
}
