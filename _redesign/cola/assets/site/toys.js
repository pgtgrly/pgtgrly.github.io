import { HEAD, ROOM } from './optics.js';
// Two small solid things, found by feeling along each ray: Fizz the penguin, and the studio's mark as a boiled sweet.
export const TOYV = `#version 300 es
in vec2 p;uniform vec4 uCam,uAt;uniform float uAsp;out vec2 q;void main(){q=p*1.5;vec2 w=(uAt.xy-uCam.xy)+p*uAt.z*1.5;gl_Position=vec4(w/uCam.z/vec2(1.,uAsp),0,1);}`;
export const TOY = `${HEAD}${ROOM}
in vec2 q;out vec4 o;uniform mat3 uR;uniform int uKind;uniform vec4 uAct,uAt;uniform sampler2D tMark;uniform vec3 uVeil;uniform float uPxT;
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 bird(vec3 p){p.y+=.52;float body=smin(ell(p-vec3(0,.40,0),vec3(.33,.40,.29)),length(p-vec3(0,.80,.01))-.245,.16);vec2 r=vec2(body,1.);
 vec3 a=vec3(abs(p.x),p.yz);float s=p.x<0.?-1.:1.;vec3 f=a-vec3(.27,.56,0);f.xy=rot(-.25-uAct.x*(.75+.18*s))*f.xy;r=un(r,vec2(ell(f-vec3(.02,-.17,0),vec3(.060,.215,.13)),2.));
 r=un(r,vec2(ell(a-vec3(.14,.02,.10),vec3(.125,.045,.17)),3.));vec3 b=p-vec3(0,.755,.235);r=un(r,vec2(ell(b,vec3(.088,.050,.115)),3.));vec3 t=p-vec3(.02,1.045,0);t.xy=rot(.5)*t.xy;r=un(r,vec2(ell(t,vec3(.030,.075,.03)),2.));return r;}
float sweet(vec3 p){vec2 d=vec2(length(p.xy)-.78,abs(p.z)-.10);return min(max(d.x,d.y),0.)+length(max(d,0.))-.19;}
vec2 map(vec3 p){return uKind==0?bird(p):vec2(sweet(p),9.);}
void main(){vec3 O=transpose(uR)*vec3(q,3.),D=transpose(uR)*vec3(0,0,-1);float t=1.4,w=0.,near=9.;bool hit=false;for(int i=0;i<44;i++){vec2 m=map(O+D*t);near=min(near,m.x);if(m.x<.0016){w=m.y;hit=true;break;}t+=m.x*.92;if(t>4.6)break;}
 float al=hit?1.:smoothstep(uPxT*1.3,0.,near);if(al<=0.)discard;vec3 P=O+D*t;if(!hit){t=3.;float bt=1.4,bd=9.;t=1.4;for(int i=0;i<30;i++){float m=map(O+D*t).x;if(m<bd){bd=m;bt=t;}t+=max(m*.92,.004);if(t>4.6)break;}t=bt;P=O+D*t;w=map(P).y;}
 vec2 e=vec2(1,-1)*.002;vec3 n=normalize(e.xyy*map(P+e.xyy).x+e.yyx*map(P+e.yyx).x+e.yxy*map(P+e.yxy).x+e.xxx*map(P+e.xxx).x);vec3 N=uR*n,V=vec3(0,0,1);vec3 c;float shine=.045,rough=0.;
 if(uKind==0){vec3 p=P+vec3(0,.52,0);c=w<1.5?vec3(.045,.19,.52):w<2.5?vec3(.030,.13,.42):vec3(1.,.36,.05);
  if(w<1.5){float belly=smoothstep(.02,-.02,length((p.xy-vec2(0,.36))/vec2(.245,.32))-1.)*step(0.,p.z);float face=max(smoothstep(.02,-.02,length((p.xy-vec2(-.085,.80))/vec2(.115,.135))-1.),smoothstep(.02,-.02,length((p.xy-vec2(.085,.80))/vec2(.115,.135))-1.));face=max(face,smoothstep(.02,-.02,length((p.xy-vec2(0,.715))/vec2(.15,.10))-1.))*step(0.,p.z);c=mix(c,vec3(.93,.95,.97),max(belly,face));
   for(int i=0;i<2;i++){vec2 g=p.xy-vec2(i==0?-.088:.088,.825);g.y/=max(1.-uAct.y,.08);float d=length(g/vec2(.040,.050));vec2 g2=g-uAct.zw*.014;if(p.z>0.){c=mix(c,vec3(.008,.010,.020),smoothstep(1.06,.94,d));c=mix(c,vec3(1.6),smoothstep(1.2,.8,length((g2-vec2(-.013,.018))/.0125))*step(uAct.y,.5));}}
   for(int i=0;i<2;i++)if(p.z>0.)c=mix(c,vec3(1.,.50,.45),.5*smoothstep(1.,.3,length((p.xy-vec2(i==0?-.155:.155,.762))/vec2(.034,.022))));}
 }else{vec2 m=P.xy/.97*.5+.5;vec3 im=texture(tMark,vec2(P.z>0.?m.x:1.-m.x,1.-m.y)).rgb;im*=im;float face=smoothstep(.10,.16,abs(P.z))*step(length(P.xy),.965);c=mix(vec3(.90,.86,.77),im,face);shine=.05;}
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
