/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that come and go over the food: the jug, the butter.
import { NOISE, KIT } from './stuff.js';
export const OUT = (
  body,
  u = '',
) => `${NOISE}${KIT} in vec2 vU,vP; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; layout(location=2) out vec4 oM; uniform vec4 uAt; uniform float uT; ${u}
${body}
void main(){ vec2 p=vP-uAt.xy; float k=0.; Stuff s=build(p,k); if(k<.004) discard; float e=.03,d; vec2 g=vec2(build(p+vec2(e,0.),d).h-build(p-vec2(e,0.),d).h,build(p+vec2(0.,e),d).h-build(p-vec2(0.,e),d).h)/(2.*e); g*=min(1.,5./max(.001,length(g))); oC=vec4(sqrt(clamp(s.c,0.,1.)),1.)*k; oG=vec4(g,s.h,1.)*k; oM=vec4(s.r,s.m,s.s,1.)*k; }`;
// uAt: where the batter lands, how high the jug is held, how much is running
export const JUG =
  OUT(`Stuff build(vec2 p,out float k){ Stuff s=Stuff(vec3(.80,.79,.75),.13,0.,.1,0.); float lift=uAt.z; vec2 c=vec2(6.6,-3.9),ax=normalize(c); vec2 q=p-c; float R=4.5; vec2 w=vec2(dot(p,ax),dot(p,vec2(-ax.y,ax.x))); // w.x runs from the lip to the back
 float r=length(q); float lip=max(abs(w.y)-mix(.30,2.3,smoothstep(1.1,4.4,w.x)),1.15-w.x); lip=max(lip,w.x-5.); float body=r-R; float d=min(body,lip); float ha=max(abs(abs(w.y*0.+length(vec2((w.x-12.6)*.8,w.y))-1.9)-.0)-.36,11.4-w.x); d=min(d,ha);
 k=smoothstep(.03,-.03,d); float in_=d+.34; bool rim=in_>0.&&ha>0.; float hh=lift+.12*(w.x-1.); s.h=hh+(rim?.14*sqrt(max(0.,1.-pow((in_-.17)/.17,2.))):0.); if(rim) s.c=vec3(.016,.036,.095); if(ha<=0.&&body>0.) { s.h=hh-1.2+dome(ha,.36); }
 if(in_<0.&&ha>0.){ float level=lift-.75; float wall=hh-3.4*smoothstep(0.,-.9,in_); bool bat=level>wall||w.x<4.; s.h=bat?level+.04*vn(p*1.1+uT):wall; if(bat){ s.c=vec3(.88,.70,.40); s.r=.13; s.s=.7; } }
 // the stream, thick, folding a little where it lands
 float run=uAt.w; if(run>.01){ float L=1.75; float x=clamp(w.x/L,0.,1.); float wd=(.30+.05*sin(uT*31.+w.x*9.))*run+.12*smoothstep(.35,0.,x); float ds=max(abs(w.y-.07*sin(uT*17.+w.x*4.)*(1.-x))-wd,max(-w.x-.25,w.x-L)); float ks=smoothstep(.03,-.03,ds); if(ks>k&&d>0.){ k=ks; s=Stuff(vec3(.88,.70,.40),.12,0.,.7,.45+(lift-1.0)*pow(x,1.5)+dome(ds,wd+.01)*.9); } }
 return s; }`);
// the gas tap: a black knob with a white line, uAt.w is how far it is turned
export const KNOB = OUT(
  `Stuff build(vec2 p,out float k){ float r=length(p); k=smoothstep(2.32,2.28,r); Stuff s=steel(p,0.); s.r=.2; s.h=-4.95+.16*sqrt(max(0.,1.-pow(max(0.,r-2.1)/.2,2.))); float a=atan(p.y,p.x); if(r<1.86-.035*cos(a*24.)){ s=Stuff(vec3(.016,.015,.015),.30,0.,0.,-4.8+1.5*pow(clamp((1.86-r)/.30,0.,1.),.45)); vec2 q=rot(uAt.w)*p; float d=box(q,vec2(.40,1.72),.32); if(d<0.) s.h+=.62*sqrt(clamp(-d/.2,0.,1.)); float l=max(abs(q.x)-.065,max(q.y+.55,-q.y-1.5)); if(l<0.) s.c=vec3(.80,.78,.72); } return s; }`,
);
// uAt: middle, how much is left 0..1, turn
export const PAT = OUT(
  `uniform float uUp; Stuff build(vec2 p,out float k){ float m=uAt.z; vec2 q=rot(uAt.w)*p; float n=(vn(p*3.+uAt.xy)-.5)*.30*(1.-m); float b=box(q,vec2(1.02,.92)*mix(.55,1.,m),mix(.55,.14,m))+n; k=smoothstep(.02,-.03,b); float ribs=.014*sin(q.x*11.)*m; Stuff s=Stuff(mix(vec3(.93,.68,.22),vec3(.92,.76,.36),m),mix(.07,.24,m),0.,.95,uUp+(.10+.62*m)*sqrt(clamp(1.-pow(1.-clamp(-b/mix(.7,.22,m),0.,1.),2.),0.,1.))+ribs); return s; }`,
);
