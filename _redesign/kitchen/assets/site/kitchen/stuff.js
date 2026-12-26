/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a kitchen is made of. Everything is measured in centimetres and looked at from right above: colour, roughness, metal, how much light goes through, and height.
export const NOISE = `
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float fb3(vec2 p){ return (vn(p)*4.+vn(mat2(1.6,1.2,-1.2,1.6)*p+7.3)*2.+vn(mat2(3.2,2.4,-2.4,3.2)*p+3.1))/7.; }
vec4 cell(vec2 p){ vec2 i=floor(p),f=fract(p),id=vec2(0.); float a=9.,b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),o=g+h2(i+g)-f; float d=dot(o,o); if(d<a){ b=a; a=d; id=i+g; } else if(d<b) b=d; } return vec4(sqrt(a),sqrt(b),id); }
float box(vec2 p,vec2 b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float seg(vec2 p,vec2 a,vec2 b){ vec2 e=b-a,q=p-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
float dome(float d,float r){ float x=clamp(-d/r,0.,1.); return r*sqrt(max(0.,x*(2.-x))); }
`;
export const KIT = `struct Stuff{ vec3 c; float r,m,s,h; };
void put(inout Stuff a,Stuff b,float k){ a.c=mix(a.c,b.c,k); a.r=mix(a.r,b.r,k); a.m=mix(a.m,b.m,k); a.s=mix(a.s,b.s,k); a.h=mix(a.h,b.h,k); }
Stuff wood(vec2 p){ // an oiled walnut worktop, boards running across
 float id=floor(p.y/9.4); vec2 r=h2(vec2(id,3.)); float jx=p.x/52.+r.x*3.,jd=floor(jx); vec2 q=p+vec2(h1(vec2(id,jd))*190.,h1(vec2(jd,id+9.))*77.);
 float knot=smoothstep(.70,.9,vn(q*vec2(.045,.16)+3.)); float warp=fb3(q*vec2(.035,.16))*3.2+knot*1.4; float ring=fract(q.y*.42+warp*1.8); ring=smoothstep(0.,.8,ring)*(1.-smoothstep(.86,1.,ring));
 float fibre=vn(q*vec2(.5,17.)),fine=vn(q*vec2(1.4,46.)),pore=smoothstep(.74,.92,vn(q*vec2(1.1,34.)+9.))*smoothstep(.35,.6,vn(q*vec2(.3,3.)));
 vec3 c=mix(vec3(.070,.031,.014),vec3(.215,.108,.050),ring*.62+fibre*.26+.10); c=mix(c,c*vec3(1.25,1.02,.84),r.y*.7); c*=.82+.32*fine; c*=1.-.5*pore; c*=.8+.4*fb3(q*.09);
 float gy=abs(fract(p.y/9.4)-.5)*9.4,gap=smoothstep(4.62,4.68,gy),ex=abs(fract(jx)-.5)*52.; gap=max(gap,smoothstep(25.93,25.97,ex)); c*=1.-.72*gap;
 return Stuff(c,.40+.16*fibre-.10*ring+.3*gap,0.,0.,-.008*pore-.0045*fine-.12*gap); }
Stuff iron(vec2 p){ float g=1.-cell(p*5.2).x,f=1.-cell(p*11.+3.).x,b=fb3(p*.22); return Stuff(vec3(.0110,.0098,.0090)*(.7+.7*b),.38+.16*b+.08*f,.0,0.,g*.024+f*.011); }
Stuff enamel(vec2 p){ return Stuff(vec3(.0125,.0125,.0140)*(.9+.2*vn(p*.4)),.13+.05*vn(p*.13),0.,0.,.010*vn(p*.9)); }
Stuff steel(vec2 p,float a){ vec2 q=rot(a)*p; float l=vn(q*vec2(.35,60.)),k=vn(q*vec2(.12,17.)); return Stuff(vec3(.56,.55,.53)*(.86+.16*l),.26+.10*k+.08*l,1.,0.,.0016*l+.0016*k); }
`;
export const LINEN = `Stuff linen(vec2 p,vec2 q,vec4 b){ // q from the middle of the cloth, b its half size
 vec2 w=q; w+=(vec2(vn(q*.5),vn(q*.5+9.))-.5)*.35; float ta=vn(vec2(floor(w.x/.105),3.)),tb=vn(vec2(floor(w.y/.105),7.)); vec2 f=abs(fract(w/.105)-.5)*2.; float over=mod(floor(w.x/.105)+floor(w.y/.105),2.); float th=over>.5?1.-f.x*f.x*(1.):1.-f.y*f.y; float tint=over>.5?ta:tb; float slub=smoothstep(.74,.95,vn(vec2(w.x*.55,floor(w.y/.105)*3.1)))*.5+smoothstep(.78,.96,vn(vec2(floor(w.x/.105)*2.3,w.y*.5)))*.4;
 vec3 c=vec3(.62,.525,.385)*(.84+.18*tint+.10*th+.10*slub); float st=max(smoothstep(.34,.30,abs(b.x-1.55-q.x)),smoothstep(.10,.07,abs(b.x-2.25-q.x))); c=mix(c,vec3(.045,.10,.20)*(.75+.4*th),st*.88);
 float fo=0.; { float a=dot(q,normalize(vec2(1.,.16)))+.9*vn(q*.13); fo+=.44*exp(-pow((a-b.x*.52)/.75,2.))-.12*exp(-pow((a-b.x*.52-1.1)/.6,2.)); a=dot(q,normalize(vec2(-.24,1.)))+1.2*vn(q*.1+4.); fo+=.42*exp(-pow((a-b.y*.62)/.85,2.)); fo+=.27*exp(-pow((a+b.y*.70)/.8,2.)); fo+=.40*(fb3(q*.24)-.5); }
 return Stuff(c,.86,0.,.25,.16+max(0.,fo)+.028*th+.03*slub); }
`;
export const BERRY = `vec4 berry(vec2 q,float R,float id,inout vec3 c,inout float ro,inout float ss){ float l=length(q); if(l>R) return vec4(-1.); float z=sqrt(R*R-l*l); if(h1(vec2(id,2.))<.56){ vec2 d=q/R; float a=atan(d.y,d.x)+id,ph=asin(clamp(l/R,0.,1.)); vec2 g=vec2(a*(1.6+2.2*sin(ph)),ph*3.3); vec4 k=cell(g+id*3.); z=R*cos(ph)*.92+.17*sqrt(max(0.,1.-k.x*k.x*2.2)); c=mix(vec3(.42,.008,.020),vec3(.80,.050,.060),h1(k.zw+id)*.6)*(.42+.58*smoothstep(.75,.2,k.x)); if(l<R*.26) { z-=.35*(1.-l/(R*.26)); c*=.45; } ro=.20; ss=.9; }
 else { float a=atan(q.y,q.x); float cr=smoothstep(.10,.0,abs(l/R-.30-.05*cos(a*5.+id))); c=mix(vec3(.030,.040,.105),vec3(.115,.150,.270),smoothstep(.3,.8,fb3(q*2.4+id*9.))); c=mix(c,vec3(.018,.016,.035),cr); if(l<R*.28) { z-=.12; c*=.55; } ro=.46; ss=.2; } return vec4(z,0.,0.,1.); }
`;
// lays one part of the kitchen on the table: main() gets a place in centimetres and passes on three pictures
export const BAKE = (
  body,
  u = '',
) => `${NOISE}${KIT} in vec2 vU; layout(location=0) out vec4 oC; layout(location=1) out vec4 oM; layout(location=2) out float oH; uniform vec4 uBox; uniform vec2 uSize; float gCov=1.; ${u}
${body}
void main(){ vec2 p=uBox.xy+vU*uBox.zw; Stuff s=build(p); oC=vec4(sqrt(clamp(s.c,0.,1.)),1.)*gCov; oM=vec4(s.r,s.m,s.s,1.)*gCov; oH=s.h; }`;
export const SLOPE = `out vec4 o; uniform sampler2D uH; uniform float uE; void main(){ ivec2 i=ivec2(gl_FragCoord.xy),m=textureSize(uH,0)-1; float a=texelFetch(uH,min(i+ivec2(1,0),m),0).r,b=texelFetch(uH,max(i-ivec2(1,0),ivec2(0)),0).r,c=texelFetch(uH,min(i+ivec2(0,1),m),0).r,d=texelFetch(uH,max(i-ivec2(0,1),ivec2(0)),0).r; vec2 g=vec2(a-b,c-d)*uE; o=vec4(g*min(1.,7./max(length(g),.001)),texelFetch(uH,i,0).r,1.); }`;
// a finished part, or anything else drawn as a square of centimetres, goes onto the view
export const QUAD_V = `uniform vec4 uRect; uniform vec4 uView; out vec2 vU,vP; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); vU=c; vP=uRect.xy+c*uRect.zw; gl_Position=vec4((vP-uView.xy)/uView.zw*2.-1.,0.,1.); }`;
export const COPY = `in vec2 vU,vP; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; layout(location=2) out vec4 oM; uniform sampler2D uC,uM,uG; void main(){ oC=texture(uC,vU); oG=texture(uG,vU)*oC.a; oM=texture(uM,vU); }`;
// the first part: a black enamel hob, an iron rest, an iron pan
export const HOB = BAKE(`uniform vec4 uPan; uniform vec4 uKnob; uniform float uEdge; uniform vec4 uBowl;
// a tin bowl with a blue lip, full of raspberries and blueberries
${BERRY}void bowl(vec2 p,inout Stuff s){ vec2 q=p-uBowl.xy; float R=uBowl.z,r=length(q); if(r>R+.1) return; float t=clamp(r/(R-.25),0.,1.); Stuff b=Stuff(vec3(.74,.73,.69),.16,0.,.15,s.h+.3+3.2*pow(t,3.)+.0); if(r>R-.34){ b.c=vec3(.018,.040,.105); b.h=s.h+3.5+.16*sqrt(max(0.,1.-pow((r-R+.17)/.17,2.))); } float base=s.h+1.2; vec3 c; float ro,ss; if(r<R-.3) for(int k=0;k<2;k++) for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ float sc=1.58; vec2 u=rot(.6+float(k))*q/sc+float(k)*.5,i=floor(u)+vec2(x,y); vec2 o=(i+.5+(h2(i+float(k)*9.)-.5)*.5-float(k)*.5)*sc*rot(.6+float(k)); if(length(o)>R-1.15+float(1-k)*.25) continue; float id=h1(i+float(k)*17.)*60.; vec4 z=berry(q-o,.93+.22*h1(i+5.),id,c,ro,ss); float hh=base+float(k)*.95+z.x-.03*dot(o,o); if(z.w>0.&&hh>b.h){ b=Stuff(c,ro,0.,ss,hh); } } put(s,b,smoothstep(R,R-.05,r)); }
Stuff build(vec2 p){ Stuff s=enamel(p); s.h-=5.; vec2 q=p-uPan.xy; float r=length(q),a=atan(q.y,q.x);
 // crumbs, a little flour and old drips
 vec4 c=cell(p*.8); float fl=smoothstep(.09*h1(c.zw+4.),.0,c.x)*step(.80,h1(c.zw)); s.c=mix(s.c,vec3(.5,.45,.36),fl*.55); s.r=mix(s.r,.8,fl);
 float dr=smoothstep(.70,.74,fb(p*.32+11.))*.6; s.r=mix(s.r,.34,dr);
 // the well round the burner
 float well=smoothstep(19.6,18.6,r)-smoothstep(18.6,17.6,r); s.h+=well*.10;
 // the rest: a square frame and eight fingers
 float d=1e3; vec2 f=abs(q); d=min(d,abs(max(f.x,f.y)-15.9+.0)-.55); float sg=floor(a/.7853982+.5)*.7853982; vec2 e=rot(-sg)*q; d=min(d,max(abs(e.y)-.5,max(7.-e.x,e.x-16.2))); { Stuff b=iron(p+40.); b.c*=.9; b.r=.5; b.h=-5.+max(0.,2.7)+dome(d,.6)*1.6; put(s,b,smoothstep(.02,-.02,d)); }
 if(uBowl.z>0.) bowl(p,s);
 // the steel lip where the hob ends and the worktop begins
 { float y=uEdge-p.y; Stuff b=steel(p,0.); b.c*=.34; b.r+=.10; b.h+=-5.+dome(abs(y-.7)-.75,.5)*1.1+4.2*smoothstep(1.4,.0,y); put(s,b,smoothstep(.02,-.02,abs(y-.7)-.72)); if(y<0.) { s=wood(p); } }
 // the pan: floor, wall, rim with two lips to pour from, a long handle and a short one
 { float ra=a-uPan.z; ra=mod(ra+3.1415927,6.2831853)-3.1415927; float lip=exp(-pow((abs(ra)-1.5707963)/.17,2.)),R=14.5+.62*lip; Stuff b=iron(p); float t=clamp((r-11.7)/(R-.62-11.7),0.,1.); float wall=4.7*pow(t,2.3)*(1.-.10*lip); float top=4.7*(1.-.10*lip); float h=r<R-.62?wall:top+.10*sqrt(max(0.,1.-pow((r-R+.31)/.31,2.)))-.02; b.h+=h; b.h+=.0045*sin(r*31.)*smoothstep(12.,9.,r)*(.4+.6*vn(p*.3)); b.r-=.10*smoothstep(11.,4.,r); b.c*=1.+.5*smoothstep(R-.8,R-.2,r)*vn(p*2.); float k=smoothstep(R+.03,R-.03,r);
  vec2 w=rot(-uPan.z)*q; float x=(w.x-14.)/14.,hw=mix(2.6,1.28,smoothstep(-.02,.26,x))+.62*smoothstep(.45,.95,x); float dh=max(abs(w.y)-hw,max(13.2-w.x,0.)); float end=length(vec2(max(0.,w.x-26.6),w.y))-1.9; dh=w.x>26.6?end:dh; float hole=length((w-vec2(26.,0.))*vec2(.62,1.))-.82; dh=max(dh,-hole); float hy=clamp(abs(w.y)/hw,0.,1.); Stuff c2=iron(p+9.); c2.h=mix(3.9,5.2,smoothstep(0.,1.,x))-.55*(1.-hy*hy)*smoothstep(.02,.14,x)+c2.h; c2.h-=.55*(1.-clamp(-dh/.32,0.,1.))*(1.-clamp(-dh/.32,0.,1.)); float k2=smoothstep(.03,-.03,dh)*step(13.6,w.x);
  float sh=max(abs(w.y)-2.7+.35*(w.x+16.5)*(w.x+16.5)*.3,max(-w.x-16.6,w.x+13.4)); Stuff c3=iron(p+3.); c3.h+=3.9-.3*pow(1.-clamp(-sh/.3,0.,1.),2.); put(s,c3,smoothstep(.03,-.03,sh)); put(s,c2,k2); if(r<R-.3) k2=0.; if(k2<.5||h>s.h) put(s,b,k); gCov=max(gCov*step(p.y,uSize.y),max(k,max(k2,smoothstep(.03,-.03,sh)))); }
 // the knob, on the front strip
 if(uKnob.w>0.){ vec2 u=p-uKnob.xy; float l=length(u); Stuff b=steel(p,0.); b.h=-4.9; b.r=.3; float d2=l-2.55; put(s,b,smoothstep(.03,-.03,d2)); }
 return s; }`);
