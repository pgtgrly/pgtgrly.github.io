/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch are made of: two window cleaners on a wet cradle, felt out along every line of sight.
// The glass is z = 0 and they stand behind it. x to the right, y up; the rail of the cradle is at y = 0.
export const VERTEX = `#version 300 es
in vec2 p;uniform vec4 uBox;out vec2 q;void main(){q=uBox.xy+p*uBox.zw;gl_Position=vec4(p,0,1);}`;

const TOOLS = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float box(vec3 p,vec3 b,float r){vec3 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}
float egg(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
float rod(vec3 p,vec3 a,vec3 b,float r,float s){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(r,s,h);}
float blend(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
`;

// how far to the nearest thing, and which one it is
const SHAPE = `
const float OIL=1.,SHELL=2.,RUBBER=3.,LAMP=4.,STEEL=5.,GLOVE=6.,BRASS=7.,PALE=8.,CREAM=9.,NOSE=10.,TONGUE=11.,BOARD=12.,EAR=13.;
uniform vec3 uBotAt,uDogAt;              // where they stand; z of the dog's is the wag
uniform vec4 uBotHead,uDogHead;          // turn, nod, tilt, and how far they duck; for the dog: turn, nod, nose across, nose up
uniform vec4 uBlade;                     // the squeegee: across, up, slant, how firmly it is on the glass
uniform vec3 uElbow,uEars;               // his elbow; both ears of the dog (0 hangs, 1 up) and how far the tongue is out
float what;vec3 at;
void near(inout float d,float e,float w){if(e<d){d=e;what=w;}}
float cradle(vec3 p,float d){
 near(d,length(vec2(p.y+.02,p.z+.17))-.026,STEEL);
 near(d,box(p-vec3(0.,-.38,-.05),vec3(2.,.16,.012),.01),BOARD);
 near(d,rod(vec3(abs(p.x)-1.13,p.yz),vec3(0.,-.4,-.17),vec3(0.,2.,-.17),.011,.011),RUBBER);
 return d;}
float botch(vec3 p,float d){
 vec3 b=p-vec3(uBotAt.xy,0.);float far=length((b-vec3(0.,.52,-.36))*vec3(1.,.72,1.))-.80;if(far>.06&&far<d-.0)return min(d,far+.03);
 vec3 h=b-vec3(0.,.80-uBotHead.w,-.36);h.xz*=turn(uBotHead.x);h.yz*=turn(uBotHead.y);h.xy*=turn(uBotHead.z);
 float e=box(h,vec3(.265,.205,.20),.085);if(e<d){d=e;what=SHELL;at=h;}
 vec3 o=h-vec3(0.,.015,-.03);float hood=box(o,vec3(.345,.292,.25),.20),inner=box(o-vec3(0.,-.03,.10),vec3(.292,.238,.30),.13);hood=max(hood,-inner);
 vec3 v=h-vec3(0.,.225,.18);v.yz*=turn(-.42-1.1*v.x*v.x);hood=blend(hood,egg(v,vec3(.255,.020,.125)),.05);near(d,hood,OIL);
 vec3 s=h-vec3(.125,.0,-.05);near(d,rod(s,vec3(0.,.26,0.),vec3(.035,.44,-.02),.012,.010),RUBBER);near(d,length(s-vec3(.037,.465,-.02))-.036,LAMP);
 vec3 c=b-vec3(0.,0.,-.42);float k=clamp((.60-uBotHead.w-c.y)/1.05,0.,1.),a=atan(c.x,c.z+.1),R=mix(.150,.375,pow(k,.75))+.012*k*sin(a*9.+1.)+.006*k*sin(a*17.);
 float cape=max((length(c.xz*vec2(1.,1.22))-R)*.74,c.y-.62+uBotHead.w);near(d,cape,OIL);
 near(d,length(vec3(c.x,mod(c.y+.06,.20)-.10,c.z-R*.80-.012)*vec3(1.,1.,1.4))-.022+step(.50,c.y)+step(c.y,-.05),BRASS);
 vec3 sh=vec3(-.18,.47-uBotHead.w,-.36),el=uElbow-vec3(uBotAt.xy,0.),hd=vec3(uBlade.xy,0.)-vec3(uBotAt.xy,0.)+vec3(.02,-.17,-.13);
 near(d,blend(rod(b,sh,el,.085,.072),rod(b,el,mix(el,hd,.80),.072,.088),.03),OIL);near(d,egg(b-hd,vec3(.066,.060,.062)),GLOVE);near(d,rod(b,mix(el,hd,.76),hd,.044,.046),GLOVE);
 vec3 l=vec3(.27,.035,-.17);near(d,blend(rod(b,vec3(.18,.47-uBotHead.w,-.38),vec3(.33,.25,-.40),.085,.072),rod(b,vec3(.33,.25,-.40),mix(vec3(.33,.25,-.40),l,.74),.072,.088),.03),OIL);near(d,egg(b-l,vec3(.070,.050,.060)),GLOVE);
 return d;}
float squeegee(vec3 p,float d){
 vec3 g=p-vec3(uBlade.xy,-.018-(1.-uBlade.w)*.10);if(length(g)-.36>d)return d;g.xy*=turn(-uBlade.z);
 near(d,box(g-vec3(0.,.018,-.020),vec3(.235,.017,.015),.008),BRASS);near(d,box(g-vec3(0.,-.006,-.002),vec3(.242,.022,.006),.004),RUBBER);
 near(d,rod(g,vec3(0.,.01,-.03),vec3(.02,-.20,-.12),.017,.021),BRASS);return d;}
float fetch(vec3 p,float d){
 vec3 b=p-vec3(uDogAt.xy,0.);float far=length((b-vec3(0.,.30,-.34))*vec3(1.,.9,1.))-.66;if(far>.06&&far<d)return min(d,far+.03);
 vec3 a=vec3(abs(b.x),b.yz);
 vec3 tip=vec3(uDogHead.zw,-.004)-vec3(uDogAt.xy,0.);
 vec3 h=b-tip;h.xz*=turn(uDogHead.x);h.yz*=turn(uDogHead.y);h-=vec3(0.,.052,-.375);vec3 m=vec3(abs(h.x),h.yz);
 float e=box(h,vec3(.200,.160,.165),.070);if(e<d){d=e;what=PALE;at=h;}
 float sn=box(h-vec3(0.,-.075,.235),vec3(.094,.068,.115),.052);near(d,sn,CREAM);
 near(d,egg(h-vec3(0.,-.040,.348),vec3(.044,.032,.030)),NOSE);
 if(uEars.z>.02){vec3 g=h-vec3(0.,-.138-.062*uEars.z,.285);near(d,egg(g,vec3(.052,.016+.058*uEars.z,.036)),TONGUE);}
 float up=h.x<0.?uEars.x:uEars.y;vec3 r=m-vec3(.160,.128,-.02);float hang=.20+2.35*up*up;r.xy*=turn(hang);float k=clamp(-r.y/.27,0.,1.);r.z+=.10*k*k*(1.-up);
 near(d,(length(vec3(r.x/(.040+.042*sin(k*2.6)),(r.y+.27*k)/.05,r.z/.022))-1.)*.018,EAR);
 vec3 nk=tip+vec3(0.,-.02,-.44),bt=vec3(0.,.24,-.42);near(d,rod(b,bt,nk,.115,.098),RUBBER);
 {vec3 u=normalize(nk-bt),w=b-mix(bt,nk,.72);float y=dot(w,u),q=length(w-u*y);near(d,max(q-.130,abs(y)-.026)-.008,GLOVE);near(d,length(w-u*-.05-vec3(0.,-.03,.135))-.030,BRASS);}
 near(d,blend(egg(b-vec3(0.,.08,-.46),vec3(.215,.30,.21)),rod(a,vec3(.10,.22,-.36),vec3(.125,.06,-.22),.080,.060),.05),OIL);
 near(d,box(a-vec3(.128,.030,-.160),vec3(.058,.036,.070),.034),CREAM);
 // it sits in the bucket, among the suds
 vec3 pl=b-vec3(0.,-.115,-.46);near(d,max(length(pl.xz)-mix(.19,.25,clamp(pl.y/.23+.5,0.,1.)),abs(pl.y)-.115)*.9,GLOVE);
 float an=floor(atan(pl.x,pl.z)*2.1+.5)/2.1;near(d,length(pl-vec3(sin(an)*.215,.125+.018*sin(an*5.),cos(an)*.215))-.052-.014*sin(an*7.),CREAM);
 float w=uDogAt.z;near(d,rod(b,vec3(.15,.02,-.60),vec3(.30+w*.05,.24,-.62),.030,.024),RUBBER);near(d,rod(b,vec3(.30+w*.05,.24,-.62),vec3(.33+w*.16,.46,-.58),.024,.018),RUBBER);near(d,length(b-vec3(.33+w*.16,.49,-.58))-.040,LAMP);
 return d;}
float reach(vec3 p){what=0.;float d=9.;d=cradle(p,d);d=botch(p,d);d=squeegee(p,d);d=fetch(p,d);return d;}
`;

// the night on them: the street behind in every wet edge, a little lamplight from this room in front
const LIGHT = `
uniform sampler2D uSharp;uniform vec2 uRange;uniform vec3 uTop,uHor,uFace,uRoom;uniform vec4 uEyes,uDogEyes;uniform float uT,uPx,uFlash,uWet;
in vec2 q;out vec4 o;
vec3 street(vec2 d,float lod){return textureLod(uSharp,clamp(d/uRange*.5+.5,.02,.98),lod).rgb;}
vec3 around(vec3 r,float lod){
 vec3 city=street(r.xy/max(-r.z,.32)*.62+vec2(0.,.05),lod)*1.5;
 vec2 w=r.xy/max(r.z,.2);float win=smoothstep(.62,.40,abs(w.x))*smoothstep(.50,.30,abs(w.y-.05));
 vec3 home=vec3(.010,.012,.020)+uTop*.8*smoothstep(-.1,.9,r.y)+uRoom*win*1.7;
 return mix(city,home,smoothstep(-.12,.30,r.z));}
// a screen for a face: two bars of light that look, blink, smile or stare. e: look sideways, look up, shut, mood (0 calm, 1 glad, 2 scared)
vec4 face(vec2 p,vec2 half_,vec4 e){vec2 g=abs(p)-half_+.055;float edge=length(max(g,0.))+min(max(g.x,g.y),0.)-.055,on=smoothstep(.004,-.004,edge);
 vec2 k=vec2(abs(p.x-e.x*.030),p.y-e.y*.026)-vec2(half_.x*.44,.0);float s=half_.y;
 float glad=clamp(e.w,0.,1.)*(1.-clamp(e.w-1.,0.,1.)),scare=clamp(e.w-1.,0.,1.);
 vec2 bar=vec2(s*mix(.20,.34,scare),s*mix(.50,.44,scare)*max(1.-e.z,.10));
 float calm=length(max(abs(k)-bar+bar.x*.8,0.))-bar.x*.8;
 float arc=max(abs(length(k-vec2(0.,-s*.20))-s*.42)-s*.105,-(k.y-(-s*.05)));
 float d=mix(calm,arc,step(.5,glad));float lit=smoothstep(.005,-.005,d)*on;
 float scan=.86+.14*sin(p.y*620.);return vec4(uFace*(lit*3.4*scan+.10*on*exp(-max(d,0.)*16.)),on);}
void main(){vec3 ro=vec3(0.,.42,3.4),rd=normalize(vec3(q,0.)-ro);float t=(ro.z-.03)/-rd.z,far=(ro.z+1.02)/-rd.z,d=9.,close=9.;bool hit=false;vec3 p;
 for(int i=0;i<54;i++){p=ro+rd*t;d=reach(p);close=min(close,d);if(d<.0016){hit=true;break;}t+=d*.88;if(t>far)break;}
 float cover=hit?1.:smoothstep(uPx*1.2,0.,close);
 // the rain that bounces off the two of them
 if(!hit){float halo=smoothstep(.075,.0,close)*uWet;vec2 c=floor(q*vec2(120.,120.)),f=fract(q*120.)-.5;float n=h1(c+floor(uT*14.));float s=step(1.-.10*halo,n)*smoothstep(.34,.1,length(f));if(cover<=.01&&s<=.01)discard;if(cover<=.01){o=vec4(street(q*.4,4.)*1.2+.10,1.)*s*.7;return;}}
 float w=what;vec3 h=at;vec2 e=vec2(.0016,-.0016);
 vec3 N=normalize(e.xyy*reach(p+e.xyy)+e.yyx*reach(p+e.yyx)+e.yxy*reach(p+e.yxy)+e.xxx*reach(p+e.xxx));
 float dark=clamp(reach(p+N*.05)/.05,0.,1.)*.6+.4*clamp(reach(p+N*.14)/.14,0.,1.);
 float rough=3.5,shine=.5;vec3 base=vec3(.03);
 if(w==OIL){base=vec3(.95,.50,.020);rough=3.2;shine=.55;N=normalize(N+.10*vec3(vn(p.xy*vec2(26.,9.))-.5,vn(p.xy*vec2(11.,22.)+7.)-.5,0.));}
 else if(w==SHELL){base=vec3(.10,.135,.20);rough=2.6;shine=.6;}
 else if(w==PALE){base=vec3(.50,.55,.60);rough=2.6;shine=.55;}
 else if(w==CREAM){base=vec3(.74,.70,.62);rough=3.;shine=.45;}
 else if(w==RUBBER){base=vec3(.018,.022,.034);rough=3.4;shine=.40;}
 else if(w==STEEL){base=vec3(.10,.115,.14);rough=2.2;shine=.9;}
 else if(w==BOARD){base=vec3(.022,.030,.055);rough=3.6;shine=.10;}
 else if(w==EAR){base=vec3(.13,.16,.23);rough=3.4;shine=.40;}
 else if(w==GLOVE){base=vec3(.88,.035,.20);rough=3.2;shine=.42;}
 else if(w==BRASS){base=vec3(.55,.30,.07);rough=2.;shine=1.;}
 else if(w==NOSE){base=vec3(.010);rough=2.;shine=.7;}
 else if(w==TONGUE){base=vec3(.80,.16,.20);rough=3.;shine=.5;}
 // beads of rain, each with its own small slope, and threads that run down
 {vec2 g=(abs(N.x)>.7?p.zy:abs(N.y)>.75?p.xz:p.xy)*mix(34.,52.,step(.5,h1(floor(p.xy*3.))));vec2 c=floor(g),f=fract(g)-.5;float n=h1(c+w);vec2 off=(vec2(h1(c+3.1),h1(c+7.7))-.5)*.5;float R=mix(.12,.34,n*n);vec2 v=(f-off)/R;float k=step(w==OIL?.42:.72,n)*step(dot(v,v),1.)*uWet;
  float run=smoothstep(.10,.0,abs(fract(p.x*9.+.12*sin(p.y*17.+floor(p.x*9.)*4.))-.5))*step(.55,h1(vec2(floor(p.x*9.),2.)))*smoothstep(.5,.9,vn(vec2(floor(p.x*9.)*5.,p.y*3.+uT*1.1)))*uWet;
  N=normalize(N+vec3(v*k*.95,0.)+vec3(run*.5*sign(fract(p.x*9.)-.5),0.,0.));rough=mix(rough,.5,max(k,run*.8));shine=mix(shine,1.3,k);base*=1.-.25*k;}
 vec3 V=-rd,r=reflect(rd,N);float fres=.045+.955*pow(1.-max(dot(N,V),0.),4.5);
 vec3 L=street(vec2(-.55,.02),6.),R=street(vec2(.50,.02),6.),D=street(vec2(0.,-.25),6.);
 vec3 in_=uRoom*(.05+.80*pow(max(N.z*.8+N.y*.2-N.x*.25,0.),1.7))+L*5.*pow(max(-N.x*.8-N.z*.35+.25,0.),1.3)+R*5.*pow(max(N.x*.8-N.z*.35+.25,0.),1.3)+D*.9*max(-N.y,0.)+(uTop*3.+uHor*.8)*(.35+.65*max(N.y,0.));
 vec3 c=base*in_*dark;vec3 back=around(r,rough);
 if(w==BRASS||w==STEEL)c=c*.35+back*base*3.2*dark;else c+=back*(fres+.035)*shine*1.6*mix(.5,1.,dark);
 c+=(L*step(N.x,0.)+R*step(0.,N.x))*2.6*pow(1.-max(dot(N,V),0.),2.6)*(base+.25)*dark;
 c+=uFlash*vec3(.55,.70,1.)*(base+.12)*(.25+.9*max(-N.z*.4+N.y*.6+.2,0.));
 if(w==SHELL&&h.z>.13){vec4 f=face(h.xy-vec2(0.,-.002),vec2(.222,.158),uEyes);vec2 g=abs(h.xy)-vec2(.222,.158);c=mix(c,c*.22+f.rgb,f.a);}
 if(w==PALE&&h.z>.10){vec4 f=face(h.xy-vec2(0.,.045),vec2(.156,.088),uDogEyes);c=mix(c,c*.22+f.rgb,f.a);}
 if(w==CREAM&&length(p.xy-uDogHead.zw)<.2){vec2 k=p.xy-uDogHead.zw;c*=1.-.75*smoothstep(.007,.002,abs(k.y+.062-1.9*k.x*k.x))*step(abs(k.x),.055)-.5*smoothstep(.006,.002,abs(k.x))*step(k.y,-.02)*step(-.062,k.y);}
 if(w==LAMP)c=vec3(1.,.10,.035)*(1.6+.5*sin(uT*2.2+p.x*9.))+back*.3;
 // where the nose is pressed flat against the glass
 if(w==NOSE&&p.z>-.012)c=mix(c,vec3(.050,.040,.046)+uRoom*.05,smoothstep(-.012,-.006,p.z));
 // the light of each face on what is near it
 {vec3 g=p-vec3(uBotAt.xy,0.)-vec3(0.,.78-uBotHead.w,-.10);c+=uFace*base*.55*exp(-dot(g,g)*9.)*max(.3+N.z*.2-dot(N,normalize(g))*.6,0.)*step(.5,abs(w-SHELL));}
 o=vec4(c*cover,cover);}`;

export const FRAGMENT =
  '#version 300 es\nprecision highp float;precision highp sampler2D;\n' + TOOLS + SHAPE + LIGHT;
