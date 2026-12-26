/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the lamp falls on stone and paint. Every surface in the cave uses this: x runs along the wall, y up, z out of it.
export const LIGHT = `
uniform sampler2D skin,lean,big,stain;
uniform vec4 bigBox;uniform vec3 lamp;uniform vec3 fire;uniform vec3 eye;uniform vec3 far;uniform float per;
// glow: the fire on the ground, and how strong it is. hands: what is held up in front of it. day: daylight, and where it comes in
uniform vec4 glow,handsBox,day;uniform sampler2D hands;
vec4 bigAt(vec2 p){return texture(big,(p-bigBox.xy)/bigBox.zw);} // x how high in metres, yz lean, w how strong the hollows are
float highAt(vec2 p){vec4 b=textureLod(big,(p-bigBox.xy)/bigBox.zw,0.);return b.x+textureLod(skin,p/per,1.).x*.01*b.w;}
struct Stone{vec3 at;vec3 n;vec2 hollow;float deep;float grain;vec4 skin;float keep;float id;};
Stone stone(vec2 p){
  Stone s;vec4 b=bigAt(p),k=texture(skin,p/per),l=texture(lean,p/per);
  s.skin=k;s.keep=b.w;s.id=l.w;
  s.hollow=l.xy*.01/per*b.w;
  s.at=vec3(p,b.x+k.x*.01*b.w);
  s.n=normalize(vec3(-(b.yz+s.hollow),1.));
  s.deep=l.z*b.w;s.grain=k.y;
  return s;
}
// is something in the way of the flame? The flame has a width, so the edge of a shadow is soft
float shade(vec3 at,vec3 l,float d){
  vec2 dir=l.xy/max(length(l.xy),1e-4);float up=l.z/max(length(l.xy),1e-4),block=0.,t=.0028;
  for(int k=0;k<11;k++){
    if(t>d)break;
    float h=highAt(at.xy+dir*t)-(at.z+.0006+up*t);
    block=max(block,h/t);
    t*=1.46;
  }
  return 1.-smoothstep(0.,.16,block);
}
// sh: 0 where something is in the way of the lamp
vec3 litBy(Stone s,vec3 albedo,float wet,float sh){
  vec3 to=lamp-s.at;float d=length(to);vec3 l=to/d;
  float c=max(dot(s.n,l),0.);
  float fall=1./(d*d+.10);
  vec3 v=normalize(eye-s.at),h=normalize(l+v);
  float hollowDark=clamp(.72+s.deep*.42,.25,1.15);
  // light that comes back from the rest of the cave: warm, from everywhere, more from above
  vec3 back=fire*vec3(1.,.8,.62)*(.10/(d*d*.75+.4))*hollowDark*(.75+.25*s.n.y);
  vec3 c3=albedo*(fire*fall*c*sh+back+far*hollowDark*(.6+.4*s.n.y));
  if(glow.w>.003){
    vec3 a=glow.xyz-s.at;float e=length(a);a/=e;
    vec2 q=(s.at.xy+a.xy/max(a.z,.2)*s.at.z*.6-handsBox.xy)/handsBox.zw;
    float held=q.x<0.||q.x>1.||q.y<0.||q.y>1.?0.:texture(hands,q,1.6).a*smoothstep(.02,.3,q.y);
    c3+=albedo*vec3(1.,.47,.17)*glow.w*(max(dot(s.n,a),0.)*(1.-.94*held)/(e*e+.30)+.05*hollowDark/(e*e*.6+.5));
  }
  if(day.r>.001){
    float into=smoothstep(day.w-3.1,day.w+.5,s.at.x);
    c3+=albedo*day.rgb*into*(max(dot(s.n,vec3(.70,.36,.615)),0.)*1.15+.30*hollowDark);
  }
  float g=mix(26.,420.,wet),sp=pow(max(dot(s.n,h),0.),g)*(g+2.)*.04*mix(.12,1.,wet);
  float fr=.04+.96*pow(1.-max(dot(h,v),0.),5.);
  return c3+fire*fall*sh*sp*fr*step(0.,dot(s.n,l));
}
vec3 lit(Stone s,vec3 albedo,float wet){
  vec3 to=lamp-s.at;float d=length(to);
  return litBy(s,albedo,wet,shade(s.at,to/d,d));
}
`;
export const ROCK = `
// st: soot, lime, rust, wet
vec3 rock(Stone s,vec4 st){
  float a=s.skin.z,b=s.skin.w;
  vec3 c=mix(vec3(.62,.52,.385),vec3(.46,.345,.225),smoothstep(-.25,.3,a));
  c=mix(c,vec3(.80,.755,.67),smoothstep(.25,.75,st.y+b*.7)*.8);
  c=mix(c,vec3(.40,.235,.11),smoothstep(.2,.8,st.z+a*.5)*.6);
  c=mix(c,vec3(.20,.185,.17),smoothstep(.16,.4,-b-a*.4)*.5);
  c*=.76+.48*s.grain;
  // soot stays longest on what sticks out, and never closes quite
  float k=clamp(st.x*1.25-(.5-s.grain)*.25-max(-s.deep,0.)*.1,0.,1.);
  return mix(c,vec3(.034,.027,.023)*(.7+.6*s.grain),k*.95);
}
`;
