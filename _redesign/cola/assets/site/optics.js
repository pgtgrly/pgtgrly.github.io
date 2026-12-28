/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light. Every pixel follows a ray through the front of the glass, the cola, whatever ice, fruit and straw is in the way, and out at the back
// to a bright window. Cola eats blue first, then green, then red, so a short way through it is gold and a long way is nearly black.
export const HEAD = `#version 300 es
precision highp float;precision highp int;
#define sat(x) clamp(x,0.,1.)
const float TAU=6.2831853;
float h11(float n){return fract(sin(n*91.3458)*47453.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;
// what surrounds the glass. d points away from it: the window is behind (-z), the room with a second, smaller window is where you stand (+z)
export const ROOM = `uniform vec3 uSig;uniform vec4 uSun;uniform float uLevel,uTime;
vec3 panel(vec2 p){ // the big window behind, looked at through the glass; p in glass widths from the middle of the picture
 float g=exp(-dot((p-uSun.xy)*vec2(.62,.85),(p-uSun.xy)*vec2(.62,.85))*1.25);
 float bar=1.-.16*smoothstep(.09,.03,abs(p.x-uSun.x+.55))-.10*smoothstep(.08,.03,abs(p.y-uSun.y-.7));
 return mix(vec3(.50,.56,.62),vec3(1.,.985,.95),g)*(.62+2.1*g)*bar*uSun.z;}
vec3 room(vec3 d){
 if(d.z<0.){vec2 p=d.xy/max(-d.z,.22)*1.1;return panel(p)*smoothstep(-.02,-.30,d.z)+vec3(.30,.33,.36)*uSun.z;}
 vec2 q=d.xy-vec2(-.46,.50);float w=smoothstep(.27,.24,abs(q.x+q.y*.10))*smoothstep(.24,.21,abs(q.y)),m=smoothstep(.012,.03,abs(q.x+q.y*.10))*smoothstep(.012,.03,abs(q.y+.02));
 float strip=smoothstep(.05,.02,abs(d.x-.80))*smoothstep(.62,.35,abs(d.y-.05));
 return (vec3(.94,.98,1.)*w*(.35+.65*m)*7.+vec3(1.,.95,.88)*strip*3.4+vec3(.27,.27,.275)*(.75+.5*d.y))*uSun.w;}
float fres(float c,float f){return f+(1.-f)*pow(1.-sat(c),5.);}
float faint(float c){return .006+.42*pow(1.-sat(c),13.);}
`;
export const QUAD = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;

export const TRACE = `${HEAD}${ROOM}
in vec2 uv;out vec4 o;
uniform vec4 uCam;uniform float uAsp,uFrame,uLens,uBase;uniform vec2 uRes;uniform vec4 uWave;
uniform int uN;uniform vec4 uIceP[8];uniform mat3 uIceR[8];uniform vec4 uIceQ[8]; // where and how big; how turned; seed, milk, crack, word
uniform highp sampler3D tN;uniform sampler2D tWord,tLime;uniform float uRows;uniform vec4 uLimeP;uniform mat3 uLimeR;uniform vec4 uStrA,uStrB;uniform vec4 uFlag;uniform float uFlagK,uFoamy,uFilm,uTable;uniform vec4 uPour;
float n3(vec3 p){return texture(tN,p).r;}
float s3(vec3 p){return texture(tN,p).g;}
const float DRY=.325;
const float IC=1.31,CO=1.362; // the step from cola to ice is a little larger here than in life, or you would hardly see the ice
// --- ice: a cube with worn edges and slightly wavy sides
float ice(int k,vec3 p){float h=uIceP[k].w,s=uIceQ[k].x;vec3 w=p*5.5/h*.36+s*7.;p+=h*.028*vec3(sin(w.y*1.3+w.z),sin(w.z*1.1+w.x*.8),sin(w.x*1.2+w.y*.9));vec3 b=vec3(h,h*(.90+.12*h11(s)),h*.94);float r=h*(.24+.08*h11(s+3.));vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec3 iceN(int k,vec3 p){float e=uIceP[k].w*.012;vec2 h=vec2(1,-1);vec3 n=normalize(h.xyy*ice(k,p+h.xyy*e)+h.yyx*ice(k,p+h.yyx*e)+h.yxy*ice(k,p+h.yxy*e)+h.xxx*ice(k,p+h.xxx*e));
 vec3 q=p*.62+uIceQ[k].x*.37;float u=s3(q),a=s3(q+vec3(.04,0,0))-u,b=s3(q+vec3(0,.04,0))-u,c=s3(q+vec3(0,0,.04))-u;return normalize(n-vec3(a,b,c)*1.15);}
bool slab(vec3 o,vec3 d,float h,out float a,out float b){vec3 m=1./d,n=m*o,k=abs(m)*h*1.06,t1=-n-k,t2=-n+k;a=max(max(t1.x,t1.y),t1.z);b=min(min(t2.x,t2.y),t2.z);return a<b&&b>0.;}
float enter(int k,vec3 o,vec3 d){float a,b;if(!slab(o,d,uIceP[k].w,a,b))return -1.;float t=max(a,0.);for(int i=0;i<11;i++){float s=ice(k,o+d*t);if(s<.0012)return t;t+=s*1.02;if(t>b)return -1.;}return ice(k,o+d*t)<.012?t:-1.;}
float leave(int k,vec3 o,vec3 d){float a,b;slab(o,d,uIceP[k].w,a,b);float t=b;for(int i=0;i<9;i++){float s=ice(k,o+d*t);if(s<.0012)break;t-=s*1.02;if(t<0.)return .001;}return max(t,.001);}
float level(vec2 p){float r=length(p);return uLevel+uWave.x*(sin(p.x*4.7+uTime*2.3)*.5+sin(p.y*6.1-uTime*1.9+p.x*2.7)*.35+sin(p.x*11.-uTime*3.7+p.y*3.)*.15)+uWave.y*sin(length(p-vec2(uWave.z,.4))*17.-uTime*9.)*exp(-length(p-vec2(uWave.z,.4))*1.6)+.045*exp(-(1.-min(r,1.))*13.);}
float wall(vec3 o,vec3 d){float a=dot(d.xz,d.xz),b=dot(o.xz,d.xz),c=dot(o.xz,o.xz)-1.;return (-b+sqrt(max(b*b-a*c,0.)))/max(a,1e-5);}
vec3 lime(vec2 q){return texture(tLime,q*.5+.5).rgb;}
float far;
vec3 follow(vec3 O,vec3 D,float jit){far=-1.;
 vec3 T=vec3(1),L=vec3(.012,.0045,.0015)*uSun.z,o=O,d=D;int in_=-1;float skip=-1.,soak=0.;bool gone=false;
 for(int ev=0;ev<11;ev++){
  bool wet=in_<0&&o.y<level(o.xz);float tw=wall(o,d),t=tw;int hit=0,who=-1; // 0 the back of the glass
  if(in_>=0){vec3 lo=(o-uIceP[in_].xyz)*uIceR[in_],ld=d*uIceR[in_];t=leave(in_,lo,ld);hit=2;}
  else for(int k=0;k<uN;k++){if(float(k)==skip&&ev>0)continue;vec3 c=uIceP[k].xyz-o;float b=dot(c,d),h=uIceP[k].w*1.72;if(b<-h||dot(c,c)-b*b>h*h||b-h>t)continue;float e=enter(k,(o-uIceP[k].xyz)*uIceR[k],d*uIceR[k]);if(e>=0.&&e<t){t=e;hit=1;who=k;}}
  if(in_<0){
   if(abs(d.y)>1e-4){float s=(level(o.xz)-o.y)/d.y;if(s>0.){vec3 q=o+d*s;s+=(level(q.xz)-q.y)/d.y;if(s>.004&&s<t){t=s;hit=3;}}}
   if(uStrB.w>0.){vec3 ax=uStrB.xyz,oc=o-uStrA.xyz;vec3 dd=d-ax*dot(d,ax),oo=oc-ax*dot(oc,ax);float a=dot(dd,dd),b=dot(oo,dd),c=dot(oo,oo)-uStrA.w*uStrA.w,D2=b*b-a*c;if(D2>0.&&c>0.){float s=(-b-sqrt(D2))/a;float h=dot(oc+d*s,ax);if(s>0.&&s<t&&h>0.&&h<uStrB.w){t=s;hit=4;}}}
   if(uPour.z>0.&&!wet){vec2 pc=uPour.xy+vec2(.012*sin(o.y*9.-uTime*13.),.0);float rr=uPour.z*(1.+.13*sin(o.y*17.+uTime*21.)+.07*sin(o.y*41.+uTime*33.));vec2 oc=o.xz-pc;float a=dot(d.xz,d.xz),b=dot(oc,d.xz),c=dot(oc,oc)-rr*rr,D2=b*b-a*c;if(D2>0.&&c>0.){float s=(-b-sqrt(D2))/a;if(s>0.&&s<t&&o.y+d.y*s>uPour.w){t=s;hit=7;}}}
   if(uLimeP.w>0.){vec3 n=uLimeR[2];float dn=dot(d,n);float s=dot(uLimeP.xyz-o,n)/dn;if(s>.002&&s<t){vec3 q=o+d*s-uLimeP.xyz;if(length(q)<uLimeP.w){t=s;hit=5;}}}
   if(uBase>-9.&&d.y<0.){float s=(uBase-o.y)/d.y;if(s>0.&&s<t){t=s;hit=6;}}
  }
  vec3 P=o+d*t;if(far<0.&&hit!=3)far=sat((O.z-P.z)*1.1);
  if(in_>=0){ // inside a cube: milky heart with fine trails running out from it, a crack or two, perhaps a word
   vec3 c=uIceP[in_].xyz;mat3 R=uIceR[in_];float h=uIceP[in_].w;vec4 Q=uIceQ[in_];vec3 a=(o-c)*R/h,b=(P-c)*R/h,s=(b-a);float len=length(s)*h;vec3 near=vec3(.92,.96,1.)*uSun.z*(c.y+h*.2<uLevel?1.:.42);
   for(int i=0;i<4;i++){vec3 q=a+s*(float(i)+jit)/4.;float r=length(q*vec3(1.,.85,1.));vec3 u=q/(r+.02);float trail=n3(u*.9+Q.x+r*.05),fleck=s3(q*.42+Q.x*3.);
    float m=(smoothstep(.62,.0,r)*(.12+.75*smoothstep(.35,.85,fleck))+smoothstep(.55,.85,trail)*smoothstep(1.0,.45,r)*smoothstep(.12,.4,r)*.035)*Q.y;float al=1.-exp(-m*len/4.*7.);L+=T*al*near*(1.75+.6*u.y);T*=1.-al*vec3(.86,.88,.90);}
   for(int j=0;j<2;j++){float amt=Q.z-float(j);if(amt<=0.)continue;vec3 n=normalize(vec3(h11(Q.x+float(j)*3.1)-.5,h11(Q.x+float(j)*5.7)-.5,h11(Q.x+float(j)*8.3)-.2));vec3 lo=a,ld=s;float w=n3(a*.5+Q.x)*.0;float tt=(-.12+.3*h11(Q.x+float(j)*9.)-dot(lo,n))/dot(ld,n);if(tt>0.&&tt<1.){vec3 q=lo+ld*tt;float e=n3(q*.42+Q.x*1.7),rr=length(q-n*.2);float f=smoothstep(.0,.05,sat(amt)*1.3-rr+(e-.5)*1.1);float ribs=.5+.5*sin(rr*21.+e*17.);vec3 nn=R*normalize(n+vec3(e-.5,ribs*.3-.15,.2)*.7);float g=f*(.10+.26*pow(ribs,5.)*smoothstep(.48,.85,e)+.3*pow(1.-abs(dot(normalize(ld),n)),2.));L+=T*g*(room(reflect(d,nn))*.9+near*.35);T*=1.-g*.75;}}
   if(Q.w>0.){float slot=floor(Q.w),amt=fract(Q.w)*1.0101;bool tile=slot>1.5;float zt=((tile?.34:.30)-a.z)/s.z;vec3 q=a+s*zt;
    if(zt>0.&&zt<1.){vec2 w=vec2(q.x,q.y/.98)*.5+.5;float m=textureLod(tWord,(vec2(mod(slot-1.,8.),floor((slot-1.)*.125))+clamp(vec2(w.x,1.-w.y),.001,.999))/vec2(8.,uRows),0.).r;
     if(tile){bool gold=slot>4.5;vec3 ink=vec3(.012,.030,.105),body=gold?vec3(1.,.66,.13):vec3(.60,.86,1.);float r=max(abs(q.x),abs(q.y));float sl=smoothstep(.93,.60,r)*(.80+.16*n3(vec3(q.xy*1.7,Q.x)))*amt;float li=1.02+.42*q.y;vec3 fc=mix(body*li*1.25,ink*2.,m);sl=max(sl,m*amt);L+=T*sl*fc*uSun.z*.52;T*=1.-sl;T*=exp(-(1.-body)*.5*amt);}
     else{float f=.80+.45*n3(vec3(q.xy*3.6,.3));float g=sat(m*f)*amt;L+=T*g*near*1.12*(.82+.22*q.y);T*=1.-g*.97;}}}
  } else if(wet){T*=exp(-uSig*t);soak+=t;}
  if(hit==0){ // out through the back, past whatever hangs on the glass
   vec3 b=P+d*(-(P.z+3.2)/min(d.z,-.05));vec2 p=(b.xy-uCam.xy)/1.9;float fl=1.-uFlagK*exp(-dot((b.xy-uFlag.xy)/uFlag.zw,(b.xy-uFlag.xy)/uFlag.zw));
   float dim=mix(DRY,1.,1.-exp(-soak*7.));L+=T*mix(d.z<0.?room(d)*dim:max(room(d),vec3(.33,.335,.34)*uSun.z*.24*(.75+.5*d.y)),panel(p)*dim,smoothstep(-.2,-.6,d.z))*fl;gone=true;break;}
  if(hit==1){vec3 n=uIceR[who]*iceN(who,(P-uIceP[who].xyz)*uIceR[who]);float ci=-dot(d,n);wet=P.y<level(P.xz);float e=wet?CO/IC:1./IC;ci=max(ci,.02);float F=wet?faint(ci):fres(ci,.03);vec3 r=reflect(d,n);vec3 rl=room(r);if(wet)rl=rl*exp(-uSig*(r.z>0.?.03:.22))*1.4;else rl*=r.z<0.?DRY*1.3:1.;L+=T*rl*F*(wet?2.2:1.2);vec3 x=refract(d,n,e);if(dot(x,x)<.5){if(wet)x=d;else{d=r;o=P+n*.004;skip=float(who);continue;}}T*=1.-F;d=x;o=P-n*.004;in_=who;skip=-1.;continue;}
  if(hit==2){vec3 n=uIceR[in_]*iceN(in_,(P-uIceP[in_].xyz)*uIceR[in_]);bool w=P.y<level(P.xz);float e=w?IC/CO:IC;vec3 x=refract(d,-n,e);if(dot(x,x)<.5){d=reflect(d,-n);o=P-n*.006;T*=.97;continue;}float F=w?0.:fres(dot(d,n),.02);T*=1.-F*.8;d=x;o=P+n*.004;skip=float(in_);in_=-1;continue;}
  if(hit==3){vec2 e=vec2(.02,0);vec3 n=normalize(vec3(level(P.xz-e)-level(P.xz+e),.04,level(P.xz-e.yx)-level(P.xz+e.yx)));bool dn=d.y<0.;vec3 m=dn?n:-n;float r0=length(P.xz);
   float fo=uFoamy*smoothstep(.0,.25,r0-.72+(n3(vec3(P.xz*.6,.2+uTime*.004))-.5)*1.3);if(fo>0.){float c=.55+.7*n3(vec3(P.xz*3.1,.6));L+=T*fo*vec3(.93,.74,.52)*c*uSun.z*.8;T*=1.-fo;}
   float F=fres(-dot(d,m),.02);vec3 x=refract(d,m,dn?1./1.34:1.34);if(dot(x,x)<.5){d=reflect(d,m);o=P+m*.004;}else{if(dn){L+=T*F*room(reflect(d,m));}T*=1.-F;d=x;o=P-m*.004;}skip=-1.;continue;}
  if(hit==4){vec3 ax=uStrB.xyz,oc=P-uStrA.xyz;float h=dot(oc,ax);vec3 n=normalize(oc-ax*h);float a=atan(n.x,n.z+1e-4);float st=smoothstep(.46,.50,abs(fract(h*2.6+a/TAU)-.5)*2.);vec3 c=mix(vec3(.93,.91,.85),vec3(.20,.62,.44),st);float li=.30+.55*sat(dot(n,normalize(vec3(-.55,.5,.66))))+.5*pow(sat(1.-n.z),2.);vec3 r=reflect(d,n);L+=T*(c*c*li*uSun.z*.56+room(r)*fres(-dot(d,n),.04)*.5);gone=true;break;}
  if(hit==5){vec3 q=(P-uLimeP.xyz)*uLimeR/uLimeP.w;vec3 c=lime(q.xy);float th=wall(P,d);vec3 bk=panel((P.xy-uCam.xy)/1.9)*(P.y<level(P.xz)?exp(-uSig*th*.55):vec3(1));bool dry=P.y>level(P.xz);L+=T*c*c*(bk*(dry?.40:.80)+vec3(dry?.10:.16)*uSun.z);T*=c*.12;o=P+d*.01;skip=-1.;continue;}
  if(hit==7){vec2 pc=uPour.xy+vec2(.012*sin(o.y*9.-uTime*13.),.0);vec3 n=normalize(vec3((P.xz-pc)/uPour.z,.18*sin(P.y*31.+uTime*27.)).xzy);n.xz+=.25*(n3(vec3(P.x*2.,P.y*.7+uTime*2.2,.3))-.5);n=normalize(n);float ch=2.*uPour.z*sat(n.z);vec3 x=refract(d,n,1./1.34);L+=T*(panel(x.xy*2.2)*exp(-uSig*ch*2.4)*.8+room(reflect(d,n))*fres(-dot(d,n),.03)*1.2);gone=true;break;}
  if(hit==6){ // the thick bottom of the glass
   vec2 q=P.xz;float r=length(q);float ring=smoothstep(.10,.0,abs(r-.86));vec3 c=mix(vec3(.62,.68,.72),vec3(.98,1.,1.),.5+.5*sin(r*9.+q.x*2.))*(.5+.6*ring);L+=T*c*uSun.z*.85;gone=true;break;}
 }
 if(!gone)L+=T*(soak>.15?vec3(.10,.035,.012):vec3(.10,.105,.11))*uSun.z*.6;
 return L;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
const float TH=1.075,BT=.17; // the outside of the glass, and how thick its bottom is
vec3 backdrop(vec3 fp,vec3 d){ // the room beside the glass: a bright sweep of paper, a wet table, the ring the glass has left
 vec3 b=fp+d*4.2/-d.z;vec3 c=panel((b.xy-uCam.xy)/1.9)*DRY;if(uTable<=0.)return c;float s=(-BT-fp.y+.0)/min(d.y,-1e-4);vec3 e=fp-d*4.;s=(-BT-e.y)/min(d.y,-1e-4);vec3 q=e+d*s;if(d.y<0.&&q.z>-9.&&fp.y<uCam.y){float r=length(q.xz);
  float fade=smoothstep(-7.,-1.5,q.z);vec3 tb=mix(c,vec3(.60,.63,.65)*uSun.z*.42*(.9+.2*n3(vec3(q.xz*.13,.5))),fade);float sh=exp(-max(r-1.05,0.)*3.2);tb*=1.-.45*sh*smoothstep(-1.4,1.,q.z);
  tb+=vec3(1.,.50,.13)*.30*exp(-pow((r-1.32)*5.,2.))*smoothstep(-.2,1.6,q.z+q.x*.4)*uSun.z*uTable;
  vec2 rc=q.xz-vec2(.52,.35);float wr=length(rc)-1.12;float wet=smoothstep(.055,.03,abs(wr+.02*n3(vec3(q.xz*.4,.1))))*step(.32,n3(vec3(q.xz*.33,.7))+.12);vec3 g=vec3(.98,1.,1.)*uSun.z*.52*smoothstep(-.02,.05,wr)+tb*vec3(.62,.45,.30)*(1.-smoothstep(-.02,.05,wr));tb=mix(tb,g,wet*.85);c=tb;}
 return c;}
vec3 inside(vec3 fp,vec3 eye,vec3 d,float jt){float zf=sqrt(max(1.-fp.x*fp.x,0.));vec3 st=eye+d*((zf-eye.z)/d.z);vec3 c=follow(st+d*.001,d,jt);
 float lv=level(vec2(fp.x,zf)),h=fp.y-lv;if(h>0.){float run=n3(vec3(fp.x*2.6,.1+fp.y*.10,.4)),film=uFilm*exp(-h*1.7)*smoothstep(.30,.75,run+.25*exp(-h*9.));c*=mix(vec3(1),vec3(.93,.66,.33),film);}
 c*=1.-.55*smoothstep(.012,.0,abs(h+.006));c+=vec3(1.,.9,.74)*uSun.z*.34*smoothstep(.0055,.0,abs(h-.008));return c;}
void main(){float f=mod(uFrame,256.);vec2 px=gl_FragCoord.xy;float g0=ign(px),g1=ign(px.yx+vec2(47.,11.)),a=fract(g0+f*.7548777),b=fract(g1+f*.5698403),jt=fract(g1+f*.6180340);vec2 j=vec2(b,a)-.5;
 vec2 s=((px+j)/uRes*2.-1.)*vec2(1.,uAsp)*uCam.z;vec3 eye=vec3(uCam.xy,uCam.w),fp=vec3(uCam.xy+s,1.0);
 float an=TAU*g0+f*2.3999632,ra=sqrt(b)*uLens;eye.xy+=vec2(cos(an),sin(an))*ra;vec3 d=normalize(fp-eye);float ax=abs(fp.x);vec3 c;
 if(uTable>0.&&fp.y<0.&&ax<TH){ // the solid bottom of the glass, and under it the table with the glass standing on its head in it
  if(fp.y>-BT){float k=-fp.y/BT;vec3 u=inside(vec3(fp.x*.93,.02+k*k*.34,1.),vec3(eye.x*.93,eye.y,eye.z),normalize(vec3(d.x,.05,d.z)),jt);float band=.55+.45*sin(k*9.+fp.x*fp.x*5.)*(1.-k*.4);vec3 g=mix(u,panel(vec2(fp.x*1.6,-.5+k))*DRY*vec3(.86,.96,.95),.42)*mix(.52,1.18,band);g*=1.-.7*smoothstep(.90,1.,k)-.5*smoothstep(.07,.0,k);g+=vec3(1)*smoothstep(.03,.0,abs(k-.86))*uSun.z*.22;g*=mix(1.,.45,smoothstep(.90,1.,ax));c=g;}
  else{vec3 m=vec3(fp.x,-2.*BT-fp.y,1.);float k=(-BT-fp.y);vec3 r=k<BT?vec3(.5,.55,.56)*uSun.z*.35:inside(m,eye,normalize(vec3(d.x,-d.y*.5,d.z)),jt);c=mix(backdrop(fp,d),r,.42*exp(-k*2.6));}
 } else if(ax>TH)c=backdrop(fp,d);
 else if(ax>=.995){float k=(ax-.995)/(TH-.995);float wet=smoothstep(.004,-.004,fp.y-uLevel);c=mix(panel(vec2(sign(fp.x)*(1.1-k*2.2),fp.y-uCam.y))*DRY,vec3(.95,.50,.14)*uSun.z*.8,wet*(1.-k*.8))*mix(mix(.82,.35,wet),1.1,smoothstep(.0,.5,abs(k-.45)))+vec3(.8)*smoothstep(.07,.0,abs(k-.80))*uSun.z*.3;}
 else c=inside(fp,eye,d,jt);
 o=vec4(clamp(c,0.,14.),ax>TH||fp.y<0.&&uTable>0.?.35:max(far,0.));}`;
// this frame's noisy picture is laid over the ones before it
export const BLENDIN = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tNew,tOld;uniform float uMix,uHold;uniform vec4 uShift;
void main(){vec4 n4=textureLod(tNew,uv,0.);vec3 n=n4.rgb;vec2 q=(uv-.5)*uShift.zw+.5+uShift.xy;vec2 px=1./vec2(textureSize(tNew,0));
 vec3 lo=n,hi=n,m=n;for(int i=0;i<4;i++){vec2 e=vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.);vec3 c=textureLod(tNew,uv+e*px,0.).rgb;lo=min(lo,c);hi=max(hi,c);m+=c;}m/=5.;vec4 o4=textureLod(tOld,q,0.);vec3 old=o4.rgb;
 bool out_=any(greaterThan(abs(q-.5),vec2(.5)));vec3 w=(hi-lo)*.9+.02;if(uHold<.5)old=clamp(old,lo-w,hi+w);o=mix(vec4(old,o4.a),n4,out_?1.:uMix);}`;
