/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { HEAD, ROOM } from './optics.js';
import { CREW } from './kit/mascot-sdf.js';
// Three small solid things, found by feeling along each ray: Botch, Fetch, and the studio's mark as a boiled sweet.
export const TOYV = `#version 300 es
in vec2 p;uniform vec4 uCam,uAt;uniform float uAsp;out vec2 q;void main(){q=p*1.5;vec2 w=(uAt.xy-uCam.xy)+p*uAt.z*1.5;gl_Position=vec4(w/uCam.z/vec2(1.,uAsp),0,1);}`;
export const TOY = `${HEAD}${ROOM}
in vec2 q;out vec4 o;uniform mat3 uR;uniform int uKind;uniform vec4 uAct,uAt;uniform sampler2D tMark;uniform vec3 uVeil;uniform float uPxT;
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}
${CREW}
mat2 aside=mat2(cos(.7),-sin(.7),sin(.7),cos(.7));
vec3 dogged(vec3 p){p.y+=.50;p.xz=aside*p.xz;return p;}
float sweet(vec3 p){vec2 d=vec2(length(p.xy)-.78,abs(p.z)-.10);return min(max(d.x,d.y),0.)+length(max(d,0.))-.19;}
vec2 map(vec3 p){return uKind==0?bot(p+vec3(0,.56,0),vec4(uAct.x*2.6,.1,0,0)):uKind==2?dog(dogged(p),sin(uAct.x*22.)):vec2(sweet(p),9.);}
void main(){vec3 O=transpose(uR)*vec3(q,3.),D=transpose(uR)*vec3(0,0,-1);float t=1.4,w=0.,near=9.;bool hit=false;for(int i=0;i<44;i++){vec2 m=map(O+D*t);near=min(near,m.x);if(m.x<.0016){w=m.y;hit=true;break;}t+=m.x*.92;if(t>4.6)break;}
 float al=hit?1.:smoothstep(uPxT*1.3,0.,near);if(al<=0.)discard;vec3 P=O+D*t;if(!hit){t=3.;float bt=1.4,bd=9.;t=1.4;for(int i=0;i<30;i++){float m=map(O+D*t).x;if(m<bd){bd=m;bt=t;}t+=max(m*.92,.004);if(t>4.6)break;}t=bt;P=O+D*t;w=map(P).y;}
 vec2 e=vec2(1,-1)*.002;vec3 n=normalize(e.xyy*map(P+e.xyy).x+e.yyx*map(P+e.yyx).x+e.yxy*map(P+e.yxy).x+e.xxx*map(P+e.xxx).x);vec3 N=uR*n,V=vec3(0,0,1);vec3 c;float shine=.045,rough=0.;
 if(uKind!=1){vec3 eyes=vec3(uAct.zw,uAct.y);vec4 k=uKind==2?dogSkin(w,dogged(P),eyes):botSkin(w,P+vec3(0,.56,0),eyes);c=k.rgb*(1.+k.a);
 }else{
   vec2 m=P.xy/.97*.5+.5;
   vec2 uv=vec2(P.z>0.?m.x:1.-m.x,1.-m.y);
   float face=smoothstep(.10,.16,abs(P.z))*step(length(P.xy),.965);
   vec3 im;
   if(uAct.x<0.){im=texture(tMark,uv).rgb;im*=im;}
   else{
     vec2 cell=vec2(mod(uAct.x,8.),floor(uAct.x/8.));
     vec2 stepUV=vec2(.125,1./uAct.y);
     vec2 s=(cell+uv)*stepUV;
     float mark=texture(tMark,s).r;
     float cut=texture(tMark,s+vec2(.012,-.012)*stepUV).r;
     vec3 sugar=uAct.z<.5?vec3(1.,.33,.032):uAct.z<1.5?vec3(.08,.41,.84):uAct.z<2.5?vec3(.89,.042,.039):vec3(.06,.64,.44);
     float band=sin(38.*length(P.xy)+.8*sin(9.*P.x));
     im=mix(sugar*(.93+.08*band),vec3(1.,.95,.74),mark)*(1.-.52*max(cut-mark,0.));
     im+=sugar*.18*pow(.5+.5*band,7.);
   }
   c=mix(vec3(.90,.86,.77),im,face);shine=.08;
 }
 float key=sat(dot(N,normalize(vec3(-.50,.62,.62)))),back=pow(1.-sat(N.z),2.4),sky=.5+.5*N.y;vec3 li=vec3(.98,.98,1.)*key*.78+vec3(.80,.90,1.)*sky*.30+vec3(1.,.93,.84)*back*.62;c*=li*uSun.z*.52;if(uKind==1)c+=vec3(1.,.38,.10)*pow(1.-sat(N.z),1.5)*.10*uSun.z;
 vec3 r=reflect(-V,N);c+=room(r)*vec3(fres(N.z,shine))*(r.z<0.?.30:.62);c*=uVeil;o=vec4(c*al,al);}`;
// the cord it hangs on, twisted from two strands, burning from the top
export const CORDV = `#version 300 es
in vec2 p;uniform vec4 uCam,uFrom;uniform float uAsp,uWid;out vec2 q;void main(){vec2 a=uFrom.xy,b=uFrom.zw,d=b-a;float l=length(d);d/=max(l,1e-5);vec2 n=vec2(-d.y,d.x);vec2 w=mix(a,b,p.y*.5+.5)+n*p.x*uWid*1.4;q=vec2(p.x*1.4,(p.y*.5+.5)*l/uWid);gl_Position=vec4((w-uCam.xy)/uCam.z/vec2(1.,uAsp),0,1);}`;
export const CORD = `${HEAD}
in vec2 q;out vec4 o;uniform vec4 uSun;void main(){float a=abs(q.x);float cv=smoothstep(1.12,.88,a+.10*sin(q.y*2.2));if(cv<=0.)discard;float tw=fract(q.y*.34+q.x*.42);float h=sin(tw*3.1416);float nz=sqrt(max(1.-q.x*q.x,0.));vec3 c=mix(vec3(.30,.23,.17),vec3(.80,.72,.58),h*nz)*(.55+.5*sat(-q.x*.7+.5))*uSun.z*.42;o=vec4(c*cv,cv);}`;
// the spark: the studio's six-armed star, white hot
export const SPARK = `${HEAD}
in vec2 q;out vec4 o;uniform vec4 uAct;void main(){float d=9.;for(int i=0;i<3;i++){float a=float(i)*1.0472+uAct.x;vec2 v=vec2(cos(a),sin(a));d=min(d,length(q-v*clamp(dot(q,v),-.42,.42))-.085);}float c=smoothstep(.02,-.02,d);float gl=exp(-max(d,0.)*4.5)*uAct.y;vec3 k=mix(vec3(1.,.42,.10)*gl*1.6,vec3(3.4,3.0,2.3)*uAct.y,c);o=vec4(k,c*uAct.y);}`;
