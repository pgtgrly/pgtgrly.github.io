// Morning light on plaster and on wet colour.
const HASH = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
`;
// the skin of the plaster, a tile that repeats: float marks, grains, pin holes
export const GRAIN = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;
float h(vec2 p,float m){p=mod(p,m);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i,m),h(i+vec2(1,0),m),f.x),mix(h(i+vec2(0,1),m),h(i+1.,m),f.x),f.y);}
float H(vec2 u){float a=n(u*6.,6.),b=n(u*vec2(10.,60.)+vec2(0,a*4.),60.),c=n(u*vec2(70.,14.),70.),g=n(u*150.,150.),k=n(u*31.,31.);vec2 i=floor(u*22.),f=fract(u*22.)-.5;vec2 j=vec2(h(i,22.),h(i+7.,22.))-.5;float r=.10+.16*h(i+3.,22.),pit=smoothstep(r,r*.4,length(f-j*.5))*step(.86,h(i+11.,22.));return .30*a+.16*b*smoothstep(.35,.7,k)+.12*c*smoothstep(.6,.3,k)+.10*g+.12*k-.38*pit;}
void main(){float e=1./512.,z=H(uv);o=vec4((H(uv+vec2(e,0))-H(uv-vec2(e,0)))/(2.*e),(H(uv+vec2(0,e))-H(uv-vec2(0,e)))/(2.*e),z,1.);}`;
export const DROPV = `#version 300 es
in vec2 p;in vec4 iA,iB;out vec2 q;flat out vec4 B;uniform vec4 uView;uniform float uR;
void main(){B=iB;float s=length(iA.zw),k=1.+min(1.5,s*.85);vec2 d=s>.001?iA.zw/s:vec2(0,1);float r=uR*(.45+.55*iB.w);vec2 w=iA.xy+d*p.y*r*k+vec2(-d.y,d.x)*p.x*r/sqrt(sqrt(k));q=p;gl_Position=vec4((w-uView.xy)/uView.zw*2.-1.,0.,1.);}`;
export const DROPIN = ['p', 'iA', 'iB'];
export const DROP = `#version 300 es
precision highp float;in vec2 q;flat in vec4 B;out vec4 o;void main(){float k=max(0.,1.-dot(q,q));k*=k;o=vec4(B.rgb*k*B.w,k*B.w);}`;
const PAGE = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;uniform vec4 uView;uniform vec2 uPx;uniform float uT;
${HASH}`;
// plaster and liquid together: how high the surface is here, how deep the colour, and which colour
export const SURF = `${PAGE}
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D tA,tB,tT,tD;uniform vec4 uRa,uRb;uniform vec2 uTilt;uniform float uPxU;
struct W{float z,t,m,s;vec2 f;float w;};
vec4 T(float id,int r){return texelFetch(tT,ivec2(int(id+.5),r),0);}
W wet(vec4 a,vec2 P){W r;r.z=a.r;r.t=0.;r.m=0.;r.s=0.;r.f=vec2(0);r.w=0.;if(a.g<.5)return r;vec4 A=T(a.g,0),B=T(a.g,1),C=T(a.g,2),D=T(a.g,3);
 float dp=A.w,sd=a.g*1.7,rw=dp>.5?D.w:.007,lv=A.x+D.y*(P.x-D.x)+.0016*sin(P.x*61.+uT*2.3+sd)*(.3+C.w)+C.z*(vn(vec2(P.x*46.+sd*7.,sd))-.38+.35*(vn(vec2(P.x*140.,sd+3.))-.5))*.075,y=P.y-lv,e=a.b;r.m=smoothstep(-uPxU*.7,uPxU*.7,y)*smoothstep(0.,uPxU*1.2,e);
 float x=clamp(e/rw,0.,1.),pr=sqrt(max(0.,1.-(1.-x)*(1.-x))),k=clamp(y/(dp>.5?min(rw*.55,.02):.006),0.,1.);k=sqrt(max(0.,1.-(1.-k)*(1.-k)));
 r.t=dp*pr*(.55+.45*k);if(dp>.5)r.z=mix(a.r,max(a.r+.002,D.z-.006+(.006+.42*rw)*pr*(.45+.55*k)),r.m);else r.z=a.r+.0042*pr*k*r.m;
 vec3 m=B.rgb;if(B.w<.99){float yy=P.y+(vn(P*vec2(17.,30.)+uT*.12)-.5)*.022*(1.-B.w)+.003*sin(P.x*40.+uT),q=.010+.05*B.w;float b=smoothstep(-q,q,yy-A.y),g=smoothstep(-q,q,yy-A.z);vec3 l=vec3((1.-b)*g,1.-g,b);l.r=max(0.,1.-l.g-l.b);m=mix(l,m,smoothstep(.35,1.,B.w));}r.f=m.rg;
 float below=smoothstep(-.001,.001,P.y-C.x);r.s=(1.-r.m)*C.y*(below*(.6+.4*vn(P*30.))+1.6*exp(-pow((P.y-C.x)/.0016,2.)))*smoothstep(0.,.004,e);r.w=r.m;return r;}
vec4 pick(int j,ivec2 i){return j==0?texelFetch(tA,clamp(i,ivec2(0),textureSize(tA,0)-1),0):texelFetch(tB,clamp(i,ivec2(0),textureSize(tB,0)-1),0);}
void main(){vec2 P=uView.xy+uv*uView.zw;int j=P.y<uRa.y+uRa.w?0:1;vec4 R=j==0?uRa:uRb;vec2 S=vec2(j==0?textureSize(tA,0):textureSize(tB,0));
 // a little depth when you look from the side
 float z0=pick(j,ivec2((P-R.xy)/R.zw*S)).r;P+=uTilt*z0;z0=pick(j,ivec2((P-R.xy)/R.zw*S)).r;P=uView.xy+uv*uView.zw+uTilt*z0;
 vec2 u=(P-R.xy)/R.zw*S-.5;ivec2 b=ivec2(floor(u));vec2 f=fract(u);vec4 a=pick(j,b),c=pick(j,b+ivec2(1,0)),d=pick(j,b+ivec2(0,1)),e=pick(j,b+1);W r;
 if(a.g==c.g&&a.g==d.g&&a.g==e.g)r=wet(vec4(mix(mix(a.r,c.r,f.x),mix(d.r,e.r,f.x),f.y),a.g,mix(mix(a.b,c.b,f.x),mix(d.b,e.b,f.x),f.y),a.a),P);
 else{W x=wet(a,P),y=wet(c,P),z=wet(d,P),w=wet(e,P);float A=(1.-f.x)*(1.-f.y),B=f.x*(1.-f.y),C=(1.-f.x)*f.y,D=f.x*f.y;r.z=A*x.z+B*y.z+C*z.z+D*w.z;r.t=A*x.t+B*y.t+C*z.t+D*w.t;r.m=A*x.m+B*y.m+C*z.m+D*w.m;r.s=A*x.s+B*y.s+C*z.s+D*w.s;float k=A*x.w+B*y.w+C*z.w+D*w.w;r.f=(A*x.f*x.w+B*y.f*y.w+C*z.f*z.w+D*w.f*w.w)/max(k,1e-4);if(k<1e-4)r.f=x.f+y.f+z.f+w.f;r.t/=max(r.m,.25);}
 // what is on its way
 vec4 q=textureLod(tD,uv,0.);float s=q.r+q.g+q.b,md=smoothstep(.30,.42,s);if(md>0.){float h=sqrt(clamp((s-.22)/1.5,0.,1.)),t=min(1.,.18+.75*h);vec2 f2=q.rg/max(s,1e-4);float k=md*t/(md*t+r.m*r.t+1e-4);r.f=mix(r.f,f2,k);r.t=mix(r.t,max(r.t,t),md);r.z=mix(r.z,max(r.z+.010*h,r.z*.5+.02*h),md)+.0;r.m=max(r.m,md);}
 o0=vec4(r.z,r.t,r.m,r.s);o1=vec4(r.f,0.,1.);}`;
// how much of the window each place can see, and how much of the room. Both are soft, so half the size will do
export const SHADE = `${PAGE}
out vec4 o;uniform sampler2D tS;uniform vec3 uSun;uniform float uPxU;
void main(){float z=textureLod(tS,uv,0.).r;vec2 dir=normalize(uSun.xy);float tanE=uSun.z/length(uSun.xy);
 // the shadow of whatever stands between here and the window
 float occ=0.,deep=0.;for(int i=0;i<20;i++){float x=(float(i)+.6)/20.,t=.24*x*x+uPxU*1.5;vec2 u=uv+dir*t/uView.zw;float h=textureLod(tS,u,clamp(log2(t*.075/uPxU),0.,5.)).r,q=h-(z+.0012+t*tanE);occ=max(occ,q/(t*.15+.0022));}
 float sh=1.-smoothstep(0.,1.,occ);
 float ao=0.;for(int i=1;i<7;i++){float l=float(i),d=textureLod(tS,uv,l).r-z;ao+=max(0.,d)/(uPxU*exp2(l))*.36;}ao=exp(-min(ao,1.9)*1.05);
 o=vec4(sh,ao,0.,1.);}`;
export const LIGHT = `${PAGE}
out vec4 o;uniform sampler2D tS,tF,tH,tN,tC,tO;uniform vec3 uSun,uLamp,uDay;uniform vec2 uGo,uShift;uniform float uWin;uniform vec4 uBird;uniform float uPxU,uBand,uKeep;uniform vec4 uRa,uRb;
#define Z(d) texelFetch(tS,clamp(I+d,ivec2(0),M),0).r
vec3 body(vec2 f){return textureLod(tC,(f*47.+.5)/48.,0.).rgb;}
// the window the morning comes in through
float window(vec2 q){vec2 v=mat2(.95,.31,-.34,.94)*q;vec2 c=vec2(.74,.52)*uWin,g=abs(fract(v/c)-.5)*c;vec2 i=floor(v/c);float bar=smoothstep(.0,.040,c.x*.5-.016-g.x)*smoothstep(.0,.040,c.y*.5-.016-g.y);float col=mod(i.x,4.);float post=col<.5?smoothstep(.0,.16,fract(v.x/c.x)*c.x-.36)*.0:1.;
 float leaf=smoothstep(.30,.56,vn(q*4.2/uWin+vec2(uT*.05,uT*.03))+.30*vn(q*13.-uT*.06)-.15+.35*smoothstep(1.2,.2,q.x));return bar*post*mix(.30,1.,leaf);}
void main(){vec2 P=uView.xy+uv*uView.zw;ivec2 I=ivec2(gl_FragCoord.xy),M=textureSize(tS,0)-1;vec4 s=texelFetch(tS,I,0);float z=s.r;vec2 g=vec2(Z(ivec2(1,0))-Z(ivec2(-1,0)),Z(ivec2(0,1))-Z(ivec2(0,-1)))/(2.*uPxU);float wet=s.b;
 vec2 e=1./uView.zw*max(uPxU*2.5,.0035);vec2 gs=vec2(textureLod(tS,uv+vec2(e.x,0),1.5).r-textureLod(tS,uv-vec2(e.x,0),1.5).r,textureLod(tS,uv+vec2(0,e.y),1.5).r-textureLod(tS,uv-vec2(0,e.y),1.5).r)/(2.*max(uPxU*2.5,.0035));float thinCoat=1.-smoothstep(.55,.75,s.g);
 vec4 N1=texture(tN,P*1.9),N2=texture(tN,P.yx*5.3+.3);vec2 gp=g+(N1.xy*.0042+N2.xy*.0020);vec3 n=normalize(vec3(-gp,1.)),nl=normalize(vec3(-mix(g,gs,.65+.35*thinCoat*step(.001,wet)),1.));
 vec2 dir=normalize(uSun.xy);
 vec2 HA=textureLod(tH,uv,0.).rg;float sh=HA.r,ao=HA.g;
 vec2 q=P-uSun.xy/uSun.z*z+uGo;float win=window(q);
 // now and then something flies past the window
 if(uBird.w>0.){vec2 b=(P-uView.xy-uSun.xy/uSun.z*z*2.-uBird.xy)/uBird.w;b=mat2(.96,.28,-.28,.96)*b;float a=abs(b.x),wing=abs(b.y+uBird.z*a*.75-.42*a*a)-.17*(1.-a)*(1.-a*.3),tail=length(b*vec2(2.6,.75)-vec2(0,.12))-.24;win*=1.-.80*smoothstep(.09,-.05,min(wing+step(1.,a),tail));}
 vec3 SUN=vec3(1.,.85,.61)*1.24*uLamp,SKY=vec3(.64,.71,.90)*.62*uDay,ROOM=vec3(1.,.87,.74)*.23;
 vec3 bounce=(textureLod(tO,uv+uShift,5.).rgb*.55+textureLod(tO,uv+uShift,6.5).rgb*.45);
 float sun=max(0.,dot(n,uSun))/uSun.z*sh*win;vec3 amb=(SKY*(.72-.28*n.y-.10*n.x)+ROOM*(.6+.4*n.y))*ao+bounce*.36*mix(ao,1.,.3);
 vec3 alb=vec3(.905,.885,.850)*(.955+.075*N1.z+.03*N2.z);
 // colour that has been here before
 vec3 col=body(texelFetch(tF,I,0).rg);float lum=dot(col,vec3(.3,.6,.1));alb=mix(alb,alb*mix(vec3(1),col/max(max(col.r,col.g),col.b),.55),clamp(s.a,0.,1.));
 vec3 c=alb*(SUN*sun*.60+amb);
 if(wet>0.){float t=s.g;vec3 b=max(col,vec3(.0015));vec3 thin=exp(log(b)*(t*1.18+.10));vec3 deepc=b;vec3 k=mix(thin,deepc*1.05,t*t*.5);
  float nd=dot(nl,uSun)/uSun.z,wrap=max(0.,mix(nd,1.,.42))*mix(sh,1.,.18)*win;vec3 a2=(SKY*(.85-.25*nl.y)+ROOM)*mix(ao,1.,.5)+bounce*.30;
  // light goes in on one side and comes out, coloured, on the other
  float out1=clamp(dot(nl.xy,-dir)*1.3,0.,1.)*sh*win;vec3 lit=k*(SUN*wrap*.60+a2)+exp(log(b)*.62)*SUN*out1*.30*(1.-.4*t);
  vec3 r=vec3(2.*nl.z*nl.xy,2.*nl.z*nl.z-1.);float F=.035+.965*pow(1.-clamp(nl.z,0.,1.),5.);
  // the window, seen in the wet
  vec2 w=r.xy/max(r.z,.05)+(uv-.5)*vec2(uView.z/uView.w,1.)*vec2(.36,.5)-uSun.xy/uSun.z*.74;float rough=smoothstep(.07,mix(.55,.32,thinCoat),length(g-gs));w=mat2(.98,.18,-.18,.98)*w;vec2 e=abs(w);float fw=min(.5,max(length(dFdx(w)),length(dFdy(w)))),pane=smoothstep(.40+fw*.5,.34-fw*.5,e.x)*smoothstep(.56+fw*.5,.50-fw*.5,e.y)*mix(smoothstep(.018,.045,e.x)*smoothstep(.018,.045,abs(e.y-.19)),.75,min(1.,fw*12.))*step(0.,r.z)/(1.+fw*fw*14.);
  float rim=thinCoat*smoothstep(.05,.22,length(gs));rough=max(rough,rim);float glow=exp(-dot(w,w)*3.2)*.06,side=smoothstep(.55,.9,r.x)*smoothstep(.5,.0,abs(r.y))*.45;
  vec3 room=mix(vec3(.55,.52,.50),vec3(.78,.84,.95),clamp(-r.y*.6+.4,0.,1.))*.75;
  lit+=room*F*mix(ao,1.,.3)+vec3(1.,.96,.88)*(pane*smoothstep(.25,.52,t)*mix(2.3,1.2,thinCoat)*(1.-rough)*mix(.25,1.,sh)+glow*(1.-.7*rough)+side*F*3.*(1.-rough)*(1.-rim))*mix(uLamp,vec3(1),.3);c=mix(c,lit,wet);}
 o=vec4(min(c,vec3(24.)),1.);}`;
export const BLUR = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA;uniform vec2 uD;uniform float uCut;void main(){vec3 c=vec3(0);float w=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)/7.);vec3 s=min(textureLod(tA,uv+uD*float(i),0.).rgb,vec3(9));if(uCut>0.)s*=smoothstep(uCut,uCut*1.8,max(s.r,max(s.g,s.b)));c+=s*k;w+=k;}o=vec4(c/w,1);}`;
export const FINISH = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D tA,tB;uniform vec2 uPx;uniform float uT;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tone(vec3 c){c=max(c,0.)*.96;return c*(1.+c*.06)/(1.+c*.42)*1.18;}
void main(){vec2 u=vec2(uv.x,1.-uv.y);vec3 k=textureLod(tA,u,0.).rgb;
 // a soft hand on hard steps
 vec3 a=textureLod(tA,u+vec2(uPx.x,0),0.).rgb,b=textureLod(tA,u-vec2(uPx.x,0),0.).rgb,c=textureLod(tA,u+vec2(0,uPx.y),0.).rgb,d=textureLod(tA,u-vec2(0,uPx.y),0.).rgb;vec3 m=(a+b+c+d)*.25;float e=length(tone(k)-tone(m));k=mix(k,(k+m)*.5,smoothstep(.06,.25,e)*.7);
 k+=textureLod(tB,u,0.).rgb*.22;vec2 v=uv-.5;k*=1.-dot(v,v)*.16;k=pow(clamp(tone(k),0.,1.),vec3(1./2.2));k+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.016;o=vec4(k,1.);}`;
