/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last card of the evening: a clock with the right time, and a ribbon in the studio's colours that goes round it.
export const card = `vec3 ribbon(float i) {
  return i<1.?vec3(.93,.29,.06):i<2.?vec3(.97,.60,.16):i<3.?vec3(.93,.87,.72):i<4.?vec3(.16,.48,.46):vec3(.05,.24,.26);
}
vec3 pic(vec2 p,float t) {
  vec3 c=mix(vec3(.030,.045,.085),vec3(.050,.095,.130),uv.y);
  c*=.93+.07*step(.5,fract((p.x+p.y)*22.));
  vec2 m=vec2(0.,.36),q=p-m;
  // up and over the clock, then out to both sides
  float r=q.y>0.?length(q):1.30-length(vec2(abs(q.x)-1.30,q.y));
  if(q.y<0.&&abs(q.x)>1.30)r=1.30+q.y;
  float k=(r-.455)/.068,drawn=smoothstep(0.,1.,uAge*.7)*9.;
  float turn=q.y>0.?abs(atan(q.x,q.y)):PI*.5+min(-q.y,.8)+max(abs(q.x)-.9,0.);
  if(k>0.&&k<5.&&turn<drawn) {
    c=ribbon(k);
    c*=.94+.10*smoothstep(.0,.25,fract(k))-.08*smoothstep(.8,1.,fract(k));
  }
  float d=length(q);
  on(c,vec3(.035),d-.405);
  on(c,vec3(.96,.93,.85),d-.392);
  float a=mod(atan(q.x,q.y)+TAU/24.,TAU/12.)-TAU/24.;
  vec2 z=d*vec2(sin(a),cos(a));
  on(c,vec3(.05,.06,.08),bx(z-vec2(0.,.338),vec2(.010,.030),.004));
  vec2 hh=vec2(sin(uX.x),cos(uX.x)),mm=vec2(sin(uX.y),cos(uX.y)),ss=vec2(sin(uX.z),cos(uX.z));
  on(c,vec3(.05,.06,.08),sg(q,-hh*.04,hh*.20)-.019);
  on(c,vec3(.05,.06,.08),sg(q,-mm*.05,mm*.300)-.013);
  on(c,vec3(.93,.29,.06),sg(q,-ss*.08,ss*.335)-.0055);
  on(c,vec3(.93,.29,.06),star6(rot(-uX.z)*q,.062,.016));
  return c;
}`;
