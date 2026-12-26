/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What hangs in the air: steam with the lamp behind it, flour dust, and the stall's string of bulbs far out of focus.
import * as T from '../kit/three.min.js';
import { NOISE, U } from './light.js';

const flat =
  'varying vec2 uv_; varying vec3 vP; void main(){ uv_ = uv; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }';

// a tall curtain of steam. thick: how much of it
export function steam({
  w = 60,
  h = 46,
  x = 0,
  y = 14,
  z = 0,
  thick = 1,
  seed = 0,
  lean = 0,
  scale = 1,
  glow = 1,
}) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.ShaderMaterial({
      uniforms: {
        uTime: U.uTime,
        uKeyCol: U.uKeyCol,
        uFireCol: U.uFireCol,
        uThick: { value: thick },
        uSeed: { value: seed },
        uLean: { value: lean },
        uScale: { value: scale },
        uGlow: { value: glow },
      },
      vertexShader: flat,
      fragmentShader: /* glsl */ `
      varying vec2 uv_; varying vec3 vP; uniform float uTime, uThick, uSeed, uLean, uScale, uGlow; uniform vec3 uKeyCol, uFireCol; ${NOISE}
      void main(){
        vec3 p = vec3(vP.xy * .085 / uScale, uSeed); p.x += uLean * (uv_.y - .5); p.y -= uTime * .10; vec3 w = vec3(fbm(p * .9 + vec3(0., 0., uTime * .05)), fbm(p * .9 + 17.), 0.) - .5;
        vec3 q = p + w * 2.6; q += (vec3(vn(q * 2.3), vn(q * 2.3 + 31.), 0.) - .5) * .7; float a = fbm(q * vec3(1.7, .50, 1.)), b = vn(q * vec3(5., 1.1, 1.) + 5.);
        // threads and veils: brightest where the sheet of steam turns edge on to us
        float fold = max(1. - abs(a - .47) * 7., 0.), veil = smoothstep(.36, .70, a), d = pow(fold, 2.2) * (.45 + .55 * b) * .55 + veil * .34;
        d *= smoothstep(0., .22, uv_.y) * smoothstep(1., .35, uv_.y) * smoothstep(0., .3, uv_.x) * smoothstep(1., .7, uv_.x) * smoothstep(.22, .6, vn(p * .8 + 60.)); d = clamp(d * uThick, 0., 1.);
        vec3 c = uKeyCol * vec3(.95, .98, 1.05) * .24 * (.4 + .6 * uv_.y) + uFireCol * exp(-uv_.y * 4.) * .34; c *= uGlow; gl_FragColor = vec4(c, d * .30);
      }`,
      transparent: true,
      depthWrite: false,
    }),
  );
  m.position.set(x, y, z);
  m.renderOrder = 5;
  return m;
}

// lamps so far behind that each is a disc
export function bulbs(list) {
  const g = new T.Group();
  for (const [x, y, z, r, power, tint = '#ffab55'] of list) {
    const m = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: { uC: { value: new T.Color(tint).multiplyScalar(power) }, uSquash: { value: 1 } },
        vertexShader:
          'varying vec2 uv_; varying vec2 vS; void main(){ uv_ = position.xy; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec4 c = projectionMatrix * modelViewMatrix * vec4(0., 0., 0., 1.); vS = c.xy / c.w; gl_Position = p; }',
        // cut into a cat's eye towards the corners, as a real lens does
        fragmentShader:
          'varying vec2 uv_, vS; uniform vec3 uC; void main(){ float d = length(uv_), e = length(uv_ + vS * .55); float k = smoothstep(1., .95, d) * smoothstep(1.06, 1., e); float rim = .55 + .75 * smoothstep(.60, .98, max(d, e - .05)); gl_FragColor = vec4(uC * k * rim, 1.); }',
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    m.position.set(x, y, z);
    m.scale.setScalar(r);
    m.renderOrder = -8;
    g.add(m);
  }
  return g;
}

// the back of the stall: dark boards, a shelf and what stands on it, only just there
export function back() {
  const m = new T.Mesh(
    new T.PlaneGeometry(420, 260),
    new T.ShaderMaterial({
      uniforms: { uFireCol: U.uFireCol, uTime: U.uTime },
      vertexShader: flat,
      fragmentShader: /* glsl */ `
      varying vec2 uv_; varying vec3 vP; uniform vec3 uFireCol; uniform float uTime; ${NOISE}
      void main(){
        float board = smoothstep(.0, .35, abs(fract(vP.x / 26.) - .5)) , low = exp(-pow(max(vP.y + 10., 0.) / 46., 1.3)) * exp(-pow(abs(vP.x) / 95., 2.)); vec3 c = vec3(.010, .0062, .0048) * (.6 + .5 * board);
        c += vec3(.15, .036, .009) * low * (.55 + .45 * board) * (uFireCol.r / 3.) * .55; float shelf = smoothstep(3.5, 0., abs(vP.y - 58.)); c += vec3(.05, .026, .012) * shelf;
        gl_FragColor = vec4(c, 1.);
      }`,
      depthWrite: false,
    }),
  );
  m.position.set(0, 30, -120);
  m.renderOrder = -10;
  return m;
}
