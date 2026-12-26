/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the graphics card is told: how a panel is inked, how paper looks, how a balloon is drawn round its words.
export const WINDOWS = 8; // most windows one panel can be cut into
export const CORNERS = WINDOWS * 4;

export const NOISE = `float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}`;
const INKS = `const vec3 IC=vec3(.03,.60,.79),IM=vec3(.90,.13,.42),IY=vec3(1.,.83,.10),IK=vec3(.085,.075,.085);`;

export const FLAT = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
export const PLACED =
  'uniform vec4 uRect;uniform vec2 uView;varying vec2 u,q;void main(){u=vec2(uv.x,uv.y);q=uRect.xy+vec2(uv.x,1.-uv.y)*uRect.zw;gl_Position=vec4(q.x/uView.x*2.-1.,1.-q.y/uView.y*2.,0.,1.);}';
export const PAPER_CORNERS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const ON_PAPER =
  'uniform sampler2D tP;uniform vec2 uOrg;varying vec2 u,q;vec3 paper(vec2 g){return texture2D(tP,g/430.).rgb;}';

/* contour lines, solid blacks that feather into strokes, then three plates of dots, each a little out of place.
   stage runs from 0 (blank) over pencil and pen to 1 (all plates printed) */
export const INK = `precision highp float;precision highp sampler2D;out vec4 o;uniform sampler2D tA,tB,tC;uniform vec2 uRes,uFull,uOrg,uB,uP[${CORNERS}];uniform int uN[${WINDOWS}];uniform float uSt[${WINDOWS}];uniform vec4 uInk;uniform float uS,uSeed,uPitch,uLine,uNight,uBorder;${NOISE}${INKS}
float poly(vec2 p,int a,int n){float d=1e9,s=1.;vec2 q=uP[a+n-1];for(int i=0;i<n;i++){vec2 v=uP[a+i],e=q-v,w=p-v,b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v.y,p.y<q.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;q=v;}return s*sqrt(d);}
float dots(vec2 p,float a,float cov){if(cov<.02)return 0.;if(cov>.97)return 1.;float s=sin(a),c=cos(a);vec2 q=mat2(c,-s,s,c)*p/uPitch;float e=.62/(uPitch*uS)*1.6;if(cov<.62){float r=sqrt(cov/3.1416);return smoothstep(r+e,r-e,length(fract(q)-.5));}float r=sqrt((1.-cov)/3.1416);return 1.-smoothstep(r+e,r-e,length(fract(q+.5)-.5));}
void main(){vec2 fp=gl_FragCoord.xy,p=vec2(fp.x,uRes.y-fp.y)/uS,pg=p+uOrg;vec2 wb=(vec2(vn(p*.031+uSeed),vn(p*.031+uSeed+40.))-.5)*2.1+(vec2(vn(p*.13+uSeed*3.),vn(p*.13+uSeed*3.+9.))-.5)*.8;
float d=1e9;vec2 pb=p+(vec2(vn(pg*.02),vn(pg*.02+7.))-.5)*2.6+(vn(pg*.16)-.5)*.7;int a=0;float stage=1.;for(int i=0;i<${WINDOWS};i++){int n=uN[i];if(n<3)break;float q=poly(pb,a,n);if(q<d){d=q;stage=uSt[i];}a+=n;}bool in0=d<0.;
vec2 uv=(fp+wb*uS)/uFull;vec4 B=texture(tB,uv),C=texture(tC,uv);bool brk=B.w>99.5;if(!in0&&!brk){B=vec4(0.,0.,1e3,0.);C=vec4(1.,1.,.33,1.);}
float dkside=smoothstep(.75,.2,C.r),R=uLine*uS*(.55+.85*vn(p*.045+3.))*(.8+.75*dkside)*max(C.b*3.,.25),hit=0.,cr=0.;vec3 n0=vec3(B.xy,sqrt(max(0.,1.-dot(B.xy,B.xy))));float slope=sqrt(1.-n0.z*n0.z)/max(n0.z,.12);
for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*R,g=float(i)*2.39996;vec2 of=vec2(cos(g),sin(g))*r;vec4 b=texture(tB,uv+of/uFull);if(!in0&&b.w<99.5)b=vec4(0.,0.,1e3,0.);float dz=abs(b.z-B.z),mn=min(b.z,B.z),al=mn*(.012+slope*r/uRes.y*1.9);float e=max(step(al,dz),step(.5,abs(b.w-B.w)));hit+=e;if(e<.5&&r<R*.75){vec3 n=vec3(b.xy,sqrt(max(0.,1.-dot(b.xy,b.xy))));cr+=step(dot(n,n0),.74);}}
float ln=max(smoothstep(.13,.30,hit/20.),smoothstep(.10,.26,cr/20.)*.96);vec4 A=texture(tA,uv);bool there=in0||brk;if(!there)A=vec4(0.);
float t=C.r+(vn(p*.42)-.5)*.07+(vn(p*.05+uSeed)-.5)*.05,half_=smoothstep(uB.y,uB.x,t),aa=.22;float K=there?smoothstep(half_*1.12+aa*.5,half_*1.12-aa*.5,C.g+.04)*smoothstep(.02,.1,half_):0.;
float ink=smoothstep(.22,.62,stage+(vn(p*.02)-.5)*.12-(p.x/uRes.x*uS)*.14),pen=smoothstep(.0,.3,stage+(vn(p*.017+5.)-.5)*.2-(p.y/uRes.y*uS)*.1)*(1.-ink);
float k=max(max(ln,K),A.a)*(.955+.045*vn(p*1.7));vec3 T=vec3(1.);
vec3 on=vec3(smoothstep(.78,.86,stage),smoothstep(.68,.76,stage),smoothstep(.58,.66,stage)),sl=1.-vec3(smoothstep(.78,1.,stage),smoothstep(.68,.92,stage),smoothstep(.58,.82,stage));
vec2 oc=vec2(-1.5,.8)+vec2(-22.,9.)*sl.x*sl.x,om=vec2(1.1,1.2)+vec2(17.,13.)*sl.y*sl.y,oy=vec2(.5,-1.1)+vec2(6.,-20.)*sl.z*sl.z;
#define PL(of) ((fp+wb*uS*.6+vec2(of.x,-of.y)*uS)/uFull)
vec4 b1=texture(tB,PL(oc)),b2=texture(tB,PL(om)),b3=texture(tB,PL(oy));vec2 s1=texture(tC,PL(oc)).rg;float sc=step(s1.x,.55);float c=texture(tA,PL(oc)).r+sc*.25,m=texture(tA,PL(om)).g+step(texture(tC,PL(om)).r,.42)*.25,y=texture(tA,PL(oy)).b;if(uNight>0.){c=min(1.,c+.5*uNight);m=min(1.,m*.8+.25*uNight);y*=1.-.5*uNight;}
if(!in0){c*=step(99.5,b1.w);m*=step(99.5,b2.w);y*=step(99.5,b3.w);}
float gr=.80+.2*vn(pg*.9)+.10*(vn(pg*.21)-.5);T*=mix(vec3(1.),IC,dots(pg+oc,.262,c)*on.x*gr*uInk.x);T*=mix(vec3(1.),IM,dots(pg+om,1.309,m)*on.y*gr*uInk.y);T*=mix(vec3(1.),IY,dots(pg+oy,0.,y)*on.z*min(1.,gr+.06)*uInk.z);
T*=mix(vec3(1.),IK,k*ink*uInk.w);if(pen>.01){float pl=0.;for(int j=0;j<2;j++){vec2 q=uv+(vec2(vn(p*.02+float(j)*9.),vn(p*.02+float(j)*17.+4.))-.5)*7.*uS/uFull;vec4 c0=texture(tB,q);float s=0.;for(int i=0;i<5;i++){vec4 b=texture(tB,q+vec2(cos(float(i)*1.256),sin(float(i)*1.256))*1.1*uS/uFull);s+=max(step(c0.z*.02+c0.z*.02,abs(b.z-c0.z)),step(.5,abs(b.w-c0.w)));}pl=max(pl,step(1.5,s)*(.5+.5*vn(p*.6)));}T*=mix(vec3(1.),vec3(.42,.66,.86),pl*pen*(there?1.:0.));}
float al=there?1.:max(ln,0.);float bw=uBorder*(.75+.5*vn(pg*.03+2.));if(uBorder>0.){float bl=smoothstep(bw+.7,bw-.4,abs(d))*(brk?0.:1.);T*=mix(vec3(1.),IK,bl*max(ink,pen*.35));al=max(al,bl);}
o=vec4(T,al);}`;

export const PAPER = `varying vec2 u;${NOISE}float pn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(mod(i,n)),h2(mod(i+vec2(1,0),n)),f.x),mix(h2(mod(i+vec2(0,1),n)),h2(mod(i+vec2(1),n)),f.x),f.y);}void main(){float a=pn(u*8.,8.)*.5+pn(u*24.,24.)*.3+pn(u*90.,90.)*.2,f=pn(vec2(u.x*256.,u.y*40.),256.)*.5+pn(vec2(u.x*50.,u.y*220.),200.)*.5,g=h2(floor(u*512.));vec3 c=mix(vec3(.905,.858,.755),vec3(.945,.905,.815),a);c*=.965+.06*f;c-=.035*step(.985,g);float sp=smoothstep(.93,.97,pn(u*vec2(130.,60.),130.)*pn(u*vec2(40.,170.)+3.,170.)*1.22);c=mix(c,vec3(.62,.52,.40),sp*.5);gl_FragColor=vec4(c,1.);}`;

export const LAY = `uniform sampler2D tT;${ON_PAPER}void main(){vec4 t=texture2D(tT,u);gl_FragColor=vec4(paper(q+uOrg)*t.rgb,t.a);}`;

/* balloons and captions: a shape, a tail, a pen line round it */
export const SAY = `uniform vec2 uSize;uniform vec4 uTail,uRect;uniform vec3 uCol;uniform float uMode,uS,uPitch,uSeed,uShow;${ON_PAPER}${NOISE}${INKS}
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 e=b-a,w=p-a;float h=clamp(dot(w,e)/dot(e,e),0.,1.);return length(w-e*h)-mix(r0,r1,h);}
float dots(vec2 p,float a,float cov){if(cov<.02)return 0.;if(cov>.97)return 1.;float s=sin(a),c=cos(a);vec2 g=mat2(c,-s,s,c)*p/uPitch;float r=sqrt(cov/3.1416),e=1./(uPitch*uS);return smoothstep(r+e,r-e,length(fract(g)-.5));}
void main(){vec2 c=q-uRect.xy-uRect.zw*.5,g=q+uOrg;c+=(vec2(vn(g*.022+uSeed),vn(g*.022+9.+uSeed))-.5)*4.4+(vec2(vn(g*.1),vn(g*.1+5.))-.5)*1.1;float d;vec2 h=uSize*.5;if(uMode<.5){vec2 a=abs(c)/h;float ex=2.4+.55*min(3.,h.x/h.y);float k=max(pow(pow(a.x,ex)+pow(a.y,ex),1./ex),1e-3);d=(k-1.)/max(length(vec2(pow(a.x/k,ex-1.)/h.x,pow(a.y/k,ex-1.)/h.y)),1e-4);}else if(uMode<1.5){vec2 a=abs(c)-h;d=max(a.x,a.y);}else{float an=atan(c.y/h.y,c.x/h.x),sp=abs(fract(an*2.8648+h1(floor(an*2.8648)+7.)*.0)-.5)*2.;float k=length(c/h);d=(k-mix(.8,1.13,sp))*min(h.x,h.y);}
if(uTail.z>.5){vec2 m=uTail.xy*.42+vec2(-uTail.y,uTail.x)*.07;float a=seg(c,vec2(0.),m,uTail.w,uTail.w*.55),b=seg(c,m,uTail.xy,uTail.w*.55,.6);d=min(d,min(a,b));}
float w=1.55*(.7+.75*vn(g*.028+3.)),l=smoothstep(w+.6,w-.5,abs(d)),in_=smoothstep(.6,-.6,d);vec3 T=mix(vec3(1.),IC,dots(g,.262,uCol.x)*.85)*mix(vec3(1.),IM,dots(g,1.309,uCol.y)*.85)*mix(vec3(1.),IY,dots(g,0.,uCol.z)*.92);T=mix(T,IK,l);float sh=uMode>.5&&uMode<1.5?0.:0.;gl_FragColor=vec4(paper(g)*T,max(in_,l)*uShow);}`;
