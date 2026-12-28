/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paint on the wall. A piece is kept as pictures of what goes where and WHEN, so it can be sprayed on, or wound back, at any speed.
import { NOISE } from './wall.js';
const DAB = `layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aC; uniform vec2 uSize; out vec2 vP; flat out vec4 vA,vB,vC;
void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,d=aA.zw-aA.xy; float l=length(d); vec2 u=l>1e-3?d/l:vec2(1.,0.),n=vec2(-u.y,u.x); float e=aB.z*.5*__GROW__+1.5; vec2 p=mix(aA.xy,aA.zw,c.x*.5+.5)+u*c.x*e+n*c.y*e; vP=p; vA=aA; vB=aB; vC=aC; gl_Position=vec4(p/uSize*2.-1.,0.,1.); }`;
export const DAB_V = DAB.replace('__GROW__', '1.'),
  WIDE_V = DAB.replace('__GROW__', '1.6');
const ALONG = `vec2 d=vA.zw-vA.xy,q=vP-vA.xy; float l=max(length(d),1e-3),s=dot(q,d)/(l*l),k=clamp(s,0.,1.); vec2 u=d/l;`;
// aA from and to; aB start, end, width, softness; aC kind and colour. The smallest time wins, and so does the smallest minus-cover
export const WHEN = `in vec2 vP; flat in vec4 vA,vB,vC; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ ${ALONG} float cv,t; int kind=int(vC.x+.5); if(kind==0){ float a=abs(dot(q,vec2(-u.y,u.x))),b=max(-s,s-1.)*l; float e=vB.z*.5-max(a,b); cv=clamp(e/13.+.02,0.,1.)*mix(1.,1.-vB.w,smoothstep(.55,1.,s)*(1.-step(1.,vB.w)*0.)); t=mix(vB.x,vB.y,clamp(s,0.,1.)); } else { float r=length(q-d*k)/(vB.z*.5); cv=1.-smoothstep(.5,1.,r); t=mix(vB.x,vB.y,k)+r*r*.012; }
 if(cv<=0.) discard; vec4 no=vec4(99.); o0=o1=no; if(kind==0) o0.xy=vec2(t,-cv); else if(kind==1) o0.zw=vec2(t,-cv); else if(kind==2) o1.xy=vec2(t,-cv); else o1.zw=vec2(t,-cv); }`;
export const ROLL = `${NOISE} in vec2 vP; flat in vec4 vA,vB,vC; out vec4 o; void main(){ ${ALONG} float a=abs(dot(q,vec2(-u.y,u.x))),b=max(-s,s-1.)*l,e=vB.z*.5-max(a,b); float v=smoothstep(-.4,.4,e/6.-1.2*vn(vec2(dot(vP,vec2(-u.y,u.x))*.5,dot(vP,u)*.05)+vB.x*90.)); o=vec4(vC.yzw*v,v); }`;
// noise used by everything, worked out once: grain, slow, fine, where paint lets go
export const DUST = `${NOISE} out vec4 o; uniform float uS; void main(){ vec2 p=gl_FragCoord.xy/uS; vec2 f=flake(p/6.5+fb(p*.05)*2.5); float a=fb(p*.0105)+.13*(f.y-.5)+.05*(vn(p*.7)-.5)-.05*smoothstep(.16,.0,f.x); o=vec4(h1(gl_FragCoord.xy+.5),fb(p*.06+20.),vn(p*.8)*.6+vn(p*.33)*.4,a); }`;

export const LAY = `layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; uniform sampler2D uC,uM,uWall,uDust,uFill,uLine,uTA,uTB,uRoll,uVC,uVM,uRaw,uOldC,uOldM; uniform vec2 uS; uniform float uQ,uMetal,uFluo,uPeel,uHasV,uBig,uAfter; uniform vec2 uSize; uniform vec4 uShift; uniform vec3 uInk[3]; uniform vec3 uCard; uniform vec4 uBlast,uCalm[8];
vec3 c; vec4 m; void put(vec3 k,float a,float gl,float me,float fl,float th){ c=mix(c,k,a); m.xyz=mix(m.xyz,vec3(gl,me,fl),a); m.w=min(1.,m.w*(1.-.22*a)+a*th); }
void mine(vec2 uv){ vec4 V=texture(uVC,uv),N=texture(uVM,uv); c=V.rgb+c*(1.-V.a); float f=clamp(N.b/max(N.a,.01),0.,1.); vec3 mm=vec3(N.g/max(N.a,.01),smoothstep(.75,.95,f),smoothstep(.25,.45,f)*(1.-smoothstep(.55,.75,f))); m.xyz=mix(m.xyz,mm,N.a); m.w=min(1.,m.w*(1.-N.a*.3)+N.r); }
float seen(float t,float a,float n){ float g=a+n*t; return smoothstep(g,g+.012,uQ); }
void main(){ vec2 p=gl_FragCoord.xy/uS,uv=p/uSize; vec4 W=texture(uWall,uv),D=texture(uDust,.5+(uv-.5)*uShift.xy*.84+uShift.zw),D2=texture(uDust,.5+(uv-.5)*uShift.yx*vec2(-.7,.7)-uShift.wz); D.r=texture(uDust,uv+uShift.zw*3.).r; D2.r=texture(uDust,uv*vec2(-1.,1.)+vec2(1.,0.)+uShift.wz*2.).r; c=texture(uC,uv).rgb; m=texture(uM,uv); 
 vec3 c0=c; vec4 m0=m; float mo=W.g,g=D.r,still=0.; for(int i=0;i<8;i++){ vec2 e=abs(p-uCalm[i].xy)-uCalm[i].zw; if(uCalm[i].z>0.) still=max(still,smoothstep(16.,0.,max(e.x,e.y))); } mo*=1.-.75*still;
 if(W.b>.5){
  vec4 A=texture(uTA,uv),B=texture(uTB,uv);
  // roller: takes the faces of the bricks first; a dry one leaves the joints alone
  float cv=-A.y; if(cv>0.){ float dry=smoothstep(.50,.62,D2.g)*(1.-still),str=D2.b; float a=smoothstep(-.10,.12,cv-.10-.50*str*(1.-cv)-mo*(.55*(1.-cv)+dry*(.75+.5*str)))*seen(A.x,0.,.36); vec4 r=texture(uRoll,uv); put(r.rgb/max(r.a,.02),a*step(.02,r.a),.14,0.,0.,.09+.10*D.b); }
  // fill: a fog of dots, thinner in the joints
  float n=(g-.5); vec4 F0=texture(uFill,uv),F3=textureLod(uFill,uv,2.6+uBig),F5=textureLod(uFill,uv,5.4+uBig); vec2 z=vec2(D.r,D2.r)-.5; vec4 Fj=textureLod(uFill,uv+z*13./uSize,uBig+.4); if(F5.a>.004){ float s1=seen(min(A.z,1.),.33,.27); float a=smoothstep(.32,.68,mix(F0.a,F3.a,.42)+n*.42); vec3 k=mix(F0.rgb/max(F0.a,.02),Fj.rgb/max(Fj.a,.02),step(.5,Fj.a)*step(.5,F0.a)); if(F0.a<.05) k=F3.rgb/max(F3.a,.02); float thin=mo*smoothstep(.44,.62,D.g)*.55; float lum=dot(k,vec3(.3,.6,.1)),sat=max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)); float me=uMetal*smoothstep(.40,.55,lum)*(1.-smoothstep(.07,.15,sat)),fl=uFluo*smoothstep(.45,.75,sat);
   float o=(1.-a)*step(D2.r,F5.a*F5.a*.55); put(F5.rgb/max(F5.a,.02),o*s1*.72,.3,0.,fl*.6,.02); put(k,a*(1.-thin)*s1,.44,me,fl,.10+.05*D.b); }
  // rim, outline, light touches
  vec2 card=uCard.z>0.? .5+(p-uCard.xy)/uCard.z : uv;
  vec3 L0=texture(uLine,card).rgb,L3=textureLod(uLine,card,2.2+uBig).rgb,L5=textureLod(uLine,card,4.4+uBig).rgb; float s2=seen(min(B.x,1.),.56,.27),s3=seen(min(B.z,.55),.80,.20); vec3 e=smoothstep(.27,.62,mix(L0,L3,.36)+n*.30),v=vec3(1.)-e; vec3 fog=step(vec3(D2.r),L5*L5*.30+L5*.05)*v*.75; e*=1.-mo*.22*smoothstep(.45,.62,D.g);
  put(uInk[2],max(e.b,fog.b*.8)*s2,.40,0.,uFluo*.7,.10); put(uInk[0],max(e.r,fog.r)*s2,.58,0.,0.,.26*e.r); put(uInk[1],max(e.g,fog.g*.7)*s3,.62,0.,uFluo,.24*e.g);
  // where it has let go of the wall
  float lp=D.a+.045*mo-.5*still,ke=1.-smoothstep(uPeel,uPeel+.004,lp); float did=step(.004,abs(c.r-c0.r)+abs(c.g-c0.g)+abs(c.b-c0.b)+m.w-m0.w); c=mix(c0,c,ke); m=mix(m0,m,ke); m.w=min(1.,m.w+did*.34*smoothstep(uPeel-.018,uPeel-.003,lp)*ke); }
 if(uHasV>.5&&uAfter<.5) mine(uv);
 if(uBlast.z>0.){ vec2 d=p-uBlast.xy; float a=atan(d.y,d.x),r=length(d)/uBlast.z+(D2.a-.47)*1.1+(D.a-.47)*.7+(g-.5)*.02+still*.95; vec3 rw=texture(uRaw,uv).rgb; if(W.b>.5){ float i1=1.-smoothstep(.98,1.,r),i2=1.-smoothstep(.60,.615,r); c=mix(c,texture(uOldC,uv).rgb,i1); m=mix(m,texture(uOldM,uv),i1); c=mix(c,rw,i2); m=mix(m,vec4(.05,0.,0.,0.),i2); m.w=max(m.w,.5*smoothstep(1.05,1.,r)*step(1.,r)); c*=1.-.72*uBlast.w*smoothstep(.55,.05,r+.2*(D2.g-.5)); } }
 if(uHasV>.5&&uAfter>.5) mine(uv);
 o0=vec4(c,1.); o1=m; o2=vec4(W.r*(1.-.42*m.w)+m.w*2.4+.25*m.w*D.b,0.,0.,1.); }`;

// the visitor's can. aB: strength, seed, width, kind of cap; aC: colour, and 0 plain, .5 fluorescent, 1 chrome
// paint goes on thin behind the words, so they can still be read
const CALM = `uniform vec4 uCalm[8]; float quiet(vec2 p){ float s=0.; for(int i=0;i<8;i++){ vec2 e=abs(p-uCalm[i].xy)-uCalm[i].zw; if(uCalm[i].z>0.) s=max(s,smoothstep(16.,0.,max(e.x,e.y))); } return s; }`;
export const SPRAY = `${NOISE}${CALM} in vec2 vP; flat in vec4 vA,vB,vC; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform float uS;
void main(){ ${ALONG} float r=length(q-d*k)/(vB.z*.5),a,th,gl=.5; if(vB.w<.5){ float pr=exp(-r*r*2.6); float dn=vB.x*pr; float g=h1(floor(vP*uS)+vB.y*vec2(91.7,37.3)); a=1.-exp(-dn*(.35+1.5*g*g*1.6)); a*=step(.004,pr); th=a*(.10+.20*smoothstep(.5,2.,dn)); gl=.42+.35*smoothstep(.4,1.6,dn); } else if(vB.w<1.5){ a=1.-smoothstep(1.-2.2/vB.z,1.,r+(h1(floor(vP*uS))-.5)*.08); th=a*vB.x; gl=.86; } else { float st=vn(vec2(dot(q,vec2(-u.y,u.x))*.9,dot(q,u)*.06)+vB.y*50.); a=(1.-smoothstep(.86,1.,r+st*.18))*(.93); th=a*.05; gl=.75; }
 { float z=1.-.62*quiet(vP); a*=z; th*=z; } if(a<.003) discard; o0=vec4(vC.rgb*a,a); o1=vec4(th,gl*a,vC.a*a,a); }`;

// Things stuck on the wall, or let go of it. uKind 0: a picture; 1: a flake gone, so an older layer shows; 2: a letter from the keyboard, sprayed on from the top down
export const STICK_V = `uniform vec2 uSize,uAt; uniform vec4 uTurn,uCell; out vec2 vU,vQ,vP; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); vU=uCell.xy+c*uCell.zw; vQ=c*2.-1.; vP=uAt+uTurn.xy*(c.x-.5)+uTurn.zw*(c.y-.5); gl_Position=vec4(vP/uSize*2.-1.,0.,1.); }`;
export const STICK_F = `${CALM} uniform float uThin; in vec2 vU,vQ,vP; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform sampler2D uArt,uOldC,uOldM,uDust; uniform vec2 uSize; uniform float uKind,uSeed; uniform vec4 uStuff;
void main(){ if(uKind>.5&&uKind<1.5){ vec4 D=texture(uDust,vP/uSize*1.9+uSeed),E=texture(uDust,vP/uSize*.8+uSeed*1.7); float r=length(vQ)*.92+(D.a-.47)*1.5+(E.g-.47)*.7+quiet(vP)*1.3; if(r>.80) discard; vec3 c=texture(uOldC,vP/uSize).rgb; vec4 m=texture(uOldM,vP/uSize); float e=smoothstep(.72,.79,r); o0=vec4(mix(c,min(c*1.25+.12,1.),e*.6),1.); o1=vec4(m.w*(1.-e)+e*.9,m.x*.8,m.y>.5?1.:0.,1.); return; }
 vec4 c=texture(uArt,vU)*(1.-uThin*quiet(vP)); if(c.a<.01) discard; float g=texture(uDust,vP/uSize*3.1+uSeed).b; o0=c*mix(1.,.93+.12*g,.8); o1=vec4(uStuff.x*(.7+.5*g),uStuff.y,uStuff.z>.75?smoothstep(.25,.45,dot(c.rgb/c.a,vec3(.33))):uStuff.z,1.)*c.a; }`;
