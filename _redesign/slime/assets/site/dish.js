// The dish, on the graphics chip: a crowd of up to 1.2 million wandering agents that make the tissue, and the light that shows it.
import { HEAD, FLAT, LIB, BACK, bench } from './light.js';
// one step of every agent: smell ahead, turn, crawl. Those with nothing under them are carried to where the body is
const CRAWL =
  HEAD +
  `uniform sampler2D uA,uT,uG;uniform vec2 uN,uShift;uniform int uF;uniform float uRival,uGo,uPx;uniform vec4 uHex;out vec4 o;uint s;
uint mixed(uint v){v^=v>>16;v*=0x7feb352du;v^=v>>15;v*=0x846ca68bu;return v^(v>>16);}
float rnd(){s=s*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return float((w>>22u)^w)/4294967296.;}
float own(vec2 p,float k){vec2 u=p/uN;vec2 t=textureLod(uT,u,0.).rg;vec4 g=textureLod(uG,u,0.);float m=k<.5?t.r:t.g,e=k<.5?t.g:t.r,q=k<.5?g.r:g.g;return min(m,3.)*.62+q*1.5-e*1.2-max(0.,g.b-q*.7)*5.-g.a*4.;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(uA,c,0);s=mixed(uint(c.x)+uint(c.y)*4096u+7u);float t1=rnd(),t2=rnd(),t3=rnd();s=mixed(s^mixed(uint(uF)+91u));float k=t1<uRival?1.:0.;vec2 p=a.xy-uShift;float an=a.z;
if(p.x>-50.){float SO=(4.+11.*t2*t2)*uPx,SA=.36+.42*t3;float f=own(p+SO*vec2(cos(an),sin(an)),k),l=own(p+SO*vec2(cos(an+SA),sin(an+SA)),k),r=own(p+SO*vec2(cos(an-SA),sin(an-SA)),k);
if(f<l&&f<r)an+=rnd()<.5?.5:-.5;else if(l>f||r>f)an+=l>r?.42:-.42;an+=(rnd()-.5)*.34;float go=an;float dh=distance(p,uHex.xy);if(dh<uHex.z&&dh>uHex.w)go=floor(an/1.0471976+.5)*1.0471976+.5236;p+=vec2(cos(go),sin(go))*uGo*(.6+.8*t2);}
bool gone=p.x<0.||p.y<0.||p.x>uN.x||p.y>uN.y;float here=0.,full=0.,wall=0.;if(!gone){vec4 g=textureLod(uG,p/uN,0.);vec2 t=textureLod(uT,p/uN,0.).rg;here=k<.5?g.r:g.g;full=k<.5?t.r:t.g;wall=max(0.,g.b-here*.7);if(wall>.5)here=0.;}
float lost=gone?1.:wall>.5?.4:wall>.15?.14:here<.04?.05:full>3.4?.05:.003;if(rnd()<lost){bool ok=false;for(int i=0;i<4;i++){vec2 q=vec2(rnd(),rnd())*uN;vec4 g=textureLod(uG,q/uN,0.);vec2 t=textureLod(uT,q/uN,0.).rg;float w=(k<.5?g.r:g.g)*1.25-(k<.5?t.r:t.g)*.30-max(0.,g.b-(k<.5?g.r:g.g)*.8)*4.;if(rnd()<w){p=q;an=rnd()*6.2831853;ok=true;break;}}if(!ok&&(gone||full>3.4))p=vec2(-99.);}
o=vec4(p,mod(an,6.2831853),k);}`;
const DROP_V =
    HEAD +
    'uniform sampler2D uA;uniform vec2 uN;uniform int uW;uniform float uD;flat out vec2 c;void main(){vec4 a=texelFetch(uA,ivec2(gl_VertexID%uW,gl_VertexID/uW),0);c=a.w<.5?vec2(uD,0.):vec2(0.,uD);gl_Position=a.x<-50.?vec4(9.):vec4(a.xy/uN*2.-1.,0.,1.);gl_PointSize=1.;}',
  DROP_F = HEAD + 'flat in vec2 c;out vec4 o;void main(){o=vec4(c,0.,1.);}';
const FADE =
  HEAD +
  LIB +
  `uniform sampler2D uT,uG;uniform vec2 uN,uShift;uniform float uKeep;out vec4 o;void main(){vec2 p=gl_FragCoord.xy+uShift;vec4 g=textureLod(uG,gl_FragCoord.xy/uN,0.);if(p.x<0.||p.y<0.||p.x>uN.x||p.y>uN.y){o=vec4(g.rg*(.6+1.6*h2(p)),0.,1.);return;}ivec2 i=ivec2(p),m=ivec2(uN)-1;vec2 c=texelFetch(uT,i,0).rg,b=vec2(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)b+=texelFetch(uT,clamp(i+ivec2(x,y),ivec2(0),m),0).rg;c=mix(c,b/9.,.42)*uKeep;c*=1.-.30*max(0.,g.b-max(g.r,g.g)*.7)-.45*g.a;o=vec4(min(c,vec2(9.)),0.,1.);}`;
// what the network, the letters, the words and the cuts tell the agents
const HINT_V =
  HEAD +
  `in vec2 a;in vec4 b;in vec4 c;uniform vec2 uO,uS;out vec2 q;flat out vec2 h;flat out vec4 k;flat out vec2 dr;void main(){vec2 d=b.zw-b.xy;float l=length(d);vec2 t=l>.01?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);float w=abs(c.x)*1.6+4.;if(c.w<0.){t=vec2(1.,0.);n=vec2(0.,1.);h=abs(d)*.5;q=a*(h+w);}else{h=vec2(l*.5,0.);q=a*vec2(l*.5+w,w);}vec2 p=(b.xy+b.zw)*.5+t*q.x+n*q.y;k=c;dr=t;gl_Position=vec4((p-uO)/uS*2.-1.,0.,1.);}`;
const HINT_F =
    HEAD +
    'in vec2 q;flat in vec2 h;flat in vec4 k;flat in vec2 dr;out vec4 o;void main(){float d;if(k.w<0.){vec2 e=abs(q)-h;d=length(max(e,0.))+min(max(e.x,e.y),0.);}else d=length(vec2(max(abs(q.x)-h.x,0.),q.y));float w=max(k.x,.5),v=k.y*clamp(1.15-pow(d/w,2.5)*.75,0.,1.);if(k.w<0.)v=k.y*clamp(1.-d/w,0.,1.);o=k.z<.5?vec4(v,0.,0.,0.):k.z<1.5?vec4(0.,v,0.,0.):k.z<2.5?vec4(0.,0.,v,0.):vec4(0.,0.,0.,v);}',
  FLOW_F =
    HEAD +
    'in vec2 q;flat in vec2 h;flat in vec4 k;flat in vec2 dr;out vec4 o;void main(){float d=length(vec2(max(abs(q.x)-h.x,0.),q.y));float v=clamp(1.3-d/max(k.x*1.5,1.),0.,1.)*k.w;o=vec4(dr*v,0.,0.);}';
const CAM = `uniform vec3 uE;uniform vec4 uB;uniform vec2 uScr;`; // eye; tilt cosine, sine, focal length, -; screen in page pixels
const LAY = `vec4 lay(vec3 P){vec3 d=P-uE;vec3 up=vec3(0.,-uB.x,uB.y),fw=vec3(0.,-uB.y,-uB.x);float z=dot(d,fw);return vec4(d.x*uB.z/(uScr.x*.5),dot(d,up)*uB.z/(uScr.y*.5),z*1.0002-20.,z);}
`;
const LOOK =
  HEAD +
  LIB +
  BACK +
  `in vec2 uv;out vec4 o;uniform sampler2D uT,uG,uFl,uP;uniform vec2 uN,uO,uS,uC;uniform float uTime,uR,uBright,uWake;uniform vec3 uL;uniform vec4 uHx,uZap;` +
  CAM +
  `
vec2 bl(vec2 u,float lod){vec2 M=max(floor(uN/exp2(lod)),1.);vec2 p=u*M-.5,i=floor(p),f=p-i;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,w3=f*f*f/6.,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/M,h1=(i+1.5+w3/g1)/M;return (textureLod(uT,h0,lod).rg*g0.x+textureLod(uT,vec2(h1.x,h0.y),lod).rg*g1.x)*g0.y+(textureLod(uT,vec2(h0.x,h1.y),lod).rg*g0.x+textureLod(uT,h1,lod).rg*g1.x)*g1.y;}
vec2 bt(vec2 u){return bl(u,1.);}
float hi(vec2 t){float d=t.r+t.g;return d/(d+1.1);}
void main(){vec2 sc=(uv*2.-1.)*uScr*.5;vec3 dir=normalize(vec3(sc.x,-sc.y*uB.x-uB.y*uB.z,sc.y*uB.y-uB.x*uB.z));vec3 P;float far=0.;if(dir.z>-.02){P=uE+dir*9999.;far=1.;}else{float q=-uE.z/dir.z;P=uE+dir*q;far=ss(uB.z*1.5,uB.z*3.4,q);if(uB.y>.01)far=max(far,uB.y*ss(uB.z*.6,uB.z*1.45,q));}
vec3 V=-dir;vec2 w=P.xy,u=(w-uO)/uS;float in1=step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y)))*ss(0.,.03,min(u.y,1.-u.y)+step(uB.y,.001));
vec3 L=normalize(uL-vec3(w,0.));float ld=length(uL.xy-w)/uScr.y,pool=exp(-ld*ld*2.2);
// black glass with a skin of agar on it
float ag=fb(w*.011+3.),gr=vn(w*.9);vec3 col=vec3(.0036,.0033,.0029)*(.5+.9*ag)+vec3(.0125,.0105,.0078)*pool*(.4+.8*ag)+.0016*gr*pool;
vec2 cell=floor(w/34.),bc=(cell+.5+(vec2(h2(cell),h2(cell+7.))-.5)*.8)*34.;float br=1.2+5.*pow(h2(cell+3.),5.);if(h2(cell+11.)>.86){float bd=length(w-bc)/br;col+=vec3(.05,.045,.035)*(ss(1.25,.95,bd)*ss(.62,.98,bd))*(.35+.65*ss(-.4,1.,dot(normalize(w-bc+.01),normalize(uL.xy-w))))*(.4+pool);}
vec2 T0=vec2(0.);float b0=0.;vec3 tis=vec3(0.);float al=0.;
vec4 pr=textureLod(uP,uv,0.);
if(in1>0.){vec2 e=vec2(1.5)/uN;float beat=uTime*1.9-(w.x*.006+w.y*.008)-3.*vn(w*.004);float pu=1.+.16*sin(beat);
vec2 m5=bl(u,5.),m3=bl(u,3.);col+=(vec3(.34,.205,.028)*m5.r+vec3(.30,.03,.05)*m5.g)*.075;
T0=bt(u)*pu;float hL=hi(bt(u-vec2(e.x,0.))*pu),hR=hi(bt(u+vec2(e.x,0.))*pu),hD=hi(bt(u-vec2(0.,e.y))*pu),hU=hi(bt(u+vec2(0.,e.y))*pu);b0=hi(T0);
float wide=textureLod(uT,u-vec2(4.,0.)/uN,2.2).r+textureLod(uT,u-vec2(4.,0.)/uN,2.2).g,wR=textureLod(uT,u+vec2(4.,0.)/uN,2.2).r+textureLod(uT,u+vec2(4.,0.)/uN,2.2).g,wD=textureLod(uT,u-vec2(0.,4.)/uN,2.2).r+textureLod(uT,u-vec2(0.,4.)/uN,2.2).g,wU=textureLod(uT,u+vec2(0.,4.)/uN,2.2).r+textureLod(uT,u+vec2(0.,4.)/uN,2.2).g;vec2 G=vec2(hR-hL,hU-hD)*2.6+vec2(wR-wide,wU-wD)*.36;{vec2 k=vec2(10.)/uN;vec2 a0=textureLod(uT,u-vec2(k.x,0.),3.4).rg,a1=textureLod(uT,u+vec2(k.x,0.),3.4).rg,a2=textureLod(uT,u-vec2(0.,k.y),3.4).rg,a3=textureLod(uT,u+vec2(0.,k.y),3.4).rg;G+=vec2(a1.r+a1.g-a0.r-a0.g,a3.r+a3.g-a2.r-a2.g)*.30;}
// what is carried inside: grains that run one way and then back
vec2 fl=textureLod(uFl,u,0.).rg;float fs=min(length(fl),1.);fl=fs>.001?fl/max(length(fl),1e-4):vec2(0.);float surge=sin(uTime*.9),c1=fract(uTime*.55),c2=fract(uTime*.55+.5);vec2 mv=fl*34.*surge;float g1=vn((w-mv*(c1-.5))*.42),g2=vn((w-mv*(c2-.5))*.42+31.);float grain=mix(g1,g2,abs(c1*2.-1.));grain=mix(vn(w*.42+uTime*.15),grain,fs);
G+=(vec2(vn(w*.33+1.),vn(w*.33+9.))-.5)*.34*ss(.2,.6,b0);vec3 n=normalize(vec3(-G,1.));
float riv=T0.g/(T0.r+T0.g+1e-4);float film=ss(.10,.34,b0),body=ss(.24,.74,b0),fat=ss(.7,2.6,m3.r+m3.g);
vec3 thin=mix(vec3(.52,.36,.022),vec3(.42,.035,.07),riv),mid=mix(vec3(1.,.60,.020),vec3(.92,.10,.14),riv),deep=mix(vec3(.94,.36,.006),vec3(.55,.012,.05),riv);
float dh=distance(w,uHx.xy),hx=ss(uHx.z,uHx.z-50.,dh)*ss(uHx.w-50.,uHx.w,dh);thin=mix(thin,vec3(.40,.10,.02),hx);mid=mix(mid,vec3(1.,.27,.035),hx);deep=mix(deep,vec3(.72,.10,.01),hx);
float dz=distance(w,uZap.xy),zap=exp(-pow((dz-uZap.z)/46.,2.))*uZap.w;
vec3 alb=mix(thin,mid,body);alb=mix(alb,deep,fat*.55);alb*=.80+.42*grain*body+.10;alb=mix(alb,vec3(1.,.95,.8),zap*.9);
float nl=dot(n,L),dif=pow(max(nl,0.),1.35)*.92+.20*ss(-.7,1.,nl);float occ=mix(1.,.62,ss(.3,2.,m3.r+m3.g)*(1.-body));float edge=film*(1.-body);
tis=alb*(dif*(.55+.75*pool)*uBright*1.45)*occ+alb*vec3(1.,.55,.14)*.24+alb*vec3(1.,.8,.4)*edge*.30;tis+=mid*pow(clamp(1.-n.z,0.,1.),1.5)*.22*body;
vec3 H=normalize(L+V);float nh=max(dot(n,H),0.);float wet=.55+.45*vn(w*.07);vec3 H2=normalize(normalize(vec3(-.55,-.62,.62))+V);float n2=max(dot(n,H2),0.);tis+=vec3(1.,.97,.90)*(pow(nh,240.)*2.1+pow(nh,36.)*.20)*wet*film*(.5+pool)+vec3(.92,.96,1.)*(pow(n2,170.)*.75+pow(n2,26.)*.07)*wet*film;
vec3 rf=reflect(-V,n);float rr=length(rf.xy-vec2(.10,-.16));tis+=vec3(1.,.93,.78)*ss(.10,.0,abs(rr-.62))*.16*wet*body;float win=ss(.34,.26,abs(rf.x+.38))*ss(.30,.22,abs(rf.y+.42));tis+=vec3(1.,.96,.86)*win*.045*body*wet;tis+=zap*vec3(1.,.7,.35)*.6*film;
al=film*in1;vec2 off=normalize(w-uL.xy+.001)*7./uS;float sh=ss(.1,.8,hi(bt(u+off*-1.)));col*=1.-.75*sh*in1;}
col=mix(col,pr.rgb/max(pr.a,1e-3),pr.a*1.);float over=al*mix(1.,.62+.38*ss(.5,.8,b0),pr.a);col=mix(col,tis,over);
// the glass wall of the dish
float r=length(w-uC),rim=r-uR;if(rim>-60.){vec2 rd=(w-uC)/r;float la=dot(rd,normalize(uL.xy-uC+.01)),k=ss(-46.,-2.,rim)*(1.-ss(0.,3.,rim));col*=1.-.55*k;float g1=exp(-pow((rim+3.)/2.6,2.)),g2=exp(-pow((rim-13.)/3.2,2.)),g3=exp(-pow((rim+30.)/9.,2.));float band=.35+.65*pow(.5+.5*la,3.)+.7*pow(max(-la,0.),14.);if(rim>0.)col=vec3(.012,.012,.014)+col*.12*ss(30.,0.,rim);col+=vec3(.80,.90,1.)*(g1*.55+g2*.38)*band+vec3(.5,.55,.6)*g3*.05*band;if(rim>19.)col*=ss(60.,19.,rim)*.7+.15;}
col*=mix(1.,.0,far);if(uB.y>.3){float up=ss(.55,.97,uB.y),sl=uE.x*.0012;if(dir.z>-.02)col+=back(dir,sl,0.)*up;else{vec3 m=vec3(dir.xy,-dir.z);m.x+=(vn(w*.05)-.5)*.02;m.z+=(vn(w*vec2(.03,.012)+4.)-.5)*.03;float fr=.05+.95*pow(1.-m.z,7.);col+=back(m,sl,0.)*fr*up*(1.-.55*al)*.85;col+=lamp(vec3(dir.x,dir.y,.045))*far*up*.30;}}vec2 q=uv-.5;col*=1.-.62*dot(q,q);col=col*(1.+col*.12)/(1.+col*.42);col=pow(max(col,0.),vec3(1./2.2));col=mix(col,col*col*(3.-2.*col),.30);col+=(h2(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022;o=vec4(col*uWake,1.);}`;
// what is put down on the agar: oat flakes, salt, a bomb-shaped grain, a small blue penguin
const BIT_V =
  HEAD +
  CAM +
  LAY +
  'in vec2 a;in vec4 b;in vec4 c;out vec2 q;flat out vec4 k;flat out float an;void main(){q=a*1.12;k=c;an=b.w;float cc=cos(b.w),s=sin(b.w);vec2 p=q*b.z;gl_Position=lay(vec3(b.xy+vec2(p.x*cc-p.y*s,p.x*s+p.y*cc),0.));}';
const BIT_F =
  HEAD +
  LIB +
  `in vec2 q;flat in vec4 k;flat in float an;uniform vec2 uLd;uniform float uTime;out vec4 o;float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
void main(){vec2 l=ro(-an)*uLd;vec3 L=normalize(vec3(l,.8)),c=vec3(0.);float a=0.,px=fwidth(q.x)*1.2,s=k.y;vec3 n=vec3(0.,0.,1.);
if(k.x<.5){vec2 p=q*vec2(1.,1.42);p.y+=.12*p.x*p.x*(h2(vec2(s,2.))-.5)*4.;float r=length(p)+.10*(fb(p*2.6+s*9.)-.5)+.05*(fb(p*7.+s)-.5);a=ss(.94,.94-px*1.4,r);float cr=abs(p.y+.07*sin(p.x*3.+s*5.)),g=ss(.13,.0,cr)*ss(.9,.55,abs(p.x));vec2 gd=vec2(fb(p*6.+s+vec2(.06,0.))-fb(p*6.+s-vec2(.06,0.)),fb(p*6.+s+vec2(0.,.06))-fb(p*6.+s-vec2(0.,.06)));n=normalize(vec3(p*vec2(.55,.9)*pow(r,2.)-gd*2.2+vec2(0.,sign(p.y)*-g*.6),1.));c=mix(vec3(.80,.62,.36),vec3(.93,.80,.56),fb(p*5.+s*3.));c*=1.-.45*g;c=mix(c,vec3(.50,.30,.12),ss(.70,.98,r)*.7);c*=.35+.95*max(dot(n,L),0.);c+=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),24.)*.08;c=mix(c,c*vec3(1.05,.78,.30),k.z);}
else if(k.x<1.5){for(int i=0;i<22;i++){float f=float(i);vec2 p=q-(vec2(h2(vec2(f,s)),h2(vec2(s,f+3.)))-.5)*1.5*vec2(1.,.9);if(length(q-p)>.86)continue;float z=.07+.11*h2(vec2(f,s+7.));p=ro(h2(vec2(f+9.,s))*3.)*p;float e=max(abs(p.x),abs(p.y))-z;float m=ss(px,-px,e);if(m<=0.)continue;float br=.35+.5*h2(vec2(f*3.,s))+.5*step(abs(p.x)+abs(p.y),z*.9)*h2(vec2(f,s*2.))+.6*ss(-.03,.0,e);c=mix(c,vec3(.80,.90,1.)*br,m);a=max(a,m*.92*k.z);}}
else if(k.x<2.5){float R=.60;vec2 p=q*1.06-vec2(-.03,.09);float dsk=length(q);a=ss(1.,1.-px*1.5,dsk);c=mix(vec3(.90,.87,.78),vec3(1.,.105,.012),ss(.90,.90-px*1.5,dsk));float gr=fb(q*9.);c*=.72+.4*gr;c*=.62+.5*max(dot(normalize(vec3(q*pow(dsk,6.)*1.2,1.)),L),0.);
vec2 cp=p-vec2(.33,-.50);cp=ro(-.58)*cp;float cap=max(abs(cp.x)-.155,abs(cp.y)-.12),fu=min(min(seg(p,vec2(.40,-.60),vec2(.50,-.71)),seg(p,vec2(.50,-.71),vec2(.62,-.70))),seg(p,vec2(.62,-.70),vec2(.68,-.62)));c=mix(c,vec3(.90,.86,.74)*(.7+.4*sin(dot(p,vec2(60.,40.)))),ss(.034,.034-px,fu));float b=length(p)-R;float shd=ss(.16,-.02,length(p-l*-.07)-R);c*=1.-.45*shd*step(0.,b);vec3 m=normalize(vec3(p/R,sqrt(max(.02,1.-dot(p,p)/R/R))));vec3 blk=vec3(.012,.012,.016)+vec3(.10,.105,.12)*pow(max(dot(m,L),0.),1.4)+vec3(1.)*pow(max(dot(m,normalize(L+vec3(0.,0.,1.))),0.),60.)*.8+vec3(.5,.2,.08)*pow(1.-m.z,3.)*.5+.02*gr;c=mix(c,blk,ss(px,-px,cap));c=mix(c,blk,ss(px,-px,b));
float ck=min(min(seg(p,vec2(-.42,-.36),vec2(-.24,-.17)),seg(p,vec2(-.24,-.17),vec2(-.33,-.01))),min(seg(p,vec2(-.33,-.01),vec2(-.10,.12)),min(seg(p,vec2(-.10,.12),vec2(-.20,.30)),seg(p,vec2(-.24,-.17),vec2(-.08,-.24)))));c=mix(c,vec3(.93,.90,.82),ss(.030,.030-px,ck));vec2 sp=p-vec2(.70,-.60);float st=9.;for(int i=0;i<3;i++){float g=float(i)*1.0472+.3+k.z*uTime*3.;vec2 d=vec2(cos(g),sin(g))*(.17+.05*k.z*sin(uTime*23.+float(i)*2.));st=min(st,seg(sp,-d,d));}float sa=ss(.034,.034-px,st);c=mix(c,mix(vec3(.95,.92,.83),vec3(2.2,1.5,.7),k.z),sa);a=max(a,sa);c=mix(c,c*vec3(.9,.62,.18),k.w*.35);}
else{vec2 p=q*vec2(1.,-1.);p.y-=.02;float fl=sin(uTime*5.)*.10*k.z,bd=length((p-vec2(0.,-.08))*vec2(1.45,1.08))-.80;float wl=length(ro(.55+fl)*(vec2(abs(p.x),p.y)-vec2(.62,-.12))*vec2(3.2,1.25))-.52;float ft=length((vec2(abs(p.x),p.y)-vec2(.24,-.84))*vec2(1.,1.9))-.20;vec3 N=normalize(vec3(p*.9,.75));N.y=-N.y;float li=.45+.75*max(dot(N,L),0.);float m1=ss(px,-px,ft);c=mix(c,vec3(1.,.42,.05)*li,m1);a=max(a,m1);float m2=ss(px,-px,wl);c=mix(c,vec3(.03,.22,.62)*li,m2);a=max(a,m2);float m3=ss(px,-px,bd);c=mix(c,vec3(.05,.42,.86)*li,m3);a=max(a,m3);float bl=length((p-vec2(0.,-.26))*vec2(1.65,1.25))-.62;c=mix(c,vec3(.90,.95,1.)*li,ss(px,-px,bl)*m3);vec2 ep=vec2(abs(p.x)-.20,p.y-.32);c=mix(c,vec3(1.),ss(.135,.135-px,length(ep)));c=mix(c,vec3(.01,.015,.05),ss(.068,.068-px,length(ep-vec2(.0,-.02))));vec2 bk=p-vec2(0.,.13);c=mix(c,vec3(1.,.45,.04)*li*1.1,ss(px,-px,max(abs(bk.x)*.9+bk.y*-.6-.09,bk.y-.06)));c+=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),40.)*.35*m3;}
if(a<.004)discard;o=vec4(max(c,0.)*a,a);}`;
const DUST_V =
    HEAD +
    CAM +
    LAY +
    'in vec4 b;in vec4 c;uniform float uDpr;out vec4 k;void main(){vec4 p=lay(b.xyz);k=c;gl_Position=p;gl_PointSize=clamp(b.w*uB.z/max(p.w,1.),1.,60.)*uDpr;}',
  DUST_F =
    HEAD +
    LIB +
    'in vec4 k;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a=ss(1.,.35,r)*k.w;float hl=ss(.5,.0,length(q-vec2(-.3,-.35)));o=vec4((k.rgb*(.55+.6*(1.-r))+hl*.5)*a,a);}';

export function dish(canvas, opt) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    depth: true,
    powerPreference: 'high-performance',
  });
  if (!gl) throw 'no 3D here';
  if (!gl.getExtension('EXT_color_buffer_float')) throw 'no float pictures here';
  gl.getExtension('EXT_float_blend');
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  const { make, use, tex, fbo, drop, on, buf, vao } = bench(gl);
  make('crawl', FLAT, CRAWL);
  make('drop', DROP_V, DROP_F);
  make('fade', FLAT, FADE);
  make('hint', HINT_V, HINT_F);
  make('flow', HINT_V, FLOW_F);
  make('look', FLAT, LOOK);
  make('bit', BIT_V, BIT_F);
  make('dust', DUST_V, DUST_F);
  const big = buf(new Float32Array([-1, -1, 3, -1, -1, 3])),
    box = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])),
    full = vao(big, 2),
    none = gl.createVertexArray(),
    hintB = buf(),
    bitB = buf(),
    dustB = buf(),
    hintV = vao(box, 2, hintB),
    bitV = vao(box, 2, bitB),
    dustV = vao(null, 0, dustB);
  const crowd = soft
      ? [512, opt.full ? 512 : 384]
      : opt.small
        ? [640, 512]
        : opt.band
          ? [512, 512]
          : [1152, 1024],
    agents = [0, 1].map(() => {
      const d = new Float32Array(crowd[0] * crowd[1] * 4);
      for (let i = 0; i < d.length; i += 4) {
        d[i] = d[i + 1] = -99;
        d[i + 2] = Math.random() * 6.28;
      }
      return fbo(tex(gl.RGBA32F, ...crowd, gl.RGBA, gl.FLOAT, gl.NEAREST, d));
    });
  let N = [0, 0],
    trail = null,
    hint = null,
    flow = null,
    props = null,
    cw = 0,
    ch = 0,
    f = 0,
    share = 1,
    nHint = 0;
  const me = {
    gl,
    soft,
    crowd,
    dose: 1,
    get N() {
      return N;
    },
    set share(v) {
      share = v;
    },
    get share() {
      return share;
    },
  };
  // sim size in texels; the canvas in real pixels
  me.size = (nx, ny, w, h) => {
    if (nx !== N[0] || ny !== N[1]) {
      N = [nx, ny];
      trail?.forEach(drop);
      drop(hint);
      drop(flow);
      trail = [0, 1].map(() => fbo(tex(gl.RG16F, nx, ny, gl.RG, gl.HALF_FLOAT, gl.LINEAR_MIPMAP_LINEAR)));
      for (const t of trail) {
        gl.activeTexture(gl.TEXTURE7);
        gl.bindTexture(gl.TEXTURE_2D, t.t);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      hint = fbo(tex(gl.RGBA8, nx >> 1, ny >> 1, gl.RGBA, gl.UNSIGNED_BYTE));
      flow = fbo(tex(gl.RG16F, nx >> 2, ny >> 2, gl.RG, gl.HALF_FLOAT));
    }
    if (w !== cw || h !== ch) {
      cw = canvas.width = w;
      ch = canvas.height = h;
      drop(props);
      props = fbo(tex(gl.RGBA8, w, h, gl.RGBA, gl.UNSIGNED_BYTE));
    }
  };
  // hints: x0 y0 x1 y1 | width strength kind flow. kinds: 0 body, 1 rival, 2 keep out, 3 cut. flow -1: a box
  me.hints = (O, S, arr, n) => {
    if (arr) {
      nHint = n;
      gl.bindBuffer(gl.ARRAY_BUFFER, hintB);
      gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, n * 8), gl.DYNAMIC_DRAW);
    }
    n = nHint;
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(hintV);
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, hint.f);
    gl.viewport(0, 0, N[0] >> 1, N[1] >> 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendEquation(gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    use('hint', { uO: O, uS: S });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    gl.blendEquation(gl.FUNC_ADD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, flow.f);
    gl.viewport(0, 0, N[0] >> 2, N[1] >> 2);
    gl.clear(gl.COLOR_BUFFER_BIT);
    use('flow', { uO: O, uS: S });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, me.flows || 0);
    gl.disable(gl.BLEND);
  };
  me.crawl = ({ shift = [0, 0], rival = 0, hex = [0, 0, 0, 0], px = 1, go = 1.15, keep = 0.925 }) => {
    f++;
    const [A, B] = agents,
      [T, U] = trail,
      rows = Math.max(8, Math.round(crowd[1] * share));
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(full);
    on(1, T.t);
    on(2, hint.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, U.f);
    gl.viewport(0, 0, ...N);
    use('fade', { uT: 1, uG: 2, uN: N, uShift: shift, uKeep: keep });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    on(0, A.t);
    on(1, U.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, B.f);
    gl.viewport(0, 0, crowd[0], rows);
    use('crawl', {
      uA: 0,
      uT: 1,
      uG: 2,
      uN: N,
      uShift: shift,
      uF: f,
      uRival: rival,
      uGo: go * px,
      uPx: px,
      uHex: hex,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    on(0, B.t);
    on(1, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, U.f);
    gl.viewport(0, 0, ...N);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(none);
    use('drop', { uA: 0, uN: N, uW: crowd[0], uD: 0.075 * me.dose });
    gl.drawArrays(gl.POINTS, 0, crowd[0] * rows);
    gl.disable(gl.BLEND);
    agents.reverse();
    trail.reverse();
  };
  me.flood = () => {
    gl.bindVertexArray(full);
    on(1, trail[0].t);
    on(2, hint.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, trail[1].f);
    gl.viewport(0, 0, ...N);
    use('fade', { uT: 1, uG: 2, uN: N, uShift: [1e5, 0], uKeep: 1 });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    trail.reverse();
  };
  me.show = ({
    O,
    S,
    time,
    light,
    cam,
    center,
    radius,
    bright = 1,
    wake = 1,
    bits,
    dust,
    hex,
    zap,
    screen,
    dpr,
  }) => {
    const C = { uE: cam.eye, uB: [cam.c, cam.s, cam.f, 0], uScr: screen },
      inst = (b, d) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
        return d.length / 8;
      };
    on(1, trail[0].t);
    gl.generateMipmap(gl.TEXTURE_2D);
    on(4, null);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, props.f);
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (bits.length) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const n = inst(bitB, bits),
        l = [light[0] - center[0], light[1] - center[1]],
        q = Math.hypot(...l) + 1;
      gl.bindVertexArray(bitV);
      use('bit', { ...C, uLd: [(l[0] / q) * 0.6, (l[1] / q) * 0.6], uTime: time });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cw, ch);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    on(2, hint.t);
    on(3, flow.t);
    on(4, props.t);
    gl.bindVertexArray(full);
    use('look', {
      ...C,
      uT: 1,
      uG: 2,
      uFl: 3,
      uP: 4,
      uN: N,
      uO: O,
      uS: S,
      uC: center,
      uR: radius,
      uTime: time,
      uBright: bright,
      uWake: wake,
      uL: light,
      uHx: hex,
      uZap: zap,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (dust.length) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const n = inst(dustB, dust);
      gl.bindVertexArray(dustV);
      use('dust', { ...C, uDpr: dpr });
      gl.drawArrays(gl.POINTS, 0, n);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  };
  return me;
}
