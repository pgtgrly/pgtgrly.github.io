/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glass itself: the far side, where the bent room shows through, and the near side, which mirrors it.
import * as T from '../kit/three.min.js';
import { MIRROR, ROOM, WATER } from './optics.js';
import { light } from './mini.js';

// Most of the curvature comes from the two optical shaders. On small
// machines the same silhouette can use a lighter shared shell.
const round = document.documentElement.hasAttribute('data-low-power')
  ? new T.SphereGeometry(1, 32, 24)
  : new T.SphereGeometry(1, 64, 48);
const vertexShader =
  'varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(position); gl_Position = projectionMatrix * viewMatrix * w; }';

const far = `varying vec3 vW; uniform vec3 uC; uniform float uR, uBackK; uniform vec3 uBack, uTint; ${ROOM}
void main(){
  vec3 d = normalize(vW - cameraPosition), E = cameraPosition - uC; float b = dot(E, d), h = b * b - dot(E, E) + uR * uR; if (h < 0.) discard;
  vec3 n = (E + d * (-b - sqrt(h))) / uR; vec3 r = refract(d, n, 1. / ${WATER}); vec3 p = n * uR; vec3 q = p - r * 2. * dot(p, r); vec3 m = -q / uR; vec3 o = refract(r, m, ${WATER}); if (dot(o, o) < .01) o = reflect(r, m);
  vec3 c = room(uC + q, o, .5) * uTint * .8; float up = q.y / uR; vec3 back = uBack * (.6 + .5 * up) + uBack * uLampC * .012 * exp(-3. * length(q / uR - vec3(.4, .1, -.5)));
  gl_FragColor = vec4(mix(c, back, uBackK), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const near = `varying vec3 vW, vN; uniform vec3 uC; uniform float uR, uDust; ${ROOM}${MIRROR}
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
void main(){
  vec3 n = normalize(vN), d = normalize(vW - cameraPosition); float c = -dot(n, d); float k = mirror(c);
  vec3 a = room(vW, reflect(d, n), 0.) * k;
  // the inside of the far wall mirrors too, small and upside down
  vec3 r = refract(d, n, 1. / ${WATER}); vec3 p = n * uR; vec3 q = p - r * 2. * dot(p, r); vec3 m = -q / uR; vec3 b = reflect(r, m); a += room(uC + q, b, .15) * .035;
  float rim = pow(1. - clamp(c, 0., 1.), 3.); float dark = rim * .55;
  vec2 g = floor(vec2(atan(n.z, n.x) * 60., n.y * 60.)); float speck = step(.9985, h2(g)) * uDust; a += speck * .06 * (uLampC * .05 + uWindowC * .1);
  gl_FragColor = vec4(a, clamp(k * .8 + dark, 0., 1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Ball {
  constructor({ back = '#000000', strength = 0, tint = '#ffffff', dust = 1 } = {}) {
    this.u = {
      ...light,
      uC: { value: new T.Vector3() },
      uR: { value: 1 },
      uBack: { value: new T.Vector3(...new T.Color(back).toArray()) },
      uBackK: { value: strength },
      uTint: { value: new T.Vector3(...new T.Color(tint).toArray()) },
      uDust: { value: dust },
    };
    this.far = new T.Mesh(
      round,
      new T.ShaderMaterial({ vertexShader, fragmentShader: far, uniforms: this.u, side: T.BackSide }),
    );
    this.near = new T.Mesh(
      round,
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader: near,
        uniforms: this.u,
        transparent: true,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      }),
    );
    this.near.renderOrder = 4;
    this.group = new T.Group();
    this.group.add(this.far, this.near);
  }
  stand(c, r) {
    this.u.uC.value.copy(c);
    this.u.uR.value = r;
    this.group.position.copy(c);
    this.group.scale.setScalar(r);
  }
}
