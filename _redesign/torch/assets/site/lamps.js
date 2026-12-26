/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The old lamps: a clay bowl of oil on a stand shaped like a papyrus stem. Hold the torch close and one is lit; it stays lit behind you.
import * as T from './kit/three.min.js';
import { merge, tint } from './clay.js';
import { light } from './light.js';
import { solid } from './panel.js';

const CLAY = [0.36, 0.2, 0.105];
const WOOD = [0.2, 0.12, 0.06];
const NEAR = 0.46; // how close the flame has to come, metres
const lathe = (points, tone) =>
  tint(
    new T.LatheGeometry(
      points.map((p) => new T.Vector2(...p)),
      22,
    ),
    tone,
  );

const FLAME = {
  vertexShader:
    'varying vec2 vU;uniform vec3 uAt;void main(){vU=uv;vec4 c=viewMatrix*vec4(uAt,1.);c.xy+=vec2(position.x*.13,(position.y+.42)*.2);gl_Position=projectionMatrix*c;}',
  fragmentShader: `varying vec2 vU;uniform float uOn,uTime,uSeed;void main(){vec2 p=vec2(vU.x-.5,vU.y*1.12-.08);float t=uTime+uSeed;p.x+=.10*p.y*p.y*sin(t*3.1)+.05*p.y*sin(t*7.3+p.y*5.);float h=(.62+.09*sin(t*2.3)+.05*sin(t*5.9))*uOn;float k=p.y/max(h,.01);float w=.135*pow(max(1.-k,0.),.7)*sqrt(clamp((p.y+.03)/.12,0.,1.));float d=abs(p.x)/max(w,.001),b=smoothstep(1.2,.3,d)*step(-.03,p.y)*step(k,1.);vec3 c=mix(vec3(1.,.22,.02),vec3(1.,.66,.25),smoothstep(.9,.0,d)*smoothstep(1.,.2,k));float g=exp(-dot(p-vec2(0.,.2),p-vec2(0.,.2))*16.)*.16*smoothstep(.5,.3,length(vU-.5));gl_FragColor=vec4((c*b*(1.4+5.*smoothstep(1.,.1,d))+vec3(1.,.4,.1)*g)*uOn,b*.7*uOn);}`,
};

export class Lamp {
  constructor([x, y, z], floor = 0) {
    this.at = new T.Vector3(x, y, z);
    this.lit = 0; // 0 cold, 1 burning well
    this.group = new T.Group();
    const top = y - 0.075;
    const [a, h] = [floor, top - floor];
    const body = merge([
      // a foot, a stem that swells and narrows, and the flower the bowl stands in
      lathe(
        [
          [0, a],
          [0.115, a],
          [0.12, a + 0.02],
          [0.06, a + 0.05],
          [0.022, a + 0.075],
          [0.026, a + h * 0.3],
          [0.019, a + h * 0.82],
          [0.028, a + h * 0.88],
          [0.021, a + h * 0.9],
          [0.052, top - 0.012],
          [0.058, top],
          [0, top],
        ],
        WOOD,
      ),
      lathe(
        [
          [0, top],
          [0.045, top + 0.004],
          [0.082, top + 0.026],
          [0.096, top + 0.056],
          [0.09, top + 0.058],
          [0.074, top + 0.036],
          [0, top + 0.03],
        ],
        CLAY,
      ),
    ]);
    const stand = solid(body, { shine: 0.05, side: T.DoubleSide });
    stand.position.set(x, 0, z);
    this.own = { uAt: { value: this.at }, uOn: { value: 0 }, uTime: light.uTime, uSeed: { value: x * 7 } };
    this.fire = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.ShaderMaterial({
        ...FLAME,
        uniforms: this.own,
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      }),
    );
    this.fire.frustumCulled = false;
    this.fire.renderOrder = 8;
    this.group.add(stand, this.fire);
  }
  /* is the torch close enough to light it? */
  touches(torch) {
    return (
      !this.lit &&
      Math.hypot(this.at.x - torch.x, (this.at.y - torch.y) * 0.7, (this.at.z - torch.z) * 0.6) < NEAR
    );
  }
  // out: somebody has been here since. Gives how bright it is
  step(dt, out) {
    if (this.lit) this.lit = Math.min(1, this.lit + dt * 0.6);
    const on = out ? 0 : this.lit;
    this.own.uOn.value = on;
    this.fire.visible = on > 0;
    return on;
  }
}
