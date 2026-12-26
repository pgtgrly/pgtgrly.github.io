/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The orange sheet, the lamps over it, and the liquid lying on it.
export const QUAD =
  '#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
export const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;
#define PI 3.14159265
const vec3 ORANGE=vec3(1.,.102,.0137),IVORY=vec3(.905,.87,.79);
uniform vec3 uEye,uLight;uniform mat3 uCam;uniform vec2 uLens,uJit;uniform vec4 uBox,uAt;uniform sampler2D tH;
void eye(vec2 uv,out vec3 o,out vec3 d){vec2 s=((uv+uJit)*2.-1.)*uLens;o=uEye;d=normalize(uCam*vec3(s,-1.));}
vec2 U(vec2 p){return (p-uBox.xy)*uBox.zw;}
float inbox(vec2 p){vec2 u=abs(U(p)-.5);return step(max(u.x,u.y),.5);}
// how much lamp reaches a place on the sheet: a wide soft pool of light, dimmer towards the edges
vec3 sheet(vec2 p){vec2 v=(p-vec2(-1.2,-.6))*vec2(.8,1.);float l=exp(-dot(v,v)*.018);return ORANGE*mix(.62,1.10,l);}
// what hangs over the table: a long soft box, a thinner one, and a card standing on the left
vec3 lamps(vec3 d){d.yz=mat2(.94,.34,-.34,.94)*d.yz;vec3 c=vec3(0.);if(d.y>.02){vec2 s=d.xz/d.y;float a=smoothstep(.36,.30,abs(s.x+.75))*smoothstep(2.4,2.2,abs(s.y-.2)),b=smoothstep(.13,.10,abs(s.x-1.05))*smoothstep(1.9,1.8,abs(s.y));c+=vec3(1.,.97,.92)*(a*4.4+b*3.4);}if(d.z>0.)c+=vec3(1.,.93,.86)*(.85*smoothstep(.075,.05,abs(d.x-.30-d.y*.25))*smoothstep(.62,.5,abs(d.y))+.05*smoothstep(-.6,.5,d.y));return c;}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`;
// every bit of liquid lays its own small mound, and one spike
export const SPLATV = `#version 300 es
in vec2 p;in vec4 iA,iB;out vec2 q;flat out vec4 A,B;uniform vec4 uBox;
void main(){A=iA;B=iB;float R=iA.z*1.9;q=p*R;vec2 w=iA.xy+q;gl_Position=vec4((w-uBox.xy)*uBox.zw*2.-1.,0.,1.);}`;
export const SPLAT = `#version 300 es
precision highp float;in vec2 q;flat in vec4 A,B;out vec4 o;
void main(){float s=A.z,g=B.z;float r=length(q),R=1.12*s,k=max(0.,1.-r*r/(R*R));k=k*k*g;
 // a leaning spike: the higher up, the further its middle has moved
 float h=0.;for(int i=0;i<4;i++){float x=sqrt(dot(q-B.xy*h,q-B.xy*h)+.0016*s*s)/s;h=A.w*pow(max(0.,1.-x/.74),1.45)*1.09;}
 o=vec4(k,h*g,k*s,B.w*k);}`;
// from mounds and spikes to one skin: its height, where it is, and which way it slopes
export const SKIN = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA;uniform vec2 uPx;uniform float uCell;
float H(vec2 u,out float m){vec4 a=textureLod(tA,u,0.);float s=a.b/max(a.r,1e-4),t=clamp((a.r-.42)/.85,0.,1.);m=smoothstep(.40,.50,a.r);return s*(.30*sqrt(max(0.,1.-(1.-t)*(1.-t)))+.16*sqrt(max(a.r-1.9,0.)))+a.g*smoothstep(.40,1.05,a.r);}
void main(){float m,n;float h=H(uv,m),a=H(uv+vec2(uPx.x,0),n),b=H(uv-vec2(uPx.x,0),n),c=H(uv+vec2(0,uPx.y),n),d=H(uv-vec2(0,uPx.y),n);o=vec4(h,m,(a-b)/(2.*uCell),(c-d)/(2.*uCell));}`;
// the tallest thing in each block of 8 and its neighbours, so that empty sheet is skipped
export const TALL = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA;uniform int uHow;
void main(){float m=0.;ivec2 z=textureSize(tA,0)-1;if(uHow==2){ivec2 b=ivec2(gl_FragCoord.xy)*4;for(int j=-3;j<7;j+=1)for(int i=-3;i<7;i+=1)m=max(m,texelFetch(tA,clamp(b+ivec2(i,j),ivec2(0),z),0).r);}else if(uHow==0){ivec2 b=ivec2(gl_FragCoord.xy)*8;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 q=(vec2(b)+vec2(i,j)*2.+1.)/vec2(z+1);m=max(m,textureLod(tA,q,0.).r);}m*=1.12;}else{ivec2 b=ivec2(gl_FragCoord.xy);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)m=max(m,texelFetch(tA,clamp(b+ivec2(i,j),ivec2(0),z),0).r);}o=vec4(m);}`;
// where the liquid has been, the sheet stays stained for a while
export const STAIN = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA;uniform float uAmt;void main(){float m=textureLod(tA,uv,1.).g;o=vec4(m*uAmt);}`;
export const SHEET = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tM,tN,tS,tW;uniform float uTop,uCell,uSeed,uSe,uShade;uniform vec4 uPtr;uniform vec3 uSx,uSy;
vec2 lean(vec2 p,float y){vec2 v=uPtr.xy-p;float d=dot(v,v);return v*(uPtr.z*y*(1.+y)/(d+.30))*exp(-d*.12);}
vec2 base(vec3 p){return U(p.xz-lean(p.xz,p.y));}
float in01(vec2 u){vec2 a=abs(u-.5);return step(max(a.x,a.y),.4995);}
float tall(vec2 u){return textureLod(tM,u,0.).r*in01(u);}
float high(vec2 u){return textureLod(tH,u,0.).r*in01(u);}
float go(vec3 a,vec3 d,float t,float far,float coarse,int n){float hl=max(length(d.xz),.12),fine=uCell*1.5*coarse/hl,bl=uCell*8./hl,pt=t;for(int i=0;i<n;i++){if(t>far)return -1.;vec3 p=a+d*t;if(p.y>uTop&&d.y>0.)return -1.;vec2 u=base(p);float Q=textureLod(tN,u,0.).r*in01(u);if(p.y>Q+.001){pt=t;t+=d.y<0.?min(bl*4.,(p.y-Q)/-d.y)+fine*.5:bl*4.;continue;}float M=tall(u);if(p.y>M+.001){pt=t;t+=d.y<0.?min(bl,(p.y-M)/-d.y)+fine*.5:bl;}else{float h=high(u);if(p.y<h){for(int j=0;j<5;j++){float m=(pt+t)*.5;vec3 q=a+d*m;if(q.y<high(base(q)))t=m;else pt=m;}return t;}pt=t;t+=max(fine,(p.y-h)*.16);}}return -1.;}
// the drop's shadow, softer the higher it hangs
float under(vec3 p){vec3 q=p-uAt.xyz;float s=-dot(q,uLight);vec2 u=vec2(dot(q,uSx),dot(q,uSy))/uSe*.5+.5;vec2 a=abs(u-.5);if(max(a.x,a.y)>.5||s<-uAt.w)return 1.;float l=clamp(log2(max(s,.1)*.20/uSe*96.),0.,5.),e=exp2(l)/192.*.6,v=0.;for(int i=0;i<5;i++){vec2 k=i==0?vec2(0):vec2(cos(float(i)*1.57+uSeed*6.3),sin(float(i)*1.57+uSeed*6.3))*e;v+=textureLod(tS,u+k,l).r;}return 1.-v/5.*uShade*smoothstep(.5,.42,max(a.x,a.y));}
float sun(vec3 p,float j){if(textureLod(tH,U(p.xz+uLight.xz/uLight.y*uTop*.5),6.).g<.0005)return 1.;float r=1.,st=uTop/uLight.y/15.,t=st*(.2+j*.9);for(int i=0;i<16;i++){vec3 q=p+uLight*t;if(q.y>uTop)break;vec2 u=base(q);if(q.y<tall(u)){float h=high(u);r=min(r,.5+(q.y-h)*4.2/(t+.03));if(r<.01)return 0.;}t+=st;}return clamp(r,0.,1.);}
// a white card stood on the left, and a slim one on the right, low enough for the side of every spike to find them
vec3 cards(vec3 r){float a=smoothstep(-.50,-.36,r.y)*smoothstep(.55,.30,r.y)*smoothstep(-.60,-.70,r.x)*smoothstep(-.35,-.15,r.z),b=smoothstep(-.40,-.32,r.y)*smoothstep(.30,.2,r.y)*smoothstep(.84,.90,r.x);return vec3(1.,.97,.93)*(a*(3.5+9.*smoothstep(.22,.0,abs(r.y+.02)))+b*2.2);}
vec3 roomUp(vec3 p,vec3 r){vec3 c=ORANGE*mix(.30,.055,smoothstep(-.02,.9,r.y))+lamps(r);vec3 q=p-uAt.xyz;float b=dot(q,r),k=dot(q,q)-b*b;c*=mix(1.,smoothstep(uAt.w*.85,uAt.w*1.25,sqrt(max(k,0.))),b<0.?uShade:0.);return c;}
vec3 floorAt(vec3 p,float s){vec2 u=U(p.xz);float i=in01(u);float a=textureLod(tH,u,3.).g*i*.45+textureLod(tH,u,4.6).g*i*.55,w=textureLod(tW,u,0.).r*i;vec3 c=sheet(p.xz);c*=mix(1.,.55,a*.9)*mix(vec3(.40,.24,.20),vec3(1),s);return c*mix(vec3(1),vec3(.42,.26,.30),clamp(w,0.,1.));}
void main(){vec3 a,d;eye(uv,a,d);float jt=h1(gl_FragCoord.xy+uSeed*97.),far=d.y<-.02?-a.y/d.y:1e3,t0=max(0.,(uTop-a.y)/min(d.y,-.02));float t=go(a,d,t0,far,1.,110);vec3 c;
 if(t<0.){t=far;vec3 p=a+d*t;p.y=0.;float s=sun(p+vec3(0,.004,0),jt)*under(p);c=floorAt(p,s);
  // the sheet is polished: a thin reflection of whatever stands on it
  vec3 r=reflect(d,vec3(0,1,0));float F=.045+.955*pow(1.-r.y,5.);float h=textureLod(tH,U(p.xz+r.xz*.2),5.).g*in01(U(p.xz))>.004?go(p+vec3(0,.004,0),r,.004+jt*.03,uTop/r.y,2.2,18):-1.;vec3 e=h>0.?vec3(.01):vec3(1.,.62,.40)*.40*(.25+.75*s);vec3 q=p-uAt.xyz;float b=dot(q,r),k=dot(q,q)-b*b;if(b<0.)e*=mix(1.,smoothstep(uAt.w*.6,uAt.w*1.3,sqrt(max(k,0.))),uShade);c=c*(1.-F)+e*F;c=mix(c,ORANGE*.42,smoothstep(16.,30.,t));}
 else{vec3 p=a+d*t;vec2 bu=base(p);vec4 h=textureLod(tH,bu,0.);vec2 L=lean(p.xz,p.y)/max(p.y,.02);vec3 n=normalize(vec3(-h.b,1.+h.b*L.x+h.a*L.y,-h.a));float ndv=max(dot(n,-d),0.);if(ndv<.02)n=normalize(n-d*(.03-dot(n,-d)));vec3 r=reflect(d,n);float F=pow(1.-max(dot(n,-d),0.),5.);
  float low=clamp(p.y/(uTop*.5),0.,1.),ao=mix(.35,1.,low);vec3 w;
  float g=go(p+n*.006,r,uCell*(1.5+jt*1.5),r.y>0.?uTop/r.y:-p.y/r.y,2.4,20);
  if(g>0.){vec3 q=p+r*g;w=ORANGE*.035*q.y/uTop+lamps(normalize(r+vec3(0,.9,0)))*.035;}
  else if(r.y<0.){vec3 q=p+r*(-p.y/r.y);w=floorAt(q,mix(.45,1.,under(q)))*mix(.16,.60,low)+(lamps(r)*1.4+cards(r))*smoothstep(.20,.60,low);}
  else w=roomUp(p,r)*2.2+cards(r)*smoothstep(.10,.40,low);
  c=vec3(.004,.004,.005)+w*mix(.20,1.,F)*ao;}
 o=vec4(min(c,vec3(30.)),t);gl_FragDepth=t/60.;}`;
// this frame laid over the ones before it, with the camera's own movement taken out
export const BLENDIN = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tNew,tOld;uniform float uMix,uHold;uniform vec3 uEye0;uniform mat3 uCam0;
void main(){vec4 n4=textureLod(tNew,uv,0.);vec3 n=n4.rgb;vec2 px=1./vec2(textureSize(tNew,0));vec2 s=(uv*2.-1.)*uLens;vec3 w=uEye+normalize(uCam*vec3(s,-1.))*n4.a;vec3 v=(w-uEye0)*uCam0;vec2 q=v.xy/-v.z/uLens*.5+.5;if(uHold>.5)q=uv;
 vec3 lo=n,hi=n,m=n,m2=n*n;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){if(i==0&&j==0)continue;vec3 c=textureLod(tNew,uv+vec2(i,j)*px,0.).rgb;m+=c;m2+=c*c;lo=min(lo,c);hi=max(hi,c);}m/=9.;vec3 sd=sqrt(max(m2/9.-m*m,0.));lo=max(lo,m-sd*1.25);hi=min(hi,m+sd*1.25);vec4 o4=textureLod(tOld,q,0.);vec3 old=o4.rgb;if(uHold<.5)old=clamp(old,min(lo,n),max(hi,n));bool off=any(greaterThan(abs(q-.5),vec2(.5)));o=vec4(mix(old,n,off?1.:uMix),n4.a);}`;
export const BLUR = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA;uniform vec2 uD;uniform float uCut;void main(){vec3 c=vec3(0);float w=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)/7.);vec3 s=min(textureLod(tA,uv+uD*float(i),0.).rgb,vec3(9));if(uCut>0.){float l=min(s.g,s.r);s*=smoothstep(uCut,uCut*2.,l);}c+=s*k;w+=k;}o=vec4(c/w,1);}`;
export const FINISH = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA,tB,tC;uniform vec2 uPx;uniform float uT,uSpark,uAsp,uFar;uniform vec3 uTip;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tone(vec3 c){c=max(c,0.);return c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.)*.75);}
void main(){vec4 m=textureLod(tA,uv,0.);vec3 k=m.rgb;
 // a macro lens: only a slice of the depth is sharp
 float co=clamp((m.a-uFar)*.45,0.,1.)*3.2;if(co>.25){vec3 s=k;float w=1.;for(int i=0;i<20;i++){float a=float(i)*2.4,r=sqrt((float(i)+.5)/20.)*co;vec4 q=textureLod(tA,uv+vec2(cos(a),sin(a))*r*uPx,0.);float g=smoothstep(uFar-1.5,uFar+.5,q.a);s+=q.rgb*g;w+=g;}k=s/w;}
 k+=textureLod(tB,uv,0.).rgb*.16+textureLod(tC,uv,0.).rgb*.14;
 if(uSpark>0.){vec2 v=(uv-uTip.xy)*vec2(uAsp,1.);float l=length(v),an=atan(v.y,v.x);float ray=0.;for(int i=0;i<16;i++){float fi=float(i),s=h(vec2(fi,floor(uT*14.))),A=h(vec2(fi*3.1,floor(uT*14.)+7.))*6.283,da=abs(mod(an-A+3.1416,6.2832)-3.1416);float e2=fract(uT*14.);float R=uTip.z*(.25+s*1.1);ray+=smoothstep(.012/max(l/uTip.z,.05)*.5,0.,da)*smoothstep(R,R*.6,l)*smoothstep(R*e2*.7,R*e2,l);}k+=uSpark*(vec3(4.,1.9,.6)*ray+vec3(1.6,.9,.4)*exp(-l*l/(uTip.z*uTip.z)*14.));}
 vec2 v=uv-.5;k*=1.-dot(v,v)*.22;k=pow(tone(k),vec3(1./2.2));k+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.02;o=vec4(k,1.);}`;
