/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The air: sunlight that falls through the door in the wall, and motes that show only where the sun is on them.
import { BASE, LIGHT } from '../../wall/glsl/common.js';

export const BEAM_V =
  BASE +
  `
uniform vec4 uHole;
out vec2 vQ;
out float vT;
void main() {
  vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  float t=(float(gl_InstanceID)+.5)/34.;
  vT=t;
  vQ=q;
  vec3 p=vec3(uHole.xy+q*uHole.z*1.15,0.);
  p.z=-t*15.5;
  p.xy-=uSlope*p.z;
  gl_Position=uVP*vec4(p,1.);
}
`;
export const BEAM_F =
  BASE +
  LIGHT +
  `
in vec2 vQ;
in float vT;
uniform vec4 uHole;
out vec4 o;
void main() {
  float r=length(vQ)*1.15;
  if(r>1.) discard;
  vec3 p=vec3(uHole.xy+vQ*uHole.z*1.15,0.);
  float g=windows(p)*people(p);
  vec2 q=p.xy*.09+vec2(uTime*.02,vT*3.);
  float d=texture(uNz,q).r;
  o=vec4(vec3(1.,.72,.42)*g*smoothstep(1.,.86,r)*uHole.w*.046*(.45+1.1*d)*(1.-vT*.45)*smoothstep(1.,24.,length(p-uEye)),0.);
}
`;
export const MOTE_V =
  BASE +
  LIGHT +
  `
uniform float uPx;
out float vA;
void main() {
  float i=float(gl_VertexID);
  vec3 s=vec3(h1(i),h1(i+.31),h1(i+.67));
  vec3 p=vec3(mix(-8.,uPg.x+8.,fract(s.x+uTime*.004*(s.y-.4))),mix(0.,uPg.y*uCh,fract(s.y-uTime*.006*(.3+s.z)+.02*sin(uTime*.3+i))),mix(1.,22.,s.z));
  gl_Position=uVP*vec4(p,1.);
  float d=gl_Position.w;
  vA=windows(p)*uSunny*smoothstep(5.,12.,d)*(.35+.65*h1(i+.9));
  gl_PointSize=clamp(uPx*(.05+.10*h1(i+.2))/d,1.,7.);
  if(vA<.02) gl_Position=vec4(9.,9.,9.,1.);
}
`;
export const MOTE_F =
  BASE +
  `
in float vA;
out vec4 o;
void main() {
  float r=length(gl_PointCoord-.5);
  o=vec4(vec3(1.,.82,.58)*vA*smoothstep(.5,.1,r)*.42,0.);
}
`;
