/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The back of a module: a drum with its cards standing out like the pages of a book, the plates that carry it, the motor and its lamp.
import { BASE, LIGHT } from './common.js';

export const DRUM_V =
  BASE +
  `
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in uvec2 aF;
layout(location=3) in vec3 aT;
layout(location=4) in vec2 aK;
out vec3 vP, vN;
flat out vec4 vK;
flat out uint vF;
flat out float vH;
out vec2 vU;
void main() {
  vH=smoothstep(.05,.9,-aT.z);
  int id=gl_InstanceID, cx=id%int(uGrid.x)-int(uPg.z), cy=id/int(uGrid.x)-int(uPg.w);
  float sd=h1(float(id)*.37), a=0.;
  vec3 q=aP, n=aN;
  if(aK.x<1.5) {
    a=aK.y+aT.x*.2+sd*6.283;
    float c=cos(a), s=sin(a);
    q=vec3(aP.x,aP.y*c-aP.z*s,aP.y*s+aP.z*c);
    n=vec3(aN.x,aN.y*c-aN.z*s,aN.y*s+aN.z*c);
    q.z-=1.40;
  }
  vU=aP.xy;
  vK=vec4(aK.x,h1(float(id)*.73+aK.y*3.1),aT.x,sd);
  vF=h1(float(id)*.19+aK.y)<.55?aF.y:aF.x;
  q*=1.-aT.y;
  vec3 p=vec3(float(cx)+.5,(uPg.y-float(cy)-.5)*uCh,aT.z-aT.y*7.)+q;
  if(aT.y>.99) p.z=-900.;
  vP=p;
  vN=n;
  gl_Position=uVP*vec4(p,1.);
}
`;
export const DRUM_F =
  BASE +
  LIGHT +
  `
uniform vec3 uPal[24];
in vec3 vP, vN;
flat in vec4 vK;
flat in uint vF;
flat in float vH;
in vec2 vU;
out vec4 o;
void main() {
  vec3 N=normalize(vN);
  if(dot(N,uEye-vP)<0.) N=-N;
  vec3 b;
  float gl=.3, ao=1.;
  vec4 n1=texture(uNz,vP.xy*.31+vK.w);
  if(vK.x<.5) {
    vec3 g=uPal[(vF>>13)&31u], k=uPal[(vF>>18)&31u];
    b=mix(g,k,step(.5,vK.y));
    b=mix(b,vec3(.80,.74,.62),smoothstep(.485,.53,vU.y));
    ao=mix(.16,1.,smoothstep(.12,.50,vU.y));
    b*=.85+.3*n1.r;
  } else if(vK.x<1.5) {
    b=vec3(.52,.43,.28)*(.7+.5*n1.r);
    gl=1.;
    float r=length(vec2(0.));
  } else if(vK.x<2.5) {
    b=mix(vec3(.17,.17,.19),vec3(.50,.26,.12),step(abs(vU.y+.42),.07)*step(.25,fract(vU.x*22.)))*(.8+.4*n1.r);
    gl=.6;
  } else {
    float on=step(vK.z,3.1);
    o=vec4(film(mix(vec3(.05,.10,.06),vec3(1.9,1.05,.25),on)),1.);
    return;
  }
  if(vK.x<1.5) b=mix(b,vec3(1.,.60,.18),.7*vH);
  vec3 hot=vec3(1.9,.72,.12)*vH*(vK.x<1.5?.35+.65*ao:.25);
  // a drum that has been set going glows
  o=vec4(film(air(lit(b,N,vP,ao,gl,0.)+hot,vP)),1.);
}
`;
