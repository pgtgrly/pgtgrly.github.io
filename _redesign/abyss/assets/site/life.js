/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the animals move and what their skins do. Each one is folded out of a flat sheet by the graphics card, many times a second.
import { HEAD, LIT } from './deep.js';
import { sheets } from './flesh.js';
import { tiles } from './speller.js';

const MANY = Math.max(1, tiles.length); // letters, side by side in one picture

const IN = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aU; layout(location=3) in vec4 iA; layout(location=4) in vec4 iB; layout(location=5) in vec4 iC; out vec3 vP, vN, vL; out vec4 vU; flat out vec4 vI; vec4 X; uniform vec4 uMe;
float ring(vec3 p){ float s=0.; for(int i=0;i<12;i++){ float a=uT-uWake[i].w; if(a<5.){ float d=distance(p.xy,uWake[i].xy)-a*2.6; s+=exp(-d*d*(d>0.?16.:2.6))*exp(-a*.75); } } return s; }
`;
const SHEET = (S, way = 1) =>
  HEAD +
  IN +
  (S.includes('void pre()') ? '' : 'void pre(){}') +
  S +
  `
void main(){ pre(); float e=.012; vec2 q=aP.xy; float s=q.x>.98?-1.:1.; vec3 a=S(q,aP.z); vec4 x=X; vec3 b=S(q+vec2(e*s,0.),aP.z), c=S(q+vec2(0.,e),aP.z), n=cross(b-a,c-a)*s*${way.toFixed(1)}; n=dot(n,n)>1e-14?normalize(n):vec3(0.,1.,0.); vU=x; vI=iC; vL=a; vP=qr(iB,a*iA.w)+iA.xyz; vN=qr(iB,n); gl_Position=uVP*vec4(vP,1.); }`;
const BODY = (pose) =>
  HEAD +
  IN +
  `void pose(inout vec3 p,inout vec3 n){ ${pose} }
void main(){ vec3 p=aP, n=aN; X=aU; pose(p,n); vU=X; vI=iC; vL=aP; vP=qr(iB,p*iA.w)+iA.xyz; vN=qr(iB,normalize(n)); gl_Position=uVP*vec4(vP,1.); }`;
const SKIN = (f) =>
  HEAD +
  LIT +
  `in vec3 vP, vN, vL; in vec4 vU; flat in vec4 vI; uniform vec4 uMe; uniform float uOdd; out vec4 o; vec3 bio(vec3 c){ return mix(c,vec3(c.b*1.25+c.r*.4,c.g*.30+c.r*.25,c.g*.42+c.r*.2),uOdd); } vec4 skin(vec3 N,vec3 V,bool inside){ ${f} }
void main(){ vec3 N=normalize(vN), V=normalize(uCam-vP); bool in1=dot(N,V)<0.; vec4 c=skin(in1?-N:N,V,in1); o=vec4(veil(max(c.rgb,0.),vP),c.a); }`;
const NONE = `#version 300 es
void main(){}`;

// ---- a coral polyp: a cup, a mouth, and a ring of arms that shut when something goes by
const POLYP = `uniform float uOpen; float gro, O, h, gl; void pre(){ vec3 w=iA.xyz; float sh=wake(w,2.4)*1.5+(uShock.w>0.?exp(-pow(distance(w,uShock.xyz)-uShock.w,2.)*.3)*1.4:0.), g0=smoothstep(iC.z,iC.z+.35,uOpen); gro=g0; O=clamp(1.-sh,.05,1.)*gro; h=h1(iC.x); gl=.50+1.5*pow(.5+.5*sin(w.x*.95+w.y*.5-uT*1.25+n3(w*.07).r*7.),7.)+2.6*ring(w)+uDark*.5; gl*=.40+.60*gro; }
vec3 S(vec2 q,float part){ vec3 w=iA.xyz;
  if(part<.5){ float a=q.y*TAU, u=q.x; vec3 p; if(u<.45){ float k=u/.45; p=vec3(cos(a)*mix(.50,.34,k),k*.52,sin(a)*mix(.50,.34,k)); } else { float k=(u-.45)/.55; float r=.37*(1.-k)*(.55+.45*O); p=vec3(cos(a)*r,.52+.10*sin(k*PI)-.10*smoothstep(.75,1.,k),sin(a)*r); } X=vec4(u,0.,gl,h); return p; }
  float n=12., id=aU.x*n, a=(id+.3*h)/n*TAU+h*9., s=q.x, sd=q.y-.5, L=.88*(.82+.36*h1(id+iC.x))*(.35+.65*O), th=mix(.12,1.12+.22*sin(uT*.8+iC.x*40.+id*1.7),O), r=.33+L*(s*sin(th)+.18*s*s*cos(th)*O), y=.54+L*(s*cos(th)-.24*s*s*sin(th)); float bulb=smoothstep(.80,.95,s); vec3 d=vec3(cos(a),0.,sin(a)), t=vec3(-d.z,0.,d.x); float wd=.085*(1.-.62*s)+.050*bulb*(1.-smoothstep(.96,1.,s)*.6); vec3 p=d*r+vec3(0.,y,0.)+t*sd*wd*2.; float sw=s*s*.20; p+=t*sin(uT*1.1+iC.x*20.+s*2.5+id)*sw*.7+vec3(sin(uT*.7+w.x*1.3+w.y)*sw,0.,cos(uT*.6+w.y*1.3)*sw*.5); X=vec4(s,1.,gl,sd*2.); return p; }`;
const POLYPSKIN = `float s=vU.x, gl=vU.z, h=vI.y; vec3 cy=mix(mix(vec3(.02,.16,1.25),vec3(.01,.62,1.15),smoothstep(0.,.5,h)),vec3(.03,1.10,.62),smoothstep(.5,1.,h)); if(vI.w>.5&&vI.w<1.5) cy=vec3(.85,.80,.62); if(vI.w>1.5) cy=mix(vec3(1.1,.12,.30),vec3(.1,.8,1.),h);
  if(vU.y>.5){ float e=vU.w, tip=smoothstep(.78,.92,s); vec3 n=normalize(N+cross(V,vec3(0.,1.,0.))*e*.6), al=mix(mix(vec3(.95,.13,.07),vec3(1.,.30,.05),smoothstep(0.,.5,h)),vec3(1.,.55,.10),smoothstep(.5,1.,h)); al=mix(al,vec3(1.,.80,.55),s*s*.55); vec3 c=lit(al,n,vP,.55,.35,.6,.6)*.72; c+=bio(cy)*(.02+.26*s*s*s+(1.-e*e*.7)*tip*(3.1+1.2*h1(vI.x*7.)))*gl; c+=bio(vec3(.75,1.,1.))*tip*pow(max(0.,1.-abs(e)),2.)*gl*.55; return vec4(c,1.); }
  float d=smoothstep(.45,1.,s); vec3 al=mix(vec3(.55,.12,.10),vec3(1.,.36,.06),d); vec3 c=lit(al,N,vP,.5,.6,.4,.4); vec3 hot=vI.w>.5&&vI.w<1.5?vec3(.9,.8,.5):mix(vec3(2.4,.42,.05),vec3(2.2,.12,.42),h1(vI.x*3.)); c+=hot*(smoothstep(.62,.95,s)*.55+.05*step(.45,s))*(.45+.55*gl)+bio(cy)*exp(-pow((s-.56)*14.,2.))*.9*gl+bio(cy)*.05*gl; return vec4(c,1.);`;

// ---- comb jelly: glass, with eight rows of beating hairs that split the light
const COMB = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU, t=uT+iC.x*30.; if(part<.5){ float r=.46*pow(sin(PI*(u*.90+.045)),.60)*(1.-.10*u), lob=1.+.055*cos(a*8.)*sin(PI*u); r*=lob*(1.+.05*sin(t*.9+u*3.)); vec3 p=vec3(cos(a)*r*1.05,.78-1.55*u+.03*sin(a*2.+t),sin(a)*r*.82); p.x+=.05*sin(t*.6+u*3.)*u; X=vec4(u,q.y,0.,0.); return p; }
  if(part<1.5){ float r=.085*(1.+.5*sin(u*7.+t*.8))*sin(PI*(u*.9+.08))+.02; X=vec4(u,q.y,1.,0.); return vec3(cos(a)*r*2.1,.55-1.1*u,sin(a)*r); }
  float sd=part<2.5?1.:-1., L=2.3+.5*sin(t*.3+sd); vec3 p=vec3(sd*.30,-.05,0.)+vec3(sd*(.55*u+.25*sin(u*5.-t*.9)*u),-L*u*(.75+.25*u),-.35*u+.22*sin(u*4.-t*.7+sd)*u); float w=(.012+.020*step(.5,fract(u*34.)))*(1.-u*.6); X=vec4(u,q.y,2.,0.); return p+vec3((q.y-.5)*w*2.,0.,0.); }`;
const COMBSKIN = `float al=vI.w, e=1.-abs(dot(N,V)), t=uT+vI.x*30.; if(vU.z>1.5){ vec3 c=lit(vec3(.8,.5,.45),N,vP,.3,.2,.8,.8)*.5+bio(vec3(.05,.35,.6))*(.05+.3*al); return vec4(c,.12); }
  if(vU.z>.5){ vec3 c=lit(vec3(.95,.38,.30),N,vP,.4,.3,.9,.9)*.28+bio(vec3(.02,.12,.2))*(.3+al)*.5; return vec4(c,.10); }
  float u=vU.x, k=vU.y*8., row=abs(fract(k)-.5), id=floor(k), m=smoothstep(.115,.055,row)*smoothstep(.05,.12,u)*smoothstep(.97,.86,u), cil=.55+.45*sin(u*230.); vec3 L=lampAt(vP)*shadow4(vP); float run=u*3.1-t*1.15+id*.125; vec3 sp=spec3(run)*(.5+.8*pow(.5+.5*sin(u*17.-t*5.+id),2.)); float li=max(L.g,max(L.r,L.b)); vec3 c=sp*m*cil*(li*2.7+.16+al*.9)*(inside?.45:1.);
  c+=bio(vec3(.03,.42,.85))*m*(.10+uDark*.7+al*1.6)*(.4+.6*sin(u*9.-t*3.)); vec3 gl=lit(vec3(.55,.75,.85),N,vP,.92,.9,.7,.8); c+=gl*(.018+.34*pow(e,2.6)); c+=(L*.16+bio(vec3(.02,.10,.16))*(.3+al))*pow(e,3.); return vec4(c,.05+.16*pow(e,3.));`;

// ---- crown jelly: deep red, and a wheel of blue alarm lights when it is bothered
const CROWN = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU, t=uT*.9+iC.x*30., c=pow(.5+.5*sin(t),3.), al=iC.w; if(part<.5){ float k=u*1.0, r=.62*pow(sin(min(k,1.)*PI*.5),.85)*(1.-.24*c*k), y=.34*cos(k*PI*.5)*(1.+.3*c); float g=exp(-pow((u-.70)*17.,2.)); r*=1.-.07*g; y-=.035*g; float lp=smoothstep(.78,1.,u); y-=lp*(.10+.10*c)*(.55+.45*cos(a*22.)); r*=1.+lp*.07*cos(a*22.)*(1.-c); X=vec4(u,q.y,0.,al); return vec3(cos(a)*r,y,sin(a)*r); }
  if(part<1.5){ float r=mix(.40,.10,u)*(1.+.25*sin(a*4.+t)*u); X=vec4(u,q.y,1.,al); return vec3(cos(a)*r,.12-.42*u-.05*sin(a*4.)*u,sin(a)*r); }
  float id=aU.x*22., b=(id+.5)/22.*TAU, lg=mod(id,22.)<.5?2.4:1., L=(.75+.35*h1(id+iC.x))*lg, s=u, r=.60*(1.-.22*c)+s*L*(.55-.7*c)*(lg>1.5?.25:1.); vec3 d=vec3(cos(b),0.,sin(b)), p=d*r+vec3(0.,-.06-s*L*(.45+.5*c)-s*s*.2,0.); p+=vec3(sin(s*6.-t*1.6+id),0.,cos(s*5.-t*1.4+id*2.))*.09*s; X=vec4(s,aU.x,2.,al); return p+vec3(-d.z,0.,d.x)*(q.y-.5)*.034*(1.-s*.75); }`;
const CROWNSKIN = `float al=vU.w, u=vU.x, t=uT, e=1.-abs(dot(N,V)); vec3 blue=bio(vec3(.03,.42,1.6)); if(vU.z>1.5){ float w=fract(vU.y*2.-t*1.5); return vec4(lit(vec3(.75,.10,.08),N,vP,.4,.4,.7,.6)*.8+blue*(al*pow(w,5.)*1.6*(1.-u)+.02+uDark*.10),.5); }
  float rad=.5+.5*cos(vU.y*TAU*22.); vec3 c=lit(mix(vec3(.42,.02,.03),vec3(.85,.14,.08),smoothstep(.55,1.,u)*rad+.3*pow(e,2.)),N,vP,.8,.9,.5,.5)*(vU.z>.5?.6:1.); c+=lit(vec3(.9,.25,.2),N,vP,.9,.5,.5,.6)*pow(e,3.)*.5; if(vU.z<.5){ float k=vU.y*22., id=floor(k), pt=exp(-pow((fract(k)-.5)*5.5,2.)-pow((u-.80)*26.,2.)), w=fract(id/22.*2.-t*1.5); c+=blue*pt*(al*7.*pow(w,4.)+.35+uDark*2.2)+blue*al*pow(w,4.)*.35*smoothstep(.3,.9,u); } return vec4(c,.93);`;

// ---- box jelly with a letter in it
const BOX = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU, t=uT*1.5+iC.x*20., c=pow(.5+.5*sin(t),2.); if(part<.5){ float b=(u*1.02-.5)*PI, ce=cos(b), se=sin(b), k=pow(pow(abs(ce),5.)+pow(abs(se),5.),-.2); ce=max(ce*k,0.); se*=k; float f=pow(pow(abs(cos(a)),5.)+pow(abs(sin(a)),5.),-.2); vec3 p=vec3(cos(a)*f*ce,-se,sin(a)*f*ce*.62)*.5; float lo=smoothstep(.1,-.5,p.y); p.xz*=1.-.07*c*lo; p.y*=1.+.05*c; X=vec4(u,q.y,0.,iC.y); return p; }
  float id=aU.y, cx=mod(id,4.), sx=cx<1.||cx>2.5?1.:-1., sz=cx<1.5?1.:-1., s=u, L=.75+.45*h1(id+iC.x); vec3 p=vec3(sx*(.36+.05*h1(id)),-.46,sz*.22)+vec3(sx*s*.14*(1.-c)+.10*sin(s*6.-t*1.3+id)*s,-L*s*(1.-.16*c),.08*cos(s*5.-t+id)*s); X=vec4(s,q.y,1.,iC.y); return p+vec3((q.y-.5)*.055*(1.-s*.7),0.,0.); }`;
const BOXSKIN = `bool wh=vI.y>2.5; vec3 g=wh?vec3(.80,.90,1.):vec3(1.,.60,.07), dp=wh?vec3(.25,.45,.8):vec3(.9,.22,.01); float al=vI.w, e=1.-abs(dot(N,V)); if(vU.z>.5){ float s=vU.x; return vec4(lit(g,N,vP,.4,.3,.7,.8)*.5+mix(g,dp,s)*(1.-s*.7)*(.65+al),.6); }
  vec2 q=vL.xy/vec2(.5); float d=length(q); float bt=.5+.5*sin(uT*1.5+vI.x*20.); vec3 c=mix(g,dp,smoothstep(.25,1.25,d)*.8)*(.62+.25*bt*(1.-d*.6)+al*.9)*(inside?.25:1.); c+=lit(g,N,vP,.88,1.,.5,.4)*.55; c+=g*pow(e,3.)*.6; float rim=smoothstep(.80,.93,max(abs(q.x),abs(q.y))); c=mix(c,c*1.25+g*.12,rim); vec3 ln=vL; if(ln.z>.22&&!inside){ vec2 t=ln.xy/.72+.5; float a=texture(uInk,vec2((vI.y+clamp(t.x,0.,1.))/${MANY}.,1.-t.y)).r*step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.); a=smoothstep(.35,.65,a); c=mix(c,vec3(.010,.022,.10)*(1.+2.*lampAt(vP)),a); } return vec4(c,.97);`;

// ---- siphonophore: one animal, longer than a whale, made of thousands
const ROPE = `uniform vec4 uRope; uniform vec2 uBerth; vec3 rope(float s){ float y=uRope.x-s*uRope.y, a=s*uRope.y*uRope.z; vec3 p=vec3(uRope.w*cos(a)+.5*sin(s*.47+uT*.1),y+.8*sin(s*.41+uT*.12),-3.4-2.6*cos(a)); p+=vec3(sin(s*.7-uT*.35),cos(s*.53-uT*.3)*.6,sin(s*.61-uT*.27))*.30;
  float at=1.-smoothstep(.8,3.5,abs(p.y-uBerth.x)); p.x-=at*uBerth.y;p.z-=1.8*at;
  return p; }
float beat(float s){ float w=pow(.5+.5*sin(s*.30-uT*1.0),10.)+.7*pow(.5+.5*sin(s*.13+uT*.6+2.),16.); return .20+w*1.5+uDark*.55; }`;
const STEM =
  ROPE +
  `vec3 S(vec2 q,float part){ float s=q.x*uMe.x+uMe.y, a=q.y*TAU; vec3 p=rope(s), t=normalize(rope(s+.05)-p), b=normalize(cross(t,vec3(0.,0.,1.))), c=cross(b,t); X=vec4(s,q.y,beat(s),0.); return p+(b*cos(a)+c*sin(a))*.028; }`;
const STEMSKIN = `return vec4(lit(vec3(.9,.45,.30),N,vP,.5,.5,.6,.6)+bio(vec3(.04,.45,1.))*vU.z*.55,1.);`;
const ZOOID =
  ROPE +
  `float gl; vec3 o, t, d, e; void pre(){ float s=iC.x; o=rope(s); t=normalize(rope(s+.05)-o); vec3 b=normalize(cross(t,vec3(0.,0.,1.))), c=cross(b,t); float an=iC.y*TAU; gl=beat(s)+1.5*wake(o,.8)+1.6*ring(o)+(uShock.w>0.?exp(-pow(distance(o,uShock.xyz)-uShock.w,2.)*.2)*2.:0.); d=b*cos(an)+c*sin(an); e=cross(d,t); }
vec3 S(vec2 q,float part){ float s=iC.x, k=iC.y; float a=q.y*TAU, u=q.x, big=iC.z; vec3 p;
  if(part<.5){ float bt=.5+.5*sin(uT*2.2+s*3.+k*9.), r=.115*big*pow(sin(PI*(u*.72+.02)),.7)*(1.-.12*bt); p=o+d*(.03+u*.26*big)+(t*cos(a)+e*sin(a))*r; X=vec4(u,0.,gl,k); }
  else if(part<1.5){ float r=.036*big*sin(PI*u); p=o+d*(.02+u*.13)+(t*cos(a)+e*sin(a))*r; X=vec4(u,1.,gl,k); }
  else { float id=aU.y, L=(.7+1.5*h1(id*7.+s*3.))*big; vec3 g=vec3(.12*sin(uT*.4+s),-1.,.10*cos(uT*.33+s*.7)); p=o+d*.05+g*L*u+vec3(sin(u*7.-uT*1.3+s*5.+id*2.),0.,cos(u*6.-uT*1.1+id+s*3.))*.07*u*L; float bead=pow(.5+.5*cos(u*L*46.),3.); p+=vec3((q.y-.5)*(.007+.020*bead)*(1.-u*.4),0.,0.); X=vec4(u,2.,gl,bead); } return p; }`;
const ZOOIDSKIN = `float e=1.-abs(dot(N,V)), g=vU.z, u=vU.x; vec3 bl=bio(mix(vec3(.02,.30,1.2),vec3(.02,.85,.95),vU.w)); if(vU.y>1.5){ vec3 c=lit(vec3(.95,.55,.35),N,vP,.3,.2,.9,.9)*.35+bl*g*(.05+.5*vU.w)*(1.-.6*u); return vec4(c,.10); } if(vU.y>.5) return vec4(lit(vec3(1.,.30,.08),N,vP,.5,.6,.6,.6)*.9+vec3(1.3,.28,.04)*(.10+.22*g),.55);
  vec3 c=lit(vec3(.6,.8,.9),N,vP,.95,1.,.6,.8)*(.03+.35*pow(e,2.2))+bl*g*(.06+.85*pow(e,2.4)+.5*exp(-pow((u-.92)*14.,2.))); return vec4(c,.04+.12*e*e);`;

// ---- lanternfish
const FISH = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU, k; vec3 p; float ph=uT*(9.+3.*iC.y)+iC.x*50.; if(part<.5){ float r=.185*pow(sin(PI*pow(u*.97+.012,.62)),.72)*(1.-.35*smoothstep(.6,1.,u))+.004; p=vec3(.5-u,sin(a)*r-.02*sin(PI*u),cos(a)*r*.46); X=vec4(u,q.y,0.,iC.w); }
  else if(part<1.5){ float y=(q.y-.5)*2.; p=vec3(-.47-u*.24*(.45+.8*abs(y)),y*(.04+.20*u),0.); X=vec4(u,q.y,1.,iC.w); }
  else if(part<2.5){ p=vec3(.12-q.y*.30-u*.10,.165-.05*q.y+u*.15*sin(PI*(q.y*.8+.18)),0.); X=vec4(u,q.y,1.,iC.w); }
  else if(part<3.5){ p=vec3(-.02-q.y*.34-u*.08,-.165+.09*q.y-u*.11*sin(PI*(q.y*.8+.15)),0.); X=vec4(u,q.y,1.,iC.w); }
  else { float sd=part<4.5?1.:-1.; p=vec3(.365,.035,sd*.045)+vec3(sin(u*PI)*cos(a),cos(u*PI),sin(u*PI)*sin(a)*.6)*.056; X=vec4(u,q.y,2.,iC.w); }
  k=.5-p.x; p.z+=sin(ph-k*5.2)*.085*k*k*(1.+iC.y); return p; }`;
const FISHSKIN = `float al=vU.w; if(vU.z>1.5){ float r=length(vL.xy-vec2(.365,.035)); vec3 c=r<.034?vec3(0.):lit(vec3(.7,.8,.8),N,vP,.95,1.,.3,.3); return vec4(c+bio(vec3(.02,.5,.9))*al*2.*step(.034,r),1.); } if(vU.z>.5) return vec4(lit(vec3(.35,.38,.42),N,vP,.4,.3,.8,.9)*(.45+.55*sin(vU.y*70.)),.35);
  float u=vU.x, y=sin(vU.y*TAU), sc=.75+.25*sin(u*120.)*sin(vU.y*150.); vec3 al0=mix(vec3(.42,.50,.56),vec3(.10,.13,.18),smoothstep(-.2,.8,y))*sc; vec3 c=lit(al0,normalize(N+.25*(n3(vL*9.).rgb-.5)),vP,.78,1.6,.2,0.); vec2 g=vec2(fract(u*15.)-.5,(y+.62)*3.4); float dt=smoothstep(.34,.12,length(g))*step(.10,u)*step(u,.92), b2=smoothstep(.34,.12,length(vec2(fract(u*8.+.4)-.5,(y+.15)*4.6)))*step(.2,u)*step(u,.75); c+=bio(vec3(.05,.60,1.5))*(dt+b2*.8)*(.45+uDark*1.3+al*7.); c+=bio(vec3(.02,.25,.6))*al*.35; return vec4(c,1.);`;

// ---- vampire squid (y = 0) and dumbo octopus (y = 1). w: how far its cloak is turned inside out, or how glad it is
const CEPH = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU, d=iC.y, t=uT*(1.25+.5*d)+iC.x*30., f=.5+.5*sin(t), pine=d<.5?iC.w:0.; vec3 p; if(part<.5){ float hd=.36; if(u<hd){ float k=u/hd, H=mix(.52,.66,d); float r=(.30+.05*d)*pow(sin(k*PI*.5),mix(.86,.72,d))*(1.-.13*smoothstep(.70,1.,k)); p=vec3(cos(a)*r,.18+H*cos(k*PI*.5)*(1.+.03*f),sin(a)*r*(1.-.06*d)); p.z-=.08*sin(k*PI*.5)*cos(k*PI*.5)*(1.+d); X=vec4(u,q.y,0.,pine); }
    else { float k=(u-hd)/(1.-hd), arm=.5+.5*cos(a*8.), am=pow(arm,1.8), L=(d<.5?mix(.66,1.10,am*smoothstep(.35,1.,k)):mix(.62,.98,am*smoothstep(.45,1.,k))), th=mix(.34,mix(.80,.92,d),f*.8+.1)+k*(.42-.70*f)+.10*sin(a*3.+t*.5); th=mix(th,2.72-.35*k+.05*sin(t+a*8.),pine); float r=.262+.043*d+L*k*sin(th)*(1.-.12*k*(1.-pine)), y=.18-L*k*cos(th)-.05*k*(1.-pine)+.22*am*smoothstep(.72,1.,k)*(1.-pine)*f; r*=1.+.10*(arm-.35)*sin(k*2.7); p=vec3(cos(a)*r,y,sin(a)*r*.96); p.xz+=vec2(cos(a+1.6),sin(a+1.6))*.10*k*k*sin(t*.7+a*2.); X=vec4(u,q.y,0.,pine); } }
  else if(part<2.5){ float s=part<1.5?1.:-1., L=mix(.36,.50,d), fl=sin(uT*(3.1-1.1*d)+iC.x*20.), c=q.y-.5, w=c*mix(.32,.56,d)*pow(sin(PI*(u*.72+.18)),.75); float an=fl*.42*u+.16; p=vec3(s*(.20+.03*d+L*u*cos(an)),.40+.06*d+L*u*sin(an)+w*.96,w*.28-.10*u-.06*fl*u*sin(PI*q.y)); p.y+=.05*sin(u*5.-uT*3.+c*3.)*u; X=vec4(u,q.y,1.,0.); }
  else { float s=part<3.5?1.:-1.; vec3 n=normalize(vec3(s*.66,.10,.74)), c=n*vec3(1.,0.,1.)*mix(.215,.262,d)+vec3(0.,.285,0.); float r=mix(.092,.074,d); p=c+vec3(sin(u*PI)*cos(a),cos(u*PI),sin(u*PI)*sin(a))*r; X=vec4(dot(normalize(p-c),n),q.y,2.,0.); }
  return p; }`;
const CEPHSKIN = `float d=vI.y, e=1.-abs(dot(N,V)), u=vU.x, hd=.36; if(vU.z>1.5){ float r=acos(clamp(u,-1.,1.)); vec3 al=d<.5?(r<.46?vec3(0.):r<1.1?vec3(.06,.42,.75):vec3(.3,.05,.05)):(r<.80?vec3(.003):r<.92?vec3(.85,.55,.32):vec3(.72,.20,.12)); return vec4(lit(al,N,vP,.98,2.0,.2,0.)+(d<.5&&r>.46&&r<1.1?bio(vec3(.01,.14,.26))*(1.+uDark*2.):vec3(0.)),1.); }
  float n=fb(vL*.55+vI.x), arm=.5+.5*cos(vU.y*TAU*8.), k=clamp((u-hd)/(1.-hd),0.,1.); vec3 out1=d<.5?mix(vec3(.30,.014,.018),vec3(.55,.06,.03),n):mix(vec3(.88,.16,.10),vec3(1.,.38,.24),n), in1=d<.5?vec3(.016,.006,.012):vec3(.62,.16,.12); if(vU.z<.5&&k>0.) out1*=mix(.50,1.12,smoothstep(.1,.7,arm)); bool in2=inside&&vU.z<.5&&k>0.; vec3 al=in2?in1:out1; vec3 c=lit(al,normalize(N+.22*(n3(vL*1.6).rgb-.5)),vP,d<.5?.72:.55,d<.5?.8:.35,.45,d<.5?.15:.8);
  c+=lit(d<.5?vec3(.7,.12,.10):vec3(1.,.55,.40),N,vP,.5,.2,.6,.4)*pow(e,3.)*.6; if(vU.z<.5&&k>0.){ vec3 b=bio(vec3(.04,.55,1.5)); if(d<.5){ c+=b*smoothstep(.88,.98,k)*smoothstep(.70,1.,arm)*(.5+2.2*vU.w*(.6+.4*sin(uT*5.+vU.y*50.))+uDark*2.); if(in2) c+=lit(vec3(.5,.08,.08),N,vP,.4,.4,.5,.2)*smoothstep(.90,1.,arm)*smoothstep(.6,.8,sin(k*70.)); } else if(in2) c+=vec3(1.,.5,.35)*smoothstep(.86,1.,arm)*smoothstep(.3,.9,sin(k*60.))*(.03+lampAt(vP)*.4)+b*smoothstep(.88,1.,arm)*smoothstep(.5,.9,sin(k*60.))*(uDark*.8+.05); } if(d<.5&&vU.z<.5&&u<hd){ float s=length(vec2(abs(vL.x)-.20,vL.y-.50)); c+=bio(vec3(.05,.7,1.4))*smoothstep(.045,.02,s)*step(0.,vL.z)*(.3+uDark*1.5); } return vec4(c,1.);`;

// ---- squid: colour cells that open and shut, and ink
const SQUID = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU, t=uT*2.+iC.x*30., f=.5+.5*sin(t); vec3 p; if(part<.5){ float r=.205*pow(sin(min(u*1.10+.004,1.)*PI*.5),.95)*(1.+.10*(f-.5)*u)*(1.+.06*smoothstep(.96,1.,u)); p=vec3(cos(a)*r,1.30-1.30*u,sin(a)*r); X=vec4(u,q.y,0.,iC.w); }
  else if(part<2.5){ float s=part<1.5?1.:-1., w=pow(sin(PI*pow(q.y,.72)),.8); p=vec3(s*(.02+.11*q.y+u*.40*w),1.27-q.y*.66-.04*u,sin(uT*4.-q.y*6.+iC.x)*.12*u); X=vec4(u,q.y,1.,iC.w); }
  else if(part<3.5){ float r=.135*sin(PI*(u*.72+.14)); p=vec3(cos(a)*r*1.15,.03-.30*u,sin(a)*r); X=vec4(u,q.y,2.,iC.w); }
  else if(part<5.5){ float s=part<4.5?1.:-1.; vec3 c=vec3(s*.125,-.10,.05), n=normalize(vec3(s*.85,0.,.52)); p=c+vec3(sin(u*PI)*cos(a),cos(u*PI),sin(u*PI)*sin(a))*.072; X=vec4(dot(normalize(p-c),n),q.y,3.,iC.w); }
  else { float id=aU.y, lg=id<1.5?1.:0., b=(id+.5)/10.*TAU, L=lg>.5?1.9:.78+.12*h1(id), s=u; vec3 o=vec3(cos(b)*.075,-.26,sin(b)*.075), dr=vec3(cos(b)*(.30-.16*f),-1.,sin(b)*(.30-.16*f)); p=o+dr*L*s+vec3(sin(s*4.-t*.9+id*2.),0.,cos(s*4.-t*.8+id))*.10*s*L; float r=(lg>.5?.012+.030*smoothstep(.84,.92,s)*smoothstep(1.,.95,s):.034*(1.-s*.88)); p+=vec3(cos(a),0.,sin(a))*r; X=vec4(s,aU.x,4.,iC.w); } return p; }`;
const SQUIDSKIN = `float u=vU.x, e=1.-abs(dot(N,V)), ex=vU.w; if(vU.z>2.5&&vU.z<3.5){ float r=acos(clamp(u,-1.,1.)); return vec4(lit(r<.5?vec3(0.):r<1.1?vec3(.75,.85,.80):vec3(.5,.15,.1),N,vP,.98,2.,.2,0.)+bio(vec3(.02,.3,.4))*smoothstep(.12,.02,abs(r-1.2))*(.3+uDark*2.),1.); }
  vec2 G=vU.z<.5?vec2(u*34.,vU.y*26.):vU.z<1.5?vec2(u*7.,vU.y*15.):vU.z<2.5?vec2(u*9.,vU.y*22.):vec2(u*24.,vU.y*5.), id=floor(G); G.y+=.5*mod(id.x,2.); id=floor(G); vec3 h=h3(id.x*7.13+id.y*31.7+vU.z); vec2 g=fract(G)-.5-(h.xy-.5)*.34; float w=.5+.5*sin(uT*2.2-vL.y*5.+h.z*1.6), big=clamp(.16+.30*w*w+.34*ex,.0,.62), dd=length(g), op=smoothstep(big,big-.12,dd); vec3 al=mix(mix(vec3(.80,.60,.56),vec3(.95,.86,.80),n3(vL*.7).r),h.z<.7?vec3(.62,.035,.03):vec3(.55,.20,.03),op*.94); vec3 c=lit(al,N,vP,.85,1.2,.4,.4)+lit(vec3(.9,.8,.8),N,vP,.4,.4,.5,.5)*pow(e,3.)*.5; float dot1=step(.86,h.y)*smoothstep(.16,.04,dd); c+=bio(vec3(.03,.55,1.3))*dot1*(.5+uDark*4.+ex*4.); return vec4(c,vU.z>.5&&vU.z<1.5?.75:.97);`;

// ---- glass sponge: a basket spun from glass, that carries light like a fibre
const SPONGE = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU; if(part<.5){ float r=(.20+.13*sin(u*2.5+.3)+.03*sin(u*9.+iC.x*20.))*(1.-.10*smoothstep(.93,1.,u)); vec3 p=vec3(cos(a)*r,u*1.9,sin(a)*r); p.x+=.16*sin(u*2.+iC.x*9.)*u; X=vec4(u,q.y,0.,h1(iC.x)); return p; }
  float id=aU.y, b=id/aU.z*TAU, s=u; vec3 p=vec3(cos(b)*.17,-.02,sin(b)*.17)+vec3(cos(b),0.,sin(b))*s*.20*(.5+h1(id))+vec3(0.,-.45*s,0.)+vec3(-sin(b),0.,cos(b))*(q.y-.5)*.012; X=vec4(s,q.y,1.,0.); return p; }`;
const SPONGESKIN = `float u=vU.x; vec3 gl=vec3(.80,.92,.95); if(vU.z>.5) return vec4(lit(gl,N,vP,.8,1.,.8,.9)*.6,.6); vec2 g=vec2(vU.y*20.,u*26.), d=vec2(g.x+g.y*.5,g.x-g.y*.5); float a=min(abs(fract(g.x)-.5),abs(fract(g.y)-.5)), b=min(abs(fract(d.x)-.5),abs(fract(d.y)-.5)), l=max(smoothstep(.13,.05,a),.8*smoothstep(.10,.03,b)); l=max(l,smoothstep(.965,.975,u)); if(l<.25) discard; vec3 c=lit(gl,N,vP,.9,1.6,.8,1.3)*l*(inside?.45:.95); float n=pow(.5+.5*sin(u*7.-uT*1.6+vU.w*20.),8.); c+=bio(vec3(.10,.75,.95))*l*(.05+.35*n+uDark*.5+.5*smoothstep(.9,1.,u))*(inside?.5:1.); return vec4(c,1.);`;

// ---- chimneys of black smoke and the worms that live on them
const VENT = `vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU; vec3 d=vec3(cos(a),0.,sin(a)); float r=mix(.50,.13,pow(u,.7))*(1.+.12*sin(u*13.+iC.x*30.)); vec3 b=vec3(.18*sin(u*3.+iC.x*20.)*u,u*iC.y,.10*cos(u*4.+iC.x*9.)*u); vec3 s=(b+d*r)*.42+iC.x*5.; float n=n3(s).r*.6+n3(s*2.7).g*.4-.42; r+=n*.42*(1.-.45*u); r=max(r,.05); X=vec4(u,n,0.,0.); return b+d*r; }`;
const VENTSKIN = `float n=fb(vL*1.1), u=vU.x; vec3 al=mix(vec3(.10,.085,.075),vec3(.42,.22,.08),smoothstep(.45,.75,n)); al=mix(al,vec3(.80,.66,.35),smoothstep(.62,.80,fb(vL*2.3+3.))*.7); al=mix(al,vec3(.05),smoothstep(.80,1.,u)); vec3 c=lit(al,normalize(N+.7*(n3(vL*2.6).rgb-.5)),vP,.55,.5,.1,0.); c+=vec3(1.9,.20,.02)*smoothstep(.93,1.,u)*(.55+.4*sin(uT*7.+vI.x*40.)*n)+vec3(.9,.05,.0)*smoothstep(.60,.75,n3(vL*3.).b)*smoothstep(.55,1.,u)*.10; return vec4(c,1.);`;
const WORM = `float sh; void pre(){ float h=iC.y; sh=clamp(wake(iA.xyz+vec3(0.,h*iA.w*.8,0.),1.1)*1.8+(uShock.w>0.?exp(-pow(distance(iA.xyz,uShock.xyz)-uShock.w,2.)*.12):0.)+iC.w,0.,1.); }
vec3 S(vec2 q,float part){ float u=q.x, a=q.y*TAU, h=iC.y, out1=1.-sh; vec3 b=vec3(sin(iC.x*40.)*.35,1.,cos(iC.x*33.)*.25)*h; if(part<.5){ float r=.050*(1.+.05*sin(u*40.)); vec3 c=vec3(b.x*u*u,b.y*u,b.z*u*u); X=vec4(u,q.y,0.,0.); return c+vec3(cos(a)*r,0.,sin(a)*r); }
  float w=sin(PI*pow(u,.62))*.115+.012; vec3 c=vec3(b.x,h,b.z)+vec3(.05*sin(uT*1.3+iC.x*30.+u*2.)*u,(u*.46-.03)*out1-.10*sh,.04*cos(uT+iC.x*20.)*u); X=vec4(u,q.y,1.,sh); return c+vec3(cos(a)*w*(.35+.65*out1),0.,sin(a)*w*.75*(.35+.65*out1)); }`;
const WORMSKIN = `float u=vU.x; if(vU.z<.5) return vec4(lit(mix(vec3(.85,.80,.70),vec3(.55,.42,.30),smoothstep(.35,.7,fb(vL*2.+vI.x)))*(.85+.15*sin(u*60.)),N,vP,.5,.5,.3,.2),1.); float f=.5+.5*sin(vU.y*TAU*11.+u*22.); return vec4(lit(mix(vec3(.85,.02,.03),vec3(1.,.22,.14),f),N,vP,.6,.8,.5,.6)*(.55+.6*f)+vec3(.20,.004,.008)*(1.+f)*(1.-.6*u)+bio(vec3(.0,.10,.3))*uDark*.3*u,1.);`;

// ---- everything that is hard
const HARD =
  BODY(`float id=X.x; if(id>3.5&&id<7.5||id>18.5&&id<19.5){ float jw=X.z*(id>18.5?0.:1.), op=iC.w, a=jw*(op-.42)*.62; vec2 h=vec2(.02,-.12); p.xy=h+ro(a)*(p.xy-h); n.xy=ro(a)*n.xy; float t=uT*1.6+iC.x; if(id<7.5&&X.w>0.){ float k=X.w; p.y+=.055*sin(t*1.3-k*2.)*k; p.x+=.05*sin(t*.9-k)*k; p.z+=.10*sin(t*.7-k*1.5)*k; } if(id>18.5){ float k=X.z, r=X.w<1.5?sin(uT*4.+p.y*3.)*.22:sin(uT*2.1)*.30; p.z+=r*k*k*(X.w<1.5?sign(p.z):1.); } float bk=smoothstep(-.2,-1.9,p.x); p.z+=sin(uT*2.1-bk*1.8)*.22*bk*bk; }
  else if(id<8.5&&id>7.5&&X.w>.5){ float s=X.w<1.5?1.:-1., a=s*(.35+.55*sin(uT*7.+iC.x)*iC.y+.5*iC.y)*X.z*1.6; vec2 h=vec2(s*.42,.36); p.xy=h+ro(a)*(p.xy-h); n.xy=ro(a)*n.xy; }
  else if(id>11.5&&id<12.5&&X.w>.5){ float ph=uT*3.*iC.y+X.w*2.4; p.y+=max(0.,sin(ph))*.16*X.z*iC.y; p.z+=cos(ph)*.12*X.z*iC.y; }
  else if(id>12.5&&id<13.5&&X.w>.5){ float ph=uT*2.+X.w*1.7; p.y+=max(0.,sin(ph))*.05*X.z; p.x+=cos(ph)*.05*X.z; }
  else if(id>13.5&&id<14.5){ float k=smoothstep(-1.,-9.,p.x); p.y+=sin(uT*.5-k*1.5)*1.1*k*k; }
  else if(id>17.5&&id<18.5&&X.z>0.){ p.x+=sin(uT*.35+X.z*3.)*X.z*.35; }`);
const HARDSKIN = `int id=int(vU.x+.5); vec3 q=vL; float gl=.4, wet=.4, wr=.05, th=0.; vec3 al=vec3(.5), E=vec3(0.); vec3 bump=n3(q*2.9).rgb*.6+n3(q*7.3).gbr*.4-.5;
  if(id==0||id==18){ float n=fb(q*.75), m=fb(q*2.3+5.); al=mix(vec3(.030,.030,.034),vec3(.30,.105,.035),smoothstep(.50,.78,n)); al=mix(al,vec3(.55,.24,.07),smoothstep(.62,.80,m)*.55); al=mix(al,vec3(.42,.46,.40),smoothstep(.70,.80,fb(q*1.5+9.))*.7); gl=.5; wet=.9; N=normalize(N+bump*.42);
    if(id==0&&vU.y<.01&&q.z>-.2){ vec2 p=q.xy; vec2 z[6]=vec2[6](vec2(.66,.50),vec2(.50,.24),vec2(.27,.26),vec2(.08,-.02),vec2(-.17,.05),vec2(-.35,-.21)); float d=9.; for(int i=1;i<6;i++){ vec2 a=z[i-1], b=z[i]-a, w=p-a; d=min(d,length(w-b*clamp(dot(w,b)/dot(b,b),0.,1.))*(1.+.15*float(i))); } d+=(n3(q*6.).r-.5)*.045; float c=smoothstep(.062,.040,d); al=mix(al,vec3(.0),smoothstep(.10,.06,d)*.8); float pu=.72+.28*sin(uT*1.7)+uMe.z*3.; E+=vec3(4.2,1.05,.10)*c*pu*(.75+.5*n3(q*3.+vec3(0.,uT*.12,0.)).g)+vec3(1.,.22,.02)*exp(-d*13.)*.34*pu; } }
  else if(id==1){ al=vec3(.34,.32,.26)*(.6+.7*fb(q*3.)); gl=.7; wet=1.; }
  else if(id==3){ float n=fb(q*.9), m=fb(q*2.6+2.); al=mix(vec3(.80,.72,.55),vec3(.50,.40,.24),smoothstep(.45,.75,n)); al=mix(al,vec3(.24,.17,.10),smoothstep(.60,.78,m)*.7); float mat1=smoothstep(.64,.74,fb(q*.55+7.)); al=mix(al,vec3(.90,.50,.16),mat1*.55); al=mix(al,vec3(.88,.92,.90),smoothstep(.70,.78,fb(q*1.1+4.))*.8); N=normalize(N+bump*.45); gl=.45; wet=.5; wr=.15; E+=bio(vec3(.02,.35,.42))*smoothstep(.70,.80,fb(q*3.1+1.))*(.05+uDark*.5); }
  else if(id==4||id==19){ float n=fb(q*2.4); al=mix(vec3(.075,.040,.028),vec3(.22,.11,.06),smoothstep(.40,.75,n))*(.6+.7*n3(q*8.).r); if(q.x>.2&&abs(q.y+.12)<.30&&vU.z<.95&&dot(N,vec3(-1.,0.,0.))>.05) al=vec3(.20,.03,.04); if(id==19){ al=mix(vec3(.10,.055,.04),vec3(.35,.20,.12),smoothstep(.3,.9,sin(vU.y*TAU))); th=.8; } N=normalize(N+bump*.55); gl=.62; wet=1.; }
  else if(id==5){ al=vec3(.85,.82,.68); gl=.9; wet=1.8; th=1.; wr=.4; E+=vec3(.0); }
  else if(id==6){ if(vU.y<.5){ float r=acos(clamp(dot(normalize(q-vec3(.60,.555,sign(q.z)*.335)),normalize(vec3(.75,.12,sign(q.z)*.72))),-1.,1.)); al=r<.55?vec3(0.):r<1.0?vec3(.45,.62,.55):vec3(.05); gl=.98; wet=2.6; } else { al=vec3(.01); gl=.97; wet=2.5; float r=length(q.xy-vec2(1.55,-.55)); E+=vec3(.35,.16,.05)*smoothstep(.13,.09,r)*smoothstep(.045,.06,r)*uMe.w; } }
  else if(id==7){ float e=1.-abs(dot(N,V)); float bulb=step(vU.w,1.02), v0=smoothstep(.42,.62,n3(q*1.7).r); E+=(bulb>.5?mix(vec3(.02,.55,.50),vec3(1.7,2.6,2.0),pow(1.-e,1.5))*(.35+.9*v0)*(.8+.2*sin(uT*3.)):vec3(.10,1.10,.95)*(1.25-1.1*vU.y))*uMe.y; al=vec3(.35,.28,.22); wet=1.4; gl=.9; }
  else if(id==8){ al=mix(vec3(.05,.16,.62),vec3(.10,.30,.85),fb(q*2.)); gl=.75; wet=.9; wr=.3; E+=vec3(.004,.016,.06); } else if(id==9){ al=vec3(.68,.71,.75); gl=.7; wet=.6; wr=.35; E+=vec3(.03,.045,.06)*(1.+vU.y*8.); } else if(id==10){ al=vec3(1.,.42,.05); gl=.8; wet=.9; wr=.3; E+=vec3(.05,.016,.0); } else if(id==11){ al=vec3(.006,.008,.02); gl=.97; wet=2.; }
  else if(id==12){ al=mix(vec3(.85,.22,.10),vec3(.95,.62,.42),fb(q*3.)*.8); N=normalize(N+bump*.4); gl=.6; wet=.7; wr=.2; }
  else if(id==13){ al=mix(vec3(.95,.45,.45),vec3(.95,.70,.60),fb(q*2.)); gl=.85; wet=1.; wr=.6; th=.8; float e=1.-abs(dot(N,V)); E+=bio(vec3(.0,.10,.2))*pow(e,2.)*(.2+uDark*1.4); }
  else if(id==14){ float n=fb(q*.5); al=mix(vec3(.10,.115,.13),vec3(.20,.21,.22),n); float s=n3(vec3(q.x*.05,q.y*.4,q.z*.4)).g; al=mix(al,vec3(.55),smoothstep(.70,.78,s)*.6*step(.5,q.x)); N=normalize(N+bump*.18); gl=.55; wet=.6; }
  else if(id==15){ al=vec3(.95,.90,.78); gl=.5; wet=.4; wr=.5; th=.5; float r=fb(q*6.); E+=vec3(1.05,.92,.66)*(.32+.55*smoothstep(.3,1.,vU.y))*(.55+.7*r)*(1.+uMe.z*4.+.25*sin(uT*2.3)); }
  else if(id==16&&vU.y<0.){ float c=smoothstep(.10,.0,abs(fb(q*.9)-.5)), r=length(q.xy-vec2(.12,-.02))/1.84; al=mix(vec3(.85,.16,.02),vec3(1.,.40,.08),c); wr=.6; th=.9; gl=.3; wet=.15; E+=vec3(1.05,.145,.006)*(.30+.55*c+.25*r*r+uMe.z*1.6+uDark*.25)*(.85+.15*sin(uT*1.6-r*6.)); }
  else if(id==16){ al=mix(vec3(1.,.24,.035),vec3(1.,.42,.08),h1(floor(vU.y*60.))); wr=.5; th=.7; gl=.3; float w=pow(.5+.5*sin(vU.y*9.-uT*1.6),6.); E+=vec3(1.7,.27,.015)*(.42+.75*w+uMe.z*2.+uDark*.3); }
  else if(id==17){ al=vec3(.95,.92,.82); wr=.5; gl=.5; wet=.4; E+=vec3(.75,.70,.55)*(.20+.45*pow(.5+.5*sin(vU.y*TAU*3.-uT*1.4),4.)+uMe.z*2.); }
  else if(id==20){ float n=fb(q*1.3+vI.x*9.); al=mix(vec3(.10,.065,.075),vec3(.42,.16,.20),smoothstep(.45,.75,n)); al=mix(al,vec3(.55,.50,.42),smoothstep(.66,.80,fb(q*3.+vI.x))*.6); N=normalize(N+bump*.6); gl=.45; wet=.6; E+=bio(vec3(.004,.05,.09))*(.4+uDark); }
  return vec4(lit(al,N,vP,gl,wet,wr,th)+E,1.);`;

// ---- the bottom, and the wall down to it
const GROUND = BODY('');
const GROUNDSKIN = `float n=fb(vP*.071), m=fb(vP*.23+3.), f=fb(vP*.83), cr=abs(fb(vP*.15+1.7)-.5)*2., cr2=abs(fb(vP*.47+5.)-.5)*2.; float st=smoothstep(.86,.55,abs(vN.y)), hole=smoothstep(.0,.17,cr)*mix(1.,smoothstep(.0,.22,cr2),.75); vec3 al=mix(vec3(.24,.19,.14),vec3(.40,.34,.26),m)*(.62+.7*f); al=mix(al,mix(vec3(.085,.075,.07),vec3(.20,.13,.09),n)*(.55+1.*m),st); al=mix(al,vec3(.62,.27,.07),smoothstep(.54,.72,n3(vP*.063).b)*uMe.x*(.35+.6*f)); al=mix(al,vec3(.80,.74,.55),smoothstep(.62,.70,fb(vP*.34+9.))*uMe.x*.55*(.5+f)); al=mix(al,vec3(.42,.06,.09),smoothstep(.60,.68,fb(vP*.27+21.))*uMe.x*.6*st); al*=mix(1.,.18+.82*hole,mix(.45,1.,st)); vec3 b=(n3(vP*.31).rgb-.5)*.9+(n3(vP*.97).gbr-.5)*.75+(n3(vP*2.6).brg-.5)*.55; vec3 c=lit(al,normalize(N+b*(.7+.7*st)),vP,.38,.30,.12,0.); vec3 q=vP*3.1, id=floor(q), h=h3(dot(id,vec3(1.,57.,113.))); float d=length(q-id-.25-.5*h); c+=bio(mix(vec3(.01,.45,.95),vec3(.02,.95,.45),h.x))*smoothstep(.13,.02,d)*step(.80,h.z)*(.25+uDark*2.6+5.*wake(vP,.6))*(.5+.5*sin(uT*1.3+h.y*40.)); return vec4(c,1.);`;

export const LIFE = {
  polyp: {
    v: SHEET(POLYP),
    f: SKIN(POLYPSKIN),
    geo: () =>
      sheets([
        [7, 9, 0],
        [5, 1, 1, 12],
      ]),
    less: [
      [
        17,
        () =>
          sheets([
            [[0, 0.45, 0.72, 1], 7, 0],
            [[0, 0.45, 0.84, 1], 1, 1, 12],
          ]),
      ],
    ],
    dark: [
      [
        50,
        () =>
          sheets([
            [[0, 0.45, 1], 5, 0],
            [2, 1, 1, 12],
          ]),
      ],
    ],
    reach: 1.8,
    own: ['uOpen'],
  },
  hard: { v: HARD, f: SKIN(HARDSKIN) },
  ground: { v: GROUND, f: SKIN(GROUNDSKIN) },
  comb: {
    v: SHEET(COMB, -1),
    f: SKIN(COMBSKIN),
    geo: () =>
      sheets([
        [40, 72, 0],
        [20, 10, 1],
        [90, 1, 2],
        [90, 1, 3],
      ]),
    less: [
      [
        110,
        () =>
          sheets([
            [20, 48, 0],
            [10, 8, 1],
            [40, 1, 2],
            [40, 1, 3],
          ]),
      ],
    ],
    reach: 3.2,
    glass: 1,
  },
  crown: {
    v: SHEET(CROWN, -1),
    f: SKIN(CROWNSKIN),
    geo: () =>
      sheets([
        [28, 88, 0],
        [8, 24, 1],
        [18, 1, 2, 22],
      ]),
    less: [
      [
        110,
        () =>
          sheets([
            [9, 44, 0],
            [3, 10, 1],
            [8, 1, 2, 22],
          ]),
      ],
    ],
    reach: 3,
  },
  box: {
    v: SHEET(BOX, -1),
    f: SKIN(BOXSKIN),
    geo: () =>
      sheets([
        [40, 48, 0],
        [16, 1, 1, 12],
      ]),
    reach: 2,
  },
  stem: { v: SHEET(STEM), f: SKIN(STEMSKIN), geo: () => sheets([[900, 5, 0]]) },
  zooid: {
    v: SHEET(ZOOID, -1).replace('vP=qr(iB,a*iA.w)+iA.xyz; vN=qr(iB,n)', 'vP=a; vN=n'),
    f: SKIN(ZOOIDSKIN),
    geo: () =>
      sheets([
        [7, 9, 0],
        [5, 6, 1],
        [26, 1, 2, 2],
      ]),
    reach: 4.4,
    glass: 1,
  },
  fish: {
    v: SHEET(FISH, -1),
    f: SKIN(FISHSKIN),
    geo: () =>
      sheets([
        [18, 12, 0],
        [3, 6, 1],
        [2, 5, 2],
        [2, 5, 3],
        [6, 8, 4],
        [6, 8, 5],
      ]),
    less: [
      [
        100,
        () =>
          sheets([
            [12, 8, 0],
            [2, 4, 1],
            [1, 4, 2],
            [1, 4, 3],
            [4, 6, 4],
            [4, 6, 5],
          ]),
      ],
    ],
    reach: 1,
  },
  ceph: {
    v: SHEET(CEPH, -1),
    f: SKIN(CEPHSKIN),
    geo: () =>
      sheets([
        [44, 96, 0],
        [10, 8, 1],
        [10, 8, 2],
        [20, 28, 3],
        [20, 28, 4],
      ]),
    less: [
      [
        90,
        () =>
          sheets([
            [24, 48, 0],
            [5, 4, 1],
            [5, 4, 2],
            [8, 10, 3],
            [8, 10, 4],
          ]),
      ],
    ],
    reach: 1.9,
  },
  squid: {
    v: SHEET(SQUID, -1),
    f: SKIN(SQUIDSKIN),
    geo: () =>
      sheets([
        [28, 24, 0],
        [8, 18, 1],
        [8, 18, 2],
        [12, 18, 3],
        [20, 28, 4],
        [20, 28, 5],
        [26, 5, 6, 10],
      ]),
    reach: 2.8,
  },
  sponge: {
    v: SHEET(SPONGE),
    f: SKIN(SPONGESKIN),
    geo: () =>
      sheets([
        [30, 34, 0],
        [6, 1, 1, 26],
      ]),
    less: [
      [
        130,
        () =>
          sheets([
            [18, 20, 0],
            [4, 1, 1, 26],
          ]),
      ],
    ],
    reach: 2.6,
  },
  vent: { v: SHEET(VENT), f: SKIN(VENTSKIN), geo: () => sheets([[80, 48, 0]]) },
  worm: {
    v: SHEET(WORM),
    f: SKIN(WORMSKIN),
    geo: () =>
      sheets([
        [8, 7, 0],
        [12, 12, 1],
      ]),
    less: [
      [
        100,
        () =>
          sheets([
            [5, 5, 0],
            [8, 9, 1],
          ]),
      ],
    ],
    reach: 2.4,
  },
  // Members of the same luminous colony drift together. Each has a core,
  // two transparent rings and a little fan of beating cilia.
  lanterns: {
    v:
      HEAD +
      `layout(location=0) in vec2 aP;
layout(location=3) in vec4 iA;
layout(location=4) in vec4 iB;
layout(location=5) in vec4 iC;
uniform vec4 uMe,uLens;
out vec2 vQ;
flat out vec4 vC;
flat out vec2 vD;
void main(){
  float t=uT+iB.w, k=uMe.x, n=iB.z, a=(n+.11)*TAU;
  vec3 p=iA.xyz;
  float amp=.55+.45*sin(t*2.+a);
  float w=iA.w;
  if(iC.w>.5){
    float r=fract(n+t*.39+uMe.y);
    float side=n>.5?1.:-1.;
    if(uMe.z==1.){
      p.xy+=vec2(side*(.23+.36*r*r),.31+.16*sin(PI*r)+.09*r)*iB.x;
    }else if(uMe.z==2.){
      float phi=a+t*.85+uMe.y*TAU;
      p+=vec3(.59*cos(phi),.27*sin(phi)+.18*cos(phi),.44*sin(phi))*iB.x;
    }else{
      p.xy+=vec2(side*(.36+.1*sin(a+t))+.055*sin(r*6.+a),.45-r*.94)*iB.x;
    }
    w*=.32+sin(PI*r);
  }else{
    p.z+=.054*iB.x*sin(a+t*.8);
    p.x+=.009*iB.x*sin(p.y*4.+t*1.2+a*.2);
    p.y+=.011*iB.x*cos(p.x*3.+t+a*.17);
  }
  p.xyz+=k*vec3(cos(a),sin(a),sin(2.*a))*(.25+amp*.38)*iB.x;
  vec4 q=uVP*vec4(p,1.);
  vQ=aP;
  vC=vec4(veil(iC.rgb*(.66+.55*amp+k*.72),p),iC.w);
  vD=vec2(t*3.+a,iB.y);
  gl_Position=q+vec4(aP*w*uLens.y*vec2(1./uLens.w,1.),0.,0.);
}`,
    f: `#version 300 es
precision highp float;
in vec2 vQ;
flat in vec4 vC;
flat in vec2 vD;
out vec4 o;
void main(){
  float r=length(vQ);
  if(r>1.)discard;
  float ring=(1.-smoothstep(.0,.075,abs(r-.51)))*.32;
  float edge=(1.-smoothstep(.0,.044,abs(r-.71)))*.24;
  float core=exp(-r*r*24.);
  float spoke=pow(.5+.5*cos(9.*atan(vQ.y,vQ.x)+vD.x),4.)*smoothstep(.54,.68,r);
  float g=(1.-r*r)*(.17+.48*spoke)+ring+edge+core;
  vec3 hue=vC.rgb*g+core*core*vec3(.19,.31,.47);
  o=vec4(hue,.28*g);
}`,
    spot: 1,
    glass: 1,
    own: ['uLens'],
  },
  // drifting things, drawn as soft spots
  snow: {
    v:
      HEAD +
      `layout(location=0) in vec2 aP; uniform vec4 uMe, uLens; uniform float uFall; out vec2 vQ; flat out vec4 vC; flat out float vK; void main(){ float i=float(gl_InstanceID); vec3 h=h3(i), g=h3(i+.5), box=vec3(22.,15.,24.); vec3 dr=vec3(sin(uT*.11+h.x*40.)*.5+uT*.05,-uFall*(.4+h.y),cos(uT*.09+h.y*40.)*.4); vec3 c=uCam+vec3(0.,0.,-10.2), p=mod(h*box+dr-c+box*.5,box)-box*.5+c; p+=(n3(p*.05+uT*.01).rgb-.5)*1.2; vec4 q=uVP*vec4(p,1.); float s=mix(.008,.026,pow(g.x,3.)), blur=abs(1./max(q.w,.1)-1./10.)*uLens.x, r=s+blur*q.w; float a=s*s/(r*r); vec3 L=lampAt(p)*shadow(p); vec3 col=L*.75*vec3(.95,.92,.82); if(uShock.w>0.) col+=uShockC*shell(p)*.8; for(int k=0;k<8;k++){ vec4 e=uGlow[k]; if(e.w<=0.) continue; vec3 v=e.xyz-p; float d2=dot(v,v); col+=uGlowC[k]*e.w*e.w/(d2+.05)*.10*exp(-K*sqrt(d2)); } float wk=wake(p,1.6), sp=step(.70,g.y); col+=vec3(.05,.60,1.4)*(wk*2.6*(.35+uDark)*(.6+.4*sin(uT*9.+i))+uDark*sp*pow(.5+.5*sin(uT*(.5+g.z)+i),24.)*1.3); col=veil(col,p); vC=vec4(col*a*1.15,g.z); vK=clamp(blur*q.w/s*.3,0.,1.); vQ=aP; float fade=smoothstep(.35,1.1,q.w)*smoothstep(box.z,box.z-5.,c.z+box.z*.5-p.z); vC.rgb*=fade; if(max(vC.r,max(vC.g,vC.b))<.0004) r=0.; gl_Position=q+vec4(aP*r*uLens.y*vec2(1./uLens.w,1.),0.,0.); }`,
    f: `#version 300 es
precision highp float; in vec2 vQ; flat in vec4 vC; flat in float vK; out vec4 o; void main(){ float r=length(vQ*vec2(1.,1.+vC.w*.5*(1.-vK))); float a=mix(exp(-r*r*3.2)*step(r,1.),smoothstep(1.,.86,r)*(.62+.38*smoothstep(.55,.95,r)),vK); o=vec4(vC.rgb*a,0.); }`,
    spot: 1,
    glass: 1,
    own: ['uLens', 'uFall'],
  },
  puff: {
    v:
      HEAD +
      `layout(location=0) in vec2 aP; layout(location=3) in vec4 iA; layout(location=5) in vec4 iC; uniform vec4 uMe, uLens; out vec2 vQ; out vec3 vP; flat out vec4 vI; void main(){ vec3 p=iA.xyz; vQ=aP; vI=iC; vec4 q=uVP*vec4(p,1.); vec4 r=uVP*vec4(p+vec3(0.,iA.w,0.),1.); float s=distance(r.xy,q.xy); vP=p+vec3(aP*iA.w,0.); gl_Position=q+vec4(aP*s*vec2(1./uLens.w,1.),0.,0.); }`,
    f:
      HEAD +
      LIT +
      `in vec2 vQ; in vec3 vP; flat in vec4 vI; uniform vec4 uMe; out vec4 o; void main(){ float r=length(vQ); if(r>1.) discard; if(vI.w>.5){ float e=pow(r,5.); vec3 N=normalize(vec3(vQ,sqrt(max(0.,1.-r*r)))); vec3 c=lit(vec3(.02),N,vP,.95,2.2,.3,.4)+(lampAt(vP)*.35+vec3(.01,.03,.05))*e; o=vec4(veil(c,vP)*smoothstep(1.,.93,r),.05+.2*e); return; } vec3 w=vec3(vQ*.42,vI.x*9.)+vec3(0.,-uT*.10,uT*.05); float n=n3(w).r*.55+n3(w*2.3+.4).g*.45, a=smoothstep(.30,.72,n+.42*(1.-r)-.22)*smoothstep(1.,.35,r)*vI.y; vec3 N=normalize(vec3(vQ+(n3(w*1.7).rg-.5)*2.2,.75)); vec3 c=lit(vec3(.10,.095,.09),N,vP,.1,0.,.6,.5)+vec3(.85,.09,.01)*vI.z*n; o=vec4(veil(c,vP)*a,a); }`,
    spot: 1,
    glass: 1,
    own: ['uLens'],
  },
};
export const EMPTY = NONE;
