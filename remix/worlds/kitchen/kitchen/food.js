/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const TOMATO=1,
CARROT=2,
ONION=3,
CUCUMBER=4,
LOAF=0;
export const INSIDE=`
struct Bite{ vec3 c; float r,s,h; };
Bite inside(float kind,vec2 q,float x){ float r=length(q),a=atan(q.y,q.x); Bite b=Bite(vec3(0.),.3,.8,0.);
 if(kind<.5){ // bread: a thin crust, an open crumb
  float cr=smoothstep(.87,.965,r+.03*vn(vec2(a*5.,x))); vec2 p=q*3.1+vec2(x*.7,x*.31); vec4 k=cell(p*.95+vn(p*1.3)*.5),k2=cell(p*2.6+9.),k3=cell(p*6.+3.); float R=.12+.40*h1(k.zw+floor(x))*h1(k.zw+3.); float ho=smoothstep(R+.05,R-.05,k.x)*step(r,.88); float h2=smoothstep(.30*h1(k2.zw)+.05,.30*h1(k2.zw)-.03,k2.x)*step(r,.90); float h3=smoothstep(.26,.10,k3.x)*.6; b.c=mix(vec3(.86,.72,.48),vec3(.80,.62,.37),.5*vn(p*4.)); b.c=mix(b.c,vec3(.60,.42,.21),max(ho*.8,max(h2*.6,h3*.35))); b.c=mix(b.c,vec3(.42,.17,.042),cr); b.h=-.20*ho-.08*h2-.035*h3+.03*vn(p*9.); b.r=mix(.8,.35,ho*.5); b.s=.7*(1.-cr); return b; }
 if(kind<1.5){ // tomato: skin, wall, rooms full of jelly and pips
  float n=5.+step(.5,h1(vec2(floor(x*.3),4.))); float t=a/6.2831853*n+.10*sin(x*.9)+.12*sin(a*2.+x); float f=abs(fract(t)-.5)*2.; float wall=.76+.04*sin(a*n*1.); float sep=.30/(r*2.4+.25)*.55; float room=smoothstep(sep,sep+.07,1.-f)*smoothstep(.17,.25,r)*smoothstep(wall+.02,wall-.05,r); vec3 meat=mix(vec3(.80,.13,.055),vec3(.86,.26,.14),smoothstep(.35,.0,r)); meat*=.9+.2*vn(vec2(a*26.,r*3.)); meat=mix(meat,vec3(.90,.42,.26),.35*smoothstep(.16,.02,abs(r-.12)+.0)); b.c=mix(meat,vec3(.50,.030,.010),room); b.r=mix(.16,.05,room); b.h=-.13*room; b.s=1.;
  vec4 k=cell(q*7.+vec2(x*.4,0.)); vec2 d=rot(-a)*(q*7.+vec2(x*.4,0.)-k.zw-h2(k.zw)); float sd=length(d*vec2(.70,1.25)); float pip=smoothstep(.40,.33,sd)*room*step(.42,h1(k.zw+7.))*smoothstep(wall,wall-.12,r); b.c=mix(b.c,vec3(.84,.60,.24),pip); b.c=mix(b.c,vec3(.70,.30,.10),smoothstep(.55,.40,sd)*(1.-pip)*room*.5*step(.42,h1(k.zw+7.))); b.h+=.09*pip; b.c=mix(b.c,vec3(.50,.012,.006),smoothstep(.955,.975,r)); return b; }
 if(kind<2.5){ // carrot: a pale star in the middle
  float w=.46+.035*sin(a*5.+x)+.05*vn(vec2(a*3.,x)); float rays=vn(vec2(a*24.,r*2.)); b.c=mix(vec3(.82,.18,.008),vec3(.90,.26,.018),rays*.6); b.c=mix(b.c,vec3(.94,.36,.035),smoothstep(w+.02,w-.05,r)*(.6+.4*rays)); b.c=mix(b.c,vec3(.97,.50,.10),smoothstep(.055,.0,abs(r-w))*.75); b.c=mix(b.c,vec3(.97,.48,.09),smoothstep(.12,.0,r)*.6); b.c=mix(b.c,vec3(.62,.13,.006),smoothstep(.93,.98,r)); b.r=.24; b.s=.9; b.h=.012*rays; return b; }
 if(kind<3.5){ // red onion: rings inside rings, often two hearts
  vec2 c1=vec2(.13,.03),c2=vec2(-.16,-.05); float in_=min(length(q-c1),length(q-c2)); float ro=mix(in_*1.15,r,smoothstep(.16,.46,r)); ro+=.018*sin(a*3.+x)+.03*(vn(vec2(a*1.6,r*4.+x))-.5); float k=pow(clamp(ro,0.,1.),.92)*8.4,i=floor(k),f=k-i; float line=smoothstep(.80,.96,f)+smoothstep(.10,.0,f)*.7; vec3 flesh=mix(vec3(.88,.80,.80),vec3(.80,.60,.68),h1(vec2(i,2.))*.35+.35*smoothstep(.4,1.,r)*smoothstep(.2,1.,f)); flesh*=.93+.09*vn(vec2(a*40.,k)); b.c=mix(flesh,vec3(.36,.022,.125),clamp(line,0.,1.)*mix(.35,.9,smoothstep(.2,.8,r))); b.r=.13; b.s=1.; b.h=.10*sqrt(max(0.,1.-pow(f*2.-1.,2.)))-.05; b.c=mix(b.c,vec3(.30,.012,.09),smoothstep(.955,.98,r)); return b; }
 // cucumber: three rooms of pale seeds
 float t=a/6.2831853*3.+.03*x; float f=abs(fract(t)-.5)*2.; float core=smoothstep(.60,.50,r+.05*cos(t*6.2831853)); b.c=mix(vec3(.72,.80,.50),vec3(.45,.62,.22),smoothstep(.55,.95,r)); b.c=mix(b.c,vec3(.55,.68,.31),core*.75); b.c=mix(b.c,vec3(.80,.86,.62),smoothstep(.10,.02,(1.-f)*r)*core*.8); vec2 g=vec2(fract(t)*7.,r*7.2); vec4 k=cell(g+vec2(floor(t)*9.,floor(x*2.)*5.)); vec2 d=g+vec2(floor(t)*9.,floor(x*2.)*5.)-k.zw-h2(k.zw); float sd=length(d*vec2(1.5,.62)); float pip=smoothstep(.42,.32,sd)*smoothstep(.62,.52,r)*smoothstep(.16,.24,r); b.c=mix(b.c,vec3(.86,.88,.66),pip*.9); b.c=mix(b.c,vec3(.36,.52,.14),smoothstep(.60,.42,sd)*(1.-pip)*smoothstep(.62,.52,r)*smoothstep(.16,.24,r)*.45); b.r=mix(.12,.20,pip); b.s=1.; b.h=.03*pip-.02*core; b.c=mix(b.c,vec3(.035,.13,.018),smoothstep(.945,.97,r)); return b; }`;
