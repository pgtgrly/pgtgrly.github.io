// The room. It is worked out once, by following rays through solid shapes, and what is kept is not a picture but how much of
// each light reaches every spot: the television, the lamp, the street outside. So the room can answer the programme every frame.
export const VERT =
  '#version 300 es\nin vec2 p;uniform vec4 uBox;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(mix(uBox.xy,uBox.zw,uv)*2.-1.,0.,1.);}';
export const HEAD = `#version 300 es
precision highp float;precision highp int;in vec2 uv;
#define PI 3.14159265
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
const SOLID = `
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float b2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cy(vec3 p,float r,float h){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(ra,rb,t);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
`;
// the camera stands straight in front, so the picture tube is a true rectangle and real words can sit on it
const CAM = `uniform vec2 uR,uC;uniform float uK,uD;uniform vec2 uEye;
vec3 eye(){return vec3(uEye,uD);}vec3 ray(vec2 px){return normalize(vec3((px.x-uC.x)/uK,-(px.y-uC.y)/uK,0.)-eye());}
`;
export const BAKE =
  HEAD +
  SOLID +
  CAM +
  `
uniform float uSeed,uPh;uniform vec4 uArea;uniform vec4 uRem;uniform vec4 uKeys[15];
layout(location=0)out vec4 oA;layout(location=1)out vec4 oB;layout(location=2)out vec4 oC;layout(location=3)out vec4 oD;
const vec3 WL=vec3(-.572,.436,.695);const vec3 LAMP=vec3(.655,.035,-.37);
float glassZ(vec2 p){return -.030+.026*(1.-.5*p.x*p.x/.1024-.5*p.y*p.y/.0576);}
float gId;
float tv(vec3 p){float b=bx(p-vec3(0.,-.0425,-.26),vec3(.385,.3275,.26),.026);if(b>.12)return b;
 float back=bx(p-vec3(0.,-.03,-.44),vec3(.26,.23,.14),.05);float face=b2(p.xy-vec2(0.,-.0425),vec2(.364,.3065),.02);b=max(b,-max(face,-p.z-.010));
 float h=b2(p.xy,vec2(.322,.242)+max(p.z+.034,0.)*.62,.052+max(p.z+.03,0.)*.5);b=max(b,-max(h,-p.z-.2));
 b=min(b,cy(p-vec3(.300,-.314,-.002),.0185,.013));b=min(b,cy(p-vec3(.240,-.314,-.002),.0185,.013));b=min(b,cy(p-vec3(.196,-.314,-.008),.004,.004));
 b=min(b,bx(p-vec3(-.30,-.378,-.09),vec3(.02,.008,.04),.004));b=min(b,bx(p-vec3(.30,-.378,-.09),vec3(.02,.008,.04),.004));return min(b,back);}
float ant(vec3 p){float d=bx(p-vec3(-.17,.298,-.30),vec3(.05,.014,.035),.012);d=min(d,cap(p,vec3(-.19,.30,-.30),vec3(-.44,.74,-.36),.0032,.0016));return min(d,cap(p,vec3(-.15,.30,-.30),vec3(.06,.78,-.36),.0032,.0016));}
float stand(vec3 p){float t=bx(p-vec3(0.,-.408,-.17),vec3(1.5,.022,.50),.009);float b=bx(p-vec3(0.,-.78,-.19),vec3(1.46,.35,.47),.006);float g=min(abs(p.x-.0),min(abs(p.x-.52),abs(p.x+.52)));if(p.z>.2)b+=.006*smoothstep(.007,.002,g);float kn=length(vec3(abs(abs(p.x)-.26)-.0,p.y+.60,p.z-.293)*vec3(1.,1.,1.))-.017;return min(min(t,b),kn);}
float lamp(vec3 p){vec3 q=p-vec3(LAMP.x,0.,LAMP.z);float d=length(q*vec3(1.,1.12,1.)-vec3(0.,-.335,0.))-.072;d=sm(d,cap(q,vec3(0.,-.26,0.),vec3(0.,-.04,0.),.012,.009),.05);d=min(d,bx(q-vec3(0.,-.382,0.),vec3(.05,.006,.05),.005));return d;}
float shade(vec3 p){vec3 q=p-LAMP;float r=mix(.158,.098,clamp((q.y+.115)/.23,0.,1.));return max(abs(length(q.xz)-r)*.96-.002,abs(q.y)-.115);}
float plant(vec3 p){vec3 q=p-vec3(-.70,-.385,-.42);if(length(q-vec3(0.,.28,0.))>.52)return length(q-vec3(0.,.28,0.))-.42;float d=max(length(q.xz)-mix(.055,.082,clamp(q.y/.13,0.,1.)),abs(q.y-.065)-.065);
 for(int i=0;i<9;i++){float f=float(i),a=f*2.4+.5,l=.30+.24*h1(f*3.1),b=.16+.30*h1(f*7.7);vec3 e=vec3(cos(a)*b,.10+l,sin(a)*b*.6),m=vec3(cos(a)*b*.25,.10+l*.62,sin(a)*b*.2),s=vec3(cos(a)*.02,.1,sin(a)*.02);vec3 n=normalize(vec3(-sin(a)-.35,0.,cos(a)*.6));float t=clamp((q.y-.1)/l,0.,1.);vec3 c=mix(mix(s,m,t),mix(m,e,t),t);vec3 w=q-c;if(t>0.&&t<1.)w.y=0.;float wd=.026*sqrt(max(t*(1.-t)*4.,.0))+.002;float x=dot(w,n);w-=n*clamp(x,-wd,wd);d=min(d,(length(w)-.0022)*.55);}return d;}
float books(vec3 p){vec3 q=p-vec3(-.60,-.366,-.02);if(length(q)>.36)return length(q)-.26;float d=bx(q,vec3(.125,.019,.085),.003);vec3 r=q-vec3(.008,.036,0.);r.xz=rot(.16)*r.xz;d=min(d,bx(r,vec3(.115,.016,.08),.003));r=q-vec3(-.01,.066,.004);r.xz=rot(-.1)*r.xz;return min(d,bx(r,vec3(.105,.0135,.078),.003));}
float mug(vec3 p){vec3 q=p-vec3(.545,-.386,.10);if(length(q)>.16)return length(q)-.08;float r=length(q.xz);float d=max(abs(r-.036)-.0028,abs(q.y-.043)-.043);d=min(d,max(r-.036,abs(q.y-.036)-.036));vec3 h=q-vec3(.043,.043,0.);return min(d,length(vec2(length(h.xy*vec2(1.15,.9))-.021,h.z))-.0046);}
float remote(vec3 p){if(uRem.z<=0.)return 9.;vec3 q=p-vec3(uRem.xy,uPh>.5?.42:.10);return bx(q,vec3(uRem.zw,.012),.011);}
float map(vec3 p){float d=p.z+.68,e;gId=0.;e=stand(p);if(e<d){d=e;gId=1.;}e=tv(p);if(e<d){d=e;gId=2.;}e=ant(p);if(e<d){d=e;gId=3.;}e=lamp(p);if(e<d){d=e;gId=4.;}e=shade(p);if(e<d){d=e;gId=5.;}if(uPh<.5){e=plant(p);if(e<d){d=e;gId=6.;}e=books(p);if(e<d){d=e;gId=7.;}}e=mug(p);if(e<d){d=e;gId=8.;}e=remote(p);if(e<d){d=e;gId=9.;}return d;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
float dark(vec3 p,vec3 d,float far,float k){float t=.012,s=1.;for(int i=0;i<26;i++){float h=map(p+d*t);if(gId==5.)h=max(h,.02);s=min(s,k*h/t+.02);t+=clamp(h,.008,.07);if(s<.01||t>far)break;}s=clamp(s,0.,1.);return s*s*(3.-2.*s);}
vec3 grain(vec2 p,vec3 a,vec3 b){p.y+=.03*vn(p*vec2(1.4,6.))+.012*vn(p*vec2(5.,30.));float r=fb(vec2(p.x*1.6,p.y*46.)),f=vn(vec2(p.x*9.,p.y*420.));return mix(a,b,smoothstep(.22,.78,r))*(.78+.3*f);}
void main(){vec2 px=mix(uArea.xy,uArea.zw,uv);vec3 ro=eye(),rd=ray(px),p;float t=max((ro.z-.62)/max(-rd.z,.01),.0),h=1.;int n=0;for(;n<130;n++){p=ro+rd*t;h=map(p);if(h<.0004*t||t>7.)break;t+=h*.86;}map(p);float id=gId;
 // the front of the tube
 bool tube=false;vec3 q=vec3(0.);{float s=(ro.z+.01)/-rd.z;for(int i=0;i<5;i++){q=ro+rd*s;s-=(q.z-glassZ(q.xy))/rd.z;}q=ro+rd*s;if(s<t&&b2(q.xy,vec2(.335,.255),.06)<0.)tube=true;}
 oA=vec4(0.);oB=vec4(0.);oC=vec4(0.);oD=vec4(0.);
 if(tube){oD=vec4(q.x/.64+.5,q.y/.48+.5,1.,0.);oC=vec4(0.,0.,0.,1.);return;}
 vec3 N=nor(p,.0007),al=vec3(.2),n0=N;float ro_=.6,sp=.04,em=0.;
 if(id<.5){vec2 w=p.xy;vec2 g=vec2(w.x/.125,w.y/.17);g.x+=mod(floor(g.y),2.)*.5;vec2 f=fract(g)-.5;f*=vec2(.125,.17);float a=length(f*vec2(1.,.72));float pat=smoothstep(.0035,.0015,abs(a-.048))+smoothstep(.003,.001,abs(a-.040))*.7+smoothstep(.016,.013,length(f*vec2(1.3,.6)));vec2 f2=abs(f)-vec2(.0625,.085);pat+=smoothstep(.014,.011,abs(f2.x)+abs(f2.y));al=mix(vec3(.155,.125,.088),vec3(.285,.205,.115),clamp(pat,0.,1.)*.62)*(.86+.28*fb(w*vec2(3.,2.)));al*=.92+.16*vn(w*vec2(700.,190.));sp=.03;}
 else if(id<1.5){bool top=N.y>.6;al=grain(top?p.xz*vec2(1.,1.)+3.:p.xy+vec2(floor((p.x+3.)/.52)*3.1,1.),vec3(.085,.034,.014),vec3(.30,.135,.052));ro_=.18;sp=top?.06:.045;if(length(vec3(abs(abs(p.x)-.26),p.y+.60,p.z-.293))<.0185){al=vec3(.72,.46,.17);sp=.5;ro_=.3;}
  if(top){float ring=abs(length(p.xz-vec2(.40,.17))-.036);al*=1.-.18*smoothstep(.003,.001,ring);}}
 else if(id<2.5){float face=b2(p.xy-vec2(0.,-.0425),vec2(.364,.3065),.02);bool front=p.z>-.035&&face<.001;if(front){al=vec3(.016,.015,.015)*(1.+.3*vn(p.xy*900.));ro_=.28;sp=.045;vec2 s=p.xy;
   if(s.y<-.268&&p.z<-.004&&s.x<-.05&&s.x>-.345&&s.y>-.352){float l=abs(fract(s.x/.0088)-.5);if(l<.27){al*=.12;sp=0.;}}
   if(s.y<-.27&&length(s-vec2(.300,-.314))<.0195||s.y<-.27&&length(s-vec2(.240,-.314))<.0195){vec2 o=s-vec2(s.x>.27?.300:.240,-.314);float a=atan(o.y,o.x),r=length(o);al=vec3(.55,.52,.47);sp=.5;ro_=.35;if(p.z<.008)N=normalize(N+vec3(o/r,0.)*.5*sin(a*40.));else{N=normalize(vec3(o.yx*vec2(-1.,1.)/max(r,.001)*.12*sin(r*2600.),1.));if(abs(o.x*(s.x>.27?.8:-.3)+o.y*.6)<.0016&&dot(o,vec2(s.x>.27?-.6:.9,.8))>0.)al=vec3(.03);}}
   if(length(s-vec2(.196,-.314))<.0052){al=vec3(.6,.02,.01);em=.35;}
   vec2 m=s-vec2(.09,-.314);float rr=length(m);if(rr<.0165){al=vec3(.70,.66,.58);sp=.4;ro_=.3;if(rr>.0145)N=normalize(vec3(m/rr,.8));for(int i=0;i<3;i++){float a=float(i)*PI/3.;vec2 u=vec2(cos(a),sin(a));if(abs(dot(m,vec2(-u.y,u.x)))<.0021&&abs(dot(m,u))<.010)al=vec3(.72,.17,.03);}}
  }else{bool sd=abs(N.x)>.6;al=grain(sd?p.zy:p.xy*vec2(1.,1.)+vec2(0.,p.z),vec3(.075,.028,.012),vec3(.34,.15,.058));ro_=.22;sp=.05;if(p.z<-.36&&abs(p.y)<.24&&p.y<.27)al*=1.;}}
 else if(id<3.5){al=p.y>.316?vec3(.72,.70,.66):vec3(.02);sp=p.y>.316?.6:.05;ro_=.2;}
 else if(id<4.5){vec3 l=p-vec3(LAMP.x,0.,LAMP.z);al=l.y<-.235?mix(vec3(.05,.13,.125),vec3(.10,.23,.20),fb(vec2(atan(l.z,l.x)*3.,l.y*30.))):vec3(.6,.4,.16);sp=l.y<-.235?.09:.5;ro_=.12;}
 else if(id<5.5){float a=atan(p.z-LAMP.z,p.x-LAMP.x),y=p.y-LAMP.y;al=vec3(.62,.50,.34);em=mix(.26,1.,smoothstep(.135,-.02,abs(y+.035)))*(.93+.07*sin(a*150.))*(.95+.05*vn(vec2(a*60.,y*900.)));if(abs(y)>.108)em*=.35;sp=0.;}
 else if(id<6.5){if(p.y<-.252&&length((p-vec3(-.70,0.,-.42)).xz)<.09){al=vec3(.34,.13,.07)*(.8+.4*vn(p.xy*90.));}else{al=mix(vec3(.030,.085,.026),vec3(.085,.17,.045),vn(p.xy*30.));sp=.05;ro_=.35;}}
 else if(id<7.5){float y=p.y+.366;vec3 c=y<.019?vec3(.27,.045,.03):y<.053?vec3(.055,.12,.14):vec3(.42,.30,.12);bool pg=abs(N.x)>.7&&false;al=c*(.8+.3*vn(p.xy*400.));if(N.z>.7&&fract(p.x*4.+floor(y*30.)*.37)<.45&&abs(fract(y/.0345+.05)-.5)<.12)al=mix(al,vec3(.7,.55,.28),.7);}
 else if(id<8.5){al=vec3(.62,.58,.50);sp=.07;ro_=.12;vec3 g=p-vec3(.545,-.386,.10);if(length(g.xz)<.0335&&g.y<.075){al=vec3(.17,.06,.018);sp=.05;}else if(abs(g.y-.035)<.009)al=vec3(.60,.12,.035);}
 else{al=vec3(.019,.018,.020)*(1.+.25*vn(p.xy*1500.));ro_=.35;sp=.045;if(N.z>.6){for(int i=0;i<15;i++){vec4 k=uKeys[i];if(k.z<=0.)continue;vec2 m=p.xy-k.xy;float d=b2(m,k.zw,min(k.w*.42,.0055));if(d<.0022){float r=clamp(-d/.0032,0.,1.);vec2 g=vec2(b2(m+vec2(.0002,0.),k.zw,min(k.w*.42,.0055))-d,b2(m+vec2(0.,.0002),k.zw,min(k.w*.42,.0055))-d)/.0002;if(d>0.)al*=.25;else{N=normalize(vec3(g*(1.-r)*1.1,1.));al=i<9?vec3(.058,.057,.062):i==11?vec3(.30,.052,.012):i==14?vec3(.052,.075,.085):vec3(.085,.083,.088);sp=.035;ro_=.5;}}}}}
 vec3 V=-rd,P=p+N*.002;
 // how much of the tube's light arrives here, left half and right half
 vec2 tl=vec2(0.);for(int i=0;i<2;i++){for(int j=0;j<2;j++){vec3 s=vec3((i==0?-1.:1.)*(.09+.13*float(j)),(j==0?.10:-.12),.004)-P;float d2=dot(s,s);vec3 d=s/sqrt(d2);float c=max(dot(N,d),0.),e=max(-d.z*-1.*-1.,0.);e=max(-d.z,0.);if(c*e>0.){float f=c*e/(d2+.02)*.085;if(j==1||i==0)f*=1.;vec3 H=normalize(d+V);f+=sp*pow(max(dot(N,H),0.),mix(240.,14.,ro_))*e*1.2/(max(dot(al,vec3(.33)),.03));tl[i]+=f*dark(P,d,sqrt(d2)-.03,14.);}}}
 float ao=1.;for(int i=1;i<6;i++){float r=.012*float(i*i)*.5+.004;ao-=max(0.,r-map(P+N*r))/r*(.26/float(i)+.05);}ao=clamp(ao,0.,1.);
 // everything the picture throws forward comes back off the rest of the room, softly
 float bounce=ao*(.32+.68*max(dot(N,normalize(vec3(0.,.22,1.))),0.));
 vec3 ld=LAMP+vec3(0.,-.03,0.)-P;float l2=dot(ld,ld);vec3 ln=ld/sqrt(l2);float lm=0.;{float up=smoothstep(.02,.16,ln.y>0.?-ln.y:ln.y);float side=.11;vec3 a=LAMP-P;float el=(P.y-LAMP.y)/max(length((P-LAMP).xz),.001);float cone=smoothstep(.55,1.1,abs(el+.03))*1.;float k=mix(side,1.25,cone);float c=max(dot(N,ln),0.);float s=dark(P,ln,sqrt(l2)-.17,10.);lm=k*(c+.06*ao)*s/(l2*9.+.10);vec3 H=normalize(ln+V);lm+=s*k*sp*pow(max(dot(N,H),0.),mix(200.,12.,ro_))/(l2*4.+.1)/max(dot(al,vec3(.33)),.03);if(id>4.5&&id<5.5)lm=0.;}
 // a street light through a wet window: which pane, and where in it
 vec3 U=normalize(cross(vec3(0,1,0),WL)),W=cross(WL,U);vec2 wv=vec2(dot(P,U),dot(P,W))-vec2(uPh>.5?-.60:-.84,uPh>.5?.52:.30);float win=0.;{vec2 a=abs(wv);float o=b2(wv,vec2(.31,.43),.01),bars=min(abs(wv.x),abs(abs(wv.y)-.145));win=smoothstep(.022,-.022,o)*smoothstep(.010,.032,bars);float c=dot(N,WL);if(c>0.&&win>0.){vec3 H=normalize(WL+V);win*=dark(P,WL,2.,11.)*(c+sp*pow(max(dot(N,H),0.),mix(200.,12.,ro_))*1.5/max(dot(al,vec3(.33)),.03));}else win=0.;}
 // polished things show the picture
 vec3 R=reflect(rd,N);vec4 rf=vec4(0.);if(R.z<-.02&&p.z>-.036){float s=((p.z>-.004?-.008:-.032)-p.z)/R.z;vec3 g=p+R*s;vec2 c=g.xy;float o=b2(c,vec2(.32,.24),.05),fr=sp+(1.-sp)*pow(1.-max(dot(N,V),0.),5.);if(s>0.){float bl=s*ro_*.9+.004;float w=fr*smoothstep(bl*1.4,-bl*.7,o)*(sp>.0?1.:0.);rf=vec4(clamp(c/vec2(.64,.48)+.5,0.,1.)*w,w,clamp(log2(bl/.64*512.)+.4,0.,7.)*w);}}
 oA=vec4(al,em);oB=vec4(tl,bounce,lm);oC=vec4(win,wv,0.);oD=rf;}`;

// the picture tube, and the room by the light of it
export const LOOK =
  HEAD +
  CAM +
  `
out vec4 o;uniform sampler2D tA,tB,tC,tD,tV;uniform float uT,uDpr,uOn,uLamp,uShake,uGauss,uStill,uFlash;uniform vec4 uScr;uniform float uRain;
float rain(vec2 w){vec2 g=w*vec2(26.,8.);g.x+=.4*vn(w*vec2(9.,14.));float i=floor(g.x),s=h1(i*1.7),y=w.y*(1.2+s)+uT*(.10+.22*s)*(1.+.5*sin(uT*.6+i));float d=smoothstep(.72,.98,vn(vec2(i*7.3,y*7.)))*smoothstep(.5,.1,abs(fract(g.x)-.5));float drops=smoothstep(.70,.86,vn(w*95.+vec2(0.,floor(uT*.7)*.0)));return .78+.5*d-.32*drops*(.6+.4*vn(w*40.+uT*.2))+.16*vn(w*vec2(14.,5.)+vec2(0.,uT*.7));}
vec3 V(vec2 u,float l){return textureLod(tV,clamp(u,.004,.996),l).rgb;}
vec3 lin(vec3 c){return c*c*(c*.3+.7);}
void main(){vec2 fc=gl_FragCoord.xy,px=vec2(fc.x,uR.y*uDpr-fc.y)/uDpr;vec2 u=vec2(px.x/uR.x,1.-px.y/uR.y);
 vec2 sh=uShake*vec2(sin(uT*71.),cos(uT*57.))*.0022;u+=sh;
 vec4 A=texture(tA,u),B=texture(tB,u),C=texture(tC,u),D=texture(tD,u);
 vec3 L=lin(V(vec2(.25,.55),7.))*uOn,R=lin(V(vec2(.75,.55),7.))*uOn,M=(L+R)*.5+lin(V(vec2(.5),8.))*.0;vec3 lamp=vec3(1.,.50,.17)*uLamp,win=vec3(.30,.48,.74)*.75*uRain;
 float wr=C.x>0.?rain(C.yz):0.;vec3 k=A.rgb*(L*B.x*7.+R*B.y*7.+M*B.z*.42+lamp*B.w*.9+win*C.x*wr*1.05+B.z*vec3(.011,.014,.022));
 if(D.z>.0002&&C.w<.99)k+=lin(V(D.xy/D.z,D.w/D.z))*D.z*uOn*2.4*(1.-C.w);k+=A.a*mix(vec3(1.0,.41,.10)*uLamp,vec3(1.6,.05,.02)*(uOn*.8+.2),step(px.x,uC.x+.28*uK)*step(uC.y+.26*uK,px.y));
 if(C.w>.002){vec2 q=D.xy/max(D.z,.001);vec2 c=q-.5;float e=1.;vec2 w=abs(c)-vec2(.5,.5)+vec2(.075,.10);e=length(max(w,0.)*vec2(1.333,1.))+min(max(w.x,w.y),0.)-.098;float edge=smoothstep(.004,-.006,e);
  float g=uGauss;vec2 z=c+g*.05*vec2(sin(c.y*15.+uT*31.)*exp(-abs(c.y)),cos(c.x*13.-uT*27.));vec2 v=z*(1.+.030*dot(z,z))+.5;
  vec3 s=V(v,0.);s=mix(s,vec3(V(v+vec2(.0011,0.),0.).r,s.g,V(v-vec2(.0011,0.),0.).b),.8);if(g>0.){float a=atan(c.y,c.x)+uT*9.;s=mix(s,s*(.5+vec3(sin(a+length(c)*14.),sin(a+2.1+length(c)*11.),sin(a+4.2+length(c)*9.))),min(g*1.2,1.));}
  vec3 lt=lin(s);float n=floor(uScr.w/3.),y=v.y*n,lum=dot(lt,vec3(.3,.6,.1));float wd=mix(.38,.60,sqrt(clamp(lum,0.,1.))),dy=fract(y)-.5,b=exp(-dy*dy/(2.*wd*wd*.36));float nb=exp(-pow(1.-abs(dy),2.)/(2.*wd*wd*.36));b=(b+nb)*mix(.80,.84,lum);
  float pc=mod(floor(fc.x),3.);vec3 m=uDpr>1.4?vec3(.5+.5*cos(fc.x*2.0944/1.334),.5+.5*cos(fc.x*2.0944/1.334-2.0944),.5+.5*cos(fc.x*2.0944/1.334+2.0944))*1.5:vec3(pc<.5?1.6:.74,pc>.5&&pc<1.5?1.6:.74,pc>1.5?1.6:.74);m=mix(vec3(1.),m,.62);
  vec3 t=lt*b*m*1.9+lin(V(v,2.))*.20+lin(V(v,4.))*.16+lin(V(v,6.))*.10;t*=mix(.74,1.,smoothstep(.62,.12,length(c*vec2(1.,1.1))));t*=edge*uOn;t+=uFlash*edge*vec3(1.,.95,.86)*2.;
  // the glass: the lamp, the wet window and whoever is standing there
  vec3 gl=vec3(.0065,.0072,.0080)*edge+vec3(.0012);vec2 r=c*vec2(1.333,1.)+dot(c,c)*c*.5;vec2 wq=(r-vec2(-.36,.17))*rot(-.05);wq.x*=1.+.25*wq.y;vec2 wa=abs(wq)-vec2(.085,.13);float wo=smoothstep(.012,-.006,max(wa.x,wa.y))*smoothstep(.002,.009,min(abs(wq.x),abs(abs(wq.y)-.044)));gl+=wo*win*(.05+.03*rain(wq*3.))*1.3;float lq=length((r-vec2(.43,.10))*vec2(1.,1.25));gl+=lamp*(.055*exp(-lq*lq*620.)+.012*exp(-lq*lq*70.));gl+=vec3(.05,.045,.04)*smoothstep(.0,.03,-e)*smoothstep(.05,.03,-e)*.10*(.5+c.y);
  k=mix(k,t+gl*edge,C.w*1.);}
 // light spilling out over the edge of the glass, and into the lens
 vec2 s=(px-uC)/uK/vec2(.64,-.48);vec2 ou=max(abs(s)-.5,0.);float od=length(ou*vec2(.64,.48));vec2 cu=clamp(s+.5,0.,1.);k+=(lin(V(cu,5.))*exp(-od*26.)*.030+lin(V(cu,6.))*exp(-od*7.)*.014+M*.0045)*uOn;
 k*=1.-.55*smoothstep(.45,1.15,length((px/uR-vec2(uC.x/uR.x*.5+.25,.46))*vec2(1.12,1.)));k*=1.55;k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);k=pow(clamp(k,0.,1.),vec3(1./2.2));k+=(h2(fc+fract(uT*7.)*113.*(1.-uStill))-.5)*(.034-.018*C.w);o=vec4(k,1.);}`;

// the cat, alive: worked out again every frame, in its own small window
export const CAT =
  HEAD +
  SOLID +
  CAM +
  `
out vec4 o;uniform sampler2D tV;uniform float uT,uDpr,uOn,uLamp,uWag,uLookX,uLookY,uBlink,uFear,uSleep,uRain;uniform vec4 uArea;
vec3 lin(vec3 c){return c*c*(c*.3+.7);}const vec3 O=vec3(.185,.288,-.13);
vec3 hd(vec3 p){vec3 q=p-O-vec3(-.088,.098+.012*uFear-.026*uSleep,.050);q.xz=rot(uLookX*.55)*q.xz;q.yz=rot(-uLookY*.4-.10-.25*uSleep)*q.yz;q.xy=rot(.07*sin(uT*.31)*(1.-uSleep))*q.xy;return q;}
vec3 tl(float t){float w=sin(uT*1.25-t*2.2)*.055*uWag*t*t;return O+vec3(.115+.052*t+w-.035*t*t,mix(.035,-.275,t*t*.35+t*.65)+(t>.75?(t-.75)*(t-.75)*.5:0.),mix(.03,.182,smoothstep(0.,.42,t)));}
float gM;
float head(vec3 q){float d=length(q*vec3(1.,1.13,1.08))-.0505;d=sm(d,length((q-vec3(0.,-.016,.036))*vec3(1.,1.25,1.))-.0245,.022);d=sm(d,length(vec3(abs(q.x)-.012,q.y+.016,q.z-.053))-.0115,.010);
 vec3 e=vec3(abs(q.x),q.yz)-vec3(.031,.043,-.004);e.xy=rot(-.30-.25*uFear)*e.xy;float h=clamp(e.y/.040,0.,1.);float ear=max(length(e.xz*vec2(1.,1.7))-mix(.0235,.0015,h),abs(e.y-.010)-.030)*.72;ear=max(ear,-(length((e-vec3(0.,.004,.0125))*vec3(1.,.55,1.3))-.0125));return sm(d,ear,.012);}
float cat(vec3 p){vec3 q=p-O;float br=1.+.018*sin(uT*1.5);float b=length((q-vec3(.020,.040,-.01))*vec3(.60,1./br,.92))-.064;b=sm(b,length((q-vec3(.080,.034,.0))*vec3(.9,1.,1.))-.054,.05);b=sm(b,length((q-vec3(-.066,.045,.02))*vec3(1.1,.95,1.))-.046,.045);
 float pw=cap(q,vec3(-.10,.010,.05),vec3(-.112,.010,.112),.0165,.0175);pw=min(pw,cap(q,vec3(-.045,.010,.05),vec3(-.050,.010,.114),.0165,.0175));b=sm(b,pw,.02);b=max(b,-q.y-.001);float d=sm(b,head(hd(p)),.030);
 float t=1e9;vec3 a=tl(0.);for(int i=1;i<=9;i++){vec3 c=tl(float(i)/9.);t=min(t,cap(p,a,c,.0150-.0004*float(i),.0148-.0004*float(i)));a=c;}return sm(d,t,.03);}
float fur(vec3 p){vec3 q=p-O;vec2 k=vec2(atan(q.z,q.y)*26.,q.x*330.);float n=vn(q.xy*vec2(420.,150.)+q.z*170.)*.6+vn(q.zy*vec2(260.,120.)+q.x*230.)*.4;return n;}
float sc(vec3 p){return cat(p)-.0036*fur(p);}
vec3 nr(vec3 p){vec2 k=vec2(1,-1);float e=.0009;return normalize(k.xyy*sc(p+k.xyy*e)+k.yyx*sc(p+k.yyx*e)+k.yxy*sc(p+k.yxy*e)+k.xxx*sc(p+k.xxx*e));}
void main(){vec2 px=mix(uArea.xy,uArea.zw,uv);vec3 ro=eye(),rd=ray(px),p;float t=(ro.z-.10)/-rd.z,h=1.,mn=1.;for(int i=0;i<46;i++){p=ro+rd*t;h=cat(p)-.0022;mn=min(mn,h);if(h<.0004||p.z<-.30)break;t+=h*.9;}
 float cover=smoothstep(.0030,.0,mn-.0014*fur(p)*1.2);if(mn>.0055){o=vec4(0.);return;}if(h>.0012){p=ro+rd*t;}
 // it cannot be seen through the cabinet
 vec3 N=nr(p),V=-rd,q=p-O,H=hd(p);float inHead=smoothstep(.012,.0,head(H));float tone=fb(q.xy*vec2(40.,22.)+q.z*20.);vec3 a=mix(vec3(.40,.145,.040),vec3(.62,.29,.105),tone);
 float st=smoothstep(.52,.72,sin(q.x*118.+4.*vn(q.yz*40.)+q.y*20.)*.5+.5)*(1.-inHead);float tr=step(.12,q.x)*step(q.y,.02);st=mix(st,smoothstep(.45,.65,sin(q.y*190.)*.5+.5),tr);a=mix(a,vec3(.20,.058,.014),st*.72);
 float fs=smoothstep(.55,.8,sin(H.x*300.)*.5+.5)*smoothstep(.018,.034,H.y)*smoothstep(.055,.045,H.y);a=mix(a,vec3(.20,.058,.014),fs*.8*inHead);float wh=inHead*smoothstep(.004,-.014,H.y)*smoothstep(.02,.04,H.z);a=mix(a,vec3(.72,.66,.56),wh);a=mix(a,vec3(.70,.64,.54),smoothstep(.095,.112,q.z)*step(q.y,.032)*step(q.x,0.));
 vec3 em=vec3(0.);bool eye_=false;if(inHead>.4&&H.z>.02){vec2 e=vec2(abs(H.x)-.0205,H.y-.0055);e=rot(-.22)*e;float op=mix(1.-uBlink,.06,uSleep);float r=length(e*vec2(1.,1.08/max(op,.05)));if(r<.0118&&op>.12){eye_=true;vec2 l=e-vec2(sign(H.x)*uLookX,-uLookY)*-.0*1.;float pu=abs(l.x)*mix(3.6,1.25,uFear);float pr=length(vec2(pu,l.y));vec3 ir=mix(vec3(.62,.62,.10),vec3(.22,.42,.08),smoothstep(.0,.011,r));a=pr<.0082?vec3(.004):ir;if(r>.0104)a=vec3(.01);N=normalize(vec3(e*42.,1.));em+=lin(textureLod(tV,vec2(.5),8.).rgb)*uOn*.8*smoothstep(.0032,.0012,length(e-vec2(-.0032,.0036)))+(pr<.0082?vec3(.12,.22,.10)*(1.-uOn)*.8:vec3(0.));}else if(r<.0135)a*=.12;
  vec2 no=vec2(H.x,H.y+.0095);if(H.z>.045&&abs(no.x)<.0052-no.y*.9&&abs(no.y)<.0036)a=vec3(.50,.16,.13);else if(H.z>.045&&abs(H.y+.0215-abs(abs(H.x)-.0062)*-.0-.0040*(1.-pow(abs(abs(H.x)/.0065-1.),2.))*-1.)<.0011&&abs(H.x)<.0125)a*=.16;else if(H.z>.045&&abs(H.x)<.0008&&H.y<-.012&&H.y>-.0205)a*=.2;}
 if(q.z>.085&&q.y<.030&&q.x<0.){float tx=min(abs(q.x+.112),abs(q.x+.050));if(abs(tx-.0055)<.0010&&N.z>.35)a*=.3;}
 vec3 e3=vec3(abs(H.x),H.yz)-vec3(.031,.043,-.004);if(inHead>.3&&H.y>.044&&length((e3-vec3(0.,.004,.0125))*vec3(1.,.55,1.3))<.0165)a=vec3(.34,.12,.09);
 vec3 L=lin(textureLod(tV,vec2(.25,.8),6.).rgb)*uOn,R=lin(textureLod(tV,vec2(.78,.75),5.).rgb)*uOn,M=(L+R)*.5;float ao=clamp(.35+q.y*9.,.25,1.);ao=mix(ao,1.,smoothstep(.0,-.02,q.y));ao*=clamp(cat(p+N*.018)/.018,.25,1.);
 // light: the screen from below and in front, the lamp from the right, the street from the left
 vec3 sl=normalize(vec3(-.1,-.55,.75));float fr=pow(1.-max(dot(N,V),0.),2.2);vec3 ld=vec3(.655,.035,-.37)-p;ld=normalize(ld);vec3 k=a*(M*(.50*max(dot(N,sl)+.25,0.)+.22*max(N.z,0.))*ao+vec3(1.,.50,.17)*uLamp*(max(dot(N,ld)+.15,0.)*.42+fr*.35*max(ld.x*N.x,0.))+vec3(.30,.48,.74)*uRain*(max(dot(N,vec3(-.572,.436,.695)),0.)*.42)*ao+vec3(.012,.015,.022));
 k+=fr*(a*.42+.03)*(vec3(1.,.50,.17)*uLamp*max(N.x,0.)*.55+vec3(.30,.48,.74)*uRain*max(-N.x*.7+N.y*.6,0.)*.5+M*.18);if(p.z>.0&&q.y<-.02)k*=mix(1.,.62,smoothstep(.35,.9,-N.z*0.+abs(N.x)));if(eye_)k*=1.5;k+=em;
 k*=1.55;k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);k=pow(clamp(k,0.,1.),vec3(1./2.2));k+=(h2(gl_FragCoord.xy+fract(uT*7.)*113.)-.5)*.03;
 // whiskers
 o=vec4(k*cover,cover);}`;
