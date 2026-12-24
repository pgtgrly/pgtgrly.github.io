// The piano. One camera: the eye is 24 white keys in front of the paper, so the paper stays flat to the page and everything
// nearer or further falls into true perspective. Light is kept in three layers (room and inner lamp, left candle, right candle),
// so the flames can flicker without anything being drawn again.
export const VERT = `#version 300 es
in vec2 p;uniform vec4 uBox;out vec2 uv;void main(){vec2 q=mix(uBox.xy,uBox.zw,p*.5+.5);uv=q;gl_Position=vec4(q*2.-1.,0.,1.);}`;

export const HEAD = `#version 300 es
precision highp float;precision highp int;in vec2 uv;
uniform vec2 uR;uniform float uDpr,uU,uEye,uPh,uT,uYl,uHp;uniform vec3 uC0,uC1;uniform sampler2D tE,tN;
const float D=24.,PI=3.14159265;
#define sat(x) clamp(x,0.,1.)
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){return texture(tN,p/64.).x;}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.1)*.25+ns(p*4.1+3.7)*.125+ns(p*8.3+1.3)*.0625+.03;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 envS(vec3 d,float r){return textureLod(tE,vec2(atan(d.x,d.z)*.159155+.5,asin(clamp(d.y,-1.,1.))*.31831+.5),r*7.).rgb;}
vec3 ray(vec2 px){return normalize(vec3((px.x-uR.x*.5)/uU,(uEye-px.y)/uU,-D));}`;

export const BRASS_ = `const vec3 BRASS=vec3(.93,.66,.29);`;
const LIGHT = `
layout(location=0) out vec4 oA;layout(location=1) out vec4 oL;layout(location=2) out vec4 oR;
struct Mat{vec3 a;float r;float m;float k;}; // colour, roughness, metal, lacquer on top
const float LF=34.,LI=62.;
float glint(vec3 P,vec3 R,vec3 C,float r){vec3 v=C-P;float t=dot(v,R);if(t<0.)return 0.;vec3 q=P+R*t-C;float s=r*r*r*t*t*.8,a=.012+s,b=.10+s;return exp(-(q.x*q.x+q.z*q.z*.6)/a*.5-q.y*q.y/b*.5)*sqrt(.0012/(a*b));}
void lit(vec3 P,vec3 N,vec3 rd,Mat m,float ao,float s0,float s1){
 vec3 R=reflect(rd,N);float nv=sat(-dot(N,rd));vec3 F0=mix(vec3(.04),m.a,m.m),F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-m.r);float so=sat(ao*1.3+.1*ao);
 vec3 df=m.a*(1.-m.m);float kF=(.055+.95*pow(1.-nv,5.))*m.k;
 oA=vec4((df*(envS(N,.86)+vec3(.070,.050,.036))*ao+envS(R,m.r)*F*so)*(1.-kF)+envS(R,.03)*kF*so,1.);
 for(int i=0;i<2;i++){vec3 C=i==0?uC0:uC1,v=C-P;float d2=dot(v,v);vec3 L=v/sqrt(d2);float nl=sat(dot(N,L)*.97+.03),s=i==0?s0:s1;vec3 c=(df*nl*LI/(d2+14.)+F*glint(P,R,C,m.r)*LF*step(0.,dot(N,L)+.2))*(1.-kF)*s+kF*glint(P,R,C,.05)*LF*s;if(i==0)oL=vec4(c,1.);else oR=vec4(c,1.);}
}
Mat wood(vec2 q,vec3 dark,vec3 light){float g=fb(vec2(q.x*7.+fb(q*vec2(.6,.16))*5.,q.y*.30)),f=ns(vec2(q.x*90.,q.y*1.6));vec3 a=mix(dark,light,smoothstep(.25,.75,g))*(.78+.4*f);return Mat(a,.42,0.,1.);}
${BRASS_}`;

// the dark room behind the player, as the lacquer and the brass see it
export const ENV = `${HEAD}
out vec4 o;void main(){float az=(uv.x-.5)*2.*PI,el=(uv.y-.5)*PI;vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));
 vec3 c=mix(vec3(.030,.019,.013),vec3(.085,.052,.032),smoothstep(-.5,.7,d.y));c+=vec3(.10,.045,.018)*exp(-pow(abs(az-1.3)/.8,2.)-pow((el-.1)/.7,2.));
 // a wainscot, a picture rail and frames
 c*=mix(1.,.62,step(el,-.12))*(1.-.35*smoothstep(.02,.0,abs(el+.12)));for(int i=0;i<4;i++){float a=-2.6+float(i)*1.55,w=.16+.05*float(i%2);vec2 q=abs(vec2(az-a,el-.28))-vec2(w,.20);float f=max(q.x,q.y);c=mix(c,vec3(.16,.09,.035),smoothstep(.02,.0,abs(f+.015)));}
 // the window, dusk outside
 vec2 w=vec2(az+.72,el-.26);vec2 q=abs(w)-vec2(.36,.42);float in_=smoothstep(.02,-.01,max(q.x,q.y));vec2 g=abs(fract((w+vec2(.36,.42))/vec2(.24,.28))-.5);float mull=smoothstep(.45,.42,max(g.x,g.y));vec3 sky=mix(vec3(.62,.40,.30),vec3(.16,.27,.52),smoothstep(-.35,.35,w.y))*1.9;c=mix(c,sky*mull+.004,in_);
 // the lamp by the door
 vec2 l=vec2(az-1.02,el-.12);float sh=smoothstep(.02,-.02,max(abs(l.x)-.13-.07*(.10-l.y)/.2,abs(l.y)-.10));c+=vec3(2.6,1.35,.48)*sh*(.7+.3*smoothstep(.1,-.1,l.y));c+=vec3(.55,.26,.09)*exp(-dot(l,l)*7.);
 o=vec4(c*1.7,1.);}`;

// posts, rails and the ledge: things that never move
export const CASE = `${HEAD}${LIGHT}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;vec3 rd=ray(px),E=vec3(0,0,D);float s=1./(-rd.z);
 vec3 P=E+rd*s*D;float x=abs(P.x),sg=sign(P.x);oA=oL=oR=vec4(0,0,0,1);
 if(P.y<uYl){ // the ledge, flat, going away from you
  float t=(uYl)/rd.y;vec3 Q=E+rd*t;if(Q.z>1.5){Q=E+rd*s*(D-1.5);}float e=smoothstep(1.36,1.5,Q.z);vec3 N=normalize(vec3(0,1.-e*.9,.02+e));Mat m=Mat(vec3(.020,.010,.007),.22,0.,1.);float ao=.35+.65*smoothstep(0.,.8,Q.z);lit(Q,N,rd,m,ao,ao,ao);return;}
 float r0=uHp+.30,r1=uHp+1.18; float w=uR.x*.5/uU;
 if(x>r0&&x<r1){ // the posts beside the roll: reeded, polished
  float u=(x-r0)/(r1-r0),n=0.;vec3 N;float ed=smoothstep(.0,.10,u)*smoothstep(1.,.90,u);if(u<.16||u>.84){float k=(u<.5?u:u-.84)/.16*2.-1.;n=k*.9;}else{float k=fract((u-.16)/.68*3.)*2.-1.;n=k*.62;}N=normalize(vec3(n*sg,0.,1.));float gr=u<.16||u>.84?1.:1.-.5*pow(abs(n)/.62,6.);Mat m=wood(vec2(P.x*1.3,P.y),vec3(.055,.014,.007),vec3(.26,.075,.028));lit(P+vec3(0,0,.3),N,rd,m,gr*.9,gr,gr);return;}
 if(x>w-.95){float u=(x-(w-.95))/.95;float n=mix(-.9,.25,smoothstep(0.,.35,u));vec3 N=normalize(vec3(n*sg,0,1.));Mat m=wood(vec2(P.x*1.3,P.y+9.),vec3(.045,.011,.006),vec3(.20,.055,.022));lit(P+vec3(0,0,.3),N,rd,m,.9,.9,.9);return;}
}`;

// hammers, felt, strings and the iron plate
export const ACT = `${HEAD}${LIGHT}
uniform sampler2D tK;uniform float uYa,uOf,uYp,uCut;uniform vec4 uBomb;
const float S=.54;
vec4 st(float h){int n=60+int(h)+int(h<0.?uOf:-uOf);return texelFetch(tK,ivec2(clamp(n,0,127),2),0);}
int id;float bx(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)))-r;}
float map(vec3 p){float d=1e3,e;id=0;float c=floor(p.x/S);
 for(int i=0;i<2;i++){float h=i==0?c:c+(fract(p.x/S)>.5?1.:-1.);vec4 k=st(h);vec3 q=vec3(p.x-(h+.5)*S,p.y-(uYa-3.1),p.z+2.5);q.x+=(h11(h+9.)-.5)*.02;
  vec3 z=q;z.yz=rot(k.x)*z.yz;
  e=cap(z,vec3(0),vec3(0,2.75,0),.052);if(e<d){d=e;id=1;}
  e=bx(z-vec3(0,3.08,-.02),vec3(.115,.43,.20),.05);if(e<d){d=e;id=2;}
  vec3 f=z-vec3(0,3.08,-.52);float ff=(length(f*vec3(1.,1./.50,1./.86))-1.);vec3 fe=f/vec3(1.,.50,.80);ff=(length(fe.yz)-1.)*.46;ff=max(ff,abs(f.x)-.17);ff=max(ff,z.z-.10);if(ff<d){d=ff;id=3;}
  // back check, its wire, and the tape
  e=cap(q,vec3(0,.2,.75),vec3(0,1.15,.62),.022);if(e<d){d=e;id=4;}e=bx(q-vec3(0,1.30,.58),vec3(.13,.17,.075),.03);if(e<d){d=e;id=5;}
  // damper
  e=bx(q-vec3(0,1.75-k.w*.10,-1.95),vec3(.14,.36,.12),.03);if(e<d){d=e;id=6;}}
 e=length(vec2(p.y-(uYa-1.30),p.z+1.92))-.15;if(e<d){d=e;id=7;}
 e=bx(p-vec3(p.x,uYa-2.55,-1.6),vec3(1.,.20,.42),.06);if(e<d){d=e;id=8;}
 if(uBomb.w>0.){vec3 q=p-uBomb.xyz;float r=uBomb.w;if(length(q)<r*2.4){e=length(q)-r;if(e<d){d=e;id=9;}vec3 u=normalize(vec3(.50,.84,.2));float al=dot(q,u);e=max(length(q-u*al)-r*.33,abs(al-r*1.05)-r*.16)-.02;if(e<d){d=e;id=10;}e=cap(q,u*r*1.15,vec3(.86,1.36,.24)*r,r*.075);if(e<d){d=e;id=11;}}}
 return d;}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;vec3 rd=ray(px),E=vec3(0,0,D);float t=(D+.6-1.2)/(-rd.z),far=(D+4.95)/(-rd.z);bool hit=false;
 for(int i=0;i<40;i++){float d=map(E+rd*t);if(d<.004*1.){hit=true;break;}t+=d*.92;if(t>far)break;}
 if(hit){vec3 P=E+rd*t;map(P);int I=id;vec2 e=vec2(.008,0);float d0=map(P);vec3 N=normalize(vec3(map(P+e.xyy),map(P+e.yxy),map(P+e.yyx))-d0);
  float ao=1.;for(int i=1;i<4;i++){float h=.10*float(i*i);ao-=(h-map(P+N*h))*.55/float(i);}ao=clamp(ao,.12,1.);
  float s0=1.,s1=1.;for(int i=0;i<2;i++){vec3 L=(i==0?uC0:uC1)-P;float l=length(L);L/=l;float s=1.,q=.10;for(int j=0;j<9;j++){float d=map(P+N*.02+L*q);s=min(s,7.*d/q);q+=clamp(d,.10,.7);if(s<.02||q>l)break;}s=sat(s);if(i==0)s0=s;else s1=s;}
  Mat m;float g=fb(P.xy*vec2(9.,1.5)+h11(floor(P.x/S))*30.);
  if(I==1)m=Mat(vec3(.62,.42,.22)*(.75+.5*g),.45,0.,.5);else if(I==2)m=Mat(vec3(.40,.17,.075)*(.7+.6*g),.5,0.,.35);
  else if(I==3){float w=ns(P.zy*vec2(30.,46.));m=Mat(mix(vec3(.80,.74,.62),vec3(.60,.10,.075),smoothstep(-2.62,-2.56,P.z)*0.)*(.80+.34*w),.95,0.,0.);}
  else if(I==4)m=Mat(vec3(.75,.72,.66),.25,1.,0.);else if(I==5)m=Mat(mix(vec3(.80,.70,.50),vec3(.55,.06,.045),step(uYa-1.86,P.y))*(.8+.3*ns(P.xy*40.)),.9,0.,0.);
  else if(I==6)m=Mat(mix(vec3(.015),vec3(.78,.74,.66),step(P.z,-4.50)),.35,0.,.6);else if(I==7)m=Mat(vec3(.52,.035,.03)*(.7+.5*ns(P.xy*vec2(26.,40.))),.97,0.,0.);
  else if(I==8){m=wood(P.yx,vec3(.09,.028,.012),vec3(.34,.12,.045));}
  else if(I==9){vec3 q=(P-uBomb.xyz)/uBomb.w;m=Mat(vec3(.075,.072,.078)*(.7+.6*fb(P.xy*22.)),.34,.45,.6);vec2 c=q.xy-vec2(.10,.02);float y=clamp(c.y,-.42,.42),z=.11*(abs(fract(y*2.4+.25)*2.-1.)*2.-1.)+y*.30;float cr=smoothstep(.055*(1.-abs(y)*1.6)+.012,.0,abs(c.x-z))*step(abs(c.y),.46);lit(P,N,rd,m,ao,s0,s1);oA.rgb+=cr*vec3(1.6,1.25,.72);return;}
  else if(I==10)m=Mat(vec3(.06),.3,.8,0.);else m=Mat(vec3(.55,.42,.24)*(.6+.6*sin(dot(P,vec3(40.,40.,0.)))),.9,0.,0.);
  lit(P,N,rd,m,ao,s0,s1);return;}
 // behind: spruce, plate, strings
 vec3 P=E+rd*(D+5.3)/(-rd.z);float sl=P.x<0.?.10:-.05;float xs=P.x+(P.y-uYa)*sl;vec3 N=vec3(0,0,1);Mat m;float ao=1.;
 float sh0=1.,sh1=1.;{for(int i=0;i<2;i++){vec3 L=(i==0?uC0:uC1)-P;L/=length(L);float s=1.,q=.5;for(int j=0;j<7;j++){float d=map(P+L*q);s=min(s,3.6*d/q+.12);q+=clamp(d,.25,.9);}if(i==0)sh0=sat(s);else sh1=sat(s);}}
 float top=P.y-uYp;
 if(top>0.){ // cast iron, painted gold, with the tuning pins standing in it
  float n=fb(P.xy*17.);m=Mat(vec3(.78,.53,.19)*(.55+.55*n),.46,.85,0.);N=normalize(vec3((ns(P.xy*31.)-.5)*.34,(ns(P.xy*31.+9.)-.5)*.34,1.));
  vec2 g=vec2(P.x/S*1.5,top/.62);float row=floor(g.y);g.x+=row*.5;vec2 c=fract(g)-.5;vec2 id2=floor(g);if(top>.5){vec2 q=c*vec2(S/1.5,.62);float r=length(q);ao*=smoothstep(.10,.24,r)*.6+.4;float a=h21(id2)*3.1;vec2 k=abs(rot(a)*q);if(r<.105){float sq=max(k.x,k.y);N=sq<.062?vec3(0,0,1):normalize(vec3(q/.105*.8,.55));m=Mat(sq<.062?vec3(.62,.66,.72):vec3(.40,.42,.46),sq<.062?.18:.30,1.,0.);if(r>.075)m.a*=.6+.8*step(.5,fract(atan(q.y,q.x)*.5+r*30.));}}
  else{float k=(top-.25)/.25;N=normalize(vec3(0,k*1.2,.8));m=Mat(vec3(.75,.74,.70),.16,1.,0.);ao=1.;}
 }else{float g=fb(vec2(xs*9.+fb(P.xy*.7)*1.6,P.y*.22));m=Mat(mix(vec3(.30,.155,.055),vec3(.56,.33,.135),g)*(.88+.24*ns(vec2(xs*70.,P.y*.8))),.36,0.,.30);ao=.55+.45*smoothstep(0.,-1.6,top);
  // a rib of the plate crossing
  float b=abs(P.x-(P.x<0.?-1.:1.)*(uHp+3.9)-(P.y-uYa)*.22)-.17;if(b<0.&&uPh<.5){m=Mat(vec3(.78,.53,.19)*(.6+.5*fb(P.xy*17.)),.42,.85,0.);N=normalize(vec3((P.x-(P.x<0.?-1.:1.)*(uHp+3.9)-(P.y-uYa)*.22)/.17*.8,0,1));}}
 lit(P,N,rd,m,ao,sh0,sh1);
 // strings, three to a note, copper wound in the bass
 {vec3 Q=E+rd*(D+4.75)/(-rd.z);float xq=Q.x+(Q.y-uYa)*sl,h=floor(xq/S);bool bass=h<-2.;vec4 k=st(h);float c=fract(xq/S)-.5,cnt=bass?2.:3.;float broken=uCut>0.&&h11(h+3.)<uCut&&h<-1.?1.:0.;
  for(float i=0.;i<cnt;i++){float x0=(i-(cnt-1.)*.5)*(bass?.20:.15)*S/ .54/S*.54;float r=bass?.038:.016,pxw=1.15/(uU*uDpr);float am=k.z*.085*sin(PI*sat((uYp-Q.y)/9.));float w=max(r,pxw*.6)+am;float dx=(c*S-x0*1.);if(broken>.5){float cut=uYa+.9+h11(h+i)*1.4;if(Q.y<cut+.25&&Q.y>uYa-9.){float v=cut-Q.y;dx+=.35*sin(v*7.+i*2.+h)*smoothstep(-.3,.6,v)*(.3+.3*v);if(v>.9)continue;}}
   float cv=smoothstep(w+pxw*.7,w-pxw*.7,abs(dx))*min(1.,r/max(w*.62,pxw*.6));if(cv<.004)continue;float n=clamp(dx/w,-1.,1.)*.95*smoothstep(.9,2.2,r/pxw);vec3 N2=normalize(vec3(n,bass?.07*sin(Q.y*uU*1.1)*smoothstep(1.,2.,r/pxw):0.,sqrt(1.-n*n)));
   vec4 a=oA,b=oL,cc=oR;Mat q=Mat(bass?vec3(.86,.42,.22):vec3(.80,.80,.78),.24,1.,0.);lit(Q,N2,rd,q,1.,max(sh0,.45),max(sh1,.45));oA=mix(a,oA,cv);oL=mix(b,oL*1.5,cv);oR=mix(cc,oR*1.5,cv);}}
}`;

// one key and all its neighbours: what they are and what they are made of
export const KEYFN = `uniform sampler2D tK,tAb;uniform float uTile[5];
const float ZB=1.5,YK=-9.6;
float dw(float w){return texelFetch(tK,ivec2(int(w)+40,0),0).x;}
bool none(float m){return m<.5||abs(m-3.)<.5;}
int id;float cell;
float bx(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}
float map(vec3 p){float w=floor(p.x),f=p.x-w,d=1e3,e;id=0;
 for(int i=0;i<2;i++){float k=i==0?w:w+(f>.5?1.:-1.);float a=dw(k);vec3 q=p;q.x-=k+.5;q.y+=a*.40*(p.z+7.)/13.2;q.z-=0.;e=bx(q-vec3(0,-.62,2.85),vec3(.480,.62,3.37),.045);e=max(e,-(max(-q.y-.0-.13,q.z-9.)+.0)*0.-9.);if(e<d){d=e;id=1;cell=k;}
  if(k>-4.5&&k<4.5&&mod(k,2.)<.5){int n=int(k+4.)/2;float u=uTile[n];if(u>0.){float y=(1.-u)*(1.-u)*9.;e=bx(q-vec3(-(k*.022+.05)*uPh,.075+y,5.02),vec3(mix(.43,.36,uPh),.085,mix(.50,.43,uPh)),.07);if(e<d){d=e;id=3;cell=k;}}}}
 float b=floor(p.x+.5),m=mod(b,7.);if(!none(m)){float of=m<1.5?-.10:m<2.5?.10:m<4.5?-.13:m<5.5?0.:.13;float a=texelFetch(tK,ivec2(int(b)+40,1),0).x;vec3 q=p;q.x-=b+of;q.y+=a*.36*(p.z+6.)/10.;float hy=sat(q.y/.50),hw=mix(.285,.205,hy),zf=mix(4.06,3.74,hy*hy);vec3 g=vec3(abs(q.x)-hw,abs(q.y)-.50,max(q.z-zf,-q.z-.6))+.055;e=(length(max(g,0.))+min(max(g.x,max(g.y,g.z)),0.)-.055)*.93;if(e<d){d=e;id=2;cell=b;}}
 return d;}
vec3 nrm(vec3 p){vec2 e=vec2(.006,0);float d=map(p);return normalize(vec3(map(p+e.xyy),map(p+e.yxy),map(p+e.yyx))-d);}
Mat stuff(vec3 q,vec3 N,int I,float k){
 if(I==1){float a=h11(k+50.),g=ns(vec2(q.x*46.+k*7.,q.z*.9))*.6+ns(vec2(q.x*120.,q.z*2.))*.4;vec3 c=mix(vec3(.86,.79,.65),vec3(.74,.64,.46),a*.55+.35*fb(vec2(q.x*2.+k*3.,q.z*.7)));c*=.90+.16*g;c*=1.-.10*smoothstep(3.6,2.,q.z);float wear=exp(-pow((q.z-5.1)/.8,2.));c=mix(c,vec3(.90,.84,.71),wear*.4);c*=1.-.55*smoothstep(.022,.006,abs(q.z-4.32));if(N.z>.6)c=q.y<-.16?vec3(.30,.17,.08)*(.7+.5*fb(vec2(q.x*20.,q.y*3.))):c*.9;return Mat(c,mix(.34,.20,wear),0.,.5);}
 if(I==2)return Mat(vec3(.013,.011,.011)*(1.+.8*ns(vec2(q.x*70.,q.z*1.5))),.30,0.,.75);
 int n=int(k+4.)/2;vec2 t=vec2(q.x-k-.5+(k*.022+.05)*uPh,q.z-5.02)/mix(vec2(.43,.50),vec2(.36,.43),uPh);float A=texture(tAb,vec2((float(n)+.5+t.x*.5)/5.,.5+t.y*.5)).r;vec3 c=n<3?vec3(.93,.92,.88):vec3(.96,.62,.10);return Mat(mix(c,vec3(.03,.07,.24),smoothstep(.35,.65,A)*step(.5,N.y)),.25,0.,.8);}`;
// the keyboard, and the lacquered board behind it that mirrors the keys
export const KEYS = `${HEAD}${LIGHT}${KEYFN}
uniform int uAA;
bool march(vec3 o,vec3 d,out float t,float t0,float t1,int n){t=t0;for(int i=0;i<44;i++){if(i>=n)break;float e=map(o+d*t);if(e<.0035){return true;}t+=e*.95;if(t>t1)return false;}return false;}
float shade_(vec3 P,vec3 N,vec3 C){vec3 L=C-P;float l=length(L);L/=l;float s=1.,q=.05;for(int j=0;j<14;j++){vec3 r=P+N*.012+L*q;if(r.y>.62)break;float d=map(r);s=min(s,9.*d/q);q+=clamp(d,.05,.5);if(s<.01)break;}return sat(s);}
void one(vec2 px){vec3 rd=ray(px),E=vec3(0,0,D),O=E-vec3(0,YK,ZB);float a=(.56-O.y)/rd.y,b=(-1.35-O.y)/rd.y,back=-O.z/rd.z,t;
 vec3 C0=uC0-vec3(0,YK,ZB),C1=uC1-vec3(0,YK,ZB);
 bool any=march(O,rd,t,max(a,0.),min(b,back),44);
 if(any&&(O+rd*t).z>0.){vec3 q=O+rd*t;map(q);int I=id;float k=cell;vec3 N=nrm(q);float ao=1.;for(int i=1;i<4;i++){float h=.07*float(i*i);ao-=(h-map(q+N*h))*.75/float(i);}ao=clamp(ao,.06,1.);ao*=mix(.35,1.,smoothstep(0.,1.1,q.z));Mat m=stuff(q,N,I,k);lit(q+vec3(0,YK,ZB),N,rd,m,ao,shade_(q,N,C0),shade_(q,N,C1));if(I==1&&N.z>.7){oA*=.8;}return;}
 vec3 P=O+rd*back;float top=uYl-YK; // the board
 if(P.y<.13&&P.y>-.4){Mat m=Mat(vec3(.42,.02,.022)*(.6+.6*ns(P.xy*vec2(30.,44.))),.97,0.,0.);lit(P+vec3(0,YK,ZB),normalize(vec3(0,.5,1)),rd,m,.5,.6,.6);return;}
 float e=smoothstep(top-.13,top,P.y);vec3 N=normalize(vec3(0,.10+e*1.6,1.));Mat m=Mat(vec3(.016,.008,.006),.25,0.,1.);float g=fb(vec2(P.x*1.7,P.y*6.+4.));m.a*=.6+.9*g;lit(P+vec3(0,YK,ZB),N,rd,m,.9,1.,1.);
 vec3 R=reflect(rd,N);if(R.y<0.){float u;float a2=(.56-P.y)/R.y;if(march(P,R,u,max(a2,.05),(-1.2-P.y)/R.y,26)){vec3 q=P+R*u;map(q);int I=id;float k=cell;vec3 Q=nrm(q);Mat w=stuff(q,Q,I,k);vec4 A=oA,B=oL,CC=oR;lit(q+vec3(0,YK,ZB),Q,R,w,.7,.9,.9);float f=.17+.5*pow(1.-sat(-dot(N,rd)),4.);oA=A*.8+oA*f;oL=B*.8+oL*f;oR=CC*.8+oR*f;}}
}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;if(uAA<2){one(px);return;}vec4 a=vec4(0),b=a,c=a;for(int i=0;i<4;i++){vec2 o=(vec2(i&1,i>>1)-.5)*.5/uDpr;one(px+o);a+=oA;b+=oL;c+=oR;}oA=a*.25;oL=b*.25;oR=c*.25;}`;

// the paper: its cuts, what is behind them, and the two spools it runs between
export const PAPER = `${HEAD}${LIGHT}
uniform highp sampler2D tH;uniform vec4 uP;uniform vec4 uRoll;uniform vec4 uSp;uniform float uPit,uRows,uSkew,uPull;uniform vec3 uTis[8];uniform float uPunch[4];uniform vec4 uZc;uniform float uZz,uSoft,uEnd;uniform sampler2D tK;
// uP: left, width, y of the bar, position under the bar. uRoll: top spool y, its radius, bottom spool y, its radius
vec2 slot(vec2 q,out float col){ // distance to the nearest cut, in px. minus is inside
 float m=uSp.x,t=floor((q.x-m)/uPit);col=0.;if(t<0.||t>87.)return vec2(9.,0.);vec4 s=texelFetch(tH,ivec2(int(t),int(clamp(q.y/4.,0.,uRows-1.))),0);float hw=uPit*.40,x=q.x-m-(t+.5)*uPit;col=s.z;if(s.y<=s.x)return vec2(9.,0.);float y=max(max(s.x+hw-q.y,q.y-s.y+hw),0.);return vec2(length(vec2(x,y))-hw,x/hw);}
vec3 behind(vec2 px,float col,float x){ // brass tubes with a lamp among them, or tissue
 vec2 c=(px-vec2(uR.x*.5,uSp.z))/vec2(uP.y*.62,uSp.w);float fall=exp(-dot(c,c)*1.05);float n=fb(px*.045);
 if(col>.5){vec3 t=uTis[int(col+.5)];float w=.80+.34*fb(px*vec2(.09,.03))+.16*(ns(px*.7)-.5);return t*(1.15+1.7*fall)*w*vec3(1.05,1.,.92);}
 float u=clamp(x,-1.,1.)*.9,k=sqrt(1.-u*u);float seg=fract(px.y/57.+floor(px.x/uPit)*.137),col2=smoothstep(.05,.02,abs(seg-.5));float hot=pow(k,3.)*(.35+.85*fall)*(.70+.6*n)+.25*exp(-pow((u+.30)/.16,2.));vec3 tube=mix(vec3(1.5,.40,.045),vec3(9.,5.1,1.9),sat(hot))*(1.+.35*col2);
 float bar=smoothstep(uSp.y+1.,uSp.y-1.,abs(px.y-uP.z));vec3 c2=tube;vec3 b=vec3(1.,.72,.34)*(.8+1.3*smoothstep(uSp.y,-uSp.y,px.y-uP.z));b*=1.-.93*smoothstep(uSp.y*.52,uSp.y*.40,abs(px.y-uP.z));return mix(c2,b,bar);}
void rodY(vec2 px,float cy,float r,Mat m,float x,float z){float n=clamp((cy-px.y)/r,-1.,1.);vec3 N=vec3(0,n,sqrt(max(0.,1.-n*n))),rd=ray(px);vec3 P=vec3((px.x-uR.x*.5)/uU,(uEye-px.y)/uU,z+N.z*r/uU);lit(P,N,rd,m,.92,1.,1.);}
float gH=0.;
void paint(){vec2 px=vec2(uv.x,1.-uv.y)*uR;if(uZz>1.)px=uZc.xy+(px-uZc.zw)/uZz;float L=uP.x,W=uP.y,X=px.x-L;oA=oL=oR=vec4(0,0,0,uZz>1.?0.:1.);if(uZz>1.&&(X<-14.*uU/50.||X>W+14.*uU/50.||px.y>uEnd)){oA.a=-1.;return;}vec3 rd=ray(px),P=vec3((px.x-uR.x*.5)/uU,(uEye-px.y)/uU,0.);
 float ty=uRoll.x,tr=uRoll.y,by=uRoll.z,br=uRoll.w;
 // the row of punches in front of the paper, over the bar
 float yr=uP.z,hr=uSp.y*.74;if(abs(px.y-yr)<hr){rodY(px,yr,hr,Mat(BRASS*(.95+.2*ns(vec2(px.x*.02,px.y*2.))),.22,1.,0.),0.,.35);{float n=(yr-px.y)/hr;oA.rgb+=BRASS*(.10+.55*exp(-pow((n-.45)/.22,2.)));}float t=floor((X-uSp.x)/uPit);if(t>=0.&&t<88.){vec2 q=vec2(X-uSp.x-(t+.5)*uPit,px.y-yr);vec4 k=texelFetch(tK,ivec2(int(t)+21,2),0);float r=uPit*.27,d=length(q)-r;float in_=smoothstep(.5,-.5,d*uDpr);if(in_>0.){float f=texelFetch(tK,ivec2(int(t),3),0).x;oA=mix(oA,vec4(vec3(.012)+f*vec3(3.2,1.7,.6),1.),in_);oL*=1.-in_*.94;oR*=1.-in_*.94;}}return;}
 // the ends of the spools
 float fl=14.*uU/50.;if(X<0.||X>W){float x=X<0.?-X:X-W;bool up=px.y<(ty+by)*.5;float cy=up?ty:by,rf=1.55*uU;if(x<fl&&abs(px.y-cy)<rf){float rid=X<0.?.16*sin(px.y*.55):0.;float n=clamp((cy-px.y)/rf,-1.,1.);float ex=(x/fl*2.-1.);vec3 N=normalize(vec3((X<0.?-1.:1.)*pow(abs(ex),3.)*sign(ex)*1.2,n+rid*(1.-abs(n)),sqrt(max(.02,1.-n*n))));lit(P+vec3(0,0,.4),N,rd,Mat(BRASS*(.8+.3*fb(px*.13)),.20,1.,0.),.9,1.,1.);return;}
  float sh=.30*uU;if(abs(px.y-cy)<sh){rodY(px,cy,sh,Mat(vec3(.62,.63,.65),.22,1.,0.),0.,-.2);return;}
  if(abs(px.y-yr)<uSp.y){rodY(px,yr,uSp.y,Mat(BRASS*.9,.24,1.,0.),0.,-.3);return;}
  Mat m=wood(vec2(P.x*1.2,P.y*.8),vec3(.05,.014,.007),vec3(.20,.06,.025));float a=smoothstep(rf*1.5,rf*.9,abs(px.y-cy));lit(P-vec3(0,0,1.),vec3(0,0,1),rd,m,.30-.15*a,.35,.35);return;}
 // where on the paper is this, and which way does it face
 float py=uP.w+px.y-uP.z,sn=0.;bool wound=false;if(px.y<ty){float k=(ty-px.y)/tr;if(k>1.){lit(P-vec3(0,0,2.),vec3(0,0,1),rd,wood(P.xy,vec3(.05,.014,.007),vec3(.18,.055,.024)),.16,.2,.2);return;}py=uP.w+ty-uP.z-tr*asin(k);sn=k;wound=true;}else if(px.y>by){float k=(px.y-by)/br;if(k>1.){lit(P-vec3(0,0,2.),vec3(0,0,1),rd,wood(P.xy,vec3(.05,.014,.007),vec3(.18,.055,.024)),.16,.2,.2);return;}py=uP.w+by-uP.z+br*asin(k);sn=-k;wound=true;}
 vec2 q=vec2(X-uSkew,py);float col;vec2 sd=slot(q,col);float hole=smoothstep(uSoft,-uSoft,sd.x*uDpr*uZz);
 // the sheet: fibres, slow waves, a century of handling
 float wv=sin(py*.011+X*.004)*.5+sin(py*.023-X*.009+2.)*.3+fb(q*.018)-.5;vec2 gr=vec2(fb(q*.018+vec2(.05,0))-fb(q*.018),sin(py*.011+.012)-sin(py*.011-.012))*vec2(.9,1.6);float fib=ns(q*vec2(.9,.22))*.5+ns(q*vec2(.25,1.1)+31.)*.5;
 if(uZz>3.){float zf=smoothstep(3.,12.,uZz);fib=mix(fib,ns(q*vec2(2.6,.9)+5.)*.45+ns(q*vec2(9.,3.4))*.30+ns(q*vec2(3.,23.)+3.)*.25,zf);}
 vec3 N=normalize(vec3(-gr.x*1.3+(fib-.5)*mix(.05,1.1,smoothstep(3.,30.,uZz)),sn-gr.y*.6*(1.-abs(sn))+uPull*.05*sin(X*.02+py*.05),sqrt(max(.02,1.-sn*sn))));
 float ed=min(X,W-X);vec3 a=mix(vec3(.86,.735,.52),vec3(.80,.655,.43),smoothstep(.35,.75,fb(q*.009+40.)));a*=.93+.13*fib;a*=mix(.70,1.,smoothstep(0.,16.,ed+5.*fb(vec2(py*.06,3.))));float sp=ns(q*.31+11.);a*=1.-.16*smoothstep(.80,.92,sp);
 // printed on it: the maker's edge lines and the wavering line a player follows to play loud or soft
 float e1=smoothstep(1.1,.3,abs(ed-uSp.x*.52));a=mix(a,vec3(.36,.10,.08),e1*.55);float ex=W*(.5+.40*sin(py*.0021+.6)*sin(py*.0057)+.03*sin(py*.019));
 float sh=1.;if(wound){sh=.35+.65*sqrt(max(0.,1.-sn*sn));}float edge=smoothstep(ty-4.,ty+26.,px.y)*smoothstep(by+4.,by-22.,px.y);
 float ao=mix(.55,1.,edge)*sh*smoothstep(-6.,18.,abs(px.y-yr)-hr+5.);
 float s0=mix(1.,.62,exp(-pow(max(0.,px.y-yr-hr)/9.,2.)))*sh,s1=s0;Mat m=Mat(a,.62,0.,.0);lit(P,N,rd,m,ao,s0,s1);oL.rgb*=mix(.66,.58,uPh);oR.rgb*=mix(.66,.58,uPh);oA.rgb=oA.rgb*mix(1.2,1.5,uPh)+a*vec3(1.,.80,.56)*mix(.05,.16,uPh)*ao;float lip=smoothstep(2.4*uU/50.+.5,.2,sd.x);oL.rgb*=1.-.45*lip;oR.rgb*=1.-.45*lip;oA.rgb*=1.-.3*lip;
 // the lamp inside comes a little through the sheet, with the bar as a shadow
 vec2 c=(px-vec2(uR.x*.5,uSp.z))/vec2(uP.y*.62,uSp.w);float fall=exp(-dot(c,c)*1.05);float thru=1.-smoothstep(.0,.55,abs(sn));if(thru>0.){float tr2=.18*thru*(1.-.75*smoothstep(uSp.y*1.7,uSp.y*.8,abs(px.y-yr)));oA.rgb+=a*vec3(1.,.60,.26)*(.6+1.25*fall)*tr2*(.8+.5*fib);float rim=smoothstep(2.6*uU/50.+.6,0.,sd.x);oA.rgb+=vec3(1.5,.62,.16)*rim*rim*.42*(.4+fall);
  if(hole>0.){vec3 b=behind(px,col,sd.y)*mix(.03,1.,smoothstep(.25,1.,thru));float sx=smoothstep(0.,-1.8,sd.x);b*=.55+.45*sx;if(uZz>4.){float th=smoothstep(3.2,.2,sd.x)*(1.-hole)*smoothstep(4.,30.,uZz);oA.rgb*=1.-.62*th*(.7+.6*fib);float tuft=smoothstep(.62,.80,ns(q*vec2(11.,5.)+9.));oA.rgb*=1.-.22*tuft*smoothstep(10.,60.,uZz);}oA.rgb=mix(oA.rgb,b,hole);oL.rgb=mix(oL.rgb,vec3(0),hole);oR.rgb=mix(oR.rgb,vec3(0),hole);if(uZz>1.){oA.rgb*=1.-hole*smoothstep(1.6,7.,uZz);gH=hole;}}}
 else{oA.rgb*=1.-.55*hole;oL.rgb*=1.-.5*hole;oR.rgb*=1.-.5*hole;}
}
// near by, alpha says where the paper is cut away
void main(){paint();if(uZz>1.&&oA.a>=0.)oA.a=gH;}`;

// under the keys, where the roll ends: the panel is off, so you can see the treadles work the bellows and the bellows turn the wheel
export const UNDER = `${HEAD}${LIGHT}
uniform vec2 uPed;uniform float uP2,uStep;const float FL=-20.6;int id;vec3 loc;
float bx(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)))-r;}
vec3 trd(vec3 p,float s,float a){vec3 q=p-vec3(s*1.95,FL+.42,5.7);q.yz=rot(-(.36+a))*q.yz;return q+vec3(0,0,1.75);}
float map(vec3 p){float d=p.y-FL,e;id=0;float wide=uPh>.5?5.4:9.2;
 e=p.z-.2;vec3 m=p-vec3(0,-16.45,.2);float hole=bx(m,vec3(wide,2.95,4.4),.5);e=max(e,-hole);e=max(e,-p.z-3.6)*1.;e=min(e,p.z+3.5);if(e<d){d=e;id=p.z<-2.?5:1;}
 e=max(abs(hole-.02)-.10,abs(p.z-.24)-.10);if(e<d){d=e;id=8;}
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,a=i==0?uPed.x:uPed.y;vec3 q=trd(p,s,a);e=bx(q,vec3(1.62,.13,1.90),.08);if(e<d){d=e;id=2;}float rib=.035*cos(q.z*13.);e=bx(q-vec3(0,.16,0),vec3(1.36,.07+rib,1.60),.05);if(e<d){d=e*.8;id=3;}
  // bellows: a board that rises and falls on eight folds of leather
  float h=1.55+(a-.06)*4.4,cx=s*(uPh>.5?3.1:4.7);vec3 b=p-vec3(cx,-19.05,-1.55);float top=2.*h;if(p.z<1.2){float y=b.y;float f=abs(fract(y/top*7.)-.5)*2.;float in_=.30*f;vec3 w=b-vec3(0,h,0);e=bx(w,vec3((uPh>.5?1.55:2.55)-in_,h,1.15-in_),.05)*.62;if(e<d){d=e;id=9;loc=vec3(b.x,y/top*7.,b.z);}e=bx(b-vec3(0,top+.12,0),vec3(uPh>.5?1.75:2.75,.13,1.32),.05);if(e<d){d=e;id=10;}e=bx(b-vec3(0,-.12,0),vec3(uPh>.5?1.75:2.75,.13,1.32),.05);if(e<d){d=e;id=10;}
   e=cap(p,vec3(s*1.95,FL+.95+(a-.06)*1.2,2.3),vec3(cx-s*(uPh>.5?1.2:2.2),-18.95+top,-.1),.085);if(e<d){d=e;id=7;}}}
 // the wheel, with a crank to each side
 {vec3 q=p-vec3(0,-16.15,-1.9);q.xy=rot(uStep)*q.xy;float r=length(q.xy),R=uPh>.5?1.05:1.75;e=length(vec2(r-R,q.z))-.15;float an=atan(q.y,q.x),k=floor(an/1.2566+.5)*1.2566;vec2 z=rot(k)*q.xy;e=min(e,max(length(vec2(z.y,q.z))-.075,abs(z.x-R*.5)-R*.5));e=min(e,max(r-.32,abs(q.z)-.30));e=min(e,length(q-vec3(R*.55,0,.30))-.20);if(e<d){d=e;id=7;}}
 float w=uR.x*.5/uU,lx=uPh>.5?w*.98:min(w*.985,15.);vec3 l=vec3(abs(p.x)-lx,p.y,p.z-6.3);float y=p.y-FL;float r=.52+.26*smoothstep(1.2,3.2,y)+.14*smoothstep(.12,.0,abs(y-1.3))+.14*smoothstep(.10,.0,abs(y-3.6))+.12*sin(y*2.1)*smoothstep(1.4,2.4,y);if(y<1.1)r=.34;e=(length(l.xz)-r)*.7;if(e<d){d=e;id=6;}e=length(vec3(l.x,(y-.46),l.z))-.46;if(e<d){d=e;id=11;}
 return d;}
void main(){vec2 px=vec2(uv.x*uR.x,uR.y+(1.-uv.y)*uP2);vec3 rd=ray(px),E=vec3(0,0,D);float t=(D-7.72)/(-rd.z);vec3 P=E+rd*t;oA=oL=oR=vec4(0,0,0,1);float edge=8.1,y2=(E+rd*(D-edge)/(-rd.z)).y;
 if(y2>-12.7&&y2<-10.42){vec3 Q=E+rd*(D-edge)/(-rd.z);float u=(y2+11.56)/1.14;float n=sign(u)*smoothstep(.86,1.,abs(u))*1.3;Mat m=wood(vec2(Q.y*1.5+3.,Q.x*.7),vec3(.050,.013,.007),vec3(.22,.062,.025));lit(Q,normalize(vec3(0,n+.05,1.)),rd,m,.95,1.,1.);float ln=smoothstep(.035,.015,abs(abs(u)-.72));oA.rgb+=ln*vec3(.16,.09,.03);oL.rgb*=1.8;oR.rgb*=1.8;return;}
 if(P.y>-10.36){float f=fract(P.x);float g=smoothstep(0.,.035,min(f,1.-f));vec3 c=P.y>-9.86?vec3(.76,.68,.52):vec3(.34,.20,.10)*(.7+.6*fb(vec2(P.x*14.,P.y*3.)));lit(P,vec3(0,0,1),rd,Mat(c,.5,0.,.2),(.2+.8*g)*.85,g,g);return;}
 if(y2>-10.6){return;}
 // down here you are sitting on the floor
 float y0=uEye+12.7*uU*D/(D-edge),room_=uR.y+uP2-y0,k=(px.y-y0)/room_;E=vec3(0,-12.4,D);rd=normalize(vec3((px.x-uR.x*.5)/uU,(.5-k)*room_/uU,-D*min(.92,room_/uU/9.9)));rd.yz=rot(.236)*rd.yz;
 t=(D-9.6)/(-rd.z);bool hit=false;for(int i=0;i<90;i++){float d=map(E+rd*t);if(d<.006){hit=true;break;}t+=d*.88;if(t>60.)break;}
 if(!hit)return;P=E+rd*t;map(P);int I=id;vec3 lc=loc;vec2 e=vec2(.012,0);float d0=map(P);vec3 N=normalize(vec3(map(P+e.xyy),map(P+e.yxy),map(P+e.yyx))-d0);float ao=1.;for(int i=1;i<5;i++){float h=.16*float(i*i)*.6;ao-=(h-map(P+N*h))*.42/float(i);}ao=clamp(ao,.05,1.);Mat m;
 if(I==0){ // a worn red carpet
  vec2 c=P.xz*vec2(.52,.60);vec2 g=fract(c)-.5,k=floor(c);float a=length(g),b=abs(g.x)+abs(g.y);vec3 r=vec3(.30,.035,.028);r=mix(r,vec3(.055,.045,.11),smoothstep(.02,-.02,abs(b-.40)-.045));r=mix(r,vec3(.62,.40,.17),smoothstep(.02,-.02,a-.15)*step(.07,a));r=mix(r,vec3(.055,.045,.11),smoothstep(.02,-.02,a-.06));r*=.60+.65*ns(P.xz*vec2(34.,20.));m=Mat(r,.97,0.,0.);}
 else if(I==1)m=wood(P.xy,vec3(.045,.012,.006),vec3(.20,.056,.022));else if(I==5)m=wood(P.yx,vec3(.07,.026,.012),vec3(.20,.085,.036));
 else if(I==2||I==8)m=Mat(BRASS*(.8+.3*fb(P.xz*8.)),.24,1.,0.);else if(I==3){m=Mat(vec3(.022,.020,.019)*(.8+.8*ns(P.xz*40.)),.55,0.,.12);}else if(I==6)m=wood(P.xy,vec3(.050,.013,.007),vec3(.24,.068,.027));
 else if(I==9){float f=abs(fract(lc.y)-.5)*2.;m=Mat(mix(vec3(.30,.115,.050),vec3(.085,.030,.015),f)*(.65+.7*fb(P.xy*vec2(5.,9.)))*(.8+.3*ns(P.xy*34.)),.48,0.,.25);float st_=smoothstep(.10,.0,f)*step(.5,fract(P.x*5.));m.a=mix(m.a,vec3(.70,.56,.34),st_*.6);}
 else if(I==10)m=wood(P.yx*vec2(2.,1.),vec3(.16,.070,.028),vec3(.44,.23,.095));else m=Mat(BRASS,.2,1.,0.);
 // the light that finds its way down here comes from the front, and there is a lamp in with the works
 vec3 L=normalize(vec3(-3.-P.x*.3,7.,17.)-vec3(0,P.y-FL,P.z)*.5);float s=1.,q=.15;for(int j=0;j<18;j++){float d=map(P+N*.02+L*q);s=min(s,7.*d/q);q+=clamp(d,.1,1.);if(s<.02||q>12.)break;}s=sat(s);lit(P,N,rd,m,ao,s,s);float bed=mix(.30,1.,smoothstep(1.2,6.,P.z));vec3 f=m.a*(1.-m.m*.6)*sat(dot(N,L))*s*bed;vec3 H=normalize(L-rd);float sp=pow(sat(dot(N,H)),mix(160.,8.,m.r))*(1.-m.r)*s*2.;oA.rgb=oA.rgb*1.2+f*vec3(1.,.72,.46)*.62+sp*mix(vec3(.5),m.a,m.m)*vec3(1.,.72,.46)*bed;oL.rgb+=f*.55;oR.rgb+=f*.55;
 vec3 G=vec3(0,-13.9,.55)-P;float gd=length(G);G/=gd;s=1.;q=.12;for(int j=0;j<12;j++){float d=map(P+N*.02+G*q);s=min(s,6.*d/q);q+=clamp(d,.1,.8);if(s<.02||q>gd)break;}s=sat(s);H=normalize(G-rd);oA.rgb+=(m.a*(1.-m.m*.7)*sat(dot(N,G))+m.a*m.m*pow(sat(dot(N,H)),26.)*2.6+(1.-m.m)*pow(sat(dot(N,H)),50.)*(1.-m.r)*.5)*s*vec3(1.,.60,.28)*78./(gd*gd+7.);
}`;

// a brass sconce and its candle, kept as a cut-out
export const CANDLE = `${HEAD}
layout(location=0) out vec4 oA;layout(location=1) out vec4 oL;layout(location=2) out vec4 oR;
uniform vec4 uSc;uniform float uSide; // x, y of the wick, scale, length of arm
vec3 gE(vec3 N,vec3 rd,vec3 a,float r){vec3 R=reflect(rd,N);float f=pow(1.-sat(-dot(N,rd)),5.);return envS(R,r)*(a+(1.-a)*f);}
float px_;vec4 turn_(vec2 q,float r,float dr){float n=q.x/r;return vec4(normalize(vec3(n,-dr,sqrt(max(.001,1.-n*n)))),smoothstep(px_*.7,-px_*.7,abs(q.x)-r));}
void put(vec4 k,vec3 a,vec3 l,vec3 r){oA=mix(oA,vec4(a,1.),k.w);oL=mix(oL,vec4(l,1.),k.w);oR=mix(oR,vec4(r,1.),k.w);}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;vec3 rd=ray(px);oA=oL=oR=vec4(0);vec2 q=(px-uSc.xy)*vec2(1,-1)/uSc.z;px_=1./(uSc.z*uDpr);float arm=uSc.w;
 // q: 0,0 is the wick; one unit is the width of a candle
 vec3 mine=vec3(1.);float wax=-3.6,cup=wax-.05;
 // the arm: an S of brass, going back to the piano
 if(arm!=0.){float s=sign(arm);vec2 e=vec2(-arm,cup-1.55),st=vec2(0,cup-.62);float best=9.;vec2 dir=vec2(1,0),near=st;vec2 pr=st;for(int i=1;i<=22;i++){float t=float(i)/22.;vec2 c=mix(st,e,t);c.y+=-1.35*sin(t*PI)*(1.-t*.35)+.55*sin(t*PI*2.);vec2 d=c-pr,g=q-pr;float h=sat(dot(g,d)/dot(d,d));vec2 z=g-d*h;float l=length(z);if(l<best){best=l;dir=normalize(d);near=z;}pr=c;}float r=.115;float n=dot(near,vec2(-dir.y,dir.x))/r;vec3 N=normalize(vec3(vec2(-dir.y,dir.x)*n,sqrt(max(.001,1.-n*n))));vec4 k=vec4(N,smoothstep(px_*.7,-px_*.7,best-r));vec3 b=vec3(.93,.66,.29);float up=sat(N.y)*exp(-length(q-st)*.35);put(k,gE(N,rd,b,.16),b*(uSide<0.?1.:0.)*(up*5.+pow(sat(N.y),12.)*6.),b*(uSide>0.?1.:0.)*(up*5.+pow(sat(N.y),12.)*6.));
  // a rose where it meets the wood
  vec2 g=q-e;float ro=length(g*vec2(1.5,1.));float rr=.62;vec3 N3=normalize(vec3(g/rr*(1.+.8*cos(ro*17.)),.8));put(vec4(N3,smoothstep(px_,-px_,ro-rr)),gE(N3,rd,b,.2),b*(uSide<0.?.8:.1)*sat(N3.y),b*(uSide>0.?.8:.1)*sat(N3.y));}
 // the cup and drip pan
 {float y=q.y-cup;float r=y>-.10?1.05-.25*y:y>-.62?mix(.20,.60,smoothstep(-.62,-.10,y)):0.;if(y<.16&&y>-.62&&r>0.){float dr=y>-.10?(y>.05?-2.:.9):1.5;vec4 k=turn_(q,r,-dr);vec3 b=vec3(.93,.66,.29);float t=sat(k.y+.35);vec3 own=b*(1.8*t+7.*pow(sat(k.y),6.));put(k,gE(k.xyz,rd,b,.14),uSide<0.?own:b*.05,uSide>0.?own:b*.05);}}
 // the candle: warm all through near the top
 {float y=q.y;float rn=.47+.03*ns(vec2(y*3.+uSide*9.,q.x*2.))+.05*smoothstep(-.9,-.3,y)*(ns(vec2(q.x*6.+3.,2.))-.4);float lip=-.32+.10*cos(q.x*5.+uSide)+.05*sin(q.x*13.);if(y<lip&&y>wax){vec4 k=turn_(q,rn,0.);float g=exp((y-lip)*.95);float run=smoothstep(.42,.6,ns(vec2(q.x*7.+uSide*5.,y*.6+3.)));vec3 al=vec3(.90,.82,.66)*(.86+.24*run);vec3 am=al*envS(k.xyz,.8)*1.3;vec3 own=vec3(1.,.52,.17)*(g*3.4+.13)*(.55+.45*k.z)+vec3(1.,.7,.4)*pow(sat(k.z),18.)*.12;vec3 oth=al*.10*sat(-k.x*uSide+.3);put(k,am,uSide<0.?own:oth,uSide>0.?own:oth);}
  // the melted pool and the wick
  float d=length((q-vec2(0,-.33))*vec2(1.,3.2))-.40;if(d<0.){vec3 own=vec3(1.,.62,.24)*(2.2+2.*sat(-d*3.));put(vec4(0,0,1,smoothstep(0.,-px_*2.,d)*.85),vec3(.05),uSide<0.?own:vec3(.02),uSide>0.?own:vec3(.02));}
  float wk=max(abs(q.x-.05*sin(q.y*9.))-.035,abs(q.y+.14)-.20);put(vec4(0,0,1,smoothstep(px_,-px_,wk)),vec3(.004),vec3(.02,.006,.002),vec3(.02,.006,.002));}
}`;
export const STAMP = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D tA,tL,tR;layout(location=0) out vec4 a;layout(location=1) out vec4 b;layout(location=2) out vec4 c;void main(){a=texture(tA,uv);b=texture(tL,uv);c=texture(tR,uv);b.a=a.a;c.a=a.a;if(a.a<.004)discard;}`;

// everything together: flames, reflections, bloom, film
const SUM = `
uniform sampler2D tA,tL,tR;uniform vec4 uF0,uF1;uniform vec2 uLit;uniform float uIn,uAmb,uFlash,uLed,uBoom,uHurt;uniform vec4 uSpark,uBo;uniform vec2 uWind;uniform sampler2D tU,tV,tW;uniform float uPan,uP2;uniform vec4 uZc;uniform float uZz,uZm;uniform sampler2D tX,tY,tZ,tI;
vec3 flame(vec2 px,vec4 f,float on,float seed){if(on<.01)return vec3(0);vec2 q=(px-f.xy)*vec2(1,-1)/f.z;if(abs(q.x)>9.||q.y<-7.||q.y>11.)return vec3(0);float h=1.9*(.72+.28*on)*(1.+.07*sin(uT*11.+seed*5.)+.05*sin(uT*23.7+seed)),y=q.y/h;float sway=f.w*y*y*1.5+(ns(vec2(uT*1.6+seed*7.,y*1.3-uT*1.9))-.5)*.55*y*y*on;float x=q.x-sway;
 float w=.40*pow(sat(y+.10),.42)*pow(sat(1.-y),.72)*1.55;float d=abs(x)/max(w,.001);float b=smoothstep(1.,.30,d)*step(-.10,y)*step(y,1.);float core=smoothstep(.95,.1,d)*smoothstep(-.02,.30,y)*smoothstep(1.02,.55,y);
 vec3 c=vec3(1.,.40,.08)*b*2.6+vec3(1.,.78,.40)*core*9.;c*=smoothstep(-.10,.16,y);c+=vec3(.05,.16,.9)*b*smoothstep(.24,-.04,y)*1.5;float r=length((q-vec2(sway*.4,h*.42))*vec2(1.,.8));c+=vec3(1.,.46,.14)*(.52/(1.+r*r*1.25)+.10/(1.+r*.9))*smoothstep(9.,4.,r);return c*on;}
vec3 star(vec2 px,vec4 s){vec2 q=px-s.xy;float r=length(q)/s.z;if(s.w<=0.||r>9.)return vec3(0);float a=atan(q.y,q.x),k=0.;for(int i=0;i<3;i++){float b=float(i)*1.0472+uT*2.;vec2 z=vec2(cos(b),sin(b));float al=abs(dot(q,z)),ac=abs(dot(q,vec2(-z.y,z.x)));k+=smoothstep(.20,.05,ac/s.z)*smoothstep(1.15,.85,al/s.z);}float sp=0.;for(int i=0;i<9;i++){float f=float(i),ph=fract(uT*1.9+f*.37),an=f*2.4+floor(uT*1.9+f*.37)*1.7;vec2 p=vec2(cos(an),sin(an))*ph*s.z*4.6+vec2(0,ph*ph*s.z*2.6);sp+=exp(-dot(q-p,q-p)/(s.z*s.z*.020))*(1.-ph);}return (vec3(1.,.90,.68)*min(k,1.6)*5.+vec3(1.,.55,.18)*sp*6.+vec3(1.,.48,.14)*.9/(1.+r*r*1.6))*s.w;}
vec3 sum(vec2 p,vec2 px){vec3 A,L,R;if(px.y>uR.y&&uP2>0.){vec2 q=vec2(px.x/uR.x,1.-(px.y-uR.y)/uP2);A=texture(tU,q).rgb;L=texture(tV,q).rgb;R=texture(tW,q).rgb;}else{A=texture(tA,p).rgb;L=texture(tL,p).rgb;R=texture(tR,p).rgb;}const vec3 w=vec3(1.,.63,.34);return A*uAmb+(L*uLit.x+R*uLit.y)*w+(A*2.+L+R)*uFlash*vec3(1.,.66,.36);}
vec3 comp(vec2 px){vec2 p=vec2(px.x/uR.x,1.-px.y/uR.y);vec3 c=sum(p,px);float ly=uEye-uYl*uU,l1=uEye-uYl*uU*D/(D-1.5);
 if(px.y>ly&&px.y<l1){ // the ledge is a mirror lying down
  float s=(uEye-px.y)/uU;float z=D-D*uYl/s;float k=(px.y-ly);vec2 g=vec2(px.x+(ns(px*vec2(.05,.4))-.5)*1.5,ly-k*2.6-1.);vec3 r=vec3(0);for(int i=-1;i<2;i++){vec2 h=g+vec2(float(i)*2.,-abs(float(i))*k*.3);r+=sum(vec2(h.x/uR.x,1.-h.y/uR.y),h)+flame(h,uF0,uLit.x,1.)+flame(h,uF1,uLit.y,2.);}c+=r/3.*(.50*smoothstep(l1,l1-6.,px.y));}
 return c;}
vec3 lights(vec2 px){vec3 c=flame(px,uF0,uLit.x,1.)+flame(px,uF1,uLit.y,2.);if(uSpark.w>0.)c+=star(px,uSpark);return c;}
// while the camera is flying through the paper: the room, the sheet drawn again from near by, and what is behind the hole
vec3 fly(vec2 p,vec2 px){vec3 through=textureLod(tI,p,0.).rgb;if(uZz>=uZm)return through;vec2 q=uZc.xy+(px-uZc.zw)/uZz;vec4 a=texture(tX,p);vec3 c;if(a.a<0.)c=comp(q);else{const vec3 w=vec3(1.,.63,.34);c=a.rgb*uAmb+(texture(tY,p).rgb*uLit.x+texture(tZ,p).rgb*uLit.y)*w;c+=through*a.a*smoothstep(1.3,6.,uZz);}return c+lights(q)*smoothstep(9.,3.,uZz);}`;
export const GLOW = `${HEAD}${SUM}
out vec4 o;void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR+vec2(0,uPan);o=vec4(min(uZz>1.?fly(uv,px):comp(px)+lights(px),vec3(24.)),1.);}`;
export const LOOK = `${HEAD}${SUM}
uniform sampler2D tG;uniform float uStill;out vec4 o;
vec3 film(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;if(uFlash>.01||uHurt>.01)px+=vec2(sin(uT*71.),cos(uT*63.))*uHurt*5.;px.y+=uPan;vec3 c=uZz>1.?fly(uv,px):comp(px);
 // dust in the candle light
 if(uStill<.5&&uZz<=1.){for(int k=0;k<2;k++){float s=k==0?120.:74.;vec2 g=px+vec2(uT*(4.+float(k)*3.)+uWind.x*30.,uT*(-6.+float(k)*9.)+14.*sin(uT*.23+px.x*.01));vec2 id=floor(g/s),f=(fract(g/s)-.5)*s;float h=h21(id+float(k)*17.);if(h>.60){vec2 o2=(vec2(h21(id+3.),h21(id+7.))-.5)*s*.7;float r=length(f-o2),tw=.5+.5*sin(uT*(.6+h)+h*40.);float n0=exp(-dot(px-uF0.xy,px-uF0.xy)/70000.)*uLit.x,n1=exp(-dot(px-uF1.xy,px-uF1.xy)/70000.)*uLit.y;c+=vec3(1.,.62,.28)*(n0+n1)*tw*smoothstep(1.5+float(k),.2,r)*.8;}}}
 vec2 p=vec2(px.x/uR.x,1.-(px.y-uPan)/uR.y);vec3 g=textureLod(tG,p,1.5).rgb*.30+textureLod(tG,p,3.).rgb*.30+textureLod(tG,p,4.5).rgb*.24+textureLod(tG,p,6.).rgb*.16;c=c*.90+g*.20+max(g-.55,0.)*.16;if(uZz<=1.)c+=lights(px);
 // smoke, when something has gone off among the strings
 if(uZz<=1.&&uBoom>0.&&uBoom<7.){vec2 q=(px-uBo.xy)/uBo.z;q.y+=uBoom*.32;float s=.7+uBoom*.75,d=length(q)/s;float n=fb(q*3.1/s+vec2(0.,uBoom*.6))+.5*fb(q*7./s-uBoom*.3);float a=smoothstep(1.15,.25,d+(.55-n)*1.1)*exp(-uBoom*.55)*min(1.,uBoom*9.);vec3 sm=vec3(.30,.25,.21)*(.35+.9*n)*(.4+uLit.x*.5+uLit.y*.3)+vec3(1.,.35,.06)*5.*exp(-uBoom*5.)*n;c=mix(c,sm,a*.92);}
 vec2 v=uv-.5;c*=1.-dot(v,v)*.62;c=film(c);c=pow(c,vec3(.88))*1.;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.06);c+=(h21(px*uDpr+fract(uT)*(1.-uStill)*91.)-.5)*.022;o=vec4(c,1.);}`;
