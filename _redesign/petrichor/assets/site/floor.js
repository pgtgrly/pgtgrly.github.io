/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The floor of the court. Everything cut or broken in it is kept as a distance, so an edge stays sharp however close the eye comes.
import { HEAD } from './gpu.js';

// Four distances for every place. x: to the middle of a joint between slabs, y: to the middle of a cut channel, z: into the wax, w: into a bed of sand.
export const PROFILE = `
const float CUT=.036, DEEP=.027;
uniform vec4 uDial[3]; // the turning stones: middle, radius, angle
vec2 turned(vec2 p){ for(int i=0;i<3;i++){ vec2 d=p-uDial[i].xy; if(dot(d,d)<uDial[i].z*uDial[i].z){ float c=cos(uDial[i].w),s=sin(uDial[i].w); return uDial[i].xy+vec2(c*d.x+s*d.y,c*d.y-s*d.x); } } return p; }
float carved(vec4 d,float ch){
  float j=max(d.x-ch*.5,0.), q=clamp(d.y/CUT,0.,1.);
  float z=-.0052*exp(-j/.016)-.0042*exp(-j/.07);
  z-=.026*smoothstep(.0165,.0080,j);
  z-=DEEP*pow(1.-q*q,.62)+.0016*exp(-max(d.y-CUT,0.)/.012);
  return z-.014*smoothstep(.02,-.03,d.w); }
float jointOf(vec4 d,float ch){ return smoothstep(.0170,.0085,max(d.x-ch*.5,0.)); }
`;

// r: the height in metres, g: into the wax, b: how chipped an edge is here, a: the height before anything was cut
export const FLOOR =
  HEAD +
  PROFILE +
  `
uniform sampler2D uNear, uSheets, uSlab; uniform vec2 uRes, uCourt; uniform float uFall; out vec4 o;
void main(){
  vec2 p=gl_FragCoord.xy/uRes*uCourt;
  vec4 d=texture(uNear,p/uCourt), a=texture(uSheets,p*.061+.13), b=texture(uSheets,p*.143+.41), c=texture(uSheets,p*.31), k=texture(uSlab,p/uCourt);
  float worn=(a.a-.5)*.013+(b.a-.5)*.010+(k.b-.5)*.007+.007*smoothstep(.05,-.02,d.z)-uFall*p.y;
  float ch=(c.a-.5)*.018+smoothstep(.60,.80,b.a)*.013;
  o=vec4(worn+carved(d,ch),clamp(d.z,-.5,.5),ch,worn); }`;
