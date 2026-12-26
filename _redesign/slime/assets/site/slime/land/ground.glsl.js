/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ground itself: a net of triangles lifted by the heights, wet flesh where there is some, and a wet black floor where there is none.
import { HEAD, LIB, BACK } from '../glsl.js';
import { CAM, HAT, FLESH } from './height.glsl.js';

export const LAND_V =
  HEAD +
  LIB +
  CAM +
  HAT +
  `in vec2 a;uniform vec4 uGr;uniform float uRows;out vec2 w;
// a corner takes the height of all the ground between it and the next row, or thin veins turn into beads
vec2 at(float y){float r=uGr.x*exp(y*uGr.y);return uE.xy+normalize(uF.xy)*r+normalize(uR.xy)*a.x*(r*uGr.z+34.);}
void main(){w=at(a.y);float h=hat(w).r*.4+(hat(at(a.y+uRows*.5)).r+hat(at(a.y-uRows*.5)).r)*.3;gl_Position=lay(vec3(w,h*beat(w)));}`;
export const LAND_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  HAT +
  FLESH +
  `in vec2 w;out vec4 o;uniform sampler2D uM;uniform vec2 uPix;
void main(){float b=beat(w);vec4 q=hat(w);float h=q.r*b;vec3 P=vec3(w,h),V=uE-P;float d=length(V);V/=d;float px=d/uB.x,e=max(px*.75,.38);
float hx=fine(w+vec2(e,0.))-fine(w-vec2(e,0.)),hy=fine(w+vec2(0.,e))-fine(w-vec2(0.,e));vec2 G=vec2(hx,hy)*b/(2.*e);float dt=ss(420.,60.,d);{vec2 wz=vec2(w.x,w.y-h);G+=(vec2(vn(wz*.7+3.),vn(wz*.7+9.))-.5)*.115*dt*ss(1.,4.,h)*(1.+dot(G,G)*.6);}vec3 N=normalize(vec3(-G,1.));if(dot(N,V)<.02)N=normalize(N+V*(.02-dot(N,V)));
float t=0.,s=1.2,ds=2.;for(int i=0;i<9;i++){vec3 Q=P+LB*s;t+=ds*ss(-1.2,2.4,hat(Q.xy).r*b-Q.z);s+=ds;ds*=1.6;}
float m=ss(.9,2.8,h),r=q.g;vec3 k=vec3(0.);
if(m>0.){// what is carried inside runs one way, slows, and runs back
vec2 fl=q.b+q.a>.05?q.ba*2.-1.:vec2(0.);float sp=min(length(fl),1.);fl=sp>.05?fl/length(fl):vec2(0.);float su=sin(uTime*.62),c1=fract(uTime*.4),c2=fract(uTime*.4+.5);vec2 v=fl*46.*su,al=vec2(dot(w,fl),dot(w,vec2(-fl.y,fl.x)));vec2 z=vec2(.055,.42);float g;if(sp>.05){vec2 a1=al-vec2(46.*su*(c1-.5),0.),a2=al-vec2(46.*su*(c2-.5),0.);g=mix(vn(a1*z)*.6+vn(a1*z*2.7+5.)*.4,vn(a2*z+31.)*.6+vn(a2*z*2.7+9.)*.4,abs(c1*2.-1.));}
else{vec2 u=vec2(w.x+14.*vn(w*.02),h*1.05-w.y+62.*su);float ch=1.-min(abs(vn(vec2(u.x*.052,u.y*.0075))-.5)*5.,1.);g=.46*vn(u*vec2(.050,.016))+.30*vn(u*vec2(.11,.034)+7.)+.14*vn(u*vec2(.27,.11)+3.)+.26*ch*vn(u*vec2(.17,.030)+11.);}
g=mix(g,.5,ss(600.,1500.,d));g=ss(.20,.76,g);
k=flesh(P,N,V,t,r,g,h);}
if(m<1.){vec2 rp=(vec2(vn(w*.021),vn(w*.021+4.))-.5)*.030+(vec2(vn(w*.42),vn(w*.42+4.))-.5)*.016*dt;vec3 n=normalize(vec3(rp-G*.35,1.)),R=reflect(-V,n);float nv=max(dot(n,V),0.),F=.030+.970*pow(1.-nv,4.6);
vec2 uvm=gl_FragCoord.xy*uPix;vec3 rf=(textureLod(uM,uvm+vec2(rp.x*.20,rp.y*.55),0.).rgb*2.+textureLod(uM,uvm+vec2(rp.x*.20,rp.y*.55+.006),0.).rgb+textureLod(uM,uvm+vec2(rp.x*.20,rp.y*.55-.006),0.).rgb)*.25+glint(R)*.5;
float u=2.5,pu=0.;for(int i=0;i<14;i++){vec3 Q=P+R*u;vec4 y=hat(Q.xy);if(y.r>Q.z+.4){for(int j=0;j<4;j++){float m_=(pu+u)*.5;if(hat(P.xy+R.xy*m_).r>P.z+R.z*m_)u=m_;else pu=m_;}Q=P+R*(u+1.5);y=hat(Q.xy);float z=clamp(Q.z/max(y.r,.1),0.,1.);vec3 a=mix(mix(vec3(.95,.20,.006),vec3(1.,.52,.03),z),mix(vec3(.55,.02,.01),vec3(.85,.08,.04),z),y.g)*(.62+.76*vn(vec2(Q.x*.06,Q.z*.05)));rf=mix(rf,a*(.30+.70*z*z)*(1.-.5*ss(200.,1500.,d)),ss(-.5,2.+u*.06,y.r-Q.z)*.92);break;}pu=u;u*=1.5;}
vec3 si=mix(vec3(.0040,.0155,.120),vec3(.0055,.085,.062),r),th=exp(-si*t*1.6);float bl=textureLod(uH,vec3((w+LB.xy*20.-uK[2].xy)/uK[2].z,2.),0.).r;float rr=textureLod(uH,vec3((w+LB.xy*20.-uK[2].xy)/uK[2].z,2.),0.).g;
vec3 fl=vec3(.0055,.0050,.0044)*(.6+.8*vn(w*.05))+mix(vec3(.30,.13,.006),vec3(.24,.012,.02),rr)*min(bl/16.,1.)*.15*th;fl*=uDim;
fl=fl*(1.-F)+rf*F*.92*mix(vec3(1.),th,.55*ss(4.,30.,t));
float fm=ss(.03,.5,h)*(1.-m),ir=h*1.7+.8*vn(w*.05)+nv*.8;fl+=fm*(.5+.5*cos(6.283*(ir+vec3(0.,.33,.67))))*(.009+.055*F)*uDim;fl+=fm*mix(vec3(.17,.10,.006),vec3(.15,.008,.014),r)*.5*uDim;
k=mix(fl,k,m);}
k=far_(k,V,d);o=vec4(max(k,0.),d);}`;
