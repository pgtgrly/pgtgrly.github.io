/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Snow in the workshop itself. It only falls after somebody has shaken the globe that this room is in.
import * as T from '../kit/three.min.js';
import { rng, smooth } from '../kit/shape.js';
import { light } from '../glass/mini.js';
import { BENCH, ROOM } from './plan.js';

const LONG = 16; // seconds until the last flake lies

export class Snow {
  constructor(w) {
    this.w = w;
    const n = w.spare ? 800 : w.phone ? 1400 : 3400;
    const roll = rng(77);
    const P = new Float32Array(n * 3);
    const L = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      P.set([ROOM.left + roll() * (ROOM.right - ROOM.left), roll(), 0.6 + roll() * 27], i * 3);
      L.set([roll(), roll(), roll()], i * 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('luck', new T.BufferAttribute(L, 3));
    this.u = { ...light, uT: { value: 99 }, uPx: { value: 1 } };
    this.dots = new T.Points(
      g,
      new T.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        vertexShader: `attribute vec3 luck; uniform float uT, uPx; varying float vA; void main(){
          float t = uT - luck.y * 3.4; float top = ${ROOM.top.toFixed(1)}; float ground = position.z < ${BENCH.deep.toFixed(1)} ? ${BENCH.y.toFixed(1)} : ${ROOM.floor.toFixed(1)}; float speed = 1.7 + 1.4 * luck.x;
          float up = smoothstep(0., .9, uT) * exp(-uT * .5) * 6.; float y = ground + (top - ground) * position.y + up - speed * max(0., t); float lies = step(y, ground); y = max(y, ground + .03);
          vec3 p = vec3(position.x, y, position.z); p.xz += (1. - lies) * vec2(sin(uT * (.7 + luck.x) + luck.z * 6.3), cos(uT * (.5 + luck.z) + luck.x * 6.3)) * .55;
          vA = smoothstep(0., 1.2, uT) * (1. - smoothstep(${(LONG - 5).toFixed(1)}, ${LONG.toFixed(1)}, uT)); vec4 q = viewMatrix * modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(uPx * projectionMatrix[1][1] * (.05 + .06 * luck.z) / -q.z, 0., 60.); }`,
        fragmentShader: `uniform vec3 uLampC, uWindowC; varying float vA; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .3, r) * vA; if (a < .02) discard; gl_FragColor = vec4(uLampC * .055 + uWindowC * .16, a); }`,
      }),
    );
    this.dots.frustumCulled = false;
    this.dots.visible = false;
    w.scene.add(this.dots);
  }
  fall() {
    if (this.u.uT.value > 2) this.u.uT.value = 0;
  }
  tick(dt) {
    this.u.uT.value += dt;
    this.dots.visible = this.u.uT.value < LONG;
    this.u.uPx.value = this.w.look.main.height;
  }
  // how much is in the air, 0 to 1
  get air() {
    const t = this.u.uT.value;
    return smooth(0, 1, t) * smooth(LONG, LONG - 6, t);
  }
}
