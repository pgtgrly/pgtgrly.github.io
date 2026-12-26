/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens to the picture after it has been painted: the glow round bright things, the grading, and sparks that fly in front of it.
export const DOWN = `#version 300 es
precision highp float;
uniform sampler2D uT;
uniform vec2 uR;
uniform float uK;
out vec4 o;
void main(){
  vec2 u=gl_FragCoord.xy/uR, t=.9/vec2(textureSize(uT,0));
  vec3 c=texture(uT,u-t).rgb+texture(uT,u+vec2(t.x,-t.y)).rgb+texture(uT,u+vec2(-t.x,t.y)).rgb+texture(uT,u+t).rgb;
  c*=.25;
  if(uK>0.){ float l=max(c.r,max(c.g,c.b)); c=min(c*smoothstep(uK,uK*3.,l),vec3(9.)); }
  o=vec4(c,1.);
}`;

export const POST = `#version 300 es
precision highp float;
uniform sampler2D uT, uB0, uB1, uB2, uB3;
uniform vec2 uR;
uniform float uFlash;
out vec4 o;
void main(){
  vec2 u=gl_FragCoord.xy/uR, q=u-.5;
  vec3 c=texture(uT,u).rgb+texture(uB0,u).rgb*.10+texture(uB1,u).rgb*.12+texture(uB2,u).rgb*.13+texture(uB3,u).rgb*.12;
  c+=uFlash*vec3(1.6,1.0,.55);
  c*=1.18*(1.-dot(q,q)*.42);
  c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
  c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.10);
  o=vec4(pow(max(c,0.),vec3(1./2.2)),1.);
}`;

export const DOTS = `#version 300 es
precision highp float;
uniform vec4 uFrom;
uniform vec2 uView, uRes;
uniform float uPx, uAge, uSeed;
uniform int uKind;
out vec4 vC;
float h(float n){ return fract(sin(n*127.1+uSeed*31.7)*43758.5453); }
void main(){
  float i=float(gl_VertexID), a=h(i)*6.2832, s=pow(h(i+.31),.6), k=h(i+.77), life=.5+h(i+.13)*1.9;
  vec2 v=vec2(cos(a),sin(a))*uFrom.z*s*(.25+k*1.35);
  v.y-=uFrom.z*.25;
  float d=1.7, e=(1.-exp(-uAge*d))/d, f=clamp(1.-uAge/life,0.,1.);
  vec2 p=uFrom.xy+v*e+vec2(0.,uFrom.w)*(uAge-e)/d, c=(p-uView)/uPx/uRes*2.-1.;
  gl_Position=f>0.?vec4(c.x,-c.y,0.,1.):vec4(9.);
  gl_PointSize=max(1.,(k>.9?3.2:1.7)/uPx*(.4+.6*f));
  vec3 hot=mix(vec3(3.6,.7,.08),vec3(4.,2.7,1.1),k)*f*f, gold=(k>.5?vec3(1.,.72,.16):vec3(.95,.97,1.))*(.6+f)*1.3;
  vC=vec4(uKind==0?hot:gold,1.);
}`;

export const DOT = `#version 300 es
precision highp float;
in vec4 vC;
out vec4 o;
void main(){ vec2 q=gl_PointCoord-.5; if(dot(q,q)>.25) discard; o=vC; }`;
