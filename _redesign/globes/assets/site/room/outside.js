/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The evening behind the window: hills under snow, a village with its lamps lit, a moon, and flakes at three distances.
import * as T from '../kit/three.min.js';
import { WINDOW } from './plan.js';

const fragmentShader = `varying vec2 vP; uniform float uTime, uStorm;
float h1(float n){ return fract(sin(n * 127.1) * 43758.55); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.55); }
float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
float ridge(float x, float s){ return .55 * n1(x + s) + .28 * n1(x * 2.3 + s * 3.) + .12 * n1(x * 5.7 + s) + .05 * n1(x * 13. + s); }
void main(){
  vec2 p = vP; vec3 c = mix(vec3(.10, .15, .27), vec3(.018, .032, .085), smoothstep(.02, .5, p.y)); 
  vec2 m = p - vec2(-.2, .235); float d = length(m); c += vec3(.55, .62, .7) * exp(-d * 9.) * .42 + vec3(1.5, 1.45, 1.3) * smoothstep(.042, .039, d) * (.86 + .14 * n1(m.x * 60.) * n1(m.y * 50.));
  vec2 g = floor(p * 90.); c += vec3(.8, .86, 1.) * step(.992, h2(g)) * smoothstep(.45, .1, length(fract(p * 90.) - .5)) * smoothstep(.2, .6, p.y) * .7;
  for (int i = 0; i < 4; i++) { float k = float(i), top = .09 - k * .075 + (.13 - k * .02) * ridge(p.x * (1.3 + k * .7), k * 9.); float q = top - p.y;
    float trees = k > 1.5 ? .02 * k * smoothstep(.5, .8, n1(p.x * 6. + k * 5.)) * abs(fract(p.x * (46. - k * 8.)) - .5) * 2. * (.5 + .5 * h1(floor(p.x * (46. - k * 8.)))) : 0.;
    float on = smoothstep(0., .004, q + trees); vec3 snow = mix(vec3(.12, .18, .30), vec3(.30, .39, .56), k * .3) * (.62 + .5 * n1(p.x * 3. + k + p.y * 4.)); snow *= mix(1., .22, step(q, 0.) * step(0., q + trees)); c = mix(c, snow, on); }
  // the village
  for (int i = 0; i < 22; i++) { float k = float(i); vec2 at = vec2(-1. + 1.3 * h1(k + 3.), -.05 - .13 * h1(k * 3.7)); vec2 q = p - at; vec2 b = vec2(.021, .017); float house = step(abs(q.x), b.x) * step(abs(q.y), b.y); float roof = step(abs(q.x), (.048 - q.y) * .85) * step(b.y, q.y) * step(q.y, .048);
    c = mix(c, vec3(.045, .05, .075), house); c = mix(c, vec3(.42, .5, .64), roof); vec2 w = abs(q - vec2(h1(k) * .016 - .008, -.001)); c = mix(c, vec3(1.9, 1.02, .34) * (.7 + .5 * h1(k * 9.)), step(w.x, .0055) * step(w.y, .006)); c += vec3(.9, .45, .13) * exp(-length(q) * 34.) * .2; }
  for (int i = 0; i < 3; i++) { float k = float(i), z = 11. - k * 3.4; vec2 q = p * z + vec2(uTime * (.12 + .05 * k) + .5 * sin(uTime * .3 + k + p.y * 2.), uTime * (.62 + .2 * k)); vec2 id = floor(q), f = fract(q) - .5; vec2 o = (vec2(h2(id + k * 7.), h2(id + 31. + k)) - .5) * .7;
    float r = .035 + .045 * h2(id + 5.); c += vec3(.62, .7, .84) * smoothstep(r, r * .3, length(f - o)) * step(h2(id + 11.), .42 + uStorm * .4) * (.35 + .25 * k); }
  gl_FragColor = vec4(c * .8, 1.);
}`;

export class Outside {
  constructor(w) {
    this.u = { uTime: w.time, uStorm: { value: 0 } };
    const far = 120;
    this.mesh = new T.Mesh(
      new T.PlaneGeometry(300, 210),
      new T.ShaderMaterial({
        vertexShader:
          'varying vec2 vP; void main(){ vP = position.xy / 88.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader,
        uniforms: this.u,
      }),
    );
    this.mesh.rotation.y = -Math.PI / 2;
    this.mesh.position.set(far, WINDOW.y - 6, WINDOW.z - 8);
    w.scene.add(this.mesh);
    // the light of this window, on somebody very large who stands there and looks in
    const warm = new T.SpotLight('#ffb878', 6200, 0, 1.25, 1, 1.6);
    warm.position.set(20.5, 9, 16);
    warm.target.position.set(90, 6, 24);
    w.scene.add(warm, warm.target);
  }
}
