/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the graphics card is told: the sky itself, stars, drawn lines, engraved figures, a beam, a spark and a meteor.
import { RIPPLE } from './earth.js';
export const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 uRes;uniform float uT,uK,uNight,uDim;uniform mat3 uCam,uP;uniform float uLst,uLat;
const float PI=3.14159265;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec3 east(vec3 e,float L){float c=cos(L),s=sin(L),a=cos(uLat),b=sin(uLat);float x=c*e.x+s*e.y,y=-s*e.x+c*e.y;return vec3(y,a*e.z-b*x,a*x+b*e.z);}
vec2 plane(vec3 c){return c.xy*2./max(1.+c.z,.05);}
vec3 dirAt(vec2 p){float r=dot(p,p);return vec3(p*4.,4.-r)/(4.+r);}
float thin(float up){return exp(-.17*(1./(max(up,0.)+.025*exp(-11.*max(up,0.)))-1.));}
`;
export const QUAD = HEAD + 'in vec2 p;out vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}';
// the Milky Way, once, into a map: real brightness on a one degree grid, with finer grain and dust made up between
export const MILK =
  HEAD +
  `in vec2 uv;out vec4 o;uniform sampler2D uG;
vec2 g(vec2 q){return texture(uG,vec2(q.x/360.+.5/360.,(q.y+45.)/90.)).rg*5.;}float rid(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){float n=1.-abs(vn(p)*2.-1.);s+=a*n*n;p=p*2.07+vec2(5.3,1.7);a*=.52;}return s;}
vec3 milk(vec2 q){vec2 w=vec2(fb(q*.45)-.5,fb(q*.45+40.)-.5),w2=vec2(fb(q*1.7+9.)-.5,fb(q*1.7+70.)-.5);vec2 s=q+w*5.+w2*1.8;float hi=0.,lo=g(q+w*6.).g;for(int i=0;i<9;i++){vec2 k=vec2(float(i%3)-1.,float(i/3)-1.);hi+=g(s+k*.9).r;}hi/=9.;
float far=mod(q.x+180.,360.)-180.,core=exp(-far*far/2400.),b=q.y;float f2=fb(q*2.6+w2*2.),f4=fb(q*7.),lane=rid(vec2(q.x*.10,q.y*.34)+w*1.1+3.),fine=rid(vec2(q.x*.42,q.y*.8)+w*1.4);
float cloud=fb(vec2(q.x*.17,q.y*.40)+w*1.5+11.),wisp=fb(q*vec2(.8,1.25)+w2*2.2),thread=rid(q*vec2(.9,1.5)+w2*2.6);float dust=smoothstep(.45,.68,cloud+.28*(wisp-.5))*exp(-b*b/40.)*(.74+.24*core)+smoothstep(.58,.98,fine)*exp(-b*b/55.)*.42*(.4+wisp)+smoothstep(.60,.93,lane)*exp(-b*b/26.)*.46*(.3+wisp)+smoothstep(.62,1.,thread)*exp(-b*b/30.)*.30;dust=clamp(dust,0.,.965);
float v=(.105*pow(lo,1.15)+.075*pow(max(hi-.55,0.),1.35))*(.22+.98*f2+.44*f4)*(.62+.5*core+.35*smoothstep(1.2,2.6,lo));float bare=v;v*=1.-dust;v=.62*pow(max(v,0.),.86);
vec3 c=mix(mix(vec3(.30,.46,1.),vec3(.78,.84,1.),smoothstep(.02,.30,v)),mix(vec3(1.,.50,.22),vec3(1.,.86,.62),smoothstep(.04,.40,v)),clamp(core*1.15+.12*smoothstep(1.2,2.6,lo),0.,1.))*v;
c+=vec3(.62,.24,.10)*bare*smoothstep(.10,.55,dust)*(1.-smoothstep(.55,.95,dust))*(.18+.5*core);c+=vec3(.30,.10,.42)*bare*(1.-core)*smoothstep(.45,.75,fb(q*.5+31.))*.40;
vec4 neb[20]=vec4[20](vec4(6.,-1.2,1.1,1.),vec4(287.6,-.6,1.6,1.2),vec4(209.,-19.4,1.,1.5),vec4(85.,-1.,1.7,1.),vec4(206.3,-2.,1.1,1.),vec4(160.,-12.,1.3,.8),vec4(17.,.8,.8,1.),vec4(133.9,1.,1.,1.),vec4(137.6,1.,.9,.9),vec4(78.5,1.8,2.4,.7),vec4(15.1,-.7,.6,1.),vec4(351.2,.6,.8,.8),vec4(294.8,-1.7,1.,.8),vec4(258.,-3.,6.5,.26),vec4(195.,-12.,3.2,.34),vec4(99.3,3.7,1.4,.7),vec4(203.,2.2,1.2,.6),vec4(224.,-2.2,1.2,.7),vec4(207.,-17.,2.2,.4),vec4(212.,-24.,4.5,.18));for(int i=0;i<20;i++){vec2 k=q-neb[i].xy;k.x=mod(k.x+180.,360.)-180.;k+=w2*neb[i].z*1.5;c+=mix(vec3(1.,.13,.24),vec3(1.,.42,.62),exp(-dot(k,k)*2.))*.26*neb[i].w*exp(-dot(k,k)/(neb[i].z*neb[i].z*.8))*(.10+2.1*f4*f4+.5*max(thread-.4,0.));}
{vec2 k=q-vec2(353.,17.);k.x=mod(k.x+180.,360.)-180.;k+=w2*2.;float e=exp(-dot(k,k)/9.);c+=(vec3(.24,.36,.95)*e+vec3(1.,.55,.18)*exp(-dot(k-vec2(1.4,-2.),k-vec2(1.4,-2.))/3.))*.16*(.3+f4);k=q-vec2(166.6,-23.5);k+=w2*.6;c+=vec3(.30,.48,1.)*.30*exp(-dot(k,k)/1.1)*(.4+f4);}
return c;}
// the noise has a join in it, so the two ends are laid over each other where the Milky Way is faintest
void main(){vec2 q=vec2((uv.x*.5+.5)*360.,uv.y*45.),n=vec2(q.x>187.?q.x-360.:q.x,q.y);vec3 c=milk(n);if(n.x>173.)c=mix(c,milk(n-vec2(360.,0.)),smoothstep(173.,187.,n.x));float v=max(c.r,max(c.g,c.b));vec2 px=floor(gl_FragCoord.xy);float r=h1(px),d=clamp(v*1.9,0.,.7)*.34+.006;c+=step(1.-d,r)*(.05+.8*pow(h1(px+7.),7.))*mix(vec3(.62,.78,1.),vec3(1.,.76,.52),h1(px+3.));
o=vec4(sqrt(clamp(c,0.,1.)),1.);}`;
export const SKY =
  HEAD +
  RIPPLE +
  `in vec2 uv;out vec4 o;uniform sampler2D uMW;uniform vec3 uSun,uMoon,uMoonL,uPole,uCity;uniform mat3 uToEq,uToPlace;uniform float uLit,uFlash,uMoonOn,uVeil,uWater,uRough;uniform vec4 uCalm;uniform vec3 uNova;
const mat3 GAL=mat3(-.0548755604,.4941094279,-.8676661490,-.8734370902,-.4448296300,-.1980763734,-.4838350155,.7469822445,.4559837762);
void main(){vec3 c=dirAt(uv*uRes/uRes.y*uK),d=c*uCam;float wet=0.;if(d.z<0.){vec3 a=d*uToPlace;vec3 P=a*(uWater/min(a.z,-.0004));float D=length(P);vec2 s=ripple(P.xy,D,uRough);a=normalize(vec3(a.x+s.x*.8,a.y+s.y*.3,-a.z+s.y*2.2));a.z=abs(a.z);d=uToPlace*a;wet=1.;}
float up=d.z,X=thin(up),z=max(up,0.);vec3 e=uToEq*d,g=GAL*e;float l=atan(g.y,g.x)/(2.*PI),b=asin(clamp(g.z,-1.,1.))/PI*180.;
vec2 mq=vec2(fract(l),clamp(b/90.+.5,.002,.998));vec3 mw=textureGrad(uMW,mq,vec2(.0006,0.),vec2(0.,.0024)).rgb;mw=mw*mw*smoothstep(45.,34.,abs(b));
vec3 lm=vec3(.0548,.3409,-.9385);float cl=acos(clamp(dot(e,lm),-1.,1.)),sm=acos(clamp(dot(e,vec3(.2879,.0675,-.9553)),-1.,1.));mw+=vec3(.66,.78,1.)*(.13*exp(-cl*cl/.0040)+.09*exp(-sm*sm/.0011))*(.5+1.*vn(e.xy*60.))+vec3(1.,.3,.45)*.10*exp(-pow(cl/.028-.9,2.)*9.)*smoothstep(.6,.8,vn(e.xy*42.));{float an=acos(clamp(dot(e,vec3(.7402,.1373,.6582)),-1.,1.));vec3 q=e-vec3(.7402,.1373,.6582);float t=q.z*.85+q.x*.5;mw+=vec3(.95,.88,.82)*.16*exp(-an*an/.0003-t*t*1800.);}
float sa=uSun.z,day0=smoothstep(-.09,.16,sa),day=day0*(1.-uVeil),night=mix(1.-smoothstep(-.31,-.10,sa),1.,uVeil),mu=dot(d,uSun),md=dot(d,uMoon),moonUp=uLit*smoothstep(-.06,.22,uMoon.z)*uMoonOn;
vec2 cb=abs(uv-uCalm.xy)-uCalm.zw;float calm=1.-smoothstep(0.,.42,length(max(cb,0.)));
float dark=night*(1.-.22*moonUp)*(1.-.86*calm),low=1.-z;
vec3 col=mix(vec3(.0052,.0076,.0165),vec3(.0011,.0020,.0066),smoothstep(0.,.75,z))*(.35+.65*night);
// airglow: thin air shining by itself, green about a hand above the horizon, red over it, combed into waves
vec2 ag=d.xy/(z+.16);float comb=fb(ag*vec2(.55,.9)+uT*.006),fine=fb(vec2(dot(ag,vec2(.8,.6))*5.5,dot(ag,vec2(-.6,.8))*.8)+comb*2.+uT*.01),wave=.30+1.05*smoothstep(.25,.85,comb)*(.55+.9*fine);
col+=(vec3(.0040,.0215,.0118)*exp(-pow((up-.17)/.115,2.))+vec3(.0170,.0052,.0058)*exp(-pow((up-.44)/.17,2.))*.62+vec3(.0150,.0105,.0050)*exp(-z*11.))*wave*night*(1.-.55*calm);
col+=mw*2.9/(1.+1.25*mw)*pow(X,.8)*dark;
float eb=asin(clamp(dot(d,uPole),-1.,1.)),el=acos(clamp(mu,-1.,1.));col+=vec3(.95,.86,.72)*.017*exp(-abs(eb)/(.10+.12*el))*pow(1./(el+.42),1.7)*X*dark;
vec2 az=normalize(d.xy+1e-5);float cw=.5+.5*dot(az,uCity.xy);col+=vec3(1.,.44,.15)*uCity.z*pow(cw,5.)*(exp(-z*13.)+.16*exp(-z*3.6))*night;
col+=uVeil*day0*(vec3(.95,.40,.12)*exp(-z*9.)*.10+vec3(.006,.014,.046)*(.3+low));
// moonlight in the air, and the Moon: a globe, lit from where the Sun really is
col+=vec3(.0012,.0034,.0098)*moonUp*(.35+.9*low)*night;float ma=acos(clamp(md,-1.,1.));col+=vec3(.66,.74,.92)*moonUp*(.085*exp(-ma*13.)+.010*exp(-ma*3.6)+.30*exp(-ma*46.))*(.4+.6*night);
const float R=.0215;if(ma<R*1.1&&uMoonOn>.01){vec3 rt=normalize(cross(uMoon,vec3(0,0,1))),u2=cross(rt,uMoon);vec2 m=vec2(dot(d,rt),dot(d,u2))/sin(R);float r2=dot(m,m);vec3 q=vec3(m,sqrt(max(0.,1.-r2)));vec3 n=normalize(q.x*rt+q.y*u2-q.z*uMoon);
vec2 k=m*(1.+.35*r2);float mare=smoothstep(.44,.60,fb(k*1.55+vec2(3.1,8.))*.8+.30*exp(-dot(k-vec2(-.42,.30),k-vec2(-.42,.30))*3.5)+.22*exp(-dot(k-vec2(.34,.28),k-vec2(.34,.28))*7.)-.22*smoothstep(-.2,-.8,k.y)),rough=fb(k*7.+3.);vec2 pit=vec2(0.);for(int i=0;i<3;i++){float f=5.+float(i)*6.;vec2 a=k*f+float(i)*7.3,ic=floor(a),fc=fract(a)-.5;vec2 jt=vec2(h1(ic),h1(ic+9.))*.5-.25;float r=length(fc-jt),s=.10+.22*h1(ic+4.);pit+=(fc-jt)/max(r,.02)*(smoothstep(s,s*.72,r)*smoothstep(s*.3,s*.8,r)-.5*smoothstep(s*1.5,s,r)*step(s,r))*step(.35,h1(ic+2.))*(.55-.13*float(i));}
vec3 nb=normalize(n+(rt*pit.x+u2*pit.y)*(1.-.6*mare)*.8);float s0=dot(n,uMoonL),li=smoothstep(-.03,.10,s0)*clamp(dot(nb,uMoonL)*.75+.34,0.,1.);float ray=exp(-dot(k-vec2(-.08,-.70),k-vec2(-.08,-.70))*26.)*.5;vec3 mc=mix(vec3(1.02,.98,.90),vec3(.42,.44,.47),mare*.82)*(.70+.45*rough+ray)*(li*1.15)+vec3(.012,.017,.028)*(.6+.6*rough)*(1.-li);col=mix(col,mc*(1.-.35*day)+col*day*.7,smoothstep(1.02,.95,sqrt(r2))*uMoonOn);}
// sun, dawn and dusk
float tw=exp(-pow((sa+.045)/.135,2.))*(1.-uVeil),al=.5+.5*dot(az,normalize(uSun.xy+1e-5));vec3 dusk=vec3(1.,.34,.075)*exp(-z*13.)*pow(al,2.2)*1.15+vec3(.98,.48,.30)*exp(-z*5.)*pow(al,2.)*.42+vec3(.42,.24,.42)*exp(-z*3.)*.16+vec3(.035,.085,.21)*(1.1-.6*z);col+=dusk*tw*.95;
vec3 blue=mix(vec3(.080,.170,.330),vec3(.008,.036,.130),pow(z,.5))*(1.-.35*calm);blue+=vec3(1.,.88,.68)*(.09*pow(max(mu,0.),14.)+.42*pow(max(mu,0.),130.))*(1.-.8*calm);col=mix(col,blue,day);col+=vec3(1.,.93,.8)*day*(4.*smoothstep(.99985,.99997,mu)+1.1*pow(max(mu,0.),2600.));
col+=uFlash*(vec3(.34,.25,.17)*exp(-5.5*acos(clamp(dot(c,uNova),-1.,1.)))+vec3(.012,.012,.016));
col*=uDim*mix(1.,.86,wet);col=1.-exp(-col*2.3);col=pow(col,vec3(1./2.2));col=mix(col,col*col*(3.-2.*col),.35);vec2 q=uv;col*=1.-.16*dot(q,q)*(1.-day*.5);col/=1.+calm*mix(3.4,1.8,day)*max(0.,dot(col,vec3(.33))-.2);col+=(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)*.016;o=vec4(col,1.);}`;
export const STAR_V =
  HEAD +
  `in vec2 q;in vec3 d;in vec4 m;in vec3 t1,t2;in vec2 w;uniform float uTrail,uMix,uTwo,uPx,uBlast,uHere,uDense,uMirror;uniform vec4 uCalm,uBeam;uniform mat3 uHand;uniform vec3 uNova;out vec4 col;out vec3 k;out vec2 kg;
vec3 tint(float b){return b<.3?mix(vec3(.36,.56,1.),vec3(.82,.90,1.),clamp((b+.25)/.55,0.,1.)):b<.95?mix(vec3(.94,.95,1.),vec3(1.,.77,.42),(b-.3)/.65):mix(vec3(1.,.77,.42),vec3(1.,.40,.13),clamp((b-.95)/.7,0.,1.));}
vec3 place(float s,float g){vec3 e=east(uP*d,uLst-s*uTrail*(1.-g));if(uMirror>.5)e.z=-e.z;vec3 a=uCam*e;if(g>0.){vec3 b=uCam*(uHand*mix(t1,t2,smoothstep(0.,1.,clamp(uTwo*1.6-fract(w.y)*.6,0.,1.))));vec3 side=cross(a,b);a=normalize(mix(a,b,g)+side*sin(g*PI)*(.35+m.w*.5));}
if(uBlast>0.){vec3 v=a-uNova*dot(a,uNova);float r=acos(clamp(dot(a,uNova),-1.,1.)),f=uBlast*2.2;a=normalize(a+normalize(v+1e-4)*.42*exp(-pow((r-f)*4.,2.))*exp(-uBlast*1.0));}return a;}
void main(){float g=uMirror>.5?0.:w.x*smoothstep(0.,1.,clamp(uMix*1.7-m.w*.7,0.,1.));vec3 c=place(q.x,g),c2=place(q.x>.5?q.x-.06:q.x+.06,g);vec2 a=plane(c),b=plane(c2),t=(b-a)*(q.x>.5?-1.:1.);vec2 n=length(t)>1e-6?normalize(t):vec2(1,0);
float mag=mix(m.x,w.y>1.5?(uDense-1.9)*.9-.1+m.w*.9:uDense+2.6*sqrt(m.w)-1.7*step(.985,m.w),g*uHere);vec3 h=c*uCam;float hz=uMirror>.5?-h.z:h.z;float X=mix(thin(hz),1.,g);float low=1.-smoothstep(.05,.6,hz);float br=pow(10.,-.25*(mag-2.75))*mix(X,1.,.1);float big=max(0.,2.6-mag);if(uBeam.w>0.)br*=1.+uBeam.w*smoothstep(.13,.03,acos(clamp(dot(c,uBeam.xyz),-1.,1.)));
float tw=1.+(.12+.5*low)*(sin(uT*(5.+m.w*7.)+m.w*90.)*.5+sin(uT*(11.+m.w*5.)+m.w*40.)*.35)*(1.-g*.3)*step(uTrail,.001);
float glow=step(.5,g)*uHere;float R=uPx*max(3.4+11.*pow(big,.9)*(1.-.62*g),glow*9.);vec2 e=q.x<.01?-n:q.x>.99?n:vec2(0.);vec2 px=a/uK*uRes.y*.5+(e+vec2(-n.y,n.x)*q.y)*R;vec2 A=plane(place(0.,g)),B=plane(place(1.,g));float L=length(B-A)/uK*uRes.y*.5;
k=vec3(q.x<.01?-1.:q.x>.99?1.:0.,q.y,big);kg=vec2(glow,R/uPx);float dimm=uTrail>0.?1.7/(1.+L/(min(R,uPx*9.)*.9)):1.;col=vec4(mix(vec3(1.),tint(m.y),.95-.4*g)*min(br,3.4)*tw*max(dimm,uTrail>0.?.16:0.)*mix(uNight,1.,g),1.);vec2 cb=abs(px/uRes*2.-uCalm.xy)-uCalm.zw;col.rgb*=mix(mix(.10,1.,smoothstep(0.,.34,length(max(cb,0.)))),1.,g);if(uMirror>.5)col.rgb*=.62;if(g<.01)col.rgb*=smoothstep(-.004,.012,hz);if(c.z<-.75||hz<-.004&&g<.01||(uNight<.004&&g<.01))px=vec2(-9e4);gl_Position=vec4(px/uRes*2.,0.,1.);}`;
export const STAR_F =
  HEAD +
  `in vec4 col;in vec3 k;in vec2 kg;out vec4 o;void main(){float r=length(k.xy);float R=kg.y,p=r*R,w=1.+.42*k.z;float core=exp(-p*p*.62/w),edge=smoothstep(1.,.45,r);float halo=(.13*exp(-p*.50/w)+.026*k.z*exp(-p*.20)+.006*k.z*k.z*exp(-p*.085))*smoothstep(1.,0.,r);vec2 cr=abs(k.xy)*R;halo+=.012*k.z*k.z*(exp(-cr.x*1.9-cr.y*.20)+exp(-cr.y*1.9-cr.x*.20))*edge;float t=dot(col.rgb,vec3(.33));vec3 c=mix(col.rgb,vec3(t)*1.1,.45*core)*core*1.15+mix(col.rgb,col.rgb*col.rgb/max(t,.05),.55)*halo;c+=vec3(.8)*core*core*max(0.,t-.8);c+=kg.x*vec3(.50,.62,1.)*.016*exp(-p*p*.05)*edge;o=vec4(c,0.);}`;
export const LINE_V =
  HEAD +
  `in vec2 q;in vec3 a,b;in vec4 f;in vec3 g;uniform sampler2D uG;uniform float uPx,uUnit;uniform vec4 uQuiet;uniform bool uOwn;uniform mat3 uHand;out vec2 k;out vec4 c;
vec3 pl(vec3 d){return uOwn?uCam*(uHand*d):uCam*east(uP*d,uLst);}
void main(){vec4 s=texelFetch(uG,ivec2(int(g.x),0),0);vec3 A=pl(a),B=pl(b);vec2 p=(plane(A)+f.xy*uUnit)/uK*uRes.y*.5,r=(plane(B)+f.zw*uUnit)/uK*uRes.y*.5;vec2 n=normalize(r-p+1e-5);float w=uPx*g.z*.5+1.;vec2 x=mix(p,r,q.x)+(n*(q.x*2.-1.)*.5*uPx*g.z+vec2(-n.y,n.x)*q.y)*w;k=vec2(q.y*w,uPx*g.z*.5);float vis=smoothstep(g.y,g.y+.12,s.g*1.12);vec3 h=A*uCam;vec2 qz=p/uRes*2.;vec2 cb=abs(qz-uQuiet.xy)-uQuiet.zw;float quiet=uOwn?1.:mix(.06,1.,smoothstep(0.,.12,length(max(cb,0.))));c=vec4(s.r*vis*quiet*smoothstep(-.05,.06,h.z+(uOwn?.2:0.)),s.b,0.,0.);if(A.z<-.6||B.z<-.6||c.x<.003)x=vec2(-9e4);gl_Position=vec4(x/uRes*2.,0.,1.);}`;
export const LINE_F =
  HEAD +
  'in vec2 k;in vec4 c;out vec4 o;void main(){float a=smoothstep(.75,-.35,abs(k.x)-k.y);vec3 t=mix(vec3(.95,.79,.50),vec3(.55,.84,1.),c.y);o=vec4(t*a*c.x,0.);}';
// a drawn figure, laid on its own patch of sky. The lines come out of its stars and run to meet each other
export const PLATE =
  HEAD +
  `in vec2 uv;out vec4 o;uniform sampler2D uInk,uWash;uniform mat3 uOnto;uniform vec4 uBox;uniform float uTurn,uAlpha,uGrow;uniform vec3 uTint;
void main(){vec3 d=dirAt(uv*uRes/uRes.y*uK),v=uOnto*d;if(v.z<.5)discard;vec2 p=v.xy*2./(1.+v.z)*57.29578*uTurn,q=(p-uBox.xy)/(uBox.zw-uBox.xy);q.y=1.-q.y;vec4 w=texture(uWash,q);float ink=texture(uInk,q).r;if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))discard;
float g=uGrow*1.3-w.g,on=smoothstep(0.,.16,g),front=exp(-g*g/.0022)*step(uGrow,.98),low=smoothstep(-.02,.06,(d*uCam).z);float sp=step(.93,h1(floor(gl_FragCoord.xy*.7)))*front*w.b;float veil=w.b*on*(.12+.88*w.r);
vec3 c=uTint*veil*.150+mix(vec3(1.,.93,.80),uTint,.16)*(ink*(on+front*.8)*.96+sp*.8);float k=uAlpha*low;o=vec4(c*k,1.-k*(veil*.10+w.b*on*.16+ink*on*.62));}`;
export const BEAM =
  HEAD +
  `in vec2 uv;out vec4 o;uniform vec3 uFrom,uTo;uniform float uOn;void main(){vec2 p=uv*uRes/uRes.y*uK,a=plane(uFrom),b=plane(uTo),d=b-a;float L=length(d);d/=L;vec2 q=p-a;float s=dot(q,d),t=abs(dot(q,vec2(-d.y,d.x)));if(s<-.02){discard;}float x=max(s,0.)/L,w=.0035+.050*x*L,dust=.70+.6*vn(vec2(s*9.-uT*.10,dot(q,vec2(-d.y,d.x))*14.));float i=exp(-t*t/(w*w)*1.4)*(.030/(.10+x)+.012)*dust*smoothstep(1.35,.35,x)+exp(-t*t/(w*w)*7.)*.05/(.10+x*1.4)*smoothstep(1.2,.2,x);float r=length(q);i+=.00030/(r*r+.00022)+.012*exp(-r*22.);float e=length(p-b);i+=.018*exp(-e*e*90.);o=vec4(vec3(.62,.80,1.)*i*uOn,0.);}`;
export const FLARE =
  HEAD +
  `in vec2 uv;out vec4 o;uniform vec3 uNova;uniform float uHot,uRing;void main(){vec2 p=(uv*uRes/uRes.y*uK-plane(uNova));float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(1.,.93,.82)*uHot*(.00042/(r*r+.00006)+.010/(r+.02)*exp(-r*3.4));float ray=0.;for(int i=0;i<3;i++){float t=float(i)*PI/3.+.3;vec2 q=vec2(cos(t)*p.x+sin(t)*p.y,-sin(t)*p.x+cos(t)*p.y);ray+=exp(-abs(q.y)*260.)*exp(-abs(q.x)*9.);}c+=vec3(1.,.72,.42)*ray*uHot*.55;if(uRing>0.){float R=uRing*1.7,w=.018+uRing*.05;float n=fb(vec2(a*3.,r*7.-uRing*4.));c+=mix(vec3(1.,.45,.18),vec3(.35,.75,1.),smoothstep(-w,w,r-R))*exp(-pow((r-R)/w,2.))*(.35+1.2*n)*exp(-uRing*2.3)*1.5;c+=vec3(1.,.42,.2)*smoothstep(R,R*.3,r)*.12*n*exp(-uRing*3.);}o=vec4(c,0.);}`;
export const METEOR_V =
    HEAD +
    `in vec2 q;uniform vec3 uA2,uB2;uniform float uPx,uW;out vec2 k;void main(){vec2 a=plane(uCam*uA2)/uK*uRes.y*.5,b=plane(uCam*uB2)/uK*uRes.y*.5,n=normalize(b-a+1e-4);vec2 x=mix(a,b,q.x)+vec2(-n.y,n.x)*q.y*uPx*uW*mix(.4,1.,q.x)+n*(q.x-.5)*uPx*uW*2.;k=q;gl_Position=vec4(x/uRes*2.,0.,1.);}`,
  METEOR_F =
    HEAD +
    'in vec2 k;out vec4 o;uniform vec4 uHue;void main(){float s=pow(k.x,2.6),w=exp(-k.y*k.y*7.);o=vec4(mix(vec3(.35,.9,.62),uHue.rgb,smoothstep(.45,.95,k.x))*s*w*uHue.a,0.);}';
