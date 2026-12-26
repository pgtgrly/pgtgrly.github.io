/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch for scenes that feel their way along each ray instead of using triangles.
// Paste `CREW` into a shader (it works in both versions of the shading language), then:
//
//   vec2 bot(vec3 p, vec4 pose)     how far, and what it is made of. Feet at y = 0, 1.2 to the top of the aerial, facing +z
//                                   pose: right arm, left arm (0 hangs, 2.6 is up), how far apart the legs are, shoulders forward
//   vec2 dog(vec3 p, float wag)     Fetch, sitting, 1.1 high, facing +z. wag -1 to 1
//   vec4 botSkin(float what, vec3 p, vec3 eyes)   colour in linear light, and how much it glows by itself
//   vec4 dogSkin(float what, vec3 p, vec3 eyes)   eyes: look sideways, look up, and 0 open to 1 shut
//
// What things are made of: 1 shell, 2 pale shell, 3 dark, 4 the head with its screen, 5 a lamp, 6 collar and ear.
export const CREW = `
float crewBox(vec3 p,vec3 b,float r){vec3 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}
float crewRod(vec3 p,vec3 a,vec3 b,float r){vec3 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r;}
float crewEgg(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
vec2 crewOr(vec2 a,float d,float what){return d<a.x?vec2(d,what):a;}
vec2 crewTurn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float crewAnd(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 bot(vec3 p,vec4 pose){float s=p.x<0.?-1.:1.;vec3 a=vec3(abs(p.x),p.yz);
 vec2 r=vec2(crewBox(p-vec3(0.,.31,0.),vec3(.205,.16,.16),.085),1.);
 r=crewOr(r,crewBox(p-vec3(0.,.74,.01),vec3(.36,.27,.26),.11),4.);r=crewOr(r,crewEgg(a-vec3(.385,.73,0.),vec3(.05,.105,.105)),3.);
 vec3 l=vec3(a.x,p.y,p.z-s*pose.z*.12*clamp((.2-p.y)/.2,0.,1.));
 r=crewOr(r,crewRod(l,vec3(.105,.07,0.),vec3(.105,.2,0.),.05),3.);r=crewOr(r,crewBox(l-vec3(.115,.045,.04),vec3(.09,.05,.13),.045),1.);
 vec3 f=a-vec3(.21,.42,0.);f.xy=crewTurn(f.xy,-.3-(s>0.?pose.x:pose.y));f.yz=crewTurn(f.yz,-pose.w);
 r=crewOr(r,crewRod(f,vec3(0.),vec3(0.,-.21,0.),.048),3.);r=crewOr(r,length(f-vec3(0.,-.25,.01))-.072,2.);
 r=crewOr(r,crewRod(p,vec3(-.12,.99,0.),vec3(-.17,1.12,0.),.016),3.);return crewOr(r,crewBox(p-vec3(-.175,1.155,0.),vec3(.048),.014),5.);}
vec2 dog(vec3 p,float wag){vec3 a=vec3(abs(p.x),p.yz);
 vec2 r=vec2(crewAnd(crewEgg(p-vec3(0.,.24,-.10),vec3(.17,.20,.20)),crewRod(p,vec3(0.,.28,-.02),vec3(0.,.50,.08),.115),.10),3.);
 r=crewOr(r,crewRod(a,vec3(.09,.44,.12),vec3(.10,.05,.20),.045),1.);r=crewOr(r,crewBox(a-vec3(.10,.035,.24),vec3(.055,.035,.085),.03),2.);r=crewOr(r,crewRod(a,vec3(.15,.05,-.16),vec3(.16,.05,.06),.05),1.);
 vec3 c=p-vec3(0.,.575,.09);r=crewOr(r,max(length(c.xz)-.135,abs(c.y)-.028)-.01,6.);
 r=crewOr(r,crewBox(p-vec3(0.,.80,.10),vec3(.20,.165,.18),.07),4.);r=crewOr(r,crewBox(p-vec3(0.,.725,.32),vec3(.085,.055,.10),.04),2.);r=crewOr(r,crewEgg(p-vec3(0.,.765,.42),vec3(.04,.03,.03)),3.);
 r=crewOr(r,crewBox(a-vec3(.215,.75,.03),vec3(.028,.13,.07),.025),6.);r=crewOr(r,crewRod(p,vec3(0.,.95,.08),vec3(0.,1.03,.08),.013),3.);r=crewOr(r,crewBox(p-vec3(0.,1.06,.08),vec3(.036),.01),5.);
 float w=wag*.12;r=crewOr(r,min(crewRod(p,vec3(0.,.14,-.26),vec3(w*.5,.30,-.42),.022),crewRod(p,vec3(w*.5,.30,-.42),vec3(w,.50,-.40),.02)),3.);return crewOr(r,length(p-vec3(w,.52,-.40))-.042,5.);}
// the face: a pale edge, a dark screen, two bars of light. z: half the size of the screen, how far apart the eyes are, how big
vec4 crewFace(vec2 p,vec3 z,vec3 eyes,vec3 shell,vec3 pale){vec2 g=abs(p)-z.xy+.05;float e=length(max(g,0.))+min(max(g.x,g.y),0.)-.05,screen=smoothstep(.006,-.006,e);
 vec3 c=mix(mix(shell,pale,smoothstep(.045,.035,e)),vec3(.006,.010,.018),screen);vec2 q=vec2(abs(p.x-eyes.x*.02),p.y-eyes.y*.02)-vec2(z.x*.43,0.);q.y/=max(1.-eyes.z,.12);
 vec2 h=abs(q)-vec2(.095,.4)*z.yy*vec2(1.4,1.);float lit=smoothstep(.012,-.004,length(max(h,0.))+min(max(h.x,h.y),0.))*screen;return vec4(mix(c,vec3(.41,1.,.53),lit),lit*z.z);}
vec4 botSkin(float w,vec3 p,vec3 eyes){vec3 shell=vec3(.86,.22,.035),pale=vec3(1.,.50,.14);
 if(w<1.5)return vec4(mix(shell,vec3(1.,.66,.24),smoothstep(.03,-.03,length((p.xy-vec2(0.,.31))/vec2(.125,.115))-1.)*step(0.,p.z)),0.);
 if(w<2.5)return vec4(pale,0.);if(w<3.5)return vec4(.36,.09,.02,0.);if(w<4.5)return p.z>.02?crewFace(p.xy-vec2(0.,.74),vec3(.275,.185,3.2),eyes,shell,pale):vec4(shell,0.);return w<5.5?vec4(.41,1.,.53,.9):vec4(shell,0.);}
vec4 dogSkin(float w,vec3 p,vec3 eyes){vec3 shell=vec3(.52,.54,.38),pale=vec3(.86,.80,.55);
 if(w<1.5)return vec4(shell,0.);if(w<2.5)return vec4(pale,0.);if(w<3.5)return vec4(.03,.13,.14,0.);if(w<4.5)return p.z>.11?crewFace(p.xy-vec2(0.,.81),vec3(.145,.09,3.2),eyes,shell,pale):vec4(shell,0.);return w<5.5?vec4(.41,1.,.53,.9):vec4(.80,.18,.02,0.);}
`;
