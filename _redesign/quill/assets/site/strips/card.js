/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The heavy white card everything stands on: a soft tooth, long shadows, and a breath of colour from the paper near it.
import { gl, Program, COVER, cover } from '../gpu.js';
import { LIGHT } from './light.js';

const CARD = `in vec2 at; out vec4 o; uniform vec4 uSee; uniform vec2 uSize; uniform sampler2D uOver; uniform vec4 uOverAt; uniform float uPx;
float fibre(vec2 p){ float a=0.; for(int i=0;i<5;i++){ float k=float(i),t=k*1.9+soft(p*.11+k*7.)*1.3; vec2 d=vec2(cos(t),sin(t)); vec2 q=vec2(dot(p,d)*.12,dot(p,vec2(-d.y,d.x))*.85); a+=smoothstep(.62,.95,soft(q+k*37.))*.5; } return a; }
float tooth(vec2 p){ return soft(p*.23)*.55+soft(p*.61+9.)*.3+soft(p*1.5+4.)*.15+fibre(p)*.22; }
void main(){ vec2 p=uSee.xy+at*uSee.zw; float px=uPx; float fine=smoothstep(2.2,.7,px); vec2 e=vec2(max(.7,px),0.); float a=tooth(p),k=.55*fine; vec3 n=normalize(vec3((a-tooth(p+e.xy))/e.x*k,(a-tooth(p+e.yx))/e.x*k,1.));
  vec2 u=(p-uOverAt.xy)*uOverAt.zw; vec4 b=textureLod(uOver,u,1.5)*.34+textureLod(uOver,u,2.6)*.36+textureLod(uOver,u,3.8)*.30; float shut=clamp(b.a*1.35,0.,.86);
  vec3 tint=b.rgb/max(b.a,.02); float s=laid(vec3(p,0.)); vec3 c=vec3(.875,.862,.835)*(1.+.02*(soft(p*.004)-.5));
  float f=fall(p); vec3 l=uLampC*f*max(dot(n,uLamp),0.)*s+uRoom*(1.-shut)+tint*uLampC*.34*shut*(1.-shut*.5); o=vec4(c*l,0.); }`;

export class Card {
  constructor(looks) {
    this.seen = new Program(COVER, `#define LOOKS ${looks}\n` + LIGHT + CARD);
  }
  draw(values) {
    this.seen.use(values);
    gl.depthMask(false);
    cover();
    gl.depthMask(true);
  }
}
