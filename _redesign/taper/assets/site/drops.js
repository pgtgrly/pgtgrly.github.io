/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hot wax that flies about: every drop goes its own way through the air, lands flat, and stays there until it is swept up.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import { LIGHT, light, material } from './light.js';
import { clamp, smooth } from './page.js';

const MANY = 90;
const HEAVY = 9;
const BURNS = 0.5; // seconds that the fire takes
const VERT = `attribute vec4 aAt;attribute vec4 aHow;varying vec3 vP,vN;varying float vUnder,vHot;uniform float uUnder;
void main(){vec3 q=position*aAt.w*vec3(aHow.x,aHow.y,aHow.x);vN=normalize(normal/vec3(aHow.x,aHow.y,aHow.x));vHot=aHow.z;vec4 p=modelMatrix*vec4(aAt.xyz+q,1.);vP=p.xyz;vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*p;}`;
const FRAG = `varying float vHot;void main(){if(vUnder<0.)discard;vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);vec3 c=mix(vec3(.035,.03,.03),vec3(.8,.42,.12),vHot);
 vec3 o=c*(lit(p,n,.5)+day(n,.4))+FIRE*vHot*.35+gleam(p,n,v,.16,.05)*1.4;gl_FragColor=vec4(o,1.);}`;

export class Drops {
  constructor(seed = 5) {
    const any = rng(seed);
    this.list = Array.from({ length: MANY }, () => {
      const a = any() * Math.PI * 2;
      const out = 0.8 + 2.6 * any();
      return {
        v: [Math.cos(a) * out, 2.2 + 4.2 * any(), Math.sin(a) * out * 0.55 + 0.4],
        r: 0.022 + 0.05 * any() ** 2,
        hot: any() < 0.3 ? 1 : 0,
      };
    });
    const flat = new T.SphereGeometry(1, 14, 10);
    const g = new T.InstancedBufferGeometry();
    g.setIndex(flat.index);
    for (const k of ['position', 'normal']) g.setAttribute(k, flat.attributes[k]);
    for (const k of ['aAt', 'aHow'])
      g.setAttribute(k, (this[k] = new T.InstancedBufferAttribute(new Float32Array(MANY * 4), 4)));
    g.instanceCount = MANY;
    this.mesh = new T.Mesh(g, material(FRAG, { vert: VERT }));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }
  // t: seconds since the bang at [x, y, z]. gone: 0 to 1, how much of it has been swept up. front: where the table ends
  draw(t, [x, y, z], gone, front) {
    this.mesh.visible = t > 0 && gone < 1;
    if (!this.mesh.visible) return;
    this.list.forEach(({ v, r, hot }, i) => {
      const land = (v[1] + Math.sqrt(v[1] ** 2 + 2 * HEAVY * y)) / HEAVY;
      const s = Math.min(t, land);
      const [px, pz] = [x + v[0] * s, z + v[2] * s];
      const down = t >= land && pz < front - 0.05 && pz > 0.1;
      const lost = t >= land && !down;
      const flat = down ? smooth(0, 0.12, t - land) : 0;
      const size = lost ? 0 : r * (1 - gone) * clamp(t * 20);
      this.aAt.setXYZW(i, px, down ? 0.006 : Math.max(0, y + v[1] * s - (HEAVY / 2) * s * s), pz, size);
      this.aHow.setXYZW(i, 1 + 0.9 * flat, 1 - 0.72 * flat, hot, 0);
    });
    this.aAt.needsUpdate = this.aHow.needsUpdate = true;
  }
}

// and the ball of fire they come out of: it swells, tears, and is gone in a third of a second
const FIRE_VERT = `varying vec2 vQ;varying float vUnder;uniform float uUnder,uAge;void main(){vQ=position.xy*2.;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 vec4 p=modelMatrix*vec4(0.,0.,0.,1.);p.xyz+=(r*position.x+u*position.y)*4.2;vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*p;}`;
const FIRE_FRAG = `varying vec2 vQ;varying float vUnder;uniform float uAge;${LIGHT}
void main(){if(vUnder<0.)discard;float r=length(vQ);vec2 d=vQ/max(r,.16);float big=mix(.18,.66,1.-exp(-uAge*7.));float n=lump2(vec3(d*1.7,r*2.2-uAge*3.))-.5+(lump(vec3(vQ*7.,uAge*5.))-.5)*.5;
 float f=smoothstep(big,big*.35,r+n*.42*(.4+uAge));float gone=smoothstep(.34,.92,uAge+n*.35);f*=1.-gone;if(f<.01)discard;
 vec3 c=mix(vec3(.9,.16,.02),vec3(1.,.62,.20),smoothstep(.1,.6,f))*(1.2+5.*f*f);gl_FragColor=vec4(c*f,f*.8);}`;
export class Blast {
  constructor() {
    this.own = { ...light, uAge: { value: 0 } };
    this.mesh = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.ShaderMaterial({
        uniforms: this.own,
        vertexShader: FIRE_VERT,
        fragmentShader: FIRE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 8;
    this.mesh.visible = false;
  }
  // t: seconds since the bang
  draw(t) {
    this.own.uAge.value = t / BURNS;
    this.mesh.visible = t > 0 && t < BURNS;
  }
}
