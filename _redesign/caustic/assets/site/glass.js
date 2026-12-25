// The shaders. HEAD: noise and the room. trace(): follows a ray through real media (air, glass, water, spirits, ice), refracting at each skin.
// The same trace is used by the eye (what you see in a glass) and by the lamp (where its photons come down on the table).
export const VERT = `#version 300 es
in vec2 p;out vec2 uv;uniform vec4 uBox;void main(){uv=p*.5+.5;gl_Position=vec4(mix(uBox.xy,uBox.zw,uv)*2.-1.,0.,1.);}`;
const NOISE = `uniform sampler2D tN;
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 a=ivec2(i)&63,b=(a+1)&63;return mix(mix(texelFetch(tN,a,0).r,texelFetch(tN,ivec2(b.x,a.y),0).r,f.x),mix(texelFetch(tN,ivec2(a.x,b.y),0).r,texelFetch(tN,b,0).r,f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.62,1.18,-1.18,1.62)*p+7.3;a*=.5;}return s/.9375;}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float sat(float x){return clamp(x,0.,1.);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;in vec2 uv;${NOISE}
`;
// SE, CE: how high the eye stands over the table. LL: the way the lamplight travels
const VIEW = `const float SE=.76,CE=.65;const vec3 LL=normalize(vec3(.16,1.,-.80));`;

const SHAPES = `uniform int uKind;uniform float uSpin,uWide,uCrack;uniform sampler2D tF;
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float rb(vec3 p,vec3 b,float r){vec3 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.)-r;}float rb2(vec2 p,vec2 b,float r){vec2 a=abs(p)-b+r;return length(max(a,0.))+min(max(a.x,a.y),0.)-r;}
float ell(vec2 p,vec2 r){float k=length(p/r),m=length(p/(r*r));return k*(k-1.)/max(m,1e-4);}
// media: 0 air, 1 glass, 2 liquid, 3 ice, 4 brass, 5 wood
#if KIND==0
vec2 q(vec3 p){float e=.016*sin(p.x*3.1+1.)+.010*sin(p.x*7.3+p.z*2.)+.012*sin(p.z*5.+p.x*1.7);float d=rb(p-vec3(0,0,.5+e*.8),vec3(uWide+e*.9,.150+e*.7,.5),.085)*.94;return vec2(abs(d),d<0.?1.:0.);}
#elif KIND==1
float ice(vec3 p){p-=vec3(.06+.02*sin(uSpin),-.03,.545+.015*sin(uSpin*1.7));p.xy=ro(uSpin)*p.xy;p.xz=ro(.42+.1*sin(uSpin*.7))*p.xz;p.yz=ro(.3)*p.yz;return rb(p,vec3(.155,.15,.15),.045)+.006*sin(p.x*21.)*sin(p.y*17.+1.);}
vec2 q(vec3 p){float rd=length(p.xy),z=p.z,R=.40+.045*z-.011*(.5+.5*cos(atan(p.y,p.x)*14.))*smoothstep(.46,.36,z),o=rb2(vec2(rd,z-.53),vec2(R,.53),.028),c=rb2(vec2(rd,z-1.18),vec2(R-.050,1.),.085);if(o>0.||c<0.&&z>1.06)return vec2(max(o,-c),0);if(c>0.)return vec2(min(-o,c),1);float d=-c,b=ice(p);if(b<0.)return vec2(min(d,-b),3);if(z<.60)return vec2(min(min(d,.60-z),b),2);return vec2(min(min(d,z-.60),b),0);}
#elif KIND==2
vec2 q(vec3 p){float rd=length(p.xy),z=p.z;float foot=rb2(vec2(rd,z-.012),vec2(.30,.012),.011),st=max(rd-(.024+.05*exp(-z*16.)+.03*exp(-(.60-z)*13.)),max(z-.62,-z)),o=ell(vec2(rd,z-.93),vec2(.325,.40)),c=ell(vec2(rd,z-.935),vec2(.311,.375));o=max(o,z-1.22);float g=min(foot,st);bool in_=c<0.&&z<1.24;if(o>0.&&g>0.)return vec2(min(g,max(o,-c)),0);if(!in_)return vec2(g<0.?(o<0.?min(max(-g,-o),max(c,.002)):-g):min(-o,c),1);float d=-c;if(z<.93)return vec2(min(d,.93-z),2);return vec2(min(d,z-.93),0);}
#elif KIND==3
vec2 q(vec3 p){p.xy=ro(uSpin)*p.xy;float a=atan(p.y,p.x),r=length(p.xy);const float w=.785398;float b=mod(a+w*.5,w)-w*.5,c=mod(a,w)-w*.5;float x=r*cos(b),y=r*cos(c),z=p.z-.30;
 float d=max(z-.34,-z-.30);d=max(d,x*.62+z*.785-.445);d=max(d,y*.80+z*.60-.505);d=max(d,y*.40+z*.917-.418);d=max(d,x*.985-.50);d=max(d,x*.76-z*.65-.44);d=max(d,y*.90-z*.44-.485);return vec2(abs(d),d<0.?1.:0.);}
#else
vec2 q(vec3 p){vec3 l=p-vec3(0,0,.13);float r=length(l.xy),d=max(length(l-vec3(0,0,-1.71))-1.80,length(l-vec3(0,0,1.71))-1.80);float t=length(vec2(r-.555,l.z))-.045;t=min(t,rb2(vec2(r-.555,l.z),vec2(.022,.075),.02));vec2 u=normalize(vec2(.66,.75));float s=dot(p.xy,u),n=dot(p.xy,vec2(-u.y,u.x));float f=max(length(vec2(n,l.z))-.045-.012*cos((s-.7)*60.)*step(.62,s),abs(s-.70)-.12);float k=length(vec3(max(abs(s-1.22)-.38,0.),n,l.z))-.072-.018*cos((s-1.22)*3.4);t=min(t,f);
 if(d<0.)return vec2(min(-d,abs(t)),1);if(t<0.)return vec2(-t,4);if(k<0.)return vec2(-k,5);return vec2(min(d,min(t,k)),0);}
#endif
vec3 nor(vec3 p){vec2 e=vec2(.0016,-.0016);return normalize(e.xyy*q(p+e.xyy).x+e.yyx*q(p+e.yyx).x+e.yxy*q(p+e.yxy).x+e.xxx*q(p+e.xxx).x);}
float ior(float m,float l){return m<.5?1.:m<1.5?(KIND==3?1.68+.045*l:1.50+.012*l):m<2.5?1.345+.004*l:1.31;}
vec3 soak(float m){return m<.5?vec3(0):m<1.5?(KIND==0?vec3(.62,.20,.30):vec3(.10,.06,.08)):m<2.5?(KIND==1?vec3(.18,1.35,5.2):vec3(1.7,9.,8.)):vec3(.10,.05,.03);}
float hash3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
vec3 crackN(vec3 n,vec3 p){if(uCrack<.01)return n;vec3 c=floor(p*5.+.6*sin(p.yzx*7.));return normalize(n+uCrack*.55*(vec3(hash3(c),hash3(c+7.),hash3(c+19.))-.5));}`;

// what the glasses mirror: a dark room, a warm lamp behind them, one tall window
const ROOM = `vec3 room(vec3 d){vec3 l=-LL;float a=dot(d,l);vec3 c=mix(vec3(.022,.013,.009),vec3(.060,.034,.020),sat(d.z*.6+.4));c+=vec3(1.,.60,.26)*(26.*smoothstep(.985,.993,a)+1.5*pow(sat(a),28.)+.22*pow(sat(a),5.));vec2 w=vec2(d.x/max(.05,-d.y),d.z/max(.05,-d.y));
 float e=step(d.y,-.05);c+=e*vec3(.62,.74,1.)*.55*smoothstep(.03,.0,abs(w.x+1.05)-.24)*smoothstep(.03,.0,abs(w.y-.95)-.62)*step(.02,abs(w.x+1.05))*step(.025,abs(fract(w.y*1.4)-.5)*.7);
 c+=vec3(1.,.72,.46)*.30*smoothstep(.10,.0,abs(d.x-.78))*smoothstep(-.1,.5,d.z)*smoothstep(1.,.6,d.z);return c;}`;

// one ray through everything. thr: what is left of it, add: light picked up on the way. Returns where it is when it is done
const TRACE = `bool stuck;bool touched;bool fin;vec3 thr,add;vec2 wayN;
vec3 brass(vec3 p,vec3 n,vec3 rd,float m){vec3 r=reflect(rd,n);if(m>4.5){float g=fb(vec2(dot(p.xy,vec2(.66,.75))*9.,dot(p.xy,vec2(-.75,.66))*70.));return mix(vec3(.02,.008,.004),vec3(.10,.035,.014),g)*(.25+1.2*sat(dot(n,-LL)))+room(r)*(.03+.3*pow(1.-sat(-dot(rd,n)),5.));}return vec3(.95,.66,.27)*(room(r)*.9+.35*sat(dot(n,-LL))+.04);}
vec3 trace(vec3 p,inout vec3 rd,float lam,float far){thr=vec3(1);add=vec3(0);stuck=false;touched=false;fin=false;vec2 a=q(p);float m=a.y;int ev=0;float gone=0.;
 for(int i=0;i<STEPS;i++){float s=max(a.x*.93,.0016);p+=rd*s;gone+=s;thr*=exp(-soak(m)*s);if(p.z<0.&&m<.5||gone>far){fin=true;break;}a=q(p);
  if(a.y!=m){float u=-s,v=0.;for(int k=0;k<5;k++){float c=(u+v)*.5;if(q(p+rd*c).y==m)u=c;else v=c;}vec3 x=p+rd*u;vec3 n=nor(x-rd*.0045);if(dot(n,rd)>0.)n=-n;if(!touched)wayN=vec2(x.z,-dot(n,rd));touched=true;float m2=a.y;
   if(m2>3.5){add+=thr*brass(x,n,rd,m2);thr=vec3(0);stuck=true;p=x;break;}
   if(KIND==0&&abs(n.y)>.8){vec2 t=vec2(x.x/uWide*.5+.5,x.z);vec2 g=vec2(texture(tF,t+vec2(.004,0)).r-texture(tF,t-vec2(.004,0)).r,texture(tF,t-vec2(0,.008)).r-texture(tF,t+vec2(0,.008)).r);n=normalize(n+vec3(g.x,0,g.y)*uWave);}
   n=crackN(n,x);float e=ior(m,lam)/ior(m2,lam);float c0=sat(-dot(n,rd)),r0=(1.-e)/(1.+e);r0*=r0;vec3 t=refract(rd,n,e);bool tir=dot(t,t)<.5;float F=tir?1.:r0+(1.-r0)*pow(1.-(e>1.?sqrt(max(0.,1.-e*e*(1.-c0*c0))):c0),5.);
   if(!tir&&ev<3)add+=thr*F*(m<.5||m2<.5?1.:.4)*room(reflect(rd,n));
   if(tir){rd=reflect(rd,n);p=x-rd*0.+n*.005;}else{thr*=1.-F;rd=t;p=x-n*.005;m=m2;}a=q(p);if(a.y!=m)a=vec2(.004,m);if(++ev>10){thr*=.0;break;}}
 }return p;}`;

export const OBJ = (k) => `#version 300 es
precision highp float;precision highp int;
#define KIND ${k}
#define STEPS 300
in vec2 uv;uniform vec4 uPart;uniform float uMode,uWave;${NOISE}${VIEW}${SHAPES}${ROOM}${TRACE}
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
void main(){vec2 s=mix(uPart.xy,uPart.zw,vec2(uv.x,1.-uv.y));
 if(uMode>.5){ // the shadow: does the lamp see this bit of table?
  vec3 p=vec3(s.x,s.y/SE,.002),l=-LL;float d=1.,t=.01;for(int i=0;i<70;i++){vec2 a=q(p+l*t);if(a.y>.5){d=0.;break;}d=min(d,14.*a.x/t);t+=clamp(a.x,.006,.2);if(t>3.6)break;}o0=vec4(0,0,0,sat(d));o1=o2=vec4(0);return;}
 vec3 v=vec3(0,CE,SE),rd=-v,p=vec3(s.x,s.y/SE,0);float top=1.4/SE;p+=v*top;vec3 e=trace(p,rd,0.,8.);if(!touched){o0=o1=o2=vec4(0);return;}
 if(stuck){o0=vec4(0,0,0,1);o1=vec4(0,0,0,1);o2=vec4(add,1);return;}
 if(rd.z<-.02){vec3 h=e+rd*(-e.z/rd.z);vec2 t=vec2(h.x,h.y*SE);o0=vec4(clamp(t-s,-3.,3.),0,1);o1=vec4(thr,1);o2=vec4(min(add,vec3(30.)),1);}
 else{o0=vec4(0,0,0,1);o1=vec4(0,0,0,1);o2=vec4(min(add+thr*room(rd),vec3(30.)),1);}
}`;

// the lamp's photons through a glass: a sheet of them, GRID across, each followed down to the table
export const PHOTON = (k) => `#version 300 es
precision highp float;precision highp int;
#define KIND ${k}
#define STEPS 420
uniform ivec2 uGrid;uniform vec4 uPart,uBeam;uniform float uWave;uniform float uLam[5];uniform vec3 uCol[5];${NOISE}${VIEW}${SHAPES}${ROOM}${TRACE}
out vec2 src;out vec4 col;flat out vec2 first;out vec2 here;
void main(){int i=gl_VertexID%uGrid.x,j=gl_VertexID/uGrid.x;vec2 g=vec2(i,j)/vec2(uGrid-1);vec3 r=normalize(cross(LL,vec3(0,0,1))),u=cross(r,LL);vec2 b=mix(uBeam.xy,uBeam.zw,g);vec3 p=vec3(0,0,.5)+r*b.x+u*b.y-LL*2.,rd=LL;
 vec3 e=trace(p,rd,uLam[gl_InstanceID],7.);vec2 t=vec2(9.);float ok=0.;if(touched&&fin&&!stuck&&rd.z<-.05&&wayN.y>.16&&(KIND!=1||wayN.x<.94)&&(KIND!=2||wayN.x<1.12)){vec3 h=e.z>0.?e+rd*(-e.z/rd.z):e;t=vec2(h.x,h.y*SE);ok=1.;if(KIND==1)thr*=smoothstep(1.05,.60,h.y);}
 src=b;col=vec4(uCol[gl_InstanceID]*thr,ok);vec2 z=(t-uPart.xy)/(uPart.zw-uPart.xy);first=here=t;gl_Position=vec4(z.x*2.-1.,1.-z.y*2.,0.,1.);}`;
export const PHOTONF = `#version 300 es
precision highp float;in vec2 src;in vec4 col;flat in vec2 first;in vec2 here;uniform vec2 uPx;uniform float uFar;out vec4 o;void main(){if(col.a<.995||distance(first,here)>uFar)discard;vec2 a=dFdx(src),b=dFdy(src);float i=abs(a.x*b.y-a.y*b.x)/(uPx.x*uPx.y)/.625*.76;o=vec4(col.rgb*min(i,26.),0.);}`;

// where every photon of the words lands: from word A to word B, with whatever the visitor and the water do to it on the way
export const LAND = `${HEAD}
uniform sampler2D tA,tB,cA,cB,tW;uniform vec4 uA,uB,uG;uniform vec2 uH,uH0;uniform vec2 uM;uniform float uS,uT,uK,uCrack,uCalm,uRise,uWavy,uNet;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
vec2 gr(sampler2D t,ivec2 i,float w){ivec2 m=ivec2(255,127);vec2 a=texelFetch(t,min(i+ivec2(1,0),m),0).rg-texelFetch(t,max(i-ivec2(1,0),ivec2(0)),0).rg,b=texelFetch(t,min(i+ivec2(0,1),m),0).rg-texelFetch(t,max(i-ivec2(0,1),ivec2(0)),0).rg;float k=clamp(uM.x+uM.y*sin(float(i.x)*.031+uT*.83)*sin(float(i.y)*.043-uT*.61+float(i.x)*.012),0.,1.05);return vec2(mix(a.r,a.g,k),mix(b.r,b.g,k))*.5/vec2(w/256.,1./128.);}
vec2 roll(vec2 p,float t){vec2 s=vec2(0);float k=1.;for(int i=0;i<6;i++){float a=float(i)*2.399+.4;vec2 d=vec2(cos(a),sin(a));float f=dot(d,p)*k+t*(.7+.23*float(i))+1.7*sin(dot(vec2(-d.y,d.x),p)*k*.6+t*.31+float(i));s+=d*cos(f)/k;k*=1.33;}return s;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec2 u=gl_FragCoord.xy/vec2(256.,128.);
 if(uNet>0.){vec2 b=uA.xy+u*uA.zw,q=(b+vec2(0,uH0.y))/uH.x;vec2 e=texture(tW,u).yz;o0=vec4(b+roll(q*4.4,uT*.9)*uNet-e*uWavy,b);o1=vec4(1.,.97,.86,1.);return;}
 vec2 da=gr(tA,i,uA.z/uA.w)*uA.w,db=gr(tB,i,uB.z/uB.w)*uB.w,ba=uA.xy+u*uA.zw,bb=uB.xy+u*uB.zw;float n=ns(u*vec2(9.,6.)+3.)*.6+ns(u*vec2(26.,17.))*.4,s=smoothstep(0.,1.,sat(uS*1.7-.7*n));
 vec2 pa=ba+da*uK,pb=bb+db*uK,b=mix(ba,bb,s),p=mix(pa,pb,s);float fly=sin(3.14159*s);vec2 q=u*vec2(uB.z/uB.w,1.);
 p+=roll(q*2.6,uT*.8)*uH.y*.30*max(fly,uRise)+vec2(sin(q.y*5.+uT),cos(q.x*3.-uT*.7))*uH.y*.05*fly;p+=roll(q*8.5+3.,uT*1.15)*uCalm;
 vec4 w=texture(tW,u);p-=w.yz*uWavy;
 if(uCrack>.001){vec2 g=q*vec2(3.4,3.);vec2 c=floor(g);float d=9.;vec2 id=c;vec2 ctr=g;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=c+vec2(x,y);vec2 o=k+.1+.8*vec2(h1(k+.3),h1(k+7.7));float e=length(o-g);if(e<d){d=e;id=k;ctr=o;}}vec2 r=vec2(h1(id+2.1),h1(id+5.4))-.5;float a=(h1(id+9.)-.5)*.55*uCrack;vec2 z=(g-ctr)/vec2(3.4,3.)*uB.w;p+=r*uCrack*uH.y*.075+(mat2(cos(a),sin(a),-sin(a),cos(a))*z-z);}
 if(uG.w>0.){vec2 d=uG.xy-p;float k=exp(-dot(d,d)/(uG.z*uG.z));p+=d*uG.w*k;}
 vec2 ta=(pa-uA.xy)/uA.zw,tb=(pb-uB.xy)/uB.zw;vec3 a=texture(cA,ta).rgb,c=texture(cB,tb).rgb;a*=a;c*=c;vec2 e=smoothstep(vec2(0.),vec2(.09,.13),u)*smoothstep(vec2(0.),vec2(.09,.13),1.-u);o0=vec4(p,b);o1=vec4(mix(a,c,s),e.x*e.y);}`;
export const MESH = `#version 300 es
precision highp float;precision highp int;uniform sampler2D tP,tC;uniform vec2 uR;uniform float uCell,uDis,uGain,uMost;out vec3 col;
vec2 at(int x,int y,float d){vec4 a=texelFetch(tP,clamp(ivec2(x,y),ivec2(0),ivec2(255,127)),0);return a.zw+(a.xy-a.zw)*d;}
void main(){int i=gl_VertexID%256,j=gl_VertexID/256,l=gl_InstanceID;float d=1.+uDis*float(l-1);vec2 p=at(i,j,d),a=at(i+1,j,d)-at(i-1,j,d),b=at(i,j+1,d)-at(i,j-1,d);float k=(i==0||i==255?1.:.5)*(j==0||j==127?1.:.5);float A=abs(a.x*b.y-a.y*b.x)*k;vec4 c=texelFetch(tC,ivec2(i,j),0);
 col=c.rgb*c.a*uGain*uCell/max(A,uCell/uMost)*(l==0?vec3(1,0,0):l==1?vec3(0,1,0):vec3(0,0,1));gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);}`;
export const MESHF = `#version 300 es
precision highp float;in vec3 col;out vec4 o;void main(){o=vec4(min(col,vec3(60.)),1.);}`;
// the soft skin of the glass: height and speed, pushed by a finger. y and z carry its slope
export const WAVE = `${HEAD}uniform sampler2D tW;uniform vec4 uPush;uniform float uAsp,uStir;out vec4 o;void main(){vec2 e=1./vec2(128.,64.);vec4 c=texture(tW,uv);float a=texture(tW,uv+vec2(e.x,0)).x,b=texture(tW,uv-vec2(e.x,0)).x,d=texture(tW,uv+vec2(0,e.y)).x,f=texture(tW,uv-vec2(0,e.y)).x;float v=c.w+((a+b+d+f)*.25-c.x)*.55;v*=.984;v-=c.x*.012;vec2 q=(uv-uPush.xy)*vec2(uAsp,1.);v+=uPush.z*exp(-dot(q,q)/(uPush.w*uPush.w));float h=c.x+v;h*=.997;o=vec4(h,(a-b)*.5,(d-f)*.5,v);}`;
export const BURN = `${HEAD}uniform float uHeat;out vec4 o;void main(){float r=length(uv-.5)*2.;float n=fb(uv*9.+uHeat*50.);o=vec4(vec3(uHeat*smoothstep(1.,.15,r+(n-.5)*.55)),1.);}`;
export const SMALL = `${HEAD}uniform sampler2D tI;out vec4 o;void main(){vec2 e=.5/vec2(textureSize(tI,0))*3.;o=max(vec4(0),(texture(tI,uv+e)+texture(tI,uv-e)+texture(tI,uv+vec2(e.x,-e.y))+texture(tI,uv+vec2(-e.x,e.y)))*.25);}`;

// everything that lies flat, and the light on it
export const TABLE = `${HEAD}${VIEW}
uniform vec2 uR;uniform float uY,uT,uU,uDay,uPool,uFlash;uniform sampler2D tL,tM,tBu,tO0,tO1,tW;uniform vec4 uO0,uO1,uP0,uP1,uHot;uniform vec2 uK;uniform vec4 uTx[14],uW0,uW1;uniform float uWs;uniform float uEd[6];uniform float uPage;out vec4 o;
vec2 vor(vec2 p){vec2 g=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 k=vec2(x,y);vec2 o=k+vec2(h1(g+k),h1(g+k+3.7));float d=length(o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
vec3 al;float hi,sheen,rough;vec3 metal;
float edge(int i,float x){return uEd[i]+(i==4?5.*sin(x/uU*2.3)+3.*sin(x/uU*6.1):0.);}
void mat(int m,vec2 p){metal=vec3(0);sheen=.05;rough=.4; // p in units of about a hundred pixels
 if(m==0){vec2 q=vec2(p.x*.55,p.y*5.5);float bend=fb(vec2(p.x*.35,p.y*.8))*2.2;float g=fb(vec2(q.x*1.2,q.y+bend*5.)),r=.5+.5*sin((p.y*3.1+bend*4.6+.35*g)*6.283*.55),f=ns(vec2(p.x*1.1,p.y*120.))*.6+ns(vec2(p.x*2.3,p.y*47.))*.4;al=mix(vec3(.050,.019,.008),vec3(.170,.072,.028),.62*g+.38*r)*(.80+.34*f);float seam=abs(fract(p.y/2.9+.42)-.5);float s=smoothstep(.0045,.0,.5-seam);al*=1.-.85*s;float pore=smoothstep(.62,.86,ns(vec2(p.x*1.7+ns(vec2(p.x*2.,p.y*9.)),p.y*88.)))*.55;al*=1.-pore*.5;hi=.10*g+.05*f-.12*pore-s*.6;sheen=.045;rough=.26;}
 else if(m==1){vec2 c=p*vec2(1.,1.);float w=fb(c*.9),s=0.;for(int i=0;i<4;i++){float a=float(i)*.83+.2;vec2 d=vec2(cos(a),sin(a));s+=smoothstep(.80,.98,ns(vec2(dot(c,d)*.8+float(i)*9.,dot(c,vec2(-d.y,d.x))*95.)))*(.4+.6*ns(c*.7+float(i)*5.));}float ring=length(c-vec2(3.3,3.4))-1.05+.05*w;float st=smoothstep(.05,.0,abs(ring))*smoothstep(.35,.7,fb(c*2.+8.));al=vec3(.056,.062,.070)*(.55+.75*w)*(1.-.25*st)+.05*s;hi=.05*w+.10*s;sheen=.16+.1*s;rough=.34;metal=vec3(.8,.78,.74);}
 else if(m==2){vec2 g=p*4.2,c=floor(g),f=abs(fract(g)-.5);float r=h1(c),t=smoothstep(.475,.435,max(f.x,f.y));vec3 a=mix(vec3(.010,.135,.215),vec3(.020,.260,.330),r);a=mix(a,vec3(.03,.34,.38),step(.86,r));a=mix(a,vec3(.006,.070,.150),step(r,.10));a*=.85+.3*fb(g*1.3);al=mix(vec3(.19,.30,.32),a,t);hi=.35*t+.05*r;sheen=.05;rough=.2;}
 else if(m==3){float w=fb(p*.55+3.),d=fb(p*.9+vec2(w*2.6,0.));al=mix(vec3(.045,.006,.030),vec3(.155,.020,.085),smoothstep(.25,.8,d))*(.82+.36*ns(p*46.));hi=1.9*d+.02*ns(p*46.);sheen=.012;rough=.9;}
 else{float a=ns(vec2(p.x*2.6,p.y*52.)),b=ns(vec2(p.x*52.,p.y*2.6)),n=ns(p*vec2(9.,60.)),th=.5*a+.5*b;float fo=fb(p*vec2(.42,.62)+11.);al=vec3(.270,.208,.150)*(.52+.42*a+.42*b)*(.88+.24*n)*(.80+.4*fo);al=mix(al,vec3(.22,.05,.045),smoothstep(.03,.0,abs(abs(p.x-uR.x/uU*.5)-uR.x/uU*.5+.55)-.05)*.8);hi=.10*th+2.4*fo;sheen=.012;rough=.8;}
}
vec3 shine(sampler2D t,vec4 b,vec2 px){vec2 z=(px-b.xy)/(b.zw-b.xy);if(z.x<0.||z.y<0.||z.x>1.||z.y>1.)return vec3(0);vec4 c=texture(t,vec2(z.x,1.-z.y));vec2 e=smoothstep(0.,.08,z)*smoothstep(1.,.90,z);return c.rgb*e.x*e.y;}
float shade(sampler2D t,vec4 b,vec2 px){vec2 z=(px-b.xy)/(b.zw-b.xy);if(z.x<0.||z.y<0.||z.x>1.||z.y>1.)return 1.;return texture(t,vec2(z.x,1.-z.y)).a;}
void main(){vec2 px=vec2(uv.x,1.-uv.y)*uR;float Y=px.y+uY;int m=0;float top=-1e4,low=1e5;for(int i=1;i<5;i++){float e=edge(i,px.x);if(Y>e){m=i;top=e;}else{low=e;break;}}
 vec2 p=vec2(px.x,Y)/uU,off=vec2(0);vec3 water=vec3(0);vec2 sl=vec2(0);
 if(m==2){vec2 q=p*1.15;float t=uT*.75;for(int i=0;i<5;i++){float a=float(i)*2.4+.7;vec2 d=vec2(cos(a),sin(a));float k=1.6+float(i)*1.15;sl+=d*cos(dot(d,q)*k*2.+t*(1.+.3*float(i))+1.5*sin(q.y*1.1+float(i)+t*.4))*.5/sqrt(k);}off=sl*.10;p+=off;}
 mat(m,p);vec3 A=al;float H=hi,G=sheen,Ro=rough;vec3 Me=metal;vec2 e=vec2(m==4?.018:.012,0);mat(m,p+e.xy);float hx=hi;mat(m,p+e.yx);float hy=hi;float bump=m==0?.9:m==1?.35:m==2?.45:m==3?.10:.085;vec3 N=normalize(vec3((H-hx)/e.x*bump*.10,(H-hy)/e.x*bump*.10,1.));
 vec3 l=normalize(-LL*vec3(1,1,1));float nl=sat(dot(N,l))/l.z;
 // direct light: the lamp behind each glass, less the shadow of the glass, plus what the glass did with it
 vec3 E=vec3(0),C=vec3(0);vec2 a0=(px-uP0.xy)/uP0.z,a1=(px-uP1.xy)/uP1.z;a0.y=a0.y*.72-.10;a1.y=a1.y*.72-.10;vec3 lam=vec3(1.,.70,.40);
 if(uP0.w>0.){float k=exp(-dot(a0,a0)*1.25)*uP0.w;E+=lam*k*shade(tO0,uO0,px);C+=shine(tO0,uO0,px)*uK.x;}if(uP1.w>0.){float k=exp(-dot(a1,a1)*1.25)*uP1.w;E+=lam*k*shade(tO1,uO1,px);C+=shine(tO1,uO1,px)*uK.y;}
 vec3 W=texture(tL,uv+vec2(N.x,-N.y)*.0008).rgb;vec3 near=textureLod(tM,uv,2.2).rgb*.55+textureLod(tM,uv,3.8).rgb*.75;
 if(m==2){E+=vec3(1.,.93,.78)*.05*uPool;}
 // the glass that writes takes its light from the place it writes on
 {vec2 a=(px-uW0.xy)/uW0.zw-.5,b=(px-uW1.xy)/uW1.zw-.5;float k=mix(exp(-pow(dot(a,a)*4.6,2.2)),exp(-pow(dot(b,b)*4.6,2.2)),uWs);E*=1.-.86*k;}
 // words stay readable: the light is held back a little where there is print
 float hush=0.;for(int i=0;i<14;i++){vec4 t=uTx[i];if(t.z<=t.x)continue;vec2 d=max(max(t.xy-px,px-t.zw),0.);hush=max(hush,exp(-dot(d,d)/(uU*uU*.30)));}
 float soft=mix(1.,.10,hush);W*=soft;C*=mix(1.,.16,hush);E*=mix(1.,.55,hush);
 float ed=1.;if(m>0){float d=Y-top;ed=mix(1.,smoothstep(-2.,uU*.36,d),.88);if(m==2){float cop=smoothstep(uU*.20,uU*.19,d);if(cop>0.){float jn=smoothstep(.012,.0,abs(fract(p.x/1.9)-.5)-.488);A=mix(A,vec3(.34,.27,.20)*(.6+.6*fb(p*3.))*(1.-.7*jn),cop);ed=mix(ed,.35+.65*smoothstep(0.,uU*.05,d),cop);N=mix(N,vec3(0,0,1),cop);}}}
 float lip=smoothstep(3.5,0.,low-Y);
 vec3 amb=mix(vec3(.030,.021,.016),vec3(.020,.026,.040),.35)*uDay*(m==2?1.35:1.)*(.72+.5*sat(1.-length((uv-.5)*vec2(1.1,1.2))));float ao=mix(1.,.45,hush*0.);
 vec3 Li=(E*.40+C*.42+W)*nl*ed;if(m==1)Li-=E*.16*nl*ed;vec3 col=A*(Li+near*.10*soft+amb*2.2*ed+uFlash*vec3(1.,.55,.25));
 // gloss: each fibre and scratch throws a little of it back uncoloured
 vec3 h=normalize(l+vec3(0,CE,SE));float sp=pow(sat(dot(N,h)),mix(160.,7.,Ro));col+=(E*.6+C*.35+W*.9)*ed*mix(vec3(1),max(Me,.0)+step(Me.x,.01),1.)*G*(sp*3.2+.55);col+=near*G*.35*soft;
 if(m==2){float d=Y-top;float w=smoothstep(uU*.19,uU*.24,d);vec3 n=normalize(vec3(sl*.35,1.));vec3 r=reflect(vec3(0,-CE,-SE),n);float g=pow(sat(dot(r,l)),5200.);col+=w*(g*vec3(1.,.9,.72)*.30*soft+vec3(.05,.08,.11)*pow(1.-sat(dot(n,vec3(0,CE,SE))),3.)*uDay);}
 col+=lip*A*(E+W+.10)*.8;
 float b=texture(tBu,vec2(uv.x,Y/uPage)).r;col=mix(col,col*vec3(.10,.07,.06),sat(b*1.5)*(m==2?0.:1.));
 if(uHot.w>0.){vec2 d=px-uHot.xy;float r=dot(d,d)/(uHot.z*uHot.z);col+=uHot.w*(vec3(8.,5.2,2.6)*exp(-r*5.)+vec3(1.6,.42,.06)*exp(-r*.9)*(m==2?.2:1.));}
 o=vec4(col,1.);}`;

// a glass, standing: the table seen through it, bent, plus the room it mirrors
export const STAND = `${HEAD}uniform sampler2D tI,t0,t1,t2;uniform vec4 uPart,uAt;uniform vec2 uR;uniform float uLamp,uDay;out vec4 o;void main(){vec4 a=texture(t0,uv),b=texture(t1,uv),c=texture(t2,uv);if(b.a<.004)discard;float k=1./b.a;vec2 s=mix(uPart.xy,uPart.zw,vec2(uv.x,1.-uv.y));vec2 px=uAt.xy+(s+a.xy*k)*uAt.z;vec2 q=vec2(px.x/uR.x,1.-px.y/uR.y);vec2 e=smoothstep(vec2(-.10),vec2(.02),q)*smoothstep(vec2(1.10),vec2(.98),q);
 vec3 t=min(textureLod(tI,clamp(q,.002,.998),0.).rgb,vec3(6.))*e.x*e.y+vec3(.012,.008,.006)*(1.-e.x*e.y);o=vec4(t*b.rgb+c.rgb*uLamp,b.a);}`;
export const GLOW = `${HEAD}uniform sampler2D tI;out vec4 o;void main(){vec2 e=1./vec2(textureSize(tI,0));vec3 s=vec3(0);float w=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 c=min(texture(tI,uv+vec2(x,y)*e*2.).rgb,vec3(14.));float k=1./(1.+.25*max(c.r,max(c.g,c.b)));s+=c*k;w+=k;}o=vec4(s/w,1.);}`;
export const LOOK = `${HEAD}uniform sampler2D tI,tG;uniform vec2 uR;uniform float uT,uStill,uHurt;uniform vec4 uSmoke;out vec4 o;
void main(){vec2 u=uv+vec2(sin(uT*67.),cos(uT*59.))*uHurt*.004;vec3 c=texture(tI,u).rgb;vec3 g=textureLod(tG,u,1.).rgb*.30+textureLod(tG,u,2.3).rgb*.34+textureLod(tG,u,3.6).rgb*.22+textureLod(tG,u,5.).rgb*.14;c+=max(vec3(0),g-.03)*.26;
 if(uSmoke.w>0.){vec2 p=vec2(uv.x,1.-uv.y)*uR-uSmoke.xy;float h=-p.y/uSmoke.z;if(h>0.&&h<3.2){float x=p.x/uSmoke.z+(fb(vec2(h*1.6-uT*.9,uT*.2))-.5)*h*.9;float w=.05+.13*h;float s=exp(-x*x/(w*w))*smoothstep(3.2,.6,h)*smoothstep(0.,.12,h)*(.3+.9*fb(vec2(x*5.,h*3.-uT*1.6)));c=mix(c,vec3(.17,.14,.12)+g*.6,s*uSmoke.w*.55);}}
 vec2 v=(uv-.5)*vec2(1.,.9);c*=1.-.62*smoothstep(.18,.72,dot(v,v)*2.);c*=1.30;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);c+=(h1(gl_FragCoord.xy+floor(uT*24.)*(1.-uStill)*7.)-.5)*.022;o=vec4(c,1.);}`;
