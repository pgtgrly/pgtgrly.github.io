/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { matcha } from './matcha.js';
// Hard porcelain, the dull sandy edge of the clay and a thin ribbon of burnished metal.
// The long white rectangles are the reflected panes of the workshop window.
export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 st;
layout(location=3) in vec2 fissure;
uniform mat4 model;
uniform vec4 light;
uniform vec4 frame;
out vec3 P;
out vec3 N;
out vec3 local;
out vec2 UV;
out vec2 joint;
void main() {
  vec3 p=position,n=normal;
  if(fissure.y<-.5) {
    float v=st.y;
    float phase=3.1*light.w-v*4.;
    float a=.534*v*sin(phase);
    float da=.534*(sin(phase)-4.*v*cos(phase));
    float x=p.x;
    p.x=x*cos(a)+.057*v*v;
    p.z=x*sin(a)+.096*v*sin(phase);
    float bend=.096*(sin(phase)-4.*v*cos(phase));
    n=vec3(-sin(a), (x*da+cos(a)*bend-.114*v*sin(a))/.943,cos(a));
  }
  P=(model*vec4(p,1.)).xyz;
  mat3 basis=mat3(model);
  N=normalize(basis*(n/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
  local=position;
  UV=st;
  joint=fissure;
  float w=1.0-P.z/5.4;
  gl_Position=vec4(frame.xy*w+P.xy*frame.zw,-P.z*.321*w,w);
}`;

export const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D sheet;
uniform vec4 pigment;
uniform vec4 light;
uniform vec4 repair;
uniform vec3 control;
uniform vec4 forms[4];
uniform int nearby;
in vec3 P;
in vec3 N;
in vec3 local;
in vec2 UV;
in vec2 joint;
out vec4 ink;

float speck(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float fleck(vec2 p) {
  vec2 i=floor(p),d=fract(p);
  d=d*d*(3.-2.*d);
  return mix(mix(speck(i),speck(i+vec2(1,0)),d.x),mix(speck(i+vec2(0,1)),speck(i+vec2(1)),d.x),d.y);
}
float pane(vec3 r) {
  vec2 xy=r.xy+vec2(.47,-.51);
  xy=mat2(.91,-.415,.415,.91)*xy;
  float a=1.-smoothstep(.114,.145,abs(xy.y));
  float q=1.-smoothstep(.32,.355,abs(xy.x));
  float bars=.41+.59*smoothstep(.006,.018,abs(mod(xy.x+.07,.14)-.07));
  return a*q*bars*smoothstep(.13,.44,r.z);
}
float lobe(vec3 r,vec3 eye,float power) {
  return pow(max(0.,dot(r,normalize(eye))),power);
}
vec3 lacquer(vec3 n,vec3 r,float f,float grain) {
  float from=dot(n,normalize(light.xyz));
  float room=.5+.25*r.y-.17*r.x;
  float band=sin(r.x*7.-r.y*3.9+1.7)*.5+.5;
  float sun=lobe(r,vec3(-.41,.54,.72),11.);
  float wall=lobe(r,vec3(.82,-.21,.43),13.);
  float edge=lobe(r,vec3(.54,.79,-.3),21.);
  float glow=.17+.43*room+.14*from+.24*band+.115*sin(9.*r.y+2.4*r.x)+.22*f;
  glow+=sun*.8+wall*.59+edge*.81+grain*.12;
  return mix(vec3(.32,.135,.032),vec3(1.,.735,.294),smoothstep(.0,.76,glow))+
         vec3(.14,.255,.48)*smoothstep(.62,1.12,glow)+vec3(1.,.86,.55)*pane(r)*.31;
}
${matcha}
void main() {
  // Fine columns of steam. Their roots stay fixed while the air carries the tips.
  if(pigment.w < -2.5) {
    float y=UV.y;
    float t=light.w*1.811;
    float w=UV.x+.099*sin(4.*y-t)+.043*cos(10.*y-1.33*t);
    float plume=0.;
    for(int j=0;j<3;j++){
      float i=float(j);
      float v=w-.31-.217*i-.089*sin(7.*y-t+i);
      plume+=exp(-v*v*133.)*(.75+.25*cos(i*7.-10.*y+t));
    }
    float air=fleck(vec2(w*14.,y*4.-t));
    float a=.214*plume*smoothstep(.01,.217,y)*(1.-smoothstep(.31,.968,y))*(.14+air);
    ink=vec4(vec3(.98,.853,.639)*a,a);
    return;
  }
  // A translucent pool of occlusion on the lacquer table.
  if (pigment.w < -1.) {
    float d=length(UV*2.-1.);
    float a=(1.-smoothstep(control.z,1.,d))*control.y;
    ink=vec4(pigment.xyz*a,a);
    return;
  }
  if(control.z < -.5){
    ink=vec4(liquid(),1.);
    return;
  }
  vec3 painted=texture(sheet,UV).rgb;
  vec3 base=mix(pigment.rgb,painted,control.x);
  // The blossoms let light through even when the petal faces away.
  if(pigment.w < -.7) {
    vec3 n=normalize(N);
    float diff=dot(n,normalize(light.xyz));
    float through=abs(n.z);
    float shine=smoothstep(.54,.996,diff);
    vec3 silk=base*(.712+.269*abs(diff)+.103*through)+vec3(.071,.053,.031)*shine;
    ink=vec4(silk,1.);
    return;
  }
  float t=light.w;
  float grain=speck(floor(UV*1436.+.5))-.5;
  float earth=smoothstep(.53,.84,joint.y);
  float gold=mix(clamp(pigment.w,0.,1.),smoothstep(.15,.39,painted.r-painted.b)*smoothstep(.43,.72,painted.g),control.x);
  if(pigment.w<-.5)gold=0.;
  float w=max(.00038,fwidth(joint.x))*.68;
  float gap=joint.x-(.0059+.0019*grain);
  float seam=(1.-smoothstep(-w,w,gap))*control.y;
  float border=(1.-smoothstep(-w,.006+w,gap))*control.y;
  // At the leading edge the fresh lacquer is red. A narrow band of gold follows it.
  float sweep=length(local.xy-repair.xy);
  float head=repair.z-sweep;
  float foil=smoothstep(-.035,.052,head);
  float shine=1.-smoothstep(.0,.11,abs(head));
  float pressure=clamp((.006-gap)*97.,0.,1.)*seam;
  vec3 n=normalize(N), V=normalize(vec3(0,0,5.4)-P);
  // Glassy glaze ripples over brush strokes. The flecks are attached to each piece.
  float fine=1.-smoothstep(.0025,.009,max(fwidth(UV.x),fwidth(UV.y)));
  float swell=(fleck(UV*147.)-.5)*fine;
  vec2 orange=vec2(swell,grain*.62);
  vec3 warp=vec3(orange,0.)*(.027+gold*.081+.31*earth);
  n=normalize(n+warp);
  vec2 tangent=vec2(dFdx(joint.x),dFdy(joint.x));
  n=normalize(n+vec3(tangent/max(.000045,length(tangent)),0.)*pressure*.38);
  float face=clamp(dot(V,n),0.,1.);
  float f=(1.-face)*(1.-face);
  vec3 r=reflect(-V,n);
  float lum=dot(n,normalize(light.xyz));
  float cool=clamp(dot(n,normalize(vec3(.7,.15,.38))),0.,1.);
  float fall=.72+.28*smoothstep(-1.2,.75,P.y-.35*P.x);
  float diff=(.54+.54*max(0.,lum)+.10*cool)*fall;
  float raw=earth*(1.-seam*.95);
  base=mix(base,vec3(.68,.49,.365)+grain*.28,raw);
  float clear=1.-raw;
  vec3 rgb=base*vec3(1.03,1.,.975)*diff;
  // Warm reflections on the left rim and blue in the shadow of the foot.
  rgb+=vec3(.96,.744,.515)*max(0.,-n.x)*.078+vec3(.09,.119,.16)*f;
  rgb+=vec3(.93,.898,.85)*(pane(r)*.39+lobe(r,vec3(-.46,.60,.65),14.)*.125)*clear;
  rgb+=vec3(.49,.78,1.)*lobe(r,vec3(.704,.209,.687),34.)*clear*.26;
  rgb+=vec3(1.,.69,.28)*lobe(r,vec3(.54,.79,-.3),23.)*(f+.08)*.9;
  rgb+=vec3(1.,.91,.76)*lobe(r,vec3(-.86,-.2,.45),120.)*.45*clear;
  rgb*=1.+(swell*.067+grain*.035)*fine;
  vec3 leaf=lacquer(n,r,f,grain)+(0.08*sin(4.*P.x+t*.75))*gold;
  // Mending lacquer stands a little proud of the glaze.
  rgb=mix(rgb,leaf,gold*(1.-earth));
  rgb=mix(rgb,vec3(.207,.061,.021),border*.86);
  leaf+=vec3(.33,.277,.18)*(.65+.35*sin(19.*P.x+5.*P.y+t*.82));
  rgb=mix(rgb,leaf,seam*foil);
  rgb+=vec3(.91,.58,.23)*shine*(border*.7+seam*.52)*repair.w;
  // Soft directional shadows from the nearby rounded pieces. A sphere
  // behind the surface never darkens its own glaze. No extra render passes.
  if(nearby>0) {
    vec3 L=normalize(light.xyz);
    float shade=0.;
    for(int i=0;i<4;++i){
      vec3 to=forms[i].xyz-P;
      float rr=forms[i].w*forms[i].w;
      float dist=max(.00001,dot(to,to));
      float hemi=clamp(dot(n,to)*inversesqrt(dist)+.32,0.,1.);
      float q=max(0.,dot(to,L));
      float cone=1.-smoothstep(.24,1.75,(dist-q*q)/(rr+dist*.086));
      shade+=hemi*(.43*rr/(rr+dist)+.34*cone*q*inversesqrt(dist));
    }
    rgb*=1.-vec3(.84,.92,1.)*min(.62,shade);
  }
  ink=vec4(rgb,1.);
}`;
