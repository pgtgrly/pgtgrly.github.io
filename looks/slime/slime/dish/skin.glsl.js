/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{HEAD,LIB}from'../glsl.js';



export const SKIN_V=
HEAD+
`in vec2 a;in vec4 b;in vec4 c;uniform vec2 uO,uS;uniform float uPx;out vec2 q,w;flat out float h;flat out vec4 k;
void main(){vec2 d=b.zw-b.xy;float l=length(d),m=max(c.x,c.y)+uPx*3.;vec2 t=l>.01?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);h=l*.5;q=a*vec2(h+m,m);k=c;w=(b.xy+b.zw)*.5+t*q.x+n*q.y;gl_Position=vec4((w-uO)/uS*2.-1.,0.,1.);}`;
export const SKIN_F=
HEAD+
LIB+
`in vec2 q,w;flat in float h;flat in vec4 k;uniform float uPx,uTime,uSolid;out vec4 o;
float dome(float x){x=1.-clamp(x,0.,1.);return sqrt(1.-x*x);}
void main(){float x=h>.01?clamp(q.x/h*.5+.5,0.,1.):.5,r=mix(k.x,k.y,x);
float e=r-length(vec2(max(abs(q.x)-h,0.),q.y))+(vn(w*.055+uTime*.12)-.5)*min(r*.16,3.4);
float on=step(1.5,k.w),tint=k.w-2.*on,a=ss(-uPx*.9,uPx*.9,e)*(1.-on*step(q.x,-h)),up=.72*dome(e/min(r,30.))+.28*dome(e/r);
float T=k.z*(.17+.83*up)*(.90+.20*vn(w*.09+3.));if(k.z<=0.)T=0.;
vec2 c=vec2(T*(1.-tint),T*tint);o=uSolid>0.?vec4(c,0.,a*uSolid):vec4(c*a,0.,1.);if(uSolid<=0.&&a<=0.)discard;}`;
