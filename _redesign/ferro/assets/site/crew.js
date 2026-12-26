/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog, made of the same liquid. They rise out of the sheet beside the bomb and go back into it.
import { HEAD } from './light.js';
import { CREW } from './kit/mascot-sdf.js';

export const PAIR = `${HEAD}${CREW}
in vec2 uv;out vec4 o;uniform vec4 uBot,uDog;uniform vec3 uUp;uniform vec2 uFace;uniform float uT;uniform int uUnder;
// they lean back a little, because whoever is looking looks from above
vec3 stand(vec3 w,vec4 at,float yaw){vec3 p=(w-vec3(at.x,0.,at.z))/at.w;p.yz=crewTurn(p.yz,.46);p.xz=crewTurn(p.xz,yaw);p.y+=1.32*(1.-uUp.x);return p;}
float puddle(vec3 w,vec4 at){vec3 p=(w-vec3(at.x,0.,at.z))/at.w;float a=atan(p.z,p.x);return crewEgg(p,vec3(.46+.03*sin(a*3.+uT*.7),.045,.40+.03*sin(a*4.-uT*.5))*max(uUp.y,.02));}
// where the liquid is, and which part of which of them it is: robot 0 to 9, dog 10 to 19
vec2 map(vec3 w){vec3 p=stand(w,uBot,uFace.x);vec2 r=vec2(9.,0.);
 if(length(p-vec3(0.,.6,0.))<1.1)r=bot(p,vec4(uUp.z>.02?mix(.35,2.7,uUp.z)+.22*sin(uT*17.)*uUp.z:2.35+.3*sin(uT*3.4)*step(.55,sin(uT*.45)),mix(.25,2.7,uUp.z),0.,.12));else r.x=length(p-vec3(0.,.6,0.))-.85;r.x*=uBot.w;
 vec3 q=stand(w,uDog,uFace.y);vec2 s=vec2(length(q-vec3(0.,.55,0.))-.8,0.);if(s.x<.3)s=dog(q,sin(uT*8.));s.x*=uDog.w;if(s.x<r.x)r=vec2(s.x,s.y+10.);
 float a=puddle(w,uBot)*uBot.w,b=puddle(w,uDog)*uDog.w;r.x=crewAnd(r.x,min(a,b),.10*uBot.w);return vec2(max(r.x,-w.y-.004),r.y);}
vec3 room(vec3 p,vec3 d){return d.y<-.02?sheet(p.xz-d.xz*p.y/d.y)*.55:ORANGE*mix(.30,.055,smoothstep(-.02,.9,d.y));}
bool near(vec3 ro,vec3 rd,out float a,out float b){a=1e3;b=0.;for(int i=0;i<2;i++){vec4 c=i==0?uBot:uDog;vec3 e=ro-vec3(c.x,.55*c.w,c.z);float R=c.w*(uUnder==1?1.3:.86),B=dot(e,rd),D=B*B-dot(e,e)+R*R;if(D>0.){a=min(a,-B-sqrt(D));b=max(b,-B+sqrt(D));}}return b>0.;}
void main(){if(uUp.y<.01)discard;vec3 ro,rd;eye(uv,ro,rd);float t,far;
 if(uUnder==1){float g=-ro.y/rd.y;vec3 p=ro+rd*g;float s=1.,k=.02;if(g<0.||!near(p,uLight,t,far))discard;t=max(t,k);for(int i=0;i<34;i++){float d=map(p+uLight*t).x;s=min(s,7.*d/t);if(s<.01||t>far)break;t+=clamp(d,.02,.3);}
  float c=min(length(p.xz-uBot.xz)/uBot.w,length(p.xz-uDog.xz)/uDog.w);o=vec4(vec3(mix(.13,1.,clamp(s,0.,1.))*mix(1.,mix(.45,1.,smoothstep(.36,.85,c)),uUp.y)),1.);return;}
 if(!near(ro,rd,t,far))discard;t=max(t,0.);vec2 h;bool hit=false;for(int i=0;i<90;i++){h=map(ro+rd*t);if(h.x<.0007*t){hit=true;break;}t+=h.x*.92;if(t>far)break;}if(!hit)discard;
 vec3 p=ro+rd*t;vec2 e=vec2(1.,-1.)*.0008*t;vec3 n=normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x),r=reflect(rd,n);
 float f=pow(1.-max(dot(n,-rd),0.),5.),q=.06*uBot.w,oc=1.;for(int i=0;i<12;i++){float d=map(p+n*.01+r*q).x;if(d<.004){oc=0.;break;}q+=max(d,.02);if(q>uBot.w*1.6)break;}
 float ao=clamp(map(p+n*.12*uBot.w).x/(.12*uBot.w),0.,1.);vec3 col=vec3(.004,.004,.005)+mix(ORANGE*.05,room(p,r)+lamps(r),oc)*mix(.40,1.,f)*mix(.35,1.,ao);
 bool robot=h.y<9.5;vec3 l=stand(p,robot?uBot:uDog,robot?uFace.x:uFace.y);vec3 blink=vec3(0.,0.,step(.985,sin(uT*(robot?.9:1.1)+(robot?0.:2.))));vec4 k=robot?botSkin(h.y,l,blink):dogSkin(h.y-10.,l,blink);
 if(l.y>.2)col=mix(col,(h.y==5.||h.y==15.)?vec3(2.2,1.75,1.15):IVORY*1.25,clamp(k.a,0.,1.));
 o=vec4(col,t);gl_FragDepth=t/60.;}`;
