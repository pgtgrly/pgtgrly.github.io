/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The thread of smoke over a wick that has just gone out: smooth at first, then it curls and comes apart.
import * as T from './kit/three.min.js';
import { light, LIGHT } from './light.js';

const MOST = 20;
const LONG = 70; // pieces of a thread
export const RISE = 0.62; // units a second
export const LASTS = 6; // seconds that a wick goes on smoking

const VERT = `attribute vec4 aAt,aHow;varying vec2 vU;varying vec3 vP;varying float vA,vUnder;uniform float uTime,uUnder;
void main(){float k=uv.y,age=aAt.w,high=min(age*${RISE.toFixed(2)},2.6),y=k*high,t=uTime+aHow.y*9.;
 // smooth near the wick, wild further up
 float loose=smoothstep(.25,1.5,y),s=aHow.x+position.x*0.;
 float x=sin(y*3.1-t*1.15+aHow.y*20.)*.045*y+loose*(sin(y*7.3-t*2.1+aHow.y*31.)*.09+sin(y*12.7-t*2.9)*.035)*(.4+y*.5)+aHow.z*y*y*.35;
 float z=cos(y*4.3-t*1.4+aHow.y*11.)*.05*y;float w=mix(.010,.10,smoothstep(0.,2.2,y))*(1.+.7*loose*sin(y*9.-t*2.));
 vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 p=aAt.xyz+vec3(x,y,z)+right*position.x*w*2.;
 vU=uv;vP=p;float gone=smoothstep(${LASTS.toFixed(1)}*.55,${LASTS.toFixed(1)},age);
 vA=aHow.w*smoothstep(1.,.35,k)*smoothstep(0.,.35,age)*smoothstep(gone*1.4-.4,gone*1.4,k+.001)*(1.-gone*.6);vUnder=p.y-uUnder;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(aHow.w<=0.)gl_Position=vec4(9.,9.,9.,1.);}`;
const FRAG = `varying vec2 vU;varying vec3 vP;varying float vA,vUnder;${LIGHT}
void main(){if(vUnder<0.)discard;float e=abs(vU.x-.5)*2.,a=smoothstep(1.,.1,e)*vA*.55;if(a<.004)discard;
 vec3 up=vec3(0.,1.,0.);vec3 o=vec3(.62,.66,.74)*(lit(vP,up,1.)*.9+lit(vP,-up,1.)*.9+uDay*1.1+vec3(.030,.036,.05));gl_FragColor=vec4(o*a,a*.75);}`;

export class Smoke {
  constructor() {
    this.list = [];
    const flat = new T.PlaneGeometry(1, 1, 1, LONG);
    const g = new T.InstancedBufferGeometry();
    g.setIndex(flat.index);
    for (const k of ['position', 'uv']) g.setAttribute(k, flat.attributes[k]);
    this.at = new T.InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
    this.how = new T.InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
    g.setAttribute('aAt', this.at);
    g.setAttribute('aHow', this.how);
    this.mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: { ...light },
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
  }
  // flames: those that are out and still smoke: { x, y, z, out: seconds, seed, wind }
  draw(flames) {
    let n = 0;
    for (const f of flames) {
      if (n >= MOST) break;
      this.at.setXYZW(n, f.x + 0.03, f.y + 0.1 * Math.min(1, f.size), f.z, f.out);
      this.how.setXYZW(n, 0, f.seed % 1, f.wind ?? 0, 1);
      n++;
    }
    this.at.needsUpdate = this.how.needsUpdate = true;
    this.mesh.geometry.instanceCount = n;
    this.mesh.visible = n > 0;
  }
}
