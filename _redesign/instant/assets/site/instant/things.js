/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things on the table. Each is a shape described by one function and traced inside its own box, so every edge is a true curve.
import { COMMON } from './light.js';
export const BOX_V = `uniform mat4 uVP,uM; uniform vec3 uC,uH; out vec3 vW; void main(){int b=1<<gl_VertexID;vec3 p=vec3((0x287a&b)!=0,(0x02af&b)!=0,(0x31e3&b)!=0)*2.-1.;vec4 w=uM*vec4(uC+p*uH,1.);vW=w.xyz;gl_Position=uVP*w;}`;
export const HEAD = (
  steps,
  pace,
) => `in vec3 vW; out vec4 o; uniform mat4 uM,uMi; uniform vec3 uC,uH; uniform float uCut,uFine; uniform vec4 uA,uB; ${COMMON}
#define STEPS ${steps}
#define PACE ${pace.toFixed(3)}
int id;vec3 loc;
float box(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float k=sat(dot(q,d)/dot(d,d));return length(q-d*k)-mix(r,s,k);}
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
void put(inout float d,float e,int i){if(e<d){d=e;id=i;}}
`;
const TAIL = `
vec3 nrm(vec3 p,float h){vec2 e=vec2(h,-h);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float hush(vec3 p,vec3 n){float a=1.;for(int i=1;i<5;i++){float h=.05*float(i*i)*.55+.02;a-=(h-map(p+n*h))*.62/float(i);}return clamp(a,.04,1.);}
float dark(vec3 p,vec3 l){if(uFine<.5)return 1.;float s=1.,t=.05;for(int i=0;i<14;i++){float d=map(p+l*t);s=min(s,10.*d/t);t+=clamp(d,.04,.4);if(s<.02||t>4.)break;}return sat(s);}
bool cross_(vec3 ro,vec3 rd,out float a,out float b){vec3 m=1./rd,n=m*(ro-uC),k=abs(m)*uH,t1=-n-k,t2=-n+k;a=max(max(max(t1.x,t1.y),t1.z),0.);b=min(min(t2.x,t2.y),t2.z);return a<b;}
bool march(vec3 ro,vec3 rd,float a,float b,out float t,out float cov){t=a;float best=1e9,bt=a;cov=1.;for(int i=0;i<STEPS;i++){vec3 p=ro+rd*t;float d=map(p),px=t*uPx;if(d<px*.35)return true;if(d/px<best){best=d/px;bt=t;}t+=d*PACE;if(t>b)break;}t=bt;cov=1.-sat(best-.35);return cov>.02;}`;
const SOLID = `
void main(){vec3 ro=(uMi*vec4(uE,1.)).xyz,rd=normalize(mat3(uMi)*(vW-uE));float a,b,t,cov;if(!cross_(ro,rd,a,b))discard;if(!march(ro,rd,a,b,t,cov)||cov<uCut)discard;
 vec3 p=ro+rd*t;map(p);int i=id;vec3 lc=loc;vec3 n=nrm(p,max(.004,t*uPx*.7));float ao=hush(p,n);id=i;loc=lc;mat3 R=mat3(uM),Ri=mat3(uMi);vec3 w=(uM*vec4(p,1.)).xyz,N=R*n,V=-(R*rd);
 vec3 sh=vec3(dark(p+n*.01,Ri*L1),dark(p+n*.01,Ri*L2),1.);id=i;loc=lc;o=vec4(paint(p,n,w,N,V,ao,sh,R),cov);gl_FragDepth=depthOf(w);}`;
export const solid = (map, paint, steps = 60, pace = 0.85) => HEAD(steps, pace) + map + TAIL + paint + SOLID;

export const BALL = solid(
  `float map(vec3 p){return length(p)-.45;}`,
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){vec3 q=normalize(p);float f=q.z-1.02*(q.x*q.x-q.y*q.y),g=length(vec3(-2.04*q.x,2.04*q.y,1.));float s=abs(f)/g;float line=smoothstep(.060,.042,s);
 float u=n4(p*34.).x,v=n4(p*vec3(80.)).y;vec3 b=vec3(n4(p*30.).x,n4(p*30.+9.).y,n4(p*30.+21.).z)-.5;n=normalize(n+b*mix(.75,.12,line)+(n4(p*9.).xyz-.5)*.18);vec3 c=mix(vec3(.62,.80,.035)*(.55+.75*u*v*2.),vec3(.88,.88,.80),line);c*=1.-.45*smoothstep(.075,.055,s)*(1.-line);
 float rim=pow(1.-sat(dot(N,V)),2.5);return shade(w,R*n,V,Mat(c,.95,0.,.45,0.),1.,sh)+c*rim*(C1*sat(dot(N,L1)+.55)+C2*sat(dot(N,L2)+.55))*1.6;}`,
  24,
  1,
);

// a bowl of milk. uA.x is how long ago the ball went in
export const BOWL = solid(
  `
float map(vec3 p){id=0;vec3 q=p-vec3(0.,1.92,0.);float d=abs(length(q)-1.925)-.045;d=max(d,p.y-.98);d=min(d,tor(p-vec3(0.,.975,0.),1.685,.062));d=smin(d,cyl(p-vec3(0.,.055,0.),.74,.055)-.01,.08);
 float s=uA.x,rr=length(p.xz);float e=1e3;vec3 m=p-vec3(uB.x,.74,uB.y);float r=length(m.xz),a=atan(m.z,m.x);
 float R=.42+.78*(1.-exp(-s*15.)),up=clamp(1.-pow((s-.125)/.150,2.),0.,1.),h=1.55*up;if(s<=0.)h=0.;
 float lev=0.;if(s>0.){lev=.16*exp(-pow((r-R)/.20,2.))*sat(up*3.)-.22*sat(1.-r/R)*sat(up*2.)+.035*sin(r*17.-s*95.)*exp(-abs(r-R-.3)*1.6)*sat(s*30.)*exp(-s*2.5);}else lev=.0;
 e=max((m.y-lev)*.8,length(q)-1.90);
 if(h>.02&&r<2.3){float wob=1.+.055*sin(a*5.+1.)+.05*sin(a*9.+s*12.)+.03*sin(a*17.);float H=h*wob,y=sat(m.y/H),Rw=R+.50*y*y*(.35+s*4.)+.025*sin(a*8.+m.y*3.);float th=mix(.075,.026,y);float w=max(abs(r-Rw)*.86-th,m.y-H);w=max(w,-m.y-.25);
  vec2 rim=vec2(r-(R+.50*(.35+s*4.)+.025*sin(a*8.+H*3.)),m.y-H);w=smin(w,(length(rim)-.052-.018*sin(a*21.))*.8,.05);
  const float M=19.;float st=6.28318/M,i0=floor(a/st+.5);for(int j=-1;j<2;j+=1){float i=mod(i0+float(j),M),k=h11(i+3.),k2=h11(i*1.7+11.);float an=(i0+float(j))*st+(k-.5)*.13;float Ha=h*(1.+.055*sin(an*5.+1.)+.05*sin(an*9.+s*12.)+.03*sin(an*17.)),Ra=R+.50*(.35+s*4.)+.025*sin(an*8.+Ha*3.);vec3 c=vec3(cos(an),0.,sin(an));float L=(.10+.52*k)*smoothstep(.02,.11,s)*(1.+s*2.2);vec3 A=c*Ra+vec3(0.,Ha-.02,0.),B=A+(c*(.50+.25*k2)+vec3(0.,1.,0.))*L;
   float f=cap(m,A,B,.055,.026);f=smin(f,length(m-B)-(.062+.045*k2),.07);w=smin(w,f,.10);if(k>.35){vec3 D=B+(c*.55+vec3(0.,.9,0.))*(.10+.45*k2)*smoothstep(.05,.13,s);w=min(w,length(m-D)-(.045+.035*k));}}
  e=smin(e,w*.8,.12);}
 // when the crown has gone back in, the middle stands up
 float s2=s-.215;if(s2>0.){float jh=2.75*clamp(1.-pow((s2-.135)/.165,2.),0.,1.);if(jh>.05){float y=sat(m.y/jh);float jr=.19*pow(1.-y,1.6)+.052+.012*sin(m.y*9.-s*60.);float j=max(r-jr,abs(m.y-jh*.5)-jh*.5);j=smin(j,length(m-vec3(.01,jh,0.))-.135,.10);float jt=jh+.30+.9*max(0.,s2-.05);j=min(j,length((m-vec3(.03,jt,.01))*vec3(1.,.9,1.))-.115);e=smin(e,j*.75,.32);}}
 put(d,e,1);return d;}`,
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){if(id==1){vec3 c=vec3(.93,.915,.87);float back=pow(sat(dot(-V,L1)*.5+.5),3.)+pow(sat(dot(-V,L2)*.5+.5),3.);float thin=smoothstep(.78,1.7,p.y);return shade(w,N,V,Mat(c,.11,0.,.55,1.),ao,mix(sh,vec3(1.),.35))+c*vec3(1.,.93,.82)*thin*back*.20*ao;}
 float rim=smoothstep(.895,.91,p.y);vec3 c=mix(vec3(.80,.81,.79),vec3(.018,.060,.30),rim);float chip=smoothstep(.71,.74,n4(p*3.1+2.).x*.6+n4(p*9.).y*.4)*rim;c=mix(c,vec3(.03,.025,.022),chip);return shade(w,N,V,Mat(c,mix(.10,.5,chip),0.,0.,1.-chip),ao,sh);}`,
  80,
  0.74,
);

export const TOASTER = solid(
  `
float map(vec3 p){id=0;vec3 q=p-vec3(0.,1.02,0.);float d=box(q,vec3(1.52,.86,.82),.40);d=smax(d,p.y-1.80,.06);float s=min(box(p-vec3(0.,1.9,.28),vec3(1.12,.9,.13),.05),box(p-vec3(0.,1.9,-.28),vec3(1.12,.9,.13),.05));if(-s>d){d=-s;id=1;}
 put(d,box(p-vec3(0.,.14,0.),vec3(1.40,.10,.72),.06),2);put(d,box(p-vec3(1.52,1.0,0.),vec3(.03,.52,.055),.01),2);put(d,box(p-vec3(1.70,uA.x,0.),vec3(.17,.075,.24),.05),3);
 vec3 f=vec3(abs(p.x)-1.1,p.y-.03,abs(p.z)-.55);put(d,cyl(f,.10,.04),2);vec3 k=p-vec3(-.95,.62,.82);put(d,length(vec2(length(k.xy)-.17,0.))*0.+max(length(k.xy)-.19,abs(k.z)-.08)-.012,3);
 if(p.y>.4&&p.y<1.75&&abs(p.x)<1.05){vec3 g=p;g.y=mod(p.y,.16)-.08;float wz=min(abs(abs(p.z-.28)-.115),abs(abs(p.z+.28)-.115));put(d,length(vec2(g.y,wz))-.012,4);}return d;}`,
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){vec3 hot=vec3(1.,.24,.035)*uA.y;if(id==4)return hot*7.;if(id==1){float dp=sat((1.8-p.y)/1.4);return shade(w,N,V,Mat(vec3(.32,.30,.28),.45,1.,0.,0.),ao*.5,sh*.3)*.5+hot*(.35+1.1*dp)*(.6+.4*sin(p.y*39.));}
 if(id==2)return shade(w,N,V,Mat(vec3(.02),.35,0.,0.,.4),ao,sh);if(id==3)return shade(w,N,V,Mat(vec3(.045,.012,.010),.22,0.,0.,1.),ao,sh);
 float br=n4(vec3(p.x*1.1,p.y*46.,p.z*2.)).x;N=normalize(N+(R*vec3(0.,1.,0.))*(br-.5)*.012);float smear=smoothstep(.55,.9,fb(p*1.6+3.));return shade(w,N,V,Mat(vec3(.86,.87,.88),.035+.10*smear,1.,0.,0.),mix(ao,1.,.45),mix(sh,vec3(1.),.5));}`,
  70,
  0.85,
);

export const TOAST = solid(
  `
float crust(vec2 q){float d=length(max(abs(q-vec2(0.,-.10))-vec2(.66,.62)+.16,0.))-.16;vec2 a=vec2(abs(q.x)-.42,q.y-.50);return smin(d,length(a*vec2(.92,1.12))-.36,.16);}
float map(vec3 p){id=0;float c=crust(p.xy)+.03*(n4(p*2.1).x-.5);loc=vec3(c,0.,0.);float face=.115+.012*n4(p*9.).x-.05*smoothstep(.62,.86,n4(p*vec3(7.,7.,3.)+4.).y)-.02*smoothstep(.0,-.12,c)+.018*smoothstep(-.10,-.02,c);vec2 w=vec2(c,abs(p.z)-face);float d=min(max(w.x,w.y),0.)+length(max(w,0.))-.045;
 if(uB.x>.5){vec3 b=p-vec3(.06,.04,.19);b.xy=rot(.3)*b.xy;put(d,smin(box(b,vec3(.26,.22,.07),.05),max(length(b.xy-vec2(.03,-.12))-.36-.06*sin(atan(b.y,b.x)*5.),abs(b.z+.05)-.03),.06),1);}return d*.8;}`,
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){if(id==1)return shade(w,N,V,Mat(vec3(.95,.72,.20),.13,0.,.5,1.),ao,sh);float c=loc.x,edge=smoothstep(-.10,-.015,c),g=fb(p*vec3(2.1,2.1,1.)+uB.y),h=n4(p*11.+uB.y).x;float brown=sat(g*1.25-.22+edge*.5);float bars=smoothstep(.30,.48,abs(fract(p.y*3.05+.2)-.5));brown=sat(brown+bars*.14-.02);
 vec3 a=mix(vec3(.90,.62,.30),vec3(.50,.20,.055),brown);a=mix(a,vec3(.17,.062,.022),smoothstep(.72,1.,brown));a=mix(a,vec3(.30,.115,.035),smoothstep(-.03,.01,c));a*=.70+.55*h;return shade(w,N,V,Mat(a,.75,0.,.28,0.),ao,sh);}`,
  60,
  0.8,
);

// the studio's bomb, sitting in its saucer
export const BOMB = solid(
  `
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)));}
vec3 rope(float k){return vec3(.42+.10*k+.44*k*k,2.02+.62*k-.42*k*k,.05+.18*k);}
float map(vec3 p){id=0;vec3 q=p-vec3(0.,1.24,0.);float d=length(q)-.92;vec3 c=q;c.xy=rot(.42)*c.xy;put(d,cyl(c-vec3(0.,.93,0.),.30,.13)-.025,1);
 float e=1e3,kk=0.;for(int i=0;i<7;i++){float a=float(i)/7.,b=float(i+1)/7.;if(a>uA.x)break;b=min(b,uA.x);vec3 A=rope(a),B=rope(b),h=p-A,g=B-A;float s=sat(dot(h,g)/dot(g,g)),f=length(h-g*s)-.058;if(f<e){e=f;kk=a+(b-a)*s;}}loc.x=kk;put(d,e*.8,2);
 float r=length(p.xz);float pl=max(abs(p.y-.07-.26*smoothstep(.85,1.62,r))-.035,r-1.62);pl=min(pl,cyl(p-vec3(0.,.04,0.),.72,.04));put(d,pl*.8,3);return d;}`,
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){if(id==2){float tw=sin(loc.x*120.+atan(p.z,p.x)*2.);return shade(w,N,V,Mat(vec3(.62,.50,.32)*(.7+.3*tw),.9,0.,.3,0.),ao,sh);}
 if(id==3){float r=length(p.xz);vec3 c=mix(vec3(1.,.105,.010),vec3(.90,.87,.79),smoothstep(1.19,1.21,r));return shade(w,N,V,Mat(c,.12,0.,0.,1.),ao,sh);}
 if(id==1)return shade(w,N,V,Mat(vec3(.035),.28,.6,0.,.6),ao,sh);
 vec3 q=p-vec3(0.,1.24,0.);float ck=0.;if(q.z>0.){vec2 f=q.xy;float s=min(min(seg(f,vec2(.52,.40),vec2(.30,.16)),seg(f,vec2(.30,.16),vec2(.44,.02))),min(seg(f,vec2(.44,.02),vec2(.16,-.20)),min(seg(f,vec2(.30,.16),vec2(.10,.20)),seg(f,vec2(.44,.02),vec2(.62,-.10)))));ck=smoothstep(.034,.018,s);}
 vec3 c=mix(vec3(.010,.010,.012),vec3(.92,.88,.78),ck);return shade(w,N,V,Mat(c,mix(.10,.5,ck),0.,0.,1.-ck),ao,sh)+ck*vec3(1.,.55,.18)*uA.y;}`,
  60,
  0.9,
);

// the cat. Joints come from outside; the coat is stood on end by uA.x
export const CAT =
  HEAD(76, 0.72) +
  `uniform vec4 uJ[21];
#define Jn(i) uJ[i].xyz
float eyeL(vec3 h){return length(h-vec3(.300,.075,.165))-.118;}
vec3 headOf(vec3 p){vec3 q=p-Jn(4);q.xz=rot(uB.x)*q.xz;q.xy=rot(uB.y)*q.xy;return q;} // nose towards +x
float skin(vec3 p){vec3 h=headOf(p);float d=length((h-vec3(-.02,.02,0.))*vec3(1.02,1.05,.92))-.405;vec3 m=vec3(h.x,h.y,abs(h.z));d=smin(d,length((m-vec3(.31,-.115,.075))*vec3(.85,1.05,1.))-.130,.12);d=smin(d,length(m-vec3(.12,-.13,.20))-.20,.14);
 vec3 e=m-vec3(-.06,.36,.25);e.yz=rot(-.42-uB.z*.45)*e.yz;e.xy=rot(uB.z*.45)*e.xy;float ear=max(max(abs(e.z)-.17*(1.-sat((e.y+.05)/.42)),abs(e.x)-.045),abs(e.y-.13)-.21);ear=max(ear,-(length((e-vec3(.075,.08,0.))*vec3(1.,.55,1.))-.095));d=smin(d,ear*.8,.05);
 float b=cap(p,Jn(0),Jn(1),.50,.47);b=smin(b,cap(p,Jn(1),Jn(2),.47,.45),.20);b=smin(b,cap(p,Jn(2),Jn(3),.40,.31),.20);b=smin(b,cap(p,Jn(3),Jn(4),.30,.28),.16);d=smin(d,b,.12);
 float l=smin(cap(p,Jn(2)+vec3(0.,-.05,.12),Jn(5),.30,.19),cap(p,Jn(5),Jn(6),.18,.12),.08);l=smin(l,cap(p,Jn(6),Jn(7),.115,.10),.05);l=smin(l,length((p-Jn(7)-vec3(.05,-.015,0.))*vec3(.85,1.2,1.))-.135,.06);d=smin(d,l,.14);
 l=smin(cap(p,Jn(2)+vec3(0.,-.05,-.12),Jn(8),.30,.19),cap(p,Jn(8),Jn(9),.18,.12),.08);l=smin(l,cap(p,Jn(9),Jn(10),.115,.10),.05);l=smin(l,length((p-Jn(10)-vec3(.05,-.015,0.))*vec3(.85,1.2,1.))-.135,.06);d=smin(d,l,.14);
 l=smin(cap(p,Jn(0)+vec3(0.,-.02,.14),Jn(11),.36,.26),cap(p,Jn(11),Jn(12),.23,.13),.10);l=smin(l,cap(p,Jn(12),Jn(13),.115,.09),.05);l=smin(l,length((p-Jn(13)-vec3(.05,-.01,0.))*vec3(.8,1.2,1.))-.130,.06);d=smin(d,l,.16);
 l=smin(cap(p,Jn(0)+vec3(0.,-.02,-.14),Jn(14),.36,.26),cap(p,Jn(14),Jn(15),.23,.13),.10);l=smin(l,cap(p,Jn(15),Jn(16),.115,.09),.05);l=smin(l,length((p-Jn(16)-vec3(.05,-.01,0.))*vec3(.8,1.2,1.))-.130,.06);d=smin(d,l,.16);
 float w=.10+.11*uA.x;l=smin(cap(p,Jn(0)+vec3(-.25,.1,0.),Jn(17),.18,w),cap(p,Jn(17),Jn(18),w,w*1.05),.10);l=smin(l,cap(p,Jn(18),Jn(19),w*1.05,w),.10);l=smin(l,cap(p,Jn(19),Jn(20),w,w*.55),.10);return smin(d,l,.10);}
// which way the hair lies: from the nose back, and down each leg
vec3 lie(vec3 p){vec3 s=vec3(1e-5);
#define BONE(a,b,c) {vec3 q=p-Jn(a),d=Jn(b)-Jn(a);float k=sat(dot(q,d)/dot(d,d));float l=length(q-d*k)/c;s+=normalize(d)/pow(l+.05,5.);}
 BONE(4,3,1.3)BONE(3,2,1.3)BONE(2,1,1.5)BONE(1,0,1.5)for(int i=5;i<17;i+=3){BONE((i<11?2:0),i,1.)BONE(i,i+1,.8)BONE(i+1,i+2,.6)}BONE(0,17,.8)BONE(17,18,.6)BONE(18,19,.6)BONE(19,20,.6)return normalize(s);}
float map(vec3 p){id=0;float d=skin(p);vec3 h=headOf(p);loc=h;if(d<.30){vec3 m=vec3(h.x,h.y,abs(h.z));float near=sat(length(h)-.35);float a=n4(p*17.+3.).x,b=n4(p*41.).y;float f=a*.5+b*.5;float bald=smoothstep(.24,.10,length(m-vec3(.34,-.05,.10)));d-=mix(.012,.060*(.25+.75*uA.x),near)*(f-.25)*(1.-bald);}
 vec3 m=vec3(h.x,h.y,abs(h.z));float e=length(m-vec3(.268,.085,.158))-.112;put(d,e,1);put(d,length((h-vec3(.435,-.070,0.))*vec3(1.,1.25,.85))-.035,2);
 if(length(h)<1.1){float k=1e3;for(int i=0;i<3;i++){float s=float(i)-1.;k=min(k,cap(m,vec3(.37,-.13+s*.02,.12),vec3(.40+s*.06,-.12+s*.13,.74),.006,.0015));}put(d,k,3);}return d;}` +
  TAIL +
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){vec3 h=loc,m=vec3(h.x,h.y,abs(h.z));
 if(id==1){vec3 q=normalize(m-vec3(.268,.085,.158));vec3 ax=normalize(vec3(.86,.02+uB.w*.12,.42));float a=acos(sat(dot(q,ax)));float pu=mix(.42,.88,uA.y);vec3 iris=mix(vec3(.95,.62,.05),vec3(.50,.80,.10),smoothstep(pu,1.25,a))*(.65+.6*n4(vec3(atan(q.y,q.z)*6.,a*2.,1.)).x);vec3 c=mix(vec3(.004),iris,smoothstep(pu-.03,pu+.03,a));c=mix(c,vec3(.006),smoothstep(1.20,1.30,a));float glow=smoothstep(pu,.0,a)*uA.z;return shade(w,N,V,Mat(c,.05,0.,.1,1.),1.,vec3(1.))+iris*.30*smoothstep(1.25,1.1,a)*smoothstep(pu-.03,pu+.03,a)+vec3(.10,.75,.42)*glow*.55;}
 if(id==2)return shade(w,N,V,Mat(vec3(.62,.24,.22),.4,0.,.4,.4),ao,sh);if(id==3)return vec3(1.)*(.35+.6*sat(dot(N,L1)+.6));
 // black, with a white bib, chin and four white socks
 float sock=1e3;for(int i=0;i<4;i++){int k=7+i*3;sock=min(sock,cap(p,Jn(k),mix(Jn(k),Jn(k-1),.62),.17,.15));}float bib=max(length((p-mix(Jn(2),Jn(3),.45)-vec3(.22,-.30,.0))*vec3(1.,.8,1.1))-.42,-10.);float face=length((m-vec3(.42,-.17,.03))*vec3(1.,1.1,1.25))-.20;float edge=(n4(p*vec3(9.,17.,17.)).x-.5)*.10;float wh=smoothstep(.02,-.03,min(min(sock,bib),face)+edge);
 vec2 e_=vec2(.02,-.02);n=normalize(e_.xyy*skin(p+e_.xyy)+e_.yyx*skin(p+e_.yyx)+e_.yxy*skin(p+e_.yxy)+e_.xxx*skin(p+e_.xxx));N=R*n;vec3 fw=lie(p),f1=normalize(cross(fw,abs(fw.z)<.8?vec3(0.,0.,1.):vec3(0.,1.,0.))),f2=cross(fw,f1);vec3 hc=vec3(dot(p,fw),dot(p,f1),dot(p,f2))+(n4(p*3.).xyz-.5)*vec3(0.,.07,.07);
 vec4 ha=n4(hc*vec3(5.,52.,52.)),hb=n4(hc*vec3(2.6,21.,21.)+5.);float str=ha.x*.6+hb.x*.4,st2=smoothstep(.25,.75,hb.y*.55+ha.y*.45);N=normalize(N+R*(f1*(ha.z-.5)+f2*(ha.w-.5))*.95+R*(f1*(hb.z-.5)+f2*(hb.w-.5))*.75);vec3 c=mix(vec3(.0075,.0065,.0070)*(.5+1.1*str),vec3(.84,.80,.75)*(.62+.45*str),wh);vec3 e=m-vec3(-.02,.45,.26);float ie=smoothstep(.15,.05,length(e*vec3(1.,.7,1.)))*step(.0,h.x+.05)*step(.35,h.y);c=mix(c,vec3(.42,.17,.14),ie*.7);
 vec3 T=normalize(R*fw+N*.18);float rim=pow(1.-sat(dot(N,V)),2.2);vec3 s=shade(w,N,V,Mat(c,.62,0.,mix(.15,.45,wh),0.),ao,sh);
 float k1=sqrt(max(0.,1.-pow(dot(T,normalize(L1+V)),2.))),k2=sqrt(max(0.,1.-pow(dot(T,normalize(L2+V)),2.)));vec3 sheen=(C1*pow(k1,26.)*sat(dot(N,L1)+.35)*sh.x+C2*pow(k2,26.)*sat(dot(N,L2)+.35)*sh.y)*(.05+.42*st2*str);
 return s+sheen*mix(1.,.4,wh)+(C1*sat(dot(N,L1)+.62)+C2*sat(dot(N,L2)+.62))*rim*(.14+.62*st2)*mix(.5,.8,wh)*ao;}` +
  SOLID;

// clear things: what is behind them has already been drawn, and is seen bent
export const CLEAR = `uniform sampler2D tC; uniform vec2 uR; uniform float uLow;
vec3 behind(vec3 w,vec3 d,float far,float lod){if(uLow>.5)return env(d,.05)*.9;vec4 c=uVP*vec4(w+d*far,1.);vec2 u=c.xy/c.w*.5+.5;vec3 e=env(d,.05);if(c.w<=0.)return e;vec2 k=smoothstep(vec2(-.02),vec2(.03),u)*smoothstep(vec2(1.02),vec2(.97),u);return mix(e,min(textureLod(tC,clamp(u,.001,.999),lod).rgb,vec3(20.)),k.x*k.y);}
`;
const GLASS = `
void main(){vec3 ro=(uMi*vec4(uE,1.)).xyz,rd=normalize(mat3(uMi)*(vW-uE));float a,b,t,cov;if(!cross_(ro,rd,a,b))discard;if(!march(ro,rd,a,b,t,cov)||cov<uCut)discard;
 vec3 p=ro+rd*t;map(p);int i=id;vec3 n=nrm(p,max(.004,t*uPx*.7));mat3 R=mat3(uM);vec3 w=(uM*vec4(p,1.)).xyz,N=R*n,V=-(R*rd),D=R*rd;float nv=sat(dot(N,V));id=i;
 vec3 c;if(solid_(i)){float ao=hush(p,n);c=paint(p,n,w,N,V,ao,vec3(1.),R);}
 else{float F=.04+.96*pow(1.-nv,5.);vec3 d=refract(D,N,.72);vec3 bg=behind(w,mix(D,d,uB.w),5.,.6);float cv;vec3 q;float tt;c=bg*tint(p,nv);if(inner(p,rd,tt)){q=p+rd*tt;map2(q);int j=id2;vec3 m=nrm2(q);vec3 s=paint2(q,m,(uM*vec4(q,1.)).xyz,R*m,V,j,R);c=s*(.90-.25*F);}
  // the far wall of the glass, and the two bright lines down its sides
  c+=env(reflect(D,N),0.)*F*1.15;c+=env(normalize(mix(d,-N,.35)),.03)*pow(1.-nv,2.2)*.50;}
 o=vec4(c,cov);gl_FragDepth=depthOf(w);}`;
const INNER = `
int id2;float map2(vec3 p);
vec3 nrm2(vec3 p){vec2 e=vec2(.006,-.006);return normalize(e.xyy*map2(p+e.xyy)+e.yyx*map2(p+e.yyx)+e.yxy*map2(p+e.yxy)+e.xxx*map2(p+e.xxx));}
bool inner(vec3 p,vec3 rd,out float t){t=.02;for(int i=0;i<34;i++){float d=map2(p+rd*t);if(d<.004)return true;t+=d*.85;if(t>3.2)break;}return false;}
`;
const clear = (map, inside, paint, steps = 60, pace = 0.85) =>
  HEAD(steps, pace) + CLEAR + map + TAIL + INNER + inside + paint + GLASS;

// a tumbler. uA: how full, how it tilts in there (x,z), which drink (0 water, 1 juice)
export const TUMBLER = clear(
  `float wall(vec3 p){float r=length(p.xz),R=.60+.10*p.y/2.4;float o=max(r-R,abs(p.y-1.2)-1.2);return o;}
float map(vec3 p){id=0;float r=length(p.xz),R=.62+.055*p.y;float o=smax(r-R,abs(p.y-1.22)-1.22,.05);float in_=smax(r-(R-.055),.22-p.y,.05);return max(o,-in_)*.9;}`,
  `
float map2(vec3 p){id2=0;float r=length(p.xz),R=.62+.055*p.y;float lv=.22+uA.x*1.9+uA.y*p.x+uA.z*p.z+.02*sin(p.x*9.+uT*70.)*uB.x;return smax(smax(r-(R-.058),.225-p.y,.05),p.y-lv,.03);}
bool solid_(int i){return false;}vec3 tint(vec3 p,float nv){return mix(vec3(.70,.80,.80),vec3(.95,.98,.98),smoothstep(.0,.55,nv))*(p.y<.24?.75:1.);}
vec3 paint2(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,int j,mat3 R){if(uA.w<.5){vec3 d=-V;vec3 k=normalize(vec3(-d.x*.9-N.x*.9,d.y,d.z));float F=.03+.6*pow(1.-sat(dot(N,V)),4.);float top=smoothstep(.6,.95,n.y);return behind(w,normalize(mix(k,refract(d,N,.75),.35)),5.,.4)*vec3(.92,.98,1.)+env(reflect(d,N),.02)*(F+top*.25)+uGel*.06;}
 return shade(w,N,V,Mat(vec3(.98,.20,.004),.12,0.,.7,.8),1.,vec3(1.))+vec3(.9,.22,.0)*.10;}`,
  `vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){return vec3(0);}`,
  60,
  0.9,
);

// the sugar jar. uA.x how full, uA.y the slope the sugar has slid to
export const JAR = clear(
  `float map(vec3 p){id=0;float r=length(p.xz);float R=.86-.26*smoothstep(1.92,2.30,p.y);float o=smax(r-R,abs(p.y-1.25)-1.25,.10);float in_=smax(r-(R-.07),.10-p.y,.10);float d=max(o,-in_)*.85;d=min(d,tor(p-vec3(0.,2.42,0.),.60,.065));float wire=tor(p-vec3(0.,2.16,0.),.635,.022);put(d,wire,1);put(d,cap(p,vec3(-.64,2.16,0.),vec3(-.78,1.72,0.),.022,.022),1);put(d,cap(p,vec3(-.70,2.2,.0),vec3(-.80,2.42,.0),.03,.03),1);return d;}`,
  `
float map2(vec3 p){id2=0;float r=length(p.xz);float R=.86-.26*smoothstep(1.92,2.30,p.y);float lv=.12+uA.x*1.7+uA.y*p.x+.10*(fb(p*1.7)-.5);return smax(smax(r-(R-.075),.105-p.y,.10),(p.y-lv)*uB.z,.04)-.006*n4(p*30.).x;}
bool solid_(int i){return i==1;}vec3 tint(vec3 p,float nv){return mix(vec3(.62,.74,.72),vec3(.93,.97,.96),smoothstep(.0,.55,nv));}
vec3 paint2(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,int j,mat3 R){float g=n4(p*38.).x,g2=n4(p*70.).y;N=normalize(N+(n4(p*44.).xyz-.5)*.7);float sp=smoothstep(.80,.90,n4(p*52.+dot(V,vec3(3.))).z);return shade(w,N,V,Mat(vec3(.86,.85,.83)*(.62+.5*g),.6,0.,.5,0.),.8,vec3(1.))+sp*vec3(1.,1.,1.1)*1.2;}`,
  `vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){return shade(w,N,V,Mat(vec3(.75,.76,.78),.18,1.,0.,0.),ao,sh);}`,
  64,
  0.85,
);

// the bulb on its cord. uA.x: glass still there, uA.y: how hot the wire is
export const BULB = clear(
  `float map(vec3 p){id=0;float d=1e3;if(uA.x>.5){float r=length(p.xz);float g=length(p-vec3(0.,-1.02,0.))-.62;g=smin(g,cap(p,vec3(0.,-.62,0.),vec3(0.,-.10,0.),.34,.23),.26);d=g;}
 put(d,cyl(p-vec3(0.,.10,0.),.245+.012*sin(p.y*70.),.20)-.01,1);put(d,cyl(p-vec3(0.,.48,0.),.29,.24)-.05,2);put(d,cap(p,vec3(0.,.7,0.),vec3(0.,1.02,0.),.12,.05),2);put(d,length(p.xz+.02*vec2(sin(p.y*1.3),0.))-.034+max(0.,.9-p.y)*9.,3);
 if(uA.x<.5){float r=length(p.xz);float a=atan(p.z,p.x);put(d,max(abs(r-.235-.25*max(0.,-p.y))-.012,max(p.y+.06,-p.y-.30-.12*sin(a*3.)-.09*sin(a*7.+1.)))*.7,0);put(d,min(cap(p,vec3(0.,-.1,0.),vec3(0.,-.62,0.),.05,.035),min(cap(p,vec3(0.,-.62,0.),vec3(.22,-1.02,0.),.011,.011),cap(p,vec3(0.,-.62,0.),vec3(-.22,-1.02,0.),.011,.011))),4);float x=p.x;put(d,max(length(vec2(p.y+1.02-.05*cos(x*7.)-.025*sin(x*110.),p.z-.025*cos(x*110.)))-.013,abs(x)-.22)*.5,5);}return d;}`,
  `
float map2(vec3 p){id2=0;float d=cap(p,vec3(0.,-.1,0.),vec3(0.,-.62,0.),.06,.035);d=min(d,min(cap(p,vec3(0.,-.62,0.),vec3(.22,-1.02,0.),.012,.012),cap(p,vec3(0.,-.62,0.),vec3(-.22,-1.02,0.),.012,.012)));float x=p.x,f=max(length(vec2(p.y+1.02-.05*cos(x*7.)-.025*sin(x*110.),p.z-.025*cos(x*110.)))-.014,abs(x)-.22)*.5;if(f<d){d=f;id2=1;}return d;}
bool solid_(int i){return i>0;}vec3 tint(vec3 p,float nv){return mix(vec3(.75,.72,.66),vec3(.97),smoothstep(0.,.5,nv));}
vec3 paint2(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,int j,mat3 R){if(j==1)return vec3(1.,.50,.14)*uA.y*46.;return shade(w,N,V,Mat(vec3(.5,.52,.5),.2,0.,.4,1.),1.,vec3(1.))+vec3(1.,.5,.16)*uA.y*.5;}`,
  `vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){if(id==5)return vec3(1.,.42,.10)*uA.y*46.+vec3(.05);if(id==4)return shade(w,N,V,Mat(vec3(.5,.52,.5),.2,0.,.4,1.),ao,sh);if(id==1)return shade(w,N,V,Mat(vec3(.80,.56,.24),.22,1.,0.,0.),ao,sh);if(id==2)return shade(w,N,V,Mat(vec3(.02,.019,.018),.30,0.,0.,.8),ao,sh);return shade(w,N,V,Mat(vec3(.30,.05,.035),.85,0.,.2,0.),ao,sh);}`,
  64,
  0.8,
);

// the balloon, and the water that has not noticed yet that the balloon is gone. uA.x seconds since the ball touched it, uA.yz where the ball is in here
export const SLUG =
  HEAD(72, 0.72) +
  CLEAR +
  `
float body(vec3 p){float s=uA.x;vec3 q=p-vec3(0.,1.16,0.);float k=smoothstep(.02,.13,s);float th=acos(clamp(dot(normalize(q),normalize(vec3(-1.,.10,.05))),-1.,1.)),front=s>0.?s*105.:-1.;float bare=smoothstep(.12,-.05,th-front+.15);
 float d=length(q*vec3(1.-k*.10,1.03+k*.32,1.-k*.06)+vec3(-k*.12,k*.16,0.))-1.16+smoothstep(.055,.135,s)*(.35+1.5*n4(q*2.3+vec3(0.,-s*8.,0.)).x);d=smax(d,-p.y+.012,.10);
 float rip=(n4(q*vec3(2.6,5.4,5.4)+vec3(s*9.,0.,0.)).x-.5)*.055+(n4(q*vec3(6.,13.,13.)+vec3(s*20.,0.,4.)).y-.5)*.022;d-=bare*rip*(1.5+k*2.2);d-=k*(fb(q*1.6+vec3(s*6.,0.,0.))-.42)*.95*k;
 if(s>0.){vec3 b=vec3(uA.y,uA.z,uA.w)-0.;vec3 en=vec3(-1.14,1.24,.1);float tun=cap(p,en-vec3(.5,.02,0.),b,.40+s*2.2,.455);d=smax(d,-tun,.10);
  // the lip thrown up round the way in
  vec3 z=p-en;float r=length(z.yz),a=atan(z.z,z.y);float out_=clamp(s*15.,0.,1.1)*(1.-k*.5);float c=-z.x;float Rr=.46+s*2.2+.55*sat(c/max(out_,.01))*out_*.6;float lip=max(abs(r-Rr)-.032,max(c-out_*(.72+.28*sin(a*7.+1.)+.16*sin(a*13.)),-c-.22));d=smin(d,lip*.8,.10);}
 return d;}
float rubber(vec3 p){float s=uA.x;vec3 q=p-vec3(0.,1.16,0.);float th=acos(clamp(dot(normalize(q),normalize(vec3(-1.,.10,.05))),-1.,1.));float front=s>0.?s*105.:-1.;float a=atan(q.z,q.y);float ed=front+.10*sin(a*3.+1.)+.05*sin(a*8.)+.5*exp(-pow((fract(a/2.0944+.2)-.5)*9.,2.))*sat(front);
 float cr=smoothstep(.55,.0,th-ed)*step(0.,s);float R=1.185-.0*cr+.05*cr*sin(a*31.+th*5.)*cr+.035*cr*sin(a*17.);float d=max(length(q*vec3(1.,1.03,1.))-R,-(length(q*vec3(1.,1.03,1.))-R+.022+.03*cr));d=smax(d,-p.y+.004,.10);d=max(d,(ed-th)*.8);
 vec3 kn=p-vec3(.72,2.10,.0);kn.xy=rot(-.62)*kn.xy;float t=length(kn*vec3(1.,.8,1.))-.10;t=smin(t,tor(kn-vec3(0.,.17,0.),.085+.02*sin(atan(kn.z,kn.x)*4.),.028),.06);t=smin(t,cap(kn,vec3(0.,-.18,0.),vec3(0.,0.,0.),.16,.07),.10);t=max(t,(ed-th)*.8-.0);return min(d,t)*.7;}
float map(vec3 p){id=0;float d=uA.x>.045?1e3:rubber(p);float w=uA.x<=0.?1e3:body(p);if(w<d){id=1;return w;}return d;}
float only(vec3 p){return body(p);}` +
  TAIL +
  `
vec3 nw(vec3 p,float h){vec2 e=vec2(h,-h);return normalize(e.xyy*body(p+e.xyy)+e.yyx*body(p+e.yyx)+e.yxy*body(p+e.yxy)+e.xxx*body(p+e.xxx));}
void main(){vec3 ro=(uMi*vec4(uE,1.)).xyz,rd=normalize(mat3(uMi)*(vW-uE));float a,b,t,cov;if(!cross_(ro,rd,a,b))discard;if(!march(ro,rd,a,b,t,cov)||cov<uCut)discard;vec3 p=ro+rd*t;map(p);int i=id;vec3 V=-rd,w=(uM*vec4(p,1.)).xyz;vec3 c;
 if(i==0){vec3 n=nrm(p,max(.004,t*uPx*.7));n*=sign(dot(n,V)+1e-4);float ao=hush(p,n),nv=sat(dot(n,V));vec3 red=vec3(.86,.022,.045);float thin=pow(1.-nv,1.5);vec3 thr=env(refract(rd,n,.75),.35)*vec3(1.,.05,.06)*.55;c=shade(w,n,V,Mat(red*mix(1.,.55,thin),.09,0.,.55,1.),mix(ao,1.,.4),vec3(1.))*.9+thr;}
 else{vec3 n=nw(p,max(.006,t*uPx));float nv=sat(dot(n,V)),F=.02+.98*pow(1.-nv,5.);vec3 d=refract(rd,n,.752),q=p;float s=.10;for(int k=0;k<20;k++){float e=-body(p+d*s);if(e<.004)break;s+=max(e*.8,.02);if(s>3.2)break;}q=p+d*s;vec3 m=-nw(q,.012),d2=refract(d,m,1.33);if(dot(d2,d2)<.01){d2=reflect(d,m);}vec3 q2=(uM*vec4(q,1.)).xyz;
  c=behind(q2,normalize(d2),3.2,.3)*vec3(.93,.985,1.)*(1.-F)+env(reflect(rd,n),0.)*F*1.1+uGel*.45*(1.-nv*.6);c+=env(normalize(d2),.0)*.6*(1.-F);}
 o=vec4(c,cov);gl_FragDepth=depthOf(w);}`;
