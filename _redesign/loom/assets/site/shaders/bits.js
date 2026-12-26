/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Loose things in the air: lint, sparks, snipped threads.
export const BITS_V = `#version 300 es
in vec2 p;
in vec4 a;
in vec4 b;
uniform vec2 uR;
out vec2 q;
out vec3 c;
out float k;
void main(){
  q=p;
  c=b.rgb;
  k=b.a;
  float s=sin(a.z),d=cos(a.z);
  vec2 w=vec2(abs(a.w),max(1.1,b.a>1.5?1.2:.9));
  vec2 v=p*w;
  v=vec2(v.x*d-v.y*s,v.x*s+v.y*d)+a.xy;
  gl_Position=vec4(v.x/uR.x*2.-1.,1.-v.y/uR.y*2.,0.,1.);
}`;
export const BITS_F = `#version 300 es
precision highp float;
in vec2 q;
in vec3 c;
in float k;
out vec4 o;
void main(){
  float e=smoothstep(1.,.2,abs(q.y))*smoothstep(1.,.7,abs(q.x));
  o=vec4(c,1.)*e*min(k,1.);
  if(k>1.5)o.a=0.;
}`;
