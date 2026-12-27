/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's table: a bowl of letters, an egg that is also a bomb, a pot with its lid on, and a timer.
import { gl, Program, Sheet, WHOLE, cover, square, clamp, smooth, rng, TAU } from './gl.js';
import { NOISE, BAKE, QUAD_V, LINEN } from './stuff.js';
import { OUT } from './props.js';
import { Bits, KIND } from './bits.js';
import { write, distance } from '../kit/strokes.js';
import { spelling } from '../words.js';
import { draw } from '../marks.js';
export const LEVEL = 3.05,
  ROUND = 8.45; // how high the soup stands, and how wide it is
export const TABLE = BAKE(`uniform vec4 uBowlAt,uEgg,uPot,uCloth,uRag; uniform float uTurn;
${LINEN}Stuff build(vec2 p){ Stuff s=wood(p);
 for(int i=0;i<2;i++){ vec4 C=i==0?uCloth:uRag; if(C.z<.5) continue; vec2 q=rot(i==0?uTurn:-uTurn*.7)*(p-C.xy); vec4 b=vec4(C.zw,0.,0.); vec2 ed=q+(vec2(vn(q*.4+3.),vn(q*.4+8.))-.5)*.5; float d=box(ed,b.xy,.15); if(d<.5){ Stuff l=linen(p,q,b); float hem=smoothstep(.62,.58,-d)-smoothstep(.5,.46,-d); l.c*=1.-.22*hem; l.h+=.03*smoothstep(.6,.5,-d); float k=smoothstep(.03,-.03,d); put(s,l,k); } }
 // the bowl
 { vec2 q=p-uBowlAt.xy; float r=length(q),R=uBowlAt.z; float foot=smoothstep(R+.02,R-.04,r); float t=clamp(r/(R-.28),0.,1.); float in_=.9+3.75*pow(t,3.4); float ring=.014*sin(r*17.+2.*vn(q*.6)); Stuff b=Stuff(mix(vec3(.34,.62,.80),vec3(.52,.76,.88),.45*vn(q*1.2)+.3*fb3(q*3.))*(.88+.2*vn(vec2(r*4.,atan(q.y,q.x)*2.))),.11,0.,.12,in_+ring); float rim=smoothstep(R-.42,R-.30,r); b.c=mix(b.c,vec3(.016,.040,.115),rim); b.c=mix(b.c,vec3(.30,.16,.07),smoothstep(.10,.0,abs(r-R+.42))*.45*vn(q*3.)); if(r>R-.34) b.h=4.62+.17*sqrt(max(0.,1.-pow((r-R+.17)/.17,2.))); float sp=smoothstep(.052,.03,cell(q*1.7).x)*step(.55,h1(cell(q*1.7).zw)); b.c=mix(b.c,vec3(.10,.09,.08),sp*.7*(1.-rim)); put(s,b,foot); }
 // the little pan and the white of the egg
 { vec2 q=p-uEgg.xy; float R=uEgg.z,r=length(q); vec2 w=rot(-uEgg.w)*q; float hd=max(abs(w.y)-mix(1.25,.72,smoothstep(R,R+3.,w.x)),w.x-R-11.); hd=max(hd,R*.8-w.x); Stuff h=iron(p); h.h+=2.4-.3*(1.-pow(w.y/1.,2.)); put(s,h,smoothstep(.03,-.03,hd));
  Stuff b=iron(p+7.); float t=clamp((r-R+1.25)/.9,0.,1.); b.h+=r<R-.35?.35+1.9*pow(t,2.):2.25+.12*sqrt(max(0.,1.-pow((r-R+.18)/.18,2.))); b.r=mix(.12,b.r,smoothstep(R-1.7,R-1.,r)); put(s,b,smoothstep(R+.02,R-.04,r));
  float a=atan(q.y,q.x); float ew=R-1.62+.34*sin(a*3.+1.)+.24*sin(a*5.+4.)+.16*vn(vec2(a*6.,2.))+.10*vn(vec2(a*19.,5.)); float d=r-ew; float lace=smoothstep(-.75,-.05,d); float hh=.62*sqrt(clamp(-d/1.5,0.,1.))+.34*smoothstep(3.9,2.6,r)+.10*vn(q*1.4)*lace; Stuff e=Stuff(mix(vec3(.90,.88,.81),vec3(.80,.56,.23),pow(lace,2.2)),.17,0.,.85,.35+hh); vec4 bl=cell(q*2.3+.4*vn(q*2.)); e.h+=.13*lace*smoothstep(.5,.1,bl.x); e.c=mix(e.c,vec3(.34,.13,.028),pow(lace,5.)*(.5+.7*vn(q*4.))); put(s,e,smoothstep(.03,-.03,d)); }
 // the pot, and what is in it
 { vec2 q=p-uPot.xy; float R=uPot.z,r=length(q); float ha=1e3; for(int i=0;i<2;i++){ float sg=i==0?1.:-1.; vec2 w=rot(uPot.w)*q*sg; ha=min(ha,abs(length((w-vec2(R+.15,0.))*vec2(1.,.62))-1.05)-.28); } Stuff h=Stuff(vec3(.016,.040,.115),.13,0.,0.,3.4+dome(ha,.28)); put(s,h,smoothstep(.03,-.03,ha)); Stuff b=Stuff(vec3(.50,.50,.47),.16,0.,0.,mix(2.3,5.,smoothstep(R-.6,R-.3,r))); if(r>R-.32){ b.c=vec3(.016,.040,.115); b.h=5.+.15*sqrt(max(0.,1.-pow((r-R+.16)/.16,2.))); } if(r<R-.45) b.c*=.30; put(s,b,smoothstep(R+.02,R-.03,r)); }
 return s; }`);
const ITEM_V = `layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; out vec2 vQ; flat out vec4 vA,vB; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=c; vA=aA; vB=aB; gl_Position=vec4((aA.xy+c*aA.z)/${(ROUND + 0.4).toFixed(2)},0.,1.); }`;
const ITEM = `in vec2 vQ; flat in vec4 vA,vB; layout(location=0) out vec4 oC; layout(location=1) out vec4 oZ; uniform sampler2D uType; ${NOISE}
void main(){ vec2 q=rot(vA.w)*vQ; float z=0.,k=0.; vec3 c; if(vB.x<30.){ vec2 t=vec2(mod(vB.x,8.),floor(vB.x/8.)); vec2 g=q*.5+.5; float d=(texture(uType,(t+clamp(g,.01,.99))/vec2(8.,4.)).r-.5)*-1.; float w=.105; k=smoothstep(.012,-.012,d-w); float x=clamp(1.-d*0./w,0.,1.); float e=clamp((w-d)/w,0.,1.); z=vA.z*.19*sqrt(e*(2.-e)); c=vec3(.92,.77,.47)*(.90+.14*vn(q*5.+vB.x)); }
 else if(vB.x<31.5){ float a=atan(q.y,q.x),l=length(q),R=.60+.28*cos(a*3.)+.08*cos(a*13.+vB.z); k=smoothstep(R,R-.08,l); c=mix(vec3(.025,.12,.01),vec3(.10,.29,.03),vn(q*3.+vB.z)); z=.06; }
 else if(vB.x>32.5) {
  // Garden peas, toasted pine nuts and discs of red pepper.
  bool nut=vB.x>33.5 && vB.x<34.5;
  float r=length(q*vec2(1.,nut?1.85:1.));
  k=smoothstep(.83,.72,r);
  c=nut?vec3(.84,.53,.20):vB.x>34.5?vec3(.68,.042,.013):vec3(.16,.42,.014);
  c*=.84+.25*vn(q*3.+vB.z);
  if(vB.x>34.5) k*=smoothstep(.23,.38,r);
  z=vA.z*.52*sqrt(max(0.,1.-r*r));
 }
 else { float d=box(q,vec2(.62,.55),.16); k=smoothstep(.02,-.02,d); c=vec3(.86,.27,.018)*(.8+.3*vn(q*3.)); z=vA.z*.42*(1.-.25*dot(q,q)); }
 if(k<.004) discard; oC=vec4(sqrt(c),1.)*k; oZ=vec4(vB.y+z+4.,vB.w,0.,1.)*k; }`;
const WAVE = `in vec2 vU; out vec4 o; uniform sampler2D uW; uniform float uDt; uniform vec4 uHit[6]; void main(){ ivec2 i=ivec2(gl_FragCoord.xy),m=textureSize(uW,0)-1; vec4 a=texelFetch(uW,i,0); float l=texelFetch(uW,max(i-ivec2(1,0),ivec2(0)),0).x+texelFetch(uW,min(i+ivec2(1,0),m),0).x+texelFetch(uW,max(i-ivec2(0,1),ivec2(0)),0).x+texelFetch(uW,min(i+ivec2(0,1),m),0).x-4.*a.x; float v=(a.y+l*.24)*.975,h=(a.x+v)*.994; for(int k=0;k<6;k++){ vec2 d=vU-uHit[k].xy; h+=uHit[k].w*exp(-dot(d,d)/(uHit[k].z*uHit[k].z)); } o=vec4(clamp(h,-1.,1.),clamp(v,-1.,1.),0.,1.); }`;
const BROTH = `in vec2 vU,vP; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; layout(location=2) out vec4 oM; uniform sampler2D uI,uZ,uW,uTopping; uniform vec2 uTaste; uniform vec2 uAt; uniform float uT; ${NOISE}
const float S=${(ROUND + 0.4).toFixed(2)};
float wv(vec2 p){ return texture(uW,p/S*.5+.5).x*.55; } float top(vec2 p){ vec4 z=texture(uZ,p/S*.5+.5); return z.a>.02?z.r/z.a-4.:-4.; }
void main(){ vec2 p=vP-uAt; float r=length(p); if(r>${ROUND}) discard; float cov=smoothstep(${ROUND},${ROUND}-.06,r); float e=.09; vec2 g=vec2(wv(p+vec2(e,0.))-wv(p-vec2(e,0.)),wv(p+vec2(0.,e))-wv(p-vec2(0.,e)))/(2.*e); g+=(vec2(vn(p*.7+uT*.11),vn(p*.7-uT*.10+5.))-.5)*.075; float surf=wv(p);
 // it climbs a little up anything that breaks it
 float a0=texture(uZ,p/S*.5+.5).a; vec2 ag=vec2(texture(uZ,(p+vec2(e,0.))/S*.5+.5).a-texture(uZ,(p-vec2(e,0.))/S*.5+.5).a,texture(uZ,(p+vec2(0.,e))/S*.5+.5).a-texture(uZ,(p-vec2(0.,e))/S*.5+.5).a); g+=ag*.75*(1.-a0); g+=normalize(p)*.8*smoothstep(${ROUND}-.35,${ROUND},r);
 vec2 q=p-g*.25; float cl=fb3(rot(uT*.02)*q*.42+2.),fi=fb3(q*1.6+uT*.03); vec3 broth=mix(vec3(.36,.030,.004),vec3(.58,.072,.008),smoothstep(.25,.75,cl*.7+fi*.3)); broth=mix(broth,vec3(.70,.155,.020),smoothstep(${ROUND}-1.3,${ROUND},r)*.55); 
 if(uTaste.x>.5){
  // Spinach, beetroot or squash. The spoon pulls a spiral through the cream.
  vec3 veg=uTaste.x<1.5?vec3(.018,.115,.021):uTaste.x<2.5?vec3(.18,.004,.022):uTaste.x<3.5?vec3(.42,.103,.006):vec3(.21,.108,.047);
  broth=veg*(.42+.95*cl+.4*fi+.32*smoothstep(6.6,8.3,r));
  float spin=uTaste.y*(1.-smoothstep(.3,8.,r))*2.45;
  float drift=.055*sin(uT*.74+r*.31);
  vec2 flow=.28*vec2(fi-cl,cl-.5)+.038*vec2(vn(q*5.)-.5,vn(q*4.+3.)-.5);
  vec2 uv=rot(spin+drift)*(q+flow)*.0585+.5;
  vec2 px=vec2(.005,0.);
  float milk=texture(uTopping,uv).a;
  float rim=(texture(uTopping,uv+px).a+texture(uTopping,uv-px).a+texture(uTopping,uv+px.yx).a+texture(uTopping,uv-px.yx).a)*.25;
  broth=mix(broth,vec3(.94,.86,.60)*(.88+.2*fi),milk*.58+rim*.42);
  vec2 ring=rot(uT*.025+.07*sin(r*3.))*q;
  float belt=smoothstep(.12,.02,abs(length(ring)-7.42+.086*sin(atan(ring.y,ring.x)*15.)));
  broth=mix(broth,vec3(.94,.69,.24),belt*.8);
  surf+=.028*milk;
 }
 vec4 it=texture(uI,q/S*.5+.5); float z=top(q),dep=max(0.,surf-z); vec3 ic=it.a>.01?it.rgb/it.a:vec3(0.); ic*=ic; vec3 c=mix(broth,mix(broth,ic,exp(-dep*2.6)),it.a); float ro=.05,ss=.55,h=surf; 
 // rounds of oil, small and large, going slowly about
 vec2 om=rot(uT*.022+.3*sin(r*.5))*p; float oil=0.; vec2 on=vec2(0.); for(int k=0;k<2;k++){ float sc=k==0?1.05:2.7; vec4 v=cell(om*sc+float(k)*11.+.12*sin(uT*.2+float(k))); float R=(.08+.34*h1(v.zw+2.)*h1(v.zw+7.))*step(h1(v.zw+4.),k==0?.62:.5); if(v.x<R){ oil=max(oil,smoothstep(R,R-.05,v.x)); float x=v.x/R; on+=normalize(om*sc+float(k)*11.-v.zw+.001)*x*x*x*.20; } }
 on=rot(-(uT*.022+.3*sin(r*.5)))*on; c=mix(c,c*vec3(1.18,1.45,.9)+vec3(.05,.026,.0),oil*.7); g+=on*(1.-smoothstep(-.02,.05,z-surf)*it.a);
 // whatever stands out of it is wet and pale
 float out_=smoothstep(-.015,.03,z-surf)*smoothstep(.45,.75,it.a); if(out_>0.){ float d=.045; vec2 zg=vec2(top(p+vec2(d,0.))-top(p-vec2(d,0.)),top(p+vec2(0.,d))-top(p-vec2(0.,d)))/(2.*d); zg=clamp(zg,-1.6,1.6); c=mix(c,ic,out_); g=mix(g,zg,out_); h=mix(h,z,out_); ro=mix(ro,.19,out_); ss=mix(ss,.9,out_); }
 oC=vec4(sqrt(c),1.)*cov; oG=vec4(g,${LEVEL}+h,1.)*cov; oM=vec4(ro,0.,ss,1.)*cov; }`;
// yolk, olive, chive, and a small star of pasta on the end
const EGG =
  OUT(`uniform vec4 uEggS; uniform vec3 uWob; float cap(vec2 p,vec2 a,vec2 b,float r){ return seg(p,a,b)-r; }
Stuff build(vec2 p,out float k){ float burn=uEggS.x,hop=uEggS.y,heat=uEggS.z; k=0.; Stuff s=Stuff(vec3(0.),.1,0.,0.,0.); vec2 y=p-uWob.xy*.25; float r=length(y*(1.+.04*vec2(sin(uT*9.),cos(uT*9.))*uWob.z)); float R=3.05; if(r<R){ float x=r/R; k=smoothstep(R,R-.05,r); s=Stuff(mix(vec3(.98,.33,.012),vec3(.93,.20,.004),x*x),.055,0.,1.,.95+1.35*sqrt(1.-x*x*.985)); s.c=mix(s.c,vec3(1.,.50,.10),smoothstep(.86,1.,x)*.5); s.h+=.05*sin(r*3.-uT*11.)*uWob.z; }
 if(uEggS.w>.5) return s;
 vec2 o=p-uWob.xy*.42-vec2(-.42,.42); float base=2.0+hop; float R2=1.72; float l=length(o*vec2(1.,1.03));
 { // the chive: from the olive's hole out to the star
  vec2 a=o-vec2(.86,-.98); vec2 w=rot(.78)*a; float L=2.15; float bend=.26*sin(w.x*1.6); float d=max(abs(w.y-bend)-.125,max(-w.x-.35,w.x-L*(1.-burn))); float d2=max(abs(w.y-bend)-.10,max(L*(1.-burn)-w.x,w.x-L)); if(d<.0){ k=1.; s=Stuff(mix(vec3(.055,.21,.018),vec3(.15,.36,.05),.5+.5*sin(w.y*40.)),.3,0.,.7,base+.75+.35*w.x*.4+.125*sqrt(max(0.,1.-pow((w.y-bend)/.125,2.)))); float hot=smoothstep(.22,.0,L*(1.-burn)-w.x)*step(.001,burn); s.c=mix(s.c,vec3(.02),hot); }
  vec2 st=a-rot(-.78)*vec2(mix(L+.32,.2,burn),.26*sin(mix(L+.32,.2,burn)*1.6)); if(heat>.0) st+=(vec2(vn(vec2(uT*31.,1.)),vn(vec2(uT*29.,5.)))-.5)*.10*heat; float an=atan(st.y,st.x)+uT*2.*heat,sg=floor(an/1.0471976+.5)*1.0471976; vec2 e=rot(-(sg-uT*2.*heat))*st; float ds=max(abs(e.y)-.135,abs(e.x)-.62); ds=length(vec2(max(abs(e.x)-.48,0.),e.y))-.14; if(ds<0.&&burn<.98){ k=1.; s=Stuff(vec3(.93,.83,.62),.3,0.,.9,base+1.15+dome(ds,.14)); s.h-=.09*smoothstep(.12,.04,length(st)); } }
 if(l<R2){ k=1.; float x=l/R2,z=sqrt(1.-x*x); s=Stuff(mix(vec3(.010,.007,.012),vec3(.045,.020,.030),pow(1.-z,2.)+.25*vn(o*3.)),.085,0.,.05,base+R2*z*.92); float dm=vn(o*2.2); s.h+=.03*dm;
  // the stalk end, where the fuse goes in
  float hl=length(o-vec2(.80,-.92)); s.h-=.28*smoothstep(.42,.24,hl); s.c=mix(s.c,vec3(.10,.10,.03),smoothstep(.42,.36,hl)*(1.-smoothstep(.36,.24,hl))); 
  // the crack
  float c=1e3; c=min(c,cap(o,vec2(1.18,-.52),vec2(.70,-.18),.0)); c=min(c,cap(o,vec2(.70,-.18),vec2(.92,.10),.0)); c=min(c,cap(o,vec2(.92,.10),vec2(.36,.26),.0)); c=min(c,cap(o,vec2(.36,.26),vec2(.46,.56),.0)); c=min(c,cap(o,vec2(.46,.56),vec2(.02,.60),.0)); float cw=.075+.05*heat; float cr=smoothstep(cw,cw-.05,c-.02*sin(o.x*21.)); s.c=mix(s.c,mix(vec3(.88,.80,.58),vec3(1.,.45,.05),heat),cr); s.r=mix(s.r,.4,cr); s.h-=.09*cr; }
 return s; }`);
const LID = OUT(
  `Stuff build(vec2 p,out float k){ float a=uAt.w; vec2 q=p; float ti=uAt.z>5.6?min(.8,(uAt.z-5.4)*.10):0.; vec2 tx=vec2(cos(a*.7),sin(a*.7)); float r=length(q+tx*dot(q,tx)*ti*.35),R=4.75; k=smoothstep(R,R-.04,r); float x=r/R; Stuff s=Stuff(vec3(.36,.63,.80),.10,0.,.05,uAt.z+1.0*sqrt(max(0.,1.-x*x*.9))+dot(q,tx)*ti); s.h-=.12*(smoothstep(R-.7,R-.55,r)-smoothstep(R-.55,R-.4,r)); s.c=mix(s.c,vec3(.016,.040,.115),smoothstep(R-.36,R-.30,r)); vec4 ch=cell(p*.55+9.); s.c=mix(s.c,vec3(.02),smoothstep(.13,.10,ch.x+.05*vn(p*7.))*step(.86,h1(ch.zw))); float kn=length(q); if(kn<1.02){ s=Stuff(vec3(.013,.012,.012),.16,0.,0.,uAt.z+1.75+.55*sqrt(max(0.,1.-kn*kn/1.05))); s.h-=.12*smoothstep(.34,.2,kn); } return s; }`,
);
// Botch, a wind-up timer lying on his back: his belly is the dial
const TIMER =
  OUT(`uniform vec4 uFz; float slab(vec2 p,vec2 b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; } float arm(vec2 p,vec2 a,vec2 b){ vec2 u=p-a,v=b-a; return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.)); }
Stuff build(vec2 p,out float k){ vec2 q=rot(uAt.w)*p,m=vec2(abs(q.x),q.y); k=0.; Stuff s=Stuff(vec3(.72,.17,.025),.13,0.,.1,0.); vec3 shell=vec3(.72,.17,.025),pale=vec3(.95,.48,.13),dark=vec3(.20,.055,.015),deep=vec3(.05,.030,.022); float d;
 d=slab(m-vec2(1.02,3.62),vec2(.80,.62),.34); if(d<0.){ k=1.; s=Stuff(shell,.16,0.,.2,.3+dome(d,.5)); }
 vec2 hand=vec2(3.05,1.25-uFz.y*1.9); d=arm(m,vec2(2.0,.35),hand)-.34; if(d<0.){ k=1.; s=Stuff(dark,.2,0.,.1,.45+dome(d,.34)*1.6); } d=length(m-hand)-.56; if(d<0.){ k=1.; s=Stuff(pale,.14,0.,.2,.6+dome(d,.5)*1.6); }
 d=arm(q,vec2(-.95,-4.1),vec2(-1.35,-4.75))-.10; if(d<0.){ k=1.; s=Stuff(vec3(.35,.36,.35),.2,1.,0.,.9); } d=slab(q-vec2(-1.40,-5.02),vec2(.34),.12); if(d<0.){ k=1.; s=Stuff(vec3(.25,.75,.36),.2,0.,.6,1.+dome(d,.2)); }
 d=length((m-vec2(2.72,-2.42))*vec2(1.7,1.))-.88; if(d<0.){ k=1.; s=Stuff(dark,.16,0.,.1,.9+dome(d,.5)); }
 d=slab(q-vec2(0.,1.22),vec2(2.2,2.05),.95); if(d<0.){ k=1.; s=Stuff(shell,.11,0.,.12,.5+2.0*sqrt(clamp(-d/1.1,0.,1.)*(2.-clamp(-d/1.1,0.,1.))));
  vec2 b=(q-vec2(0.,1.25))*1.24; float l=length(b); if(l<2.12){ s=Stuff(vec3(.93,.88,.74),.14,0.,.1,2.62); s.h-=.16*smoothstep(2.12,2.0,l); float a=atan(b.y,b.x),tk=abs(fract(a/6.2831853*12.)-.5)*2.; float t2=abs(fract(a/6.2831853*60.)-.5)*2.; float mk=max(smoothstep(.90,.93,tk)*step(1.42,l),smoothstep(.86,.95,t2)*step(1.72,l))*step(l,1.93); s.c=mix(s.c,deep,mk); float left=uFz.x; float an=mod(a+1.5707963+6.2831853,6.2831853)/6.2831853; float we=step(an,left)*step(l,1.34); s.c=mix(s.c,vec3(.95,.62,.03),we); vec2 hn=rot(-(left*6.2831853-1.5707963))*b; float n=max(abs(hn.y)-.09,max(-hn.x-.2,hn.x-1.62)); if(n<0.) { s.c=vec3(.75,.03,.02); s.h+=.10; } if(l<.42){ s=Stuff(pale,.12,0.,.1,2.75+.4*sqrt(1.-l*l/.18)); } } }
 d=slab(q-vec2(0.,-2.42),vec2(2.62,1.80),.88); if(d<0.){ k=1.; s=Stuff(shell,.11,0.,.12,.7+2.2*sqrt(clamp(-d/1.1,0.,1.)*(2.-clamp(-d/1.1,0.,1.))));
  float e=slab(q-vec2(0.,-2.40),vec2(2.10,1.32),.42); s.c=mix(s.c,pale,smoothstep(.02,-.02,e)); e+=.20; if(e<0.){ s=Stuff(vec3(.008,.011,.018),.045,0.,.0,2.78-.05*smoothstep(-.2,.0,e)); vec2 y=vec2(abs(q.x)-.86,q.y+2.40); y.y/=max(1.-uFz.z,.14); float lit=smoothstep(.05,-.05,slab(y,vec2(.21,.62),.12)); s.c=mix(s.c,vec3(.55,1.15,.66),lit); s.r=mix(s.r,.5,lit); } }
 s.h+=uAt.z; return s; }`);
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Pipe the cream once per serving. Its outline is carried by the liquid under the light,
// so a drop or a spoonful also bends the garnish and makes the surface glisten.
function garnish(texture, app) {
  const dish = document.createElement('canvas');
  dish.width = dish.height = app ? 320 : 1;
  const c = dish.getContext('2d');
  c.fillStyle = '#fff';
  if (app) {
    draw(c, app, 160, 160, 213);
    for (let i = 0; i < 32; i++) {
      const a = (TAU * i) / 32;
      c.beginPath();
      c.ellipse(
        160 + 132 * Math.cos(a),
        160 + 132 * Math.sin(a),
        i % 4 === 0 ? 7 : 3.4,
        i % 4 === 0 ? 3.8 : 2.8,
        a + 1.27,
        0,
        TAU,
      );
      c.fill();
    }
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dish);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

export class Soup {
  constructor(app, n = 400) {
    this.n = n;
    this.items = new Sheet('col', 'four').size(n, n);
    this.wave = [0, 1].map(() => new Sheet('four').size(128, 128).begin([0, 0, 0, 1]));
    this.p = {
      item: new Program(ITEM_V, ITEM),
      wave: new Program(WHOLE, WAVE),
      broth: new Program(QUAD_V, BROTH),
      egg: new Program(QUAD_V, EGG),
      lid: new Program(QUAD_V, LID),
      timer: new Program(QUAD_V, TIMER),
    };
    // every letter as a small map of how far it is to the nearest stroke
    const T = 56,
      px = new Uint8Array(T * 8 * T * 4).fill(0);
    [...A].forEach((c, i) => {
      const t = write([c]),
        d = distance(t.strokes),
        ox = (i % 8) * T,
        oy = Math.floor(i / 8) * T;
      for (let y = 0; y < T; y++)
        for (let x = 0; x < T; x++)
          px[(oy + y) * T * 8 + ox + x] =
            clamp(0.5 - d(((x + 0.5) / T - 0.5) * 1.5, -((y + 0.5) / T - 0.5) * 1.5) / 1.5, 0, 1) * 255;
    });
    const t = (this.type = gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, T * 8, T * 4, 0, gl.RED, gl.UNSIGNED_BYTE, px);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.vao = gl.createVertexArray();
    this.buf = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    this.r = rng(21);
    this.bits = new Bits(170);
    this.fill = new Bits(40);
    this.cream = new Map();
    this.serve(app, false);
  }
  serve(app, returning = true) {
    const { before, after } = spelling(app);
    this.before = before;
    this.after = after;
    this.widths = [...after].map((letter) => ({ I: 1.1, M: 2.5, W: 2.6 })[letter] ?? 2);
    this.shrink = Math.min(1, 11 / Math.max(1, this.across(after.length)));
    this.flavour = after
      ? 0
      : app?.motion === 'attract'
        ? 1
        : app?.motion === 'orbit'
          ? 2
          : app?.motion === 'pour'
            ? 3
            : 4;
    this.garnish = after ? null : app;
    this.reset();
    // A fresh portion already has its word. Do not run several seconds of the
    // fluid and particle simulation on the visitor's tap to get there.
    if (returning && after) this.plate();
  }
  plate(whole = false) {
    this.word = whole ? this.after.length : this.before.length;
    if (this.word) {
      let start = -0.5 * this.across(this.word) * this.shrink;
      for (const [i, b] of this.big.entries()) {
        b.x = start + this.widths[i] * 0.5 * this.shrink;
        b.y = b.a = 0;
        b.z = i < this.word ? 0.12 : -3;
        b.vx = b.vy = 0;
        start += (this.widths[i] + 0.5) * this.shrink;
      }
      for (const b of this.small) {
        if (Math.abs(b.x) < start + 1 && Math.abs(b.y) < 2.25) b.y = (b.y < 0 ? -1 : 1) * (2.4 + this.r());
      }
    }
  }
  across(n) {
    return this.widths.slice(0, n).reduce((a, b) => a + b + 0.5, -0.5);
  }
  stir() {
    this.swirl = 1;
    this.ripple(-2.6, 1.8, 0.73, 0.126);
    for (const b of this.small) {
      b.vx -= b.y * 0.95;
      b.vy += b.x * 0.95;
    }
  }
  reset() {
    this.swirl = 0;
    this.ring = 0;
    const r = this.r;
    this.t = 0;
    this.hits = [];
    this.fuse = 0;
    this.lit = false;
    this.hop = 0;
    this.hv = 0;
    this.wob = [0, 0, 0, 0, 0];
    this.lid = { x: 0, y: 0, z: 5.1, a: 0.4, v: null };
    this.left = 1;
    this.blown = 0;
    this.flap = 0;
    this.word = this.before.length;
    this.bits.list = [];
    this.fill.list = [];
    for (let i = 0; i < 30; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 3.7;
      this.fill.add(
        r() < 0.88 ? KIND.popcorn : KIND.kernel,
        Math.cos(a) * d,
        Math.sin(a) * d,
        2.3 + (1 - d / 4) * 0.9 + r() * 0.4,
        0.62 + 0.3 * r(),
        [0, 0, 0],
        { down: true },
      );
    }
    this.fill.list.forEach((b) => (b.z = Math.max(2.45, b.z)));
    this.big = [...this.after].map((letter, i) => ({
      c: A.indexOf(letter),
      x: (r() - 0.5) * 9,
      y: (r() - 0.5) * 9,
      a: (r() - 0.5) * 5,
      z: i >= this.word ? -3 : 0.12,
      s: 2.55 * this.shrink,
      vx: 0,
      vy: 0,
    }));
    this.small = Array.from({ length: 46 }, (_, i) => {
      const a = r() * TAU,
        d = this.flavour ? 5.48 + 2.13 * r() : Math.sqrt(r()) * (ROUND - 1.1);
      return {
        c: i < 34 ? (this.flavour ? 33 + ((i + this.flavour) % 3) : Math.floor(r() * 26)) : i < 41 ? 30 : 32,
        x: Math.cos(a) * d,
        y: Math.sin(a) * d,
        a: r() * TAU,
        w: (r() - 0.5) * 0.1,
        z: this.flavour ? -0.3 * r() : i < 34 ? -0.72 * r() ** 0.8 - 0.02 : i < 41 ? 0.02 : -0.35 * r() - 0.1,
        s: i < 34 ? (this.flavour ? 0.25 + 0.38 * r() : 1.18) : i < 41 ? 0.5 + r() * 0.3 : 0.42 + 0.2 * r(),
        vx: 0,
        vy: 0,
        id: r() * 50,
      };
    });
  }
  ripple(x, y, k = 0.3, r = 0.06) {
    if (this.hits.length < 6)
      this.hits.push([(x / (ROUND + 0.4)) * 0.5 + 0.5, (y / (ROUND + 0.4)) * 0.5 + 0.5, r, k]);
  }
  light() {
    if (this.lit || this.blown) return false;
    this.lit = true;
    this.on?.fuse?.();
    return true;
  }
  bang() {
    this.bangs = (this.bangs || 0) + 1;
    this.blown = 0.0001;
    this.lit = false;
    this.hv = 26;
    this.wob[3] = 14;
    this.wob[4] = -9;
    this.word = this.after.length;
    const [px, py] = this.pot,
      r = Math.random;
    this.lid.v = [7, -26, 62, 5];
    for (let i = 0; i < 120; i++) {
      let a,
        s,
        up,
        n = 0;
      do {
        a = r() * TAU;
        s = 5 + 40 * r() ** 1.4;
        up = 40 + 48 * r();
      } while (
        n++ < 14 &&
        [0.94, 1.08, 1.22].some((k) => {
          const T = ((up + Math.sqrt(up * up + 1300)) / 143) * k,
            x = px + Math.cos(a) * s * T,
            y = py + (Math.sin(a) * s + 8) * T;
          return this.keep.some((q) => x > q[0] - 0.8 && x < q[2] + 0.8 && y > q[1] - 0.8 && y < q[3] + 0.8);
        })
      );
      this.bits.add(
        r() < 0.9 ? KIND.popcorn : KIND.kernel,
        px + Math.cos(a) * r() * 3,
        py + Math.sin(a) * r() * 3,
        4 + r() * 2,
        0.55 + 0.34 * r(),
        [Math.cos(a) * s, Math.sin(a) * s + 8, up],
        { wait: r() * 0.7, slow: 0.55 },
      );
    }
    for (let i = 0; i < 6; i++) this.ripple((r() - 0.5) * 12, (r() - 0.5) * 12, 0.25, 0.05);
    this.on?.bang?.();
  }
  floor(x, y) {
    const [bx, by] = this.at,
      d = Math.hypot(x - bx, y - by);
    if (d < ROUND) return LEVEL - 0.1;
    if (d < ROUND + 1.2) return 4.6;
    const e = Math.hypot(x - this.egg[0], y - this.egg[1]);
    if (e < 2.9) return 2;
    if (e < this.egg[2] - 0.4) return 0.7;
    if (e < this.egg[2]) return 2.2;
    const p = Math.hypot(x - this.pot[0], y - this.pot[1]);
    if (p < this.pot[2] - 0.4) return 2.6 + 1.2 * (1 - p / this.pot[2]);
    if (p < this.pot[2]) return 5;
    return 0.22;
  }
  run(dt, stir) {
    this.t += dt;

    this.swirl *= Math.exp(-dt * 2.1);
    this.left -= this.flavour || this.blown || this.lit ? 0 : dt / 26;
    if (this.left <= 0 && !this.lit && !this.blown) {
      this.left = 0;
      this.ring = 1.6;
      this.light();
      this.on?.ring?.();
    }
    if (this.ring > 0) this.ring -= dt;
    this.flap = this.ring > 0 ? 0.5 + 0.5 * Math.sin(this.t * 46) : 0;
    if (this.lit) {
      this.fuse += dt / 2.6;
      if (this.fuse >= 1) {
        this.fuse = 1;
        this.bang();
      }
    }
    if (this.blown) {
      this.blown += dt;
      if (this.blown > 17) {
        this.blown = 0;
        this.fuse = 0;
        this.left = 1;
        this.word = this.before.length;
      }
    }
    if (this.hop > 0 || this.hv > 0) {
      this.hv -= 90 * dt;
      this.hop += this.hv * dt;
      if (this.hop <= 0) {
        this.hop = 0;
        if (Math.abs(this.hv) > 9) {
          this.wob[3] += (Math.random() - 0.5) * 9;
          this.wob[4] += 7;
        }
        this.hv = this.hv < -10 ? -this.hv * 0.35 : 0;
      }
    }
    const w = this.wob;
    for (let i = 0; i < 2; i++) {
      w[i + 3] += (-w[i] * 160 - w[i + 3] * 5) * dt;
      w[i] = clamp(w[i] + w[i + 3] * dt, -1.6, 1.6);
    }
    w[2] = clamp(Math.hypot(w[3], w[4]) / 14);
    const l = this.lid;
    if (l.v) {
      l.x += l.v[0] * dt;
      l.y += l.v[1] * dt;
      l.z += l.v[2] * dt;
      l.a += l.v[3] * dt;
      l.v[2] -= 105 * dt;
      if (l.z > 9.6) {
        l.z = 9.6;
      }
      if (this.blown > 13.4 || !this.blown) {
        const k = 1 - Math.exp(-dt * 3.4);
        l.x += (0 - l.x) * k;
        l.y += (0 - l.y) * k;
        l.v[0] = l.v[1] = 0;
        l.z = Math.max(5.1, 5.1 + 3.4 * clamp(Math.hypot(l.x, l.y) / 6));
        if (Math.hypot(l.x, l.y) < 0.05) {
          l.x = l.y = 0;
          l.z = 5.1;
          l.v = null;
        }
      } else if (l.z < 5.1 && l.v[2] < 0) {
        l.z = 5.1;
        l.v[2] = 0;
        l.v[0] *= 0.9;
        l.v[1] *= 0.9;
      }
      if (l.v && Math.hypot(l.x, l.y) > 34) {
        l.v[0] = l.v[1] = 0;
      }
    }
    // the letters: a slow stir carries everything, and the big ones know where they belong
    const n = this.word,
      wide = this.widths.map((w) => w * this.shrink),
      tot = Math.max(0, this.across(n)) * this.shrink;
    let x0 = -tot / 2;
    const all = [...this.big, ...this.small],
      pull = smooth(1.0, 3.2, this.t);
    this.big.forEach((b, i) => {
      const inside = i < n,
        tx = x0 + wide[i] / 2,
        sway = Math.sin(this.t * 0.6 + i) * 0.1;
      if (inside) x0 += wide[i] + 0.5 * this.shrink;
      const k = inside ? pull * (stir?.on ? 0.2 : 1) : 0;
      b.vx += ((inside ? tx - b.x : 0) * 5 * k - b.vx * 3) * dt;
      b.vy += ((inside ? sway - b.y : 0) * 5 * k - b.vy * 3) * dt;
      b.a += (Math.sin(this.t * 0.5 + i * 1.7) * 0.06 - b.a) * (1 - Math.exp(-dt * 2 * k));
      const z = inside ? 0.16 : -3.2;
      const was = b.z;
      b.z += (z - b.z) * (1 - Math.exp(-dt * (inside ? 1.5 : 0.8)));
      if (was < -0.35 && b.z >= -0.35) this.ripple(b.x, b.y, 0.5, 0.07);
      if (!inside && b.z < -2.8) {
        b.x = i % 2 ? 3.6 : 5.6;
        b.y = 1.2;
      }
    });
    for (const b of this.small) {
      const d = Math.hypot(b.x, b.y) + 0.01,
        s = 0.22 * smooth(ROUND, 3, d);
      b.vx += ((-b.y / d) * s - b.vx * 1.6 + Math.sin(this.t * 0.3 + b.id) * 0.05) * dt * 2;
      b.vy += ((b.x / d) * s - b.vy * 1.6 + Math.cos(this.t * 0.27 + b.id) * 0.05) * dt * 2;
      b.a += b.w * dt; // leave room round the word
      if (this.flavour && d < 5.4) {
        b.vx += (b.x / d) * (5.4 - d) * dt * 6;
        b.vy += (b.y / d) * (5.4 - d) * dt * 6;
      }
      const nx = Math.max(0, Math.abs(b.x) - tot / 2) * Math.sign(b.x),
        e = Math.hypot(nx, b.y) + 0.01;
      if ((e < 2.3 && b.z > -0.5) || e < 1.9) {
        b.vx += (nx / e) * 3 * (2.3 - e) * dt * pull;
        b.vy += (b.y / e) * 3 * (2.3 - e) * dt * pull;
      }
    }
    for (const b of all) {
      if (stir?.on) {
        const dx = b.x - stir.x,
          dy = b.y - stir.y,
          d2 = dx * dx + dy * dy,
          k = Math.exp(-d2 / 5);
        b.vx += stir.vx * 2.4 * k * dt * 6;
        b.vy += stir.vy * 2.4 * k * dt * 6;
        b.a += k * (dx * stir.vy - dy * stir.vx) * dt * 0.3;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const R = ROUND - b.s * 0.55,
        d = Math.hypot(b.x, b.y);
      if (d > R) {
        b.x *= R / d;
        b.y *= R / d;
        b.vx *= 0.5;
        b.vy *= 0.5;
      }
    }
    if (stir?.on && Math.hypot(stir.vx, stir.vy) > 3) this.ripple(stir.x, stir.y, -0.1, 0.05);
    if (this.r() < dt * 0.5) this.ripple((this.r() - 0.5) * 10, (this.r() - 0.5) * 10, 0.05, 0.04);
    this.bits.run(
      dt,
      (x, y) => this.floor(x, y),
      (b, s) => {
        const d = Math.hypot(b.x - this.at[0], b.y - this.at[1]);
        if (d < ROUND && s > 20) {
          this.ripple(b.x - this.at[0], b.y - this.at[1], -0.35, 0.06);
          b.v[0] *= 0.1;
          b.v[1] *= 0.1;
          b.v[2] = 0;
          b.down = true;
        }
        this.on?.land?.(b, s);
        if (b.z < 2.5)
          for (const t of this.keep || [])
            if (b.x > t[0] && b.x < t[2] && b.y > t[1] && b.y < t[3]) {
              b.v[2] = 16;
              b.v[0] = t[2] > 20 && b.x < (t[0] + t[2]) / 2 && !this.tall ? 14 : 14;
              b.v[1] *= 0.5;
              b.down = false;
              b.slide = true;
              return;
            }
      },
    );
    for (const b of this.bits.list)
      if (b.slide) {
        b.v[0] = 13;
        if (!(this.keep || []).some((t) => b.x > t[0] && b.x < t[2] && b.y > t[1] && b.y < t[3]))
          b.slide = false;
      }
    if (this.blown > 5)
      for (const b of this.bits.list)
        if (b.down && Math.hypot(b.x - this.at[0], b.y - this.at[1]) < ROUND) {
          b.z -= dt * 0.22;
          if (b.z < LEVEL - 1.2) b.gone = true;
        }
    this.bits.list = this.bits.list.filter(
      (b) =>
        !b.gone &&
        !(b.y < -0.6 && (this.on?.over?.(b), true)) &&
        b.y < this.deep + 0.8 &&
        !(b.down && b.y < 2 && b.z > 1),
    );
    // draw what is in the soup, lowest first, then let the surface ring
    const f = [];
    for (const b of all.sort((a, b) => a.z - b.z)) {
      if (b.z < -1.6) continue;
      f.push(
        b.x,
        b.y,
        b.c < 26 ? b.s * 0.75 : b.s,
        b.a,
        b.c,
        b.z - (b.c < 26 ? b.s * 0.06 : 0),
        b.id || 0,
        0,
      );
    }
    gl.disable(gl.BLEND);
    this.items.begin([0, 0, 0, 0], [0, 0, 0, 0]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.p.item.use({ uType: this.type });
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f), gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.length / 8);
    gl.disable(gl.BLEND);
    const hit = new Float32Array(24);
    this.hits.forEach((h, i) => hit.set(h, i * 4));
    this.hits = [];
    const steps = dt > 0.03 ? 2 : 1;
    for (let i = 0; i < steps; i++) {
      this.wave[1].begin();
      this.p.wave.use({ uW: this.wave[0].t[0], uDt: dt, uHit: i ? new Float32Array(24) : hit });
      cover();
      this.wave.reverse();
    }
  }
  draw(V, time) {
    const [x, y] = this.at,
      R = ROUND + 0.4;
    if (!this.cream.has(this.garnish)) {
      // Hold at most four servings on the graphics card, even if the menu grows.
      if (this.cream.size >= 4) {
        const oldest = this.cream.keys().next().value;
        gl.deleteTexture(this.cream.get(oldest));
        this.cream.delete(oldest);
      }
      const texture = gl.createTexture();
      garnish(texture, this.garnish);
      this.cream.set(this.garnish, texture);
    }
    this.p.broth.use({
      uRect: [x - R, y - R, 2 * R, 2 * R],
      uView: V,
      uAt: [x, y],
      uTopping: this.cream.get(this.garnish),
      uTaste: [this.flavour, this.swirl],
      uI: this.items.t[0],
      uZ: this.items.t[1],
      uW: this.wave[0].t[0],
      uT: time,
    });
    square();
    const [ex, ey] = this.egg;
    this.p.egg.use({
      uRect: [ex - 4.5, ey - 4.5, 9, 9],
      uView: V,
      uAt: [ex, ey, 0, 0],
      uT: time,
      uEggS: [this.fuse, this.hop, this.lit ? 1 : 0, this.flavour],
      uWob: this.wob.slice(0, 3),
    });
    square();
    const [fx, fy, fa] = this.timer,
      sh =
        this.ring > 0
          ? Math.sin(this.t * 60) * 0.06
          : this.t % 1 < 0.06 && this.left > 0 && !this.blown
            ? 0.012
            : 0;
    this.p.timer.use({
      uRect: [fx - 5, fy - 5.5, 10, 11],
      uView: V,
      uAt: [fx + sh * 2, fy, this.ring > 0 ? 0.3 * Math.abs(Math.sin(this.t * 25)) : 0, fa + sh],
      uT: time,
      uFz: [Math.max(0, this.left), this.flap, this.t % 4.3 < 0.13 ? 1 : 0, 0],
    });
    square();
    this.fill.draw(V, this.pot.slice(0, 2));
    this.bits.draw(V);
    const l = this.lid;
    this.p.lid.use({
      uRect: [this.pot[0] + l.x - 5, this.pot[1] + l.y - 5, 10, 10],
      uView: V,
      uAt: [this.pot[0] + l.x, this.pot[1] + l.y, l.z, l.a],
      uT: time,
    });
    square();
  }
}
