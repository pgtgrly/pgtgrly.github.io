/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall before anyone touched it: brick, mortar, a cement patch, and what is left of old posters. Lengths are CSS pixels, heights too.
export const NOISE = `
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
// flakes: how near the crack between two of them (x), and which one (y)
vec2 flake(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.,id=0.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),o=h2(i+g),r=g+o-f; float d=dot(r,r); if(d<a){ b=a; a=d; id=h1(i+g+3.); } else if(d<b) b=d; } return vec2(sqrt(b)-sqrt(a),id); }`;
export const WALL = `${NOISE}
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform float uS,uC,uGround,uTop; uniform vec2 uSize; uniform vec4 uPatch;
void main(){ vec2 p=gl_FragCoord.xy/uS; vec3 col; float H, m=0., ro=.06;
 if(p.y<uGround){
  vec2 q=p+vec2(vn(p*.02)-.5,vn(p*.017+9.)-.5)*2.4; float row=floor(q.y/uC); bool head=mod(row+2.,5.)<.5; float L=uC*(head?1.5:3.), sh=mod(row,2.)*.5+(head?.25:0.); float bx=q.x/L+sh; vec2 id=vec2(floor(bx),row), c=vec2((fract(bx)-.5)*L,(fract(q.y/uC)-.5)*uC); vec3 r=h3(id+.5), r2=h3(id*1.7+31.);
  float wob=(vn(p*.32+r.xy*20.)-.5)*1.7+(vn(p*.11)-.5)*1.6; vec2 b=abs(c)-vec2(L,uC)*.5+uC*.062; float d=length(max(b+uC*.07,0.))+min(max(b.x,b.y)+uC*.07,0.)-uC*.07+wob*.55;
  float on=smoothstep(.9,-1.3,d); m=1.-on;
  vec3 a=mix(vec3(.50,.205,.135),vec3(.62,.29,.175),r.x); a=mix(a,vec3(.36,.155,.125),smoothstep(.62,.95,r.y)); a=mix(a,vec3(.70,.41,.26),smoothstep(.86,1.,r.z)*.8); a=mix(a,vec3(.23,.135,.13),smoothstep(.90,.96,r2.x)*.75);
  float pit=fb(p*.55+r.xy*40.), big=fb(p*.09+r.yz*30.); a*=.70+.62*mix(pit,big,.45); a=mix(a,a*vec3(.55,.5,.52),smoothstep(.60,.74,fb(p*.16+r2.xy*9.))*.55); a=mix(a,vec3(.74,.66,.58),smoothstep(.63,.78,fb(p*.045+4.))*.30);
  vec3 mo=vec3(.60,.545,.47)*(.72+.5*vn(p*1.3))*(.86+.24*fb(p*.05)); col=mix(mo,a,on);
  H=on*(3.1+.5*(r2.y-.5)+dot(c/vec2(L,uC),r2.xz-.5)*1.1-1.15*smoothstep(.52,.30,pit)-.25*vn(p*1.7)) + (1.-on)*(.35+.5*vn(p*1.1)+.3*vn(p*.4));
  // chipped corners
  float ch=smoothstep(.66,.70,fb(p*.13+r.zx*17.)+smoothstep(5.,0.,-d)*.16); H-=ch*on*1.7; col=mix(col,vec3(.66,.33,.20)*(.75+.5*pit),ch*on*.8);
  // cement patch, put on with a trowel, over the bricks
  vec2 e=abs(p-uPatch.xy)-uPatch.zw; float pd=max(e.x,e.y)+(fb(p*.016)-.47)*70.+(vn(p*.10)-.5)*9.+(vn(p*.5)-.5)*2.; float pa=smoothstep(1.5,-1.5,pd); if(pa>0.){ float tr=fb(vec2(length(p-uPatch.xy-vec2(130.,220.))*.05,atan(p.y-uPatch.y-220.,p.x-uPatch.x-130.)*3.)); vec3 ce=vec3(.60,.575,.53)*(.74+.30*fb(p*.05+3.)+.22*vn(p*.9)); float cr=abs(fb(p*.022+11.)-.47); float ck=smoothstep(.006,.0,cr)*smoothstep(.42,.55,fb(p*.008)); ce*=1.-.6*ck; col=mix(col,ce,pa); H=mix(H,3.9+tr*1.5+.35*vn(p*.8)-2.*ck+.8*smoothstep(-14.,0.,pd)*0.,pa); m*=1.-pa; }
  // paste and paper: rectangles that were posters once
  for(int i=0;i<4;i++){ float fi=float(i); vec3 s=h3(vec2(fi*7.+2.,3.)); vec2 at=vec2((.08+.86*s.x)*uSize.x,uTop+(.12+.7*s.y)*(uGround-uTop)), hz=uC*vec2(3.4,4.7)*(.8+.5*s.z); vec2 z=p-at; float an=(s.z-.5)*.10; z=mat2(cos(an),-sin(an),sin(an),cos(an))*z; vec2 g=abs(z)-hz; float w=max(g.x,g.y), left=fb(p*.021+fi*13.)+.35*(vn(p*.12+fi)-.5)+.12*(vn(p*.6)-.5); float pp=smoothstep(.565,.575,left)*smoothstep(1.,-1.,w); vec2 dt=fract(p/3.4)-.5; vec3 ink=mix(vec3(.80,.74,.62),mix(vec3(.62,.22,.18),vec3(.20,.32,.42),step(.5,s.x)),step(length(dt),.42*smoothstep(.2,.8,vn(z*.022+fi*5.)))*.55); ink*=.86+.18*vn(p*.4); float gu=smoothstep(4.,-4.,w)*.22; col=mix(col,mix(col,vec3(.78,.73,.64),.55),gu*smoothstep(.40,.55,left)); col=mix(col,ink,pp*.94); H=mix(H,max(H,2.3)+.7+.35*smoothstep(.04,.0,abs(left-.57)),pp); m*=1.-pp; }
  // years of soot and rain
  col*=mix(1.,.62,smoothstep(.45,.8,fb(vec2(p.x*.02,p.y*.0035)+5.))*.8); col*=1.-.42*smoothstep(130.,0.,uGround-p.y)*(.5+fb(p*.03)); ro=.05;
 } else { // the pavement at its foot
  float y=(p.y-uGround), k=y/(uSize.y-uGround), z=pow(k,.85); vec2 g=vec2((p.x-uSize.x*.5)/(1.+z*.5)+uSize.x*.5,z*3.2*uC); float j=abs(fract(g.x/(uC*8.)+.5*step(1.9*uC,g.y))-.5)*uC*8.; float jo=min(j,abs(g.y-1.9*uC)*1.4); float a=smoothstep(.4,2.2,jo+(vn(p*.4)-.5)*1.4); col=vec3(.265,.262,.262)*(.72+.42*fb(g*.22)+.30*vn(p*1.6)); col*=mix(.35,1.,a); H=1.6*a+.7*vn(p*1.2)+.6*fb(p*.2);
  for(int i=0;i<3;i++){ vec2 q=g/(13.+float(i)*11.), id=floor(q); vec3 r=h3(id+float(i)*17.); float dd=length((fract(q)-.2-.6*r.xy)*vec2(1.,1.25))+.05*vn(p*.7); vec3 t=.5+.5*cos(6.283*(r.z+vec3(0.,.33,.67))); if(r.x*r.y<.12+.05*float(i)) col=mix(col,t*.62+.05,smoothstep(.05+.17*r.z,.03+.13*r.z,dd)*.75); }
  col*=mix(.38,1.,smoothstep(0.,uC*.7,y)); m=0.; }
 o0=vec4(clamp(col,0.,1.),1.); o1=vec4(H,m,p.y<uGround?1.:0.,ro); }`;
