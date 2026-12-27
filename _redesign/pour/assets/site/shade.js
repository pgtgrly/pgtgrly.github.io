/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture: light followed through a box of distances (the thing), a map of depth (the coat on it), and a row for every falling thread.
import { TH, DRY } from './film.js';
export const ROWS = 126,
  SAMPLES = 420,
  BLOBS = 24,
  MW = 176,
  MH = 120;
const COMMON = `
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
`;
// fill the box with the thing's distances and the way its surface faces
export const bake = (
  form,
) => `uniform float uK;uniform vec3 uBc,uBh;uniform sampler2D uFlat;uniform float uTall;${COMMON}${form}
void main(){vec3 p=uBc+(vec3(uv,uK)*2.-1.)*uBh;float d=F(p);vec2 k=vec2(1.,-1.);const float e=.007;vec3 n=k.xyy*F(p+k.xyy*e)+k.yyx*F(p+k.yyx*e)+k.yxy*F(p+k.yxy*e)+k.xxx*F(p+k.xxx*e);o=vec4(n/max(length(n),1e-5),d);}`;
// what the liquid finds when it looks straight at the front of the thing
export const front = (
  form,
) => `uniform vec4 uFr;uniform vec3 uBc,uBh;uniform vec2 uSize;uniform sampler2D uFlat;uniform float uTall;${COMMON}${form}
void main(){vec2 c=gl_FragCoord.xy-.5;vec3 p=vec3(uFr.x+c.x*uFr.z,uFr.y-c.y*uFr.z,uBc.z+uBh.z);float end=uBc.z-uBh.z;bool hit=false;for(int i=0;i<90;i++){float d=F(p);if(d<.002){hit=true;break;}p.z-=max(d*.9,.002);if(p.z<end)break;}
if(!hit){o=vec4(0.,0.,-9.,0.);return;}vec2 k=vec2(1.,-1.);const float e=.012;vec3 n=normalize(k.xyy*F(p+k.xyy*e)+k.yyx*F(p+k.yyx*e)+k.yxy*F(p+k.yxy*e)+k.xxx*F(p+k.xxx*e));o=vec4(n.xy,p.z,K(p));}`;
// The cross section is shared by the optically traced surface and the
// front of the mould that the liquid flows down.
export const HALF = 0.205,
  EDGE = 0.032;
export const MAIN = `
uniform vec2 uRes;uniform vec3 uEye,uX,uY,uZ;uniform float uTan,uT,uOn,uPool,uLit,uFlash,uTall,uShift,uFocus,uTremble,uCover,uOff,uDim,uQTop;uniform vec4 uQuiet;uniform int uMoves;uniform vec3 uBc,uBh,uFlashAt;
uniform sampler3D tVol;uniform sampler2D tFilm,tRow,tMap,tCast;uniform vec4 uCast,uGlaze;uniform vec4 uFr,uWin;uniform vec4 uBlob[${BLOBS}];uniform vec4 uRing[10];uniform vec4 uMove[4],uMoveBox[4];
${COMMON}
const float TH=${TH},DRY=${DRY};
#define PI 3.14159265
vec2 fuv(vec2 p){return vec2((p.x-uFr.x)*uFr.z,(uFr.y-p.y)*uFr.w);}
float film(vec2 p){return texture(tFilm,fuv(p)).x;}
// the same map, read smoothly enough to shine
float film3(vec2 p){vec2 s=vec2(textureSize(tFilm,0)),u=fuv(p)*s-.5,f=fract(u);u-=f;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=2./3.-.5*f*f*(2.-f),w2=2./3.-.5*(1.-f)*(1.-f)*(1.+f),w3=f*f*f/6.,g0=w0+w1,g1=w2+w3,a=(u-.5+w1/g0)/s,b=(u+1.5+w3/g1)/s;return g0.y*(g0.x*texture(tFilm,a).x+g1.x*texture(tFilm,vec2(b.x,a.y)).x)+g1.y*(g0.x*texture(tFilm,vec2(a.x,b.y)).x+g1.x*texture(tFilm,b).x);}
// some parts can be somewhere else than where they were measured: look them up where they were
bool shifted(inout vec3 p,out float ex,out bool gone){ex=9.;gone=false;if(uMoves<1)return false;for(int i=0;i<4;i++){vec4 b=uMoveBox[i];if(b.z<=0.)continue;vec3 m=uMove[i].xyz;vec2 a=abs(p.xy-b.xy-m.xy)-b.zw;if(max(a.x,a.y)<0.){p-=m;return true;}ex=min(ex,length(max(a,0.))+.02);a=abs(p.xy-b.xy)-b.zw;if(max(a.x,a.y)<0.)gone=true;}return false;}
// The two figures stay in the volume. The emblem is the extrusion of
// a flat signed distance, rolled round the lip at the front and back.
vec2 castingUV(vec2 p){return vec2(p.x-uCast.x,uCast.y-p.y)/uCast.zw;}
vec2 rim(vec2 uv,float z){return vec2(texture(tCast,uv).x+${EDGE},abs(z)-${HALF}+${EDGE});}
vec4 vol(vec3 p){
 vec4 v=texture(tVol,(p-uBc)/uBh*.5+.5);
 if(uCast.z>0.){
   vec2 q=rim(castingUV(p.xy),p.z);
   float d=min(max(q.x,q.y),0.)+length(max(q,0.))-${EDGE};
   if(d<v.w)return vec4(0.,0.,0.,d);
 }
 return v;
}
vec3 rimNormal(vec3 p){
 vec2 uv=castingUV(p.xy), e=1./vec2(textureSize(tCast,0));
 vec2 slope=vec2(texture(tCast,uv+vec2(e.x,0.)).x-texture(tCast,uv-vec2(e.x,0.)).x,
                 texture(tCast,uv-vec2(0.,e.y)).x-texture(tCast,uv+vec2(0.,e.y)).x);
 vec2 d=rim(uv,p.z),h=max(d,0.);
 if(max(h.x,h.y)<1e-6)h=d.x>d.y?vec2(1.,0.):vec2(0.,1.);
 return normalize(vec3(normalize(slope+1e-6)*h.x,sign(p.z)*h.y)+1e-6);
}
float outside(vec3 p){return length(max(abs(p-uBc)-uBh,0.));}
vec4 row(float id,float y){return texture(tRow,vec2((uWin.y-y)*uWin.w,(id+.5)/${ROWS}.));}
float thread(float id,vec3 p){if(id>127.5){vec4 b=uBlob[int(id+.5)-128];return length(p-b.xyz)-b.w;}vec4 s=row(id,p.y);vec2 q=vec2(max(abs(p.x-s.y)-s.w,0.),p.z-s.z);float l=length(q);if(s.x>0.){float r=s.w>.001?mix(s.x*.42,s.x,smoothstep(.55,1.,abs(p.x-s.y)/s.w)):s.x;return (l-r)*.8;}return length(vec2(l,s.x));}
float threads(vec3 p){vec2 u=vec2((p.x-uWin.x)*uWin.z,(uWin.y-p.y)*uWin.w);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return .25;vec4 m=texelFetch(tMap,ivec2(u*vec2(${MW},${MH})),0);float c=m.z*.25;if(c>.035)return length(vec2(c,max(abs(p.z)-.75,0.)));float d=m.x>.998?.25:thread(m.x*255.,p);if(m.y<.998)d=smin(d,thread(m.y*255.,p),.022);return d;}
// the thing itself is never there. Only what has run over it is.
float gWet=0.;
float thing(vec3 p){gWet=0.;if(uOn<.5)return 9.;float b=outside(p);if(b>0.)return length(vec2(b,max(vol(clamp(p,uBc-uBh*.995,uBc+uBh*.995)).w-.07,0.)))+.012;float ex;bool gone;bool in1=shifted(p,ex,gone);if(!in1&&gone)return min(ex,.05);vec4 v=vol(p);float h=film(p.xy),d;gWet=smoothstep(DRY,.25,h);d=h<DRY?max(abs(v.w)*.8,.011):max(v.w-h*TH,-v.w-.001);return in1?d:min(d,ex);}
float map(vec3 p){float a=thing(p),b=threads(p);return a<.12&&b<.12&&gWet>.01?smin(a,b,.035*gWet+1e-4):min(a,b);}
vec3 threadN(vec3 p){vec2 u=vec2((p.x-uWin.x)*uWin.z,(uWin.y-p.y)*uWin.w);vec4 m=texelFetch(tMap,ivec2(clamp(u,0.,.999)*vec2(${MW},${MH})),0);const float e=.0035;vec2 k=vec2(1.,-1.);vec3 n=vec3(0.);
#define TT(q) smin(m.x>.998?.3:thread(m.x*255.,q),m.y>.998?.3:thread(m.y*255.,q),.022)
n=k.xyy*TT(p+k.xyy*e)+k.yyx*TT(p+k.yyx*e)+k.yxy*TT(p+k.yxy*e)+k.xxx*TT(p+k.xxx*e);return n/max(length(n),1e-5);}
vec3 coatN(vec3 p,out float h){float ex;bool gone;shifted(p,ex,gone);vec4 v=vol(p);vec3 n=uCast.z>0.&&dot(v.xyz,v.xyz)==0.?rimNormal(p):normalize(v.xyz+1e-5);if(v.w<0.)n=-n;float e=1.35/float(textureSize(tFilm,0).x)/uFr.z;h=film3(p.xy);vec2 g=vec2(film3(p.xy+vec2(e,0.))-film3(p.xy-vec2(e,0.)),film3(p.xy+vec2(0.,e))-film3(p.xy-vec2(0.,e)))*TH/(2.*e);
g+=uTremble*.17*vec2(cos(p.x*46.+uT*31.),cos(p.y*46.-uT*29.));g*=smoothstep(-.15,.5,abs(n.z));return normalize(n-vec3(g,0.)*1.9);}
vec3 normal(vec3 p,out float h){float a=thing(p),b=threads(p);h=1.;if(a>.5)return threadN(p);if(b>.12)return coatN(p,h);float w=clamp(.5+.5*(a-b)/.035,0.,1.);float q;vec3 A=coatN(p,q),B=threadN(p);h=mix(q,1.,w);return normalize(mix(A,B,smoothstep(0.,1.,w)));}
// a dark red room. Three long lamps, a red floor of light, and nothing else
float lamp(vec3 p,vec3 r,vec3 c,vec3 n,vec3 u,vec2 s,float soft){float d=dot(r,n);if(d>-1e-3)return 0.;float t=dot(c-p,n)/d;if(t<0.)return 0.;vec3 q=p+r*t-c;vec2 e=vec2(dot(q,u),dot(q,cross(n,u)));vec2 a=smoothstep(s+soft,s-soft,abs(e));return a.x*a.y;}
float gSide=1.;
vec3 room(vec3 p,vec3 r){p.y-=uShift;vec3 c=mix(vec3(.030,.0012,.0014),vec3(.16,.006,.005),smoothstep(-.4,-1.,r.y));c+=vec3(.20,.008,.006)*pow(max(-r.z,0.),3.);
float a=lamp(p,r,vec3(-1.1+.7*sin(uT*.11),2.6,1.1),vec3(.25,-.97,-.1),vec3(1.,0.,0.),vec2(1.5,.34),.07),b=lamp(p,r,vec3(3.3,.5,.6),vec3(-.96,-.05,-.28),vec3(0.,1.,0.),vec2(1.7,.13),.05),d=lamp(p,r,vec3(-3.,.2,-.9),vec3(.95,0.,.3),vec3(0.,1.,0.),vec2(2.,.4),.2),e=lamp(p,r,vec3(-.7+.5*sin(uT*.09),1.95,4.6),vec3(.1,-.34,-.93),vec3(1.,0.,0.),vec2(2.3,.5),.26);
c+=vec3(1.,.66,.56)*(a*13.+b*8.)+vec3(1.,.16,.09)*d*7.*gSide+vec3(1.,.42,.34)*e*(uTall>.5?2.6:3.4);return c*uLit;}
float shut(vec3 p,vec3 r,float far){float t=.05,s=1.;for(int i=0;i<12;i++){float h=map(p+r*t);if(h<.004)return 0.;s=min(s,(h+.006)*5.5/t);t+=clamp(h,.03,.2);if(t>far)break;}return clamp(s,0.,1.);}
const vec3 RED=vec3(.46,.0052,.0046);
vec3 liquid(vec3 p,vec3 rd,vec3 n,float h){vec3 r=reflect(rd,n);float nv=clamp(dot(n,-rd),0.,1.),f=.045+.955*pow(1.-nv,5.);
vec3 L=normalize(vec3(-.45,1.,.42));float sh=shut(p+n*.045,L,1.1),dif=max(dot(n,L)*.92+.08,0.);dif*=dif*.6+.4;
// what the shine sees: the room, unless more liquid is in the way
float t=.03,oc=1.;vec3 at=p;for(int i=0;i<14;i++){at=p+n*.03+r*t;float d=map(at);oc=min(oc,(d+.004)*9./t);if(d<.003){oc=0.;break;}t+=max(d,.02);if(t>1.6)break;}oc=clamp(oc,0.,1.);
vec3 w=mix(RED*(.10+.35*clamp(at.y-uShift+.6,0.,1.))*uLit,room(p,r),oc);
float ao=clamp(thing(p+n*.09)/.09,0.,1.)*.55+.45*clamp(map(p+n*.26)/.26,0.,1.);if(uOn<.5)ao=1.;
float thin=1.-smoothstep(.0,.62,h);vec3 body=RED*mix(1.,1.9,thin*.55);
vec3 c=body*(dif*(.12+.88*sh)*1.25*vec3(1.,.8,.74)+.055*ao*(.6+.4*n.y)+.16*max(-n.y,0.)*ao+.10*max(n.x,0.)*ao)*uLit;
c+=body*.55*pow(1.-nv,3.)*(.35+.65*ao)*uLit; // light that gets in at the edge and comes out red
c+=w*f*mix(.35,1.,ao);
c+=(uFlash>.001?vec3(1.,.55,.36)*uFlash*(max(dot(n,normalize(uFlashAt-p)),0.)*.5+pow(max(dot(r,normalize(uFlashAt-p)),0.),60.)*4.)/(.12+dot(uFlashAt-p,uFlashAt-p)):vec3(0.));return c;}
vec3 back(vec3 ro,vec3 rd,vec2 s){float y=s.y;vec2 q=s-vec2(uTall>.5?0.:.25,.12);float g=exp(-dot(q,q)*vec2(1.25,1.25).x);vec3 c=mix(vec3(.0030,.0003,.0004),vec3(.040,.0013,.0013),g);c+=vec3(.010,.0003,.0003)*smoothstep(.2,-1.2,y);
// threads far behind and out of focus, falling
for(int k=0;k<3;k++){float z=1.6+float(k)*1.3,sc=uTall>.5?2.6:3.4;vec2 w=ro.xy+rd.xy/max(-rd.z,.2)*(ro.z+z);float x=w.x*sc/(1.+.35*float(k)),i=floor(x),r=h11(i+31.*float(k));if(r>.62)continue;float cx=.5+.3*(h11(i*1.7+5.)-.5),wd=.022+.05*h11(i*2.3),bl=.075+.05*float(k),dy=w.y+uT*(.5+h11(i)*.5),bead=.55+.45*sin(dy*2.3+r*40.)*sin(dy*.9+r*9.);float a=smoothstep(wd*bead+bl,max(wd*bead-bl,0.),abs(fract(x)-cx));c+=vec3(.085,.0024,.0022)*a*(.8-.2*float(k))*(.45+.55*g)*(.4+.6*bead);}
return c*mix(.3,1.,uLit)+vec3(.5,.06,.02)*uFlash*.10*g;}
float rings(vec2 p){float h=.012*(n2(p*2.6+uT*.21)-.5)+.006*(n2(p*7.-uT*.3)-.5);for(int i=0;i<10;i++){vec4 r=uRing[i];if(r.w<=0.)continue;float d=length(p-r.xy),w=d-r.z*.55;h+=r.w*.05*sin(w*34.)*exp(-w*w*46.)*exp(-r.z*1.1)/(.5+d);}return h;}
bool march(vec3 ro,vec3 rd,float t0,float t1,int n,out float t,out float near){t=t0;near=1.;for(int i=0;i<n;i++){float d=map(ro+rd*t);near=min(near,d/t);if(d<.0009*t)return true;t+=d*.86;if(t>t1)break;}return false;}
// between two stops the pool comes up over the glass, and runs off it again
bool flood(vec2 s,out vec3 c){if(uCover<=0.||uCover>=2.)return false;float asp=uRes.x/uRes.y,x=s.x*3.1,L,slope,k;
if(uCover<1.){L=mix(-1.32,1.5,uCover);float w=.055*sin(x*1.3+uT*.8)+.035*sin(x*2.9-uT*1.1)+.05*(n2(vec2(x*1.1,uT*.35))-.5);L+=w;slope=(.0715*cos(x*1.3+uT*.8)+.10*cos(x*2.9-uT*1.1))*3.1;}
else{float t=uCover-1.;float n=n2(vec2(x*2.2,3.)),m=n2(vec2(x*6.5,8.)),tail=pow(m,3.)*1.5+n*.5;L=mix(1.5,-1.5,t)+tail*smoothstep(0.,.25,t)*(1.-.5*t)-.25*t;float e=.01,n1=n2(vec2((x+e)*2.2,3.)),m1=n2(vec2((x+e)*6.5,8.));slope=((pow(m1,3.)*1.5+n1*.5)-tail)/e*3.1*smoothstep(0.,.25,t)*(1.-.5*t);}
float q=sqrt(1.+slope*slope),d=(L-s.y)/q;if(d<0.)return false;k=exp(-d*15.);vec2 g=normalize(vec2(-slope,1.))*k*1.7;
vec2 u=s*1.4+vec2(0.,-uT*.10-uCover*1.6);float e=.02,a=n2(u*vec2(2.6,.8))+.5*n2(u*vec2(6.,1.6)+4.);g+=vec2(a-n2((u+vec2(e,0.))*vec2(2.6,.8))-.5*n2((u+vec2(e,0.))*vec2(6.,1.6)+4.),a-n2((u+vec2(0.,e))*vec2(2.6,.8))-.5*n2((u+vec2(0.,e))*vec2(6.,1.6)+4.))/e*.16;
vec3 n=normalize(vec3(g,1.)),rd=normalize(vec3(s*.36,-1.)),r=reflect(rd,n),p=vec3(s*1.5,1.2);float f=.045+.955*pow(1.-clamp(dot(n,-rd),0.,1.),5.);
c=RED*(.20+.55*max(n.y,0.)+.12*max(n.x,0.))*uLit+room(p,r)*f*.55+RED*k*.5;c*=mix(.55,1.,smoothstep(1.6,.1,length(s*vec2(.8,1.))));return true;}
void main(){vec2 s=(uv*2.-1.)*vec2(uRes.x/uRes.y,1.);vec3 fc;if(flood(s,fc)){o=vec4(fc,uFocus);return;}vec2 z=vec2(s.x,s.y+uOff);vec3 rd=normalize(uX*z.x*uTan+uY*z.y*uTan-uZ),ro=uEye;
float t,near,zs=.92,tn=max((ro.z-zs)/-rd.z,0.),tf=(ro.z+zs)/-rd.z,tp=1e4;vec3 c;float dep=9.;
if(uPool>-90.&&rd.y<-1e-4)tp=(uPool-ro.y)/rd.y;
bool hit=march(ro,rd,tn,min(tf,tp),110,t,near);vec3 bg=back(ro,rd,s);
if(hit){vec3 p=ro+rd*t;float h;vec3 n=normal(p,h);if(dot(n,rd)>0.)n=normalize(n-rd*dot(n,rd)*1.02);c=liquid(p,rd,n,h);
 if(uCast.z>0.){
   // The lights in the wet face follow the pour.
   vec2 q=p.xy-uGlaze.xy;
   float d=texture(tCast,castingUV(p.xy)).x;
   float time=uGlaze.w, a=time*1.68, sweep=sin(a);
   float path=q.x+.25*q.y-.65*sweep;
   if(uGlaze.z==1.)path=abs(q.x)-.398-.19*cos(a*1.6)+.035*q.y;
   if(uGlaze.z==2.)path=dot(q,vec2(cos(a),sin(a)));
   if(uGlaze.z==3.)path=q.y+.064*sin(q.x*8.+a)-.8*cos(a);
   float bright=1.-smoothstep(.006,.072,abs(path+.014*n.y));
   float lacquer=(1.-smoothstep(-.012,.012,d))*max(n.z,0.);
   float wet=.22+.42*exp(-1.8*time);
   c+=vec3(1.,.54,.39)*wet*bright*lacquer*(.32+.68*abs(n.x));
 }
 dep=t;}
else if(tp<60.){vec3 p=ro+rd*tp;float e=.004+.002*(tp-ro.z);float a=rings(p.xz);vec3 n=normalize(vec3(-(rings(p.xz+vec2(e,0.))-a)/e,1.,-(rings(p.xz+vec2(0.,e))-a)/e));vec3 r=reflect(rd,n);r.y=abs(r.y);float f=.05+.95*pow(1.-max(dot(n,-rd),0.),5.),t2,nr;gSide=0.;vec3 w=min(room(p,r),vec3(1.2,.2,.16));gSide=1.;w=mix(w,bg*1.6+vec3(.01,0.,0.),smoothstep(.30,.02,r.y));if(p.z>-1.1){float ta=max((p.z-zs)/max(-r.z,1e-3),.02),tb=min((p.z+zs)/max(-r.z,1e-3),4.);if(march(p,r,.02,tb,44,t2,nr)){vec3 q=p+r*t2;float h;vec3 m=normal(q,h);w=RED*(.25+.9*max(m.y*.6+.4,0.))*uLit+room(q,reflect(r,m))*.06;}}
c=RED*.16*uLit*exp(-length(p.xz)*.35)+w*mix(.12,1.,f);c=mix(bg,c,smoothstep(8.5,2.,tp-ro.z));dep=tp;}
else c=bg;
// the words need a quiet place
float quiet=max(smoothstep(uQuiet.x-.55,uQuiet.x+.25,s.x)*smoothstep(uQuiet.y+.55,uQuiet.y-.25,s.x),smoothstep(uQuiet.z-.55,uQuiet.z+.25,s.x)*smoothstep(uQuiet.w+.55,uQuiet.w-.25,s.x))*smoothstep(uQTop+.04,uQTop-.12,s.y);c*=1.-.62*quiet;if(uDim>-1.)c*=mix(.30,1.,smoothstep(uDim-.22,uDim+.06,s.y));
o=vec4(max(c,0.),dep);}`;
export const DOWN = `uniform sampler2D t;uniform vec2 px;uniform float uCut;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=min(texture(t,uv+d*px).rgb,vec3(24.));}c*=.25;if(uCut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uCut*.4,uCut*1.6,l);}o=vec4(c,1.);}`;
export const UP = `uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(t,uv+d*px*.5).rgb*2.;c+=texture(t,uv+vec2(i&1,1-(i&1))*(i<2?1.:-1.)*px).rgb;}o=vec4(c/12.*k+texture(b,uv).rgb,1.);}`;
export const POST = `uniform sampler2D t,b;uniform vec2 px;uniform float uT,uFocus,uSoft,uAsp,uGrain;${COMMON}
vec3 tone(vec3 c){c*=1.12;c=mix(c,vec3(max(c.r,max(c.g,c.b))),smoothstep(1.,9.,max(c.r,max(c.g,c.b)))*.55);return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 one(vec2 u){return min(texture(t,u).rgb,vec3(9.));}
void main(){vec4 m=texture(t,uv);float co=clamp(abs(m.a-uFocus)-.32,0.,1.2)*uSoft*(m.a>8.9?0.:1.);vec3 c=min(m.rgb,vec3(9.));
if(co>.6){vec3 a=c;float w=1.;for(int i=1;i<20;i++){float r=sqrt(float(i)/20.),f=float(i)*2.39996;vec2 u=uv+vec2(cos(f),sin(f))*r*co*px;vec4 q=texture(t,u);float k=clamp(abs(q.a-uFocus)-.32,0.,1.2)*uSoft,g=q.a<m.a-.1?smoothstep(r*co-1.,r*co+1.,k):1.;a+=min(q.rgb,vec3(9.))*g;w+=g;}c=a/w;}
else{ // smooth the stairs on the outlines
vec3 N=one(uv+vec2(0.,px.y)),S=one(uv-vec2(0.,px.y)),E=one(uv+vec2(px.x,0.)),W=one(uv-vec2(px.x,0.));const vec3 l=vec3(.6,.25,.15);float n=log(dot(N,l)+.02),s=log(dot(S,l)+.02),e=log(dot(E,l)+.02),w=log(dot(W,l)+.02),z=log(dot(c,l)+.02),hi=max(max(n,s),max(max(e,w),z)),lo=min(min(n,s),min(min(e,w),z));if(hi-lo>.35){vec2 g=vec2(e-w,n-s);vec2 d=normalize(vec2(-g.y,g.x)+1e-5)*px;vec3 a=one(uv+d*.5),b2=one(uv-d*.5),a2=one(uv+d*1.5),b3=one(uv-d*1.5);c=(a+b2)*.35+(a2+b3)*.15;}}
c+=texture(b,uv).rgb*vec3(.075,.05,.05);vec2 q=(uv-.5)*vec2(uAsp,1.)/max(1.,uAsp*.72);c*=1.-smoothstep(.35,1.05,length(q))*.62;c=tone(c);c=pow(c,vec3(1./2.2));float g=h1(gl_FragCoord.xy+fract(uT)*91.)-.5;c+=g*uGrain*(.35+.65*(1.-c.r));o=vec4(c,1.);}`;
