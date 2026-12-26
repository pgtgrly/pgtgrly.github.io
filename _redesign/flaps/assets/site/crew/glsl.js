/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two behind the wall and the wheel: every part is one ball pulled apart at its middle, so it can be a box with soft edges, a rod or a
// ball. They stand in the same light as the works round them.
import { BASE, LIGHT } from '../wall/glsl/common.js';

export const CREW_V =
  BASE +
  `
uniform vec3 uPal[24];
layout(location=0) in vec3 aN;
layout(location=1) in vec3 aS;
layout(location=2) in vec3 aX;
layout(location=3) in vec3 aY;
layout(location=4) in vec3 aZ;
layout(location=5) in vec3 aP;
layout(location=6) in vec3 aH;
layout(location=7) in vec3 aR;
layout(location=8) in vec2 aM;
out vec3 vP, vN, vQ;
flat out vec3 vC;
flat out float vK;
void main() {
  vec3 q=aS*(aH-aR)+aN*aR, n=normalize(aN/max(aR,.001));
  vP=aP+aX*q.x+aY*q.y+aZ*q.z;
  vN=aX*n.x+aY*n.y+aZ*n.z;
  vQ=q;
  vC=uPal[int(aM.x)];
  vK=aM.y;
  gl_Position=uVP*vec4(vP,1.);
}
`;
export const CREW_F =
  BASE +
  LIGHT +
  `
in vec3 vP, vN, vQ;
flat in vec3 vC;
flat in float vK;
uniform vec4 uDeck;
out vec4 o;
void main() {
  vec3 N=normalize(vN), b=vC*.86;
  vec4 n=texture(uNz,vQ.xy*.13+vQ.z*.21);
  float gl=.8, h=vP.y-uDeck.y, ao=mix(.45,1.,smoothstep(0.,3.5,h))*(.75+.25*N.y);
  // 0 paint, 1 light of its own, 2 bare iron, 3 wood
  if(vK<.5) b*=.86+.26*n.r;
  else if(vK<1.5) {
    o=vec4(film(vC*1.9),1.);
    return;
  } else if(vK<2.5) {
    b=mix(b*(.6+.7*n.r),vec3(.27,.13,.06),smoothstep(.55,.8,n.g)*.5);
    gl=.7;
  } else {
    float g=texture(uNz,vec2(vQ.x*.05,vQ.y*.9+vQ.z*.6)).r;
    b*=.55+.8*g;
    gl=.25;
  }
  vec3 V=normalize(uEye-vP), c=lit(b,N,vP,ao,gl,0.);
  c+=b*vec3(.34,.42,.62)*pow(1.-max(0.,dot(N,V)),2.5)*.5;
  o=vec4(film(air(c,vP)),1.);
}
`;
