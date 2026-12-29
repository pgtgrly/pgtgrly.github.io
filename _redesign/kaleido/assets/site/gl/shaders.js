/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two pictures are made for every frame. CELL: what lies in the end cap, seen straight on. TUBE: that picture seen down the mirrors,
// one ray for every point of the screen, turned back by each mirror it meets on the way.
const HEAD = `#version 300 es
precision highp float;precision highp int;
#define sat(x) clamp(x,0.,1.)
float h11(float n){return fract(sin(n*91.345)*47453.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
`;
// the room at the far end: a ring of lamps behind the glass, black straight ahead, and a window behind your own head
const ROOM = `uniform vec4 uLamp;uniform vec3 uKey;
vec3 room(vec3 d){float s=length(d.xy),a=atan(d.y,d.x);
 if(d.z<0.){float r=smoothstep(.10,.30,s)*smoothstep(1.02,.80,s),g=.5+.5*sin(a*3.+uLamp.x),h=.5+.5*sin(a*7.-uLamp.x*1.7+s*9.);
  vec3 c=mix(uKey,vec3(.62,.82,1.25),smoothstep(-.7,.8,cos(a-2.3+uLamp.x*.3)));return c*r*(.25+1.9*g*g*(.35+.65*h))*1.5+uKey*.05;}
 vec2 q=d.xy-vec2(-.40,.46);float w=smoothstep(.20,.16,abs(q.x+q.y*.12))*smoothstep(.17,.13,abs(q.y))*(.35+.65*smoothstep(.012,.022,abs(q.x))*smoothstep(.010,.02,abs(q.y)));
 float k=smoothstep(.06,.03,abs(d.x-.62))*smoothstep(.55,.3,abs(d.y+.1));return vec3(1.,.97,.92)*w*5.+vec3(.55,.75,1.)*k*2.2+uKey*(.05+.12*smoothstep(-.9,.9,d.y))*smoothstep(1.,.2,s);}
float fres(float c,float f){return f+(1.-f)*pow(1.-sat(c),5.);}
`;
export const QUAD = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
// a thing: where it is, how big, how it is turned. The end cap may be turned too
export const THING = `#version 300 es
in vec2 p;uniform vec4 uO,uC;uniform vec2 uE;uniform float uPad;out vec2 q;out vec2 at;
void main(){q=p*uPad;vec2 w=uO.xy+vec2(q.x,-q.y)*uO.z;w=vec2(uC.z*w.x+uC.w*w.y,-uC.w*w.x+uC.z*w.y);at=w;gl_Position=vec4(w.x/uE.x,-w.y/uE.y,0,1);}`;

export const GEM = `${HEAD}${ROOM}
in vec2 q;in vec2 at;out vec4 o;uniform vec4 uP[26];uniform int uN,uDeep;uniform mat3 uR;uniform vec3 uCol;uniform float uIor,uLit,uPx,uSeed;uniform sampler2D tBack;uniform vec2 uE;
vec3 look(vec3 d){vec3 w=uR*d;return room(w)+(w.z<0.?texture(tBack,vec2(at.x+w.x*90.,-at.y+w.y*90.)/uE*.5+.5,4.5).rgb*.55:vec3(0));}
void main(){vec3 O=transpose(uR)*vec3(q,3.),D=transpose(uR)*vec3(0,0,-1);float a=-1e9,b=1e9;vec3 N=vec3(0,0,1);
 for(int i=0;i<uN;i++){float dn=dot(D,uP[i].xyz),t=(uP[i].w-dot(O,uP[i].xyz))/dn;if(abs(dn)<1e-5){if(dot(O,uP[i].xyz)>uP[i].w)a=1e9;continue;}if(dn<0.){if(t>a){a=t;N=uP[i].xyz;}}else b=min(b,t);}
 float cov=sat((b-a)/(uPx*2.2)+.1);float r=length(q);if(b<=a){float sh=smoothstep(1.35,.7,length(q-vec2(.05,-.08)))*.55;o=vec4(0,0,0,sh);return;}
 vec3 P=O+D*a,Nw=uR*N;float F=fres(-dot(D,N),.07);vec3 c=room(reflect(vec3(0,0,-1),Nw))*F*1.3;vec3 sig=-log(uCol+.004)*.62,A=vec3(1.-F);vec3 d=refract(D,N,1./uIor);
 for(int k=0;k<5;k++){if(k>=uDeep)break;float t=1e9;vec3 n=vec3(0);for(int i=0;i<uN;i++){float dn=dot(d,uP[i].xyz);if(dn>1e-4){float s=(uP[i].w-dot(P,uP[i].xyz))/dn;if(s<t&&s>1e-4){t=s;n=uP[i].xyz;}}}if(t>9.)break;P+=d*t;A*=exp(-sig*t);
  vec3 e=refract(d,-n,uIor);float f=1.;if(dot(e,e)>.01){f=fres(dot(d,n),.07);if(k<2){vec3 e1=refract(d,-n,uIor*.985),e2=refract(d,-n,uIor*1.022);vec3 m=look(e),m1=dot(e1,e1)>.01?look(e1):m,m2=dot(e2,e2)>.01?look(e2):m;c+=A*(1.-f)*vec3(m1.r,m.g,m2.b);}else c+=A*(1.-f)*look(e);}A*=f;d=reflect(d,n);}
 c+=A*look(d)*.8;c+=uCol*uCol*.055;o=vec4(c*uLit*cov,cov);}`;

export const BEAD = `${HEAD}${ROOM}
in vec2 q;in vec2 at;out vec4 o;uniform mat3 uR;uniform vec3 uCol,uCol2;uniform float uLit,uPx,uKind,uSeed;uniform sampler2D tBack;uniform vec2 uE;
vec3 look(vec3 w){return room(w)+(w.z<0.?texture(tBack,vec2(at.x+w.x*60.,-at.y+w.y*60.)/uE*.5+.5,4.5).rgb*.5:vec3(0));}
void main(){float r=length(q),cov=sat((1.-r)/(uPx*1.4)+.5);if(r>1.){float sh=smoothstep(1.4,.75,length(q-vec2(.05,-.09)))*.55;o=vec4(0,0,0,sh*(1.-cov));if(cov<=0.)return;}
 float z=sqrt(max(0.,1.-r*r));vec3 N=normalize(vec3(q,z+.001)),V=vec3(0,0,1),L=transpose(uR)*N;float F=fres(N.z,.05);vec3 c;vec3 R=reflect(-V,N);
 float hole=length(L.xy)-.23;hole=min(hole,length((transpose(uR)*reflect(-V,-N)).xy)*9.);
 if(uKind<.5){vec3 d=refract(-V,N,1./1.5);float t=-2.*dot(N,d);vec3 P=N+d*t,E=refract(d,-P,1.5);vec3 s=exp(log(uCol+.004)*t*.75);c=look(normalize(E))*s*1.25;vec3 M=transpose(uR)*(N+d*t*.5);float w=sin(atan(M.y,M.x)*3.+M.z*5.);c=mix(c,uCol2*(.12+.9*room(vec3(M.xy*.6,-.7))),smoothstep(.55,.75,w)*smoothstep(.75,.6,length(M)));}
 else if(uKind<1.5){float a=atan(L.y,L.x),b=sin(a*6.+L.z*2.2*sin(uSeed*9.));vec3 k=mix(uCol,uCol2,smoothstep(-.12,.12,b));vec3 l=normalize(vec3(-.5,.6,.65));c=k*(.10+1.05*sat(dot(N,l))+.35*pow(1.-N.z,2.)*uKey);}
 else{vec3 l=normalize(vec3(-.5,.6,.65));float n=sat(dot(N,l)*.6+.45);c=mix(vec3(.93,.88,.82),.6+.4*cos(6.28*(N.z*1.1+vec3(0,.33,.67))),.28)*n*(.35+.8*n);c*=mix(vec3(1),uCol*1.4+.3,.35);}
 if(uKind>.5){float g=smoothstep(.0,-.05,length(L.xy)-.20);c*=1.-.93*g;c*=1.-.35*smoothstep(.12,.0,abs(length(L.xy)-.22));}
 c+=room(R)*F*1.35;o=mix(o,vec4(c*uLit,1.),cov);}`;

export const BAKED = `${HEAD}${ROOM}
in vec2 q;in vec2 at;out vec4 o;uniform sampler2D tA,tB,tBack;uniform vec4 uUV;uniform vec4 uTurn;uniform vec3 uCol;uniform float uLit,uPx,uHot,uT,uSeed,uTall,uFlip;uniform vec2 uE;
// uFlip: 1, or -1 for its mirror image, or in between while it goes round like a coin. uTurn: cos, sin, and a lean out of the page
vec3 look(vec3 w,float l){return room(w)+(w.z<0.?texture(tBack,vec2(at.x+w.x*80.,-at.y+w.y*80.)/uE*.5+.5,l).rgb*.6:vec3(0));}
vec2 cell(vec2 p){return uUV.xy+(clamp(p,-.992,.992)*vec2(.5,-.5)+.5)*uUV.z;}
void main(){vec2 sq=vec2(1./uFlip,1./uTall)/max(vec2(.22),cos(uTurn.zw));vec2 r=vec2(uTurn.x*q.x+uTurn.y*q.y,-uTurn.y*q.x+uTurn.x*q.y),p=r*sq;vec2 sp=(r-vec2(uTurn.x*.05+uTurn.y*-.09,-uTurn.y*.05+uTurn.x*-.09))*sq*.96;
 float sh=max(abs(sp.x),abs(sp.y))<1.?textureLod(tA,cell(sp),3.6+log2(float(textureSize(tA,0).x)*uUV.z/256.)).a*.62:0.;if(max(abs(p.x),abs(p.y))>1.){o=vec4(0,0,0,sh);return;}
 vec2 uv=cell(p);vec4 a=texture(tA,uv);if(a.a<.02){o=vec4(0,0,0,sh);return;}vec4 b=texture(tB,uv);vec2 jt=vec2(h21(gl_FragCoord.xy),h21(gl_FragCoord.yx+7.3))-.5;int m=int(texelFetch(tB,ivec2(uv*vec2(textureSize(tB,0))+jt),0).a*255./32.+.5);
 vec3 n=vec3(a.xy*2.-1.004,0);n.x*=sign(uFlip);if(m==2){vec2 g=vec2(p.x+p.y*uTall,p.x-p.y*uTall)*3.3;g=fract(g)-.5;vec2 k=abs(g.x)>abs(g.y)?vec2(sign(g.x),0):vec2(0,sign(g.y));n.xy=n.xy*.72+vec2(k.x+k.y,k.x-k.y)*.707*.34*smoothstep(.035,.012,uPx);}n.xy+=sin(uTurn.zw)*vec2(1,1);n.z=sqrt(max(.03,1.-dot(n.xy,n.xy)));n=normalize(n);vec3 N=vec3(uTurn.x*n.x-uTurn.y*n.y,uTurn.y*n.x+uTurn.x*n.y,n.z);vec3 col=b.rgb*b.rgb,V=vec3(0,0,1),R=reflect(-V,N),l=normalize(vec3(-.46,.56,.68)),c;float h=a.z,nv=N.z,dl=sat(dot(N,l)),ao=mix(.55,1.,sat(h*5.+.3));
 if(m==1){vec3 e=room(R)*.9+room(vec3(R.xy*1.0,-abs(R.z)-.1))*.55;float br=.5+.5*ns(r*vec2(9.,160.));c=mix(col,vec3(1),pow(1.-nv,4.)*.6)*(e*(.8+.3*br)+dl*dl*.55*uKey+.05)*ao;}
 else if(m==2){vec3 d=refract(-V,N,1./1.62);float t=(h+.10)/max(.3,-d.z);vec3 e=refract(d,vec3(0,0,1),1.62);if(dot(e,e)<.01)e=vec3(d.xy*1.5,-.35);vec3 d2=refract(-V,N,1./1.70);vec3 e2=refract(d2,vec3(0,0,1),1.70);if(dot(e2,e2)<.01)e2=vec3(d2.xy*1.5,-.35);vec3 tr=exp(log(uCol+.004)*t*2.4);vec3 L1=min(look(normalize(e),4.),2.),L2=min(look(normalize(e2),4.),2.);c=vec3(L1.r,mix(L1.g,L2.g,.5),L2.b)*tr;c=c*(.10+c*.26)+uCol*(.09+.42*pow(dl,5.))*uKey*.62;c+=room(R)*fres(nv,.08)*1.2;}
 else if(m==3){c=col*(.09+1.02*dl+.16*(1.-nv))*mix(vec3(1),uKey,.6)*ao+room(R)*fres(nv,.05)*1.1;}
 else if(m==4){float ph=nv*1.6+dot(N.xy,vec2(1.7,1.1))+uSeed+h;vec3 k=.5+.5*cos(6.283*(ph*1.4+vec3(0.,.33,.67)));c=(k*k*1.2+.04)*(.12+room(R)*.75+pow(sat(dot(R,l)),6.)*2.4)*mix(vec3(1),col*1.5,.4);}
 else if(m==5){float w=dl*.8+.18;c=col*w*1.1+col*uKey*pow(1.-nv,2.)*.3+vec3(.2,.5,.6)*pow(sat(dot(R,l)),4.)*.25*col.g;}
 else{c=col*(.05+.95*dl)+room(R)*fres(nv,.055)*1.25+pow(sat(dot(R,l)),60.)*1.4;}
 if(uHot>0.){vec2 s=uUV.w>1.5?vec2(.47,.52):vec2(.76,.68);float g=length(p-s);c+=vec3(3.4,1.5,.35)*uHot*exp(-g*g*16.)+vec3(6.,4.,1.6)*uHot*exp(-g*g*150.);}
 float A=a.a;o=vec4(c*uLit*A,A+sh*(1.-A));}`;

// what is behind the things: black oil with a little colour in it, and flakes that catch the lamp
export const OIL = `${HEAD}
in vec2 uv;out vec4 o;uniform vec2 uE;uniform vec4 uC,uOil,uCalm;uniform float uT,uDpr;uniform vec3 uKey;
void main(){vec2 w=(uv*2.-1.)*uE*vec2(1,-1);w=vec2(uC.z*w.x-uC.w*w.y,uC.w*w.x+uC.z*w.y);float f=ns(w*.0042+uOil.xy)*.6+ns(w*.0095-uOil.yx*1.7)*.4;vec3 c=mix(vec3(.010,.0015,.007),vec3(.002,.004,.017),smoothstep(.3,.7,f));c+=vec3(.035,.004,.012)*pow(sat(f*1.4-.5),2.);vec2 aw=abs(w-uCalm.xy)-uCalm.zw;float free=uCalm.z>1.?smoothstep(4.,26.,length(max(aw,0.))):1.;
 float ca=cos(uOil.z),sa=sin(uOil.z);vec2 g=vec2(ca*w.x+sa*w.y,-sa*w.x+ca*w.y)+uOil.xy*vec2(120.,60.);for(int k=0;k<2;k++){float S=k==0?31.:47.;vec2 i=floor(g/S),q=(fract(g/S)-.5)*S;float h=h21(i+float(k)*17.);vec2 j=(vec2(h21(i+3.1),h21(i+7.7))-.5)*S*.7;float tw=sin(uT*(.6+h*1.6)+h*40.+uOil.z*9.);float r=(.5+h*.7);c+=mix(uKey,vec3(1.,.75,.35),h)*smoothstep(r+.8/uDpr,r-.3,length(q-j))*pow(sat(tw),10.)*step(.45,h)*.9*free;}
 o=vec4(c,1);}`;

// down the tube
export const TUBE = `${HEAD}
in vec2 uv;out vec4 o;uniform vec2 uR,uE,uMid;uniform vec4 uW[8];uniform int uN;uniform float uH,uHole,uCrack,uT,uOpen,uSoft,uRound,uText,uPage,uTexK;uniform vec2 uPhi,uPg;uniform vec4 uHit;uniform sampler2D tC,tT,tP;uniform vec2 uTx;
vec3 cellAt(vec2 p,float l,float k){vec3 c;if(uPage>.5){vec2 u=(p+uPg)/vec2(textureSize(tP,0))*uTexK*1.6;c=textureLod(tP,u+.5,l).rgb;c*=c;c*=.62;}else c=textureLod(tC,vec2(p.x,-p.y)/uE*.5+.5,l).rgb;
 if(uText>.0&&k>.5){vec2 w=vec2(uPhi.x*p.x-uPhi.y*p.y,uPhi.y*p.x+uPhi.x*p.y);vec2 u=w/uTx+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 t=textureLod(tT,u,max(0.,l))*.42;c=c*(1.-t.a*uText)+t.rgb*t.rgb*uText*.8;}}return c;}
void main(){vec2 s=(vec2(uv.x,1.-uv.y)*uR-uMid);float rr=length(s);vec2 q=vec2(uPhi.x*s.x+uPhi.y*s.y,-uPhi.y*s.x+uPhi.x*s.y);
 vec3 P=vec3(0,0,uH),D=normalize(vec3(q,-uH));float lit=1.,k=0.;vec3 tint=vec3(1);float seam=1.;bool out_=false;float path=0.;vec2 crk=vec2(0);
 for(int b=0;b<15;b++){float t=-P.z/D.z;if(D.z>=-1e-4)t=1e9;int hit=-1;
  if(uRound>0.){float A=dot(D.xy,D.xy),B=dot(P.xy,D.xy),C=dot(P.xy,P.xy)-uRound*uRound;float u=(-B+sqrt(max(0.,B*B-A*C)))/max(A,1e-9);if(u<t){t=u;hit=20;}}
  else for(int i=0;i<uN;i++){float dn=dot(D.xy,uW[i].xy);if(dn>1e-6){float u=(uW[i].z-dot(P.xy,uW[i].xy))/dn;if(u<t&&u>1e-3){t=u;hit=i;}}}
  if(t>1e8){out_=true;break;}P+=D*t;path+=t;if(hit<0)break;vec3 n;
  if(hit==20){n=vec3(normalize(P.xy),0);seam*=smoothstep(.0,1.,P.z/(length(D.xy)*uH*.004+.6)*.5+.35);}
  else{n=vec3(uW[hit].xy,0);float g=1e9;for(int i=0;i<uN;i++)if(i!=hit)g=min(g,uW[i].z-dot(P.xy,uW[i].xy));float w=.8+uSoft;seam*=mix(.25,1.,smoothstep(w*.4,w*1.6,g));float zz=P.z*length(D.xy)/max(.001,-D.z);seam*=mix(.30,1.,smoothstep(.3,1.5+uSoft,zz));
   if(uCrack>0.){vec2 m=vec2(dot(P.xy,vec2(-uW[hit].y,uW[hit].x)),P.z)*.012+float(hit)*7.3;vec2 c0=floor(m);float d1=9.,d2=9.;vec2 id=c0;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=c0+vec2(x,y),z=c+vec2(h21(c),h21(c+9.7));float e=distance(m,z);if(e<d1){d2=d1;d1=e;id=c;}else d2=min(d2,e);}n=normalize(n+(vec3(h21(id+1.3),h21(id+4.1),h21(id+6.6))-.5)*uCrack*.34);seam*=mix(1.,smoothstep(.0,.07,d2-d1),sat(uCrack*1.5));}}
  D=reflect(D,n);k+=1.;tint*=vec3(.915,.935,.925);if(b==14)out_=true;}
 vec3 c=vec3(0);if(!out_){vec2 p=P.xy;vec2 dx=dFdx(p),dy=dFdy(p);float l=.5*log2(max(1e-6,min(dot(dx,dx),dot(dy,dy))))+uHit.w;c=cellAt(p,clamp(l,0.,5.),k);}
 c*=tint*mix(.35,1.,seam)*seam;c*=mix(1.,k<.5?1.:.03,uOpen);
 float e=smoothstep(uHole,uHole*.80,rr);c*=e*mix(1.,.62,smoothstep(uHole*.25,uHole,rr));
 o=vec4(c,1);}`;

export const DOWN = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tI;uniform vec2 uPx;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 q=(vec2(i&1,i>>1)-.5)*uPx;c+=min(texture(tI,uv+q).rgb,vec3(12));}o=vec4(c*.25,1);}`;
export const LOOK = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tI,tG;uniform vec2 uR,uMid;uniform float uT,uFlash,uStill,uHole;uniform vec4 uCalm;
void main(){vec3 c=texture(tI,uv).rgb;vec3 g=textureLod(tG,uv,1.).rgb*.30+textureLod(tG,uv,2.5).rgb*.32+textureLod(tG,uv,4.).rgb*.24+textureLod(tG,uv,5.5).rgb*.16;vec2 s=vec2(uv.x,1.-uv.y)*uR-uMid;vec2 a=abs(s-uCalm.xy)-uCalm.zw;float calm=smoothstep(60.,0.,length(max(a,0.)));c+=max(vec3(0),g-.05)*.34*(1.-.75*calm*step(1.,uCalm.z));
 c+=vec3(1.,.62,.28)*uFlash*exp(-dot(s,s)/(uHole*uHole*.25));c*=1.18;float L=dot(c,vec3(.25,.6,.15));c=max(vec3(0),mix(vec3(L),c,1.10));c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(sat(c),vec3(1./2.2));c=c*c*(3.-2.*c)*.35+c*.65;c+=(h21(uv*uR+fract(uT*(1.-uStill))*91.)-.5)*.018;o=vec4(c,1);}`;
