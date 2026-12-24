// The two places the camera goes when it flies through a hole in the paper: in among the hammers and strings, and up above the keys.
// Both are lit by the paper: whatever is cut in it is thrown on them as light.
import { HEAD, KEYFN, BRASS_ } from './shaders.js';

const FREE = `
layout(location=0) out vec4 o;
uniform vec3 uCam;uniform mat3 uAim;uniform float uFoc,uRows,uSteps,uLamp,uPitch,uMar,uOf;uniform vec2 uMid;uniform vec4 uGo;uniform vec3 uTis[8];uniform highp sampler2D tH;
struct Mat{vec3 a;float r;float m;float k;};${BRASS_}
vec3 aim(vec2 px){return uAim*normalize(vec3((px.x-uMid.x)/uFoc,(uMid.y-px.y)/uFoc,-1.));}
// light that has come through the paper. a: where on the sheet, in its own px. w: how soft, in tracks
vec3 thrown(vec2 a,float w){float f=(a.x-uMar)/uPitch,t=floor(f);vec3 c=vec3(0);if(f<-1.||f>89.)return c;int row=int(clamp(a.y/4.,0.,uRows-1.));
 for(int j=-1;j<2;j++){float T=t+float(j);if(T<0.||T>87.)continue;vec4 s=texelFetch(tH,ivec2(int(T),row),0);if(s.y<=s.x)continue;float ax=smoothstep(.42+w,.42-w,abs(f-T-.5)),e=w*uPitch;float ay=smoothstep(-e,e,a.y-s.x)*smoothstep(-e,e,s.y-a.y);c+=ax*ay*(s.z<.5?vec3(1.,.90,.70):uTis[int(s.z+.5)]*1.15);}return c;}
float D_(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(PI*d*d);}
vec3 one_(vec3 N,vec3 V,vec3 L,Mat m,vec3 E){float nl=sat(dot(N,L));vec3 H=normalize(L+V);float nh=sat(dot(N,H)),vh=sat(dot(V,H)),nv=sat(dot(N,V))+.05;vec3 F0=mix(vec3(.04),m.a,m.m),F=F0+(1.-F0)*pow(1.-vh,5.);float k=m.r*.5+.08;vec3 s=F*D_(nh,max(m.r,.09))/(4.*mix(nl,1.,k)*mix(nv,1.,k));float cc=m.k*(.04+.96*pow(1.-vh,5.));return E*nl*(m.a*(1.-m.m)*.318*(1.-cc)+min(s,vec3(14.))+cc*min(D_(nh,.10)*.25,30.));}
vec3 room(vec3 N,vec3 rd,Mat m,float ao){vec3 R=reflect(rd,N);float nv=sat(-dot(N,rd)),f=pow(1.-nv,5.);vec3 F0=mix(vec3(.04),m.a,m.m),F=F0+(max(vec3(1.-m.r),F0)-F0)*f;return m.a*(1.-m.m)*(envS(N,.9)+vec3(.05,.034,.022))*ao+envS(R,m.r)*F*sat(ao*1.3)+envS(R,.04)*m.k*(.04+.96*f)*ao;}
Mat wood(vec2 q,vec3 dark,vec3 light){float g=fb(vec2(q.x*7.+fb(q*vec2(.6,.16))*5.,q.y*.30)),f=ns(vec2(q.x*90.,q.y*1.6));return Mat(mix(dark,light,smoothstep(.25,.75,g))*(.78+.4*f),.42,0.,.8);}`;

export const INSIDE = `${HEAD}${FREE}
uniform sampler2D tK;uniform float uCut,uBoomed;uniform vec4 uBomb;
const float S=.58,ZS=-4.85,PV=-5.4;const vec3 LD=vec3(.257,.514,.8185);const vec3 LAMP=vec3(-4.2,5.2,-1.1);
vec4 st(float h){return texelFetch(tK,ivec2(int(clamp(60.+h+uOf,0.,127.)),2),0);}
int id;vec3 loc;float bx(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)))-r;}
float rd2(vec2 a,float r){a+=r;return min(max(a.x,a.y),0.)+length(max(a,0.))-r;}
float map(vec3 p){float d=1e3,e;id=0;
 e=bx(p-vec3(p.x,-5.1,-.95),vec3(1.,2.,.62),.10);if(e<d){d=e;id=8;} // the beam in front
 e=bx(p-vec3(p.x,-2.02,-1.72),vec3(1.,.30,.24),.07);if(e<d){d=e;id=7;} // the rail the hammers rest on
 e=bx(p-vec3(p.x,-2.04,-2.06),vec3(1.,.24,.12),.05);if(e<d){d=e;id=9;}
 e=length(vec2(p.y+3.1,p.z+3.3))-.26;if(e<d){d=e;id=10;}
 if(uBomb.w>0.){vec3 q=p-uBomb.xyz;e=length(q)-uBomb.w;if(e<d){d=e;id=11;}}
 float near=max(max(p.y-1.05,-p.y-5.6),max(p.z+1.75,-p.z-5.1));if(near>.6)return min(d,near);
 float c=floor(p.x/S),s=fract(p.x/S)>.5?1.:-1.;
 for(int i=0;i<2;i++){float h=c+(i==0?0.:s);vec4 k=st(h);float g=h11(h+3.7);vec3 q=p-vec3((h+.5)*S+(g-.5)*.022,PV,-2.42);
  vec3 z=q;z.yz=rot(k.x*.56+(g-.5)*.008)*z.yz;
  e=cap(z,vec3(0,0,0),vec3(0,5.1,0),.082);if(e<d){d=e;id=1;loc=z;}
  float b=z.y+PV,a=-z.z;b=z.y-5.4;
  float mh=mix(.46,.05,sat((a+.44)/1.2));e=rd2(vec2(max(abs(b)-mh,max(-a-.44,a-.76)),abs(z.x)-.180),.02);if(e<d){d=e;id=2;loc=vec3(a,b,z.x);}
  float fe=(length(vec2(a-.20,b)/vec2(a>.20?1.:.50,.82-.10*sat(a)))-1.)*.50;fe=max(fe,-a-.20);e=rd2(vec2(fe,abs(z.x)-.212),.045);if(e<d){d=e;id=3;loc=vec3(a,b,z.x);}
  // the damper lets go of the string while the key is down
  vec3 w=q-vec3(0,3.42,-1.72+k.w*.13);e=bx(w,vec3(.20,.42,.26),.05);if(e<d){d=e;id=5;loc=w;}e=bx(w-vec3(0,0,-.38),vec3(.17,.36,.14),.05);if(e<d){d=e;id=6;loc=w;}
  e=cap(q,vec3(0,0,-1.5),vec3(0,3.2,-1.66+k.w*.13),.028);if(e<d){d=e;id=4;}}
 return d;}
float shade_(vec3 P,vec3 L,float far,float k){float s=1.,q=.07;for(int j=0;j<14;j++){float d=map(P+L*q);s=min(s,k*d/q);q+=clamp(d,.07,.55);if(s<.02||q>far)break;}return sat(s);}
vec2 sheet(vec3 P){float k=-P.z/LD.z;vec2 a=P.xy+LD.xy*k;return vec2(uGo.x+a.x*uGo.z,uGo.y-a.y*uGo.z);}
vec3 beam(vec3 P,float w){return P.z>-.02?vec3(0):thrown(sheet(P),w);}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;vec3 rd=aim(px),E=uCam;float t=max(0.,(E.z+.25)/max(1e-4,-rd.z))*step(-.25,E.z),far=(E.z-ZS+.05)/max(1e-3,-rd.z);if(rd.z>-1e-3)far=40.;far=min(far,40.);t+=.02;bool hit=false;
 for(int i=0;i<96;i++){float d=map(E+rd*t);if(d<.0009*t+.0004){hit=true;break;}t+=d*.86;if(t>far)break;}
 vec3 c=vec3(0),P,N;float T;
 if(hit){P=E+rd*t;map(P);int I=id;vec3 Lc=loc;vec2 e=vec2(.004+.0006*t,0);float d0=map(P);N=normalize(vec3(map(P+e.xyy),map(P+e.yxy),map(P+e.yyx))-d0);T=t;
  float ao=1.;for(int i=1;i<5;i++){float h=.055*float(i*i);ao-=(h-map(P+N*h))*.55/float(i);}ao=clamp(ao,.10,1.);
  Mat m;float g=fb(P.xy*vec2(9.,1.5)+h11(floor(P.x/S))*30.),h=h11(floor(P.x/S)+1.7);
  if(I==1)m=Mat(vec3(.66,.44,.23)*(.72+.5*g),.42,0.,.35);
  else if(I==2){float r=ns(vec2(Lc.x*7.+h*20.,Lc.y*38.));m=Mat(mix(vec3(.44,.20,.085),vec3(.60,.33,.15),r)*(.85+.3*h),.45,0.,.25);}
  else if(I==3){ // felt: cream outside, red under it, showing on the cut sides
   float a=Lc.x,b=Lc.y,lay=length(vec2(a-.20,b)/vec2(a>.20?1.:.50,.82-.10*sat(a)));float side=step(.17,abs(Lc.z));float fz=ns(vec2(a,b)*44.+h*9.)*.5+ns(vec2(a*20.-b*11.,Lc.z*60.))*.5;vec3 f=mix(vec3(.80,.73,.60),vec3(.90,.85,.74),fz);
   f*=mix(1.,.80+.25*ns(vec2(lay*26.,atan(b,a)*3.)),side);f=mix(f,vec3(.50,.045,.040)*(.7+.6*fz),side*smoothstep(.64,.61,lay));
   float worn=smoothstep(.97,1.12,a)*smoothstep(.40,.0,abs(b));f*=1.-worn*.30;float gr=0.;for(int j=-1;j<2;j++)gr=max(gr,smoothstep(.030,.008,abs(Lc.z-float(j)*.11)));f*=1.-.55*gr*worn;m=Mat(f,.96,0.,0.);N=normalize(N+(vec3(ns(P.xy*61.),ns(P.yz*61.),ns(P.zx*61.))-.5)*.30);}
  else if(I==4)m=Mat(vec3(.75,.72,.66),.28,1.,0.);else if(I==5)m=Mat(vec3(.40,.20,.09)*(.7+.6*g),.5,0.,.3);else if(I==6)m=Mat(vec3(.76,.70,.58)*(.75+.4*ns(P.xy*50.)),.96,0.,0.);
  else if(I==9)m=Mat(vec3(.50,.030,.028)*(.65+.6*ns(P.xy*vec2(26.,40.))),.97,0.,0.);else if(I==10)m=Mat(BRASS*(.8+.3*g),.26,1.,0.);
  else if(I==11){vec3 q=(P-uBomb.xyz)/uBomb.w;m=Mat(vec3(.075,.072,.078)*(.7+.6*fb(P.xy*22.)),.34,.45,.5);}
  else m=wood(P.yx*vec2(1.3,1.)+(I==8?vec2(3.,0.):vec2(0.)),I==8?vec3(.026,.008,.005):vec3(.075,.021,.010),I==8?vec3(.105,.030,.014):vec3(.30,.095,.036));
  vec3 L=LAMP-P;float l=length(L);L/=l;float sa=shade_(P+N*.015,L,l,8.);vec3 G=beam(P,.16+.05*abs(P.z));float sb=dot(G,G)>1e-4?shade_(P+N*.015,LD,abs(P.z)/LD.z,10.):0.;
  c=room(N,rd,m,ao)*.55+one_(N,-rd,L,m,vec3(1.,.60,.27)*uLamp*58./(l*l+5.))*sa*(.35+.65*ao)+one_(N,-rd,LD,m,G*15.)*sb;
  if(I==3)c+=m.a*vec3(1.,.55,.28)*.05*ao;
  if(I==11){vec3 q=(P-uBomb.xyz)/uBomb.w;vec2 cq=q.xy-vec2(.10,.02);float y=clamp(cq.y,-.42,.42),z=.11*(abs(fract(y*2.4+.25)*2.-1.)*2.-1.)+y*.30;c+=smoothstep(.055*(1.-abs(y)*1.6)+.012,.0,abs(cq.x-z))*step(abs(cq.y),.46)*vec3(1.6,1.25,.72);}
 }else{ // spruce, iron painted gold, and the strings in front of them
  float tb=(E.z+6.2)/max(1e-3,-rd.z);T=min(tb,60.);P=E+rd*T;N=vec3(0,0,1);Mat m;float ao=1.;float xs=P.x+P.y*.06,g=fb(vec2(xs*5.+P.y*1.1+fb(P.xy*.7)*1.2,P.y*.5-xs*.2));m=Mat(mix(vec3(.26,.130,.045),vec3(.55,.32,.13),g)*(.86+.26*ns(vec2((xs+P.y*.22)*46.,P.y*1.2))),.36,0.,.30);
  // the shadow of the strings lies on the wood
  float sx=fract((P.x+.52+P.y*.05)/S),wS=min(.30,T*.6/uFoc+.10);ao*=1.-.42*smoothstep(wS+.12,wS*.3,abs(sx-.5))*exp(-T*.03);
  float br=abs(P.x-3.1-P.y*.16)-.30;float top=P.y-4.1;if(br<0.||top>0.){float n=fb(P.xy*13.);m=Mat(vec3(.78,.53,.19)*(.50+.6*n),.40,.88,0.);N=normalize(vec3((ns(P.xy*24.)-.5)*.22,(ns(P.xy*24.+9.)-.5)*.22,1.));if(br<0.&&top<0.)N=normalize(N+vec3((P.x-3.1-P.y*.16)/.30*.9,0,0));
   if(top>0.&&top<.5){float q=(top-.25)/.25;N=normalize(vec3(0,q*1.3,.8));m=Mat(vec3(.78,.77,.73),.15,1.,0.);}
   else if(top>.7){vec2 a=vec2(P.x/S*1.5,(top-.7)/.72);float row=floor(a.y);a.x+=row*.5;vec2 q=(fract(a)-.5)*vec2(S/1.5,.72);float r=length(q);ao*=smoothstep(.10,.26,r)*.7+.3;if(r<.13){N=r<.08?vec3(0,0,1):normalize(vec3(q/.13*.9,.5));m=Mat(vec3(.55,.58,.63),r<.08?.16:.28,1.,0.);if(r>.09)m.a*=.55+.9*step(.5,fract(atan(q.y,q.x)*.5+r*26.));}}}
  else ao*=.45+.55*smoothstep(0.,-1.8,top);
  vec3 L=LAMP-P;float l=length(L);L/=l;float sa=shade_(P+L*1.0,L,l,5.);vec3 G=beam(P,.30);float sb=dot(G,G)>1e-4?shade_(P+LD*1.2,LD,7.,6.):0.;
  c=(room(N,rd,m,ao)*.6+one_(N,-rd,L,m,vec3(1.,.60,.27)*uLamp*58./(l*l+5.))*(.12+.88*sa)*ao+one_(N,-rd,LD,m,G*13.)*sb*ao)*.8;
  // strings: three thin steel ones to a note, or fat copper ones in the bass
  float ts=(E.z-ZS)/max(1e-3,-rd.z);vec3 Q=E+rd*ts;vec2 dv=normalize(rd.xz);float h0=floor((Q.x+Q.y*.05)/S);float pw=.75*ts/(uFoc*uDpr);
  if(ts<60.&&Q.y<4.5)for(int j=-1;j<=1;j++){float h=h0+float(j);vec4 k=st(h);bool bass=h+uOf<-7.;int cnt=bass?2:3;for(int i=0;i<cnt;i++){float u=float(i)-(float(cnt)-1.)*.5;vec2 A=vec2((h+.5)*S+u*(bass?.21:.125)-Q.y*.05,ZS);
    float r=bass?.066:.017,am=k.z*.075*sin(PI*sat((4.2-Q.y)/9.));vec2 v=A-E.xz;float dd=v.x*dv.y-v.y*dv.x;float w=r+am+pw*.5,cv=smoothstep(w+pw,w-pw*.6,abs(dd))*mix(1.,sat(r/(r+am*.55)),step(.002,am));cv*=min(1.,r/(pw*.55))*smoothstep(.20,.05,pw);if(uCut>0.&&h11(h+3.)<uCut&&bass)cv=0.;if(cv<.004)continue;
    float n=clamp(dd/w,-1.,1.)*.96;vec3 sd=vec3(-dv.y,0,dv.x);vec3 N2=normalize(-vec3(dv.x,0,dv.y)*sqrt(1.-n*n)-sd*n*-1.);if(bass)N2=normalize(N2+vec3(0,.5*sin(Q.y*150.)*smoothstep(2.6,.5,pw*150.),0));Mat q=Mat(bass?vec3(.88,.42,.20):vec3(.82,.82,.80),bass?.27:.22,1.,0.);
    vec3 L2=LAMP-Q;float l2=length(L2);L2/=l2;float s2=shade_(Q+vec3(0,0,.10),L2,l2,6.);vec3 G2=beam(Q,.24);float s3=dot(G2,G2)>1e-4?shade_(Q+vec3(0,0,.10),LD,5.9,7.):0.;
    vec3 cs=room(N2,rd,q,1.)*1.1+one_(N2,-rd,L2,q,vec3(1.,.60,.27)*uLamp*58./(l2*l2+5.))*(.1+.9*s2)+one_(N2,-rd,LD,q,G2*13.)*s3+q.a*G2*s3*.6+q.a*vec3(1.,.6,.3)*.05*s2;c=mix(c,cs,cv);if(cv>.5)T=ts;}}
 }
 // dust in the beams
 float t0=max(0.,(E.z+.03)/max(1e-3,-rd.z))*step(-.03,E.z),t1=min(T,17.);if(uSteps>1.&&t1>t0){float n=uSteps,dt=(t1-t0)/n,j=h21(px+uT*13.);vec3 a=vec3(0);for(float i=0.;i<n;i++){vec3 q=E+rd*(t0+(i+j)*dt);a+=thrown(sheet(q),.28)*exp(-abs(q.z)*.10)*(.55+.9*ns(q.xy*1.3+vec2(uT*.10,-uT*.05)));}c+=a*dt*.090*vec3(1.,.86,.62);}
 c+=vec3(1.,.52,.2)*.010*uLamp*exp(-length(cross(rd,LAMP-E))*.5);
 o=vec4(max(c,0.),T);}`;

export const ABOVE = `${HEAD}${FREE}
${KEYFN}
uniform vec3 uA0,uA1;uniform vec2 uLit;uniform float uLid; // two candles, their light, how far down the lacquer goes
const vec3 LP=vec3(0.,.64,-.768);int pid;
float table(vec3 p){float e,d=p.y+.16;pid=1; // the lid lies a little lower than the tops of the keys
 d=max(d,p.z+.02);float e2=bx(p-vec3(p.x,-.55,6.98),vec3(1.,.80,.62),.16);if(e2<d){d=e2;pid=2;}e=bx(p-vec3(p.x,-.10,-.05),vec3(1.,.16,.09),.03);if(e<d){d=e;pid=3;}
 for(int i=0;i<2;i++){vec3 q=p-(i==0?uA0:uA1);float r=length(q.xz),y=p.y+.16;e=max(abs(y-.10-.16*smoothstep(.55,1.02,r))-.035,r-1.06);e=min(e,length(vec2(r-1.04,y-.27))-.055);if(e<d){d=e*.8;pid=4;}e=max(r-.40-.03*sin(atan(q.z,q.x)*5.)*sat(y),y-1.5+.10*smoothstep(.36,.0,r));e=max(e,-y);if(e<d){d=e*.8;pid=5;}}return d;}
float all_(vec3 p,out int k){float a=p.y>1.1?p.y-.60:p.z>-.7?map(p):max(.12,-.58-p.z),b=table(p);k=a<b?0:pid;return min(a,b);}
float shad(vec3 P,vec3 L,float far,float k){float s=1.,q=.06;int z;for(int j=0;j<16;j++){vec3 r=P+L*q;if(r.y>.62&&L.y>0.)break;float d=all_(r,z);s=min(s,k*d/q);q+=clamp(d,.05,.5);if(s<.02||q>far)break;}return sat(s);}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;vec3 rd=aim(px),E=uCam;float t=max(0.,(1.62-E.y)/rd.y);bool hit=false;int k0;for(int i=0;i<70;i++){vec3 p=E+rd*t;float d=all_(p,k0);if(d<.0035){hit=true;break;}t+=d*.88;if(p.y<-1.6)break;}
 vec3 P=E+rd*t,c=vec3(0);
 if(hit){int I=k0;map(P);int ki=id;float kc=cell;all_(P,I);vec2 e=vec2(.007,0);int z;float d0=all_(P,z);vec3 N=normalize(vec3(all_(P+e.xyy,z),all_(P+e.yxy,z),all_(P+e.yyx,z))-d0);
  float ao=1.;for(int i=1;i<4;i++){float h=.07*float(i*i);ao-=(h-all_(P+N*h,z))*.75/float(i);}ao=clamp(ao,.08,1.);Mat m;
  if(I==0){m=stuff(P,N,ki,kc);}
  else if(I==1){m=Mat(vec3(.0085,.0058,.0050),.16,0.,1.);float sw=ns(P.xz*vec2(3.,40.));m.a*=.7+.6*sw;
   // a line of gold leaf, let into the lacquer
   vec2 q=vec2(abs(P.x),-P.z);float w=uLid;vec2 b=vec2(w,0.);float ln=min(abs(q.y-.62)+step(w,q.x)*9.,abs(q.x-w)+step(q.y,.62)*9.);ln=min(ln,min(abs(q.y-.78)+step(w-.16,q.x)*9.,abs(q.x-w+.16)+step(q.y,.78)*9.)+.012);float gl=smoothstep(.030,.012,ln)*(.55+.45*smoothstep(.2,.5,fb(P.xz*4.)));m=Mat(mix(m.a,BRASS,gl),mix(.16,.30,gl),gl,1.-gl);}
  else if(I==2)m=wood(vec2(P.z*1.4,P.x),vec3(.050,.013,.007),vec3(.24,.068,.027));else if(I==3)m=Mat(vec3(.42,.02,.022)*(.6+.6*ns(P.xz*vec2(30.,44.))),.97,0.,0.);else if(I==4)m=Mat(BRASS*(.85+.25*fb(P.xz*5.)),.19,1.,0.);else m=Mat(vec3(.88,.78,.58),.40,0.,.3);
  c=room(N,rd,m,ao)*.9;{vec3 L=normalize(vec3(.25,1.,.55));c+=one_(N,-rd,L,m,vec3(1.,.72,.42)*1.05)*shad(P+N*.012,L,3.,5.)*ao*(I==1?.25:1.);}
  vec3 g=vec3(0);{float k=(P.z+3.)*1.;vec2 a=vec2(uGo.x+P.x*uGo.z,uGo.y+(P.z-P.y*1.25)*uGo.z);g=thrown(a,.20+.02*max(0.,P.z));}
  float far=1.;if(dot(g,g)>1e-4){float s=I==1?1.:shad(P+N*.012,LP,5.,12.);c+=one_(N,-rd,LP,m,g*(I==1?4.:17.))*s*mix(.55,1.,ao);}
  for(int i=0;i<2;i++){vec3 L=(i==0?uA0:uA1)+vec3(0,2.05,0)-P;float l=length(L);L/=l;float s=shad(P+N*.012,L,l,9.);vec3 q=P-(i==0?uA0:uA1);if(length(q.xz)<1.1)s=mix(s,1.,.6);c+=one_(N,-rd,L,m,vec3(1.,.58,.25)*(i==0?uLit.x:uLit.y)*230./(l*l*.8+26.))*s*(.3+.7*ao);
   if(I==5){c+=vec3(1.,.50,.15)*(i==0?uLit.x:uLit.y)*step(length(q.xz),1.)*(.9*exp(-pow(length(q.xz)/.26,2.))+.30);}}
  if(I==0&&ki==1){float a=dw(kc),x=min(P.x-kc,kc+1.-P.x);c*=1.-a*(.20+.70*smoothstep(.36,.03,x));} // a key that is down sits in the shadow of the ones beside it
 }else{ // far below, the carpet
  float tt=(-11.-E.y)/rd.y;P=E+rd*tt;vec2 q=P.xz*vec2(.52,.52),g=fract(q)-.5;float a=length(g),b=abs(g.x)+abs(g.y);vec3 r=vec3(.30,.035,.028);r=mix(r,vec3(.055,.045,.11),smoothstep(.02,-.02,abs(b-.40)-.045));r=mix(r,vec3(.62,.40,.17),smoothstep(.02,-.02,a-.15)*step(.07,a));c=r*(.5+.7*ns(P.xz*9.))*vec3(1.,.7,.45)*.05*smoothstep(9.,14.,P.z);t=tt;}
 for(int i=0;i<2;i++){vec3 q=(i==0?uA0:uA1)+vec3(0,1.75,0)-E;float al=dot(q,rd),on=i==0?uLit.x:uLit.y;vec3 z=rd*al-q;float r=length(z);c+=on*(vec3(1.,.80,.46)*16.*exp(-pow(r/.17,2.))+vec3(1.,.42,.10)*3.*exp(-pow(r/.34,2.))+vec3(1.,.46,.14)*.40/(1.+r*r*1.6)*smoothstep(7.,2.,r));}
 o=vec4(max(c,0.),t);}`;

// a lens: things nearer or further than the focus go soft
export const LENS = `${HEAD}
uniform sampler2D tC;uniform float uFocus,uAp,uMost;out vec4 o;
float coc(float d){return min(uMost,uAp*abs(1./max(d,.05)-1./uFocus));}
void main(){vec4 c=texture(tC,uv);float r0=coc(c.a);vec3 a=min(c.rgb,vec3(40.));float w=1.;vec2 e=1./(uR*uDpr);for(int i=1;i<46;i++){float f=float(i),r=sqrt(f/46.)*uMost,an=f*2.39996;vec4 s=texture(tC,uv+vec2(cos(an),sin(an))*r*uDpr*e);float q=coc(s.a);if(s.a>c.a)q=min(q,r0*1.6);float k=smoothstep(r-1.5,r+.5,q);a+=min(s.rgb,vec3(40.))*k;w+=k;}o=vec4(a/w,c.a);}`;
