/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The street, drawn on the card. First sharp (what a finger's stroke lets you see), once more wide and small (what a drop shows, upside down), and once out of focus (what thin mist lets through, every lamp a disc).
export const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
export const QUAD = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
export const HEAD =
  '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;\n';

// the street, looked along from the third floor. d is the direction of sight; a ray meets a wall, the road, a far tower or the sky
export const CITY =
  HEAD +
  NOISE +
  `
uniform vec4 uV;uniform float uPix,uK,uWin,uBlack,uT,uDay;uniform vec3 uTop,uHor,uLamp;uniform vec4 uSun;const float EY=10.5;const float EX=1.2;
vec3 neon(float h){vec3 c=h<.24?vec3(1.,.05,.34):h<.46?vec3(.03,.62,1.):h<.64?vec3(1.,.42,.05):h<.78?vec3(1.,.05,.03):h<.90?vec3(.36,.12,1.):vec3(.06,1.,.42);return c;}
float box(float f,float a,float b,float w){return smoothstep(a-w,a+w,f)*smoothstep(b+w,b-w,f);}
float tall(float k,float s){return 15.+pow(h1(vec2(k,s+2.)),1.4)*32.;}
vec3 haze(){return uHor*mix(.62,.40,uDay)+vec3(.055,.030,.060)*uWin*(1.-uDay);}
vec3 sky(vec2 d){float y=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-y*3.6));float n=fb(vec2(d.x*2.2+uT*.01,d.y*5.)+3.);c*=.66+.72*smoothstep(.3,.75,n);float s=length((d-uSun.xy)*vec2(1.,1.05));if(uDay>.01){vec2 e=vec2(d.x*2.4+d.y*.7,d.y*4.4)+vec2(5.,1.6),l=normalize(uSun.xy-d+1e-4);float a=fb(e),b=fb(e+l*vec2(.20,.34)),k=smoothstep(.40,.60,a);vec3 w=mix(vec3(.23,.25,.36),vec3(.62,.50,.55),smoothstep(.62,.42,a));w+=vec3(1.5,.82,.40)*clamp((a-b)*5.,0.,1.)*(.35+exp(-s*1.6))+vec3(1.,.52,.24)*.55*exp(-s*2.6);c=mix(c,w,k*uDay*.88);}c+=uSun.w*(vec3(1.,.46,.17)*exp(-s*4.2)*1.5+vec3(1.,.72,.42)*exp(-s*20.)*5.)+max(0.,uSun.w-.5)*vec3(1.,.93,.78)*smoothstep(.054,.047,s)*70.;
 for(int i=0;i<3;i++){float q=float(i),w=.046+.030*q,k=floor(d.x/w+q*.37),hh=(.18+.56*h1(vec2(k,q+3.))*h1(vec2(k,q+8.)))*(1.-.22*q)*mix(1.,smoothstep(.05,.30,abs(d.x-uSun.x)),smoothstep(.25,.9,uSun.w));if(d.y<hh&&d.y>-.06){vec2 g=vec2(fract(d.x/w+q*.37)*6.,d.y*120.);float on=step(1.-uWin*.62,h1(floor(g)+k*9.));vec3 b=mix(uHor,uTop,.65)*(.30+.2*q)+uSun.w*vec3(.6,.27,.1)*exp(-s*3.5)*.8;c=b+on*mix(vec3(1.,.60,.26),vec3(.55,.75,1.),step(.78,h1(floor(g)+3.)))*(.35+.9*h1(floor(g)+6.))*box(fract(g.x),.2,.8,.12)*box(fract(g.y),.25,.8,.14)*(1.-uBlack);}}return c;}
vec3 wall(float z,float y,float side,float t){float lot=z/17.,k=floor(lot),lf=fract(lot),a=h1(vec2(k,side)),b=h1(vec2(k+7.,side+3.)),az=t*t*uPix/(12.5*uK),ay=t*uPix;vec3 amb=mix(uHor,uTop,.4),base=mix(vec3(.022,.024,.034),mix(vec3(.060,.040,.036),vec3(.050,.052,.060),step(.5,b)),a);
 vec3 wash=vec3(0);for(int j=-1;j<2;j++){float kk=k+float(j),hh=h1(vec2(kk,side+9.));wash+=neon(hh)*exp(-pow((z-(kk+.5)*17.)/9.,2.))*exp(-abs(y-5.-12.*h1(vec2(kk,side+4.)))*.15);}
 float relief=(.72+.28*smoothstep(0.,.10+ay/3.3,abs(fract((y-4.8)/3.3)-.02)))*(.62+.38*smoothstep(.0,.03+az/17.,min(lf,1.-lf)));
 vec3 c=base*relief*(amb*2.6+(1.-uBlack)*(wash*2.6*uWin+uLamp*1.1*exp(-abs(y-7.)*.24)*(.45+.55*cos((z-(side>0.?32.:22.))*6.2832/24.))));c+=relief*smoothstep(.5,1.,uSun.w)*vec3(1.,.53,.21)*(.30+.75*smoothstep(-2.,26.,y))*(.62+.62*a);
 float w=1.9+1.3*a,fx=z/w,fy=(y-4.8)/3.3;vec2 id=floor(vec2(fx,fy)),f=fract(vec2(fx,fy));float r=h1(id+k*13.+side*71.),wz=min(az/w,.5),wy=min(ay/3.3,.5);
 if(y>4.8){float bx=box(f.x,.16,.84,wz)*box(f.y,.22,.82,wy);float lit=step(1.-uWin*(.30+.62*b),r)*(1.-uBlack);float q=h1(id*1.7+3.+k),g=h1(id+5.+k);vec3 lc=q<.50?vec3(1.,.46,.13):q<.74?vec3(1.,.72,.38):q<.86?vec3(.55,.80,1.):q<.94?vec3(.16,.36,1.):vec3(1.,.20,.45);
  float in_=.40+.75*smoothstep(.2,.85,f.y)+1.6*exp(-pow(length((f-vec2(.3+.4*g,.74))*vec2(1.,1.6))*7.,2.));in_*=1.-.55*step(.55,h1(id+11.))*smoothstep(.05,.0,abs(abs(f.x-.5)-.27)-.07);in_*=1.-.9*step(.82,h1(id+17.))*smoothstep(.10,.07,length((f-vec2(.5+.2*(g-.5),.40))*vec2(1.5,.62)));in_*=1.-.75*box(f.x,.485,.515,wz*.5+.004)*(1.-min(1.,wz*4.));
  vec3 dark=base*.25+amb*(.10+.42*f.y)*(.35+1.1*r)+wash*.06+smoothstep(.5,1.,uSun.w)*vec3(1.,.55,.22)*(.10+.25*r+1.6*step(.86,r));c=mix(c,mix(dark,lc*in_*(.30+2.1*g*g),lit),bx);c+=lit*lc*.10*(.3+g)*exp(-max(0.,abs(f.y-.5)-.3)*9.)*(1.-bx)*relief;}
 else{float sx=z/5.6;vec2 si=vec2(floor(sx),side);float sf=fract(sx),h=h1(si+2.),w2=min(az/5.6,.5);vec3 hue=neon(h1(si+6.)),warm=mix(vec3(1.,.62,.28),vec3(.80,.92,1.),step(.72,h));float open=step(.42-.42*uWin,h1(si+4.))*(1.-uBlack);
  float glass=box(sf,.07,.93,w2)*box(y,.55,3.2,ay);float goods=.45+.9*vn(vec2(sf*14.+h*40.,y*3.2))*(1.-.35*step(.5,fract(y*1.4)));float band=box(sf,.04,.96,w2)*box(y,3.45,4.55,ay);float marks=step(.34,vn(vec2(sf*26.+h*70.,floor(y*4.)*3.)))*box(y,3.75,4.25,ay)*box(sf,.2,.8,w2);
  c+=open*(glass*warm*goods*1.7+band*mix(hue*1.5,vec3(1.,.95,.88)*1.8,marks*.8));c=mix(c,c*.3+amb*.3,(1.-open)*glass);c*=1.-.8*box(sf,-.02,.03,w2);}
 return c;}
vec3 look(vec3 ro,vec3 d,out float t){t=1e4;float sd=d.x>0.?1.:-1.,WX=12.5*uK;float tw=(WX*sd-ro.x)/d.x;if(abs(d.x)<1e-4)tw=1e5;float z=ro.z+tw,y=ro.y+d.y*tw;if(z<900.&&y<tall(floor(z/17.),sd)&&y>0.){t=tw;return mix(wall(z,y,sd,tw),haze(),1.-exp(-tw*.0036));}
 float t2=(WX*2.3*sd-ro.x)/d.x;z=ro.z+t2;y=ro.y+d.y*t2;float k=floor(z/31.)+40.;if(z<900.&&y>0.&&y<30.+62.*h1(vec2(k,sd))){t=t2;return mix(wall(z*.8,y+6.,sd+4.,t2)*.8,haze(),1.-exp(-t2*.0050));}return sky(d.xy);}
void main(){vec2 d=uV.xy+(uv*2.-1.)*uV.zw;vec3 ro=vec3(EX,EY,0.);float t;vec3 c;vec3 rd=vec3(d,1.);
 if(d.y<0.){float tg=-ro.y/d.y;c=look(ro,rd,t);if(tg<t){vec3 p=ro+rd*tg;float px=tg*uPix,pz=tg*tg*uPix/EY,ax=abs(p.x),kerb=8.3*uK;float side=smoothstep(kerb-px,kerb+px,ax);float pud=smoothstep(.36,.60,fb(p.xz*vec2(.40,.16)));
   vec3 lampG=uLamp*(1.-uBlack)*(.45+.55*cos((p.z-24.)*6.2832/24.));vec3 base=mix(vec3(.010,.011,.015),vec3(.030,.030,.034)*(.8+.2*step(.06,fract(p.z/1.6))),side)*(lampG*1.7+mix(uHor,uTop,.4)*2.4);
   float zb=step(.5,fract(p.x/1.1))*box(fract((p.z-38.)/92.),.0,.045,pz/92.)*(1.-side);float dash=box(ax,2.35*uK*1.9-.07,2.35*uK*1.9+.07,px)*step(.55,fract(p.z/7.));base+=(lampG*.10+mix(uHor,uTop,.4)*.16)*max(zb,dash*.8);
   float rail=max(box(abs(p.x+.1),.70,.79,px),0.)*(1.-side);
   vec3 rf=vec3(0);float rs=mix(.10,.025,pud);for(int i=0;i<4;i++){float j=(float(i)-1.2)*.42;vec2 n=(vec2(vn(p.xz*vec2(3.4,.9)+j),vn(p.xz*vec2(2.6,.7)+9.-j))-.5);float t3;rf+=look(p+vec3(0.,.02,0.),vec3(d.x+n.x*rs*.7,max(.012,-d.y*(1.+j)+n.y*rs),1.),t3);}rf*=.25;
   float fr=.20+.80*pow(1.-clamp(-d.y/length(rd),0.,1.),3.);c=base*(1.-uBlack*.8)+rf*fr*mix(.62,1.15,pud)*mix(1.,.8,side);c+=rail*(rf*1.5+uHor*.3);c*=1.-.6*box(ax,kerb-.12,kerb+.05,px);c=mix(c,haze(),1.-exp(-tg*.0036));}}
 else c=look(ro,rd,t);
 // the wires the tram hangs from, and the poles
 for(int i=0;i<5;i++){float z=30.+float(i)*24.;vec3 p=ro+rd*z;float y=7.6+.010*p.x*p.x;c*=1.-.8*smoothstep(.05+z*uPix,.01,abs(p.y-y))*step(abs(p.x),12.*uK);}{float s=(7.25-EY)/d.y;if(d.y<0.&&s<t){vec3 p=ro+rd*s;c*=1.-.75*smoothstep(.03+s*uPix*1.2,.0,abs(p.x+.1));}}
 o=vec4(max(c,0.),1.);}`;

// many small lights: as glints for the sharp picture, as discs of the lens for the soft one. kind: 1 a light, -1 its smear on the wet road, 2 seen only out of focus, 3 only sharp
export const LIGHT = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec4 uMap;uniform vec3 uSoft;out vec2 q,cs;out vec3 c;out float k,e;void main(){q=p;k=b.w;bool so=uSoft.x>0.;float R=so?uSoft.x*a.w:a.z*uSoft.z;if(so?k>2.5:(k>1.5&&k<2.5))R=0.;vec2 s=vec2(R);if(k<-.5)s=so?vec2(R*.62,R*3.6):vec2(s.x*.8,s.y*8.);c=b.rgb;cs=(a.xy-uMap.xy)*uMap.zw;e=uSoft.y/max(R*uMap.w,1e-4);gl_Position=vec4(cs+p*s*uMap.zw,0.,1.);}`,
  `#version 300 es
precision highp float;in vec2 q,cs;in vec3 c;in float k,e;uniform vec3 uSoft;out vec4 o;void main(){float r=length(q);if(uSoft.x>0.){if(k<-.5){o=vec4(c*exp(-r*r*3.4)*.34*max(0.,1.-r*r),0.);return;}
 float w=clamp(e,.004,.5),m=smoothstep(1.,1.-w*2.,r)*smoothstep(1.16,1.16-w*2.,length(q+cs*.30));float rim=smoothstep(.76,.93,r);vec3 f=vec3(.60+.03*sin(r*34.))+rim*vec3(.92,.80,.70);o=vec4(c*f*m,0.);}else{float v=1.-r*r;if(v<=0.)discard;o=vec4(c*(exp(-r*r*20.)*5.+exp(-r*r*4.)*.16)*v,0.);}}`,
];
export const SIGN = [
  `#version 300 es
in vec2 p;uniform vec4 uMap,uAt;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4((uAt.xy+p*uAt.zw-uMap.xy)*uMap.zw,0,1);}`,
  HEAD +
    `uniform sampler2D uTex;uniform float uGain,uLod;void main(){vec4 t=textureLod(uTex,uv,uLod);
 // its glow in the wet air: the mean of its colours, round and soft
 if(uLod>5.5){vec4 m=textureLod(uTex,vec2(.5),7.);vec3 c=pow(m.rgb,vec3(2.2));c=max(mix(vec3(dot(c,vec3(.3333))),c,2.6),0.);float r=length(uv*2.-1.);o=vec4(c*uGain*(exp(-r*r*5.)*.75+exp(-r*3.)*.5)*smoothstep(1.,.55,r),0.);return;}
 vec3 c=pow(t.rgb,vec3(2.2));c*=.86+.14*sin(uv.y*300.);o=vec4(c*uGain*t.a,t.a);}`,
];
// signs that stick out from the walls: a box of light or a bent tube, its glow in the rain, and itself again on the wet road
export const BLADE = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec4 uMap;out vec2 q;flat out vec4 g;flat out vec2 hw;void main(){q=p*vec2(1.9,1.22);g=b;hw=a.zw;gl_Position=vec4((a.xy+q*a.zw-uMap.xy)*uMap.zw,0,1);}`,
  `#version 300 es
precision highp float;in vec2 q;flat in vec4 g;flat in vec2 hw;uniform sampler2D uTex;uniform float uT,uAmb;out vec4 o;float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 h=fract(sin(vec2(i,i+1.)*12.9898)*43758.5453);return mix(h.x,h.y,f);}
void main(){vec2 k=q;float wet=step(.5,g.z);k.x+=wet*(n1(q.y*26.+uT*.6)-.5)*.34;vec2 uv=vec2((g.x+clamp(k.x*.5+.5,.01,.99))/16.,clamp(wet>.5?.5-k.y*.5:k.y*.5+.5,.004,.996));vec3 glow=textureLod(uTex,vec2((g.x+.5)/16.,.5),7.).rgb;glow*=glow*2.4;vec2 e=max(abs(k)-1.,0.)*hw/hw.x;float in_=step(max(abs(k.x),abs(k.y)),1.);vec4 t=in_>.5?textureLod(uTex,uv,wet*2.6+g.w):vec4(0);vec3 c=pow(t.rgb,vec3(2.2))*(g.y+uAmb)+uAmb*.06*in_;float hal=exp(-dot(e,e)*7.)*(1.-smoothstep(.62,.9,length(e)));if(wet>.5){o=vec4(c*t.a*.30*(1.-.5*abs(k.y))+glow*hal*.05*g.y,0.);return;}o=vec4(c*t.a+glow*g.y*(hal*.13+in_*.05),t.a);}`,
];
// things that go by: cars and a tram as boxes met by the ray, people as umbrellas
export const MOVER = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec4 uMap;const vec3 E=vec3(1.2,10.5,0.);out vec2 d;flat out vec4 g,h;flat out vec3 hs;void main(){g=a;h=b;hs=a.z<.5?vec3(.93,.76,2.25):a.z<1.5?vec3(1.27,1.78,8.6):vec3(.62,1.15,.4);vec3 c=vec3(a.x,hs.y+(a.z<1.5?.22:0.),a.y);vec2 lo=vec2(9.),hi=vec2(-9.);for(int i=0;i<8;i++){vec3 q=c+hs*(vec3(i&1,(i>>1)&1,(i>>2)&1)*2.-1.)-E;vec2 s=q.xy/max(q.z,2.);lo=min(lo,s);hi=max(hi,s);}d=mix(lo,hi,p*.5+.5);gl_Position=vec4((d-uMap.xy)*uMap.zw,0,1);}`,
  `#version 300 es
precision highp float;in vec2 d;flat in vec4 g,h;flat in vec3 hs;uniform vec3 uTop,uHor,uLamp;uniform float uOn;out vec4 o;const vec3 E=vec3(1.2,10.5,0.);
float hit(vec3 ro,vec3 rd,vec3 b,out vec3 n){vec3 m=1./rd,k=abs(m)*b,q=-m*ro-k,e=-m*ro+k;float a=max(max(q.x,q.y),q.z),z=min(min(e.x,e.y),e.z);if(a>z||z<0.)return 1e5;n=-sign(rd)*step(q.yzx,q)*step(q.zxy,q);return a;}
float bx(float f,float a,float b,float w){return smoothstep(a-w,a+w,f)*smoothstep(b+w,b-w,f);}
void main(){vec3 rd=vec3(d,1.),c0=vec3(g.x,hs.y+(g.z<1.5?.22:0.),g.y);float w=c0.z*.0012;vec3 amb=mix(uHor,uTop,.4)*1.6+uLamp*.10*uOn+vec3(.012,.010,.016),up=uTop*1.8+uHor*.8+uLamp*.10*uOn;vec3 c;
 if(g.z>1.5){vec2 q=(E.xy+d*c0.z-c0.xy)/hs.xy;float body=smoothstep(.36,.28,abs(q.x))*step(q.y,.35);float r=length(vec2(q.x,(q.y-.42)*1.9));float um=smoothstep(1.,.94,r)*step(q.y,2.);if(um+body<.05)discard;float ribs=.86+.14*cos(atan((q.y-.52)*1.9,q.x)*8.);c=mix(vec3(.012)+amb*.05,h.rgb*(up*.9+uLamp*.16*uOn)*ribs*(.75+.5*max(0.,.3-q.x))+up*.10*smoothstep(.5,.9,q.y),um);o=vec4(c,1.);return;}
 vec3 n;vec3 ro=E-c0;if(g.z<.5){vec3 n1,n2;float a=hit(ro-vec3(0.,-.26,0.),rd,vec3(hs.x,.50,hs.z),n1),b=hit(ro-vec3(0.,.42,-.15*g.w),rd,vec3(hs.x*.84,.34,hs.z*.54),n2);float t=min(a,b);if(t>9e4)discard;vec3 p=ro+rd*t;bool cab=b<a;n=cab?n2:n1;vec3 paint=h.rgb;
  if(n.y>.5){c=paint*up*1.1+up*.22;if(cab)c*=1.1;else c*=.8+.2*smoothstep(0.,.1,abs(abs(p.x)-.6));}
  else if(cab){c=vec3(.006)+up*.22*(.4+p.y);}
  else{c=paint*amb*(n.z<-.5?.9:.7)*(.6+.5*smoothstep(-.7,.2,p.y));if(n.z<-.5){float l=length((vec2(abs(p.x)-.66,p.y+.24))*vec2(1.,1.5));c=mix(c,vec3(.006),bx(p.y,-.75,-.52,w)+.7*bx(abs(p.x),-1.,.40,w)*bx(p.y,-.42,-.22,w));vec3 lc=g.w>0.?vec3(1.,.035,.02)*(1.6+h.w*5.):vec3(1.,.93,.80)*9.;c+=lc*smoothstep(.20,.09,l);c+=g.w>0.?vec3(1.,.95,.8)*.5*bx(p.x,-.2,.2,w)*bx(p.y,-.34,-.24,w):vec3(0);}}}
 else{float t=hit(ro,rd,hs,n);if(t>9e4)discard;vec3 p=ro+rd*t;float y=p.y+hs.y;vec3 cream=vec3(.74,.66,.50),grn=h.rgb;
  if(n.y>.5){c=vec3(.10,.11,.12)*up*1.4+up*.16;c*=.75+.25*step(.12,abs(fract(p.z/2.4)-.5));c*=1.-.6*bx(abs(p.x),.35,.42,w);}
  else{vec3 paint=y<1.25?grn:cream;c=paint*(amb*.8+uLamp*.10*uOn);c=mix(c,vec3(.55,.38,.10)*amb*1.4,bx(y,1.20,1.30,w));vec3 room=vec3(1.,.66,.30)*(1.1+.7*smoothstep(1.3,2.9,y));if(n.z<-.5){float ws=bx(p.x,-1.06,1.06,w)*bx(y,1.45,2.72,w);c=mix(c,room*.62*uOn+up*.06,ws);c*=1.-.8*bx(abs(p.x),.36,.40,w)*step(1.45,y)*step(y,2.72);c+=uOn*vec3(1.,.50,.08)*3.*bx(p.x,-.72,.72,w)*bx(y,2.95,3.26,w)*(.45+.55*step(.4,fract(p.x*4.3)));float l=length(vec2(abs(p.x)-.78,y-.82));c+=vec3(1.,.93,.78)*(g.w<0.?9.:0.)*smoothstep(.20,.09,l)+vec3(1.,.04,.02)*(g.w>0.?4.:0.)*smoothstep(.17,.08,l);}
   else{float f=fract(p.z/1.42),win=bx(f,.10,.90,w)*bx(y,1.45,2.75,w);float man=smoothstep(.20,.14,length((vec2(f-.45,(y-1.72)*.62))*vec2(1.,1.)))*step(.45,fract(sin(floor(p.z/1.42)*91.7+g.z)*437.5));c=mix(c,room*uOn*(1.-.82*man)+up*.05,win);}}}
 o=vec4(c,1.);}`,
];
// the soft picture's ground: every point of the sharp one spread over the disc of the lens
export const BLUR =
  HEAD +
  `uniform sampler2D uTex;uniform vec4 uView;uniform vec2 uRange;uniform float uR,uDay;void main(){vec2 d=uView.xy+(uv*2.-1.)*uView.zw;vec3 s=vec3(0);float n=0.;for(int i=0;i<34;i++){float f=(float(i)+.5)/34.,a=float(i)*2.39996,r=sqrt(f)*uR;vec2 e=d+vec2(cos(a),sin(a))*r;s+=min(textureLod(uTex,e/uRange*.5+.5,1.6).rgb,vec3(3.));n+=1.;}s/=n;s/=1.+1.6*max(s.r,max(s.g,s.b));o=vec4(s*mix(mix(.26,.46,smoothstep(.0,.3,dot(s,vec3(.33)))),1.3,uDay),1.);}`;
export const COPY = HEAD + 'uniform sampler2D uTex;void main(){o=texture(uTex,uv);}';
