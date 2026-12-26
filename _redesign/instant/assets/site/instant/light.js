/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: a black glossy table, one coloured lamp on the wall behind it, a hard strip light on each side and a flash that lasts no time at all.
export const COMMON = `
uniform mat4 uVP; uniform vec3 uE,uGel; uniform float uT,uPx; uniform vec4 uGlow,uFire,uWire; uniform highp sampler3D tN;
#define sat(x) clamp(x,0.,1.)
#define PI 3.14159265
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec4 n4(vec3 p){vec3 i=floor(p),f=p-i;return texture(tN,(i+f*f*(3.-2.*f)+.5)/32.);}
float fb(vec3 p){vec4 a=n4(p),b=n4(p*2.03+7.1);return a.x*.5+b.y*.28+a.z*0.+n4(p*4.1+3.3).z*.22;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
const vec3 L1=vec3(-.8234,.4021,-.4021),L2=vec3(.8000,.3428,-.4925),LT=vec3(.1,.985,.14),LF=vec3(-.34,.42,.84);
const vec3 C1=vec3(.78,.92,1.16),C2=vec3(1.16,.92,.72);
// a square lamp seen in direction d, with edges as soft as the surface is rough
float lamp(vec3 d,vec3 c,vec2 h,float s){float k=dot(d,c);if(k<=.03)return 0.;vec3 r=normalize(vec3(-c.z,0.,c.x)),u=cross(r,c);u*=sign(u.y+1e-5);vec2 q=abs(vec2(dot(d,r),dot(d,u))/k);vec2 e=smoothstep(h+s,h-min(s,.9*h.x),q);return e.x*e.y;}
vec3 env(vec3 d,float r){float s=.015+r*1.1,up=smoothstep(-.10-r*.5,.06+r*.5,d.y),k=1./(1.+r*7.);
 vec3 b=normalize(vec3(uGlow.xy*.02,-1.));vec3 c=uGel*(1.25*pow(sat(dot(d,b)*.5+.5),9.)+.05);
 c+=C1*15.*k*lamp(d,L1,vec2(.13,.95),s);c+=C2*13.*k*lamp(d,L2,vec2(.13,.95),s);
 c+=vec3(1.)*2.6*k*lamp(d,normalize(LT),vec2(.62,.34),s);c+=vec3(1.,.98,.95)*.60*lamp(d,normalize(LF),vec2(.55,.60),s+.1);c+=vec3(.10,.12,.13)*smoothstep(-.1,.9,d.z)*up;
 return c*mix(.16,1.,up);}
struct Mat{vec3 a;float r,m,w,f;}; // colour, roughness, metal, how far light gets in, clear coat
vec3 shade(vec3 P,vec3 N,vec3 V,Mat m,float ao,vec3 sh){
 float nv=sat(dot(N,V));vec3 l=vec3(dot(N,L1),dot(N,L2),dot(N,normalize(LT)));l=sat((l+m.w)/(1.+m.w));l*=mix(sh,vec3(1.),m.w*.35);
 vec3 dif=C1*2.6*l.x+C2*2.3*l.y+vec3(1.)*.62*l.z*mix(.5,1.,ao)+vec3(1.,.98,.95)*.62*sat((dot(N,normalize(LF))+m.w)/(1.+m.w))*ao+(uGel*.35+.02)*ao*(.6-.4*N.z);
 vec3 q=uWire.xyz-P;float d=dot(q,q);dif+=vec3(1.,.55,.20)*uWire.w*sat((dot(N,normalize(q))+m.w)/(1.+m.w))/(d+.6)*ao;
 q=uFire.xyz-P;d=dot(q,q);dif+=vec3(1.,.46,.14)*uFire.w*sat((dot(N,normalize(q))+m.w)/(1.+m.w))/(d+1.)*ao;
 vec3 R=reflect(-V,N),f0=mix(vec3(.04),m.a,m.m),F=f0+(max(vec3(1.-m.r),f0)-f0)*pow(1.-nv,5.);
 float so=sat(pow(nv+ao,2.)-1.+ao);vec3 sp=env(R,m.r)*F*mix(so,1.,.15);
 q=normalize(uWire.xyz-P);d=dot(uWire.xyz-P,uWire.xyz-P);sp+=F*vec3(1.,.55,.20)*uWire.w*pow(sat(dot(R,q)),mix(220.,8.,m.r))*mix(5.,.35,m.r)/(d+.6);
 q=normalize(uFire.xyz-P);d=dot(uFire.xyz-P,uFire.xyz-P);sp+=F*vec3(1.,.46,.14)*uFire.w*pow(sat(dot(R,q)),mix(60.,6.,m.r))*mix(2.,.35,m.r)/(d+1.);
 vec3 c=m.a*(1.-m.m)*dif+sp;if(m.f>0.){float fc=(.04+.96*pow(1.-nv,5.))*m.f;c=c*(1.-fc)+env(R,.02)*fc*mix(so,1.,.2);}
 return c;}
vec3 water(vec3 d,vec3 n){return env(d,.0);}
float depthOf(vec3 w){vec4 c=uVP*vec4(w,1.);return c.z/c.w*.5+.5;}
`;
// the wall, the table and what lies in its polish
export const ROOM = `in vec2 vU; out vec4 o; uniform vec3 uX,uY,uZ,uOver; uniform vec2 uR; uniform sampler2D tM; ${COMMON}
void main(){vec3 rd=normalize(uX*(vU.x*2.-1.)+uY*(vU.y*2.-1.)+uZ);vec3 c;gl_FragDepth=1.;
 // the wall is far behind, lit by one lamp with a coloured sheet over it
 float tw=(-30.-uE.z)/min(rd.z,-1e-3);vec3 W=uE+rd*tw;float gl=0.;if(rd.z<0.){vec2 q=(W.xy-uGlow.xy)/vec2(uGlow.z,uGlow.z*.82);gl=exp(-dot(q,q)*1.15)+.16*exp(-dot(q,q)*.22);gl*=.93+.14*fb(vec3(W.xy*.09,2.));}
 c=uGel*gl*uGlow.w+vec3(.0012,.0015,.002);
 float tf=-uE.y/rd.y;vec3 P=uE+rd*tf;
 if(rd.y<0.&&P.z<3.6&&P.z>-3.6){float f=1.-sat(-rd.y),nv=sat(-rd.y);float F=.045+.955*pow(f,5.);F=mix(F,.62,.18);
  float dust=smoothstep(.80,.98,n4(vec3(P.xz*9.,3.)).x)*.6+smoothstep(.62,.9,fb(vec3(P.xz*vec2(.5,1.3),9.)))*.35;
  float len=length(P-uE);vec3 r=textureLod(tM,vU,0.).rgb*.74+textureLod(tM,vU,2.2).rgb*.20+textureLod(tM,vU,4.).rgb*.06;
  // the wall in the polish
  float tb=(-30.-P.z)/min(rd.z,-1e-3);vec2 q=((P+vec3(rd.x,-rd.y,rd.z)*tb).xy-uGlow.xy)/vec2(uGlow.z,uGlow.z*.82);float g2=rd.z<0.?exp(-dot(q,q)*1.15)+.16*exp(-dot(q,q)*.22):0.;
  c=(r+uGel*g2*uGlow.w)*F*1.35+vec3(.0016,.0019,.0024)+dust*(uGel*.02+.0022);
  float ed=smoothstep(.05,.0,3.6-P.z);c+=ed*(vec3(.10,.12,.14)+uGel*.5)*(.5+.5*n4(vec3(P.x*2.,0.,1.)).x);gl_FragDepth=depthOf(P);}
 else{float te=(3.6-uE.z)/rd.z;vec3 E=uE+rd*te;if(uE.z>3.6&&rd.z<0.&&E.y<=0.&&E.y>-.55){float k=-E.y/.55;c=mix(vec3(.010,.012,.015)+uGel*.03,vec3(.002),smoothstep(0.,1.,k))+vec3(.05,.06,.07)*smoothstep(.10,.0,k);gl_FragDepth=depthOf(E);}
  else if(rd.y<0.&&P.z>=3.6||rd.y<0.&&tw>0.&&W.y<-6.)c*=smoothstep(-26.,-4.,W.y);}
 o=vec4(c+uOver,1.);}`;

// after the flash: a little light spills over in the glass of the lens, things far behind go soft, and the film has its curve
export const SPILL = `in vec2 vU; out vec4 o; uniform sampler2D tC; uniform vec2 uR; uniform float uK;
void main(){vec2 e=1./uR;vec3 c=vec3(0);float w=0.;for(int i=0;i<13;i++){float f=float(i),a=f*2.4,r=sqrt(f/13.)*2.6;vec3 s=min(textureLod(tC,vU+vec2(cos(a),sin(a))*r*e,uK).rgb,vec3(30.));float k=exp(-r*r*.3);c+=s*k;w+=k;}o=vec4(c/w,1.);}`;
export const SOFT = `in vec2 vU; out vec4 o; uniform sampler2D tC,tD; uniform vec2 uR,uNF; uniform vec3 uF;
float far(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
float coc(float d){return clamp(uF.y*(1./uF.x-1./d),-uF.z,uF.z);} // plus is behind the focus, minus in front of it
void main(){float d=far(textureLod(tD,vU,0.).r),r0=coc(d);vec4 a=vec4(min(textureLod(tC,vU,0.).rgb,vec3(40.)),1.);if(uF.z>.4){float m=uF.z;for(int i=1;i<TAPS;i++){float f=float(i),r=sqrt(f/float(TAPS))*m,an=f*2.39996;vec2 q=vU+vec2(cos(an),sin(an))*r/uR;float e=far(textureLod(tD,q,0.).r),k=coc(e);float reach=k<0.?-k:min(k,max(r0,0.)*1.3+0.);float w=smoothstep(r-1.,r+1.,reach);a+=vec4(min(textureLod(tC,q,0.).rgb,vec3(40.)),1.)*w;}}o=vec4(a.rgb/a.a,1.);}`;
export const FILM = `in vec2 vU; out vec4 o; uniform sampler2D tC,tB; uniform vec2 uR; uniform float uSeed,uFlash,uFade; uniform vec4 uFlag;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 curve(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(tC,vU).rgb;vec3 b=textureLod(tB,vU,0.).rgb*.42+textureLod(tB,vU,1.5).rgb*.30+textureLod(tB,vU,3.).rgb*.20+textureLod(tB,vU,4.5).rgb*.12;c=c*.94+b*.075;vec2 v=vU-.5;c*=1.-dot(v,v)*.55;c*=1.-uFlag.x*smoothstep(.50,.32,vU.x)*mix(1.,smoothstep(.06,.26,vU.y),uFlag.w);c*=1.-uFlag.y*smoothstep(.62,.49,vU.y);c*=1.-uFlag.z*smoothstep(.910,.950,vU.y);c*=1.+uFlash*1.6;c=curve(c*.98);c=pow(c,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.08);c+=(h21(vU*uR+uSeed)-.5)*.018;o=vec4(c*uFade,1.);}`;
