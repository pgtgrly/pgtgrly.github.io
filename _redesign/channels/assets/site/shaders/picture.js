/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every programme starts from: a picture 2.67 wide and 2 high, with 0, 0 in the middle, and a few flat shapes.
import { HEAD } from './common.js';

export const PICTURE = `${HEAD}
out vec4 o;
uniform float uT,uAge,uHit;
uniform vec4 uX;
uniform vec3 uM;
uniform sampler2D tL,tV;
#define TAU 6.2831853
float sg(vec2 p,vec2 a,vec2 b) {
  vec2 q=p-a,d=b-a;
  return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));
}
float bx(vec2 p,vec2 b,float r) {
  vec2 q=abs(p)-b+r;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
float el(vec2 p,vec2 r) {
  float k=length(p/r);
  return (k-1.)*min(r.x,r.y)*mix(1.,1.,k);
}
mat2 rot2(float a) {
  return rot(a);
}
float ed(float d) {
  return smoothstep(.007,-.007,d);
}
void on(inout vec3 c,vec3 k,float d) {
  c=mix(c,k,ed(d));
}
vec4 L(vec2 p) {
  return texture(tL,p/vec2(2.6667,2.)+.5);
}
float seven(vec2 p,float n) {
  int k=int(mod(n,10.));
  int m=k==0?63:k==1?6:k==2?91:k==3?79:k==4?102:k==5?109:k==6?125:k==7?7:k==8?127:111;
  float d=9.;
  vec2 a=vec2(.5,1.);
  if((m&1)>0)d=min(d,sg(p,vec2(-.42,.9),vec2(.42,.9)));
  if((m&2)>0)d=min(d,sg(p,vec2(.5,.82),vec2(.5,.08)));
  if((m&4)>0)d=min(d,sg(p,vec2(.5,-.08),vec2(.5,-.82)));
  if((m&8)>0)d=min(d,sg(p,vec2(-.42,-.9),vec2(.42,-.9)));
  if((m&16)>0)d=min(d,sg(p,vec2(-.5,-.08),vec2(-.5,-.82)));
  if((m&32)>0)d=min(d,sg(p,vec2(-.5,.82),vec2(-.5,.08)));
  if((m&64)>0)d=min(d,sg(p,vec2(-.42,0.),vec2(.42,0.)));
  return d;
}
float star6(vec2 p,float r,float w) {
  float d=9.;
  for(int i=0;i<3;i++) {
    float a=float(i)*PI/3.+PI/6.;
    vec2 u=vec2(cos(a),sin(a))*r;
    d=min(d,sg(p,-u,u));
  }
  return d-w;
}
vec3 pic(vec2 p,float t);
void main() {
  vec2 p=(uv-.5)*vec2(2.6667,2.);
  vec3 c=pic(p,uT);
  o=vec4(clamp(c,0.,1.),1.);
}
`;
