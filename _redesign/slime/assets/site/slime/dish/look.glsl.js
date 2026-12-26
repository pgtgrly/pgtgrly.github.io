/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the tissue takes the light: wet and golden on black glass, in a round dish.
import { HEAD, LIB, BACK } from '../glsl.js';
export const CAM = `uniform vec3 uE;uniform vec4 uB;uniform vec2 uScr;`; // eye; tilt cosine, sine, focal length, -; screen in page pixels
export const LAY = `vec4 lay(vec3 P){vec3 d=P-uE;vec3 up=vec3(0.,-uB.x,uB.y),fw=vec3(0.,-uB.y,-uB.x);float z=dot(d,fw);return vec4(d.x*uB.z/(uScr.x*.5),dot(d,up)*uB.z/(uScr.y*.5),z*1.0002-20.,z);}
`;
export const FILM = `vec3 film(vec3 c){c=c*(1.+c*.12)/(1.+c*.42);c=pow(max(c,0.),vec3(1./2.2));return mix(c,c*c*(3.-2.*c),.30);}
`; // from light to paper
export const LOOK =
  HEAD +
  LIB +
  BACK +
  FILM +
  `in vec2 uv;out vec4 o;uniform sampler2D uT,uG,uFl,uP;uniform vec2 uN,uO,uS,uC;uniform float uTime,uR,uBright,uWake;uniform vec3 uL;uniform vec4 uHx,uZap;` +
  CAM +
  `
vec2 bl(vec2 u,float lod){vec2 M=max(floor(uN/exp2(lod)),1.);vec2 p=u*M-.5,i=floor(p),f=p-i;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,w3=f*f*f/6.,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/M,h1=(i+1.5+w3/g1)/M;return (textureLod(uT,h0,lod).rg*g0.x+textureLod(uT,vec2(h1.x,h0.y),lod).rg*g1.x)*g0.y+(textureLod(uT,vec2(h0.x,h1.y),lod).rg*g0.x+textureLod(uT,h1,lod).rg*g1.x)*g1.y;}
vec2 bt(vec2 u){return bl(u,1.);}
float hi(vec2 t){float d=t.r+t.g;return d/(d+1.1);}
void main(){vec2 sc=(uv*2.-1.)*uScr*.5;vec3 dir=normalize(vec3(sc.x,-sc.y*uB.x-uB.y*uB.z,sc.y*uB.y-uB.x*uB.z));vec3 P;float far=0.;if(dir.z>-.02){P=uE+dir*9999.;far=1.;}else{float q=-uE.z/dir.z;P=uE+dir*q;far=ss(uB.z*1.5,uB.z*3.4,q);if(uB.y>.01)far=max(far,uB.y*ss(uB.z*.6,uB.z*1.45,q));}
vec3 V=-dir;vec2 w=P.xy,u=(w-uO)/uS;float in1=step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y)))*ss(0.,.03,min(u.y,1.-u.y)+step(uB.y,.001));
vec3 L=normalize(uL-vec3(w,0.));float ld=length(uL.xy-w)/uScr.y,pool=exp(-ld*ld*2.2);
// black glass with a skin of agar on it
float ag=fb(w*.011+3.),gr=vn(w*.9);vec3 col=vec3(.0036,.0033,.0029)*(.5+.9*ag)+vec3(.0125,.0105,.0078)*pool*(.4+.8*ag)+.0016*gr*pool;
vec2 cell=floor(w/34.),bc=(cell+.5+(vec2(h2(cell),h2(cell+7.))-.5)*.8)*34.;float br=1.2+5.*pow(h2(cell+3.),5.);if(h2(cell+11.)>.86){float bd=length(w-bc)/br;col+=vec3(.05,.045,.035)*(ss(1.25,.95,bd)*ss(.62,.98,bd))*(.35+.65*ss(-.4,1.,dot(normalize(w-bc+.01),normalize(uL.xy-w))))*(.4+pool);}
vec2 T0=vec2(0.);float b0=0.;vec3 tis=vec3(0.);float al=0.;
vec4 pr=textureLod(uP,uv,0.);
if(in1>0.){vec2 e=vec2(1.5)/uN;float beat=uTime*1.9-(w.x*.006+w.y*.008)-3.*vn(w*.004);float pu=1.+.16*sin(beat);
vec2 m5=bl(u,5.),m3=bl(u,3.);col+=(vec3(.34,.205,.028)*m5.r+vec3(.30,.03,.05)*m5.g)*.075;
T0=bt(u)*pu;float hL=hi(bt(u-vec2(e.x,0.))*pu),hR=hi(bt(u+vec2(e.x,0.))*pu),hD=hi(bt(u-vec2(0.,e.y))*pu),hU=hi(bt(u+vec2(0.,e.y))*pu);b0=hi(T0);
float wide=textureLod(uT,u-vec2(4.,0.)/uN,2.2).r+textureLod(uT,u-vec2(4.,0.)/uN,2.2).g,wR=textureLod(uT,u+vec2(4.,0.)/uN,2.2).r+textureLod(uT,u+vec2(4.,0.)/uN,2.2).g,wD=textureLod(uT,u-vec2(0.,4.)/uN,2.2).r+textureLod(uT,u-vec2(0.,4.)/uN,2.2).g,wU=textureLod(uT,u+vec2(0.,4.)/uN,2.2).r+textureLod(uT,u+vec2(0.,4.)/uN,2.2).g;vec2 G=vec2(hR-hL,hU-hD)*2.6+vec2(wR-wide,wU-wD)*.36;{vec2 k=vec2(10.)/uN;vec2 a0=textureLod(uT,u-vec2(k.x,0.),3.4).rg,a1=textureLod(uT,u+vec2(k.x,0.),3.4).rg,a2=textureLod(uT,u-vec2(0.,k.y),3.4).rg,a3=textureLod(uT,u+vec2(0.,k.y),3.4).rg;G+=vec2(a1.r+a1.g-a0.r-a0.g,a3.r+a3.g-a2.r-a2.g)*.30;}
// what is carried inside: grains that run one way and then back
vec2 fl=textureLod(uFl,u,0.).rg;float fs=min(length(fl),1.);fl=fs>.001?fl/max(length(fl),1e-4):vec2(0.);float surge=sin(uTime*.9),c1=fract(uTime*.55),c2=fract(uTime*.55+.5);vec2 mv=fl*34.*surge;float g1=vn((w-mv*(c1-.5))*.42),g2=vn((w-mv*(c2-.5))*.42+31.);float grain=mix(g1,g2,abs(c1*2.-1.));grain=mix(vn(w*.42+uTime*.15),grain,fs);
G+=(vec2(vn(w*.33+1.),vn(w*.33+9.))-.5)*.34*ss(.2,.6,b0);vec3 n=normalize(vec3(-G,1.));
float riv=T0.g/(T0.r+T0.g+1e-4);float coat=ss(.10,.34,b0),body=ss(.24,.74,b0),fat=ss(.7,2.6,m3.r+m3.g);
vec3 thin=mix(vec3(.52,.36,.022),vec3(.42,.035,.07),riv),mid=mix(vec3(1.,.60,.020),vec3(.92,.10,.14),riv),deep=mix(vec3(.94,.36,.006),vec3(.55,.012,.05),riv);
float dh=distance(w,uHx.xy),hx=ss(uHx.z,uHx.z-50.,dh)*ss(uHx.w-50.,uHx.w,dh);thin=mix(thin,vec3(.40,.10,.02),hx);mid=mix(mid,vec3(1.,.27,.035),hx);deep=mix(deep,vec3(.72,.10,.01),hx);
float dz=distance(w,uZap.xy),zap=exp(-pow((dz-uZap.z)/46.,2.))*uZap.w;
vec3 alb=mix(thin,mid,body);alb=mix(alb,deep,fat*.55);alb*=.80+.42*grain*body+.10;alb=mix(alb,vec3(1.,.95,.8),zap*.9);
float nl=dot(n,L),dif=pow(max(nl,0.),1.35)*.92+.20*ss(-.7,1.,nl);float occ=mix(1.,.62,ss(.3,2.,m3.r+m3.g)*(1.-body));float edge=coat*(1.-body);
tis=alb*(dif*(.55+.75*pool)*uBright*1.45)*occ+alb*vec3(1.,.55,.14)*.24+alb*vec3(1.,.8,.4)*edge*.30;tis+=mid*pow(clamp(1.-n.z,0.,1.),1.5)*.22*body;
vec3 H=normalize(L+V);float nh=max(dot(n,H),0.);float wet=.55+.45*vn(w*.07);vec3 H2=normalize(normalize(vec3(-.55,-.62,.62))+V);float n2=max(dot(n,H2),0.);tis+=vec3(1.,.97,.90)*(pow(nh,240.)*2.1+pow(nh,36.)*.20)*wet*coat*(.5+pool)+vec3(.92,.96,1.)*(pow(n2,170.)*.75+pow(n2,26.)*.07)*wet*coat;
vec3 rf=reflect(-V,n);float rr=length(rf.xy-vec2(.10,-.16));tis+=vec3(1.,.93,.78)*ss(.10,.0,abs(rr-.62))*.16*wet*body;float win=ss(.34,.26,abs(rf.x+.38))*ss(.30,.22,abs(rf.y+.42));tis+=vec3(1.,.96,.86)*win*.045*body*wet;tis+=zap*vec3(1.,.7,.35)*.6*coat;
al=coat*in1;vec2 off=normalize(w-uL.xy+.001)*7./uS;float sh=ss(.1,.8,hi(bt(u+off*-1.)));col*=1.-.75*sh*in1;}
col=mix(col,pr.rgb/max(pr.a,1e-3),pr.a*1.);float over=al*mix(1.,.62+.38*ss(.5,.8,b0),pr.a);col=mix(col,tis,over);
// the glass wall of the dish, dimmer where the menu lies over it
float r=length(w-uC),rim=r-uR;if(rim>-60.){vec2 rd=(w-uC)/r;float la=dot(rd,normalize(uL.xy-uC+.01)),k=ss(-46.,-2.,rim)*(1.-ss(0.,3.,rim));col*=1.-.55*k;float g1=exp(-pow((rim+3.)/2.6,2.)),g2=exp(-pow((rim-13.)/3.2,2.)),g3=exp(-pow((rim+30.)/9.,2.));float band=.35+.65*pow(.5+.5*la,3.)+.7*pow(max(-la,0.),14.);band*=.2+.8*ss(24.,70.,w.y);if(rim>0.)col=vec3(.012,.012,.014)+col*.12*ss(30.,0.,rim);col+=vec3(.80,.90,1.)*(g1*.55+g2*.38)*band+vec3(.5,.55,.6)*g3*.05*band;if(rim>19.)col*=ss(60.,19.,rim)*.7+.15;}
col*=mix(1.,.0,far);if(uB.y>.3){float up=ss(.55,.97,uB.y),sl=uE.x*.0012;if(dir.z>-.02)col+=back(dir,sl,0.)*up;else{vec3 m=vec3(dir.xy,-dir.z);m.x+=(vn(w*.05)-.5)*.02;m.z+=(vn(w*vec2(.03,.012)+4.)-.5)*.03;float fr=.05+.95*pow(1.-m.z,7.);col+=back(m,sl,0.)*fr*up*(1.-.55*al)*.85;col+=lamp(vec3(dir.x,dir.y,.045))*far*up*.30;}}vec2 q=uv-.5;col*=1.-.62*dot(q,q);col=film(col);col+=(h2(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022;o=vec4(col*uWake,1.);}`;
