/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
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
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D tA,tB,tT,tD,tPrint;uniform vec4 uPrint;uniform vec4 uRa,uRb;uniform vec2 uTilt;uniform float uPxU;
struct W{float z,t,m,s;vec2 f;float w;};
vec4 T(float id,int r){return texelFetch(tT,ivec2(int(id+.5),r),0);}
W wet(vec4 a,vec2 P){W r;r.z=a.r;r.t=0.;r.m=0.;r.s=0.;r.f=vec2(0);r.w=0.;if(a.g<.5)return r;vec4 A=T(a.g,0),B=T(a.g,1),C=T(a.g,2),D=T(a.g,3);
 float dp=A.w,sd=a.g*1.7,rw=dp>.5?D.w:.007,lv=A.x+D.y*(P.x-D.x)+.0016*sin(P.x*61.+uT*2.3+sd)*(.3+C.w)+C.z*(vn(vec2(P.x*46.+sd*7.,sd))-.38+.35*(vn(vec2(P.x*140.,sd+3.))-.5))*.075,y=P.y-lv,e=a.b;r.m=smoothstep(-uPxU*.7,uPxU*.7,y)*smoothstep(0.,uPxU*1.2,e);
 float x=clamp(e/rw,0.,1.),pr=sqrt(max(0.,1.-(1.-x)*(1.-x))),k=clamp(y/(dp>.5?min(rw*.55,.02):.006),0.,1.);k=sqrt(max(0.,1.-(1.-k)*(1.-k)));
 r.t=dp*pr*(.55+.45*k);if(dp>.5)r.z=mix(a.r,max(a.r+.002,D.z-.006+(.006+.42*rw)*pr*(.45+.55*k)),r.m);else r.z=a.r+.0042*pr*k*r.m;
 vec3 m=B.rgb;if(B.w<.99){float yy=P.y+(vn(P*vec2(17.,30.)+uT*.12)-.5)*.022*(1.-B.w)+.003*sin(P.x*40.+uT),q=.010+.05*B.w;float b=smoothstep(-q,q,yy-A.y),g=smoothstep(-q,q,yy-A.z);vec3 l=vec3((1.-b)*g,1.-g,b);l.r=max(0.,1.-l.g-l.b);m=mix(l,m,smoothstep(.35,1.,B.w));}r.f=m.rg;
 float below=smoothstep(-.001,.001,P.y-C.x);r.s=(1.-r.m)*C.y*(below*(.6+.4*vn(P*30.))+1.6*exp(-pow((P.y-C.x)/.0016,2.)))*smoothstep(0.,.004,e);r.w=r.m;return r;}
vec4 pick(int j,ivec2 i){return j==0?texelFetch(tA,clamp(i,ivec2(0),textureSize(tA,0)-1),0):texelFetch(tB,clamp(i,ivec2(0),textureSize(tB,0)-1),0);}
uniform vec4 uWash,uTail,uDial,uHop;uniform vec2 uHands;
float cap(vec2 v,vec2 b,float r){return length(v-b*clamp(dot(v,b)/dot(b,b),0.,1.))-r;}
void main(){vec2 P=uView.xy+uv*uView.zw,O=vec2(0);int j=P.y<uRa.y+uRa.w?0:1;
 // washing in the wind, and the end of a cat
 if(uWash.z>0.){vec2 k=(P-uWash.xy)/uWash.zw;if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.)O.x+=uWash.w*.13*k.y*sin(uT*2.1-k.x*6.)*(.7+.3*sin(uT*.63))*min(1.,min(k.x,1.-k.x)*9.)*min(1.,(1.-k.y)*7.);k=(P-uTail.xy)/uTail.zw;if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.)O.x+=uTail.z*.23*(1.-k.y)*sin(uT*1.4+.8*sin(uT*.5))*sin(3.14*k.x)*min(1.,k.y*6.);}P+=O;vec4 R=j==0?uRa:uRb;vec2 S=vec2(j==0?textureSize(tA,0):textureSize(tB,0));
 // a little depth when you look from the side
 float z0=pick(j,ivec2((P-R.xy)/R.zw*S)).r;P+=uTilt*z0;z0=pick(j,ivec2((P-R.xy)/R.zw*S)).r;P=uView.xy+uv*uView.zw+O+uTilt*z0;
 vec2 u=(P-R.xy)/R.zw*S-.5;ivec2 b=ivec2(floor(u));vec2 f=fract(u);vec4 a=pick(j,b),c=pick(j,b+ivec2(1,0)),d=pick(j,b+ivec2(0,1)),e=pick(j,b+1);W r;
 if(a.g==c.g&&a.g==d.g&&a.g==e.g)r=wet(vec4(mix(mix(a.r,c.r,f.x),mix(d.r,e.r,f.x),f.y),a.g,mix(mix(a.b,c.b,f.x),mix(d.b,e.b,f.x),f.y),a.a),P);
 else{W x=wet(a,P),y=wet(c,P),z=wet(d,P),w=wet(e,P);float A=(1.-f.x)*(1.-f.y),B=f.x*(1.-f.y),C=(1.-f.x)*f.y,D=f.x*f.y;r.z=A*x.z+B*y.z+C*z.z+D*w.z;r.t=A*x.t+B*y.t+C*z.t+D*w.t;r.m=A*x.m+B*y.m+C*z.m+D*w.m;r.s=A*x.s+B*y.s+C*z.s+D*w.s;float k=A*x.w+B*y.w+C*z.w+D*w.w;r.f=(A*x.f*x.w+B*y.f*y.w+C*z.f*z.w+D*w.f*w.w)/max(k,1e-4);if(k<1e-4)r.f=x.f+y.f+z.f+w.f;r.t/=max(r.m,.25);}
 // An app is cut into the same round well, with the same paint level and the same moving surface.
 if(uPrint.w>.5){
   float R=uPrint.z;
   vec2 q=(P-uPrint.xy)/R;
   if(dot(q,q)<.80){
     float ed=textureLod(tPrint,q/1.78+.5,0.).r*1.78*R;
     float slope=clamp(ed/(R*.067),0.,1.);
     float z=.034-.031*sqrt(slope*(2.-slope))+.0027*exp(-pow(abs(ed+.002)/.0018,2.));
     r=wet(vec4(z,ed>0.?uPrint.w:0.,max(0.,ed),0.),P);
   }
 }
 // the church clock is right, and a bird goes from roof to roof
 if(uDial.z>0.){vec2 v=P-uDial.xy;float R=uDial.z;if(dot(v,v)<R*R){float d=min(cap(v,vec2(sin(uHands.x),-cos(uHands.x))*R*.52,R*.10),cap(v,vec2(sin(uHands.y),-cos(uHands.y))*R*.84,R*.07));r.z=max(r.z,mix(r.z,uDial.w+R*.30,smoothstep(R*.05,-R*.05,d)));}
  float S=abs(uHop.z);v=(P-uHop.xy)/S;v.x*=sign(uHop.z);if(dot(v,v)<3.2){vec2 q=mat2(.90,.43,-.43,.90)*v;float b=max(max(1.-dot(q*vec2(.95,1.65),q*vec2(.95,1.65)),1.-dot((v-vec2(.72,-.62))/.42,(v-vec2(.72,-.62))/.42)),max(-cap(v-vec2(-.6,.25),vec2(-.85,.28),.17)*4.,-cap(v-vec2(1.05,-.60),vec2(.34,.06),.09)*4.));if(b>0.){r.z=max(r.z,uHop.w+S*.75*sqrt(min(b,1.)));r.m=0.;r.t=0.;r.s=0.;}}}
 // what is on its way
 vec4 q=textureLod(tD,uv,0.);float s=q.r+q.g+q.b,md=smoothstep(.30,.42,s);if(md>0.){float h=sqrt(clamp((s-.22)/1.5,0.,1.)),t=min(1.,.18+.75*h);vec2 f2=q.rg/max(s,1e-4);float k=md*t/(md*t+r.m*r.t+1e-4);r.f=mix(r.f,f2,k);r.t=mix(r.t,max(r.t,t),md);r.z=mix(r.z,max(r.z+.010*h,r.z*.5+.02*h),md)+.0;r.m=max(r.m,md);}
 o0=vec4(r.z,r.t,r.m,r.s);float w=max(r.m,.004);o1=vec4(r.f*w,mix(mix(a.a,c.a,f.x),mix(d.a,e.a,f.x),f.y)*(1.-r.m),w);}`;
// how much of the window each place can see, how much of the room, and what the window and the tree outside it leave of the sun.
// All of it is soft enough to be worked out at half the size
export const SHADE = `${PAGE}
out vec4 o;uniform sampler2D tS;uniform vec3 uSun;uniform vec2 uGo;uniform float uPxU,uWin;uniform vec4 uBird;
float window(vec2 q){vec2 v=mat2(.95,.31,-.34,.94)*q,c=vec2(.92,.64)*uWin,g=(.5-abs(fract(v/c)-.5))*c;float bar=smoothstep(.010,.023,g.x)*smoothstep(.010,.023,g.y);
 // an olive branch: long thin leaves, thick in one corner and hardly there in the others
 vec2 s=(uv-vec2(.985,.16))*vec2(uView.z/uView.w,1.),b=mat2(.8,.6,-.6,.8)*q+vec2(.012*sin(uT*.7+q.y*5.),.010*sin(uT*.9+q.x*4.));float big=min(1.,.25+.6*uView.z/uView.w),thick=smoothstep(.62*big,.05,length(s))*.55+smoothstep(.34*big,.0,length((uv-vec2(.06,.92))*vec2(uView.z/uView.w,1.)))*.42;
 float leaf=max(vn(b*vec2(12.,34.)),vn(mat2(.3,.95,-.95,.3)*b*vec2(14.,38.)+7.));return bar*(1.-.86*smoothstep(.0,.10,leaf-1.04+thick));}
void main(){float z=textureLod(tS,uv,0.).r;vec2 P=uView.xy+uv*uView.zw,dir=normalize(uSun.xy);float tanE=uSun.z/length(uSun.xy);
 // the shadow of whatever stands between here and the window
 float occ=0.;for(int i=0;i<18;i++){float x=(float(i)+.6)/18.,t=.26*x*x+uPxU*1.2;vec2 u=uv+dir*t/uView.zw;float h=textureLod(tS,u,clamp(log2(t*.05/uPxU),0.,5.)).r,q=h-(z+.0009+t*tanE);occ=max(occ,q/(t*.075+.0013));}
 float ao=0.;for(int i=1;i<7;i++){float l=float(i),d=textureLod(tS,uv,l).r-z;ao+=max(0.,d)/(uPxU*exp2(l))*.36;}ao=exp(-min(ao,2.2)*1.25);
 float win=window(P-uSun.xy/uSun.z*z+uGo);
 // now and then something flies past
 if(uBird.w>0.){vec2 b=(P-uView.xy-uSun.xy/uSun.z*z*2.-uBird.xy)/uBird.w;b=mat2(.96,.28,-.28,.96)*b;float a=abs(b.x),wing=abs(b.y+uBird.z*a*.75-.42*a*a)-.17*(1.-a)*(1.-a*.3),tail=length(b*vec2(2.6,.75)-vec2(0,.12))-.24;win*=1.-.88*smoothstep(.06,-.04,min(wing+step(1.,a),tail));}
 o=vec4(1.-smoothstep(0.,1.,occ),ao,win,1.);}`;
export const LIGHT = `${PAGE}
out vec4 o;uniform sampler2D tS,tF,tH,tN,tC;uniform vec3 uSun,uLamp,uDay;uniform float uPxU;uniform vec4 uRa,uRb;
#define Z(d) texelFetch(tS,clamp(I+d,ivec2(0),M),0).r
vec3 body(vec2 f){return textureLod(tC,(f*47.+.5)/48.,0.).rgb;}
void main(){vec2 P=uView.xy+uv*uView.zw;ivec2 I=ivec2(gl_FragCoord.xy),M=textureSize(tS,0)-1;vec4 s=texelFetch(tS,I,0);float z=s.r;vec2 g=vec2(Z(ivec2(1,0))-Z(ivec2(-1,0)),Z(ivec2(0,1))-Z(ivec2(0,-1)))/(2.*uPxU);float wet=s.b;
 vec2 e=1./uView.zw*max(uPxU*2.5,.0035);vec2 gs=vec2(textureLod(tS,uv+vec2(e.x,0),1.5).r-textureLod(tS,uv-vec2(e.x,0),1.5).r,textureLod(tS,uv+vec2(0,e.y),1.5).r-textureLod(tS,uv-vec2(0,e.y),1.5).r)/(2.*max(uPxU*2.5,.0035));float thinCoat=1.-smoothstep(.55,.75,s.g);
 vec4 N1=texture(tN,P*1.9),N2=texture(tN,P.yx*5.3+.3);vec2 gp=g+(N1.xy*.0062+N2.xy*.0034);vec3 n=normalize(vec3(-gp,1.)),nl=normalize(vec3(-mix(g,gs,.65+.35*thinCoat*step(.001,wet)),1.));
 vec2 dir=normalize(uSun.xy);vec3 HA=textureLod(tH,uv,0.).rgb;float sh=HA.r,ao=HA.g,win=HA.b;
 vec3 SUN=vec3(1.,.85,.61)*1.24*uLamp,SKY=vec3(.64,.71,.90)*.62*uDay,ROOM=vec3(1.,.87,.74)*.23;
 // what a colour throws on the white beside it, near and further off
 vec4 b1=textureLod(tF,uv,log2(.026/uPxU)),b2=textureLod(tF,uv,log2(.085/uPxU));vec4 b0=textureLod(tF,uv,log2(.011/uPxU));vec3 c1=mix(body(b1.rg/b1.a),body(b0.rg/b0.a),smoothstep(.03,.25,b0.a)),c2=body(b2.rg/b2.a);float day=.30+.70*win;vec3 thrown=(c1*b1.a*.55+c2*b2.a*.45)*day;
 vec4 f1=texelFetch(tF,I,0);vec3 col=body(f1.rg/f1.a),bounce=vec3(.74,.71,.66)*day+thrown*.4;
 vec3 alb=vec3(.925,.905,.872)*(.945+.085*N1.z+.04*N2.z)*(1.-.62*f1.b);
 // colour that has been here before
 alb=mix(alb,alb*mix(vec3(1),col/max(max(col.r,col.g),col.b),.55),clamp(s.a,0.,1.));
 float rake=max(0.,dot(n,uSun))/uSun.z;vec3 cool=vec3(.200,.258,.420)*uDay*(1.-.25*n.y-.12*n.x)+vec3(.030,.024,.016);
 vec3 c=alb*(vec3(1.10,.990,.770)*uLamp*min(rake,1.5)*sh*mix(.13,1.,win)+cool*ao+thrown*.62*mix(ao,1.,.35));c*=mix(vec3(1),.42+.58*c1/max(c1.r,max(c1.g,c1.b)),.80*b1.a)*mix(vec3(1),.5+.5*c2/max(c2.r,max(c2.g,c2.b)),.34*b2.a);
 if(wet>0.){float t=s.g;vec3 b=max(col,vec3(.0015));vec3 thin=exp(log(b)*(t*1.18+.10));vec3 deepc=b;vec3 k=mix(thin,deepc*1.05,t*t*.5);
  float nd=dot(mix(nl,normalize(vec3(-g,1.)),thinCoat*.8),vec3(-.609,-.508,.609))/.609,wrap=max(0.,mix(nd,1.,.42))*mix(sh,1.,.18)*win;vec3 a2=(SKY*(.85-.25*nl.y)+ROOM)*mix(ao,1.,.5)+bounce*.30;
  // light goes in on one side and comes out, coloured, on the other
  float out1=clamp(dot(nl.xy,-dir)*1.3,0.,1.)*sh*win;vec3 lit=k*(SUN*wrap*.60+a2)+exp(log(b)*.62)*SUN*out1*.30*(1.-.4*t);
  vec3 r=vec3(2.*nl.z*nl.xy,2.*nl.z*nl.z-1.);float F=.035+.965*pow(1.-clamp(nl.z,0.,1.),5.);
  // the window, seen in the wet
  vec2 w=r.xy/max(r.z,.05)+(uv-.5)*vec2(uView.z/uView.w,1.)*vec2(.36,.5)-vec2(-.74,-.617);float rough=smoothstep(.07,mix(.55,.32,thinCoat),length(g-gs));w=mat2(.98,.18,-.18,.98)*w;vec2 e=abs(w);float fw=min(.5,max(length(dFdx(w)),length(dFdy(w)))),pane=smoothstep(.40+fw*.5,.34-fw*.5,e.x)*smoothstep(.56+fw*.5,.50-fw*.5,e.y)*mix(smoothstep(.018,.045,e.x)*smoothstep(.018,.045,abs(e.y-.19)),.75,min(1.,fw*12.))*step(0.,r.z)/(1.+fw*fw*14.)*(1.-thinCoat*smoothstep(.04,.2,fw));
  float rim=thinCoat*smoothstep(.010,.045,length(gs));rough=max(rough,rim);float glow=exp(-dot(w,w)*3.2)*.06,side=smoothstep(.55,.9,r.x)*smoothstep(.5,.0,abs(r.y))*.45;
  vec3 room=mix(vec3(.55,.52,.50),vec3(.78,.84,.95),clamp(-r.y*.6+.4,0.,1.))*.75;
  lit+=room*F*mix(ao,1.,.3)+vec3(1.,.96,.88)*(pane*smoothstep(.25,.52,t)*mix(2.3,.7,thinCoat)*(1.-rough)*mix(.25,1.,sh)+glow*(1.-.7*rough)+side*F*3.*(1.-rough)*(1.-rim))*mix(uLamp,vec3(1),.3);c=mix(c,lit,wet);}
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
