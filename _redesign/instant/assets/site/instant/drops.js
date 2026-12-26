/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Thousands of small things. A square each, and inside it the true shape: a drop, a crumb, a ring of cereal, a grain of sugar, a splinter of glass.
import { COMMON } from './light.js';
import { CLEAR } from './things.js';
export const DROP_V = `in vec4 aA,aB,aC; uniform mat4 uVP; uniform vec3 uE; uniform float uT; uniform vec2 uKinds; uniform vec4 uBlow; out vec3 vW; flat out vec3 vC,vD; flat out vec4 vK; flat out float vL;
void main(){float s=uT-aA.w,k=aC.x;float r=aB.w*smoothstep(0.,k<2.5?.045:.004,s);if(k<2.5)r=max(r,min(aB.w,.05)*step(0.,s));vec3 v0=aB.xyz;float yl=aB.w*.55,land=0.;
 vec3 p=aA.xyz+v0*s-vec3(0.,49.05*s*s,0.),v=v0-vec3(0.,98.1*s,0.);
 if(s>0.&&p.y<yl&&v.y<0.){float q=(v0.y+sqrt(max(0.,v0.y*v0.y+196.2*(aA.y-yl))))/98.1;vec3 g=aA.xyz+v0*q-vec3(0.,49.05*q*q,0.);if(abs(g.z)<3.55){p=g;land=s-q;}}
 if(land==0.&&uBlow.w>0.){vec3 g=p-uBlow.xyz;float l=length(g);if(l<uBlow.w)p+=g/max(l,.1)*(uBlow.w-l)*.42;}
 if(s<=0.||k<uKinds.x-.5||k>uKinds.y+.5||p.y<-14.){gl_Position=vec4(2.,2.,2.,1.);vW=vC=vD=vec3(0);vK=vec4(0);vL=0.;return;}
 vec3 z=normalize(uE-p),x=normalize(cross(vec3(0.,1.,.001),z)),y=cross(z,x);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float big=r*(land>0.?1.75:1.42);
 vW=p+(x*q.x+y*q.y)*big+z*r*.0;vC=p;vD=land>0.?vec3(0.,1.,0.):normalize(v);vK=vec4(k,aC.y,aC.z*(land>0.?s-land:s),r);vL=land;gl_Position=uVP*vec4(vW,1.);}`;
export const DROP_F =
  `in vec3 vW; flat in vec3 vC,vD; flat in vec4 vK; flat in float vL; out vec4 o; uniform float uCut; ${COMMON}${CLEAR}
const vec3 LOOPS[4]=vec3[4](vec3(.82,.42,.10),vec3(.80,.16,.12),vec3(.86,.66,.14),vec3(.36,.55,.16));
void main(){vec3 rd=normalize(vW-uE);float r=vK.w,seed=vK.y,k=vK.x;vec3 oc=uE-vC;float pxl=length(oc)*uPx;vec3 N,P;float a=1.;Mat m;
 if(k<2.5){ // liquid: a ball pulled about by its own skin
  float w=.13*sin(vK.z*0.+uT*(170./(.4+r*4.))+seed*6.)*exp(-uT*1.2)+.06,sa=vL>0.?.42:1.+w,sb=vL>0.?1.45:1.-w*.5;if(vL>0.){float g=smoothstep(0.,.03,vL);sa=mix(1.,.42,g);sb=mix(1.,1.45,g);}
  float ia=1./sa,ib=1./sb;vec3 o1=oc*ib+vD*dot(oc,vD)*(ia-ib),d1=rd*ib+vD*dot(rd,vD)*(ia-ib);float dl=length(d1);d1/=dl;float b=dot(o1,d1),c=dot(o1,o1)-b*b,dist=sqrt(max(c,0.));a=sat((r-dist)/(pxl)+.5);if(a<uCut)discard;float h=sqrt(max(r*r-c,0.));vec3 q=o1+d1*(-b-h);vec3 n1=normalize(q);N=normalize(n1*ib+vD*dot(n1,vD)*(ia-ib));P=uE+rd*((-b-h)/dl);
  vec3 V=-rd;float nv=sat(dot(N,V)),F=.02+.98*pow(1.-nv,5.);vec3 R=reflect(rd,N);float sm=vL>0.?.4:1.;
  if(k<.5){vec3 d2=refract(d1,n1,.752);float h2=-2.*dot(d2,n1);vec3 n2=normalize(n1+d2*h2);vec3 d3=refract(d2,-n2,1.33);float Fi=1.;vec3 c2;if(dot(d3,d3)<.01){d3=reflect(d2,-n2);}d3=normalize(d3);c2=env(d3,0.)*1.1;if(d3.z<-.05){vec3 c4=behind(vC,d3,min((vC.z+3.)/-d3.z,40.),2.2);c2=max(c2,c4)+c4*.35;}c2+=uGel*(.35+1.5*smoothstep(-.2,.9,-d3.y*0.-N.y));o=vec4(c2*(1.-F)+env(R,0.)*F+uGel*.10,a);}
  else if(k<1.5){m=Mat(vec3(.92,.90,.85),.16,0.,.45,1.);o=vec4(shade(P,N,V,m,1.,vec3(1.)),a);}
  else{vec3 d2=refract(d1,n1,.752);vec3 n2=normalize(n1-2.*dot(d2,n1)*d2);vec3 d3=refract(d2,-n2,1.33);if(dot(d3,d3)<.01)d3=reflect(d2,-n2);m=Mat(vec3(.98,.19,.003),.10,0.,.75,1.);vec3 c=shade(P,N,V,m,1.,vec3(1.));c+=env(normalize(d3),.25)*vec3(1.,.22,.01)*.45;o=vec4(c,a);}
  o.rgb+=0.;gl_FragDepth=depthOf(vC+rd*0.-rd*h*.6);return;}
 // solid: turned by its own spin
 vec3 ax=normalize(vec3(h11(seed),h11(seed+3.1),h11(seed+5.7))-.5);float an=vK.z+seed;vec3 o1=oc,d1=rd;float cs=cos(an),sn=sin(an);
 #define TURN(v) (v*cs+cross(ax,v)*sn+ax*dot(ax,v)*(1.-cs))
 #define UNTURN(v) (v*cs-cross(ax,v)*sn+ax*dot(ax,v)*(1.-cs))
 o1=UNTURN(o1)/r;d1=UNTURN(d1);float px=pxl/r;float t=max(0.,-dot(o1,d1)-1.5),best=1e9,bt=t;bool hit=false;vec3 p;float sc=h11(seed+9.);
 #define SHAPE(p) (k<3.5?crumb(p,seed):k<4.5?length(vec2(length(p.xz)-.66,p.y))-.30-.035*n4(p*3.+seed).x:k<5.5?cube(p):shard(p,seed))
 for(int i=0;i<22;i++){p=o1+d1*t;float d=SHAPE_(p,k,seed);if(d<px*.4){hit=true;break;}if(d/px<best){best=d/px;bt=t;}t+=d*.85;if(t>-dot(o1,d1)+1.6)break;}
 if(!hit){a=1.-sat(best-.3);t=bt;if(a<uCut)discard;}
 p=o1+d1*t;vec2 e=vec2(.02,0.);float d0=SHAPE_(p,k,seed);N=normalize(vec3(SHAPE_(p+e.xyy,k,seed),SHAPE_(p+e.yxy,k,seed),SHAPE_(p+e.yyx,k,seed))-d0);N=TURN(N);P=uE+rd*t*r;vec3 V=-rd;
 if(k>7.5){m=Mat(vec3(.02),.25,.5,0.,.6);o=vec4(shade(P,N,V,m,1.,vec3(1.))+vec3(1.,.28,.05)*2.2*exp(-uT*0.)*smoothstep(.3,.7,n4(p*2.+seed).x)*exp(-max(0.,uT-.70)*9.),a);}
 else if(k<3.5){float g=n4(p*2.2+seed).y;vec3 c=mix(vec3(.80,.47,.17),vec3(.34,.13,.035),smoothstep(.35,.8,g+sc*.35-.1));c*=.75+.5*n4(p*7.+seed).x;m=Mat(c,.72,0.,.35,0.);o=vec4(shade(P,N,V,m,.55+.45*smoothstep(.4,.95,length(p)),vec3(1.)),a);}
 else if(k<4.5){vec3 c=LOOPS[int(mod(seed*7.,4.))];float g=n4(p*9.+seed).x;c*=.72+.5*g;m=Mat(c,.55,0.,.3,.25);float ao=smoothstep(.2,.75,length(p.xz)+abs(p.y));o=vec4(shade(P,N,V,m,mix(.45,1.,ao),vec3(1.)),a);}
 else if(k<5.5){m=Mat(vec3(.86,.88,.92),.12,0.,.55,1.);vec3 d2=refract(rd,N,.65);o=vec4(shade(P,N,V,m,1.,vec3(1.))*.75+env(d2,.1)*.5,a);}
 else{float nv=abs(dot(N,V)),F=.05+.95*pow(1.-nv,4.);float edge=smoothstep(.10,.02,abs(shardEdge(p,seed)));vec3 c=env(reflect(rd,N),0.)*F*1.3+env(rd,0.)*.06+edge*(env(refract(rd,N,.66),.2)*.8+vec3(.10,.16,.15));o=vec4(c,a*mix(.5,1.,max(edge,F)));}
 gl_FragDepth=depthOf(P);}`
    .replace(/#define SHAPE\(p\)[^\n]*\n/, '')
    .replace(
      'void main(){',
      `float crumb(vec3 p,float s){vec3 q=p/vec3(1.,.55+.4*h11(s+2.),.6+.4*h11(s+4.));return (length(q)-.80-.55*(n4(p*1.6+s).x-.5)-.22*(n4(p*4.3+s).y-.5))*.48;}
float cube(vec3 p){vec3 q=abs(p)-vec3(.62,.54,.70);return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.035;}
float shardEdge(vec3 p,float s){float a=h11(s)*6.28,d=-1e3;for(int i=0;i<4;i++){float b=a+float(i)*1.57+h11(s+float(i))*1.1;d=max(d,dot(p.xz,vec2(cos(b),sin(b)))-(.34+.6*h11(s*3.+float(i))));}return d;}
float shard(vec3 p,float s){float c=p.y-.22*dot(p.xz,p.xz)+.08;return max(shardEdge(p,s),abs(c)-.028)*.8;}
float SHAPE_(vec3 p,float k,float s){return k<3.5?crumb(p,s):k<4.5?(length(vec2(length(p.xz)-.66,p.y))-.30-.05*(n4(p*4.+s).x-.5))*.9:k<5.5?cube(p):shard(p,s);}
void main(){`,
    );
