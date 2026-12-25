// The light. The street is drawn sharp (what a finger's stroke lets you see), once more wide and small (what a raindrop shows, upside down), and once out of focus (what thin mist lets through, every lamp a disc).
// Then the glass itself: fog, beads, drops and finger marks, each a height or a density that bends or scatters what is behind it.
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const QUAD = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`,
  HEAD = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;\n';

// the street, looked along from the third floor. d is the direction of sight; a ray meets a wall, the road, a far tower or the sky
const CITY =
  HEAD +
  NOISE +
  `
uniform vec4 uV;uniform float uPix,uK,uWin,uIcy,uBlack,uT,uDay;uniform vec3 uTop,uHor,uLamp;uniform vec4 uSun;const float EY=10.5;const float EX=1.2;
vec3 neon(float h){vec3 c=h<.24?vec3(1.,.05,.34):h<.46?vec3(.03,.62,1.):h<.64?vec3(1.,.42,.05):h<.78?vec3(1.,.05,.03):h<.90?vec3(.36,.12,1.):vec3(.06,1.,.42);vec3 i=h<.4?vec3(.10,.55,1.):h<.75?vec3(.50,.85,1.):vec3(1.,.66,.10);return mix(c,i,uIcy);}
float box(float f,float a,float b,float w){return smoothstep(a-w,a+w,f)*smoothstep(b+w,b-w,f);}
float tall(float k,float s){return 15.+pow(h1(vec2(k,s+2.)),1.4)*32.;}
vec3 haze(){return uHor*mix(.62,.40,uDay)+vec3(.055,.030,.060)*uWin*(1.-uDay)*(1.-uIcy*.6)+vec3(.0,.03,.06)*uIcy;}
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
 else{float sx=z/5.6;vec2 si=vec2(floor(sx),side);float sf=fract(sx),h=h1(si+2.),w2=min(az/5.6,.5);vec3 hue=neon(h1(si+6.)),warm=mix(vec3(1.,.62,.28),vec3(.80,.92,1.),step(.72,h));warm=mix(warm,vec3(.62,.86,1.),uIcy*.6);float open=step(.42-.42*uWin,h1(si+4.))*(1.-uBlack);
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
const LIGHT = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec4 uMap;uniform vec3 uSoft;out vec2 q,cs;out vec3 c;out float k,e;void main(){q=p;k=b.w;bool so=uSoft.x>0.;float R=so?uSoft.x*a.w:a.z*uSoft.z;if(so?k>2.5:(k>1.5&&k<2.5))R=0.;vec2 s=vec2(R);if(k<-.5)s=so?vec2(R*.62,R*3.6):vec2(s.x*.8,s.y*8.);c=b.rgb;cs=(a.xy-uMap.xy)*uMap.zw;e=uSoft.y/max(R*uMap.w,1e-4);gl_Position=vec4(cs+p*s*uMap.zw,0.,1.);}`,
  `#version 300 es
precision highp float;in vec2 q,cs;in vec3 c;in float k,e;uniform vec3 uSoft;out vec4 o;void main(){float r=length(q);if(uSoft.x>0.){if(k<-.5){o=vec4(c*exp(-r*r*3.4)*.34*max(0.,1.-r*r),0.);return;}
 float w=clamp(e,.004,.5),m=smoothstep(1.,1.-w*2.,r)*smoothstep(1.16,1.16-w*2.,length(q+cs*.30));float rim=smoothstep(.76,.93,r);vec3 f=vec3(.60+.03*sin(r*34.))+rim*vec3(.92,.80,.70);o=vec4(c*f*m,0.);}else{float v=1.-r*r;if(v<=0.)discard;o=vec4(c*(exp(-r*r*20.)*5.+exp(-r*r*4.)*.16)*v,0.);}}`,
];
const SIGN = [
  `#version 300 es
in vec2 p;uniform vec4 uMap,uAt;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4((uAt.xy+p*uAt.zw-uMap.xy)*uMap.zw,0,1);}`,
  HEAD +
    `uniform sampler2D uTex;uniform float uGain,uLod;void main(){vec4 t=textureLod(uTex,uv,uLod);vec3 c=pow(t.rgb,vec3(2.2));c*=.86+.14*sin(uv.y*300.);o=vec4(c*uGain*t.a,t.a);}`,
];
// signs that stick out from the walls: a box of light or a bent tube, its glow in the rain, and itself again on the wet road
const BLADE = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec4 uMap;out vec2 q;flat out vec4 g;flat out vec2 hw;void main(){q=p*vec2(1.9,1.22);g=b;hw=a.zw;gl_Position=vec4((a.xy+q*a.zw-uMap.xy)*uMap.zw,0,1);}`,
  `#version 300 es
precision highp float;in vec2 q;flat in vec4 g;flat in vec2 hw;uniform sampler2D uTex;uniform float uT,uAmb,uIcy;out vec4 o;float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 h=fract(sin(vec2(i,i+1.)*12.9898)*43758.5453);return mix(h.x,h.y,f);}
void main(){vec2 k=q;float wet=step(.5,g.z);k.x+=wet*(n1(q.y*26.+uT*.6)-.5)*.34;vec2 uv=vec2((g.x+clamp(k.x*.5+.5,.01,.99))/16.,clamp(wet>.5?.5-k.y*.5:k.y*.5+.5,.004,.996));vec3 glow=textureLod(uTex,vec2((g.x+.5)/16.,.5),7.).rgb;glow*=glow*2.4;vec2 e=max(abs(k)-1.,0.)*hw/hw.x;float in_=step(max(abs(k.x),abs(k.y)),1.);vec4 t=in_>.5?textureLod(uTex,uv,wet*2.6+g.w):vec4(0);vec3 c=pow(t.rgb,vec3(2.2))*(g.y+uAmb)+uAmb*.06*in_;c=mix(c,mix(vec3(.10,.50,1.),vec3(.75,.95,1.05),smoothstep(.2,1.4,dot(c,vec3(.4))))*dot(c,vec3(.42)),uIcy*step(.12,fract(g.x*.37)));glow=mix(glow,vec3(.12,.55,1.)*dot(glow,vec3(.4)),uIcy);float hal=exp(-dot(e,e)*7.)*(1.-smoothstep(.62,.9,length(e)));if(wet>.5){o=vec4(c*t.a*.30*(1.-.5*abs(k.y))+glow*hal*.05*g.y,0.);return;}o=vec4(c*t.a+glow*g.y*(hal*.13+in_*.05),t.a);}`,
];
// things that go by: cars and a tram as boxes met by the ray, people as umbrellas
const MOVER = [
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
const BLUR =
  HEAD +
  `uniform sampler2D uTex;uniform vec4 uView;uniform vec2 uRange;uniform float uR,uDay;void main(){vec2 d=uView.xy+(uv*2.-1.)*uView.zw;vec3 s=vec3(0);float n=0.;for(int i=0;i<34;i++){float f=(float(i)+.5)/34.,a=float(i)*2.39996,r=sqrt(f)*uR;vec2 e=d+vec2(cos(a),sin(a))*r;s+=min(textureLod(uTex,e/uRange*.5+.5,1.6).rgb,vec3(3.));n+=1.;}s/=n;s/=1.+1.6*max(s.r,max(s.g,s.b));o=vec4(s*mix(mix(.26,.46,smoothstep(.0,.3,dot(s,vec3(.33)))),1.3,uDay),1.);}`;
const COPY = HEAD + 'uniform sampler2D uTex;void main(){o=texture(uTex,uv);}';
// drops: each a small dome, a little out of round, longer behind when it runs
const DROP = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec2 uA;out vec2 q;out vec4 s;out float R;void main(){q=p*1.25;s=b;R=a.z;vec2 k=vec2(1.,1.+max(0.,p.y)*b.x);vec2 c=a.xy+vec2(1.,-1.)*p*1.25*a.z*k*vec2(1.,1.);gl_Position=vec4(c.x/uA.x*2.-1.,1.-c.y*2.,0,1);}`,
  `#version 300 es
precision highp float;in vec2 q;in vec4 s;in float R;out vec4 o;void main(){vec2 p=q;float f;if(s.z>.5){vec2 e=abs(p)*1.02;float n=pow(pow(e.x,5.)+pow(e.y,5.),.2);f=1.-n*n*n;}else{p.x*=1.+max(0.,p.y)*s.x*.42;float a=atan(p.y,p.x),w=1.+s.w*(.13*sin(2.*a+s.y)+.09*sin(3.*a+s.y*2.7)+.05*sin(5.*a+s.y*5.1));float r=length(p)/w;f=1.-r*r;}if(f<=0.)discard;f*=.86;o=vec4(f,f*R,0,1);}`,
];
// rubbing: a capsule from one place to the next
const RUB = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec2 uA;out vec2 w;flat out vec4 g,h;void main(){vec2 d=a.zw-a.xy;float l=length(d);vec2 n=l>1e-6?d/l:vec2(1,0),m=vec2(-n.y,n.x);float r=b.x*1.3;w=mix(a.xy,a.zw,p.x*.5+.5)+n*p.x*r+m*p.y*r;g=a;h=b;gl_Position=vec4(w.x/uA.x*2.-1.,1.-w.y*2.,0,1);}`,
  `#version 300 es
precision highp float;in vec2 w;flat in vec4 g,h;out vec4 o;void main(){vec2 d=g.zw-g.xy,e=w-g.xy;float t=clamp(dot(e,d)/max(dot(d,d),1e-9),0.,1.);float r=length(e-d*t)/h.x;float k=smoothstep(1.25,.72,r)*h.y;if(k<=0.)discard;o=vec4(0,h.z,0,k);}`,
];
const FILL = HEAD + 'uniform vec4 uC;void main(){o=uC;}',
  HEADW =
    HEAD +
    NOISE +
    'uniform sampler2D uTex;uniform float uK;void main(){vec2 z=vec2(textureSize(uTex,0)),e=1.4/z,n=vec2(vn(uv*z/z.y*34.),vn(uv*z/z.y*34.+9.))-.5,w=uv+(n+.28*(vec2(vn(uv*z/z.y*150.),vn(uv*z/z.y*150.+4.))-.5))*z.y/z*.0036;float b=texture(uTex,w).b*2.;for(int i=0;i<8;i++){float a=float(i)*.7854;b+=texture(uTex,w+vec2(cos(a),sin(a))*e*(i%2==0?1.:2.)).b;}b*=.1;o=vec4(0,1,0,(smoothstep(.10,.28,b)*.66+smoothstep(.52,.80,b)*.34)*uK);}';

const PANE =
  HEAD +
  NOISE +
  `
uniform sampler2D uSharp,uClear,uSoft,uDrop,uBead,uFog,uText;uniform vec2 uA,uRes,uPx;uniform vec4 uView;uniform vec2 uRange;uniform float uT,uLum,uFlash,uWarm,uExpo,uWords,uTiles,uBand,uGlow,uThinK,uRain;uniform vec3 uFogA,uSunD;uniform vec2 uAim;uniform vec4 uTile[5],uThin,uLens;uniform sampler2D uAbc;uniform float uFrame,uEyeX;uniform vec4 uPane[3],uSash,uGuest[4];uniform vec2 uMid,uSunP,uSillY;
vec2 field(vec2 u){vec2 d=texture(uDrop,u).rg,b=texture(uBead,u).rg;return d.x>b.x?d:b;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);} const vec3 Y=vec3(.2126,.7152,.0722);
vec3 print(vec3 c){c*=uExpo;float g=dot(c,Y);c=max(mix(vec3(g),c,1.16),0.);c=pow(aces(c),vec3(1./2.2));return c+(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022;}
float box(vec2 p,vec4 r){vec2 d=abs(p-(r.xy+r.zw)*.5)-(r.zw-r.xy)*.5;return max(d.x,d.y);}
// the window: old white paint in its own shadow, gold where the light comes round an edge. g: how far from the glass, k: across the grain
vec3 paint(vec2 f,float g,vec2 k,float wide){float br=fb(k*vec2(7.,300.))*.65+fb(k*vec2(3.,90.)+4.)*.35,sd=length(f-uSunP);vec3 c=mix(vec3(.082,.086,.112),vec3(.120,.118,.138),br);c*=1.-.28*smoothstep(.0,.9,f.y);
 float a=smoothstep(.0075,.0055,g),b=smoothstep(.0022,.0,abs(g-.0068)),d=smoothstep(.0055,.0,abs(g-.0125)),v=smoothstep(.0020,.0,abs(g-.0185));vec3 sun=vec3(1.,.58,.25);float near=exp(-sd*2.8);
 c=mix(c,vec3(.050,.050,.066)+sun*(.10+1.15*near)*(.8+.4*br)*mix(.45,1.,smoothstep(.006,.0,g)),a);c*=1.-.6*b;c+=(vec3(.055,.06,.085)+sun*.26*near)*d;c*=1.-.45*v;c+=sun*.07*exp(-sd*4.6)*(1.-a);c*=1.-.5*smoothstep(.70,.73,fb(k*vec2(40.,150.)+8.))*smoothstep(.02,.0,g);return c;}
void main(){vec2 u=uv,b0=uv,p=vec2(uv.x*uA.x,1.-uv.y);bool air=false;float dry=0.,sashy=0.;vec4 wood=vec4(0);vec2 vp=p;
 if(uFrame>0.){vec2 f=uMid+(p-uMid)/mix(3.4,1.,uFrame);float e=uPx.y*.8;vec4 S=uPane[1];float g1=box(f,S),g=min(box(f,uPane[0]),min(g1,box(f,uPane[2])));
  if(g>-e){vec2 k=abs(g-(f.y<uPane[1].y||f.y>uSillY.x?1e3:0.))<1e2&&abs(f.x-uMid.x)>0.&&(uSillY.y<.5)?f.yx:f;float a=smoothstep(-e,e,g);vec3 c=paint(f,max(g,0.),k,1.);
   if(f.y>uSillY.x+.016){float d=(f.y-uSillY.x-.016)/.07;float l=smoothstep(-.012,.012,-box(vec2(f.x+(f.x-uSunP.x)*-.10*d,(S.y+S.w)*.5),S)),l0=smoothstep(-.02,.02,-box(vec2(f.x,(uPane[0].y+uPane[0].w)*.5),uPane[0]));vec3 s=vec3(1.,.63,.33)*(.16*l0+l*(.22+.62*uSash.w)*(.55+.45*exp(-pow((f.x-uSunP.x)*2.6,2.))));for(int i=0;i<4;i++){vec4 w=uGuest[i];if(w.z>0.)s*=1.-.72*w.w*exp(-pow((f.x-(uEyeX+w.x/w.y)-(f.x-uSunP.x)*.10*d)/(w.z*.34),2.));}float gr=fb(f*vec2(14.,190.));c=vec3(.50,.46,.44)*(.80+.30*gr)*(s*1.35+vec3(.10,.105,.13));c*=.45+.55*smoothstep(0.,.10,d);c+=vec3(1.,.7,.4)*.20*l*smoothstep(.06,.0,abs(d-.03));}
   wood=vec4(c,a);if(a>.995){o=vec4(print(c),1.);return;}}
  if(g1<e){float yb=S.w-uSash.x;sashy=1.;if(f.y>yb)air=true;else{float g2=min(min(f.x-S.x,S.z-f.x)-uSash.y,min(yb-f.y-uSash.z,f.y-S.y+uSash.x-uSash.y));if(g2<e){bool rail=yb-f.y<uSash.z;vec3 c=paint(f,max(-g2,0.),rail?f+vec2(0.,uSash.x):(f+vec2(0.,uSash.x)).yx,1.)*mix(1.12,1.,smoothstep(0.,.02,-g1));c*=1.-.55*smoothstep(.012,.0,-g1)*(rail?0.:1.);if(rail){c+=vec3(1.,.62,.30)*.35*smoothstep(.0035,.0,yb-f.y)*step(.001,uSash.x);vec2 h=(f-vec2((S.x+S.z)*.5,yb-uSash.z*.46))/uSash.z;h.x=abs(h.x);float r=length(vec2(max(h.x-.62,0.),h.y*1.05));if(r<.34){float t=r/.34;vec3 n=normalize(vec3(h.x>.62?(h.x-.62)*2.6:0.,-h.y*2.7,.55));c=vec3(.42,.24,.075)*(.25+.55*max(n.y,0.))+vec3(1.,.68,.32)*(pow(max(n.y,0.),6.)*1.5+.5*smoothstep(.75,1.,t)*max(-n.y,0.));c*=1.-.4*smoothstep(.85,1.,t);}else c*=1.-.5*smoothstep(.62,.30,length(vec2(max(h.x-.62,0.),(h.y-.16)*1.05)));}
     float a=smoothstep(e,-e,g2);wood=vec4(mix(c,wood.rgb,wood.a),max(a,wood.a));if(wood.a>.995){o=vec4(print(c),1.);return;}}
    float q=length((p+vec2(0.,uSash.x)-uSunP)*vec2(.92,1.));float ragged=fb(p*vec2(5.,6.)+vec2(0.,uSash.x*5.))*.34+fb(p*21.)*.05;dry=smoothstep(.0,.13,uSash.w*1.05-.16-q+ragged*.55)*step(.001,uSash.w);p.y+=uSash.x;u.y-=uSash.x;}}}
 vec4 T=texture(uText,u);if(sashy>.5&&uSash.x>.0)T.g*=0.;T.g*=1.-sashy*.0;vec2 px=uPx;
 vec2 f=field(u);float x1=field(u+vec2(px.x,0)).x,x0=field(u-vec2(px.x,0)).x,y1=field(u+vec2(0,px.y)).x,y0=field(u-vec2(0,px.y)).x;
 float in_=smoothstep(.01,.13,f.x),R=f.y/max(f.x,1e-3);vec2 g=vec2(x1-x0,y1-y0)/(2.*px*vec2(uA.x,1.));float cap=mix(.97,.80,smoothstep(.008,.026,R));vec2 s=R*g*cap/(2.*sqrt(max(f.x,0.)+.04));vec3 N=normalize(vec3(-s,1.));
 // fog: grains of water too small to see through. Thick, it is milk; thin, it only throws the street out of focus; gone, you see the street
 vec4 F=texture(uFog,u);float words=smoothstep(.0,1.,T.g)*uWords;float gr=vn(p*760.)*.55+vn(p*330.)*.45,cl4=fb(p*vec2(3.4,4.6)+4.);
 vec2 tq=(p-uThin.xy)/uThin.zw;float th=smoothstep(1.12,.52,length(tq)+(cl4-.5)*1.05)*uThinK*(1.-smoothstep(.01,.30,T.g*uWords));
 float fog=F.r*(1.-.80*th)*(1.-dry);if(sashy>.5)words=0.;fog=max(fog,words*.97);float edge=fog+(gr-.5)*.30*(1.-abs(2.*fog-1.));fog=clamp(mix(fog,smoothstep(.15,.85,edge),.55*(1.-th)),0.,1.);
 // what is out there, a little bent by the film a finger leaves behind
 float film=(1.-F.r)*smoothstep(.02,.5,F.g);vec2 st=vec2(vn(p*vec2(80.,26.)),vn(p*vec2(30.,90.)+5.))-.5;vec2 w=b0+st*film*.0035*(1.-dry);if(uLens.w>1.){vec2 q=p-uLens.xy;if(length(q)<uLens.z)w=uAim+q/uLens.w*(1.-.30*dot(q,q)/(uLens.z*uLens.z))*vec2(1./uA.x,-1.);}
 vec3 cl=texture(uClear,w).rgb,so=textureLod(uSoft,w,0.).rgb;cl=mix(cl,cl*cl*2.4/(1.+cl*.8),.30)*1.22;{float m=max(so.r,max(so.g,so.b));so*=1.35*(1.-exp(-m*.80))/max(m,1e-4);}cl+=cl*film*(vn(p*vec2(50.,170.))-.5)*.30;
 // rain on its way down, lit by whatever is behind it
 {vec2 q=vec2(p.x*260.+p.y*9.,p.y*13.+uT*24.);float k=floor(q.x);q.y+=h1(vec2(k,3.))*40.;float on=step(1.-.30*uRain,h1(vec2(k,floor(q.y))));cl+=on*smoothstep(.5,.1,abs(fract(q.x)-.5))*smoothstep(0.,.6,fract(q.y))*(textureLod(uSoft,b0,5.).rgb*.10+.005);}
 vec2 sq=(b0-((uSunD.xy-uView.xy)/uView.zw*.5+.5))*vec2(uA.x,1.);vec3 veil=uFrame*uSunD.z*vec3(1.,.60,.26)*(.26*exp(-dot(sq,sq)*30.)+.055*exp(-length(sq)*3.4));
 if(air){vec2 q=vec2(vp.x*uA.y,vp.y);cl+=veil;vec4 S=uPane[1];float sh=smoothstep(.0,.05,vp.y-(S.w-uSash.x));cl*=.80+.20*sh;cl=mix(cl,wood.rgb,wood.a);o=vec4(print(cl),1.);return;}
 vec3 far=vec3(0);for(int i=0;i<6;i++){float a=float(i)*1.0472+.4;far+=textureLod(uSoft,b0+vec2(cos(a),sin(a)*uA.x)*.045,4.6).rgb;}far/=6.;vec3 far2=textureLod(uSoft,b0,6.).rgb;vec3 gl=mix(far,far2,.4);gl/=1.+.75*max(gl.r,max(gl.g,gl.b));
 float smear=fb(vec2(p.x*2.1+p.y*1.3,p.y*7.-p.x*2.6)+11.);float lum=uLum*(.84+.14*u.y)*(.80+.26*cl4+.22*smear);lum=mix(lum,max(lum,.250),words);vec3 milk=uFogA*lum;{float gy=dot(gl,Y);milk=milk*.80+(mix(vec3(gy),gl,.50)*.42*(uFogA*.35+.65)-gy*.05)*uGlow*(1.-.5*words);}vec3 disc=max(so-far*1.1,0.);disc*=disc/max(.12,max(disc.r,max(disc.g,disc.b)));milk+=disc*(.21+uFlash*2.6)*(1.-words);{vec2 su=(uSunD.xy-uView.xy)/uView.zw*.5+.5,q=(b0-su)*vec2(uA.x,1.);float dd=length(q)*mix(1.6,1.,step(1.,uA.x));milk*=mix(vec3(1.),mix(vec3(1.10,.96,.84),vec3(.80,.94,1.16),smoothstep(-.10,.42,q.y+.10)),uSunD.z);milk+=uSunD.z*(vec3(1.,.55,.20)*.62*exp(-dd*dd*9.)+vec3(1.,.60,.30)*.20*exp(-dd*3.))*(1.-.6*words);milk*=1.-.30*uSunD.z*smoothstep(.12,.46,q.y);}milk*=1.-.10*smoothstep(.1,.8,max(disc.r,max(disc.g,disc.b)))*(1.-words)*(1.-disc);float ml=dot(milk,Y);milk*=mix(1.,max(1.,.242/max(ml,1e-3)),words);milk*=.965+.07*gr;
 vec3 back=mix(cl,so,smoothstep(.02,.13,fog));vec3 c=mix(back+veil*(1.-fog),milk,smoothstep(.16,.96,fog));
 // the water a finger pushes aside stands up in a ridge along what it cleared: dark above, bright below, like a very long drop
 vec2 k1=vec2(.0015/uA.x,.0015),k2=k1*3.2;vec2 e1=vec2(texture(uFog,u+vec2(k1.x,0)).r-texture(uFog,u-vec2(k1.x,0)).r,texture(uFog,u+vec2(0,k1.y)).r-texture(uFog,u-vec2(0,k1.y)).r),e2=vec2(texture(uFog,u+vec2(k2.x,0)).r-texture(uFog,u-vec2(k2.x,0)).r,texture(uFog,u+vec2(0,k2.y)).r-texture(uFog,u-vec2(0,k2.y)).r);
 float wrote=smoothstep(.03,.3,F.g),r1=length(e1)*wrote,r2=length(e2)*wrote;vec2 en=(e1+e2)/(length(e1+e2)+1e-3);float beady=.55+.75*vn(p*vec2(120.,120.));
 vec3 rid=textureLod(uSharp,clamp((uView.xy+(b0*2.-1.)*uView.zw+en*.9)/uRange*.5+.5,.004,.996),3.5).rgb;c=mix(c,rid*1.2+milk*(.25+.95*smoothstep(-.2,.9,en.y)),clamp(r1*1.15*beady,0.,.85)*(1.-.75*dry));c*=1.-.42*clamp(r2-r1*.6,0.,1.)*smoothstep(.3,-.8,en.y);
 // drops: the whole street again, upside down
 if(in_>.001){float l=length(N.xy);vec2 d=uView.xy+(b0*2.-1.)*uView.zw-N.xy*1.36;float lod=clamp(log2(380./max(R*uRes.y,1.)),0.,7.);vec2 du=clamp(d/uRange*.5+.5,.004,.996);vec3 r=textureLod(uSharp,du,lod*mix(1.,.80,smoothstep(8.,22.,R*uRes.y))).rgb;r=r*2.1/(1.+.55*max(r.r,max(r.g,r.b)));
  float dn=smoothstep(.10,.86,-N.y),up=smoothstep(.15,.85,N.y),rim=smoothstep(.72,.97,l),tiny=max(smoothstep(.0040,.0015,R),smoothstep(5.,2.,R*uRes.y));
  r*=1.-.82*up;r+=(uFogA*uLum*1.15+gl*.5)*(dn*.95+.10);r=mix(r,r*.30,rim*(1.-dn*.9));r=mix(r,mix(c,vec3(0),.42*up)+milk*.75*dn,tiny*.66);
  float sp=smoothstep(.978,.992,dot(N,normalize(vec3(-.40,.50,.74))))*(1.-tiny*.5);r+=sp*vec3(.95,1.,1.08)*(.55+.75*uLum);r+=uFlash*vec3(.7,.8,1.)*(.25+.75*dn);{vec2 q=d-uSunD.xy;r=mix(r,r*vec3(.62,.50,.44),uSunD.z*(1.-dn));r+=uSunD.z*(vec3(1.,.66,.26)*exp(-dot(q,q)*20.)*1.5+vec3(1.,.90,.70)*exp(-dot(q,q)*170.)*9.);}
  if(uTiles>.01)for(int i=0;i<5;i++){vec4 t=uTile[i];vec2 q=(p-t.xy)/t.z;if(max(abs(q.x),abs(q.y))<1.08&&t.w!=0.){vec2 k=vec2(q.x*.5+.5,.5-q.y*.5);float a=texture(uAbc,vec2((float(i)+clamp(k.x,.02,.98))/5.,clamp(k.y,.02,.98))).r;vec3 body=t.w>1.5?vec3(1.,.60,.07):vec3(.78,.90,1.02);vec3 g2=body*(.62+.42*N.y+.22*N.x)+r*.10+sp*1.2;g2=mix(g2,vec3(.010,.035,.15)+sp*.5,a);r=mix(r,g2,.95*uTiles);}}
  c=mix(c,r,in_);}
 else{float sh=field(u+vec2(0.,px.y*3.)).x,ab=field(u-vec2(0.,px.y*3.)).x;c*=1.-.20*smoothstep(0.,.4,ab)*fog;c+=milk*.22*smoothstep(0.,.4,sh)*fog*.6;}
 c+=uFlash*vec3(.52,.64,.98)*(.10+.42*fog);
 // the lamp in this room, faint in the glass, and the frame's shade at the sides
 vec2 v=b0*2.-1.;c+=uWarm*vec3(1.,.62,.3)*.030*exp(-dot((v-vec2(.80,.62))*vec2(1.8,1.2),(v-vec2(.80,.62))*vec2(1.8,1.2))*5.)*(1.-fog*.6);c*=1.-.34*pow(length(v*vec2(.62,.66)),3.)*(1.-words*.8)*(1.-.7*uFrame);c=mix(c,wood.rgb,wood.a);
 o=vec4(print(c),1.);}`;

export class Glass {
  constructor(cv) {
    const gl = (this.gl = cv.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw Error('no WebGL2');
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    this.cv = cv;
    this.scale = 1;
    const mk = (this.make = (v, f) => {
      const P = gl.createProgram();
      for (const [k, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ]) {
        const S = gl.createShader(k);
        gl.shaderSource(S, s);
        gl.compileShader(S);
        P.s = [...(P.s || []), S];
        gl.attachShader(P, S);
      }
      gl.bindAttribLocation(P, 0, 'p');
      gl.bindAttribLocation(P, 1, 'a');
      gl.bindAttribLocation(P, 2, 'b');
      gl.linkProgram(P);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS))
        throw Error(P.s.map((s) => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(P));
      P.u = {};
      const n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const a = gl.getActiveUniform(P, i);
        P.u[a.name.replace('[0]', '')] = [gl.getUniformLocation(P, a.name), a.type, a.size];
      }
      return P;
    });
    this.P = {
      city: mk(QUAD, CITY),
      light: mk(...LIGHT),
      sign: mk(...SIGN),
      blade: mk(...BLADE),
      mover: mk(...MOVER),
      blur: mk(QUAD, BLUR),
      copy: mk(QUAD, COPY),
      drop: mk(...DROP),
      rub: mk(...RUB),
      fill: mk(QUAD, FILL),
      head: mk(QUAD, HEADW),
      pane: mk(QUAD, PANE),
    };
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    const q = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, q);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ib);
    for (const i of [1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bufferData(gl.ARRAY_BUFFER, 32, gl.DYNAMIC_DRAW);
    this.range = [1.85, 1.3];
    this.t = {};
    this.text = this.image();
    this.abc = this.image();
    this.signT = this.image();
    this.atlas = this.image();
  }
  image() {
    const gl = this.gl,
      t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    return t;
  }
  put(t, cv, mips) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (mips) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
  }
  target(name, w, h, fmt = 'RGBA', mips = false) {
    const gl = this.gl,
      old = this.t[name];
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    if (old && old.w === w && old.h === h) return old;
    if (old) {
      gl.deleteTexture(old.tex);
      gl.deleteFramebuffer(old.fb);
    }
    const tex = gl.createTexture(),
      [i, f] = fmt === 'RG' ? [gl.RG16F, gl.RG] : [gl.RGBA16F, gl.RGBA];
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const L = mips ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1;
    gl.texStorage2D(gl.TEXTURE_2D, L, i, w, h);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return (this.t[name] = { tex, fb, w, h, fresh: true });
  }
  size(W, H, dpr) {
    const gl = this.gl;
    this.A = W / H;
    const w = Math.round(W * dpr),
      h = Math.round(H * dpr),
      s = this.scale;
    this.cv.width = Math.max(2, Math.round(w * s));
    this.cv.height = Math.max(2, Math.round(h * s));
    const big = Math.min(1, 1500 / Math.max(w, h));
    this.target('sharp', 1024, 720, 'RGBA', true);
    this.target('city', 1024, 720);
    const K = (n) => Math.min(1, n / Math.max(this.cv.width, this.cv.height)),
      k = K(1300),
      c = K(1900);
    this.target('base', this.cv.width * k * 0.4, this.cv.height * k * 0.4);
    this.target('soft', this.cv.width * k, this.cv.height * k, 'RGBA', true);
    this.target('still', this.cv.width * c, this.cv.height * c);
    this.target('clear', this.cv.width * c, this.cv.height * c);
    this.target('drop', this.cv.width, this.cv.height, 'RG');
    const b = this.t.bead,
      nb = this.target('bead', w * big, h * big, 'RG'),
      nf = this.target('fog', w * big, h * big);
    const y = this.A < 1 ? 0.5 : 0.43;
    this.view = this.A < 1 ? [-0.02, 0.0, y * this.A, y] : [-0.15, 0.075, y * this.A, y];
    return b !== nb;
  }
  use(P, target, u = {}, blend) {
    const gl = this.gl;
    gl.useProgram(P);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, target ? target.w : this.cv.width, target ? target.h : this.cv.height);
    let n = 0;
    for (const k in u) {
      const l = P.u[k];
      if (!l) continue;
      const v = u[k],
        [at, ty] = l;
      if (ty === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + n);
        gl.bindTexture(gl.TEXTURE_2D, v.tex || v);
        gl.uniform1i(at, n++);
      } else if (ty === gl.FLOAT) gl.uniform1f(at, v);
      else
        gl[ty === gl.FLOAT_VEC2 ? 'uniform2fv' : ty === gl.FLOAT_VEC3 ? 'uniform3fv' : 'uniform4fv'](at, v);
    }
    gl.activeTexture(gl.TEXTURE0);
    if (blend) {
      gl.enable(gl.BLEND);
      gl.blendEquation(blend[2] || gl.FUNC_ADD);
      gl.blendFunc(blend[0], blend[1]);
    } else gl.disable(gl.BLEND);
  }
  quad() {
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }
  many(a, n) {
    if (!n) return;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ib);
    gl.bufferData(gl.ARRAY_BUFFER, a.subarray(0, n * 8), gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
  mip(t) {
    this.gl.bindTexture(this.gl.TEXTURE_2D, t.tex);
    this.gl.generateMipmap(this.gl.TEXTURE_2D);
  }
  // the street without what moves in it; only when the hour has changed
  city(S) {
    for (const [t, V] of [
      [this.t.city, [0, 0, ...this.range]],
      [this.t.still, this.view],
    ]) {
      this.use(this.P.city, t, { uV: V, uPix: (V[3] * 2) / t.h, ...S });
      this.quad();
    }
    this.S = S;
    this.stale = true;
  }
  // signs, cars and lights go on top, then the whole of it is thrown out of focus
  street(lights, n, blades, nb, movers, nm, sign, t) {
    const gl = this.gl,
      { city, still, clear, sharp, base, soft } = this.t,
      R = this.range,
      V = this.view,
      S = this.S,
      one = [gl.ONE, gl.ONE],
      over = [gl.ONE, gl.ONE_MINUS_SRC_ALPHA],
      mapS = [0, 0, 1 / R[0], 1 / R[1]],
      mapV = [V[0], V[1], 1 / V[2], 1 / V[3]],
      r = 0.034;
    for (const [from, to, map] of [
      [city, sharp, mapS],
      [still, clear, mapV],
    ]) {
      this.use(this.P.copy, to, { uTex: from });
      this.quad();
      this.use(
        this.P.blade,
        to,
        { uMap: map, uTex: this.atlas, uT: t, uAmb: S.uDay * 0.3, uIcy: S.uIcy },
        over,
      );
      this.many(blades, nb);
      this.use(
        this.P.mover,
        to,
        { uMap: map, uTop: S.uTop, uHor: S.uHor, uLamp: S.uLamp, uOn: 1 - S.uDay },
        over,
      );
      this.many(movers, nm);
      this.use(this.P.light, to, { uMap: map, uSoft: [0, 0, 1] }, one);
      this.many(lights, n);
      if (to === clear) this.guests?.(to, 0);
      if (sign.gain > 0.001) {
        this.use(
          this.P.sign,
          to,
          { uMap: map, uAt: sign.at, uTex: this.signT, uGain: sign.gain * 2.1, uLod: 0 },
          over,
        );
        this.quad();
      }
    }
    this.mip(sharp);
    if (this.stale || sign.moving || (this.tick = (this.tick || 0) + 1) % 6 === 0) {
      this.use(this.P.blur, base, { uTex: sharp, uView: V, uRange: R, uR: r * 0.9, uDay: S.uDay });
      this.quad();
      this.stale = false;
    }
    this.use(this.P.copy, soft, { uTex: base });
    this.quad();
    if (sign.gain > 0.001) {
      this.use(
        this.P.sign,
        soft,
        { uMap: mapV, uAt: sign.at, uTex: this.signT, uGain: sign.gain * 1.4, uLod: 5 },
        over,
      );
      this.quad();
    }
    this.use(this.P.light, soft, { uMap: mapV, uSoft: [r, 2 / soft.h, 1] }, one);
    this.many(lights, n);
    this.guests?.(soft, 1);
    this.mip(soft);
  }
  beads(a, n, fade) {
    const gl = this.gl;
    if (fade) {
      this.use(this.P.fill, this.t.bead, { uC: [0, 0, 0, fade] }, [gl.ZERO, gl.ONE_MINUS_SRC_ALPHA]);
      this.quad();
    }
    this.use(this.P.drop, this.t.bead, { uA: [this.A, 1] }, [gl.ONE, gl.ONE, gl.MAX]);
    this.many(a, n);
  }
  rub(a, n) {
    if (!n) return;
    const gl = this.gl;
    this.use(this.P.rub, this.t.fog, { uA: [this.A, 1] }, [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA]);
    this.many(a, n);
    this.use(this.P.rub, this.t.bead, { uA: [this.A, 1] }, [gl.ZERO, gl.ONE_MINUS_SRC_ALPHA]);
    this.many(a, n);
  }
  wipe(a, n) {
    if (!n) return;
    const gl = this.gl;
    this.use(this.P.rub, this.t.bead, { uA: [this.A, 1] }, [gl.ZERO, gl.ONE_MINUS_SRC_ALPHA]);
    this.many(a, n);
  }
  // new breath settles; where a finger has been it settles more slowly
  fog(to, k, forget, hold) {
    const gl = this.gl;
    gl.colorMask(true, false, false, false);
    this.use(this.P.fill, this.t.fog, { uC: [to, 0, 0, k] }, [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA]);
    this.quad();
    gl.colorMask(false, true, false, false);
    this.use(this.P.fill, this.t.fog, { uC: [0, 0, 0, forget] }, [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA]);
    this.quad();
    gl.colorMask(true, true, true, true);
    if (hold > 0) {
      this.use(this.P.head, this.t.fog, { uTex: this.text, uK: hold }, [
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
      ]);
      this.quad();
    }
  }
  pane(drops, n, U) {
    const gl = this.gl,
      { sharp, clear, soft, drop, bead, fog } = this.t;
    gl.bindFramebuffer(gl.FRAMEBUFFER, drop.fb);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.use(this.P.drop, drop, { uA: [this.A, 1] }, [gl.ONE, gl.ONE]);
    this.many(drops, n);
    this.use(this.P.pane, null, {
      uSharp: sharp,
      uClear: clear,
      uSoft: soft,
      uDrop: drop,
      uBead: bead,
      uFog: fog,
      uText: this.text,
      uAbc: this.abc,
      uA: [this.A, 1],
      uRes: [this.cv.width, this.cv.height],
      uPx: [1 / this.cv.width, 1 / this.cv.height],
      uView: this.view,
      uRange: this.range,
      ...U,
    });
    this.quad();
  }
}
