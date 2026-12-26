/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the shaders share: chance, solid shapes, and the place of the camera.
export const VERT = `#version 300 es
in vec2 p;
uniform vec4 uBox;
out vec2 uv;
void main(){
  uv=p*.5+.5;
  gl_Position=vec4(mix(uBox.xy,uBox.zw,uv)*2.-1.,0.,1.);
}`;
export const HEAD = `#version 300 es
precision highp float;
precision highp int;
in vec2 uv;
#define PI 3.14159265
float h1(float p) {
  p=fract(p*.1031);
  p*=p+33.33;
  p*=p+p;
  return fract(p);
}
float h2(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float vn(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);
}
float fb(vec2 p) {
  return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;
}
mat2 rot(float a) {
  float c=cos(a),s=sin(a);
  return mat2(c,-s,s,c);
}
`;
export const SOLID = `float bx(vec3 p,vec3 b,float r) {
  vec3 q=abs(p)-b+r;
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;
}
float b2(vec2 p,vec2 b,float r) {
  vec2 q=abs(p)-b+r;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
float cy(vec3 p,float r,float h) {
  vec2 d=vec2(length(p.xy)-r,abs(p.z)-h);
  return min(max(d.x,d.y),0.)+length(max(d,0.));
}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb) {
  vec3 q=p-a,d=b-a;
  float t=clamp(dot(q,d)/dot(d,d),0.,1.);
  return length(q-d*t)-mix(ra,rb,t);
}
float sm(float a,float b,float k) {
  float h=max(k-abs(a-b),0.)/k;
  return min(a,b)-h*h*k*.25;
}
`;
// the camera stands straight in front, so the picture tube is a true rectangle and real words can sit on it
export const CAM = `uniform vec2 uR,uC;
uniform float uK,uD;
uniform vec2 uEye;
vec3 eye() {
  return vec3(uEye,uD);
}
vec3 ray(vec2 px) {
  return normalize(vec3((px.x-uC.x)/uK,-(px.y-uC.y)/uK,0.)-eye());
}
`;
