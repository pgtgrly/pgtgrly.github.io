// The studio's end of the table: the fire, the front of the blast, a penguin who is just ahead of it, and five letters.
import { solid, HEAD, CLEAR, BOX_V } from './things.js';
import './light.js';
export { BOX_V };
export const FIZZ = solid(
  `
float fl(vec3 p,vec3 a,vec3 b){vec3 q=p-a,d=b-a;float k=sat(dot(q,d)/dot(d,d));vec3 e=q-d*k;return length(e*vec3(1.9,1.,1.))/1.5-mix(.13,.09,k)*(1.+.5*sin(k*3.1));}
float map(vec3 p){id=0;float f=uA.x;vec3 m=vec3(p.xy,abs(p.z));float d=length((p-vec3(0.,.72,0.))*vec3(1.06,.86,1.))-.60;d=smin(d,length((p-vec3(.05,1.40,0.))*vec3(1.,1.04,.96))-.485,.22);
 d=smin(d,cap(p,vec3(-.40,.32,0.),vec3(-.72,.20+.10*f,0.),.16,.05),.12);
 vec3 sh=vec3(-.02,1.02,.50),ha=mix(vec3(.16,1.56,.62),vec3(-.42,1.62+.10*sin(uA.y+sign(p.z)),1.18),f);d=smin(d,fl(m,sh,ha),.07);
 float t=min(cap(p,vec3(-.02,1.84,0.),vec3(-.22-.10*f,2.08,.03),.055,.018),cap(p,vec3(.04,1.84,.02),vec3(-.06-.12*f,2.14,-.05),.05,.016));d=smin(d,t,.05);
 float kick=sin(uA.y*1.0+(p.z>0.?0.:3.1))*.30*f;vec3 h=vec3(.02-.10*f+kick,.16,.27),fo=h+vec3(.24*(1.-f)-.10*f,-.09-.16*f,.03);put(d,cap(m,h,fo,.075,.06),1);vec3 q=m-fo-vec3(.05,0.,.02);q.xy=rot(-1.0*f)*q.xy;put(d,length(q*vec3(.62,1.7,.8))/1.5-.088,1);
 vec3 b=p-vec3(.50,1.33,0.);float up=length((b-vec3(.03,.045+.03*uA.z,0.))*vec3(.72,1.7,1.05))/1.5-.095,lo=length((b-vec3(-.02,-.05-.10*uA.z,0.))*vec3(.85,1.9,1.15))/1.5-.075;put(d,min(up,lo),2);put(d,length((b-vec3(-.03,-.02,0.))*vec3(1.,.8,1.))-.105*uA.z,5);
 put(d,length((m-vec3(.375,1.60,.185))*vec3(1.05,.88,1.))-.165,3);return d*.86;}`,
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){vec3 m=vec3(p.xy,abs(p.z));if(id==1||id==2)return shade(w,N,V,Mat(vec3(.98,.40,.035),.30,0.,.35,.6),ao,sh);if(id==5)return shade(w,N,V,Mat(vec3(.35,.03,.05),.5,0.,.2,0.),ao,sh);
 if(id==3){vec3 q=normalize(m-vec3(.375,1.60,.185));vec3 ax=normalize(vec3(.93,.06+uB.w,.16+uB.z*sign(p.z)));float a=acos(sat(dot(q,ax)));vec3 c=mix(vec3(.010,.020,.075),vec3(.93,.94,.92),smoothstep(.33,.37,a));c=mix(c,vec3(1.),smoothstep(.12,.08,length(q-normalize(ax+vec3(-.02,.18,.10*sign(p.z))))));return shade(w,N,V,Mat(c,.06,0.,.2,1.),ao,vec3(1.));}
 float belly=smoothstep(.05,-.03,max(length((p-vec3(.42,.70,0.))*vec3(.8,.86,1.08))-.50,-(p.x-.10)));float face=smoothstep(.04,-.03,length((m-vec3(.40,1.52,.17))*vec3(.9,.88,1.))-.285);float wh=max(belly,face);
 float down=n4(p*34.).x;vec3 c=mix(vec3(.10,.42,.86)*(.82+.36*down),vec3(.93,.95,.96)*(.86+.16*down),wh);c=mix(c,vec3(.035,.085,.30),smoothstep(.98,1.12,m.z)*(1.-wh));float rim=pow(1.-sat(dot(N,V)),2.4);return shade(w,N,V,Mat(c,.62,0.,.42,.12),ao,sh)+c*rim*(C1*sat(dot(N,L1)+.5)+C2*sat(dot(N,L2)+.5))*.8;}`,
  60,
  0.9,
);

export const TILE = solid(
  `
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)));}
float ar(vec2 p,float r,float a){p.x*=-1.;float t=atan(abs(p.y),p.x);return t<a?abs(length(p)-r):length(vec2(p.x,abs(p.y))-r*vec2(cos(a),sin(a)));}
float glyph(vec2 p,int c){p*=1.06;if(c==0)return ar(p-vec2(.015,0.),.215,2.35);if(c==1)return min(min(sg(p,vec2(-.20,-.23),vec2(0.,.24)),sg(p,vec2(.20,-.23),vec2(0.,.24))),sg(p,vec2(-.12,-.07),vec2(.12,-.07)));if(c==2)return min(sg(p,vec2(-.20,.23),vec2(.20,.23)),sg(p,vec2(0.,.23),vec2(0.,-.24)));
 if(c==3)return min(min(sg(p,vec2(-.14,-.23),vec2(-.14,.23)),sg(p,vec2(-.14,.23),vec2(.16,.23))),min(sg(p,vec2(-.14,0.),vec2(.12,0.)),sg(p,vec2(-.14,-.23),vec2(.16,-.23))));
 float d=min(sg(p,vec2(-.15,-.23),vec2(-.15,.23)),sg(p,vec2(-.02,-.01),vec2(.17,-.23)));d=min(d,min(sg(p,vec2(-.15,.23),vec2(.03,.23)),sg(p,vec2(-.15,-.01),vec2(.03,-.01))));vec2 q=p-vec2(.03,.11);return min(d,q.x>0.?abs(length(q)-.12):1e3);}
float map(vec3 p){id=0;p/=.76;float d=box(p,vec3(.42,.42,.17),.11);vec2 q=vec2(p.x*sign(p.z),p.y);float g=glyph(q,int(uB.x))-.052;loc.x=g;return max(d,-max(g,.150-abs(p.z)))*.68;}`,
  `
vec3 paint(vec3 p,vec3 n,vec3 w,vec3 N,vec3 V,float ao,vec3 sh,mat3 R){float ink=smoothstep(.012,-.004,loc.x)*step(.076,abs(p.z));vec3 c=mix(mix(vec3(.90,.89,.85),vec3(.98,.56,.055),uB.y),vec3(.018,.035,.16),ink);return shade(w,N,V,Mat(c,.14,0.,.35*(1.-ink),1.),ao,sh);}`,
  44,
  0.95,
);

// fire: gas with a skin, followed inwards until nothing more comes out. uA: age, radius
export const FIRE =
  HEAD(1, 1) +
  CLEAR +
  `uniform sampler2D tD; uniform vec2 uNF; uniform vec3 uFwd;
float thick(vec3 p,out float hot){vec3 q=p/uA.y;float r=length(q);float s=uA.x;vec3 k=q*1.55*(1.15-.35*sat(s*4.))-normalize(q+1e-4)*s*5.;float a=fb(k+3.),b=n4(k*4.6+a*2.).x,e=n4(k*11.).y;float bil=1.-abs(a*2.-1.);float d=1.02-r+(a-.5)*1.05+(bil-.5)*.34+(b-.5)*.30+(e-.5)*.10;d*=smoothstep(1.34,1.05,r);hot=sat(d*1.05+.08)*(1.25-r*.25);return sat(d*5.);}
vec3 burn(float t){return vec3(1.,.16,.018)*smoothstep(.03,.30,t)*1.5+vec3(1.,.36,.045)*smoothstep(.22,.58,t)*3.2+vec3(1.,.70,.26)*smoothstep(.50,.86,t)*7.+vec3(1.,.90,.74)*smoothstep(.80,1.10,t)*14.;}
void main(){vec3 rd=normalize(vW-uE),ro=uE-uM[3].xyz;float R=uA.y*1.32,b=dot(ro,rd),h=b*b-dot(ro,ro)+R*R;if(h<=0.)discard;h=sqrt(h);float a=max(-b-h,0.),e=-b+h;vec2 u=gl_FragCoord.xy/uR;float z=textureLod(tD,u,0.).r;float dd=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));e=min(e,dd/max(dot(rd,uFwd),.05));if(ro.y+uM[3].y+rd.y*e<0.)e=min(e,-(ro.y+uM[3].y)/rd.y);if(e<=a)discard;
 float st=(e-a)/float(FSTEPS),t=a+st*h21(gl_FragCoord.xy+uA.x*99.);vec3 c=vec3(0);float tr=1.;float cool=exp(-uA.x*5.5);
 for(int i=0;i<FSTEPS;i++){float ht;vec3 p=ro+rd*t;float d=thick(p,ht);if(d>.01){float x=1.-exp(-d*st*9./max(uA.y,.6)*1.6);float T=ht*(.34+.62*cool)*(.30+1.3*n4(p/uA.y*3.4+2.).x)*(.75+.5*n4(p/uA.y*8.+5.).z);vec3 l=burn(T);float o_;float up=thick(p+vec3(-.8,.5,-.4)*uA.y*.12,o_);l+=(C1*.22*(1.-up*.8)+uGel*.4+.02)*(1.-cool)*vec3(.5,.45,.42);c+=l*x*tr;tr*=1.-x;if(tr<.02)break;}t+=st;}
 o=vec4(c,1.-tr);}`;
// the front of it: air pressed so hard that it bends light. uA.x its radius
export const FRONT =
  HEAD(1, 1) +
  CLEAR +
  `
void main(){vec3 rd=normalize(vW-uE),ro=uE-uM[3].xyz;float b=-dot(ro,rd);vec3 q=ro+rd*b;float x=length(q)/uA.x;if(b<0.||x>1.03||x<.55)discard;float s=smoothstep(.62,.985,x)*smoothstep(1.02,.99,x);vec2 u=gl_FragCoord.xy/uR;vec4 cc=uVP*vec4(uM[3].xyz,1.);vec2 d=normalize((u-(cc.xy/cc.w*.5+.5))*vec2(uR.x/uR.y,1.)+1e-5);float rip=n4(vec3(normalize(q)*7.)).x-.5;
 float k=uB.x;vec2 e=d*(s*s*.040+rip*.006*s)*k;vec3 c;c.r=textureLod(tC,u-e*1.05,0.).r;c.g=textureLod(tC,u-e,0.).g;c.b=textureLod(tC,u-e*.95,0.).b;float edge=smoothstep(.93,.992,x)*smoothstep(1.012,.997,x);c+=(vec3(.55,.68,.85)*.42+uGel)*edge*k*(.5+1.1*n4(vec3(normalize(q)*5.+2.)).y)*(1.-smoothstep(.0,.04,-(uE+rd*b).y));o=vec4(min(c,vec3(30.)),1.);}`;

// hot specks, drawn as the short lines a flash makes of them
export const SPARK_V = `in vec4 aA,aB,aC; uniform mat4 uVP; uniform vec3 uE; uniform float uT,uLen; out vec2 vQ; out float vA;
vec3 at(float s){float k=3.2,f=(1.-exp(-k*s))/k;return aA.xyz+aB.xyz*f-vec3(0.,30.*s*s,0.);}
void main(){float s=uT-aA.w;vQ=vec2(0);vA=0.;if(s<=0.||abs(aC.x-7.)>.5){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 a=at(max(0.,s-uLen)),b=at(s);if(b.y<.02){a.y=max(a.y,.02);b.y=.02;}vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 p=mix(a,b,q.x),z=normalize(uE-p),x=normalize(b-a+vec3(1e-4,0.,0.)),y=normalize(cross(z,x));vQ=vec2(q.x,q.y*2.-1.);vA=exp(-s*(4.+6.*fract(aC.y)))*smoothstep(0.,.004,s);gl_Position=uVP*vec4(p+y*(q.y*2.-1.)*aB.w,1.);}`;
export const SPARK_F = `in vec2 vQ; in float vA; out vec4 o; void main(){float k=(1.-vQ.y*vQ.y)*smoothstep(0.,.8,vQ.x)*smoothstep(1.,.94,vQ.x);o=vec4(mix(vec3(1.,.28,.05),vec3(1.,.75,.38),vA)*k*vA*9.,0.);}`;
// a glare: x round glow, y a star with six arms
export const FLARE_V = `uniform mat4 uVP; uniform vec3 uE,uP; uniform float uS; out vec2 vQ; void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 z=normalize(uE-uP),x=normalize(cross(vec3(0.,1.,.001),z)),y=cross(z,x);vQ=q;gl_Position=uVP*vec4(uP+z*.12+(x*q.x+y*q.y)*uS,1.);}`;
export const FLARE_F = `in vec2 vQ; out vec4 o; uniform vec4 uK; uniform vec3 uTint; void main(){float r=length(vQ);float g=exp(-r*r*18.)*uK.x*smoothstep(1.,.6,r);float a=atan(vQ.y,vQ.x)+uK.z,s=abs(mod(a+.5236,1.0472)-.5236);float w=r*sin(s);float arm=smoothstep(.060,.035,w)*smoothstep(uK.w,uK.w-.06,r*cos(s));o=vec4(uTint*g+vec3(.95,.92,.84)*arm*uK.y,0.);}`;
