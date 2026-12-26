/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Nothing on. Or so it seems: the shape can only be seen because it moves.
export const snow = `float thing(vec2 p,float t) {
  float x=uX.x;
  float st=t*3.;
  vec2 b=vec2(x,-.06+abs(sin(st))*.05);
  vec2 q=p-b;
  float d=length(q)-.42;
  vec2 k=rot(-.42)*q;
  d=min(d,bx(k-vec2(0.,.44),vec2(.14,.09),.02));
  for(int i=0;i<2;i++) {
    float a=st+float(i)*PI;
    vec2 f=vec2((i==0?-.14:.14)+.16*cos(a),-.56+.10*max(0.,sin(a)));
    d=min(d,sg(q,vec2(i==0?-.14:.14,-.3),f)-.045);
    d=min(d,el(q-f-vec2(.05,0.),vec2(.13,.06)));
  }
  vec2 s=rot(t*1.5)*(q-vec2(.62,.62));
  d=min(d,sg(q,vec2(.2,.48),vec2(.45,.72))-.03);
  d=min(d,sg(q,vec2(.45,.72),vec2(.62,.62))-.03);
  return min(d,star6(s,.16,.045));
}
vec3 pic(vec2 p,float t) {
  vec2 g=floor(uv*vec2(200.,150.));
  float d=thing(p,t),in_=smoothstep(.015,-.015,d);
  float fr=floor(t*24.);
  float n=h2(g+fr*vec2(7.13,3.77)),m=h2(g*1.+vec2(floor(t*22.),0.)*-1.+91.);
  float hand=uM.z>0.?smoothstep(.55,.15,length(p-uM.xy)):0.;
  float still_=mix(.80,1.,hand);
  float v=mix(n,m,in_*still_);
  v=v*v*.95;
  vec3 c=vec3(v)*vec3(.93,.98,1.08);
  c+=.06*sin(uv.y*9.+t*2.)+.03;
  // your hand holds the aerial still
  if(hand>0.) {
    vec3 k=mix(vec3(.55,.62,.72)*(.5+.5*uv.y),vec3(.06),in_);
    vec2 q=p-vec2(uX.x,-.06+abs(sin(t*3.))*.05);
    for(int i=0;i<2;i++)k=mix(k,vec3(.95),ed(el(q-vec2(i==0?-.08:.10,.05),vec2(.05,.085))));
    for(int i=0;i<2;i++)k=mix(k,vec3(.02),ed(length(q-vec2(i==0?-.065:.115,.045))-.028));
    c=mix(c,k+(n-.5)*.35,hand*.85);
  }
  return c*.86;
}`;
