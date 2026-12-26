/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is behind it all: a dark wall that gets a little of the light, and one far window with the night in it, then the morning.
import * as T from './kit/three.min.js';
import { material } from './light.js';

const FAR = -17;
const FRAG = `uniform float uMorning;uniform vec4 uPane;
void main(){vec2 p=vP.xy;vec2 q=(p-uPane.xy)/uPane.zw;
 vec3 o=vec3(.011,.0065,.0042)*(.55+.6*lump2(vec3(p*.35,2.)));
 float s=0.;for(int i=0;i<FLAMES;i++){vec2 d=(uFl[i].xy-p)*vec2(.16,.22);s+=uFl[i].w*exp(-dot(d,d));}o+=FIRE*s*.0036;
 // two by three panes, already too far away to be sharp
 float in1=smoothstep(1.06,.94,abs(q.x))*smoothstep(1.03,.97,abs(q.y));float bar=smoothstep(.02,.12,abs(q.x))*smoothstep(.02,.07,abs(abs(q.y)-.34));
 float sky=.55+.45*lump2(vec3(p*.8,uTime*.01))+.25*q.y;vec3 night=vec3(.020,.040,.085),dawn=vec3(.62,.70,.78);
 o+=mix(night,dawn,uMorning)*sky*in1*bar*1.5;o+=mix(night,dawn,uMorning)*exp(-max(length(max(abs(q)-1.,0.)),0.)*1.6)*.10*(1.-in1);
 gl_FragColor=vec4(o,1.);}`;

export class Room {
  constructor() {
    this.own = { uMorning: { value: 0 }, uPane: { value: new T.Vector4(6.2, 3.4, 1.7, 3) } };
    this.wall = new T.Mesh(new T.PlaneGeometry(80, 60), material(FRAG, { uniforms: this.own }));
    this.wall.position.z = FAR;
    this.wall.frustumCulled = false;
  }
}
