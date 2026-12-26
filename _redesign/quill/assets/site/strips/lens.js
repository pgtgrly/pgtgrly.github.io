/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From light to a photograph: only one height is sharp, bright paper glows a little, and there is some grain.
import { gl, Program, Target, COVER, cover } from '../gpu.js';

const LENS = `in vec2 at; out vec4 o; uniform sampler2D uSharp; uniform vec2 uSize; uniform vec4 uFocus; uniform float uMost,uFine; // uFocus: sharp at this height, blur for each step away from it, how far down the picture is sharpest, how much that counts
float disc(vec2 u,float z){ return min(uMost,abs(z-uFocus.x)*uFocus.y+uFocus.w*pow(max(abs(u.y-uFocus.z)-.28,0.),1.4)); }
void main(){ vec2 u=at*.5+.5,px=1./uSize; vec4 c=texture(uSharp,u); float me=disc(u,c.a); vec3 s=min(c.rgb,vec3(6.)); float n=1.,r=.6,turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.25,grow=max(.35,uMost*uMost/uFine);
  for(float a=turn;r<uMost;a+=2.39996323){ vec2 q=u+vec2(cos(a),sin(a))*px*r; vec4 k=texture(uSharp,q); float d=disc(q,k.a); if(k.a<c.a)d=min(d,me*2.); float m=smoothstep(r-.5,r+.5,d); s+=mix(s/n,min(k.rgb,vec3(6.)),m); n++; r+=grow/r; } o=vec4(s/n,me); }`;
const PRINT = `in vec2 at; out vec4 o; uniform sampler2D uSharp,uSoft; uniform float uExpose,uTime;
float grain(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 wide(vec2 u,float l){ vec2 e=exp2(l)/vec2(textureSize(uSoft,0)); return (textureLod(uSoft,u+e*vec2(-.5,-.5),l).rgb+textureLod(uSoft,u+e*vec2(.5,-.5),l).rgb+textureLod(uSoft,u+e*vec2(-.5,.5),l).rgb+textureLod(uSoft,u+e*vec2(.5,.5),l).rgb)*.25; }
// a print with a long shoulder: white card stays card, and strong colours stay strong
vec3 print_(vec3 c){ const float A=2.25,B=.028,C=2.12,D=.62,E=.13; vec3 x=c; vec3 y=(x*(A*x+B))/(x*(C*x+D)+E); float l=dot(y,vec3(.2126,.7152,.0722)); y=l+(y-l)*1.06; return pow(clamp(y,0.,1.),vec3(1./2.2)); }
void main(){ vec2 u=at*.5+.5; vec4 a=texture(uSharp,u),b=texture(uSoft,u); vec3 c=mix(a.rgb,b.rgb,smoothstep(.5,1.4,b.a)); vec3 g=wide(u,2.)*.4+wide(u,3.5)*.35+wide(u,5.)*.25; c=mix(c,g,.05); c+=max(g-1.1,0.)*.10;
  vec2 q=at*vec2(.95,1.); c*=1.-.16*smoothstep(.5,1.8,dot(q,q)); c=print_(c*uExpose); c+=(grain(gl_FragCoord.xy+fract(uTime*7.)*311.)-.5)*.014; o=vec4(c,1.); }`;

export class Lens {
  constructor() {
    this.lens = new Program(COVER, LENS);
    this.print = new Program(COVER, PRINT);
  }
  size(w, h, samples) {
    for (const t of [this.sharp, this.soft]) t?.free();
    this.w = w;
    this.h = h;
    this.sharp = new Target(w, h, { samples, depth: true });
    this.soft = new Target(Math.max(2, Math.round(w / 2)), Math.max(2, Math.round(h / 2)), { mips: true });
  }
  /* focus: [height that is sharp, blur per pixel of height, how far up the picture, how much the rest of it blurs] */
  develop({ focus, most = 0.02, fine, expose, time }) {
    gl.disable(gl.DEPTH_TEST);
    const { sharp, soft } = this;
    soft.into();
    this.lens.use({
      uSharp: sharp,
      uSize: [soft.w, soft.h],
      uFocus: [focus[0], focus[1] * soft.h, focus[2], focus[3] * soft.h],
      uMost: Math.max(1, soft.h * most),
      uFine: fine ? 900 : 260,
    });
    cover();
    soft.done();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.w, this.h);
    this.print.use({ uSharp: sharp, uSoft: soft, uExpose: expose, uTime: time });
    cover();
  }
}
