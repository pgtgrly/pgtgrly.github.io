/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first pass: threads -> two pictures. One is colour and shade; the other which way the surface faces, how it shines and which way
// the thread runs. Labels are sewn on here too. It only runs for rows that are new or that changed.
import { thread } from './thread.js';

export const spin = (fuse) => `${thread(fuse)}uniform vec4 uArea;
uniform vec4 uLab[14];
uniform vec4 uTint[14];
layout(location=0)out vec4 a;
layout(location=1)out vec4 b;
float sd(vec2 p,vec2 h,float r){
  vec2 q=abs(p)-h+r;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
Y label(vec2 p,int i,vec2 s,inout float hit){
  vec4 L=uLab[i],T=uTint[i];
  Y o;
  vec2 q=(p-L.xy),m=q-L.zw*.5;
  float e=sd(m,L.zw*.5,T.a>1.5?9.:3.);
  hit=1.;
  if(T.a>1.5){
    float n=fb(p*.05)+.5*vn(p*.9);
    o.c=T.rgb*(.82+.3*n)*(1.-.25*smoothstep(.62,.7,vn(p*vec2(.7,.09)+3.)));
    o.n=normalize(vec3((vn(p*.8)-.5)*.35,(vn(p*.8+9.)-.5)*.35,1.));
    o.ao=1.;
    o.kind=0.;
    o.dir=1.;
    float h=length(q-vec2(L.z*.5,20.));
    if(h<6.){
      o.c=vec3(.01);
      o.ao=.1;
    } else if(h<11.){
      o.c=vec3(.62,.38,.13);
      o.kind=1.;
      o.n=normalize(vec3((q-vec2(L.z*.5,20.))/11.,.7));
    }
    if(e>-1.5)o.c*=1.25;
    return o;
  }
  vec2 t=q*vec2(.62,1.05);
  vec2 f=fract(t)-.5;
  float w=mod(floor(t.x)*3.+floor(t.y),7.)<1.?1.:0.,d=w>.5?f.x*2.:f.y*2.;
  o.c=T.rgb*(.90+.12*h1(floor(t.y)*1.3))*(.93+.1*h2(floor(t)));
  o.n=normalize(vec3(w>.5?d*.5:0.,w>.5?0.:d*.42,1.));
  o.ao=1.-.18*d*d-.12*w;
  o.kind=T.a>.8?.5:.25;
  o.dir=w>.5?1.:0.;
  float r=-e;
  if(r<11.){
    float k=smoothstep(11.,9.6,r);
    o.ao*=1.-.35*k*smoothstep(8.4,9.8,r);
  }
  if(r<4.){
    vec2 g=abs(m)-L.zw*.5;
    vec2 dir=g.x>g.y?vec2(sign(m.x),0):vec2(0,sign(m.y));
    o.n=normalize(o.n+vec3(dir*(1.-r/4.)*.9,0.));
  }
  if(abs(r-7.)<1.5){
    float al=abs(m.x)/L.z>abs(m.y)/L.w?p.y:p.x;
    float g=fract(al/9.);
    if(g<.62){
      float c=(r-7.)/1.5;
      o.c=T.a>.5?vec3(.78,.5,.16):vec3(.42,.03,.05);
      if(T.r+T.g>1.7&&T.a<.5)o.c=vec3(.42,.03,.05);
      o.n=normalize(vec3(c*.7,c*.7,.6));
      o.ao=1.;
      o.kind=.5;
    } else o.ao*=.72;
  }
  return o;
}
void main(){
  vec2 p=mix(uArea.xy,uArea.zw,uv);
  vec4 A=vec4(0.),B=vec4(0.);
  vec2 px=vec2(dFdx(p.x),dFdy(p.y));
  for(int i=0;i<4;i++){
    vec2 s=p+(vec2(float(i&1),float(i>>1))-.5+vec2(float(i>>1)-.5,.5-float(i&1))*.5)*.5*px;
    Y y;
    float hit=0.,sh=1.;
    for(int k=0;k<14;k++){
      if(uLab[k].z<=0.)continue;
      vec4 L=uLab[k];
      float e=sd(s-L.xy-L.zw*.5,L.zw*.5,uTint[k].a>1.5?9.:3.);
      if(e<0.){
        y=label(s,k,px,hit);
      } else if(e<26.){
        float f=sd(s-vec2(4.,6.)-L.xy-L.zw*.5,L.zw*.5,3.);
        sh=min(sh,mix(.42,1.,smoothstep(-3.,13.,f)));
        if(e<1.4)sh*=.55;
      }
    }
    if(hit<.5){
      y=weave(s/uPitch);
      y.ao*=sh;
    }
    A+=vec4(sqrt(y.c),y.ao);
    B+=vec4(y.n.xy*.5+.5,y.kind,y.dir);
  }
  a=A*.25;
  b=B*.25;
}`;
