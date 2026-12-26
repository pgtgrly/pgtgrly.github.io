/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the ground: oat flakes as big as boulders, bodies full of spores, and everything made of rounded bars.
import { HEAD, LIB, BACK } from '../glsl.js';
import { CAM, FLESH } from './height.glsl.js';

/* oat flakes, as big as boulders from here */
export const OAT_V =
  HEAD +
  LIB +
  CAM +
  `in vec3 a;in vec4 b;in vec4 c;uniform float uFlip,uTime;out vec3 vP,vN,vQ;out vec4 vK;
uniform float uNone;float R,sd,cv,top,hi;mat3 O;vec3 flake(vec3 D,float s){vec3 p=D*vec3(1.,.70,.13);p.z*=1.-.35*dot(D.xy,D.xy);float e=length(D.xy);p.xy*=1.+.16*(vn(D.xy*1.8+s*9.)-.5)*e+.05*(vn(D.xy*6.+s*3.)-.5)*e;{float an=atan(D.y,D.x),n1=pow(vn(vec2(an*2.3,s*11.)),6.)*.55+pow(vn(vec2(an*3.7+3.,s*7.)),8.)*.5;p.xy*=1.-(n1*.62*(1.-.75*min(cv*1.4,1.))+.15*exp(-an*an*50.))*ss(.72,1.,e);}p.z+=.13*(p.x*p.x-.25)+.10*(p.y*p.y)*sin(s*9.)+.030*sin(p.x*6.+s*5.)*e+.022*sin(p.y*11.+p.x*4.)*e;p*=1.+.010*(vn(p.xy*vec2(5.,16.)+s*7.)-.5)+.04*(fb(p.xy*3.+s)-.5);return p;}
vec4 put(float ph,float th){vec3 D=vec3(sin(ph)*cos(th),sin(ph)*sin(th),cos(ph)),q=O*flake(D,sd)*R;vec3 n=O*normalize(D*vec3(1.,1.4,3.));q.z+=hi;float lv=cv*1.55-.18+.16*n.y*-1.+.30*(vn(q.xy*.021+sd*5.)-.5)+.12*(vn(vec2(atan(q.y,q.x)*5.,q.z*.03)+sd)-.5)-q.z/top,x=lv*top/15.,k=x<0.?0.:x<1.?sqrt(1.-(1.-x)*(1.-x)):mix(.42,1.,exp(-(x-1.)*.9));k*=.72+.4*vn(q.xz*.05+q.y*.05);return vec4(q+n*k*min(13.,R*.11),k);}
void main(){R=b.z;sd=fract(b.w);float ro_=floor(b.w)*.2,cr=cos(ro_),sr=sin(ro_);cv=c.x;float ti=c.y,sp=c.z,ct=cos(ti),st=-sin(ti),cs=cos(sp),ss_=sin(sp);O=mat3(cs,ss_,0.,-ss_,cs,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,ct,st,0.,-st,ct)*mat3(cr,sr,0.,-sr,cr,0.,0.,0.,1.);hi=R*(abs(st)*sqrt(sr*sr+.49*cr*cr)*.94+abs(ct)*.12);top=hi*2.05;float ph=a.x*3.14159,th=a.y;vec4 p=put(ph,th);float pn=clamp(ph,.09,3.05);vec3 A=put(pn+.035,th).xyz-put(pn-.035,th).xyz,B=put(pn,th+.035).xyz-put(pn,th-.035).xyz,n=cross(A,B);vec3 o0=vec3(0.,0.,hi);vec3 dn=O*normalize(vec3(sin(pn)*cos(th),sin(pn)*sin(th),cos(pn))*vec3(1.,1.4,3.));n=length(n)<1e-4?dn:normalize(n);if(dot(n,dn)<0.)n=-n;vQ=vec3(a.x,th,0.);vec3 D=vec3(sin(ph)*cos(th),sin(ph)*sin(th),cos(ph));vQ=flake(D,sd);vP=p.xyz+vec3(b.xy,c.w-2.);vK=vec4(p.w,sd,sign(uFlip),R);vP.z*=uFlip;n.z*=uFlip;vN=n;gl_Position=lay(vP);}`;
export const OAT_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN,vQ;in vec4 vK;out vec4 o;void main(){vec3 P=vP,V=uE-P;float d=length(V);V/=d;vec3 N=normalize(vN);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.05);vec3 L=normalize(uL-P);float s=vK.y,m=ss(.16,.42,vK.x);
vec3 k;{float fi=vn(vec2(vQ.x*9.+s,vQ.y*70.)),fr=fb(vQ.xy*vec2(9.,20.)+s*7.),sp=ss(.55,.85,fb(vQ.xy*vec2(13.,31.)+s*3.)),cr=ss(.055,.0,abs(vQ.y+.05*sin(vQ.x*3.+s)))*ss(.97,.6,abs(vQ.x))*step(0.,vQ.z+.2);vec3 c=mix(vec3(.88,.68,.42),vec3(1.,.93,.74),ss(.25,.7,fr));c*=.88+.20*fi;float ed=length(vQ.xy*vec2(1.,1.42));c=mix(c,vec3(.46,.23,.075),sp*.20+cr*.70);c=mix(c,vec3(.78,.50,.22),ss(.86,1.03,ed)*.5);float cy=vQ.y+.05*sin(vQ.x*3.+s),He=(-.070*exp(-pow(cy/.045,2.))*ss(.96,.6,abs(vQ.x))+.045*exp(-pow((abs(cy)-.13)/.085,2.))*ss(1.,.5,abs(vQ.x)))*step(0.,vQ.z+.2)+.012*fi*ss(1.05,.9,ed)+.020*fr;He*=vK.w;vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float de=dot(dx,r1);vec3 n=normalize(abs(de)*N-sign(de)*(dFdx(He)*r1+dFdy(He)*r2));float nl=dot(n,L),nv=max(dot(n,V),0.);k=c*(pow(max(nl,0.),1.1)*.92+.16*ss(-.8,1.,nl))*vec3(1.05,.98,.86);float ba=max(dot(n,LB),0.),pa=exp(-max(1.-ed,0.)*7.5);k+=c*vec3(1.9,1.2,.55)*ba*.9;k+=c*vec3(2.3,1.35,.50)*(.075+.95*pa)*pow(max(dot(-V,LB),0.),2.)*(.55+1.5*fi*fr)*(1.-ba);k+=vec3(1.,.52,.14)*pow(1.-nv,2.2)*(.25+.75*ss(-.4,.6,dot(n,LB)))*1.1;k*=mix(.42,1.,ss(0.,vK.w*.5,abs(P.z)));k+=vec3(1.,.95,.85)*pow(max(dot(n,normalize(L+V)),0.),22.)*.05;}
if(m>0.){float ed=1.-abs(dot(N,V)),t=vK.x*10.+9.*ss(.3,-.7,dot(N,LB))*(1.-ed)+2.;float g=.5+.35*(vn(P.xz*.10+P.y*.1+uTime*.1)-.5)+.25*(vn(P.xz*.5+3.)-.5);vec2 e1=vec2(P.x*.050+1.6*vn(P.xz*.03+s*9.),P.z*.034+P.y*.03+s*3.),e2=e1*2.3+4.;float a1=abs(vn(e1)-.5)/.085,a2=abs(vn(e2)-.5)/.10,He=(4.*(a1<1.?(1.-a1*a1)*(1.-a1*a1):0.)+1.4*(a2<1.?(1.-a2*a2)*(1.-a2*a2):0.)+3.*vn(P.xz*.12+P.y*.1))*min(1.,vK.w/90.);vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float de=dot(dx,r1);vec3 n=normalize(abs(de)*N-sign(de)*(dFdx(He)*r1+dFdy(He)*r2)*.8);t+=He*.9;g+=.05*He;k=mix(k,flesh(P,n,V,t,0.,g,10.),m*(.86+.14*ss(.35,.6,vK.x)));}
k=far_(k,V,d);o=vec4(max(k,0.)*uDim,d);}`;

/* fruiting bodies: a stalk, and a crinkled head full of spores */
export const BODY_V =
  HEAD +
  LIB +
  CAM +
  `vec3 cap(float ph,float th,float s){vec3 D=vec3(sin(ph)*cos(th),sin(ph)*sin(th),cos(ph));float w=sin(D.x*4.2+s*31.+1.8*sin(D.y*3.+s*7.))+sin(D.y*4.6+s*13.+1.7*sin(D.z*3.6+s*3.))+sin(D.z*4.4+s*23.+1.8*sin(D.x*3.3));float v=sin(D.x*9.+s*17.+1.5*sin(D.z*7.))+sin(D.y*9.6+s*29.+1.6*sin(D.x*6.))+sin(D.z*8.8+s*5.);float l=exp(-w*w*6.),m=exp(-v*v*4.);return D*(.97-.25*l-.075*m*(1.-l))*vec3(1.,1.,.88);}
in vec3 a;in vec4 b;in vec4 c;uniform float uTime,uFlip;out vec3 vP,vN;out vec3 vK;out float cr;void main(){cr=1.;float up=c.x,s=b.w,h=b.z*up;vec3 P,N;float th=a.y;vec2 cd=vec2(cos(th),sin(th)),ln=vec2(cos(s*40.),sin(s*40.))*(.16+.10*sin(uTime*.7+s*20.))*h;if(a.z<.5){float t=a.x;float r=b.z*(.050-.022*t+.05*exp(-t*9.))*(.4+.6*up);P=vec3(cd*r,t*h);P.xy+=ln*t*t;N=vec3(cd,.05);}else{float ph=a.x*3.14159;float R=b.z*c.y*ss(.35,1.,up);P=cap(ph,th,s);vec3 A=cap(ph+.05,th,s)-cap(ph-.05,th,s),B=cap(ph,th+.05,s)-cap(ph,th-.05,s);N=cross(A,B);N=length(N)<1e-5?normalize(P):normalize(N);if(dot(N,P)<0.)N=-N;cr=length(P);P*=R*1.18;P+=vec3(ln,h+R*.45);}if(c.z>1.5){float R=b.z*c.y*ss(.35,1.,up);vec3 D=vec3(sin(a.x*3.14159)*cd,cos(a.x*3.14159)),q=normalize(vec3(cos(c.w),sin(c.w),-.62+.5*sin(c.w*7.)));N=D;P=D*R*(.10+.09*fract(c.w*5.3))*vec3(1.,1.,1.14)+q*R*1.07+vec3(ln,h+R*.45);if(c.z>2.5){P=D*vec3(1.,1.,.62)*b.z;P.z=max(P.z,-.02);}cr=1.;}vK=vec3(a.z,s,c.z);vP=P+vec3(b.xy,0.);vP.z*=uFlip;N.z*=uFlip;vN=N;gl_Position=lay(vP);}`;
export const BODY_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN,vK;in float cr;out vec4 o;void main(){vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));vec3 V=normalize(uE-vP);if(dot(fn,V)<0.)fn=-fn;vec3 N=normalize(vN),L=normalize(uL-vP),B=normalize(vec3(.10,-1.,.10));float d=distance(uE,vP),thru=pow(max(dot(-V,B),0.),5.);vec3 k;
if(vK.z>1.5){vec3 q=refract(-V,N,.75);q.z=-q.z;q.x=-q.x;vec3 R=reflect(-V,N);float f=.04+.96*pow(1.-max(dot(N,V),0.),5.);float in_=pow(max(dot(N,V),0.),1.5);k=lamp(normalize(vec3(q.x*.5,q.y,q.z*.30+.02)))*(1.-.75*in_)*.8*ss(.55,-.5,N.z)+(vK.z>2.5?vec3(.006,.004,.002):vec3(.05,.022,.004))*in_+lamp(R)*f*1.4+vec3(1.,.97,.9)*pow(max(dot(N,normalize(L+V)),0.),320.)*5.+vec3(.03,.018,.005)*(vK.z>2.5?.2:1.);}
else{N=normalize(N+(vec3(vn(vP.xy*.32+vP.z*.2),vn(vP.yz*.32+9.),vn(vP.zx*.32+5.))-.5)*(vK.x<.5?.30:.42));float nl=dot(N,L),nv=max(dot(N,V),0.),w=max(nl,0.)*.85+.16*ss(-.8,1.,nl),gr=vn(vP.xy*.9+vP.z*.9),rim=pow(1.-nv,3.),side=ss(-.35,.7,dot(N,B));vec3 c;
if(vK.x<.5){c=mix(vec3(.34,.10,.010),vec3(.95,.50,.06),ss(0.,64.,abs(vP.z)));float rib=.75+.5*vn(vec2(atan(N.y,N.x)*3.,abs(vP.z)*.03+vK.y*9.));k=c*(w*.9+.05)*rib+c*vec3(1.4,.85,.35)*thru*(.18+.95*nv*nv)*rib+vec3(1.,.55,.14)*rim*side*1.1;}
else{float age=vK.z;vec3 young=mix(vec3(1.,.72,.05),vec3(1.,.50,.03),fract(vK.y*7.3)),old=mix(vec3(.085,.075,.082),vec3(.19,.125,.075),fract(vK.y*3.7));c=mix(young,old,age);float fold=ss(.70,.93,cr);vec3 deep=mix(vec3(.42,.13,.008),vec3(.012,.010,.012),age);k=mix(deep,c,fold)*(w*1.55+.07)*(.84+.3*gr);float lime=ss(.60,.84,vn(vP.xy*.9+vP.z*.6)+.18*N.z)*fold;k=mix(k,vec3(.95,.90,.76)*(w*1.3+.05),lime*(.07+.40*age));k+=mix(vec3(1.,.42,.04),vec3(.20,.07,.03),age)*thru*(.30*(1.-nv)+.10*(1.-fold));k+=age*(.5+.5*cos(6.283*(nv*1.5+gr*.35+vec3(0.,.33,.67))))*(.035+.18*rim)*vec3(.7,.8,1.)*fold;k+=vec3(1.,.60,.20)*rim*side*2.1;k+=vec3(1.,.95,.84)*(pow(max(dot(N,normalize(L+V)),0.),70.)*.55*fold);}
k*=ss(-2.,40.,abs(vP.z))*.65+.35;}
k=far_(k,V,d);o=vec4(max(k,0.)*uDim,d);}`;

/* legs, bellies, feelers and salt: rounded bars and boxes. b: the middle, how thick. c: half of its length, and what it is:
   0 a shell, 1 a leg, 2 a black eye, 3 a grain of salt; and of the one who runs ahead: -1 to -2 slime from yellow to orange, -3 dark glass,
   -4 light behind that glass */
export const BLOB_V =
  HEAD +
  LIB +
  CAM +
  'in vec3 a;in vec4 b;in vec4 c;uniform float uFlip;out vec3 vP,vN;flat out float kd;void main(){float l=length(c.xyz);vec3 t=l>.001?c.xyz/l:vec3(0.,0.,1.),u=normalize(abs(t.z)<.9?cross(t,vec3(0.,0.,1.)):cross(t,vec3(1.,0.,0.))),v=cross(t,u);kd=c.w;vec3 p,n;if(c.w<-.5){vec3 s=normalize(a);p=(u*s.x+v*s.y)*b.w+t*(s.z*b.w+clamp(s.z*4.,-1.,1.)*l);n=u*s.x+v*s.y+t*s.z;}else if(c.w>2.5){p=u*a.x*b.w+v*a.y*b.w+t*a.z*b.w;n=vec3(0.);}else{vec3 s=normalize(a);p=(u*s.x+v*s.y)*b.w+t*s.z*(l+b.w*.3);n=normalize((u*s.x+v*s.y)/b.w+t*s.z/(l+b.w*.3));}vP=p+b.xyz;vP.z*=uFlip;n.z*=uFlip;vN=n;gl_Position=lay(vP);}';
export const BLOB_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN;flat in float kd;out vec4 o;void main(){vec3 V=uE-vP;float d=length(V);V/=d;vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(fn,V)<0.)fn=-fn;vec3 N=kd>2.5?fn:normalize(vN),L=normalize(uL-vP),k;if(kd<-.5){if(kd<-3.5)k=vec3(1.7,1.25,.42)*(.7+.5*max(dot(N,V),0.));else{if(kd>-2.5)N=normalize(N+(vec3(vn(vP.xy*.13+vP.z*.1),vn(vP.yz*.13+9.),vn(vP.zx*.13+5.))-.5)*.5+(vec3(vn(vP.xy*.45+vP.z*.4),vn(vP.yz*.45+3.),vn(vP.zx*.45+7.))-.5)*.32);float v=max(dot(N,V),0.);k=kd<-2.5?vec3(.006,.006,.009)+room(reflect(-V,N))*(.10+.9*pow(1.-v,4.)):flesh(vP,N,V,3.+16.*v,clamp(-1.-kd,0.,1.),.2+.75*ss(.3,.7,vn(vP.xz*.32+vP.y*.27)),10.);}k=far_(k,V,d);o=vec4(max(k,0.)*uDim,d);return;}float nl=dot(N,L),nv=max(dot(N,V),0.),rim=pow(1.-nv,2.4);
if(kd>2.5){vec3 R=reflect(-V,N),q=refract(-V,N,.65);float ed=ss(.0,.5,fract(dot(vP,vec3(.37,.21,.43)))),th=pow(max(dot(-V,LB),0.),2.);k=vec3(.74,.73,.70)*(.16+.70*max(nl,0.))+vec3(1.,.66,.30)*th*(.20+.45*ss(-.5,.6,dot(N,LB)))+room(R)*(.10+.6*rim)+lamp(vec3(q.x,q.y,q.z*.4+.03))*.5+vec3(1.,.97,.9)*pow(max(dot(N,normalize(L+V)),0.),60.)*2.6;k*=.86+.14*ed;}
else{float sc=.5+.5*vn(vP.xz*2.6+vP.y*2.1);vec3 c=kd<.5?mix(vec3(.060,.070,.105),vec3(.16,.17,.23),sc):kd<1.5?vec3(.26,.18,.13):vec3(.01);k=c*(max(nl,0.)*.8+.10)+(kd<1.5?vec3(1.,.58,.20):vec3(.2))*rim*(kd<.5?.85:1.3)*(.35+.65*ss(-.6,.5,dot(N,LB)))+vec3(1.,.97,.92)*pow(max(dot(N,normalize(L+V)),0.),kd>1.5?160.:26.)*(kd>1.5?1.6:.16);k+=(.5+.5*cos(6.283*(nv*1.2+sc*.4+vec3(0.,.33,.67))))*.035*step(kd,.5);}
k=far_(k,V,d);o=vec4(max(k,0.)*uDim,d);}`;

export const CORD_V =
  HEAD +
  LIB +
  CAM +
  `in vec3 a;in vec4 b;in vec4 c;out vec3 vP,vN;out vec2 vT;vec3 at_(float t){float s=c.w*6.283,x=t-.5;vec2 d=vec2(cos(c.x),sin(c.x));return b.xyz+vec3(d,c.y)*x*3000.+vec3(-d.y,d.x,0.)*c.z*(sin(x*16.+s)-sin(s)+.45*(sin(x*40.+s*3.)-sin(s*3.)))+vec3(0.,0.,c.z*.5*(sin(x*22.+s*2.)-sin(s*2.)));}void main(){vec3 p=at_(a.x),t=normalize(at_(a.x+.01)-at_(a.x-.01)),u=normalize(cross(t,vec3(0.,0.,1.))),v=cross(t,u);float r=b.w*ss(0.,.16,a.x)*ss(1.,.84,a.x)*(1.+.16*sin(a.x*85.+c.w*9.)+.08*sin(a.x*199.+c.w*5.)+.5*exp(-pow((a.x-.5)*3000./(b.w*2.2),2.)));vec3 n=u*cos(a.y)+v*sin(a.y);vP=p+n*r;vN=n;vT=vec2(a.x*3000.,a.y);gl_Position=lay(vP);}`;
export const CORD_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN;in vec2 vT;out vec4 o;void main(){vec3 V=uE-vP;float d=length(V);V/=d;vec3 N=normalize(vN);float nv=max(dot(N,V),0.);vec2 z=vec2(vT.x+50.*sin(uTime*.62),vT.y*9.);float g=.32+.5*ss(.15,.85,vn(z*vec2(.030,.22))*.6+.4*vn(z*vec2(.09,.5)));N=normalize(N+(vec3(vn(vP.xy*.2),vn(vP.yz*.2),vn(vP.zx*.2))-.5)*.25);vec3 k=flesh(vP,N,V,2.+13.*nv,0.,g,10.);o=vec4(max(k,0.)*1.05+vec3(1.,.62,.05)*(.05+.16*pow(1.-nv,2.)),-d);}`;
