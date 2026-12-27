/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One light, five ways of making a picture. LIGHT works out what falls on a point: sun, the patch from your mirror, a lamp, the moon, or nothing.
// Each answer is a number that passes .5 exactly at the edge of the light, so the edge can be cut as cleanly as with a knife at any size.
export const LAMPS = 6;
export const LIGHT = `
uniform vec3 uEye;uniform float uFocal,uPx,uT;uniform sampler2D uNoise;
uniform sampler2DShadow uSh,uMSh,uLSh;uniform mat4 uShM,uMShM,uLM[${LAMPS}];
uniform vec4 uKey;     // towards the sun or the moon; w: 1 it's the sun, 0 it's the moon
uniform float uKeyOn;uniform vec4 uCloud[3];uniform vec4 uMir;uniform vec4 uMirS; // the mirror: where it is, how much; its shape
uniform vec4 uLP[${LAMPS}],uLD[${LAMPS}];uniform float uNight,uSwap;uniform vec4 uBlast;
uniform sampler2D uName;uniform vec4 uNameAt; // the carved letters: how far inside a stroke each point of the wall is
vec4 n4(vec2 p){return texture(uNoise,p);}
#ifndef VERT
float cut(float f){float w=clamp(fwidth(f)*.75,.0004,.35);return smoothstep(.5-w,.5+w,f);}
float tap9(sampler2DShadow s,vec3 q,float e){float v=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 o=(vec2(i,j)-1.5)*1.15;v+=texture(s,vec3(q.xy+o*e,q.z));}return v/16.;}
float tap4(sampler2DShadow s,vec3 q,float e){return (texture(s,vec3(q.xy+vec2(-e,-e),q.z))+texture(s,vec3(q.xy+vec2(e,-e),q.z))+texture(s,vec3(q.xy+vec2(-e,e),q.z))+texture(s,vec3(q.xy+vec2(e,e),q.z)))*.25;}
float cloudy(vec3 P){float f=1.;vec3 d=uKey.xyz;vec2 q=P.xz-d.xz/max(d.y,.12)*P.y;for(int i=0;i<3;i++){vec4 c=uCloud[i];if(c.w<=0.)continue;vec2 e=(q-c.xy)*vec2(.72,1.);float r=length(e),w=(n4(q*.011+float(i)*.37).r-.5)*1.5+(n4(q*.045+float(i)).g-.5)*.34;f=min(f,.5+(r-c.w-w*min(c.w,2.2))*.35);}return f;}
// how deep the letters go at a point of the wall
float deep(vec2 p){vec2 q=(p-uNameAt.xy)/uNameAt.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return max(0.,texture(uName,q).r)*.84;}
float brick(vec2 uv){return n4(uv*.041+.37).g+(n4(uv*.33).r-.5)*.10;}
float inCut(vec3 Q,vec3 L){if(L.z<.02)return 0.;float m=1.,z=-Q.z;if(z<.003)return 1.;float far=z/L.z;for(int i=1;i<=9;i++){float s=far*float(i)/9.;vec3 p=Q+L*s;m=min(m,p.z+deep(p.xy)+.0015);}return .5+m*26.;}
// x: sun, y: mirror, z: lamp, w: moon. lampE: how strong the lamp light is, lampL: where it comes from
vec4 fall(vec3 P,vec3 N,float rel,bool carved,out float lampE,out vec3 lampL){
  vec4 F=vec4(0.);lampE=0.;lampL=vec3(0,1,0);float key=0.;
  if(uKeyOn>0.){vec4 q=uShM*vec4(carved?P+uKey.xyz*(.02-P.z/max(uKey.z,.08)):P+N*.025,1.);key=1.;if(all(lessThan(abs(q.xyz-.5),vec3(.498))))key=tap9(uSh,q.xyz-vec3(0,0,.0006),1./float(textureSize(uSh,0).x));key=min(key,.5+(dot(N,uKey.xyz)+rel*.10-.015)*7.);if(uKey.w>.5)key=min(key,cloudy(P));if(carved)key=min(key,inCut(P,uKey.xyz));}
  if(uKey.w>.5)F.x=key;else F.w=P.z>25.6?0.:key;
  if(uMir.w>0.){vec3 V=uMir.xyz-P;vec4 q=uMShM*vec4(carved?P+V*(-P.z+.02)/max(V.z,.1):P+N*.03,1.);if(q.w>0.){vec3 s=q.xyz/q.w;vec2 e=abs((s.xy-.5)*2.);vec2 r=uMirS.xy;vec2 k=e-r+.12;float d=length(max(k,0.))+min(max(k.x,k.y),0.)-.12;float m=.5-d*6.;if(m>0.&&d<.4)m=min(m,tap4(uMSh,s-vec3(0,0,.0004),1./float(textureSize(uMSh,0).x)));m=min(m,.5+(dot(N,normalize(V))-.03)*7.);if(carved)m=min(m,inCut(P,normalize(V)));F.y=m*step(.02,uMir.w);}}
  for(int i=0;i<${LAMPS};i++){vec4 l=uLP[i];if(l.w<=0.)continue;vec3 V=l.xyz-P;float d=length(V);if(d>9.5)continue;V/=d;float c=dot(-V,uLD[i].xyz),reach=l.w*9.;float f=min(.5+(c-uLD[i].w)*9.,.5+(reach-d)*.8);f=min(f,.5+(dot(N,V)+rel*.12+.02)*6.);if(f>.2){vec4 q=uLM[i]*vec4(carved?P+V*min(d*.9,(-P.z+.02)/max(V.z,.05)):P+N*.03,1.);vec3 s=q.xyz/q.w;vec2 cell=vec2(float(i%3),float(i/3));if(all(lessThan(abs(s.xy-.5),vec2(.49))))f=min(f,tap4(uLSh,vec3((s.xy+cell)/vec2(3.,2.),s.z-.0007),1./float(textureSize(uLSh,0).x)));}float dim=carved?mix(.16,1.,clamp(inCut(P,V),0.,1.)):1.;float e=dim*(max(0.,dot(N,V))*.8+.2)*l.w/(1.+d*d*.085)*smoothstep(uLD[i].w-.05,uLD[i].w+.3,c)*1.25;if(f>F.z){F.z=f;}if(f>.4&&e>lampE){lampE=e;lampL=V;}}
  // the bomb turns the rule round, out to the edge of its blast: what was lit is drawn, and what was dark is real
  if(uBlast.w>0.){float b=.5+(uBlast.w-length(P-uBlast.xyz)+(n4(P.xy*.05+P.z*.03).r-.5)*1.2)*.6;float lit=max(F.x,max(F.y,F.w));float turned=1.-max(lit,F.z);float k=step(.5,b);F.x=mix(F.x,min(turned,b),k);F.y*=1.-k;F.z=mix(F.z,min(F.z,1.-b),k);F.w*=1.-k;F.x=max(F.x,min(min(b,1.5-b),1.)*0.);}
  return F;}
// the same, cut into shares that add up to one: sun, lamp, moon; what's left is shade
vec3 shares(vec4 F){float d=cut(max(F.x,F.y)),l=cut(F.z)*(1.-d),m=cut(F.w)*(1.-d)*(1.-l);return vec3(d,l,m);}
// night comes up from the ground, the way the earth's own shadow does
float nightAt(vec3 P){return cut(.5+(uNight-P.y+(n4(P.xz*.02+P.y*.013).r-.5)*1.1)*3.);}
#endif
`;
const BONES = `uniform highp sampler2D uBones;
mat4 bone(int i){vec4 a=texelFetch(uBones,ivec2(0,i),0),b=texelFetch(uBones,ivec2(1,i),0),c=texelFetch(uBones,ivec2(2,i),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}`;
// paint mixed for a colour under a lamp: three mixtures, never a smooth fade
const GOUACHE = `
vec3 mixed(vec3 c,float e,float j){vec3 lo=mix(vec3(.17,.10,.27),c*vec3(.62,.42,.62),.45),mi=mix(c*vec3(1.02,.70,.44),vec3(.80,.36,.16),.22),hi=mix(c*vec3(1.22,1.02,.66),vec3(1.,.83,.45),.34),top=mix(c,vec3(1.,.95,.72),.62);e+=j;vec3 o=lo;o=mix(o,mix(lo,mi,.55),smoothstep(.13,.15,e));o=mix(o,mi,smoothstep(.25,.27,e));o=mix(o,mix(mi,hi,.6),smoothstep(.42,.44,e));o=mix(o,hi,smoothstep(.60,.62,e));o=mix(o,top,smoothstep(.95,.97,e));return o;}
float lampAt(vec3 P,vec3 N){float E=0.;for(int i=0;i<${LAMPS};i++){vec4 l=uLP[i];if(l.w<=0.)continue;vec3 V=l.xyz-P;float d=length(V);V/=d;float c=dot(-V,uLD[i].xyz);if(d>l.w*9.+.4)continue;E=max(E,(max(0.,dot(N,V))*.8+.2)*l.w/(1.+d*d*.085)*smoothstep(uLD[i].w-.05,uLD[i].w+.3,c)*1.25);}return E;}`;

export const BODY_V = `${BONES}
in vec3 aP;in vec4 aN;in vec2 aUV;in vec4 aC;in uint aBone;in uvec2 aX;uniform mat4 uVP;uniform float uHull,uFocal,uPx;uniform vec3 uEye;uniform sampler2D uNoise;
out vec3 vP,vN,vO;out vec2 vUV;out vec3 vC;out float vAo;flat out int vMat,vOnly;
void main(){mat4 m=aBone==0u?mat4(1.):bone(int(aBone));vec4 p=m*vec4(aP,1.);vec3 n=normalize(mat3(m)*aN.xyz);vO=aP;if(uHull>0.){float d=distance(p.xyz,uEye);float w=.75+.9*textureLod(uNoise,aP.xy*.7+aP.z*.41,0.).g;p.xyz+=n*uHull*uPx*w*d/uFocal*float(aX.y>>7u);}
vP=p.xyz;vN=n;vUV=aUV;vC=aC.rgb;vMat=int(aC.a*255.+.5);vAo=aN.w;vOnly=int(aX.x);gl_Position=uVP*p;if(uHull>0.&&aX.y<128u)gl_Position=vec4(2.,2.,2.,1.);}`;

export const DEPTH_V = `${BONES}
in vec3 aP;in vec4 aC;in uint aBone;in uvec2 aX;uniform mat4 uVP;flat out int vMat;void main(){mat4 m=aBone==0u?mat4(1.):bone(int(aBone));vec4 p=m*vec4(aP,1.);gl_Position=uVP*p;vMat=int(aC.a*255.+.5);if(aX.x!=0u||vMat==13)gl_Position=vec4(2.,2.,2.,1.);}`;
export const DEPTH_F = `flat in int vMat;void main(){}`;

// the photograph. Only ever seen where the sun falls, so it is always a sunny day in here
const PHOTO = `
uniform sampler2D uSett;uniform vec3 uSunC,uSkyC;uniform float uExp;
vec3 film(vec3 c){c*=uExp;c=(c*(2.35*c+.10))/(c*(2.26*c+.62)+.13);c=pow(clamp(c,0.,1.),vec3(.4545));float g=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(g)*vec3(1.01,1.,.97),c,.90-.18*smoothstep(.7,1.,g)),0.,1.);}
vec3 rgb(vec3 c){return pow(c,vec3(2.2));}
void frame(vec3 P,vec3 N,vec2 uv,out vec3 T,out vec3 B){vec3 a=dFdx(P),b=dFdy(P);vec2 s=dFdx(uv),t=dFdy(uv);vec3 p=cross(b,N),q=cross(N,a);T=p*s.x+q*t.x;B=p*s.y+q*t.y;float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));T*=k;B*=k;}
float rough(vec2 p){return n4(p*.09).g*.030+n4(p*.43).r*.011+n4(p*2.1).g*.0045+n4(p*8.3).b*.0014;}
vec3 bump(vec3 N,vec3 T,vec3 B,vec2 g){return normalize(N-T*g.x-B*g.y);}
`;
export const BODY_F = `${LIGHT}${GOUACHE}${PHOTO}
in vec3 vP,vN,vO;in vec2 vUV;in vec3 vC;in float vAo;flat in int vMat,vOnly;uniform float uDraw;out vec4 o;
vec3 lit(vec3 alb,vec3 N,vec3 V,vec3 L,vec3 Lc,float vis,float ao,float gloss,float shine){vec3 H=normalize(L+V);float nl=max(dot(N,L),0.);vec3 g=vec3(.62,.50,.36)*uSunC*.16*(.55-.45*N.y);vec3 c=alb*(Lc*nl*vis+uSkyC*(.55+.45*N.y)*ao+g*ao);c+=Lc*vis*nl*shine*pow(max(dot(N,H),0.),gloss)+uSkyC*shine*.35*pow(1.-max(dot(N,V),0.),4.);return c;}
void main(){
  vec3 P=vP,N=normalize(vN),V=normalize(uEye-P);if(dot(N,V)<0.&&vMat!=9)N=-N;vec2 uv=vUV;vec3 Tt,Bt;frame(P,N,uv,Tt,Bt);float ao=vAo,rel=0.;vec3 alb=rgb(vC),n=N;float gloss=20.,shine=.03;int m=vMat;bool carved=false;float inside=0.;float px=length(fwidth(P)),near=1.-smoothstep(.006,.05,px);
  // ---- what it's made of
  vec3 C=vC;float grain=n4(uv*1.7).b;
  if(m==0||m==10||m==17){ // lime plaster, put on by hand, rained on for a long time
    if(m==10){vec3 D=-V;vec2 p0=P.xy;float tz=0.;if(D.z<-.05){float pz=0.,ph=deep(p0);if(ph>0.||deep(p0+D.xy/-D.z*.05)>0.||deep(p0+D.xy/-D.z*.2)>0.){float s=.30/11.;for(int i=0;i<12;i++){float z=float(i)*s;vec2 q=p0+D.xy/-D.z*z;float h=deep(q);if(z>=h){float a=ph-pz,b=z-h;tz=mix(pz,z,a/(a+b+1e-5));break;}pz=z;ph=h;tz=z;}}P=vec3(p0+D.xy/-D.z*tz,-tz);}float h=deep(P.xy);inside=step(.002,h);if(h>.002){float e=.022;vec2 g=vec2(deep(P.xy+vec2(e,0))-deep(P.xy-vec2(e,0)),deep(P.xy+vec2(0,e))-deep(P.xy-vec2(0,e)))/(2.*e);N=normalize(vec3(g,1.));n=N;carved=true;ao*=1.-smoothstep(0.,.32,h)*.45;Tt=normalize(cross(vec3(0,1,0),N));Bt=cross(N,Tt);}uv=P.xy;}
    float dado=m==17?0.:smoothstep(.008+px,-.008-px,uv.y-1.22-(n4(vec2(uv.x*.11,.3)).r-.5)*.03),flake=smoothstep(.60,.60+.02+px*.3,n4(uv*.19+.6).g+(n4(uv*1.3).r-.5)*.16-.10*smoothstep(.5,0.,uv.y));dado*=1.-flake;C=mix(C,C*vec3(.66,.40,.33),dado);alb=rgb(C);
    float e=max(.02,px*1.2),h0=rough(uv);vec2 g=vec2(rough(uv+vec2(e,0))-h0,rough(uv+vec2(0,e))-h0)/e;rel=(n4(uv*.13).g-.5)+(n4(uv*.9).r-.5)*.6;
    vec4 a=n4(uv*.037),b=n4(uv*.21+.3),c=n4(uv*1.3),s=n4(vec2(uv.x*.55,uv.y*.028));float low=smoothstep(1.5,0.,P.y+(b.r-.5)*1.6),streak=smoothstep(.52,.80,s.g)*smoothstep(.35,.7,b.g);
    alb*=.80+.42*mix(.5,a.g,.8)+.16*(c.r-.5);alb=mix(alb,alb*vec3(.74,.66,.56),streak*.55);alb=mix(alb,alb*vec3(.58,.54,.44),low*.75);alb=mix(alb,alb*vec3(1.12,1.1,1.06),smoothstep(.58,.62,n4(uv*.052+.7).r)*.5);
    float cr=abs(n4(uv*.17+.13).r-.5);cr=(1.-smoothstep(.0,.006+px*.05,cr))*smoothstep(.55,.7,n4(uv*.06+.21).g);alb*=1.-.45*cr;g*=mix(.55,1.05,near);float bk=m==17||inside>.5?0.:brick(uv),bm=smoothstep(.668,.668+.006+px*.05,bk);if(bk>.655){vec2 w=vec2(uv.x/.24,uv.y/.078);w.x+=.5*mod(floor(w.y),2.);vec2 q=abs(fract(w)-.5);float jo=max(smoothstep(.43,.49,q.x),smoothstep(.34,.46,q.y));vec3 br=mix(vec3(.42,.17,.09),vec3(.52,.27,.15),n4(floor(w)*.137).a)*(.7+.6*c.r);br=mix(br,vec3(.52,.47,.38),jo);alb=mix(alb,br,bm);g+=(vec2(n4(uv*2.7).r,n4(uv*2.7+.4).g)-.5)*.5*bm;float lip=smoothstep(.655,.668,bk)*(1.-bm);alb*=1.+.25*lip;ao*=1.-.35*smoothstep(.70,.668,bk)*bm;}
    n=bump(N,Tt,Bt,g);if(inside>.5){alb=mix(alb,rgb(vC)*vec3(.80,.62,.46)*(.72+.5*c.g),.72);alb=mix(alb,vec3(.30,.060,.035),smoothstep(.30,.52,n4(uv*.6+.4).g)*smoothstep(.03,.09,-P.z)*.8);C=mix(vC,vec3(.52,.13,.12),.8);}
  }else if(m==1){float e=max(.015,px),h0=n4(uv*1.1).g*.03+n4(uv*4.7).r*.012;vec2 g=vec2(n4((uv+vec2(e,0))*1.1).g*.03+n4((uv+vec2(e,0))*4.7).r*.012-h0,n4((uv+vec2(0,e))*1.1).g*.03+n4((uv+vec2(0,e))*4.7).r*.012-h0)/e;n=bump(N,Tt,Bt,g*.8);rel=(n4(uv*.7).g-.5)*1.4;alb*=.66+.6*n4(uv*.34).r+.25*(n4(uv*3.1).g-.5);alb=mix(alb,vec3(.20,.21,.09),smoothstep(.62,.8,n4(uv*.5+.2).g)*.5*(1.-smoothstep(.3,1.6,P.y)));}
  else if(m==2){vec4 s=texture(uSett,P.xz/8.);float e=.013;vec2 g=vec2(texture(uSett,(P.xz+vec2(e,0))/8.).g-texture(uSett,(P.xz-vec2(e,0))/8.).g,texture(uSett,(P.xz+vec2(0,e))/8.).g-texture(uSett,(P.xz-vec2(0,e))/8.).g);g=g*.85+(vec2(n4(P.xz*1.9).r,n4(P.xz*1.9+.4).g)-.5)*.55;n=normalize(vec3(-g.x,1.,-g.y));rel=(s.g-.7)*.8+(n4(P.xz*.6).g-.5)*.5;alb=mix(vec3(.30,.275,.24),vec3(.52,.45,.37),s.r)*(.78+.5*n4(P.xz*.9).g);alb=mix(alb,vec3(.36,.24,.17),step(.80,s.r)*.5);alb=mix(vec3(.12,.10,.075),alb,smoothstep(.18,.55,s.g));alb*=.82+.36*n4(P.xz*.03).g;ao*=.62+.38*s.g;shine=.10*s.g;gloss=36.;}
  else if(m==3){alb*=.62+.75*n4(vO.xz*.63+vO.y*.21).r;alb=mix(alb,vec3(.23,.22,.13),smoothstep(.60,.78,n4(uv*.33).g)*.55);n=bump(N,Tt,Bt,(vec2(n4(uv*2.1).r,n4(uv*2.1+.3).g)-.5)*.35);rel=(n4(uv*.9).r-.5);}
  else if(m==4){float g0=n4(vec2(uv.x*2.4,uv.y*.16)).r;alb*=.72+.5*g0;float peel=smoothstep(.68,.71,n4(uv*.8+vO.x*.03).g+.12*(g0-.5));alb=mix(alb,vec3(.34,.25,.17)*(.6+.8*g0),peel*.8);n=bump(N,Tt,Bt,vec2((g0-.5)*.5,0.));shine=.05;gloss=26.;}
  else if(m==5){shine=.35;gloss=60.;alb*=.7+.5*n4(uv*1.1).g;rel=(n4(uv).r-.5)*.3;}
  else if(m==6){vec2 q=uv*vec2(160.,160.);float w=near>0.?sin(q.x)*sin(q.y):0.;float f=n4(uv*vec2(1.7,.45)+vO.y*.11).g-.5,f2=n4(uv*vec2(1.7,.45)+vO.y*.11+vec2(.02,0.)).g-.5;n=bump(N,Tt,Bt,vec2((f-f2)*3.2,f*.35));alb*=.86+.30*(f+.5)+.05*w;rel=f*1.1;shine=.015;}
  else if(m==7){vec4 a=n4(uv*vec2(.5,.33)+.1),b=n4(uv*vec2(2.1,.9));float k=a.r+(b.g-.5)*.18;vec3 c1=vec3(.60,.55,.42),c2=vec3(.36,.36,.23),c3=vec3(.27,.21,.15);alb=mix(c3,c2,smoothstep(.40,.43,k));alb=mix(alb,c1,smoothstep(.53,.555,k));alb*=.75+.5*b.r;float e=.03;n=bump(N,Tt,Bt,vec2(b.g-n4((uv+vec2(e,0))*vec2(2.1,.9)).g,b.g-n4((uv+vec2(0,e))*vec2(2.1,.9)).g)*2.2);rel=(k-.5)*1.4;}
  else if(m==8){alb=vec3(.02,.03,.04);shine=.8;gloss=240.;}
  else if(m==9){alb*=.93+.1*n4(uv*2.).r;rel=(n4(uv*.4).g-.5)*.3;}
  else if(m==11){alb*=.8+.4*n4(uv*2.).r;shine=.45;gloss=70.;}
  else if(m==12){alb*=.95+.1*n4(uv*3.).g;shine=.05;gloss=14.;}
  else if(m==15){float s=n4(vec2(uv.x*7.,uv.y*.7)).r;alb*=.55+.9*s;shine=.12*s;gloss=30.;}
  // ---- what falls on it
  float E;vec3 Ll;vec4 F=fall(P,N,rel,carved,E,Ll);if(m==13){F.z=uLP[0].w>0.||uNight>0.?1.:0.;E=1.3;}vec3 s=shares(F);float night=nightAt(P),shade=1.-s.x-s.y-s.z;
  if(vOnly==1&&shade<.5||vOnly==2&&s.x<.5||vOnly==3&&s.z<.5||vOnly==4&&s.y<.5)discard;
  vec3 c=vec3(0.);
  // sun: a photograph
  if(s.x>.002){bool mir=F.y>=.5&&F.x<.5;vec3 L=mir?normalize(uMir.xyz-P):uKey.xyz;if(uBlast.w>0.&&dot(N,L)<.1)L=normalize(N+vec3(.2,.6,.3));float v=mir?smoothstep(.44,.52,F.y):smoothstep(.5,.95,F.x);vec3 q=lit(alb,n,V,L,uSunC*(mir?.80:1.),.35+.65*v,ao,gloss,shine);if(m==8){vec3 R=reflect(-V,n);q=mix(vec3(.03,.04,.05),mix(vec3(.55,.5,.42),vec3(.75,.86,1.1),smoothstep(-.1,.35,R.y)),.30+.6*pow(1.-max(dot(n,V),0.),3.))*uSkyC*1.5+q*.4;}c+=s.x*film(q);}
  // lamp: gouache, laid on in flat patches
  if(s.y>.002){float j=(n4(uv*.55+.3).g-.5)*.34+(n4(uv*vec2(3.,.8)).r-.5)*.12;vec3 g=mixed(C,E,j);if(m==13)g=mix(vec3(1.,.80,.36),vec3(1.,.95,.70),smoothstep(.3,.75,n4(uv*.8).g+.2));if(m==8)g=mix(g*.5,vec3(.35,.20,.30),.5);if(m==9)g=mix(g,vec3(1.,.93,.76),.74);g*=.95+.1*n4(uv*vec2(.7,5.)).b;c+=s.y*g;}
  // moon: a cyanotype, white where something kept the light off the paper
  if(s.z>.002){float w=n4(P.xy*.045+P.z*.05).g,f=1.-abs(dot(n,V)),lum=dot(C,vec3(.3,.59,.11));float br=n4(vec2(P.x*.05+P.z*.05,P.y*.9+P.z*.7)).r*.6+n4(vec2(P.x*.3+P.z*.3,P.y*4.+P.z*3.)).g*.4;vec3 b=mix(vec3(.012,.062,.170),vec3(.040,.190,.375),smoothstep(.25,.8,w)*.45+.45*br)*(.90+.2*n4(uv*2.3).b);float k=.10+.20*lum*(.5+n4(uv*.7).r)+.75*pow(f,3.5)+.35*clamp(.5-dot(n,uKey.xyz),0.,1.);if(m==2)k=.05+.16*texture(uSett,P.xz/8.).r+.30*(1.-smoothstep(.25,.5,texture(uSett,P.xz/8.).g));if(carved)k=.82-1.1*smoothstep(.02,.30,-P.z)*.5+.1*grain;if(m==9)k=.86;if(m==8)k=.55+.2*w;if(m==7)k+=.25*n4(uv*vec2(2.1,.9)).r;if(m==6||m==12||m==15||m==11)k+=.12+.35*n4(uv*vec2(1.7,.45)+vO.y*.11).g;c+=s.z*mix(b,vec3(.90,.945,.95),clamp(k,0.,1.));}
  // nothing: a drawing. By day graphite on paper, by night white lines cut out of black
  if(shade>.002){float T=clamp(1.-ao,0.,1.),lum=dot(C,vec3(.3,.59,.11)),g=n4(uv*1.1).b*.5+n4(uv*4.3).b*.5,fo=.55-(dot(N,vec3(-.557,.659,.507))*.5+.5);if(m==13)lum=.95;if(m==8)lum=.38;float sm=clamp(T*.34+(1.-lum)*.34+fo*.34-.02,0.,.62);if(m==2)sm=.05+.10*T;if(carved)sm=clamp(.10+fo*.9,0.,.5);if(lum<.13&&m!=8)sm=max(sm,.82);vec3 pa=vec3(.955,.935,.885)*(.975+.05*n4(uv*.6).r);vec3 pc=pa*(1.-sm*min(.72+.56*g,.80/max(sm,.01)));pc=mix(pc,pc*(.55+.75*C),.10);float big=max(max(F.x,F.y),max(F.z,F.w)),wd=max(fwidth(big),1e-4);float rim=1.-smoothstep(1.2*uPx,2.4*uPx,(.5-big)/wd);if(wd<.4&&m!=9)pc*=1.-.42*rim*(.55+.6*g);
    if(vOnly==1&&m==15)pc=vec3(.105,.10,.12)*(.9+.5*g*step(.6,g));vec3 en=vec3(.060,.064,.078)+vec3(.035)*lum*g;if(m==9)en=vec3(.80,.78,.70);if(m==13)en=vec3(.93,.92,.86);c+=shade*mix(pc,en,night);}
  // The shopkeeper inlays these letters in enamel. Some colour stays in the shade.
  if(m==18)c=mix(c,C*(.95+.05*grain),.42+.44*shade);
  o=vec4(c,1.);}`;
// the outline of round things: the same body, a touch fatter, seen from inside, and only where there's no light
export const HULL_F = `${LIGHT}
in vec3 vP,vN,vO;in vec2 vUV;in vec3 vC;in float vAo;flat in int vMat,vOnly;out vec4 o;
void main(){vec3 N=normalize(vN);if(dot(N,uEye-vP)>0.)discard;float E;vec3 L;vec4 F=fall(vP,-N,0.,false,E,L);vec3 s=shares(vec4(max(F.x,F.x),F.y,F.z,F.w));float sh=1.-s.x-s.y-s.z;if(vOnly>1||sh<.5)discard;o=vec4(mix(vec3(.17,.165,.18),vec3(.90,.88,.82),nightAt(vP)),1.);}`;

export const LINE_V = `${BONES}
in vec2 aT;in vec3 aA,aB,aC;in vec4 aN,aQ;in uint aBone;in uvec3 aK;uniform mat4 uVP;uniform vec2 uView;uniform vec3 uEye;uniform float uFocal,uPx,uNight,uDraw,uMoonOn;
out vec3 vP,vN;out vec4 vS;flat out int vKind,vOnly;
vec3 on(float t,vec3 a,vec3 b,vec3 c){float q=1.-t;return q*q*a+2.*q*t*(2.*b-.5*a-.5*c)+t*t*c;}
void main(){vec3 a=aA,b=aB,c=aC,n=aN.xyz;if(aBone!=0u){mat4 m=bone(int(aBone));a=(m*vec4(a,1.)).xyz;b=(m*vec4(b,1.)).xyz;c=(m*vec4(c,1.)).xyz;n=mat3(m)*n;}n=normalize(n);vKind=int(aK.x);vOnly=int(aK.y);
float seed=aQ.w,d=distance(b,uEye),ppm=uFocal/d/uPx,grow=1.;float nt=step(b.y,uNight);
// tone: a dark place takes more strokes; at night the strokes are the light, so it's the other way round
float fo=(.55-(dot(n,vec3(-.557,.659,.507))*.5+.5))*.62;float T=mix(aN.w+fo,.90-(aN.w+fo)*.85,nt)+(seed-.5)*.10;if(vKind==0){grow=clamp((T-aQ.y+.03)*7.,0.,1.);grow*=step(.4,grow);}
if(aQ.z>0.)grow*=clamp((ppm-(58.+70.*aQ.z)-seed*24.)/26.,0.,1.);else if(vKind==0)grow*=clamp((ppm/34.-seed*.8+.35)*4.,0.,1.);
if(vKind==2)grow*=uMoonOn;grow*=clamp(uDraw*3.4-seed*1.3-(vKind==0?1.05:0.)-aQ.y*.5,0.,1.);
if(dot(n,uEye-b)<=0.||grow<.02){gl_Position=vec4(2.,2.,2.,1.);return;}
float t=aT.x*grow;vec3 p=on(t,a,b,c),q=on(t+.04,a,b,c),lift=n*.010;vP=p;vN=n;
if(vKind==3){float z=-p.z;vec3 r=p-uEye;p=uEye+r*(-uEye.z)/(-uEye.z-z+0.);p.z=0.;r=q-uEye;q=uEye+r*(uEye.z/(uEye.z-q.z));q.z=0.;lift=vec3(0,0,.012);}
vec4 u=uVP*vec4(p+lift,1.),v=uVP*vec4(q+lift,1.);vec2 g=normalize((v.xy/v.w-u.xy/u.w)*uView+1e-6),s=vec2(-g.y,g.x);
float L=distance(a,c),press=(.55+.45*sin(3.1416*pow(aT.x,.8)))*(1.-.75*smoothstep(.82,1.,aT.x))*(.6+.4*smoothstep(0.,.10,aT.x));if(vKind==1)press=.75+.3*sin(aT.x*9.+seed*20.);float w=aQ.x*8.*uPx*press*clamp(sqrt(ppm/92.),.52,1.7)*mix(1.,.92,nt);
vS=vec4(aT.x*grow*L,aT.y*(w*.5+uPx*.8),w*.5,seed);u.xy+=s*aT.y*(w*.5+uPx*.8)*2./uView*u.w;u.z-=.014/u.w+.00001*u.w;gl_Position=u;}`;
export const LINE_F = `${LIGHT}
in vec3 vP,vN;in vec4 vS;flat in int vKind,vOnly;out vec4 o;
void main(){float E;vec3 L;vec4 F=fall(vP,vN,0.,vKind==3,E,L);vec3 s=shares(F);float sh=1.-s.x-s.y-s.z;float night=nightAt(vP);
float g=n4(vec2(vS.x*1.9+vS.w*7.,vS.y*.11/uPx+vS.w*3.)).b*.6+n4(vec2(vS.x*7.+vS.w*5.,vS.y*.23/uPx)).a*.4;
float a=1.-smoothstep(vS.z-uPx*.5,vS.z+uPx*.5,abs(vS.y));vec3 c;
if(vKind==2){a*=s.z*.85;c=vec3(.86,.93,.96);}
else{float q=mix(smoothstep(.12,.62,g+.18)*.80,.94,night);a*=sh*q;c=mix(vec3(.15,.148,.165),vec3(.90,.88,.815),night);if(vKind==1||vKind==4){a+=(1.-smoothstep(vS.z-uPx*.5,vS.z+uPx*.5,abs(vS.y)))*s.z*.62*(1.-a);c=mix(c,vec3(.86,.93,.96),clamp(s.z*1.5,0.,1.));}}
if(vOnly==3)a*=s.z;if(vOnly==1)a*=smoothstep(.45,.55,sh);if(a<.004)discard;o=vec4(c*a,a);}`;

export const DAB_V = `${BONES}${LIGHT}${GOUACHE}
in vec2 aT;in vec3 aP;in vec4 aD,aN;in vec2 aS;in vec4 aC,aQ;in uint aBone;in uint aO;uniform mat4 uVP;out vec3 vP,vN;out vec4 vU;flat out vec3 vC;flat out int vM;
void main(){vM=int(aC.a*255.+.5);mat4 m=aBone==0u?mat4(1.):bone(int(aBone));vec3 p=(m*vec4(aP,1.)).xyz,n=normalize(mat3(m)*aN.xyz),d=normalize(mat3(m)*aD.xyz),b=cross(n,d);float E=lampAt(p,n);gl_Position=vec4(2.,2.,2.,1.);if(E<.02||dot(n,uEye-p)<=0.)return;float seed=aQ.x,seed2=float(aO)/255.,layer=aQ.y*255.;
vC=mixed(aC.rgb,E,(seed-.5)*.30+(layer-.6)*.05);vec3 hue=vec3(seed2-.5,(seed*7.-floor(seed*7.))-.5,(seed2*5.-floor(seed2*5.))-.5);vC*=1.+hue*.17;
float t=aT.x-.5,v=aT.y-.5;vP=p+d*t*aS.x+b*(v*aS.y+(seed2-.5)*aS.x*.35*(t*t*2.-.1));vN=n;vU=vec4(aT.x,aT.y,seed,aS.x/aS.y);vec4 q=uVP*vec4(vP+n*(.012+layer*.004),1.);q.z-=(.006+layer*.0015)/q.w;gl_Position=q;}`;
export const DAB_F = `${LIGHT}
in vec3 vP,vN;in vec4 vU;flat in vec3 vC;flat in int vM;out vec4 o;
void main(){float k=n4(vec2(vU.y*.23+vU.z*3.1,vU.x*.035*vU.w+vU.z)).a*.55+n4(vec2(vU.y*.11+vU.z*5.3,vU.x*.02)).r*.45,k2=n4(vec2((vU.y+.05)*.23+vU.z*3.1,vU.x*.035*vU.w+vU.z)).a*.55+n4(vec2((vU.y+.05)*.11+vU.z*5.3,vU.x*.02)).r*.45;
float e=min(vU.y,1.-vU.y)*2.-.10-.22*(n4(vec2(vU.x*.3+vU.z,vU.z*9.)).g-.3),t=min(vU.x*1.9-.06,(1.-vU.x)*1.5-.05-.55*k*k);float f=min(e,t),w=fwidth(f)+1e-4,a=smoothstep(0.,w,f);a*=1.-smoothstep(.55,.95,vU.x)*smoothstep(.52,.40,k)*.9;
if(a<.01)discard;if(vM==10||vM==16){float h=deep(vP.xy),q=fwidth(h)+1e-4,in_=smoothstep(.002,.002+q,h);a*=vM==10?1.-in_:in_;}float E;vec3 L;vec4 F=fall(vP,vN,0.,false,E,L);vec3 s=shares(F);a*=s.y;if(a<.004)discard;vec3 c=vC*(.93+.16*k)+ (k-k2)*.55+vec3(.05,.045,.03)*smoothstep(.12,.0,f);o=vec4(c*a,a);}`;

export const LEAF_V = `${LIGHT}${GOUACHE}
in vec3 aV;in vec3 aP;in vec4 aN,aD;in vec4 aS;uniform mat4 uVP;uniform float uDepth,uLampy,uDraw;out vec3 vP,vN;out vec3 vE;flat out vec4 vR;flat out vec3 vG;
void main(){vec3 n=normalize(aN.xyz),d=normalize(aD.xyz-n*dot(aD.xyz,n)),b=cross(n,d);float s=aS.x,ph=aS.y*6.283,w=uT*1.35+aP.x*.55+aP.y*.35;vec3 sway=vec3(sin(w)*.045+sin(w*2.7+ph)*.016,sin(w*1.7+ph)*.018,cos(w*.8+1.)*.035)*(.35+aS.z);
float turn=sin(uT*2.1+ph)*.22;n=normalize(n+b*turn);b=cross(n,d);vec3 p=aP+sway;vG=vec3(0.);if(uLampy>0.&&uDepth<.5){float E=lampAt(p,n);if(E<.03){E=lampAt(p,-n);}vG=vec3(E,0,0);if(E>.02)s*=1.35;}
vec3 q=p+(d*aV.y+b*aV.x)*s-n*(aV.x*aV.x*.35+aV.y*aV.y*.12)*s;vP=q;vN=n;vE=aV;vR=aS;gl_Position=uVP*vec4(q,1.);}`;
export const LEAF_F = `${LIGHT}${GOUACHE}${PHOTO}
in vec3 vP,vN,vE;flat in vec4 vR;flat in vec3 vG;uniform vec3 uLeaf;out vec4 o;
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);if(dot(N,V)<0.)N=-N;float E;vec3 Ll;vec4 F=fall(vP,N,0.,false,E,Ll);float back=0.;if(uKeyOn>0.){float E2;vec3 L2;vec3 NL=dot(N,uKey.xyz)<0.?-N:N;if(NL!=N){vec4 G=fall(vP,NL,0.,false,E2,L2);back=1.;F.x=max(F.x,G.x);F.w=max(F.w,G.w);}}vec3 s=shares(F);float night=nightAt(vP),sh=1.-s.x-s.y-s.z;float vein=min(abs(vE.x),min(abs(vE.y*.8-abs(vE.x)*1.1+.05),9.)),px=length(fwidth(vE.xy)),vn=1.-smoothstep(.012,.012+px*1.3,vein),rim=1.-smoothstep(0.,px*1.5*uPx,vE.z*1.);vec3 c=vec3(0.);
if(s.x>.002){vec3 a=rgb(mix(uLeaf*vec3(.70,.78,.66),uLeaf*vec3(1.18,1.05,.86),vR.y))*(1.15-.55*vR.z);a=mix(a,a*vec3(1.9,1.10,.40),step(.93,vR.w)*.7);vec3 L=F.y>F.x?normalize(uMir.xyz-vP):uKey.xyz;float d=abs(dot(N,L));vec3 q=a*(uSunC*(back>.5?vec3(1.05,1.08,.36)*.8:vec3(.95))*(.2+.8*d)*.9+uSkyC*(1.-.7*vR.z));q+=uSunC*.10*pow(max(dot(reflect(-L,N),V),0.),14.)*(1.-back);q*=1.+.25*vn*(back>.5?1.:.6);c+=s.x*film(q);}
if(s.y>.002){vec3 g=mixed(uLeaf*vec3(1.05,1.,.8),max(vG.x,E)*(.75+.6*vR.y),(vR.y-.5)*.3);c+=s.y*g;}
if(s.z>.002){vec3 b=mix(vec3(.02,.09,.22),vec3(.84,.92,.94),.42+.34*vR.y-.55*vn*(1.-smoothstep(.02,.08,px))+.35*rim);c+=s.z*b;}
if(sh>.002){float k=n4(vE.xy*.35+vR.y*3.).b,fo=.5-dot(N,vec3(-.557,.659,.507))*.5,dk=clamp(vR.z*1.05+fo*.45-.22+(vR.y-.5)*.16,0.,1.),h=abs(fract((vE.x*.8+vE.y)*5.5+vR.y)-.5)*2.,hw=1.-smoothstep(dk*1.25-px*5.,dk*1.25+px*5.,h);hw=mix(hw,dk*.9,smoothstep(.06,.16,px));vec3 pa=vec3(.95,.93,.88)*(.985-.05*k);float in_=max(rim*mix(.86,.26+.4*dk,smoothstep(.05,.17,px)),max(hw*(.62+.35*k)*step(.16,dk),vn*.42*(1.-smoothstep(.03,.12,px))));vec3 pc=mix(pa,vec3(.17,.165,.18),in_);vec3 en=mix(vec3(.060,.064,.078),vec3(.88,.86,.80),max(rim*.85,vn*.7*(1.-smoothstep(.03,.12,px)))*(.35+.65*vR.y));c+=sh*mix(pc,en,night);}
o=vec4(c,1.);}`;

export const SKY_V = `out vec2 vQ;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vQ=p*2.-1.;gl_Position=vec4(vQ,.99999,1.);}`;
export const SKY_F = `${LIGHT}${PHOTO}
in vec2 vQ;uniform mat4 uInv;uniform vec3 uZen,uHor,uGlow;uniform float uMoonOn,uDraw;out vec4 o;
void main(){vec4 a=uInv*vec4(vQ,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);float y=max(d.y,0.);float s=max(dot(d,uKey.xyz),0.);
vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.62));if(uKey.w>.5)c+=uGlow*(pow(s,6.)*.35+pow(s,60.)*.8);
vec2 q=d.xz/(d.y+.13)*.055+vec2(uT*.00035,0.);float k=n4(q).g*.62+n4(q*2.7+.3).r*.26+n4(q*7.1).g*.12,k2=n4(q+uKey.xz*.012).g*.62+n4((q+uKey.xz*.012)*2.7+.3).r*.26;float m=smoothstep(.53,.70,k)*smoothstep(.02,.2,d.y);float sd=.62+(k-.12-k2)*5.;vec3 cl=mix(uHor*1.5,vec3(1.5,1.44,1.34)*(uSunC/2.8),clamp(sd,0.,1.));c=mix(c,cl,m*.95);c=film(c);float ce=smoothstep(.605,.615+fwidth(k),k)*smoothstep(.05,.12,d.y),dk=smoothstep(.40+fwidth(sd),.40,sd)*ce;if(dk>0.&&uKey.w>.5){vec2 a_=q*vec2(1.,1.35);float l=abs(fract((a_.x*.8+a_.y)*118.)-.5)*2.,w=.30+.55*clamp(.40-sd,0.,.6),fw=fwidth(a_.x*.8+a_.y)*236.;float ink=1.-smoothstep(w-fw,w+fw,l);ink=mix(ink,w,smoothstep(.5,1.4,fw));vec3 pc=mix(vec3(.955,.935,.885),vec3(.17,.168,.185),ink*.72);c=mix(c,pc,dk);}
// night climbs the sky too: Prussian blue brushed on by hand, with the stars left white
float up=uNight-9.,line=(d.y-(up*.05-.12)+(n4(vec2(atan(d.x,d.z)*.5,d.y*.2)).r-.5)*.07);float nt=smoothstep(.004,-.004,line);
if(nt>0.){float br=n4(vec2(atan(d.x,-d.z)*.35,d.y*3.1)).r*.5+n4(vec2(atan(d.x,-d.z)*.12,d.y*8.)).g*.5;vec3 b=mix(vec3(.010,.050,.145),vec3(.055,.225,.43),smoothstep(.2,.95,br*.7+.5*(1.-smoothstep(0.,.6,y))));vec2 g=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)))*34.;vec2 i=floor(g),f=fract(g)-.5;vec4 r=texelFetch(uNoise,ivec2(i+400.)&255,0);float R=.018+.075*r.a*r.a*r.a*r.a;float st=step(.62,r.b)*(1.-smoothstep(R,R+fwidth(g.y)*1.2,length(f-(r.rg-.5)*.6)));b=mix(b,vec3(.90,.95,.96),st);if(uKey.w<.5){float mo=dot(d,uKey.xyz),w=fwidth(mo);b=mix(b,vec3(.93,.96,.96)*(.90+.16*n4(d.xy*2.).r),smoothstep(.99935-w,.99935+w,mo));b+=vec3(.10,.17,.2)*pow(max(mo,0.),90.)*.5;}c=mix(c,b,nt);}
float dr=smoothstep(.62,.98,uDraw);vec3 pa=vec3(.955,.935,.885)*(.98+.03*n4(vQ*.8).r);c=mix(pa,c,uDraw>=1.?1.:step(1.-dr*1.3,vQ.y*.5+.5+(n4(vQ*.3).r-.5)*.3));
o=vec4(c,1.);}`;
